// 两幅画的「底稿」：只管构图、透视、光源和颜色，用色块画在一张看不见的画布上。
// 真正显示出来的，是 paint.ts 用笔触把底稿重画一遍的结果。
type G = CanvasRenderingContext2D;
export const W = 1400, H = 860;
const mkRnd = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const tools = (g: G) => ({
  quad: (p: number[], fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); },
  glow: (x: number, y: number, r: number, c: string, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; },
});

/* ───────── 街：雨后的夜街，每家店是博客的一块内容 ───────── */
export const VX = 800, VY = 430; // 消失点
/** 三串灯：起点、终点、盏数、灯的大小。一共 36 盏，对应过去 36 天 */
export const STRINGS: [number, number, number, number, number, number][] = [[40, 250, 1360, 230, 15, 9], [330, 318, 1150, 306, 12, 6], [520, 362, 1010, 356, 9, 4]];
export const LIGHTS = STRINGS.reduce((n, s) => n + s[4], 0);

export function drawStreet(g: G, days: number[]) {
  const rnd = mkRnd(11), { quad, glow } = tools(g), src = g.canvas;

  /* 天：雨刚停，云缝里还有一点暮色 */
  const sky = g.createLinearGradient(0, 0, 0, VY + 30);
  sky.addColorStop(0, '#0d1436'); sky.addColorStop(.45, '#27306b'); sky.addColorStop(.8, '#6a4a86'); sky.addColorStop(1, '#d98a6a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { const x = rnd() * W, y = 30 + rnd() * 250, r = 90 + rnd() * 170; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, i % 3 ? 'rgba(70,76,140,.5)' : 'rgba(150,110,160,.42)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.save(); g.translate(x, y); g.scale(1.9, .55); g.translate(-x, -y); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  glow(1130, 120, 150, 'rgba(255,240,200,.55)'); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(1130, 120, 30, 0, 7); g.fill();

  /* 远处的楼：剪影，亮着零星的窗 */
  const tower = (x: number, w: number, top: number, tip: number) => { quad([x, VY + 20, x, top, x + w * .3, top - 26, x + w * .7, top - 26, x + w, top, x + w, VY + 20], '#1d2350'); if (tip) quad([x + w * .42, top - 26, x + w * .5, top - 26 - tip, x + w * .58, top - 26], '#1d2350'); for (let y = top + 10; y < VY; y += 13) for (let k = 0; k < w - 10; k += 10) if (rnd() < .3) { g.fillStyle = rnd() < .7 ? '#ffd58a' : '#bfe0ff'; g.fillRect(x + 5 + k, y, 5, 6); } };
  tower(690, 52, 180, 70); tower(760, 52, 180, 70); quad([742, 300, 760, 300, 760, 310, 742, 310], '#2a3166');
  tower(600, 64, 270, 0); tower(850, 80, 250, 0); tower(960, 54, 300, 30); tower(520, 50, 320, 0);
  glow(750, 200, 130, 'rgba(160,190,255,.35)');

  /* 左边一排骑楼，向消失点退去 */
  const L = (t: number, h: number): [number, number] => [0 + (VX - 60) * t, VY + h * (1 - t)];           // t 越大越远；h 是近处相对视平线的高度
  const bays = [0, .2, .36, .49, .595, .68, .75, .81, .86];
  const paint = ['#b9523f', '#2f7f77', '#c98a2e', '#7a4a86', '#b24a5a', '#3a6aa8', '#a85f3a', '#2f6f6a'];
  for (let i = bays.length - 2; i >= 0; i--) {
    const a = bays[i], b = bays[i + 1], c = paint[i];
    quad([...L(a, -470), ...L(b, -470), ...L(b, 300), ...L(a, 300)], c);
    quad([...L(a, -470), ...L(b, -470), ...L(b, -440), ...L(a, -440)], '#141733');            // 屋檐
    quad([...L(a, -190), ...L(b, -190), ...L(b, -170), ...L(a, -170)], '#f1dcc0');            // 线脚
    // 二楼的窗：有的亮着
    for (let k = 0; k < 3; k++) { const u0 = a + (b - a) * (.14 + k * .28), u1 = u0 + (b - a) * .17, lit = rnd() < .5;
      quad([...L(u0, -400), ...L(u1, -400), ...L(u1, -230), ...L(u0, -230)], lit ? '#ffcf78' : '#1b2148');
      if (lit) { const [cx, cy] = L((u0 + u1) / 2, -315); glow(cx, cy, 90 * (1 - a), 'rgba(255,190,90,.5)'); } }
    // 骑楼的门洞：暖光从里面漫出来
    { const y0 = L(a, -150)[1], y1 = L(a, 300)[1], door = g.createLinearGradient(0, y0, 0, y1); door.addColorStop(0, '#ffd88f'); door.addColorStop(.45, '#f09a4a'); door.addColorStop(1, '#6e2f2c');
      quad([...L(a + (b - a) * .1, -150), ...L(b - (b - a) * .1, -150), ...L(b - (b - a) * .1, 300), ...L(a + (b - a) * .1, 300)], i % 3 === 1 ? '#2a2038' : door);
      if (i % 3 !== 1) { // 店里的东西：几格货架和一个人影
        for (let k = 0; k < 3; k++) quad([...L(a + (b - a) * .16, -110 + k * 62), ...L(b - (b - a) * .16, -110 + k * 62), ...L(b - (b - a) * .16, -98 + k * 62), ...L(a + (b - a) * .16, -98 + k * 62)], '#8a3f2a');
        for (let k = 0; k < 5; k++) { const u = a + (b - a) * (.2 + k * .13); quad([...L(u, -138 + (k % 3) * 62), ...L(u + (b - a) * .07, -138 + (k % 3) * 62), ...L(u + (b - a) * .07, -110 + (k % 3) * 62), ...L(u, -110 + (k % 3) * 62)], ['#d9483a', '#3f8f86', '#fff0c0', '#5a6fc0', '#e8b83a'][k]); }
        const [cx, cy] = L((a + b) / 2, 80); glow(cx, cy, 240 * (1 - a) + 30, i % 2 ? 'rgba(255,140,70,.4)' : 'rgba(255,180,100,.4)'); } }
    // 遮阳布
    if (i % 2 === 0) quad([...L(a + .01, -150), ...L(b - .005, -150), ...L(b - .005, -90).map((v: number, n: number) => n ? v : v + 46 * (1 - b)), ...L(a + .01, -90).map((v: number, n: number) => n ? v : v + 70 * (1 - a))], i % 4 ? '#d4483a' : '#2f5fa8');
    // 柱子
    quad([...L(a, -170), ...L(a + .012, -170), ...L(a + .012, 300), ...L(a, 300)], '#191c3c');
  }
  /* 右边：矮一些的房子和一棵大树 */
  const R = (t: number, h: number): [number, number] => [W - (W - VX - 70) * t, VY + h * (1 - t)];
  const rb = [0, .26, .46, .61, .72, .8, .86];
  for (let i = rb.length - 2; i >= 0; i--) { const a = rb[i], b = rb[i + 1];
    quad([...R(a, -360), ...R(b, -360), ...R(b, 300), ...R(a, 300)], ['#243a66', '#5a3566', '#1f4f5c', '#6a3a4a', '#2c3f78', '#4a3a70'][i]);
    quad([...R(a, -360), ...R(b, -360), ...R(b, -334), ...R(a, -334)], '#11142e');
    for (let k = 0; k < 2; k++) { const u0 = a + (b - a) * (.2 + k * .38), u1 = u0 + (b - a) * .22, lit = rnd() < .45; quad([...R(u0, -290), ...R(u1, -290), ...R(u1, -180), ...R(u0, -180)], lit ? '#9fd0ff' : '#141a3e'); if (lit) { const [cx, cy] = R((u0 + u1) / 2, -235); glow(cx, cy, 70 * (1 - a), 'rgba(120,180,255,.45)'); } }
    if (i > 1) { quad([...R(a + (b - a) * .15, -120), ...R(b - (b - a) * .15, -120), ...R(b - (b - a) * .15, 300), ...R(a + (b - a) * .15, 300)], '#ff9e5a'); const [cx, cy] = R((a + b) / 2, 60); glow(cx, cy, 200 * (1 - a) + 20, 'rgba(255,130,80,.6)'); } }

  /* 路面：湿的，先铺底色 */
  const roadTop = VY + 18;
  quad([0, H, 0, VY + 300, VX - 60, roadTop, VX + 70, roadTop, W, VY + 300, W, H], '#191b3a');
  /* 倒影：把上面的画面倒过来，拉长，压暗 */
  const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(src, 0, 0);
  g.save(); g.beginPath(); g.moveTo(0, H); g.lineTo(0, VY + 300); g.lineTo(VX - 60, roadTop); g.lineTo(VX + 70, roadTop); g.lineTo(W, VY + 300); g.lineTo(W, H); g.clip();
  for (let k = 0; k < 9; k++) { g.globalAlpha = .13; g.setTransform(1, 0, 0, -1.25, (rnd() - .5) * 10, roadTop * 2.25 + k * 9 + 250); g.drawImage(snap, 0, 0); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const wet = g.createLinearGradient(0, roadTop, 0, H); wet.addColorStop(0, 'rgba(20,20,60,.1)'); wet.addColorStop(1, 'rgba(8,8,30,.55)'); g.fillStyle = wet; g.fillRect(0, roadTop, W, H);
  g.restore();
  // 路中间的白线，和人行道的边
  for (let k = 0; k < 7; k++) { const t0 = 1 - 1 / (1 + k * .45), t1 = 1 - 1 / (1 + k * .45 + .2); const y0 = H + (roadTop - H) * t0, y1 = H + (roadTop - H) * t1, w0 = 26 * (1 - t0), w1 = 26 * (1 - t1), x0 = 640 + (VX + 5 - 640) * t0, x1 = 640 + (VX + 5 - 640) * t1; quad([x0 - w0, y0, x0 + w0, y0, x1 + w1, y1, x1 - w1, y1], 'rgba(240,230,210,.75)'); }

  /* 横跨街道的三串灯：一盏灯是一天，那天提交过代码就亮 */
  let di = 0;
  for (const [x0, y0, x1, y1, n, r] of STRINGS) {
    g.strokeStyle = '#0d1030'; g.lineWidth = r * .28; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + r * 9, x1, y1); g.stroke();
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + r * 9) + t * t * y1 + r;
      const count = days[di++] ?? 0, c = ['#ffd27a', '#ff7a5a', '#ffe9b0', '#ff9f4a'][k % 4];
      if (count > 0) { glow(x, y, r * (4.5 + Math.min(4, count) * .6), c, .6); g.fillStyle = c; } else g.fillStyle = '#2a3270';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  /* 三家店的挂牌：书、齿轮、学士帽 */
  const sign = (t: number, kind: string) => { const [x, y] = L(t, -250), s = 1 - t, w = 78 * s, h = 78 * s;
    g.fillStyle = '#141733'; g.fillRect(x, y - 6 * s, w + 8 * s, 6 * s); quad([x + 8 * s, y, x + 8 * s + w, y, x + 8 * s + w, y + h, x + 8 * s, y + h], '#f3e6c8');
    const cx = x + 8 * s + w / 2, cy = y + h / 2; g.fillStyle = '#2a2140';
    if (kind === 'book') { quad([cx - 26 * s, cy - 16 * s, cx - 2 * s, cy - 10 * s, cx - 2 * s, cy + 18 * s, cx - 26 * s, cy + 12 * s], '#2f7f77'); quad([cx + 26 * s, cy - 16 * s, cx + 2 * s, cy - 10 * s, cx + 2 * s, cy + 18 * s, cx + 26 * s, cy + 12 * s], '#b9523f'); }
    if (kind === 'gear') { for (let k = 0; k < 8; k++) { g.save(); g.translate(cx, cy); g.rotate(k * Math.PI / 4); g.fillRect(-6 * s, -28 * s, 12 * s, 14 * s); g.restore(); } g.beginPath(); g.arc(cx, cy, 20 * s, 0, 7); g.fill(); g.fillStyle = '#f3e6c8'; g.beginPath(); g.arc(cx, cy, 8 * s, 0, 7); g.fill(); }
    if (kind === 'cap') { quad([cx, cy - 20 * s, cx + 30 * s, cy - 6 * s, cx, cy + 8 * s, cx - 30 * s, cy - 6 * s], '#2c3f78'); quad([cx - 16 * s, cy + 2 * s, cx + 16 * s, cy + 2 * s, cx + 14 * s, cy + 20 * s, cx - 14 * s, cy + 20 * s], '#2c3f78'); }
    glow(cx, cy, 70 * s, 'rgba(255,220,160,.35)'); };
  sign(.03, 'book'); sign(.375, 'gear'); sign(.5, 'cap');

  /* 右前方：一个夜宵档，大伞下面一盏灯 */
  const sx = 1130, sy = 560;
  glow(sx, sy + 40, 330, 'rgba(255,170,80,.8)');
  g.fillStyle = '#12142e'; g.fillRect(sx - 5, sy - 120, 10, 330);
  const seg = ['#e0483a', '#f3c552', '#e0483a', '#f3c552', '#e0483a', '#f3c552']; for (let k = 0; k < 6; k++) quad([sx, sy - 150, sx - 230 + k * 77, sy - 40, sx - 230 + (k + 1) * 77, sy - 40], seg[k]);
  quad([sx - 230, sy - 40, sx + 232, sy - 40, sx + 226, sy - 22, sx - 224, sy - 22], '#8f2a22');
  quad([sx - 150, sy + 70, sx + 150, sy + 70, sx + 160, sy + 220, sx - 160, sy + 220], '#3a2440'); quad([sx - 160, sy + 54, sx + 160, sy + 54, sx + 150, sy + 74, sx - 150, sy + 74], '#ffcf8a');
  g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(sx, sy - 6, 15, 0, 7); g.fill(); glow(sx, sy - 6, 70, 'rgba(255,240,190,.9)');
  for (const [bx, c] of [[-100, '#7fd0c0'], [-50, '#ff8f6a'], [10, '#ffe08a'], [70, '#c7a0ff']]) { g.fillStyle = c; g.fillRect(sx + bx, sy + 18, 30, 38); }
  // 档口前的人和小桌，只是剪影
  const person = (x: number, y: number, s: number) => { g.fillStyle = '#0e1028'; g.beginPath(); g.arc(x, y - 96 * s, 17 * s, 0, 7); g.fill(); quad([x - 24 * s, y - 76 * s, x + 24 * s, y - 76 * s, x + 30 * s, y + 10 * s, x - 30 * s, y + 10 * s], '#0e1028'); quad([x - 26 * s, y + 6 * s, x + 26 * s, y + 6 * s, x + 20 * s, y + 80 * s, x - 20 * s, y + 80 * s], '#141636'); };
  person(940, 700, 1.05); person(1300, 730, 1.2);
  g.strokeStyle = '#ffb66a'; g.lineWidth = 4; g.beginPath(); g.arc(940, 700 - 101, 18, -1.2, .9); g.stroke(); g.beginPath(); g.moveTo(966, 624); g.lineTo(972, 708); g.stroke(); g.beginPath(); g.arc(1300, 730 - 115, 20, 1.9, 4.3); g.stroke(); g.beginPath(); g.moveTo(1271, 640); g.lineTo(1264, 740); g.stroke();
  g.fillStyle = '#0e1028'; g.beginPath(); g.ellipse(860, 742, 64, 13, 0, 0, 7); g.fill(); g.fillRect(855, 742, 10, 70);
  // 邮筒
  quad([1006, 640, 1046, 640, 1046, 742, 1006, 742], '#d8382c'); g.fillStyle = '#d8382c'; g.beginPath(); g.arc(1026, 640, 20, Math.PI, 0); g.fill(); g.fillStyle = '#2a0f14'; g.fillRect(1012, 656, 28, 6); glow(1026, 660, 70, 'rgba(255,120,90,.45)');
  // 左前方：一盏路灯
  g.fillStyle = '#0e1028'; g.fillRect(250, 250, 12, 560); quad([250, 250, 330, 236, 334, 250, 262, 262], '#0e1028');
  glow(330, 262, 230, 'rgba(255,214,140,.75)'); g.fillStyle = '#fff1c8'; g.beginPath(); g.ellipse(326, 258, 20, 11, 0, 0, 7); g.fill();
  // 路面上几道拉长的光
  for (const [x, c, a] of [[330, 'rgba(255,214,140,', .5], [1130, 'rgba(255,170,80,', .6], [150, 'rgba(255,170,90,', .4], [520, 'rgba(255,160,90,', .3], [700, 'rgba(160,190,255,', .28], [800, 'rgba(255,200,120,', .3], [900, 'rgba(255,120,90,', .22]]) { const gr = g.createLinearGradient(0, 560, 0, H); gr.addColorStop(0, c + '0)'); gr.addColorStop(.35, c + a + ')'); gr.addColorStop(1, c + '0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - 46, 560, 92, 300); g.globalCompositeOperation = 'source-over'; }
  // 整体压一圈暗角，把视线留在街心
  const v = g.createRadialGradient(VX, VY + 60, 240, VX, VY + 60, 980); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,6,26,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
/** 街景里笔触的走向：天空缓缓流动，湿路面竖着刮，其余随意 */
export function streetFlow(x: number, y: number, r: () => number) {
  if (y < VY - 40) return Math.sin(x * .0045 + y * .004) * .7 + Math.cos(y * .011) * .35;
  if (y > VY + 40 && Math.abs(x - VX) < (y - VY) * 2.4) return Math.PI / 2 + (r() - .5) * .22;
  return (r() - .5) * .6;
}

/* ───────── 书店：桌上立着的书就是文章 ───────── */
/** 桌上三个位置：中心 x、中心 y、倾斜、封面色、书脊色 */
export const COVERS: [number, number, number, string, string][] = [[528, 536, -.035, '#8fd8c0', '#5fae96'], [752, 528, .026, '#f2a48a', '#cf7a62'], [962, 540, -.02, '#f0d68a', '#c9a84e']];

export function drawBookstore(g: G, books: number) {
  const rnd = mkRnd(23), { quad, glow } = tools(g);
// 墙和地板
const wall = g.createLinearGradient(0, 0, 0, 640); wall.addColorStop(0, '#3a2a2c'); wall.addColorStop(1, '#5a3a30'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
const floor = g.createLinearGradient(0, 640, 0, H); floor.addColorStop(0, '#7a4a2c'); floor.addColorStop(1, '#3a2218'); g.fillStyle = floor; g.fillRect(0, 640, W, H - 640);
for (let k = -8; k <= 8; k++) { g.strokeStyle = 'rgba(30,14,8,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(700 + k * 70, 640); g.lineTo(700 + k * 230, H); g.stroke(); }
g.fillStyle = '#2a1a18'; g.fillRect(0, 632, W, 12);
// 一整面墙的书架
const sx = 110, sw = 800, sy = 150, sh = 470; g.fillStyle = '#4a2c1c'; g.fillRect(sx - 16, sy - 16, sw + 32, sh + 32); g.fillStyle = '#231412'; g.fillRect(sx, sy, sw, sh);
const spine = ['#c8503c', '#3f8f86', '#e2b23c', '#5a6fc0', '#f0e2c0', '#a85a8a', '#2f6f4a', '#d98a4a', '#7fb8d8', '#8a3a2a'];
for (let r = 0; r < 4; r++) { const y0 = sy + r * 117.5, yb = y0 + 106; g.fillStyle = '#6a4028'; g.fillRect(sx, yb, sw, 12);
  let x = sx + 10; while (x < sx + sw - 30) { if (rnd() < .1) { x += 26 + rnd() * 40; continue; } const w = 14 + rnd() * 20, h = 62 + rnd() * 36, lean = rnd() < .08; g.save(); g.translate(x, yb); if (lean) g.rotate(-.22); g.fillStyle = spine[(rnd() * spine.length) | 0]; g.fillRect(0, -h, w, h); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(3, -h + 12, w - 6, 5); g.restore(); x += w + (lean ? 18 : 2); } }
for (const x of [sx + 266, sx + 532]) { g.fillStyle = '#4a2c1c'; g.fillRect(x, sy, 12, sh); }
// 吊灯
g.fillStyle = '#1a1010'; g.fillRect(648, 0, 4, 50); quad([616, 50, 684, 50, 716, 104, 584, 104], '#c98f2e'); quad([616, 50, 684, 50, 690, 60, 610, 60], '#8a5a1c'); g.fillStyle = '#fff3c8'; g.beginPath(); g.ellipse(650, 105, 58, 10, 0, 0, 7); g.fill();
glow(650, 150, 520, 'rgba(255,190,100,.6)'); glow(650, 420, 420, 'rgba(255,170,90,.35)');
// 右边的窗：外面还是那条夜街
const wx = 990, wy = 190, ww = 320, wh = 330; g.fillStyle = '#6a4028'; g.fillRect(wx - 16, wy - 16, ww + 32, wh + 32);
const night = g.createLinearGradient(0, wy, 0, wy + wh); night.addColorStop(0, '#141a48'); night.addColorStop(.6, '#4a3a7a'); night.addColorStop(1, '#b8705a'); g.fillStyle = night; g.fillRect(wx, wy, ww, wh);
g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
quad([wx, wy + wh, wx, wy + 150, wx + 110, wy + 210, wx + 110, wy + wh], '#b9523f'); quad([wx + ww, wy + wh, wx + ww, wy + 120, wx + 200, wy + 200, wx + 200, wy + wh], '#2f5f86');
quad([wx + 20, wy + 220, wx + 90, wy + 250, wx + 90, wy + wh, wx + 20, wy + wh], '#ffc070'); quad([wx + 220, wy + 240, wx + 300, wy + 205, wx + 300, wy + wh, wx + 220, wy + wh], '#ffa060');
for (let k = 0; k < 9; k++) { const t = (k + .5) / 9, x = wx + t * ww, y = wy + 90 + Math.sin(t * Math.PI) * 44; const c = ['#ffd27a', '#ff7a5a', '#ffe9b0'][k % 3]; glow(x, y, 34, c, .7); g.fillStyle = c; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(wx + 250, wy + 50, 20, 0, 7); g.fill(); glow(wx + 250, wy + 50, 80, 'rgba(255,240,200,.5)');
g.restore(); g.fillStyle = '#6a4028'; g.fillRect(wx + ww / 2 - 6, wy, 12, wh); g.fillRect(wx, wy + wh / 2 - 6, ww, 12);
// 窗台上蹲着一只猫
g.fillStyle = '#1a1214'; g.beginPath(); g.ellipse(wx + 90, wy + wh - 30, 44, 34, 0, 0, 7); g.fill(); g.beginPath(); g.arc(wx + 122, wy + wh - 70, 22, 0, 7); g.fill(); quad([wx + 104, wy + wh - 84, wx + 110, wy + wh - 108, wx + 122, wy + wh - 88], '#1a1214'); quad([wx + 126, wy + wh - 90, wx + 138, wy + wh - 108, wx + 142, wy + wh - 82], '#1a1214');
g.strokeStyle = '#1a1214'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(wx + 50, wy + wh - 14); g.quadraticCurveTo(wx + 16, wy + wh - 20, wx + 22, wy + wh - 56); g.stroke();
// 小黑板
quad([1000, 580, 1196, 572, 1200, 700, 1004, 706], '#1f2a26'); g.strokeStyle = '#8a5a34'; g.lineWidth = 8; g.strokeRect(1002, 578, 196, 126); quad([1040, 706, 1054, 706, 1030, 800, 1016, 800], '#8a5a34'); quad([1150, 704, 1164, 704, 1188, 800, 1174, 800], '#8a5a34');
// 一盆植物
quad([1270, 650, 1350, 650, 1338, 760, 1282, 760], '#b8603c'); for (let k = 0; k < 7; k++) { const a = -Math.PI + .3 + k * .42; g.strokeStyle = k % 2 ? '#3f8f5a' : '#2a6a46'; g.lineWidth = 22; g.beginPath(); g.moveTo(1310, 656); g.quadraticCurveTo(1310 + Math.cos(a) * 60, 600 + Math.sin(a) * 40, 1310 + Math.cos(a) * 120, 620 + Math.sin(a) * 110); g.stroke(); }
// 前面的长桌，桌上立着两本书
quad([330, 640, 990, 640, 1060, 730, 260, 730], '#a8683a'); quad([260, 730, 1060, 730, 1060, 756, 260, 756], '#6a3c20'); g.fillStyle = '#4a2a18'; g.fillRect(300, 756, 26, 104); g.fillRect(994, 756, 26, 104);
glow(650, 690, 360, 'rgba(255,200,120,.35)');
COVERS.slice(0, books).forEach(([cx, cy, rot, face, edge]) => {
  g.fillStyle = 'rgba(20,8,6,.5)'; g.beginPath(); g.ellipse(cx + 2, cy + 132, 110, 14, 0, 0, 7); g.fill();
  g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = '#8a8f7a'; g.fillRect(-80, -112, 176, 236); g.fillStyle = face; g.fillRect(-88, -118, 176, 236); g.fillStyle = edge; g.fillRect(-88, -118, 14, 236); g.restore(); });
// 桌上还有一摞没摆出来的，和一杯茶
if (books < 3) for (let k = 0; k < 4; k++) { g.fillStyle = spine[(k * 3 + 1) % spine.length]; g.fillRect(880 + (k % 2) * 6, 650 - k * 16, 120, 15); }
g.fillStyle = '#f3ead6'; g.fillRect(346, 646, 44, 40); g.strokeStyle = '#f3ead6'; g.lineWidth = 7; g.beginPath(); g.arc(396, 664, 12, -1.3, 1.3); g.stroke();
const v = g.createRadialGradient(650, 420, 260, 650, 420, 980); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(14,6,10,.72)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
export function bookstoreFlow(_x: number, y: number, r: () => number) {
  return y > 640 ? (r() - .5) * .25 : Math.PI / 2 + (r() - .5) * .5;
}
