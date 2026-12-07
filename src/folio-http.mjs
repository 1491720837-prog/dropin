import { createServer } from 'node:http';

export function createFolioServer({ store, agent, chat, origins }) {
  const allowed = new Set(origins);
  return createServer(async (req, res) => {
    const origin = req.headers.origin;
    const localHost = ['127.0.0.1', 'localhost'].some(host => req.headers.host === `${host}:${req.socket.localPort}`);
    if (!localHost || !allowed.has(origin)) {
      res.writeHead(403).end();
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
      res.setHeader('Access-Control-Allow-Headers', 'X-DropIn-View');
      return res.writeHead(204).end();
    }
    if (req.headers['x-dropin-view'] !== 'folio') return reply(403, {});
    const route = req.url;
    try {
      if (req.method === 'GET' && route === '/reading') {
        const entries = store.tasks(chat).filter(task => task.status !== 'cancelled').reverse().map(task => ({
          id: task.id, title: task.title || new URL(task.url).hostname, url: task.url, status: task.status,
          plan: task.plan, folio: store.folioLink(task.id) || null,
        }));
        return reply(200, entries);
      }
      if (req.method === 'GET' && route === '/opportunity') {
        const items = await agent.folio(chat);
        const item = items[0];
        if (!item) return reply(200, null);
        const current = store.task(item.id, chat);
        if (current?.status !== 'planned' || !current.plan) return reply(200, null);
        return reply(200, { ...item, until: current.plan.end - current.plan.minutes * 60_000 });
      }
      const action = route.match(/^\/reading\/(\d+)\/(done|unread)$/);
      if (req.method === 'POST' && action) {
        const updated = store.transaction(() => {
          const task = store.task(Number(action[1]), chat);
          if (!task || task.status === 'cancelled') return false;
          const now = Date.now();
          if (action[2] === 'done' && task.status !== 'done') {
            store.updateTask(task, 'done', task.plan, now);
            store.log(now, 'reading_feedback', { taskId: task.id, state: 'done', source: 'folio' });
          }
          if (action[2] === 'unread' && task.status === 'done') {
            store.updateTask(task, 'saved', null, now);
            store.log(now, 'reading_feedback', { taskId: task.id, state: 'saved', source: 'folio' });
          }
          return true;
        });
        return updated ? reply(200, { ok: true }) : reply(404, {});
      }
      return reply(404, {});
    } catch {
      return reply(503, {});
    }
  });
}
