// 终端交互 + 页面上所有「实时」小部件。纯前端，不依赖任何框架。
interface SiteData {
  base: string; user: string; born: string; prompt: string; cwd: string;
  degree: { start: string; end: string };
  terms: { name: string; start: string; end: string }[];
}
interface Index {
  posts: { id: string; title: string; date: string; tags: string[] }[];
  projects: { name: string; description: string; url: string; language: string | null }[];
}

const site: SiteData = JSON.parse(document.getElementById('site-data')!.textContent!);
const DAY = 86_400_000;
// 只有日期没有时间的值，一律按马来西亚时间（UTC+8）当天 0 点理解
const isDay = (t: string) => /^\d{4}-\d\d-\d\d$/.test(t);
const iso = (t: string) => (isDay(t) ? `${t}T00:00:00+08:00` : t);
site.born = iso(site.born);
site.degree.start = iso(site.degree.start);
site.degree.end = iso(site.degree.end);
site.terms.forEach((t) => { t.start = iso(t.start); t.end = iso(t.end); });
const $ = (id: string) => document.getElementById(id);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const link = (path: string) => site.base + path;
const bar = (p: number, width = 20) => {
  const n = Math.round(Math.min(1, Math.max(0, p)) * width);
  return '█'.repeat(n) + '░'.repeat(width - n);
};

/* ───────── 实时小部件 ───────── */

function ago(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return '刚刚';
  if (s < 3600) return `${Math.floor(s / 60)} 分钟前`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小时前`;
  return `${Math.floor(s / 86400)} 天前`;
}

function termStatus(now = Date.now()): string {
  const cur = site.terms.find((t) => now >= +new Date(t.start) && now <= +new Date(t.end) + DAY);
  if (cur) {
    const start = +new Date(cur.start), end = +new Date(cur.end) + DAY;
    const week = Math.floor((now - start) / (7 * DAY)) + 1;
    const total = Math.ceil((end - start) / (7 * DAY));
    const p = (now - start) / (end - start);
    return `${esc(cur.name)} · 第 ${week} / ${total} 周  <span class="bar">${bar(p)}</span> ${Math.floor(p * 100)}%`;
  }
  const next = site.terms.find((t) => +new Date(t.start) > now);
  if (next) return `假期中 · 距 ${esc(next.name)} 开学还有 ${Math.ceil((+new Date(next.start) - now) / DAY)} 天`;
  return '假期中';
}

function degreeStatus(now = Date.now()): string {
  const start = +new Date(site.degree.start), end = +new Date(site.degree.end);
  const p = (now - start) / (end - start);
  if (p >= 1) return '已毕业';
  if (p < 0) return `距入学还有 ${Math.ceil((start - now) / DAY)} 天`;
  return `<span class="bar">${bar(p)}</span> ${(p * 100).toFixed(1)}% · 距毕业约 ${Math.ceil((end - now) / DAY)} 天`;
}

function meter(p: number, label: string, width = innerWidth < 600 ? 8 : 24): string {
  const q = Math.min(1, Math.max(0, p));
  const n = Math.round(q * width);
  return `[<span class="bar">${'|'.repeat(n)}</span>${' '.repeat(width - n)}<span class="muted">${esc(label)}</span>]`;
}
function meterTerm(now = Date.now()): string {
  const cur = site.terms.find((t) => now >= +new Date(t.start) && now <= +new Date(t.end) + DAY);
  if (!cur) {
    const next = site.terms.find((t) => +new Date(t.start) > now);
    return meter(0, next ? ` 假期 · ${Math.ceil((+new Date(next.start) - now) / DAY)} 天后开学` : ' 假期');
  }
  const start = +new Date(cur.start), end = +new Date(cur.end) + DAY;
  const week = Math.floor((now - start) / (7 * DAY)) + 1, total = Math.ceil((end - start) / (7 * DAY));
  return meter((now - start) / (end - start), ` 第 ${week}/${total} 周`);
}
function meterDegree(now = Date.now()): string {
  const start = +new Date(site.degree.start), end = +new Date(site.degree.end);
  const p = (now - start) / (end - start);
  return meter(p, p >= 1 ? ' 已毕业' : ` ${(Math.max(0, p) * 100).toFixed(2)}% · 剩 ${Math.max(0, Math.ceil((end - now) / DAY))} 天`);
}
function meterDay(): string {
  // 吉隆坡时间今天已经过去了多少
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()).split(':').map(Number);
  const p = (parts[0] * 3600 + parts[1] * 60 + parts[2]) / 86400;
  return meter(p, ` 今天 ${(p * 100).toFixed(1)}%`);
}

function clock(): string {
  return new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Kuala_Lumpur', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()) + ' 吉隆坡';
}

function describeEvent(e: any): string {
  const repo = `<a href="https://github.com/${esc(e.repo.name)}">${esc(e.repo.name.split('/')[1] ?? e.repo.name)}</a>`;
  const p = e.payload ?? {};
  switch (e.type) {
    case 'PushEvent': return `push 到 ${repo}${p.ref ? ` <span class="muted">(${esc(String(p.ref).replace('refs/heads/', ''))})</span>` : ''}`;
    case 'CreateEvent': return p.ref_type === 'repository' ? `创建仓库 ${repo}` : `在 ${repo} 创建${p.ref_type === 'tag' ? '标签' : '分支'} ${esc(p.ref ?? '')}`;
    case 'PullRequestEvent': return `${p.action === 'opened' ? '发起' : p.action === 'closed' ? '关闭/合并' : '更新'} PR #${p.number} · ${repo}`;
    case 'IssuesEvent': return `${p.action === 'opened' ? '新建' : '更新'} issue · ${repo}`;
    case 'IssueCommentEvent': return `评论 · ${repo}`;
    case 'WatchEvent': return `star 了 ${repo}`;
    case 'ForkEvent': return `fork 了 ${repo}`;
    case 'ReleaseEvent': return `发布 ${esc(p.release?.tag_name ?? '')} · ${repo}`;
    case 'PublicEvent': return `公开了 ${repo}`;
    case 'DeleteEvent': return `在 ${repo} 删除分支`;
    default: return `${esc(String(e.type).replace('Event', ''))} · ${repo}`;
  }
}

