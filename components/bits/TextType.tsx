'use client';
// After React Bits "TextType": types a phrase, clears it, types the next.
import { useEffect, useState } from 'react';

export default function TextType({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState(phrases[0]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0, n = phrases[0].length, back = true, id = 0;
    const step = () => {
      n += back ? -1 : 1;
      setText(phrases[i].slice(0, n));
      let wait = back ? 35 : 75;
      if (back && n === 0) { back = false; i = (i + 1) % phrases.length; wait = 250; }
      else if (!back && n === phrases[i].length) { back = true; wait = 1900; }
      id = window.setTimeout(step, wait);
    };
    id = window.setTimeout(step, 2400);
    return () => clearTimeout(id);
  }, [phrases]);
  return <span aria-hidden className="type">{text}<i /></span>;
}
