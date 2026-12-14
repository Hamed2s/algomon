'use client';
// One animation loop for every chart on the page.
// Small charts stay still from one fixed angle; the one under the pointer (or, when
// nothing is hovered, one visible chart at a time) plays its candles and signal.
import { draw, scene } from '@/lib/chart';

export type ChartItem = { cv: HTMLCanvasElement; kind: number; seed: number; n: number; hero: boolean; hot: boolean; t0: number };

const items = new Set<ChartItem>();
let raf = 0, live: ChartItem | null = null, px = 0, ax = 0, bound = false;

const isDark = () => document.documentElement.dataset.theme !== 'light';
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function still(it: ChartItem) {
  draw(it.cv, scene(it.kind, it.seed, it.n), -.5, .3, isDark(), it.hero ? 1.25 : 1.15);
}

export function redrawAll() { items.forEach(still); }

function loop(ts: number) {
  raf = requestAnimationFrame(loop);
  if (calm()) return;
  ax += (px - ax) * .06;
  const thumbs = [...items].filter((i) => !i.hero);
  let cur = thumbs.find((i) => i.hot) ?? null, a = 0;
  if (cur) a = ((ts - cur.t0) / 3600) % 1;
  else if (thumbs.length) {
    const k = thumbs[Math.floor(ts / 4500) % thumbs.length], r = k.cv.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) { cur = k; a = (ts % 4500) / 4500; }
  }
  if (live && live !== cur && items.has(live)) still(live);
  live = cur;
  const dark = isDark();
  if (cur) draw(cur.cv, scene(cur.kind, cur.seed, cur.n, a), -.5, .3, dark, 1.15);
  const sc = Math.max(0, Math.min(1, window.scrollY / (window.innerHeight * .8))), t = ts / 1000;
  items.forEach((h) => {
    if (!h.hero) return;
    const r = h.cv.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    draw(h.cv, scene(h.kind, h.seed, h.n, (t / 8) % 1), -.5 + Math.sin(t * .3) * .12 + ax * .5 + sc * 1.2, .3 + sc * .4, dark, 1.25);
  });
}

export function register(it: ChartItem): () => void {
  items.add(it);
  still(it);
  if (!bound) {
    bound = true;
    window.addEventListener('resize', redrawAll);
    window.addEventListener('algomon-theme', redrawAll);
    window.addEventListener('mousemove', (e) => { px = e.clientX / window.innerWidth - .5; });
  }
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    items.delete(it);
    if (live === it) live = null;
    if (!items.size) { cancelAnimationFrame(raf); raf = 0; }
  };
}
