// 首页：把画铺满屏幕；词和画里的东西互相呼应；点进去时，新的一幅画用笔触刷上来；以及现场合成的声音。
import { sound } from './sound';

const W = 1440, H = 860;
const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const root = $('#world'), stage = $('#stage'), pic = $<HTMLImageElement>('#pic'), veil = $<HTMLCanvasElement>('#veil'), intro = $('#intro');
const html = document.documentElement;
const flow = matchMedia('(max-width: 820px), (max-aspect-ratio: 11/10)');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 每个场景：镜头从首页画里的哪一点推进去 */
const SPOT: Record<string, [number, number]> = { writing: [840, 610], projects: [864, 410], about: [632, 430], github: [736, 190], now: [545, 610], resume: [732, 545] };
/** 场景里必须看得到的上下范围（画的坐标）。窗口太扁放不下时，这一页可以往下滚 */
const NEED: Record<string, [number, number]> = { writing: [150, 730], projects: [60, 590], about: [170, 710], github: [225, 800], now: [170, 660], resume: [40, 830] };
const isScene = (v: string) => v in SPOT;
let view = 'home', busy = false;

/* ───────── 画的缩放和位置 ───────── */
function fit() {
  const vw = root.clientWidth, vh = innerHeight;
  let s: number, x: number, y: number;
  root.style.height = '';
  if (flow.matches) {
    // 竖屏：画放在上半屏，露出中间那块
    const ph = Math.round(view === 'home' ? Math.min(vh * .56, vw * 1.12) : Math.min(vh * .38, vw * .66));
    s = Math.max(ph / (view === 'home' ? 690 : H), vw / W);
    x = vw / 2 - (view === 'home' ? 735 : view === 'now' ? 900 : 720) * s; x = Math.min(0, Math.max(vw - W * s, x)); y = view === 'home' ? 0 : (ph - H * s) / 2;
    root.style.setProperty('--ph', `${ph}px`);
    stage.style.clipPath = `inset(${-y / s}px 0 ${Math.max(0, H - (ph - y) / s)}px 0)`;
  } else {
    stage.style.clipPath = '';
    s = Math.max(vw / W, vh / H);
    x = (vw - W * s) / 2; y = (vh - H * s) / 2;
    const tsize = Math.max(.86, Math.min(1.3, s)); root.style.setProperty('--t', String(tsize));
    // 首页：让草地的上沿（画里 y≈662）正好落在介绍文字的上面
    if (view === 'home') y = Math.max(vh - H * s, Math.min(0, intro.offsetTop - 662 * s));
    else {
      const [a, b] = NEED[view], room = vh / s;
      if (b - a <= room) y = Math.max(vh - H * s, Math.min(0, Math.min(Math.max(y, -a * s), vh - b * s)));
      else { y = 0; root.style.height = `${H * s}px`; }
    }
    root.style.setProperty('--vx', `${-x / s}px`); root.style.setProperty('--vy', `${root.style.height ? 0 : (H * s - vh + y) / s}px`);
  }
  root.style.setProperty('--s', String(s)); root.style.setProperty('--x', `${x}px`); root.style.setProperty('--y', `${y}px`);
}

/* ───────── 载入画 ───────── */
const big = Math.max(innerWidth, innerHeight * W / H) * devicePixelRatio > 1700;
const nameOf = (v: string) => (v === 'home' || v === 'now' ? `${v}-${html.dataset.sky}` : v);
interface Art { src: string; paint: ImageBitmap }
const cache = new Map<string, Promise<Art>>();
function load(v: string): Promise<Art> {
  const name = nameOf(v);
  if (!cache.has(name)) {
    const src = `${pic.dataset.art}${name}${big ? '@2x' : ''}.webp`;
    // 解码放在后台线程做，点进去时才不会卡；paint 是刷画时用的小图
    const p = fetch(src).then((res) => { if (!res.ok) throw new Error(String(res.status)); return res.blob(); })
      .then((blob) => createImageBitmap(blob, { resizeWidth: W, resizeHeight: H, resizeQuality: 'medium' }))
      .then((paint) => ({ src, paint }));
    p.catch(() => cache.delete(name));
    cache.set(name, p);
  }
  return cache.get(name)!;
}

