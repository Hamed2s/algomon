'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Scroll-driven 3D assembly.
// data-fx="x y z rotY rotX delay intro": where the element starts from. With intro = 1 it flies in
// on page load; otherwise it assembles as it scrolls into view. At rest nothing is transformed.
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.add('fx-on'); return; }
    const t0 = performance.now();
    let raf = 0, key = '';
    const put = (el: HTMLElement & { _s?: string }, st: string, op: string) => {
      if (el._s === st) return;
      el._s = st; el.style.transform = st; el.style.opacity = st ? op : '';
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const vh = window.innerHeight, sy = window.scrollY, it = Math.min(1, (now - t0) / 1700);
      const k = sy + '|' + vh + '|' + it + '|' + document.body.scrollHeight;
      if (k === key) return;
      key = k;
      document.querySelectorAll<HTMLElement>('[data-fx]').forEach((el) => {
        const a = (el.dataset.fx || '').split(' ').map(Number);
        let p: number;
        if (a[6]) p = it;
        else {
          let y = 0, n: HTMLElement | null = el;
          while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
          p = (vh * .98 - (y - sy)) / (vh * .5);
        }
        const d = a[5] || 0;
        let q = Math.max(0, Math.min(1, (p - d) / (1 - d)));
        q = 1 - Math.pow(1 - q, 3);
        const r = 1 - q;
        put(el, r < .002 ? '' : `perspective(1200px) translate3d(${(a[0] * r).toFixed(1)}px,${(a[1] * r).toFixed(1)}px,${(a[2] * r).toFixed(1)}px) rotateY(${(a[3] * r).toFixed(2)}deg) rotateX(${(a[4] * r).toFixed(2)}deg)`, (.1 + .9 * q).toFixed(3));
      });
      const sc = Math.max(0, Math.min(1, sy / (vh * .8)));
      document.querySelectorAll<HTMLElement>('[data-hero-text]').forEach((el) => {
        put(el, sc < .002 ? '' : `perspective(1200px) translate3d(0,${(sc * 70).toFixed(1)}px,${(-sc * 380).toFixed(1)}px) rotateX(${(sc * 18).toFixed(2)}deg)`, (1 - sc * .85).toFixed(3));
      });
      root.classList.add('fx-on');
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [path]);
  return null;
}
