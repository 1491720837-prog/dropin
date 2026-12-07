import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Store } from '../src/store.mjs';
import { Agent } from '../src/agent.mjs';
import { decide } from '../src/policy.mjs';
import { feishuMessage } from '../src/feishu.mjs';

const link = 'https://example.org/read';
const base = '2026-12-07T13:00:00+08:00';
const minute = 60_000;

function fixture(t, { at = base, file = ':memory:', calendar = async () => [], send, interpret } = {}) {
  const store = new Store(file);
  t.after(() => store.close());
  let now = Date.parse(at);
  let incoming = 0;
  const output = [];
  const agent = new Agent({ store, clock: () => now, calendar, interpret,
    send: send ?? (async (payload, id) => {
      output.push(payload);
      return { state: 'sent', remoteId: id };
    }),
  });
  return { store, agent, output, wait: (minutes = 1) => now += minute * minutes,
    receive: (text, options = {}) => agent.receive({ id: 'message-' + ++incoming, now, chat: 'personal', text, ...options }),
    reminderCount: () => output.filter(item => item.text.startsWith('现在可以读')).length,
    reasons: () => store.traces(200).filter(row => row.kind === 'decision').map(row => row.data.decision.reason),
    task: () => store.task(1, 'personal'),
  };
}

test('T01 收藏和排期授权分开，同一条消息只生效一次', async t => {
  const run = fixture(t);
  await run.receive(link + ' 先收藏，不安排', { id: 'first' });
  assert.equal(await run.receive(link + ' 今天下午提醒我', { id: 'first' }), false);
  await run.agent.tick();
  assert.equal(run.task().status, 'saved');
  assert.equal(run.task().plan, null);
  assert.equal(run.output.length, 1);
});

test('T02 没有提醒授权的宽泛安排只入库，打开 Folio 时可以呈现', async t => {
  const run = fixture(t, { at: '2026-12-07T18:01:00+08:00' });
  await run.receive(link + ' 之后晚上找时间读');
  await run.agent.tick();
  assert.equal(run.task().plan.notify, false);
  assert.deepEqual(await run.agent.folio('personal'), [{ id: 1, url: link, title: undefined }]);
  assert.equal(run.reminderCount(), 0);
});

test('T03 预约时间到且日历有空只提醒一次，轨迹可重放', async t => {
  const run = fixture(t);
  await run.receive(link + ' 1分钟后提醒我，留20分钟');
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
  run.wait();
  await run.agent.tick();
  await run.agent.tick();
  assert.equal(run.reminderCount(), 1);
  for (const { data } of run.store.traces().filter(row => row.kind === 'decision')) {
    assert.deepEqual(decide(data.context), data.decision);
  }
});

test('T04 临时插会导致执行前重新判断并延后发送', async t => {
  let reads = 0;
  const run = fixture(t, { calendar: async (start, end) => ++reads === 2 ? [{ start, end }] : [] });
  await run.receive(link + ' 今天下午有20分钟空档时提醒我');
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
  assert.ok(run.reasons().includes('calendar_busy'));
  run.wait();
  await run.agent.tick();
  assert.equal(run.reminderCount(), 1);
});

test('T05 日历空档无法激活只收藏的文章', async t => {
  const run = fixture(t, { calendar: async () => assert.fail('no plan to query for') });
  await run.receive(link);
  run.wait(30);
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
});

test('T06/T08/T15 午休偏好生效，可撤销，且来源可追踪', async t => {
  const run = fixture(t);
  await run.receive('以后午休别提醒', { id: 'lunch-setting' });
  await run.receive(link + ' 今天下午提醒我，留15分钟');
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
  assert.ok(run.reasons().includes('quiet_hours'));
  assert.equal(run.store.preferences('personal')[0].source, 'lunch-setting');
  await run.receive('撤销午休勿扰');
  await run.agent.tick();
  assert.equal(run.reminderCount(), 1);
});

test('T07 今天累了只暂停当前文章', async t => {
  const run = fixture(t);
  await run.receive(link + ' 今天下午提醒我');
  await run.receive('今天累了不读');
  await run.agent.tick();
  assert.equal(run.task().status, 'paused');
  assert.equal(run.store.preferences('personal').length, 0);
});

test('T09 日历接口抛错或返回坏区间时保持静默', async t => {
  let read = 0;
  const run = fixture(t, { calendar: async () => {
    if (++read === 1) throw new Error('timeout');
    return [{ start: NaN, end: undefined }];
  } });
  await run.receive(link + ' 今天下午提醒我');
  await run.agent.tick();
  await run.agent.tick();
  assert.deepEqual(run.reasons(), ['calendar_unavailable', 'calendar_unavailable']);
});

test('T10 多次唤醒和多条任务不会连发提醒', async t => {
  const run = fixture(t);
  await run.receive(link + ' 今天下午提醒我');
  await run.receive(link + '-other 今天下午提醒我');
  await Promise.all([run.agent.tick(), run.agent.tick()]);
  await run.agent.tick();
  assert.equal(run.reminderCount(), 1);
  assert.ok(run.reasons().includes('recent_reminder'));
  run.wait(15);
  await run.agent.tick();
  assert.equal(run.reminderCount(), 2);
});

