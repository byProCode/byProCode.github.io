// 首页的山水：十二重山，一个月一重。远山淡、近山浓；
// 山势来自数据——那个月哪天写了代码，哪里就隆起一座峰。
// 进场时由远及近一重一重「画」出来；鼠标划过哪重山，就拨一下五声音阶里对应的那个音。

interface Month { caption: string; days: number[]; posts: number[] }

const cv = document.getElementById('shan') as HTMLCanvasElement | null;
if (cv) {
  const months: Month[] = JSON.parse(document.getElementById('shan-data')!.textContent!);
  const ctx = cv.getContext('2d')!;
  const caption = document.getElementById('shan-caption')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = months.length;
  const STEP = 3;
  let W = 0, H = 0, dpr = 1;
  let ridges: Float32Array[] = [];
  let hover = -1;
  let started = 0;
  const glow = new Float32Array(N); // 每重山被拨动后的余韵，0→1→0

  /* —— 噪声：让山脊有自然的起伏 —— */
  const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const noise = (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };
  const fbm = (x: number) => noise(x) * 0.55 + noise(x * 2.1 + 7.3) * 0.28 + noise(x * 4.7 + 3.1) * 0.17;

  const baseY = (i: number) => H * (0.6 + 0.029 * i);

  function build() {
    const rect = cv!.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
    const n = Math.ceil(W / STEP) + 2;
    ridges = months.map((mo, i) => {
      const arr = new Float32Array(n);
      const len = mo.days.length, sigma = Math.max((W / len) * 1.25, 30), peak = H * 0.21;
      const seed = i * 31.7 + 5, freq = 2.1 + i * 0.22, amp = H * (0.05 + 0.003 * i);
      for (let k = 0; k < n; k++) {
        const x = k * STEP;
        let bump = 0;
        for (let d = 0; d < len; d++) {
          const c = mo.days[d];
          if (!c) continue;
          const dx = (x - ((d + 0.5) / len) * W) / sigma;
          if (dx > -4 && dx < 4) bump += peak * Math.sqrt(Math.min(1, c / 10)) * Math.exp(-Math.pow(Math.abs(dx), 1.25) * 1.15); // 比高斯更尖，像峰而不是丘
        }
        const b = Math.min(peak * 1.3, bump);
        const crag = (fbm(x * 0.028 + seed * 3) - 0.5) * b * 0.42; // 峰越高，山石的嶙峋越明显
        arr[k] = baseY(i) - amp * fbm((x / W) * freq + seed) - b - crag - noise(x * 0.045 + seed) * H * 0.007;
      }
      return arr;
    });
  }

  const yAt = (i: number, x: number) => {
    const k = Math.max(0, Math.min(ridges[i].length - 2, x / STEP)), k0 = Math.floor(k), t = k - k0;
    return ridges[i][k0] * (1 - t) + ridges[i][k0 + 1] * t;
  };

  const triplet = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
  const mix = (a: number[], b: number[], t: number) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
  const rgb = (c: number[], a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

  function draw(now: number) {
    const paper = triplet('--paper'), far = triplet('--ink-far'), near = triplet('--ink-near'), seal = triplet('--seal');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const t = reduced ? 99 : (now - started) / 1000;
    const drift = reduced ? 0 : now / 1000;

    for (let i = 0; i < N; i++) {
      // 进场：每重山比上一重晚 0.16 秒开始，用 1.5 秒从左到右画完
      const p = Math.max(0, Math.min(1, (t - i * 0.16) / 1.5));
      if (p <= 0) continue;
      const e = 1 - Math.pow(1 - p, 3);
      const depth = i / (N - 1);
      let ink = mix(far, near, Math.pow(depth, 1.35));
      const g = glow[i];
      if (g > 0.01 || i === hover) ink = mix(ink, seal, Math.max(g * 0.26, i === hover ? 0.11 : 0)); // 被拨动的那重山泛一点朱砂色，随余音褪去

      const r = ridges[i];
      const edge = e * (W + 240) - 120; // 墨晕到的位置，边缘是一段渐隐
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, edge + 120), H);
      ctx.clip();

      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let k = 0; k < r.length; k++) ctx.lineTo(k * STEP, r[k]);
      ctx.lineTo(W, H);
      ctx.closePath();
      let top = H;
      for (let k = 0; k < r.length; k++) if (r[k] < top) top = r[k];
      const grad = ctx.createLinearGradient(0, top, 0, baseY(i) + H * 0.085);
      grad.addColorStop(0, rgb(ink));
      grad.addColorStop(0.45, rgb(mix(ink, paper, 0.42)));
      grad.addColorStop(1, rgb(i === N - 1 ? mix(ink, paper, 0.25) : paper)); // 山脚化进雾里
      ctx.fillStyle = grad;
      ctx.fill();

      // 流动的雾：每重山脚一条很淡的亮带，缓慢左右漂移
      if (i < N - 1) {
        const my = baseY(i) + H * 0.02, mh = H * 0.06;
        const mg = ctx.createLinearGradient(0, my - mh, 0, my + mh);
        mg.addColorStop(0, rgb(paper, 0));
        mg.addColorStop(0.5, rgb(paper, 0.5 + 0.2 * Math.sin(drift * 0.25 + i)));
        mg.addColorStop(1, rgb(paper, 0));
        ctx.fillStyle = mg;
        ctx.fillRect(0, my - mh, W, mh * 2);
      }

      // 写了文章的日子：山脊上一点朱砂
      for (const d of months[i].posts) {
        const x = ((d + 0.5) / months[i].days.length) * W;
        ctx.beginPath();
        ctx.arc(x, yAt(i, x) - 6, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = rgb(seal, 0.95);
        ctx.fill();
      }

      // 墨的前沿：还没画到的地方渐隐
      if (e < 1) {
        ctx.globalCompositeOperation = 'destination-out';
        const fg = ctx.createLinearGradient(edge, 0, edge + 120, 0);
        fg.addColorStop(0, 'rgba(0,0,0,0)');
        fg.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = fg;
        ctx.fillRect(edge, 0, 120, H);
      }
      ctx.restore();
      glow[i] *= 0.955;
    }
  }

  /* —— 声音：五声音阶，远山低、近山高；全部现场合成，没有音频文件 —— */
  const SCALE = [130.81, 146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
  const soundBtn = document.getElementById('sound-btn');
  let audio: AudioContext | null = null;
  let soundOn = false;

  function pluck(i: number, gain = 0.16) {
    if (!soundOn || !audio) return;
    const t0 = audio.currentTime, f = SCALE[i];
    const out = audio.createGain();
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
    const lp = audio.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 7, t0);
    lp.frequency.exponentialRampToValueAtTime(f * 1.6, t0 + 1.4); // 音色随余音变暗，像丝弦
    [[1, 1], [2, 0.32], [3, 0.12]].forEach(([mult, amp]) => {
      const osc = audio!.createOscillator(), g = audio!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f * mult * 1.012, t0);
      osc.frequency.exponentialRampToValueAtTime(f * mult, t0 + 0.09); // 拨弦瞬间的一点滑音
      g.gain.value = amp;
      osc.connect(g).connect(lp);
      osc.start(t0); osc.stop(t0 + 2.7);
    });
    lp.connect(out).connect(audio.destination);
  }
  function setSound(on: boolean) {
    soundOn = on;
    if (on && !audio) audio = new AudioContext();
    if (on) audio!.resume();
    soundBtn?.setAttribute('aria-pressed', String(on));
    if (soundBtn) soundBtn.textContent = on ? '声 · 开' : '声 · 关';
    localStorage.setItem('sound', on ? '1' : '0');
  }
  soundBtn?.addEventListener('click', () => { setSound(!soundOn); if (soundOn) [0, 4, 7].forEach((n, k) => setTimeout(() => { pluck(n); glow[n] = 1; }, k * 140)); });

  /* —— 交互 —— */
  function ridgeAt(x: number, y: number) {
    for (let i = N - 1; i >= 0; i--) if (y >= yAt(i, x)) return i;
    return -1;
  }
  function point(ev: PointerEvent) {
    const r = cv!.getBoundingClientRect();
    const i = ridgeAt(ev.clientX - r.left, ev.clientY - r.top);
    if (i === hover) return;
    hover = i;
    caption.textContent = i >= 0 ? months[i].caption : '';
    caption.classList.toggle('on', i >= 0);
    if (i >= 0) { glow[i] = 1; pluck(i); }
  }
  cv.addEventListener('pointermove', point);
  cv.addEventListener('pointerdown', point);
  cv.addEventListener('pointerleave', () => { hover = -1; caption.classList.remove('on'); });

  let raf = 0;
  const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
  const start = () => { build(); started = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
  let resizeTimer = 0;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => { build(); started = -1e6; }, 120); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(loop); });
  start();
}
