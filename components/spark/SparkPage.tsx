'use client';
import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import Magnet from '@/components/bits/Magnet';
import TextType from '@/components/bits/TextType';
import SmoothScroll from '@/components/SmoothScroll';
import { useOpen } from '@/components/Transition';
import { education, jobs, me, personal, skills, work } from '@/lib/content';
import Art, { paint } from './art';
import { createBall } from './ball';

const builds = ['online stores', 'school portals', 'donation sites', 'clinic sites', 'landing pages'];

export default function SparkPage() {
  const root = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const open = useOpen();

  const back = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    open('/');
  };

  // With reduced motion the cards are a plain list and the ball is drawn still in each scene.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!;
    el.classList.add('is-live');
    const stop = createBall(el, ball.current!);
    return () => { stop(); el.classList.remove('is-live'); };
  }, []);

  return (
    <div className="sp" ref={root}>
      <SmoothScroll />
      <div className="sp-ball" ref={ball} aria-hidden><canvas /></div>
      <nav className="sp-nav" aria-label="Main">
        <a href="/" onClick={back}>All designs</a>
        <span>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </span>
      </nav>

      <main>
        <section className="sp-hero">
          <h1>{me.name}</h1>
          <div className="sp-globe">
            <i data-ball />
            <svg viewBox="0 0 200 200" aria-hidden>
              <defs><path id="sp-ring" d="M100 100m-88 0a88 88 0 1 1 176 0a88 88 0 1 1-176 0" /></defs>
              <text><textPath href="#sp-ring" textLength="545">Give it a spin. The red dot is Chennai. Give it a spin. The red dot is home.</textPath></text>
            </svg>
          </div>
          <p>
            <span className="sr">{me.role} in {me.city}. I build {builds.join(', ')}.</span>
            <span aria-hidden>{me.role} in {me.city}. I build </span><TextType phrases={builds} />
          </p>
        </section>

        <section className="sp-about"><p>{me.summary}</p><i data-ball /></section>

        <section className="sp-work" id="work" aria-label="Client work by industry" style={{ '--n': work.length } as CSSProperties}>
          <div className="sp-pin">
            {work.map((w) => (
              <article className="sp-card" key={w.industry} style={{ background: paint[w.scene][0], color: paint[w.scene][1] }}>
                <div><h2>{w.industry}</h2><p>{w.text}</p><p>{w.stack}</p></div>
                <Art id={w.scene} />
              </article>
            ))}
          </div>
        </section>

        <section className="sp-skills" id="skills" aria-labelledby="sp-skills">
          <h2 id="sp-skills">What I work with</h2>
          <i data-ball />
          <dl>
            {skills.map((s) => (
              <div key={s.group}><dt>{s.group}</dt><dd>{s.items.map((x) => <span key={x}>{x}</span>)}</dd></div>
            ))}
          </dl>
        </section>

        <section className="sp-jobs" aria-labelledby="sp-jobs">
          <h2 id="sp-jobs">Where I have worked</h2>
          {jobs.map((j) => (
            <article key={j.place}>
              <header><h3>{j.title}</h3><p>{j.place}</p><p>{j.dates}</p></header>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </section>

        <div className="sp-pair">
          <section aria-labelledby="sp-own">
            <h2 id="sp-own">Built on my own time</h2>
            {personal.map((p) => (
              <article key={p.title}>
                <h3>{p.href ? <a href={p.href} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</h3>
                <p>{p.text}</p><p>{p.stack}</p>
              </article>
            ))}
          </section>
          <section aria-labelledby="sp-edu">
            <h2 id="sp-edu">Where I studied</h2>
            {education.map((e) => (
              <article key={e.title}><h3>{e.title}</h3><p>{e.text}</p>{e.dates && <p>{e.dates}</p>}</article>
            ))}
          </section>
        </div>
      </main>

      <footer className="sp-end" id="contact">
        <div>
          <h2>The ball is in your court.</h2>
          <Magnet strength={0.12}><a className="mail" href={`mailto:${me.email}`}>{me.email}</a></Magnet>
          <p className="links">
            <a href={`tel:${me.phone.replaceAll(' ', '')}`}>{me.phone}</a>
            <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={me.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href="/" onClick={back}>See the other designs</a>
          </p>
        </div>
        <i data-ball />
      </footer>
    </div>
  );
}
