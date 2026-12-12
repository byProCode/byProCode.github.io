// 页面上所有会自己更新的东西：时钟、日历、学期周数、学位进度、GitHub 动态。
interface SiteData {
  user: string;
  degree: { start: string; end: string };
  terms: { name: string; start: string; end: string }[];
}
const site: SiteData = JSON.parse(document.getElementById('site-data')!.textContent!);
const DAY = 86_400_000;
const zh = document.documentElement.lang !== 'en';
const tx = (a: string, b: string) => (zh ? a : b);
// 只有日期没有时间的值，一律按马来西亚时间（UTC+8）当天 0 点理解
const iso = (t: string) => (/^\d{4}-\d\d-\d\d$/.test(t) ? `${t}T00:00:00+08:00` : t);
site.degree.start = iso(site.degree.start);
site.degree.end = iso(site.degree.end);
site.terms.forEach((t) => { t.start = iso(t.start); t.end = iso(t.end); });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function ago(t: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso(t)).getTime()) / 1000);
  const n = (v: number, a: string, b: string) => tx(`${v} ${a}前`, `${v} ${b}${v === 1 ? '' : 's'} ago`);
  if (s < 60) return tx('刚刚', 'just now');
  if (s < 3600) return n(Math.floor(s / 60), '分钟', 'minute');
  if (s < 86400) return n(Math.floor(s / 3600), '小时', 'hour');
  return n(Math.floor(s / 86400), '天', 'day');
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
const forcedHour = () => { const q = new URLSearchParams(location.search).get('hour'); return q !== null && !Number.isNaN(Number(q)) ? ((Number(q) % 24) + 24) % 24 : null; };
const realClock = () => new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Kuala_Lumpur', hour12: false, hour: '2-digit', minute: '2-digit' }).format(new Date());
const klClock = () => { const f = forcedHour(); return f === null ? realClock() : `${String(Math.floor(f)).padStart(2, '0')}:${String(Math.round((f % 1) * 60)).padStart(2, '0')}`; };

function describeEvent(e: any): string {
  const repo = e.repo.name.split('/')[1] ?? e.repo.name;
  const p = e.payload ?? {};
  switch (e.type) {
    case 'PushEvent': return tx(`往 ${repo} 推了代码`, `pushed to ${repo}`);
    case 'CreateEvent': return p.ref_type === 'repository' ? tx(`新建了仓库 ${repo}`, `created ${repo}`) : tx(`在 ${repo} 开了一个${p.ref_type === 'tag' ? '标签' : '分支'}`, `added a ${p.ref_type} in ${repo}`);
    case 'PullRequestEvent': {
      const did = p.action === 'opened' ? ['发起了', 'opened'] : p.action === 'merged' || p.pull_request?.merged ? ['合并了', 'merged'] : p.action === 'closed' ? ['关闭了', 'closed'] : ['更新了', 'updated'];
      return tx(`${did[0]} ${repo} 的 PR #${p.number}`, `${did[1]} PR #${p.number} in ${repo}`);
    }
    case 'IssuesEvent': return tx(`${p.action === 'opened' ? '新建了' : '更新了'} ${repo} 的 issue`, `${p.action === 'opened' ? 'opened' : 'updated'} an issue in ${repo}`);
    case 'IssueCommentEvent': return tx(`在 ${repo} 留了评论`, `commented in ${repo}`);
    case 'WatchEvent': return tx(`star 了 ${repo}`, `starred ${repo}`);
    case 'ForkEvent': return tx(`fork 了 ${repo}`, `forked ${repo}`);
    case 'ReleaseEvent': return `${tx('发布了', 'released')} ${repo} ${p.release?.tag_name ?? ''}`.trim();
    case 'PublicEvent': return tx(`公开了 ${repo}`, `open-sourced ${repo}`);
    default: return tx(`在 ${repo} 有了新动作`, `was active in ${repo}`);
  }
}

let events: any[] | null = null, failed = false;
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
    failed = true; // 读不到（限流或断网）就保留上一次的结果
  }
}

function renderLive() {
  const t = term();
  document.querySelectorAll<HTMLElement | SVGElement>('[data-live]').forEach((el) => {
    switch (el.dataset.live) {
      case 'clock': el.textContent = `${klClock()} ${tx('吉隆坡', 'Kuala Lumpur')}`; break;
      case 'week': el.textContent = 'week' in t ? tx(`第 ${t.week} 周`, `Week ${t.week}`) : tx('假期', 'On break'); break;
      case 'time': el.textContent = klClock(); break;
      case 'week-of': el.textContent = 'week' in t ? tx(`${t.name}，共 ${t.total} 周`, `of ${t.total}, ${t.name}`) : t.next ? tx(`${t.next.days} 天后 ${t.next.name} 开学`, `${t.next.name} starts in ${t.next.days} days`) : ''; break;
      case 'leaf-day': if (el.dataset.date === new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10)) el.textContent = tx('今天', 'Today'); break;
      case 'term':
        el.textContent = 'week' in t
          ? tx(`${t.name} · 第 ${t.week} / ${t.total} 周`, `${t.name} · week ${t.week} of ${t.total}`)
          : t.next ? tx(`假期中 · ${t.next.days} 天后 ${t.next.name} 开学`, `On break · ${t.next.name} starts in ${t.next.days} days`) : tx('假期中', 'On break');
        break;
      case 'github-ago': if (events?.length) el.textContent = ago(events[0].created_at); break;
      case 'github':
        if (events?.length) el.textContent = `${ago(events[0].created_at)} · ${describeEvent(events[0])}`;
        else if (events) el.textContent = tx('最近没有公开动态', 'Nothing public lately');
        else if (failed) el.textContent = tx('暂时读不到，过会儿再来', 'Unavailable right now');
        break;
      case 'github-feed':
        if (events?.length) el.innerHTML = events.slice(0, Number(el.dataset.count ?? 8)).map((e) => `<li><time>${ago(e.created_at)}</time><a href="https://github.com/${esc(e.repo.name)}">${esc(describeEvent(e))}</a></li>`).join('');
        else if (failed) el.innerHTML = `<li class="muted">${tx('暂时读不到，过会儿再来', 'Unavailable right now')}</li>`;
        break;
      case 'ago': el.textContent = ago(el.dataset.time!); break;
    }
  });
}

/* ───────── 天色：全站配色跟着吉隆坡时间走 ───────── */

function phaseOf(h: number) {
  return h < 5.5 || h >= 19.7 ? 'night' : h < 7.2 ? 'dawn' : h < 17.8 ? 'day' : 'dusk';
}

function renderScene() {
  const h = klHour(), el = document.documentElement, sky = h >= 7 && h < 19.2 ? 'day' : 'night';
  el.dataset.phase = phaseOf(h);
  if (el.dataset.sky !== sky) el.dataset.sky = sky;
}

function afterEvents() {
  renderLive();
  renderScene();
}

renderLive();
renderScene();
setInterval(renderLive, 20_000);
setInterval(renderScene, 20_000);
if (document.querySelector('[data-live^="github"]')) {
  loadEvents().then(afterEvents);
  setInterval(() => { if (!document.hidden) loadEvents(true).then(afterEvents); }, 120_000);
}

/* ───────── 中英文切换：记住访客上次选的语言 ───────── */
document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.dataset.lang!); } catch {} }));
