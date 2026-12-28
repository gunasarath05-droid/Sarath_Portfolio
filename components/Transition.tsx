'use client';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import { Flip, gsap } from '@/lib/gsap';

type Go = (href: string, from?: HTMLElement | null) => void;
const Ctx = createContext<Go>(() => {});
export const useOpen = () => useContext(Ctx);

/**
 * Lives in the root layout, so it survives navigation: the clicked card is copied into a fixed
 * layer, grows to fill the screen, the route changes behind it, then the layer fades.
 */
export default function TransitionProvider({ children }: { children: ReactNode }) {
  const layer = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const router = useRouter();
  const path = usePathname();

  const go = useCallback<Go>((href, from) => {
    if (busy.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(href); return; }
    busy.current = true;
    const box = layer.current!;
    gsap.killTweensOf(box);
    gsap.set(box, { autoAlpha: 1 });
    if (!from) {
      box.style.background = 'var(--page, #dfe2d9)';
      gsap.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, onComplete: () => router.push(href) });
      return;
    }
    const r = from.getBoundingClientRect();
    const copy = from.cloneNode(true) as HTMLElement;
    // cloneNode leaves canvases blank, so copy their pixels across.
    const src = from.querySelectorAll('canvas');
    copy.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d')?.drawImage(src[i], 0, 0));
    copy.classList.add('is-copy');
    Object.assign(copy.style, { position: 'absolute', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0' });
    box.replaceChildren(copy);
    const state = Flip.getState(copy, { props: 'borderRadius' });
    Object.assign(copy.style, { left: '0', top: '0', width: '100%', height: '100%', borderRadius: '0' });
    Flip.from(state, { duration: 0.95, ease: 'expo.inOut', onComplete: () => router.push(href) });
  }, [router]);

  useEffect(() => {
    if (!busy.current) return;
    const box = layer.current!;
    gsap.to(box, {
      autoAlpha: 0, duration: 0.6, delay: 0.25,
      onComplete: () => { box.replaceChildren(); box.style.background = ''; busy.current = false; },
    });
  }, [path]);

  return <Ctx.Provider value={go}>{children}<div ref={layer} className="flip-layer" aria-hidden /></Ctx.Provider>;
}