let events: any[] | null = null;
async function loadEvents(force = false): Promise<any[] | null> {
  const key = 'gh-events';
  if (!force) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (cached && Date.now() - cached.t < 90_000) return (events = cached.d);
    } catch {}
  }
  try {
    const res = await fetch(`https://api.github.com/users/${site.user}/events/public?per_page=15`);
    if (!res.ok) throw new Error(String(res.status));
    events = await res.json();
    sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: events }));
  } catch {
    /* 读不到（限流或断网）就保留上一次的结果 */
  }
  return events;
}

function renderLive() {
  document.querySelectorAll<HTMLElement>('[data-live]').forEach((el) => {
    switch (el.dataset.live) {
      case 'clock': el.textContent = clock(); break;
      case 'uptime': el.textContent = `${Math.max(0, Math.floor((Date.now() - +new Date(site.born)) / DAY))} 天`; break;
      case 'term': el.innerHTML = termStatus(); break;
      case 'degree': el.innerHTML = degreeStatus(); break;
      case 'github':
        if (events?.length) el.innerHTML = `${ago(events[0].created_at)} · ${describeEvent(events[0])}`;
        else if (events) el.textContent = '最近没有公开动态';
        break;
      case 'github-feed':
        if (events?.length) el.innerHTML = events.slice(0, Number(el.dataset.count ?? 8)).map((e) => `<li><time>${ago(e.created_at).padStart(6, ' ')}</time><span>${describeEvent(e)}</span></li>`).join('');
        break;
      case 'ago': el.textContent = ago(el.dataset.time!); break;
      case 'meter-term': el.innerHTML = meterTerm(); break;
      case 'meter-degree': el.innerHTML = meterDegree(); break;
      case 'meter-day': el.innerHTML = meterDay(); break;
      case 'github-ago': el.textContent = events?.length ? ago(events[0].created_at) : '…'; break;
      case 'github-what':
        if (events?.length) { el.innerHTML = describeEvent(events[0]); el.classList.remove('muted'); }
        else if (events) el.textContent = '最近没有公开动态';
        break;
      case 'repo-state': {
        const active = Date.now() - +new Date(el.dataset.time!) < 7 * DAY;
        el.textContent = active ? 'active' : 'idle';
        el.className = active ? 'ok' : 'muted';
        break;
      }
    }
  });
}

/* ───────── git log --graph：把文章、学业节点、GitHub 动态合成一条时间线 ───────── */

