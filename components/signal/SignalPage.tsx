'use client';
import { useEffect, useRef, type MouseEvent } from 'react';
import Magnet from '@/components/bits/Magnet';
import ScrollReveal from '@/components/bits/ScrollReveal';
import SmoothScroll from '@/components/SmoothScroll';
import { useOpen } from '@/components/Transition';
import { education, jobs, me, personal, skills, work } from '@/lib/content';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap';
import type { Channel } from '@/lib/screens';

type Stage = { tune: (id: Channel, i?: number) => void; destroy: () => void };

export default function SignalPage() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const wanted = useRef<[Channel, number]>(['boot', 0]);
  const open = useOpen();

  const back = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    open('/');
  };

  // Three.js loads after the text, and the page still reads without it.
  useEffect(() => {
    let dead = false;
    import('./stage').then(({ createStage }) => {
      if (dead) return;
      try {
        stage.current = createStage(canvas.current!, root.current!);
        stage.current.tune(...wanted.current);
        canvas.current!.classList.add('is-on');
      } catch { /* No WebGL: the CSS glow stays. */ }
    });
    return () => { dead = true; stage.current?.destroy(); stage.current = null; };
  }, []);

  useGSAP(() => {
    const tune = (id: Channel, i = 0) => { wanted.current = [id, i]; stage.current?.tune(id, i); };
    gsap.utils.toArray<HTMLElement>('.sig-stop').forEach((el, i) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 60%', end: 'bottom 60%',
        onToggle: (s) => { if (s.isActive) tune(work[i].scene, i); },
        onLeaveBack: () => { if (!i) tune('boot'); },
      });
    });
    ScrollTrigger.create({ trigger: '.sig-stops', start: 'bottom 60%', onEnter: () => tune('boot'), onLeaveBack: () => tune(work[work.length - 1].scene, work.length - 1) });

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // The name is tuned in: letters open from their narrowest width, then widen near the pointer.
      const split = SplitText.create('.sig-hero h1', { type: 'chars' });
      const chars = split.chars as HTMLElement[];
      const w = chars.map(() => ({ v: 50 }));
      const put = (i: number) => { chars[i].style.fontVariationSettings = `"wdth" ${w[i].v}`; };
      chars.forEach((_, i) => put(i));
      gsap.from(chars, { opacity: 0, duration: 0.5, stagger: { each: 0.05, from: 'random' }, delay: 0.3 });
      w.forEach((o, i) => gsap.to(o, { v: 100, duration: 1.5, ease: 'expo.out', delay: 0.35 + i * 0.05, onUpdate: () => put(i) }));
      const h1 = root.current!.querySelector<HTMLElement>('.sig-hero h1')!;
      const move = (e: PointerEvent) => chars.forEach((c, i) => {
        const r = c.getBoundingClientRect(), d = Math.abs(e.clientX - r.left - r.width / 2) / innerWidth;
        gsap.to(w[i], { v: 80 + 70 * Math.max(0, 1 - d * 4.5), duration: 0.7, ease: 'power3', overwrite: true, onUpdate: () => put(i) });
      });
      const leave = () => w.forEach((o, i) => gsap.to(o, { v: 100, duration: 0.9, ease: 'power3', overwrite: true, onUpdate: () => put(i) }));
      const mouse = matchMedia('(hover: hover)').matches;
      if (mouse) { h1.addEventListener('pointermove', move); h1.addEventListener('pointerleave', leave); }

      // Test card bars drop in like a broadcast ident.
      gsap.from('.bar', { scaleY: 0, transformOrigin: 'top', ease: 'none', stagger: 0.06, scrollTrigger: { trigger: '.sig-skills', start: 'top 80%', end: 'top 20%', scrub: 0.4 } });

      // The light of the screen opens up and becomes the last page.
      gsap.fromTo('.sig-contact', { clipPath: 'inset(8% 30% 52% 30% round 10px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: '.sig-contact', start: 'top 85%', end: 'top 5%', scrub: 0.4 },
      });
      gsap.from('.sig-contact > *', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.sig-contact', start: 'top 45%', end: 'top 10%', scrub: true } });
      return () => { h1.removeEventListener('pointermove', move); h1.removeEventListener('pointerleave', leave); split.revert(); };
    });
  }, { scope: root });

  return (
    <div className="sig" ref={root}>
      <SmoothScroll />
      <canvas ref={canvas} className="sig-stage" aria-hidden />
      <nav className="sig-nav" aria-label="Main">
        <a href="/" onClick={back}>All designs</a>
        <span>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </span>
      </nav>

      <main>
        <section className="sig-hero" data-shot="hero">
          <h1>{me.name}</h1>
          <p>{me.role} in {me.city}. 16 client websites delivered, from the first line of code to the live page.</p>
        </section>

        <section className="sig-about" data-shot="about">
          <ScrollReveal text={me.summary} />
        </section>

        <section id="work" data-shot="work" aria-labelledby="sig-work">
          <h2 id="sig-work" className="sig-work-title">What I have put on screen</h2>
          <div className="sig-stops">
            {work.map((w) => (
              <article className="sig-stop" key={w.industry}>
                <div>
                  <h3>{w.industry}</h3>
                  <p>{w.text}</p>
                  <p className="dim">{w.stack}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="sig-skills" id="skills" data-shot="far" aria-labelledby="sig-skills">
          <h2 id="sig-skills">What I work with</h2>
          <ul className="bars">
            {skills.map((s) => (
              <li className="bar" key={s.group}>
                <h3>{s.group}</h3>
                <p>{s.items.map((x) => <span key={x}>{x}</span>)}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="sig-rest">
          <section aria-labelledby="sig-jobs">
            <h2 id="sig-jobs">Where I have worked</h2>
            {jobs.map((j) => (
              <article className="job" key={j.place}>
                <header><h3>{j.title}</h3><p>{j.place}</p><p className="dim">{j.dates}</p></header>
                <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </section>
          <div className="sig-pair">
            <section aria-labelledby="sig-own">
              <h2 id="sig-own">Built on my own time</h2>
              {personal.map((p) => (
                <article key={p.title}>
                  <h3>{p.href ? <a href={p.href} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</h3>
                  <p>{p.text}</p><p className="dim">{p.stack}</p>
                </article>
              ))}
            </section>
            <section aria-labelledby="sig-edu">
              <h2 id="sig-edu">Where I studied</h2>
              {education.map((e) => (
                <article key={e.title}><h3>{e.title}</h3><p>{e.text}</p>{e.dates && <p className="dim">{e.dates}</p>}</article>
              ))}
            </section>
          </div>
        </div>
      </main>

      <div className="sig-end">
      <footer className="sig-contact" id="contact">
        <h2>Your site could be on this screen.</h2>
        <div>
          <Magnet strength={0.12}><a className="mail" href={`mailto:${me.email}`}>{me.email}</a></Magnet>
          <p className="links">
            <a href={`tel:${me.phone.replaceAll(' ', '')}`}>{me.phone}</a>
            <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={me.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href="/" onClick={back}>See the other designs</a>
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}
