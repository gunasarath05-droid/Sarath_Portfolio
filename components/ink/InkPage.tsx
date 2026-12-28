'use client';
import { useMemo, useRef, type MouseEvent } from 'react';
import InkCanvas from '@/components/bits/InkCanvas';
import Magnet from '@/components/bits/Magnet';
import ScrollReveal from '@/components/bits/ScrollReveal';
import SmoothScroll from '@/components/SmoothScroll';
import { useOpen } from '@/components/Transition';
import { education, jobs, me, personal, skills, work } from '@/lib/content';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { kolam } from '@/lib/kolam';
import { scene, SCENE_H, SCENE_W } from '@/lib/scenes';
import InkHero from './InkHero';

const k = kolam(9, 5, 20);

export default function InkPage() {
  const root = useRef<HTMLDivElement>(null);
  const open = useOpen();
  const scenes = useMemo(() => work.map((w) => scene(w.scene)), []);

  const back = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    open('/');
  };

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Opening: the name is written in, once.
      const split = SplitText.create('.ink-hero h1', { type: 'chars', mask: 'chars' });
      gsap.from(split.chars, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.05, delay: 0.35 });

      // Landscape depth on scroll.
      const st = { trigger: '.ink-hero', start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.ink-hero .land-far', { yPercent: 16, ease: 'none', scrollTrigger: st });
      gsap.to('.ink-hero .land-mid', { yPercent: 9, ease: 'none', scrollTrigger: st });

      // Palm leaves slide out of a closed bundle.
      gsap.from('.leaf', {
        yPercent: (i) => -i * 88, rotation: (i) => (i % 2 ? 3 : -3), ease: 'none', stagger: 0.02,
        scrollTrigger: { trigger: '.leaves', start: 'top 85%', end: 'top 30%', scrub: 0.6 },
      });

      // The kolam draws itself in one line.
      gsap.fromTo('.kolam path', { strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: '.ink-contact', start: 'top 70%', end: 'bottom bottom', scrub: 0.8 },
      });
      return () => split.revert();
    });

    // Desktop: the street scrolls sideways. Phones get a normal vertical list.
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = root.current!.querySelector<HTMLElement>('.street-track')!;
      const dist = () => track.scrollWidth - innerWidth;
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.street', pin: true, start: 'top top', end: () => `+=${dist()}`, scrub: 0.5, invalidateOnRefresh: true },
      });
    });

    // Landscape leans with the pointer.
    mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
      const hero = root.current!.querySelector<HTMLElement>('.ink-hero')!;
      const to = ([['.land-far', 8], ['.land-mid', 16], ['.land-near', 30]] as const).map(([s, n]) =>
        [gsap.quickTo(`.ink-hero ${s}`, 'x', { duration: 1.2, ease: 'power3' }), n] as const);
      const move = (e: PointerEvent) => to.forEach(([f, n]) => f((0.5 - e.clientX / innerWidth) * n));
      hero.addEventListener('pointermove', move);
      return () => hero.removeEventListener('pointermove', move);
    });
  }, { scope: root });

  return (
    <div className="ink" ref={root}>
      <SmoothScroll />
      <nav className="ink-nav" aria-label="Main">
        <a href="/" onClick={back}>All designs</a>
        <span>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </span>
      </nav>

      <main>
        <section className="ink-hero">
          <InkHero />
          <div className="ink-title">
            <h1>{me.name}</h1>
            <p>{me.role} in {me.city}. I have delivered 16 websites for clients, from online stores to a school CMS.</p>
          </div>
        </section>

        <section className="ink-about">
          <ScrollReveal text={me.summary} />
        </section>

        <section className="street" id="work" aria-labelledby="work-h">
          <div className="street-track">
            <div className="street-intro">
              <h2 id="work-h">The street I have built for</h2>
              <p>Every stop is an industry. All 16 client sites are somewhere along this road.</p>
            </div>
            {work.map((w, i) => (
              <article className="stop" key={w.industry}>
                <div>
                  <h3>{w.industry}</h3>
                  <p>{w.text}</p>
                  <p className="stack">{w.stack}</p>
                </div>
                <InkCanvas w={SCENE_W} h={SCENE_H} draw={scenes[i]} seed={i + 11} />
              </article>
            ))}
          </div>
        </section>

        <section className="ink-skills" id="skills" aria-labelledby="skills-h">
          <div className="side">
            <h2 id="skills-h">What I work with</h2>
            <p>Tamil was written on strips of palm leaf, holed and tied into a book. This one holds my tools.</p>
          </div>
          <ul className="leaves">
            {skills.map((s) => (
              <li className="leaf" key={s.group}>
                <h3>{s.group}</h3>
                <p>{s.items.join(', ')}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="ink-jobs" aria-labelledby="jobs-h">
          <h2 id="jobs-h">Where I have worked</h2>
          {jobs.map((j) => (
            <article key={j.place}>
              <header>
                <h3>{j.title}</h3>
                <p>{j.place}</p>
                <p>{j.dates}</p>
              </header>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </section>

        <section className="ink-more">
          <div>
            <h2>Built on my own time</h2>
            {personal.map((p) => (
              <article key={p.title}>
                <h3>{p.href ? <a href={p.href} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</h3>
                <p>{p.text}</p>
                <p className="stack">{p.stack}</p>
              </article>
            ))}
          </div>
          <div>
            <h2>Where I studied</h2>
            {education.map((e) => (
              <article key={e.title}>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
                {e.dates && <p className="stack">{e.dates}</p>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="ink-contact" id="contact">
        <svg className="kolam" viewBox={`-6 -6 ${k.w + 12} ${k.h + 12}`} aria-hidden>
          {k.dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />)}
          <path d={k.d} pathLength={1} />
        </svg>
        <div className="ink-contact-in">
          <p className="tamil" lang="ta">வணக்கம்</p>
          <h2>Have a website to build? Write to me.</h2>
          <Magnet><a className="mail" href={`mailto:${me.email}`}>{me.email}</a></Magnet>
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
