// 首页：把街画出来；介绍里的词和画里的店互相呼应；走进书店、回到街上；以及落笔和进店的声音。
import { paint, type PaintJob } from './paint';
import { W, H, drawStreet, streetFlow, drawBookstore, bookstoreFlow, COVERS } from './scenes';

const root = document.getElementById('street');
if (root) {
  const data: { days: number[]; books: number; cards: Record<string, [number, number]> } = JSON.parse(document.getElementById('street-data')!.textContent!);
  const canvas = document.getElementById('canvas') as HTMLCanvasElement;
  const pan = document.getElementById('pan')!, sizer = document.getElementById('sizer')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 820px)');

  /* —— 画整体缩放：宽屏盖满窗口；窄屏按高度放，左右可以拖 —— */
  let scale = 1;
  function fit() {
    scale = narrow.matches ? pan.clientHeight / H : Math.max(innerWidth / W, innerHeight / H);
    root!.style.setProperty('--s', String(scale));
  }
  const centerOn = (x: number) => { if (narrow.matches) pan.scrollLeft = x * scale - pan.clientWidth / 2; };
  fit(); centerOn(760);
  addEventListener('resize', fit);

  /* —— 底稿：各画一次，留着反复用 —— */
  const sketches: Record<string, HTMLCanvasElement> = {};
  function sketch(view: string) {
    if (!sketches[view]) {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      if (view === 'writing') drawBookstore(g, data.books); else drawStreet(g, data.days);
      sketches[view] = c;
    }
    return sketches[view];
  }
  let job: PaintJob | null = null;
  function repaint(view: string, coverMs: number) {
    job?.cancel();
    job = paint(canvas, sketch(view), view === 'writing' ? bookstoreFlow : streetFlow, { instant: reduced, coverMs });
    return job;
  }

  /* —— 声音：全部现场合成 —— */
  const soundBtn = document.getElementById('sound-btn')!;
  let soundOn = localStorage.getItem('sound') !== '0', audio: AudioContext | null = null;
  const label = () => { soundBtn.setAttribute('aria-pressed', String(soundOn)); soundBtn.textContent = soundOn ? '声音 开' : '声音 关'; };
  label();
  const ctx = () => { if (!audio) audio = new AudioContext(); if (audio.state === 'suspended') audio.resume(); return audio; };
  /** 刮刀在画布上刮过去：一段音高滑动的噪声 */
  function scrape(dur = 0.5, gain = 0.16) {
    if (!soundOn) return;
    try {
      const a = ctx(), t0 = a.currentTime, buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(); src.buffer = buf;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .8; bp.frequency.setValueAtTime(700, t0); bp.frequency.exponentialRampToValueAtTime(2600, t0 + dur * .7); bp.frequency.exponentialRampToValueAtTime(1200, t0 + dur);
      const g = a.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      src.connect(bp).connect(g).connect(a.destination); src.start(t0);
    } catch { /* 浏览器不让出声就算了 */ }
  }
  /** 推门时门上的小铃 */
  function bell() {
    if (!soundOn) return;
    try {
      const a = ctx();
      [[1318.5, 0], [1760, .09]].forEach(([f, dt]) => {
        const t0 = a.currentTime + dt, o = a.createOscillator(), g = a.createGain();
        o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.09, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.1);
        o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + 1.2);
      });
    } catch { /* 同上 */ }
  }
  soundBtn.addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem('sound', soundOn ? '1' : '0'); label(); if (soundOn) bell(); });

  /* —— 词 ↔ 画里的一处 ↔ 说明卡 —— */
  let hideTimer = 0;
  function point(key: string | null) {
    clearTimeout(hideTimer);
    root!.classList.toggle('pointing', !!key);
    root!.querySelectorAll('.hot').forEach((el) => el.classList.remove('hot'));
    root!.querySelectorAll<HTMLElement>('.card').forEach((card) => {
      const on = card.dataset.key === key;
      if (on && !narrow.matches) {
        // 卡片的位置定在画上，换算到屏幕
        const r = sizer.getBoundingClientRect(), base = root!.getBoundingClientRect(), [x, y] = data.cards[key!];
        const left = Math.max(12, Math.min(innerWidth - 312, r.left - base.left + x * scale)), top = Math.max(12, Math.min(innerHeight - card.offsetHeight - 12, r.top - base.top + y * scale));
        card.style.left = `${left}px`; card.style.top = `${top}px`;
      }
      card.classList.toggle('on', on);
    });
    if (key) root!.querySelectorAll(`[data-open="${key}"]`).forEach((el) => el.classList.add('hot'));
  }
  const leave = () => { clearTimeout(hideTimer); hideTimer = window.setTimeout(() => point(null), 160); };
  root.querySelectorAll<HTMLElement | SVGElement>('.k[data-open], .spots [data-open]').forEach((el) => {
    const key = (el as HTMLElement).dataset.open!;
    el.addEventListener('pointerenter', () => point(key));
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focus', () => point(key));
    el.addEventListener('blur', leave);
    el.addEventListener('click', (ev) => {
      const href = root!.querySelector<HTMLAnchorElement>(`.card[data-key="${key}"]`)!.getAttribute('href')!;
      // 窄屏上第一次点只是指一下（弹出说明卡），再点卡片才进去
      if (narrow.matches && el.matches('.spots *')) { point(key); return; }
      if (key === 'writing') { ev.preventDefault(); enter('writing'); }
      else if (el.matches('.spots *')) location.href = href;
    });
  });
  root.querySelectorAll<HTMLElement>('.card').forEach((card) => {
    card.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    card.addEventListener('pointerleave', leave);
    card.addEventListener('click', (ev) => { if (card.dataset.key === 'writing') { ev.preventDefault(); enter('writing'); } });
  });

  /* —— 走进一家店 / 回到街上：新的一幅画直接盖在旧画上 —— */
  let view = 'street';
  function go(next: string, quiet = false) {
    if (view === next) return;
    view = next;
    point(null);
    root!.classList.remove('ready');
    root!.dataset.view = next;
    fit();
    if (!quiet) { scrape(); if (next !== 'street') bell(); }
    const mine = repaint(next, 420);
    // 第一层颜料盖住旧画之后，再让店里的东西浮出来
    setTimeout(() => { if (job === mine) root!.classList.add('ready'); }, reduced ? 0 : 460);
    if (next === 'street') { history.replaceState(null, '', location.pathname + location.search); centerOn(760); }
    else { history.replaceState(null, '', `#${next}`); centerOn(COVERS[0][0] + 110); document.getElementById('back')!.focus({ preventScroll: true }); }
  }
  const enter = (shop: string) => go(shop);
  document.getElementById('back')!.addEventListener('click', () => go('street'));
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && view !== 'street') go('street'); });

  // 开场：把街画出来。带着 #writing 进来就直接画书店
  if (location.hash === '#writing') { view = 'writing'; root.dataset.view = 'writing'; fit(); repaint('writing', 700); root.classList.add('ready'); centerOn(COVERS[0][0] + 110); }
  else repaint('street', 900);
}
