// 笔触绘制：把一张「底稿」用几万笔厚涂的笔触重画到屏幕上。
// 由粗到细五层；每一层只在「和底稿还差得远」的地方落笔，所以细节多的地方笔触自然更密。
// 分帧执行，于是访客看到的是这幅画被一层层画出来的过程；换一幅画时，新的一层会直接盖在旧画上。

export interface PaintJob { cancel(): void; done: Promise<boolean> }
type Flow = (x: number, y: number, rnd: () => number) => number;

// 每层：笔宽、笔长、疏密、落笔门槛（和底稿的色差超过它才画）
const LAYERS: [number, number, number, number][] = [[52, 120, .42, 0], [28, 66, .46, 34], [15, 36, .5, 40], [8, 20, .55, 52], [4, 11, .7, 78]];

export function paint(out: HTMLCanvasElement, src: HTMLCanvasElement, flow: Flow, opts: { seed?: number; instant?: boolean; coverMs?: number } = {}): PaintJob {
  const W = src.width, H = src.height;
  const o = out.getContext('2d', { willReadFrequently: true })!;
  const S = src.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, W, H).data;
  let seed = (opts.seed ?? (Math.random() * 1e9)) >>> 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = S[i * 4] * .3 + S[i * 4 + 1] * .59 + S[i * 4 + 2] * .11;
  const L = (x: number, y: number) => lum[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))];
  let cancelled = false;

  function stroke(x: number, y: number, len: number, wid: number, r: number, g: number, b: number, ang: number) {
    o.save(); o.translate(x, y); o.rotate(ang);
    // 每一笔的颜色都略有出入，亮的地方出入大一些
    const l = (r + g + b) / 3, amp = 5 + l * .12, j = (rnd() - .5) * amp, k = (rnd() - .5) * amp * .7;
    r += j + k; g += j; b += j - k;
    const hw = wid / 2, hl = len / 2;
    // 刮刀的一笔：一块扁平的颜料，两头不齐
    o.beginPath(); o.moveTo(-hl, -hw + rnd() * 2); o.lineTo(hl - rnd() * 6, -hw); o.lineTo(hl, hw - rnd() * 3); o.lineTo(-hl + rnd() * 6, hw); o.closePath();
    const e = 10 + l * .07, gr = o.createLinearGradient(0, -hw, 0, hw);
    gr.addColorStop(0, `rgb(${r + e},${g + e},${b + e * .8})`); gr.addColorStop(.3, `rgb(${r},${g},${b})`); gr.addColorStop(1, `rgb(${r - e},${g - e},${b - e * .7})`);
    o.fillStyle = gr; o.fill();
    // 颜料堆起来的一道亮边、一道暗边
    o.lineWidth = 1;
    o.strokeStyle = `rgba(255,245,225,${.1 + l / 900})`; o.beginPath(); o.moveTo(-hl + 2, -hw + .8); o.lineTo(hl - 5, -hw + .8); o.stroke();
    o.strokeStyle = 'rgba(6,4,24,.3)'; o.beginPath(); o.moveTo(-hl + 3, hw - .5); o.lineTo(hl - 2, hw - .5); o.stroke();
    o.restore();
  }

  const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

  async function run(): Promise<boolean> {
    for (let li = 0; li < LAYERS.length; li++) {
      const [wid, len, density, gate] = LAYERS[li];
      const now = gate ? o.getImageData(0, 0, W, H).data : null, step = wid * density;
      const pts: [number, number][] = [];
      for (let y = 0; y < H + step; y += step) for (let x = 0; x < W + step; x += step) pts.push([x + (rnd() - .5) * step, y + (rnd() - .5) * step]);
      for (let i = pts.length - 1; i > 0; i--) { const k = (rnd() * (i + 1)) | 0; [pts[i], pts[k]] = [pts[k], pts[i]]; }
      // 第一层（盖住旧画的那一层）按时间匀速铺开，后面几层每帧画到时间用完为止
      const perFrame = li === 0 ? Math.ceil(pts.length / Math.max(1, (opts.coverMs ?? 420) / 16)) : Infinity;
      let t0 = performance.now(), n = 0;
      for (const [px, py] of pts) {
        const x = Math.max(0, Math.min(W - 1, px | 0)), y = Math.max(0, Math.min(H - 1, py | 0)), i = (y * W + x) * 4;
        if (now) { const d = Math.abs(now[i] - S[i]) + Math.abs(now[i + 1] - S[i + 1]) + Math.abs(now[i + 2] - S[i + 2]); if (d < gate) continue; }
        // 笔触顺着形体的边走；没有明显的边时，交给这幅画自己的走向
        const r = Math.max(3, wid * .6), gx = L(x + r, y) - L(x - r, y), gy = L(x, y + r) - L(x, y - r), mag = Math.hypot(gx, gy);
        const ang = mag > 12 ? Math.atan2(gy, gx) + Math.PI / 2 + (rnd() - .5) * .3 : flow(x, y, rnd);
        stroke(px, py, len * (.7 + rnd() * .6) * (mag > 12 ? .8 : 1), wid * (.8 + rnd() * .4), S[i], S[i + 1], S[i + 2], ang);
        if (opts.instant) continue;
        if (++n >= perFrame || (perFrame === Infinity && (n & 63) === 0 && performance.now() - t0 > 11)) {
          await frame(); if (cancelled) return false; t0 = performance.now(); n = 0;
        }
      }
      if (!opts.instant) { await frame(); if (cancelled) return false; }
    }
    return true;
  }
  return { cancel: () => { cancelled = true; }, done: run() };
}
