import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { Agent } from './agent.mjs';
import { Store, actionId } from './store.mjs';
import { feishuCalendar, listenFeishu, sendFeishu } from './feishu.mjs';
import { folioLink, matchBackup } from './folio.mjs';
import { decide } from './policy.mjs';
import { createFolioServer } from './folio-http.mjs';
import { createInterpreter } from './model.mjs';

try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }

const [command, ...args] = process.argv.slice(2);
const file = resolve(process.env.DROPIN_DB || '.dropin/state.sqlite');
const owner = process.env.DROPIN_FEISHU_OWNER;

function openStore() {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  return new Store(file);
}

async function demo() {
  const store = new Store(':memory:');
  let now = Date.parse('2026-12-07T13:59:55+08:00');
  let lastRead = 0;
  const agent = new Agent({
    store, clock: () => now,
    calendar: async (start, end) => ++lastRead === 2 ? [{ start, end }] : [],
    send: async (payload, key) => {
      console.log(`\n[模拟飞书]\n${payload.text}`);
      return { state: 'sent', remoteId: key };
    },
  });
  await agent.receive({ id: 'demo1', chat: 'demo', now,
    text: 'https://www.gnu.org/philosophy/free-sw.html 今天下午2点提醒我，留20分钟' });
  await agent.tick();
  now = Date.parse('2026-12-07T14:00:00+08:00');
  await agent.tick();
  console.log('\n执行前插入会议，消息暂缓。');
  now += 60_000;
  await agent.tick();
  console.table(store.traces().filter(row => row.kind === 'decision').map(({ data }) => ({
    stage: data.phase, action: data.decision.action, reason: data.decision.reason,
    replay: JSON.stringify(decide(data.context)) === JSON.stringify(data.decision) ? '一致' : '变化',
  })));
  store.close();
}

async function serve() {
  if (!/^ou_[a-zA-Z0-9]+$/.test(owner ?? '')) throw new Error('请设置 DROPIN_FEISHU_OWNER 为本人飞书 open_id');
  const store = openStore();
  const agent = new Agent({ store, calendar: feishuCalendar, send: sendFeishu,
    interpret: createInterpreter({
      url: process.env.DROPIN_MODEL_URL, model: process.env.DROPIN_MODEL_NAME, apiKey: process.env.DROPIN_MODEL_KEY,
    }),
  });
  const chat = process.env.DROPIN_FOLIO_CHAT;
  const origins = (process.env.DROPIN_FOLIO_ORIGINS ??
    'http://127.0.0.1:4319,http://localhost:4319,http://127.0.0.1:4318,http://localhost:4318').split(',');
  let folioServer;
  if (/^oc_[a-zA-Z0-9]+$/.test(chat ?? '')) {
    folioServer = createFolioServer({ store, agent, chat, origins });
    folioServer.on('error', error => console.error('Folio 面板监听失败', error.code));
    folioServer.listen(43817, '127.0.0.1', () => console.error('Folio 阅读面板已接通。'));
  }
  let tick;
  function drain() {
    if (tick) return tick;
    tick = agent.tick().catch(error => console.error('提醒运行失败', error.message)).finally(() => { tick = null; });
    return tick;
  }

  const stop = new AbortController();
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => stop.abort());
  const timer = setInterval(drain, 15_000);
  console.error('DropIn 已启动。私聊收到明确授权后才会安排外部提醒。');
  drain();
  try {
    await listenFeishu({ owner, signal: stop.signal, handle: async message => {
      await agent.receive(message);
      await drain();
    } });
  } finally {
    clearInterval(timer);
    await tick;
    if (folioServer?.listening) await new Promise(resolve => folioServer.close(resolve));
    store.close();
  }
}

async function main() {
  if (command === 'demo') return demo();
  if (command === 'serve') return serve();
  if (command === 'smoke-feishu') {
    if (!/^ou_[a-zA-Z0-9]+$/.test(owner ?? '')) throw new Error('请先设置本人飞书 open_id');
    const result = await sendFeishu({ user: owner,
      text: 'DropIn 已进入联调。可回复「帮助」，或者发一条链接加「2 分钟后提醒我，留 5 分钟」。' },
    actionId('smoke', owner, new Date().toISOString().slice(0, 10)));
    console.log(JSON.stringify(result));
    if (result.state !== 'sent') process.exitCode = 1;
    return;
  }
  if (['trace', 'replay', 'tasks', 'folio', 'link-folio', 'folio-link'].includes(command)) {
    const store = openStore();
    try {
      if (command === 'tasks') console.log(JSON.stringify(store.tasks(), null, 2));
      if (command === 'trace') console.log(JSON.stringify(store.traces(Number(args[0]) || 25), null, 2));
      if (command === 'replay') {
        const rows = store.traces(Number(args[0]) || 100).filter(row => row.kind === 'decision');
        const results = rows.map(row => {
          const replayed = decide(row.data.context);
          return { traceId: row.id, recorded: row.data.decision, replayed,
            equal: JSON.stringify(row.data.decision) === JSON.stringify(replayed) };
        });
        console.log(JSON.stringify(results, null, 2));
        if (results.some(result => !result.equal)) process.exitCode = 1;
      }
      if (command === 'link-folio' || command === 'folio-link') {
        const id = Number(args[0]);
        const task = store.tasks().find(item => item.id === id);
        if (!task) throw new Error('请提供 DropIn 文章编号。');
        if (command === 'link-folio') {
          if (!args[1]) throw new Error('请提供 Folio 完整项目备份的路径。');
          store.linkFolio(id, matchBackup(args[1], task.url));
        }
        const mapping = store.folioLink(id);
        if (!mapping) throw new Error('先使用 link-folio 关联该资料。');
        console.log(folioLink(mapping, process.env.DROPIN_FOLIO_URL));
      }
      if (command === 'folio') {
        if (!/^oc_[a-zA-Z0-9]+$/.test(args[0] ?? '')) throw new Error('请提供已绑定的飞书会话 ID');
        const opportunities = await new Agent({ store, calendar: feishuCalendar }).folio(args[0], { mappedOnly: args.includes('--mapped') });
        console.log(JSON.stringify(opportunities.map(item => {
          const mapping = store.folioLink(item.id);
          return { ...item, folioUrl: mapping ? folioLink(mapping, process.env.DROPIN_FOLIO_URL) : null };
        }), null, 2));
      }
    } finally { store.close(); }
    return;
  }
  console.log('用法：npm run demo、npm start、node src/cli.mjs trace|replay|tasks|folio|link-folio|folio-link');
}

await main();
