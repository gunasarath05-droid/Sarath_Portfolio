'use client';
import { useEffect, useRef } from 'react';
import type { Sketch } from './previews';

/** Runs a sketch while it is on screen, and follows the pointer. */
export default function LiveSketch({ draw }: { draw: Sketch }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!, c = el.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, w = 0, h = 0, mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, on = false;
    const frame = (now: number) => {
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      draw(c, w, h, now / 1000, mx, my);
      if (on && !still) raf = requestAnimationFrame(frame);
    };
    const size = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio, 1.5);
      w = el.clientWidth; h = el.clientHeight;
      el.width = w * d; el.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      draw(c, w, h, performance.now() / 1000, mx, my);
    });
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      on = e.isIntersecting;
      if (on) raf = requestAnimationFrame(frame);
    });
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
    size.observe(el); seen.observe(el);
    el.parentElement!.addEventListener('pointermove', move);
    const parent = el.parentElement!;
    return () => { on = false; cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); parent.removeEventListener('pointermove', move); };
  }, [draw]);
  return <canvas ref={ref} aria-hidden />;
}
