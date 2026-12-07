const api = 'http://127.0.0.1:43817';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

async function request(path, method = 'GET') {
  const response = await fetch(api + path, {
    method, headers: { 'X-DropIn-View': 'folio' }, signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error('DropIn 服务暂不可用');
  return response.json();
}

function sourceLink(entry, label) {
  const url = new URL(entry.url);
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error('无效来源地址');
  const link = element('a', label);
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

const labels = { saved: '待安排', planned: '已安排', paused: '已暂停', started: '已开始' };

export function mountDropIn({ openDocument }) {
  const sidebar = document.querySelector('#project-sidebar');
  if (!sidebar || document.querySelector('#dropin-reading')) return;
  const sheet = element('link');
  sheet.rel = 'stylesheet';
  sheet.href = new URL('./dropin-reading.css', import.meta.url);
  document.head.append(sheet);

  const panel = element('section', '', 'dropin-reading');
  panel.id = 'dropin-reading';
  panel.setAttribute('aria-label', 'DropIn 阅读清单');
  panel.tabIndex = -1;
  const head = element('div', '', 'dropin-reading-head');
  head.append(element('strong', 'DropIn 阅读清单'));
  const refresh = element('button', '刷新', 'small-button');
  refresh.type = 'button';
  head.append(refresh);
  const note = element('div', '', 'dropin-reading-note');
  note.setAttribute('role', 'status');
  const body = element('div', '', 'dropin-reading-body');
  panel.append(head, note, body);
  const footer = sidebar.querySelector('.project-sidebar-footer');
  sidebar.insertBefore(panel, footer);

  function section(title, entries, done) {
    const group = element('details', '', 'dropin-reading-group');
    group.open = body.querySelector(`[data-done="${done}"]`)?.open ?? !done;
    group.dataset.done = done;
    group.append(element('summary', `${title} ${entries.length}`));
    if (!entries.length) {
      group.append(element('p', done ? '暂无已读文章' : '在飞书发链接，即可在这里查看。', 'dropin-reading-note'));
      return group;
    }
    for (const entry of entries) {
      const card = element('div', '', 'dropin-reading-item');
      const name = element('strong', entry.title);
      name.title = entry.title;
      if (entry.title === new URL(entry.url).hostname) name.title = entry.url;
      card.append(name);
      const meta = entry.status === 'planned' && entry.plan.end <= Date.now()
        ? '时段已过' : labels[entry.status];
      if (meta) card.append(element('span', meta, 'dropin-reading-note'));
      const actions = element('div', '', 'dropin-reading-actions');
      if (entry.folio) {
        const open = element('button', '在 Folio 打开');
        open.onclick = async () => {
          try { await openDocument(entry.folio); }
          catch { note.textContent = '当前工作台找不到关联文献，可以打开原文。'; }
        };
        actions.append(open);
      }
      actions.append(sourceLink(entry, '打开原文'));
      const mark = element('button', done ? '移回待读' : '标为已读');
      mark.onclick = async () => {
        mark.disabled = true;
        try {
          await request(`/reading/${entry.id}/${done ? 'unread' : 'done'}`, 'POST');
          await load();
          void refreshOpportunity();
        } catch {
          note.textContent = '更新失败，请稍后重试。';
          mark.disabled = false;
        }
      };
      actions.append(mark);
      card.append(actions);
      group.append(card);
    }
    return group;
  }

  async function load() {
    refresh.disabled = true;
    try {
      const rows = await request('/reading');
      note.textContent = '';
      const unread = section('待读', rows.filter(row => row.status !== 'done'), false);
      const done = section('已读', rows.filter(row => row.status === 'done'), true);
      body.replaceChildren(unread, done);
    } catch {
      note.textContent = '阅读清单暂不可用，请确认本机 DropIn 正在运行。';
    } finally {
      refresh.disabled = false;
    }
  }

  let chip;
  let expires;
  let noticeRevision = 0;
  async function refreshOpportunity() {
    const revision = ++noticeRevision;
    const entry = await request('/opportunity').catch(() => null);
    if (revision !== noticeRevision) return;
    clearTimeout(expires);
    chip?.remove();
    if (!entry || entry.until <= Date.now()) return;
    chip = element('button', '现在可以读', 'small-button dropin-opportunity');
    chip.type = 'button';
    chip.title = entry.title || '查看当前适合开始阅读的文章';
    chip.onclick = async () => {
      if (document.querySelector('#projects-button')?.getAttribute('aria-expanded') === 'false') {
        document.querySelector('#projects-button').click();
      }
      await load();
      const current = await request('/opportunity').catch(() => null);
      if (current?.id === entry.id && current.until > Date.now()) {
        note.replaceChildren(sourceLink(current, current.title || '打开推荐文章'));
      } else {
        note.textContent = '当前阅读空档已变化，仍可从待读打开文章。';
        void refreshOpportunity();
      }
      panel.focus();
    };
    document.querySelector('#feishu-sync-button')?.before(chip);
    expires = setTimeout(() => chip?.remove(), entry.until - Date.now());
  }

  refresh.onclick = () => {
    void load();
    void refreshOpportunity();
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      void load();
      void refreshOpportunity();
    }
  });
  void load();
  void refreshOpportunity();
}
