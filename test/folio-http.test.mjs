import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Store } from '../src/store.mjs';
import { Agent } from '../src/agent.mjs';
import { createFolioServer } from '../src/folio-http.mjs';

test('Folio shows unscheduled links, records read feedback, and restricts access to its local origin', async () => {
  const store = new Store(':memory:');
  const chat = 'oc_reading';
  const origin = 'http://127.0.0.1:4319';
  const agent = new Agent({ store });
  const server = createFolioServer({ store, agent, chat, origins: [origin] });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = { Origin: origin, 'X-DropIn-View': 'folio' };
  const request = (path, method) => fetch(base + path, { headers, method });
  try {
    const now = Date.now();
    await agent.receive({ id: 'one', chat, now, text: 'https://example.org/reading' });
    await agent.receive({ id: 'two', chat: 'oc_other', now, text: 'https://example.com/other' });
    const initial = await (await request('/reading')).json();
    assert.deepEqual(initial.map(({ id, status }) => [id, status]), [[1, 'saved']]);
    assert.equal((await request('/reading/2/done', 'POST')).status, 404);
    assert.equal((await request('/reading/1/done', 'POST')).status, 200);
    assert.equal((await (await request('/reading')).json())[0].status, 'done');
    assert.equal((await request('/reading/1/unread', 'POST')).status, 200);
    assert.equal((await (await request('/reading')).json())[0].status, 'saved');
    assert.equal((await fetch(base + '/reading', { headers: { ...headers, Origin: 'https://example.net' } })).status, 403);
  } finally {
    await new Promise(resolve => server.close(resolve));
    store.close();
  }
});
