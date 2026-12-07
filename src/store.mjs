import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

const fromJson = value => value ? JSON.parse(value) : null;
const toTask = row => row && { ...row, plan: fromJson(row.plan) };
const toAction = row => row && { ...row, payload: fromJson(row.payload) };

export function actionId(...items) {
  return createHash('sha256').update(JSON.stringify(items)).digest('hex').slice(0, 48);
}

export class Store {
  constructor(file) {
    this.db = new DatabaseSync(file);
    this.db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY, chat TEXT NOT NULL, url TEXT NOT NULL,
        status TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, plan TEXT,
        created INTEGER NOT NULL, updated INTEGER NOT NULL, UNIQUE(chat, url)
      );
      CREATE TABLE IF NOT EXISTS material_titles (
        task_id INTEGER PRIMARY KEY, title TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS folio_links (
        task_id INTEGER PRIMARY KEY, project TEXT NOT NULL, document TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY, chat TEXT NOT NULL, task_id INTEGER, created INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS preferences (
        chat TEXT NOT NULL, kind TEXT NOT NULL, "end" INTEGER, source TEXT NOT NULL,
        PRIMARY KEY(chat, kind)
      );
      CREATE TABLE IF NOT EXISTS actions (
        id TEXT PRIMARY KEY, kind TEXT NOT NULL, state TEXT NOT NULL,
        payload TEXT NOT NULL, remote_id TEXT, created INTEGER NOT NULL, finished INTEGER
      );
      CREATE UNIQUE INDEX IF NOT EXISTS remote_action ON actions(remote_id) WHERE remote_id IS NOT NULL;
      CREATE TABLE IF NOT EXISTS trace (
        id INTEGER PRIMARY KEY, time INTEGER NOT NULL, kind TEXT NOT NULL, data TEXT NOT NULL
      );
    `);
  }

  transaction(work) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  task(id, chat) {
    return toTask(this.db.prepare(`
      SELECT tasks.*, material_titles.title FROM tasks LEFT JOIN material_titles ON tasks.id = task_id
      WHERE tasks.id = ? AND chat = ?
    `).get(id, chat));
  }

  tasks(chat) {
    const from = 'SELECT tasks.*, material_titles.title FROM tasks LEFT JOIN material_titles ON tasks.id = task_id';
    if (chat) return this.db.prepare(from + ' WHERE chat = ? ORDER BY id').all(chat).map(toTask);
    return this.db.prepare(from + ' ORDER BY id').all().map(toTask);
  }

  byUrl(chat, url) {
    const row = this.db.prepare('SELECT id FROM tasks WHERE chat = ? AND url = ?').get(chat, url);
    return row && this.task(row.id, chat);
  }

  capture(chat, url, now, title) {
    this.db.prepare(`
      INSERT OR IGNORE INTO tasks (chat, url, status, created, updated) VALUES (?, ?, 'saved', ?, ?)
    `).run(chat, url, now, now);
    const task = this.byUrl(chat, url);
    if (!title) return task;
    this.db.prepare(`
      INSERT INTO material_titles (task_id, title) VALUES (?, ?)
      ON CONFLICT(task_id) DO UPDATE SET title = excluded.title
    `).run(task.id, title);
    return { ...task, title };
  }

  updateTask(task, status, plan, now) {
    this.db.prepare(`
      UPDATE tasks SET status = ?, plan = ?, updated = ?, version = version + 1
      WHERE id = ? AND chat = ?
    `).run(status, plan ? JSON.stringify(plan) : null, now, task.id, task.chat);
    return this.task(task.id, task.chat);
  }

  linkFolio(taskId, { project, document }) {
    this.db.prepare(`
      INSERT INTO folio_links (task_id, project, document) VALUES (?, ?, ?)
      ON CONFLICT(task_id) DO UPDATE SET project = excluded.project, document = excluded.document
    `).run(taskId, project, document);
  }

  folioLink(taskId) {
    return this.db.prepare('SELECT project, document FROM folio_links WHERE task_id = ?').get(taskId);
  }

  beginMessage(message) {
    return this.db.prepare('INSERT OR IGNORE INTO messages (id, chat, created) VALUES (?, ?, ?)')
      .run(message.id, message.chat, message.now).changes > 0;
  }

  linkMessage(id, taskId) {
    this.db.prepare('UPDATE messages SET task_id = ? WHERE id = ?').run(taskId, id);
  }

  replyTask(chat, replyTo) {
    if (!replyTo) return undefined;
    const message = this.db.prepare('SELECT task_id FROM messages WHERE id = ? AND chat = ?').get(replyTo, chat);
    if (message?.task_id) return this.task(message.task_id, chat);
    const action = toAction(this.db.prepare('SELECT * FROM actions WHERE remote_id = ?').get(replyTo));
    if (action?.payload.chat !== chat || !action.payload.taskId) return undefined;
    return this.task(action.payload.taskId, chat);
  }

  preferences(chat) {
    return this.db.prepare('SELECT * FROM preferences WHERE chat = ?').all(chat);
  }

  setPreference(chat, kind, end, source) {
    this.db.prepare(`
      INSERT INTO preferences (chat, kind, "end", source) VALUES (?, ?, ?, ?)
      ON CONFLICT(chat, kind) DO UPDATE SET "end" = excluded."end", source = excluded.source
    `).run(chat, kind, end, source);
  }

  removePreference(chat, kind) {
    this.db.prepare('DELETE FROM preferences WHERE chat = ? AND kind = ?').run(chat, kind);
  }

  queue(id, kind, payload, now) {
    return this.db.prepare(`
      INSERT OR IGNORE INTO actions (id, kind, state, payload, created) VALUES (?, ?, 'pending', ?, ?)
    `).run(id, kind, JSON.stringify(payload), now).changes > 0;
  }

  action(id) {
    return toAction(this.db.prepare('SELECT * FROM actions WHERE id = ?').get(id));
  }

  pending() {
    return this.db.prepare("SELECT * FROM actions WHERE state = 'pending' ORDER BY created, rowid").all().map(toAction);
  }

  claim(id) {
    return this.db.prepare("UPDATE actions SET state = 'sending' WHERE id = ? AND state = 'pending'")
      .run(id).changes > 0;
  }

  finish(id, state, remoteId, now) {
    this.db.prepare('UPDATE actions SET state = ?, remote_id = ?, finished = ? WHERE id = ?')
      .run(state, remoteId ?? null, now, id);
  }

  lastReminder(chat, exceptId) {
    return this.db.prepare(`
      SELECT MAX(COALESCE(finished, created)) AS time FROM actions
      WHERE kind = 'reminder' AND state IN ('sending', 'sent', 'delivery_unknown')
      AND id != ? AND json_extract(payload, '$.chat') = ?
    `).get(exceptId, chat).time;
  }

  log(time, kind, data) {
    this.db.prepare('INSERT INTO trace (time, kind, data) VALUES (?, ?, ?)').run(time, kind, JSON.stringify(data));
  }

  traces(limit = 25) {
    return this.db.prepare('SELECT * FROM trace ORDER BY id DESC LIMIT ?').all(limit)
      .reverse().map(row => ({ ...row, data: fromJson(row.data) }));
  }

  close() {
    this.db.close();
  }
}