interface Entry { t: string; lane: 'life' | 'write' | 'code'; msg: string; href?: string; html?: string; id?: string; day?: boolean }
const LANES = ['life', 'write', 'code'] as const;
const logEl = $('life-log');
const baseEntries: Entry[] = (logEl ? (JSON.parse($('life-data')!.textContent!) as Entry[]) : []).map((e) => ({ ...e, day: isDay(e.t), t: iso(e.t) }));
const hidden = new Set<string>(JSON.parse(sessionStorage.getItem('lanes-hidden') ?? '[]'));
let seen: Set<string> | null = null;
let hadCode = false; // 第一次拿到 GitHub 动态时不闪，之后新出现的才闪

function hash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}
function graph(lane: string, future: boolean): string {
  return LANES.filter((l) => !hidden.has(l)).map((l) => `<i class="l-${l}">${l === lane ? (future ? '○' : '●') : '│'}</i>`).join(' ');
}
function renderLog() {
  if (!logEl) return;
  const now = Date.now();
  const code: Entry[] = (events ?? []).slice(0, 12).map((e) => ({ t: e.created_at, lane: 'code', msg: '', html: describeEvent(e), id: String(e.id) }));
  const all = [...baseEntries, ...code].filter((e) => !hidden.has(e.lane));
  const future = all.filter((e) => +new Date(e.t) > now).sort((a, b) => +new Date(a.t) - +new Date(b.t)).slice(0, 2).reverse();
  const past = all.filter((e) => +new Date(e.t) <= now).sort((a, b) => +new Date(b.t) - +new Date(a.t)).slice(0, 30);
  const fresh = new Set<string>();
  const row = (e: Entry, isFuture: boolean, head: boolean) => {
    const key = e.id ?? e.t + e.msg;
    const isNew = hadCode && seen !== null && e.lane === 'code' && !seen.has(key);
    fresh.add(key);
    const text = e.html ?? (e.href ? `<a href="${esc(e.href)}">${esc(e.msg)}</a>` : esc(e.msg));
    const when = isFuture ? `${Math.ceil((+new Date(e.t) - now) / DAY)} 天后` : e.day && now - +new Date(e.t) < DAY ? '今天' : ago(e.t);
    return `<li class="${isFuture ? 'future' : ''}${isNew ? ' new' : ''}"><span class="graph">${graph(e.lane, isFuture)}</span><span class="hash hide-sm">${hash(key)}</span><time title="${esc(e.t.slice(0, 10))}">${when}</time><span>${head ? '<b class="head">(HEAD)</b> ' : ''}<em class="l-${e.lane} hide-sm">${e.lane}:</em> ${text}</span></li>`;
  };
  logEl.innerHTML = [...future.map((e) => row(e, true, false)), ...past.map((e, i) => row(e, false, i === 0))].join('') || '<li class="muted">（没有选中的分支）</li>';
  seen = fresh;
  if (code.length) hadCode = true;
}
$('lane-filter')?.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
  const lane = btn.dataset.lane!;
  btn.setAttribute('aria-pressed', String(!hidden.has(lane)));
  btn.addEventListener('click', () => {
    hidden.has(lane) ? hidden.delete(lane) : hidden.add(lane);
    btn.setAttribute('aria-pressed', String(!hidden.has(lane)));
    sessionStorage.setItem('lanes-hidden', JSON.stringify([...hidden]));
    seen = null;
    renderLog();
  });
});

renderLive();
renderLog();
setInterval(renderLive, 1000);
setInterval(renderLog, 60_000);
if (document.querySelector('[data-live^="github"]') || logEl) {
  loadEvents().then(() => { renderLive(); renderLog(); });
  setInterval(() => { if (!document.hidden) loadEvents(true).then(() => { renderLive(); renderLog(); }); }, 120_000);
}

/* ───────── 配色 ───────── */

const THEMES = ['dark', 'light', 'matrix', 'amber'];
function setTheme(name: string) {
  document.documentElement.dataset.theme = name;
  localStorage.setItem('theme', name);
}
$('theme-btn')?.addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme ?? 'dark';
  setTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length]);
});

/* ───────── 命令行 ───────── */

const output = $('term-output')!;
const form = $('term-form') as HTMLFormElement;
const input = $('term-input') as HTMLInputElement;
const ps1 = `<span class="ps1">${esc(site.prompt)}:<b>${esc(site.cwd)}</b>$</span>`;

const PAGES: Record<string, string> = {
  '~': '/', '/': '/', home: '/', posts: '/archive/', archive: '/archive/', projects: '/projects/',
  resume: '/resume/', now: '/now/', about: '/about/', tags: '/tags/', weekly: '/tags/周报/',
};

