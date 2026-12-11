// 页面上所有会自己更新的东西：时钟、学期周数、GitHub 动态，以及首页那幅「窗外」。
interface SiteData {
  user: string;
  degree: { start: string; end: string };
  terms: { name: string; start: string; end: string }[];
}
const site: SiteData = JSON.parse(document.getElementById('site-data')!.textContent!);
const DAY = 86_400_000;
// 只有日期没有时间的值，一律按马来西亚时间（UTC+8）当天 0 点理解
const iso = (t: string) => (/^\d{4}-\d\d-\d\d$/.test(t) ? `${t}T00:00:00+08:00` : t);
site.degree.start = iso(site.degree.start);
site.degree.end = iso(site.degree.end);
site.terms.forEach((t) => { t.start = iso(t.start); t.end = iso(t.end); });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function ago(t: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso(t)).getTime()) / 1000);
  if (s < 60) return '刚刚';
  if (s < 3600) return `${Math.floor(s / 60)} 分钟前`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小时前`;
  return `${Math.floor(s / 86400)} 天前`;
}

/** 当前学期：第几周、共几周、进度；假期时给出下一个学期 */
function term(now = Date.now()) {
  const cur = site.terms.find((t) => now >= +new Date(t.start) && now <= +new Date(t.end) + DAY);
  if (cur) {
    const start = +new Date(cur.start), end = +new Date(cur.end) + DAY;
    return { name: cur.name, week: Math.floor((now - start) / (7 * DAY)) + 1, total: Math.ceil((end - start) / (7 * DAY)), p: (now - start) / (end - start) };
  }
  const next = site.terms.find((t) => +new Date(t.start) > now);
  return { next: next ? { name: next.name, days: Math.ceil((+new Date(next.start) - now) / DAY) } : null };
}

/** 吉隆坡此刻是几点（带小数的小时） */
function klHour(): number {
  // 在网址后加 ?hour=13 可以预览其他时段的天色
  const forced = new URLSearchParams(location.search).get('hour');
  if (forced !== null && !Number.isNaN(Number(forced))) return ((Number(forced) % 24) + 24) % 24;
  const [h, m, s] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()).split(':').map(Number);
  return (h % 24) + m / 60 + s / 3600;
}
const klClock = () => new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Kuala_Lumpur', hour12: false, hour: '2-digit', minute: '2-digit' }).format(new Date());

function describeEvent(e: any): string {
  const repo = e.repo.name.split('/')[1] ?? e.repo.name;
  const p = e.payload ?? {};
  switch (e.type) {
    case 'PushEvent': return `推送代码到 ${repo}`;
    case 'CreateEvent': return p.ref_type === 'repository' ? `创建仓库 ${repo}` : `在 ${repo} 创建${p.ref_type === 'tag' ? '标签' : '分支'}`;
    case 'PullRequestEvent': return `${p.action === 'opened' ? '发起' : p.action === 'closed' ? '合并/关闭' : '更新'} ${repo} 的 PR #${p.number}`;
    case 'IssuesEvent': return `${p.action === 'opened' ? '新建' : '更新'} ${repo} 的 issue`;
    case 'IssueCommentEvent': return `在 ${repo} 评论`;
    case 'WatchEvent': return `star 了 ${repo}`;
    case 'ForkEvent': return `fork 了 ${repo}`;
    case 'ReleaseEvent': return `发布 ${repo} ${p.release?.tag_name ?? ''}`.trim();
    case 'PublicEvent': return `公开了 ${repo}`;
    default: return `${String(e.type).replace('Event', '')} · ${repo}`;
  }
}

let events: any[] | null = null;
async function loadEvents(force = false) {
  const key = 'gh-events';
  if (!force) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (cached && Date.now() - cached.t < 90_000) { events = cached.d; return; }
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
}

function renderLive() {
  const t = term();
  document.querySelectorAll<HTMLElement | SVGElement>('[data-live]').forEach((el) => {
    switch (el.dataset.live) {
      case 'clock': el.textContent = `${klClock()} 吉隆坡`; break;
      case 'week': el.textContent = 'week' in t ? `第 ${t.week} 周` : '假期'; break;
      case 'term':
        el.textContent = 'week' in t ? `${t.name} · 第 ${t.week} / ${t.total} 周 · ${Math.floor(t.p! * 100)}%` : t.next ? `假期中 · ${t.next.days} 天后 ${t.next.name} 开学` : '假期中';
        break;
      case 'billboard': el.textContent = 'week' in t ? `WEEK ${t.week}/${t.total}` : 'BREAK'; break;
      case 'github-ago': if (events?.length) el.textContent = ago(events[0].created_at); break;
      case 'github':
        if (events?.length) el.textContent = `${ago(events[0].created_at)} · ${describeEvent(events[0])}`;
        else if (events) el.textContent = '最近没有公开动态';
        break;
      case 'github-feed':
        if (events?.length) el.innerHTML = events.slice(0, Number(el.dataset.count ?? 8)).map((e) => `<li><time>${ago(e.created_at)}</time><a href="https://github.com/${esc(e.repo.name)}">${esc(describeEvent(e))}</a></li>`).join('');
        break;
      case 'ago': el.textContent = ago(el.dataset.time!); break;
    }
  });
}

