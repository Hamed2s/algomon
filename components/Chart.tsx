'use client';
import { useEffect, useRef } from 'react';
import { kindIndex } from '@/lib/chart';
import { register, type ChartItem } from './chart-runtime';

// A decorative 3D chart. Inside an element marked data-chart-row it plays while that row is hovered or focused.
export default function Chart({ kind, seed, candles = 18, hero = false, className, height }:
  { kind: string; seed: number; candles?: number; hero?: boolean; className?: string; height?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const it: ChartItem = { cv, kind: kindIndex(kind), seed, n: candles, hero, hot: false, t0: 0 };
    const off = register(it);
    const row = hero ? null : cv.closest('[data-chart-row]');
    const play = () => { it.hot = true; it.t0 = performance.now(); };
    const stop = () => { it.hot = false; };
    row?.addEventListener('mouseenter', play); row?.addEventListener('mouseleave', stop);
    row?.addEventListener('focusin', play); row?.addEventListener('focusout', stop);
    return () => {
      off();
      row?.removeEventListener('mouseenter', play); row?.removeEventListener('mouseleave', stop);
      row?.removeEventListener('focusin', play); row?.removeEventListener('focusout', stop);
    };
  }, [kind, seed, candles, hero]);
  return <canvas ref={ref} aria-hidden="true" className={className} style={height ? { width: '100%', height, display: 'block' } : { display: 'block' }} />;
}
