import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const env = { ...process.env, LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1', LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1' };

async function lark(args) {
  try {
    const { stdout } = await run('lark-cli', args, { env, timeout: 12_000, maxBuffer: 512_000 });
    return { response: JSON.parse(stdout) };
  } catch (error) {
    try {
      return { response: JSON.parse(error.stderr) };
    } catch {
      return {};
    }
  }
}

export async function feishuCalendar(start, end) {
  const { response } = await lark(['calendar', '+freebusy', '--as', 'user',
    '--start', new Date(start).toISOString(), '--end', new Date(end).toISOString()]);
  if (response?.ok !== true || !Object.hasOwn(response, 'data')) throw new Error('calendar_unavailable');
  const { data } = response;
  if (data === null) return [];
  if (typeof data !== 'object') throw new Error('unknown_calendar_response');
  const intervals = Array.isArray(data) ? data : data.freebusy_list ?? data.free_busy_list;
  if (intervals === undefined && Object.keys(data).length === 0) return [];
  if (!Array.isArray(intervals)) throw new Error('unknown_calendar_response');
  return intervals.map(interval => ({
    start: Date.parse(interval.start_time),
    end: Date.parse(interval.end_time),
  }));
}

export async function sendFeishu({ chat, user, text }, key) {
  const recipient = chat ? ['--chat-id', chat] : ['--user-id', user];
  const { response } = await lark(['im', '+messages-send', '--as', 'bot', ...recipient,
    '--text', text, '--idempotency-key', key]);
  if (response?.ok === true && response.data?.message_id) {
    return { state: 'sent', remoteId: response.data.message_id };
  }
  const type = response?.error?.type;
  const state = ['authorization', 'validation', 'confirmation'].includes(type) ? 'rejected' : 'delivery_unknown';
  const error = response?.error;
  return { state, error: error ? { type, code: error.code, subtype: error.subtype } : undefined };
}

export function feishuMessage(event, owner, now) {
  if (event.sender_id !== owner || event.sender_type !== 'user' || event.chat_type !== 'p2p') return null;
  if (!/^oc_[a-zA-Z0-9]+$/.test(event.chat_id) || !/^om_[a-zA-Z0-9]+$/.test(event.message_id)) return null;
  if (!['text', 'post'].includes(event.message_type) || typeof event.content !== 'string') return null;
  if (!event.content.trim() || event.content.length > 6000) return null;
  let plain = event.content;
  if (event.message_type === 'text') {
    try {
      plain = JSON.parse(plain).text ?? plain;
    } catch { /* The CLI usually renders the plain text already. */ }
  }
  if (typeof plain !== 'string') return null;
  const created = Number(event.create_time);
  if (!Number.isSafeInteger(created) || created > now + 60_000 || created < now - 10 * 60_000) return null;
  return { chat: event.chat_id, id: event.message_id, replyTo: event.reply_to, now: created, text: plain };
}

export async function listenFeishu({ owner, handle, signal, log = console.error }) {
  let backoff = 1000;
  while (!signal.aborted) {
    const proc = spawn('lark-cli', ['event', 'consume', 'im.message.receive_v1', '--as', 'bot'],
      { env, stdio: ['pipe', 'pipe', 'pipe'] });
    const aborted = () => proc.kill('SIGTERM');
    signal.addEventListener('abort', aborted, { once: true });
    const closed = once(proc, 'close').catch(() => []);
    const diagnostic = createInterface({ input: proc.stderr });
    diagnostic.on('line', line => {
      if (line.includes('feishu-websocket: connected')) log('飞书长连接已连接，等待本人私聊消息。');
      if (/permission|scope|error|fail/i.test(line)) log('飞书事件服务诊断', line.slice(0, 400));
    });
    const events = createInterface({ input: proc.stdout });
    try {
      for await (const line of events) {
        if (signal.aborted) break;
        let message;
        try {
          message = feishuMessage(JSON.parse(line), owner, Date.now());
        } catch { continue; }
        if (!message) continue;
        backoff = 1000;
        await handle(message).catch(error => log('处理飞书消息失败', error.message));
      }
    } finally {
      signal.removeEventListener('abort', aborted);
      if (proc.exitCode === null && !proc.killed) proc.kill('SIGTERM');
      await closed;
      diagnostic.close();
    }
    if (!signal.aborted) {
      log('飞书事件连接已退出，正在重连。');
      await sleep(backoff, null, { signal }).catch(() => {});
      backoff = Math.min(30_000, backoff * 2);
    }
  }
}
