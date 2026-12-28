'use client';
import { Fragment, useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import SmoothScroll from '@/components/SmoothScroll';
import { useOpen } from '@/components/Transition';
import { education, jobs, me, personal, skills, work } from '@/lib/content';

/** Words that the fluid paints. Each is a span so its position can be read. */
const wet = (text: string) => text.split(' ').map((w, i) => <Fragment key={i}>{i ? ' ' : ''}<span>{w}</span></Fragment>);

export default function LiquidPage() {
  const root = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const open = useOpen();

  const back = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    open('/');
  };

  // Without WebGL, or with reduced motion, the page stays as plain dry type.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let dead = false, stop: (() => void) | undefined;
    const canvas = document.createElement('canvas'), el = root.current!;
    holder.current!.append(canvas);
    Promise.all([import('./fluid'), document.fonts.ready]).then(([{ createFluid }]) => {
      if (dead) return;
      try { stop = createFluid(canvas, el); el.classList.add('is-wet'); } catch { canvas.remove(); }
    });
    return () => { dead = true; stop?.(); el.classList.remove('is-wet'); canvas.remove(); };
  }, []);

  return (
    <div className="liq" ref={root}>
      <SmoothScroll />
      <div ref={holder} className="liq-stage" aria-hidden />
      <nav className="liq-nav" aria-label="Main">
        <a href="/" onClick={back}>All designs</a>
        <span>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </span>
      </nav>

      <main>
        <section className="liq-hero">
          <h1 data-ink>{wet(me.name)}</h1>
          <div>
            <p>{me.role} in {me.city}. I have delivered 16 websites for clients.</p>
            <p className="soft hint">These words are still wet. Touch them.</p>
          </div>
        </section>

        <section className="liq-about"><p>{me.summary}</p></section>

        <section className="liq-work" id="work" aria-label="Client work by industry">
          {work.map((w) => (
            <article key={w.industry}>
              <h2 data-ink>{wet(w.industry)}</h2>
              <div><p>{w.text}</p><p className="soft">{w.stack}</p></div>
            </article>
          ))}
        </section>

        <section className="liq-skills" id="skills" aria-labelledby="liq-skills">
          <h2 data-ink id="liq-skills">{wet('What I work with')}</h2>
          <ul>
            {skills.map((s) => (
              <li key={s.group} data-drop style={{ '--n': s.items.length } as CSSProperties}>
                <h3>{s.group}</h3>
                {s.items.map((x) => <span key={x}>{x}</span>)}
              </li>
            ))}
          </ul>
        </section>

        <section className="liq-jobs" aria-labelledby="liq-jobs">
          <h2 data-ink id="liq-jobs">{wet('Where I have worked')}</h2>
          {jobs.map((j) => (
            <article key={j.place}>
              <header><h3>{j.title}</h3><p>{j.place}</p><p className="soft">{j.dates}</p></header>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </section>

        <div className="liq-pair">
          <section aria-labelledby="liq-own">
            <h2 data-ink id="liq-own">{wet('Built on my own time')}</h2>
            {personal.map((p) => (
              <article key={p.title}>
                <h3>{p.href ? <a href={p.href} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</h3>
                <p>{p.text}</p><p className="soft">{p.stack}</p>
              </article>
            ))}
          </section>
          <section aria-labelledby="liq-edu">
            <h2 data-ink id="liq-edu">{wet('Where I studied')}</h2>
            {education.map((e) => (
              <article key={e.title}><h3>{e.title}</h3><p>{e.text}</p>{e.dates && <p className="soft">{e.dates}</p>}</article>
            ))}
          </section>
        </div>
      </main>

      <footer className="liq-end" id="contact" data-pool>
        <h2>There is plenty of ink left.</h2>
        <div>
          <p>Tell me what you want to build.</p>
          <a className="mail" href={`mailto:${me.email}`}>{me.email}</a>
          <p className="links">
            <a href={`tel:${me.phone.replaceAll(' ', '')}`}>{me.phone}</a>
            <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={me.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href="/" onClick={back}>See the other designs</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