let index: Index | null = null;
async function getIndex(): Promise<Index> {
  if (!index) index = await (await fetch(link('/index.json'))).json();
  return index!;
}

function print(html: string) {
  const div = document.createElement('div');
  div.innerHTML = html;
  output.appendChild(div);
}
function go(path: string) {
  print(`<span class="muted">→ ${esc(path)}</span>`);
  location.href = link(path);
}
const clean = (s: string) => s.replace(/^(\.\/|~\/)/, '').replace(/^posts\//, '').replace(/\.mdx?$/, '').replace(/\/$/, '');

const HELP: [string, string][] = [
  ['help', '显示这份帮助'],
  ['ls [posts|projects|tags]', '列出文章 / 项目 / 标签'],
  ['cat <文章名>', '打开一篇文章，也可以 cat resume / about'],
  ['cd <页面>', '跳转：~ posts projects resume now about tags'],
  ['grep <关键词>', '按标题和标签搜索文章'],
  ['status', '此刻的 GitHub 动态和学习进度'],
  ['htop / log', '回到首页的进程监视器和提交记录'],
  ['whoami / now / weekly', '关于 / 此刻 / 自动周报'],
  ['theme [名字]', `切换配色：${THEMES.join(' ')}`],
  ['date / history / clear', '时间 / 历史命令 / 清屏'],
];

const commands: Record<string, (args: string[]) => void | Promise<void>> = {
  help() {
    print(HELP.map(([c, d]) => `<span class="ok">${esc(c.padEnd(26))}</span>${esc(d)}`).join('\n') + '\n<span class="muted">上下方向键翻历史，Tab 自动补全。不想打字就点上面的按钮。</span>');
  },
  async ls(args) {
    const dir = clean(args.find((a) => !a.startsWith('-')) ?? '');
    const idx = await getIndex();
    if (dir === 'projects') {
      print(idx.projects.map((p) => `<a href="${esc(p.url)}">${esc(p.name)}</a>  <span class="muted">${esc(p.language ?? '')}  ${esc(p.description.slice(0, 60))}</span>`).join('\n') || '（空）');
    } else if (dir === 'tags') {
      const tags = [...new Set(idx.posts.flatMap((p) => p.tags))];
      print(tags.map((t) => `<a href="${link(`/tags/${encodeURIComponent(t)}/`)}">#${esc(t)}</a>`).join('  ') || '（空）');
    } else if (dir === '' && site.cwd === '~') {
      print(['posts/', 'projects/', 'tags/', 'resume.md', 'about.md', 'now.md'].map((n) => `<span class="${n.endsWith('/') ? 'ok' : ''}">${n}</span>`).join('  '));
    } else if (dir === '' || dir === 'posts') {
      print(idx.posts.map((p) => `<span class="muted">${p.date}</span>  <a href="${link(`/blog/${p.id}/`)}">${esc(p.id)}.md</a>  ${esc(p.title)}`).join('\n') || '（空）');
    } else {
      print(`ls: ${esc(dir)}: 没有这个目录`);
    }
  },
  async cat(args) {
    const name = clean(args[0] ?? '');
    if (!name) return print('用法：cat <文章名>，先 ls posts 看看有什么');
    if (PAGES[name]) return go(PAGES[name]);
    const idx = await getIndex();
    const q = name.toLowerCase();
    const hit = idx.posts.find((p) => p.id === name) ?? idx.posts.find((p) => p.id.includes(q) || p.title.toLowerCase().includes(q));
    if (hit) go(`/blog/${hit.id}/`);
    else print(`cat: ${esc(name)}: 没有这个文件`);
  },
  cd(args) {
    const name = clean(args[0] ?? '~') || '~';
    if (name === '..') return go('/');
    if (PAGES[name]) go(PAGES[name]);
    else print(`cd: ${esc(name)}: 没有这个目录`);
  },
  async grep(args) {
    const q = args.join(' ').toLowerCase();
    if (!q) return print('用法：grep <关键词>');
    const idx = await getIndex();
    const hits = idx.posts.filter((p) => p.title.toLowerCase().includes(q) || p.id.includes(q) || p.tags.some((t) => t.toLowerCase().includes(q)));
    print(hits.map((p) => `<span class="muted">${p.date}</span>  <a href="${link(`/blog/${p.id}/`)}">${esc(p.title)}</a>`).join('\n') || `没有匹配「${esc(q)}」的文章`);
  },
  async status() {
    const ev = await loadEvents();
    print([
      `<span class="ok">●</span> GitHub  ${ev?.length ? `${ago(ev[0].created_at)} · ${describeEvent(ev[0])}` : '暂时读不到'}`,
      `<span class="ok">●</span> 学期    ${termStatus()}`,
      `<span class="ok">●</span> 学位    ${degreeStatus()}`,
      `<span class="ok">●</span> 时间    ${clock()}`,
    ].join('\n'));
  },
  theme(args) {
    if (!args[0]) return print(`当前：${document.documentElement.dataset.theme}　可选：${THEMES.join(' ')}`);
    if (!THEMES.includes(args[0])) return print(`theme: 没有 ${esc(args[0])}，可选：${THEMES.join(' ')}`);
    setTheme(args[0]);
    print(`已切换到 ${args[0]}`);
  },
  whoami: () => go('/about/'),
  now: () => go('/now/'),
  weekly: () => go('/tags/周报/'),
  resume: () => go('/resume/'),
  projects: () => go('/projects/'),
  htop: () => go('/'),
  top: () => go('/'),
  log: () => go('/'),
  git: (args) => (args[0] === 'log' ? go('/') : print(`git: 这里只支持 <span class="ok">git log</span>`)),
  neofetch: () => go('/'),
  pwd: () => print(esc(site.cwd.replace('~', `/home/${site.prompt.split('@')[0]}`))),
  date: () => print(esc(new Date().toString())),
  echo: (args) => print(esc(args.join(' '))),
  history: () => print(history.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n')),
  clear: () => { output.innerHTML = ''; },
  github: () => { location.href = `https://github.com/${site.user}`; },
  rss: () => go('/rss.xml'),
  sudo: () => print('<span class="warn">procode 不在 sudoers 文件中。此事将被报告。</span>'),
  exit: () => print('这是网页，关掉标签页就行 :)'),
};
commands.open = commands.cat;
commands.search = commands.grep;
commands.ll = commands.ls;

const history: string[] = JSON.parse(sessionStorage.getItem('term-history') ?? '[]');
let cursor = history.length;

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const line = input.value.trim();
  input.value = '';
  print(`${ps1} ${esc(line)}`);
  if (!line) return;
  history.push(line);
  cursor = history.length;
  sessionStorage.setItem('term-history', JSON.stringify(history.slice(-50)));
  const [name, ...args] = line.split(/\s+/);
  const fn = commands[name.toLowerCase()];
  try {
    if (fn) await fn(args);
    else print(`${esc(name)}: 找不到命令，输入 <span class="ok">help</span> 看看能用什么`);
  } catch {
    print('<span class="warn">出错了，稍后再试</span>');
  }
  form.scrollIntoView({ block: 'nearest' });
});