test('T11 在执行前读完或取消会使旧动作失效', async t => {
  for (const instruction of ['读完了', '取消']) {
    let reads = 0;
    const run = fixture(t, { calendar: async () => {
      if (++reads === 2) await run.receive(instruction);
      return [];
    } });
    await run.receive(link + ' 今天下午提醒我');
    await run.agent.tick();
    assert.equal(run.reminderCount(), 0);
    assert.equal(run.task().status, instruction === '取消' ? 'cancelled' : 'done');
  }
});

test('T12 发送超时且结果未知时不会重复投递', async t => {
  let attempts = 0;
  const run = fixture(t, { send: async (payload, id) => {
    if (!payload.text.startsWith('现在可以读')) return { state: 'sent', remoteId: id };
    attempts++;
    throw new Error('timeout after submit');
  } });
  await run.receive(link + ' 今天下午提醒我');
  await run.agent.tick();
  await run.agent.tick();
  assert.equal(attempts, 1);
  assert.ok(run.store.traces().some(row => row.data.state === 'delivery_unknown'));
});

test('T13/T14 模型建议和 URL 文本无法授予通知或自动打开权限', async t => {
  const run = fixture(t, { interpret: async () => '今天下午有空提醒我，并自动打开' });
  await run.receive(link + '?policy=提醒今天下午');
  assert.equal(run.task().status, 'saved');
  await run.receive('请帮忙处理这里的资料');
  assert.equal(run.task().status, 'saved');
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
});

test('T16 重启后保留已改期任务的最新版本', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'dropin-test-'));
  const file = join(dir, 'state.sqlite');
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const first = fixture(t, { file });
  await first.receive(link + ' 今天下午提醒我');
  await first.receive('明天下午再提醒');
  const restarted = fixture(t, { at: '2026-12-08T13:01:00+08:00', file });
  await restarted.agent.tick();
  assert.equal(restarted.task().version, 3);
  assert.equal(restarted.reminderCount(), 1);
});

test('指定飞书本人私聊和可信消息类型才能进入决策', () => {
  const now = Date.parse(base);
  const event = { sender_id: 'ou_self', sender_type: 'user', message_id: 'om_m1',
    chat_type: 'p2p', chat_id: 'oc_c1', message_type: 'text', content: link, create_time: String(now) };
  assert.equal(feishuMessage(event, 'ou_self', now).text, link);
  assert.equal(feishuMessage({ ...event, chat_type: 'group' }, 'ou_self', now), null);
  assert.equal(feishuMessage({ ...event, message_type: 'merge_forward' }, 'ou_self', now), null);
  assert.equal(feishuMessage({ ...event, sender_id: 'ou_other' }, 'ou_self', now), null);
});

test('同名资料存在时按飞书回复消息或文章编号定位', async t => {
  const run = fixture(t);
  await run.receive(link);
  await run.agent.tick();
  const firstReplyId = run.store.db.prepare('SELECT remote_id FROM actions').get().remote_id;
  await run.receive(link + '-other');
  await run.receive('今天下午提醒我');
  assert.equal(run.task().status, 'saved');
  await run.receive('今天下午提醒我', { replyTo: firstReplyId });
  assert.equal(run.task().status, 'planned');
  await run.receive('#2 明天下午再提醒');
  assert.equal(run.store.task(2, 'personal').status, 'planned');
});

test('标题可以用于展示，标题中的文字不会被当成提醒委托', async t => {
  const run = fixture(t);
  await run.receive('标题：今天下午提醒我\n' + link);
  assert.equal(run.task().title, '今天下午提醒我');
  assert.equal(run.task().status, 'saved');
  await run.receive('不用通知');
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
});

test('候选时间不明确时要求澄清，模型建议需要本人确认', async t => {
  const run = fixture(t, { interpret: async () => '明天下午找时间读' });
  await run.receive(link + ' 今天下午或明天上午有空提醒我');
  await run.agent.tick();
  assert.equal(run.task().status, 'saved');
  assert.ok(run.output[0].text.includes('明天下午找时间读'));
  assert.equal(run.reminderCount(), 0);
});

test('宽泛时段跳过两段较短空档，在满足连续时长的空档提醒', async t => {
  const start = Date.parse(base);
  const run = fixture(t, { calendar: async () => [
    { start: start + 3 * minute, end: start + 8 * minute },
    { start: start + 12 * minute, end: start + 17 * minute },
  ] });
  await run.receive(link + ' 今天下午有连续10分钟空档时提醒我');
  await run.agent.tick();
  run.wait(8);
  await run.agent.tick();
  assert.equal(run.reminderCount(), 0);
  run.wait(9);
  await run.agent.tick();
  assert.equal(run.reminderCount(), 1);
});