/* ───────── 笔触过渡：用新画当颜料，从点击的地方一笔一笔往外刷 ───────── */
let brushId = 0;
function brush(paint: ImageBitmap, [ox, oy]: [number, number], ms: number): Promise<void> {
  const id = ++brushId;
  // 刷的这一秒用 1 倍画布就够，刷完换上高清原图，不卡
  veil.width = W; veil.height = H;
  const c = veil.getContext('2d')!;
  c.strokeStyle = c.createPattern(paint, 'no-repeat')!; c.lineCap = 'round'; c.lineJoin = 'round';
  type Stroke = { x: number; y: number; a: number; len: number; wid: number; d: number };
  const list: Stroke[] = [];
  for (const [dx, dy, off] of [[150, 78, 0], [150, 78, .22]]) for (let y = -20; y < H + dy; y += dy) for (let x = -60; x < W + dx; x += dx) {
    const px = x + (off ? dx / 2 : 0) + (Math.random() - .5) * 60, py = y + (off ? dy / 2 : 0) + (Math.random() - .5) * 30;
    list.push({ x: px, y: py, a: Math.sin(px * .004 + py * .006) * .5 + (Math.random() - .5) * .35, len: 240 + Math.random() * 130, wid: 92 + Math.random() * 34, d: Math.hypot(px - ox, (py - oy) * 1.25) / 1500 + off + Math.random() * .09 });
  }
  list.sort((a, b) => a.d - b.d);
  const last = list[list.length - 1].d, DRAW = .16; // 每一笔自己画完要的时间
  const bristles = 9, done = new Float32Array(list.length);
  return new Promise((resolve) => {
    let t0 = 0;
    // 标签页在后台时动画会停，到点就直接显示成品
    const late = setTimeout(() => { if (id === brushId) brushId++; resolve(); }, ms + 1200);
    const step = (t: number) => {
      if (id !== brushId) return resolve();
      t0 ||= t;
      const p = Math.min(1, (t - t0) / ms) * (last + DRAW);
      for (let i = 0; i < list.length; i++) {
        const q = list[i], to = Math.min(1, (p - q.d) / DRAW);
        if (to <= 0) break;
        if (done[i] >= 1) continue;
        const from = Math.max(0, done[i] - .03), dx = Math.cos(q.a), dy = Math.sin(q.a);
        c.lineWidth = q.wid / bristles * 1.7;
        for (let b = 0; b < bristles; b++) {
          const o = ((b + .5) / bristles - .5) * q.wid, lag = ((b * 37 + i * 13) % 10) / 70; // 鬃毛有长有短
          const f = Math.max(0, from - lag) - .5, g = Math.max(0, to - lag) - .5;
          if (g <= f) continue;
          const bend = (u: number) => Math.sin(u * 3) * 10;
          c.beginPath(); c.moveTo(q.x + dx * q.len * f - dy * (o + bend(f)), q.y + dy * q.len * f + dx * (o + bend(f)));
          c.lineTo(q.x + dx * q.len * g - dy * (o + bend(g)), q.y + dy * q.len * g + dx * (o + bend(g))); c.stroke();
        }
        done[i] = to;
      }
      if (p < last + DRAW) requestAnimationFrame(step);
      else { clearTimeout(late); c.drawImage(paint, 0, 0); resolve(); }
    };
    requestAnimationFrame(step);
  });
}
const clearVeil = () => { veil.width = 1; veil.height = 1; };

/* ───────── 进一个场景 / 回到树下 ───────── */
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')];
function showScene(v: string) {
  scenes.forEach((el) => { const on = el.dataset.scene === v; if (on) { el.hidden = false; requestAnimationFrame(() => el.classList.add('on')); } else { el.classList.remove('on'); el.hidden = true; } });
}
let queued: string | null = null;
async function go(next: string, focus = true) {
  if (busy) { queued = next; return; }
  if (next === view) return;
  const from = view; busy = true; point(null);
  root.classList.add('busy');
  scenes.forEach((el) => el.classList.remove('on'));
  const spot = SPOT[next] ?? SPOT[from] ?? [720, 400];
  pic.style.setProperty('--ox', `${spot[0]}px`); pic.style.setProperty('--oy', `${spot[1]}px`);
  if (from === 'home') pic.classList.add('near'); // 镜头先往那样东西推近一点
  sound.enter(next);
  try {
    const img = await load(next);
    const swap = () => { pic.src = img.src; pic.style.transition = 'none'; pic.classList.remove('near'); void pic.offsetWidth; pic.style.transition = ''; };
    view = next;
    if (flow.matches || still) { swap(); root.dataset.view = next; fit(); scrollTo(0, 0); }
    else {
      await brush(img.paint, isScene(next) ? spot : [720, 430], 950);
      root.dataset.view = next; swap(); await pic.decode().catch(() => {}); fit(); scrollTo(0, 0);
    }
    showScene(next);
  } catch { if (isScene(next)) { location.href = fallback[next]; return; } }
  clearVeil(); busy = false; root.classList.remove('busy');
  if (focus) (next === 'home' ? document.querySelector<HTMLElement>(`.k[data-open="${from}"]`) : $('#back'))?.focus({ preventScroll: true });
  if (next === 'home') point(null);
  if (queued !== null) { const q = queued; queued = null; go(q, focus); }
}
// 画加载不出来时（断网等），退回普通页面
const prefix = html.lang === 'en' ? '/en' : '';
const fallback: Record<string, string> = { writing: `${prefix}/archive/`, projects: `${prefix}/projects/`, about: `${prefix}/about/`, github: 'https://github.com/byProCode', now: `${prefix}/now/`, resume: `${prefix}/resume/` };

