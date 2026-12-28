'use client';
// After React Bits "ScrollReveal": words darken as the paragraph is scrolled through.
import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';

export default function ScrollReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const split = SplitText.create(ref.current, { type: 'words' });
    gsap.fromTo(split.words, { opacity: 0.16 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 48%', scrub: true },
    });
    return () => split.revert();
  }, { scope: ref });
  return <p ref={ref} className={className}>{text}</p>;
}