input.addEventListener('keydown', async (ev) => {
  if (ev.key === 'ArrowUp' && cursor > 0) { ev.preventDefault(); input.value = history[--cursor]; }
  else if (ev.key === 'ArrowDown') { ev.preventDefault(); cursor = Math.min(history.length, cursor + 1); input.value = history[cursor] ?? ''; }
  else if (ev.key === 'l' && ev.ctrlKey) { ev.preventDefault(); commands.clear([]); }
  else if (ev.key === 'Tab') {
    ev.preventDefault();
    const parts = input.value.split(/\s+/);
    let pool: string[];
    if (parts.length <= 1) pool = Object.keys(commands);
    else {
      const idx = await getIndex().catch(() => null);
      pool = [...Object.keys(PAGES).filter((k) => /^[a-z]/.test(k)), ...(idx?.posts.map((p) => p.id) ?? []), ...THEMES];
    }
    const last = parts[parts.length - 1].toLowerCase();
    const hits = [...new Set(pool.filter((c) => c.startsWith(last)))];
    if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(' ') + ' '; }
    else if (hits.length > 1) print(hits.map(esc).join('  '));
  }
});

// 点终端空白处聚焦输入框；按 / 也可以
$('term-body')!.addEventListener('click', (ev) => {
  if ((ev.target as HTMLElement).closest('a, button, input, pre, code')) return;
  if (String(getSelection())) return;
  input.focus({ preventScroll: true });
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === '/' && document.activeElement !== input) { ev.preventDefault(); input.focus(); }
});
