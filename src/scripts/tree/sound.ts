// 所有声音都是浏览器现场合成的，没有音频文件。只在点击之后响，默认开，记住访客的选择。
let ctx: AudioContext | null = null;
let on = true;
try { on = localStorage.getItem('sound') !== '0'; } catch {}

function audio() { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function out(a: AudioContext, gain: number, at: number, attack: number, dur: number) {
  const g = a.createGain(); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(.0001, at + dur); g.connect(a.destination); return g;
}
/** 一阵噪声，经过滤波：笔刷、纸张、树叶都是它 */
function noise(at: number, dur: number, gain: number, f0: number, f1: number, q = .8, attack = dur * .25) {
  const a = audio(), t = a.currentTime + at, buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  s.connect(f).connect(out(a, gain, t, attack, dur)); s.start(t);
}
function tone(at: number, freq: number, dur: number, gain: number, type: OscillatorType = 'sine', to = freq) {
  const a = audio(), t = a.currentTime + at, o = a.createOscillator();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(out(a, gain, t, .006, dur)); o.start(t); o.stop(t + dur + .05);
}
const brush = () => { noise(0, .34, .09, 900, 2600); noise(.26, .4, .07, 700, 2100); noise(.58, .36, .045, 800, 1700); };
const VOICE: Record<string, () => void> = {
  writing: () => { noise(.5, .16, .12, 2400, 5200, .6); noise(.66, .22, .08, 3800, 1800, .6); }, // 翻书
  projects: () => { tone(.5, 190, .12, .22, 'triangle', 120); tone(.64, 170, .14, .2, 'triangle', 105); }, // 敲两下木门
  about: () => { [523.25, 783.99, 1046.5].forEach((f, i) => tone(.45 + i * .13, f, 1.5, .05)); }, // 望远镜里的星星
  github: () => { for (let i = 0; i < 5; i++) noise(.35 + i * .13, .2, .05, 3200 + i * 400, 5200, .7); }, // 一阵树叶
  now: () => { for (let i = 0; i < 12; i++) noise(.4 + Math.random() * 1.5, .03 + Math.random() * .03, .1 + Math.random() * .1, 1400 + Math.random() * 1800, 700, 1.6, .003); }, // 柴火
  resume: () => { tone(.48, 420, .2, .035, 'sawtooth', 560); tone(.72, 150, .16, .2, 'triangle', 90); noise(.72, .05, .12, 2200, 1200, 2, .002); }, // 信箱门
  home: () => { noise(.5, .5, .04, 2600, 4200, .6); },
};
export const sound = {
  get on() { return on; },
  toggle() { on = !on; try { localStorage.setItem('sound', on ? '1' : '0'); } catch {} },
  enter(view: string) { if (!on) return; try { brush(); VOICE[view]?.(); } catch { /* 浏览器不让出声就算了 */ } },
};