const switcher = $<HTMLAnchorElement>('#switch');
function open(v: string) { if (v === view) return; history.pushState({ in: true }, '', isScene(v) ? `#${v}` : location.pathname + location.search); go(v); }
function leave() { if (history.state?.in) history.back(); else { history.replaceState(null, '', location.pathname + location.search); go('home'); } }
addEventListener('popstate', () => { const h = location.hash.slice(1); go(isScene(h) ? h : 'home'); });
$('#back').addEventListener('click', leave);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && view !== 'home') leave(); });
switcher.addEventListener('click', () => { switcher.hash = location.hash; });

/* ───────── 词 ↔ 画里的东西 ───────── */
let timer = 0;
function point(key: string | null) {
  clearTimeout(timer);
  document.querySelectorAll('.k').forEach((el) => el.classList.toggle('on', (el as HTMLElement).dataset.open === key));
  document.querySelectorAll('.dim').forEach((el) => el.classList.toggle('on', (el as SVGElement).dataset.for === key));
  if (key) load(key).catch(() => {}); // 先把要进去的那幅画备好
}
document.querySelectorAll<HTMLElement | SVGElement>('[data-open]').forEach((el) => {
  const key = el.dataset.open!;
  el.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType !== 'touch') point(key); });
  el.addEventListener('pointerleave', () => { clearTimeout(timer); timer = window.setTimeout(() => point(null), 90); });
  if (el.matches('.k')) { el.addEventListener('focus', () => { if (el.matches(':focus-visible')) point(key); }); el.addEventListener('blur', () => point(null)); }
  el.addEventListener('click', (e) => { const m = e as MouseEvent; if (m.metaKey || m.ctrlKey || m.shiftKey) return; e.preventDefault(); open(key); });
});

/* ───────── 声音开关 ───────── */
const btn = $('#sound');
const label = () => { btn.textContent = sound.on ? btn.dataset.on! : btn.dataset.off!; btn.setAttribute('aria-pressed', String(sound.on)); };
label();
btn.addEventListener('click', () => { sound.toggle(); label(); if (sound.on) sound.enter('about'); });

/* ───────── 开场 ───────── */
addEventListener('resize', fit);
document.fonts?.ready.then(fit);
const first = location.hash.slice(1);
if (isScene(first)) { view = first; root.dataset.view = first; showScene(first); }
fit();
if (!still && !flow.matches && view === 'home') {
  // 第一次打开：整幅画从树根往外刷出来
  pic.style.opacity = '0'; root.classList.add('busy'); busy = true;
  const ready = () => { pic.style.opacity = ''; clearVeil(); busy = false; root.classList.remove('busy'); if (queued) { const q = queued; queued = null; go(q); } };
  load('home').then((img) => brush(img.paint, [720, 600], 1500)).then(ready, ready);
}
// 空闲时把六幅画依次备好，点的时候就不用等；开了省流量就不预先下载
const saving = (navigator as any).connection?.saveData;
if (!saving) setTimeout(async () => { for (const v of Object.keys(SPOT)) await load(v).catch(() => {}); }, 3500);

// 天亮、天黑：页面一直开着的话，画也会跟着换
new MutationObserver(async () => {
  if (busy || (view !== 'home' && view !== 'now')) return;
  const img = await load(view).catch(() => null); if (!img || busy) return;
  busy = true; if (!still && !flow.matches) await brush(img.paint, [1200, 120], 1800);
  pic.src = img.src; await pic.decode().catch(() => {}); clearVeil(); busy = false;
}).observe(html, { attributes: true, attributeFilter: ['data-sky'] });
