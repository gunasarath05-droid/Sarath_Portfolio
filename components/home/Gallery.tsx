'use client';
import { useState, type MouseEvent } from 'react';
import InkHero from '@/components/ink/InkHero';
import { useOpen } from '@/components/Transition';
import { me } from '@/lib/content';
import LiveSketch from './LiveSketch';
import { liquid, signal, spark, type Sketch } from './previews';

type Design = { name: string; text: string; page: string; ink: string; on: string; href: string; sketch?: Sketch };

const designs: Design[] = [
  { name: 'Ink & Palm', text: 'A Tamil Nadu street painted in ink', page: '#dfe2d9', ink: '#182422', on: '#182422', href: '/ink' },
  { name: 'Signal', text: 'A dark stage lit by one screen', page: '#1b1622', ink: '#f6e6df', on: '#fff1ea', href: '/signal', sketch: signal },
  { name: 'Liquid', text: 'Ink that moves when you do', page: '#b9c6dc', ink: '#141b45', on: '#141b45', href: '/liquid', sketch: liquid },
  { name: 'Spark', text: 'Loud colour and a spinning globe', page: '#ffb49a', ink: '#3d0b3d', on: '#ffffff', href: '/spark', sketch: spark },
];

export default function Gallery() {
  const [active, setActive] = useState(0);
  const open = useOpen();
  const d = designs[active];

  const click = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    open(href, e.currentTarget.querySelector<HTMLElement>('.card-art'));
  };

  return (
    <main className="home" style={{ background: d.page, color: d.ink }}>
      <header className="home-head">
        <h1>{me.name}</h1>
        <p>Full stack web developer in Chennai. This is one portfolio, designed four ways. Pick a card to walk in.</p>
      </header>
      <ul className="cards">
        {designs.map((x, i) => {
          const art = (
            <>
              <span className="card-art" style={{ background: x.page }}>
                {x.sketch ? <LiveSketch draw={x.sketch} /> : <InkHero />}
              </span>
              <span className="card-text" style={{ color: x.on }}>
                <strong>{x.name}</strong>
                <span>{x.text}</span>
              </span>
            </>
          );
          return (
            <li key={x.name} className={i === active ? 'is-active' : ''} onPointerEnter={() => setActive(i)}>
              <a href={x.href} onClick={(e) => click(e, x.href)} onFocus={() => setActive(i)}>{art}</a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
