import { parseIntent, splitMessage, showTime, help, earlyMorning, MINUTE } from './intent.mjs';
import { decide, POLICY_VERSION } from './policy.mjs';
import { actionId } from './store.mjs';

const DAY = 24 * 60 * MINUTE;
const describeTask = task => `#${task.id} ${task.title || new URL(task.url).hostname}`;
const notificationId = task => actionId('reminder', task.chat, task.id, task.version);
const statuses = { saved: '待安排', planned: '已安排', paused: '已暂停', started: '已开始', done: '已读完', cancelled: '已取消' };

export class Agent {
  constructor({ store, calendar, send, clock = Date.now, interpret }) {
    Object.assign(this, { store, calendar, send, clock, interpret });
  }

  target(message, explicit) {
    if (explicit) return this.store.task(Number(explicit), message.chat);
    if (message.replyTo) return this.store.replyTask(message.chat, message.replyTo);
    const eligible = this.store.tasks(message.chat).filter(task => !['done', 'cancelled'].includes(task.status));
    return eligible.length === 1 ? eligible[0] : undefined;
  }

  async receive(message) {
    const { sources, prose } = splitMessage(message.text);
    const explicitId = prose.match(/#(\d+)\b/)?.[1];
    const parsed = parseIntent(message.text, message.now);
    let suggestion;
    if (parsed.kind === 'clarify' && this.interpret && prose && sources.length < 2) {
      try {
        suggestion = await this.interpret(prose);
      } catch {
        this.store.log(this.clock(), 'interpretation_unavailable', { messageId: message.id });
      }
    }

    return this.store.transaction(() => {
      if (!this.store.beginMessage(message)) return false;
      const prior = sources[0] ? this.store.byUrl(message.chat, sources[0]) : this.target(message, explicitId);
      let intent = parseIntent(message.text, message.now, prior?.plan?.minutes);
      let interpretation = 'rules';
      let suggestedText;
      if (intent.kind === 'clarify' && suggestion && sources.length <= 1) {
        const candidate = parseIntent(`${suggestion} ${sources[0] ?? ''}`, message.now, prior?.plan?.minutes);
        if (candidate.kind === 'plan' && !candidate.taskId && !candidate.plan.notify) {
          suggestedText = `可回复「${explicitId ? '#' + explicitId + ' ' : ''}${suggestion}」确认这条阅读安排。`;
          interpretation = 'model_suggestion';
        }
      }

      const { text, taskId } = this.apply(message, intent);
      if (taskId) this.store.linkMessage(message.id, taskId);
      this.store.queue(actionId('reply', message.chat, message.id), 'reply', {
        chat: message.chat, taskId, text: suggestedText ? `${text}\n${suggestedText}` : text,
      }, this.clock());
      this.store.log(this.clock(), 'message_processed', {
        messageId: message.id, taskId, intent: intent.kind, interpretation,
      });
      return true;
    });
  }

  apply(message, intent) {
    const { chat, now, id } = message;
    const { kind, url, plan, title } = intent;
    if (kind === 'help') return { text: help };
    if (kind === 'list') {
      const tasks = this.store.tasks(chat).slice(-15);
      return { text: tasks.map(task => {
        const expired = task.status === 'planned' && task.plan.end < now;
        return `${describeTask(task)} · ${expired ? '时段已过' : statuses[task.status]}\n${task.url}`;
      }).join('\n\n') || '还没有文章。发一条链接就能收藏。' };
    }
    const preference = { muteLunch: 'lunch', unmuteLunch: 'lunch', muteToday: 'today', unmuteToday: 'today' }[kind];
    if (preference) {
      if (kind.startsWith('unmute')) {
        this.store.removePreference(chat, preference);
        return { text: preference === 'lunch' ? '已撤销午休勿扰。' : '今天的提醒已恢复。' };
      }
      this.store.setPreference(chat, preference, preference === 'today' ? earlyMorning(now) + DAY : null, id);
      return { text: preference === 'today' ? '今天暂停提醒。已有安排仍可在列表查看。' : '已设置每天 12:00–14:00 勿扰。' };
    }

    let task;
    if (url) task = this.store.capture(chat, url, now, title);
    else if (kind !== 'save') task = this.target(message, intent.taskId);
    if (kind === 'clarify') {
      return { taskId: task?.id, text: `${task && url ? `已保存 ${describeTask(task)}。\n` : ''}请发一条链接，或给已有文章加编号并说明时间，例如「#3 明天下午有 20 分钟时提醒我」。` };
    }
    if (!task) return { text: '请回复对应的文章消息，或先发「列表」查看编号，再发「#编号 操作」。' };
    const taskId = task.id;
    const label = describeTask(task);
    if (kind === 'save') {
      return { taskId, text: `已收藏 ${label}。回复这条消息即可安排阅读。\n${task.url}` };
    }
    if (kind === 'plan') {
      this.store.updateTask(task, 'planned', plan, now);
      const window = plan.mode === 'appointment' ? showTime(plan.start) : `${showTime(plan.start)} 至 ${showTime(plan.end)}`;
      const action = plan.notify ? '有足够空档时，发一条飞书提醒。' : '发送「列表」可查看。回复「明天下午有空时提醒我」一类指令可开启提醒。';
      return { taskId, text: `已安排 ${label}，${window}，留 ${plan.minutes} 分钟。${action}` };
    }
    if (['cancel', 'done', 'started', 'pause'].includes(kind)) {
      const status = { cancel: 'cancelled', done: 'done', started: 'started', pause: 'paused' }[kind];
      if (['done', 'cancelled'].includes(task.status)) return { taskId, text: `${label} 已经${statuses[task.status]}。` };
      this.store.updateTask(task, status, task.plan, now);
      return { taskId, text: { cancel: `已取消 ${label} 的阅读安排。`, done: `已记录 ${label} 读完。`,
        started: `已记录 ${label} 开始阅读。`, pause: `已暂停 ${label}。回复新的时间可以恢复安排。` }[kind] };
    }
    throw new Error('Unsupported intent');
  }

  context(task, calendar, now, channel = 'feishu') {
    const minimalTask = { id: task.id, version: task.version, status: task.status, plan: task.plan };
    return { now, task: minimalTask, preferences: this.store.preferences(task.chat), calendar, channel,
      lastReminder: channel === 'feishu' ? this.store.lastReminder(task.chat, notificationId(task)) : null };
  }

  logDecision(phase, context, decision) {
    this.store.log(context.now, 'decision', { policy: POLICY_VERSION, phase, context, decision });
  }

  async getCalendar(start, end) {
    try {
      const busy = await this.calendar(start, end);
      const valid = Array.isArray(busy) && busy.every(item =>
        Number.isFinite(item.start) && Number.isFinite(item.end) && item.end > item.start);
      if (!valid) throw new Error('invalid_calendar_response');
      return { ok: true, start, end, busy };
    } catch {
      return { ok: false, start, end, busy: [] };
    }
  }

  async planReminder() {
    const now = this.clock();
    const tasks = this.store.tasks().filter(task => task.status === 'planned' && !this.store.action(notificationId(task)));
    tasks.sort((a, b) => Number(b.plan.mode === 'appointment') - Number(a.plan.mode === 'appointment') ||
      a.plan.start - b.plan.start || a.id - b.id);
    for (const task of tasks) {
      const preliminary = this.context(task, null, now);
      const eligibility = decide(preliminary);
      if (eligibility.reason !== 'calendar_unavailable') {
        this.logDecision('schedule', preliminary, eligibility);
        continue;
      }
      const calendar = await this.getCalendar(now, now + (task.plan.minutes + 1) * MINUTE);
      const context = this.context(task, calendar, this.clock());
      const decision = decide(context);
      this.logDecision('schedule', context, decision);
      if (decision.action !== 'notify') continue;
      this.store.transaction(() => {
        const latest = this.store.task(task.id, task.chat);
        if (latest?.version !== task.version) return;
        this.store.queue(notificationId(task), 'reminder', {
          chat: task.chat, taskId: task.id, version: task.version,
          text: `现在可以读 ${describeTask(task)}，留 ${task.plan.minutes} 分钟。\n${task.url}\n\n可回复「开始读了」「读完了」「明天下午再提醒」或「稍后」，回复时可加 #${task.id}。`,
        }, now);
      });
      break;
    }
  }

  async deliver(action) {
    const { payload } = action;
    let claimed;
    if (action.kind === 'reminder') {
      const task = this.store.task(payload.taskId, payload.chat);
      if (!task || task.version !== payload.version || task.status !== 'planned') {
        this.store.finish(action.id, 'superseded', null, this.clock());
        return;
      }
      const start = this.clock();
      const calendar = await this.getCalendar(start, start + (task.plan.minutes + 1) * MINUTE);
      claimed = this.store.transaction(() => {
        const latest = this.store.task(task.id, task.chat);
        if (latest?.version !== payload.version) {
          this.store.finish(action.id, 'superseded', null, this.clock());
          this.store.log(this.clock(), 'outdated_action', { taskId: task.id, oldVersion: payload.version, newVersion: latest?.version });
          return false;
        }
        const context = this.context(latest, calendar, this.clock());
        const decision = decide(context);
        this.logDecision('before_send', context, decision);
        if (decision.action !== 'notify') {
          if (decision.reason === 'window_expired') this.store.finish(action.id, 'expired', null, this.clock());
          return false;
        }
        return this.store.claim(action.id);
      });
    } else {
      claimed = this.store.claim(action.id);
    }
    if (!claimed) return;

    let result;
    try {
      result = await this.send(payload, action.id);
    } catch {
      result = { state: 'delivery_unknown' };
    }
    const state = result?.state === 'sent' && result.remoteId ? 'sent'
      : result?.state === 'rejected' ? 'rejected' : 'delivery_unknown';
    this.store.transaction(() => {
      this.store.finish(action.id, state, result?.remoteId, this.clock());
      this.store.log(this.clock(), 'delivery', { actionId: action.id, kind: action.kind,
        taskId: payload.taskId, state, error: result?.error });
    });
  }

  async tick() {
    const pending = this.store.pending();
    for (const action of pending) await this.deliver(action);
    if (pending.some(action => action.kind === 'reminder')) return;
    await this.planReminder();
    for (const action of this.store.pending()) await this.deliver(action);
  }

  async folio(chat, { mappedOnly = false, limit = 6 } = {}) {
    const now = this.clock();
    const tasks = this.store.tasks(chat).filter(task => task.status === 'planned' && now >= task.plan.start &&
      now + task.plan.minutes * MINUTE <= task.plan.end && (!mappedOnly || this.store.folioLink(task.id))).slice(0, limit);
    for (const task of tasks) {
      const calendar = await this.getCalendar(now, now + (task.plan.minutes + 1) * MINUTE);
      const latest = this.store.task(task.id, chat);
      const context = this.context(latest, calendar, this.clock(), 'folio');
      const decision = decide(context);
      this.logDecision('folio_opened', context, decision);
      if (decision.action === 'surface') return [{ id: latest.id, url: latest.url, title: latest.title ?? undefined }];
    }
    return [];
  }
}
