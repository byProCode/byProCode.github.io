// 把「有提交的每一天」摆成叶子。位置由日期推算，同一天的叶子每次都在同一个地方。
interface Day { date: string; count: number }
export interface Leaf extends Day { x: number; y: number; w: number; r: number; show: boolean; flip: boolean }

const seeded = (text: string) => {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5) >>> 0) / 4294967296;
};
const scale = (count: number) => Math.min(3.5, 0.75 + Math.sqrt(count) * 0.56);

// 叶子不多时先用这几个挑好的位置（枝条边上、标签不打架）：x, y, 角度
const SPOTS: [number, number, number][] = [[610, 470, -29], [1150, 738, 11], [1066, 320, 20], [786, 214, -40], [944, 634, -17], [400, 268, 23]];

/** 树冠近景：提交越多叶子越大。叶子多了整体缩小，保证放得下 */
export function crownLeaves(days: Day[]): Leaf[] {
  const k = Math.min(1, Math.sqrt(16 / Math.max(1, days.length)));
  const recent = new Set(days.slice(-4).map((d) => d.date));
  const placed: Leaf[] = [];
  [...days].sort((a, b) => b.count - a.count || (a.date < b.date ? -1 : 1)).forEach((d, i) => {
    const w = Math.round(scale(d.count) * 90 * k), rnd = seeded(d.date);
    let x: number, y: number, r: number;
    if (days.length <= SPOTS.length) [x, y, r] = SPOTS[i];
    else {
      // 随机取一批候选点，选离别的叶子最远的；左下角留给文字，四边留空
      let best = -1; x = y = 0; r = Math.round(rnd() * 100 - 50);
      for (let n = 0; n < 90; n++) {
        const px = 150 + rnd() * 1120, py = 130 + rnd() * 640;
        if (px < 660 && py > 540) continue;
        const gap = Math.min(...placed.map((o) => Math.hypot((o.x - px) * 0.8, (o.y - py) * 1.2) - (o.w + w) / 2), 999);
        if (gap > best) { best = gap; x = Math.round(px); y = Math.round(py); }
      }
    }
    placed.push({ ...d, x, y, w, r, show: days.length <= 12 || recent.has(d.date), flip: x > 1180 });
  });
  return placed.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** 首页那棵树上的亮叶子：小小一片，散在树冠里 */
export function treeLeaves(days: Day[]) {
  const placed: { x: number; y: number }[] = [];
  return days.map((d) => {
    const rnd = seeded(d.date + 'tree');
    let x = 0, y = 0, tries = 0;
    do { tries++; x = 440 + rnd() * 590; y = 90 + rnd() * 340; } while (
      ((x - 736) / 300) ** 2 + ((y - 300) / 220) ** 2 > 0.82 || // 树冠外缘
      (y > 262 && x > 590 && x < 960) || y > 410 || // 树冠下面的空当和树屋
      (tries < 400 && placed.some((o) => Math.hypot(o.x - x, o.y - y) < Math.min(70, 900 / Math.sqrt(days.length * 12)))));
    placed.push({ x, y });
    return { x: Math.round(x), y: Math.round(y), w: Math.round(27 + Math.min(16, Math.sqrt(d.count) * 3.4)), r: Math.round(rnd() * 120 - 60) };
  });
}