/* ───────── 首页的「窗外」 ───────── */

const scene = document.getElementById('scene') as SVGSVGElement | null;
const PHASES = {
  night: { a: '#090d20', b: '#1e2449', bld: '#0b1029', far: '#141b3f', ground: '#070a1a', stars: 1 },
  dawn: { a: '#2a2f5f', b: '#e9a47f', bld: '#131836', far: '#3d3c69', ground: '#0c0f24', stars: 0.25 },
  day: { a: '#4f97d3', b: '#c4e2f3', bld: '#1c2747', far: '#7c9dc0', ground: '#141c33', stars: 0 },
  dusk: { a: '#27285a', b: '#e2805d', bld: '#11152f', far: '#3a3764', ground: '#0a0d20', stars: 0.3 },
};
function renderScene() {
  if (!scene) return;
  const h = klHour();
  const phase = h < 5.5 || h >= 19.7 ? 'night' : h < 7.2 ? 'dawn' : h < 17.8 ? 'day' : 'dusk';
  const c = PHASES[phase];
  scene.querySelector('#sky-a')!.setAttribute('stop-color', c.a);
  scene.querySelector('#sky-b')!.setAttribute('stop-color', c.b);
  scene.style.setProperty('--bld', c.bld);
  scene.style.setProperty('--far', c.far);
  scene.style.setProperty('--ground', c.ground);
  (scene.querySelector('#stars') as SVGElement).style.opacity = String(c.stars);
  scene.dataset.phase = phase;

  // 太阳 7→19 点、月亮 19→次日 7 点，各自从左到右划一道弧
  const sun = h >= 7 && h < 19;
  const f = sun ? (h - 7) / 12 : ((h + 24 - 19) % 24) / 12;
  const x = 40 + f * 320, y = 250 - Math.sin(Math.PI * f) * 190;
  scene.querySelector('#orb')!.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  scene.querySelector('#orb-disc')!.setAttribute('fill', sun ? '#ffe7a0' : '#f3f0e2');
  scene.querySelector<SVGElement>('[data-key="time"]')!.dataset.caption = `${sun ? '太阳' : '月亮'} · 吉隆坡 ${klClock()}`;

  const t = term();
  scene.querySelector<SVGElement>('[data-key="study"]')!.dataset.caption = 'week' in t ? `广告牌 · ${t.name}，第 ${t.week} / ${t.total} 周` : '广告牌 · 假期中';
  if (events?.length) {
    const recent = Date.now() - +new Date(events[0].created_at) < DAY;
    scene.querySelector('#beacon')!.classList.toggle('on', recent);
    scene.querySelector<SVGElement>('[data-key="github"]')!.dataset.caption = `路过的列车 · ${ago(events[0].created_at)}${describeEvent(events[0])}`;
  }
}

const caption = document.getElementById('scene-caption');
function highlight(key: string | null) {
  document.querySelectorAll('.hl').forEach((el) => el.classList.remove('hl'));
  if (key) document.querySelectorAll(`[data-key="${key}"]`).forEach((el) => el.classList.add('hl'));
  if (!caption) return;
  const obj = key ? scene?.querySelector<SVGElement>(`.obj[data-key="${key}"]`) : null;
  caption.textContent = obj?.dataset.caption ?? caption.dataset.default!;
}
document.querySelectorAll<HTMLElement | SVGElement>('[data-key]').forEach((el) => {
  el.addEventListener('mouseenter', () => highlight(el.dataset.key!));
  el.addEventListener('mouseleave', () => highlight(null));
  el.addEventListener('focus', () => highlight(el.dataset.key!));
  el.addEventListener('blur', () => highlight(null));
});

// 有新动态时，让列车开过去一趟
let lastEventId: string | null = null;
function runTrain() {
  const train = scene?.querySelector<SVGElement>('#train');
  if (!train || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  train.classList.remove('go');
  void train.getBoundingClientRect();
  train.classList.add('go');
}
function afterEvents() {
  renderLive();
  renderScene();
  const id = events?.[0]?.id ?? null;
  if (id && id !== lastEventId) runTrain();
  lastEventId = id;
}

renderLive();
renderScene();
setInterval(renderLive, 20_000);
setInterval(renderScene, 60_000);
if (scene || document.querySelector('[data-live^="github"]')) {
  loadEvents().then(afterEvents);
  setInterval(() => { if (!document.hidden) loadEvents(true).then(afterEvents); }, 120_000);
}
