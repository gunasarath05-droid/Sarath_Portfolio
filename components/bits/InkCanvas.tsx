'use client';
import { useEffect, useRef } from 'react';
import { Brush } from '@/lib/brush';

type Props = { w: number; h: number; draw: (b: Brush) => void; seed?: number; scale?: number; className?: string };

/** Paints a drawing once. CSS decides its size on the page (object-fit works on canvas). */
export default function InkCanvas({ w, h, draw, seed = 1, scale = 1.4, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, w, h);
    draw(new Brush(c, seed));
  }, [w, h, draw, seed, scale]);
  return <canvas ref={ref} width={w * scale} height={h * scale} className={className} aria-hidden />;
}
