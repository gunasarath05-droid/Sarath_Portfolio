/**
 * One globe for the whole page. It hops between the [data-ball] places as you scroll,
 * and each project card opens as a circle from the spot where it lands.
 */
import { gsap } from '@/lib/gsap';

const SIZE = 640, R = SIZE / 2 - 6;
const YELLOW = '#ffd21f', PLUM = '#2b0a3d', RED = '#ff3d22';
type Key = { el: HTMLElement; from: number; to: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function createBall(root: HTMLElement, host: HTMLElement) {
  const canvas = host.querySelector('canvas')!, c = canvas.getContext('2d')!;
  canvas.width = canvas.height = SIZE;
  const pin = root.querySelector<HTMLElement>('.sp-work')!;
  const cards = [...root.querySelectorAll<HTMLElement>('.sp-card')];
  const place = (s: string) => root.querySelector<HTMLElement>(`${s} [data-ball]`)!;
  const spots = cards.map((x) => x.querySelector<HTMLElement>('[data-ball]')!);

  let keys: Key[] = [], vh = innerHeight, step = vh, top = 0;
  const measure = () => {
    vh = innerHeight;
    step = pin.firstElementChild!.clientHeight; // steadier than innerHeight when a phone's address bar hides
    const y = (el: Element) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 + scrollY; };
    top = pin.getBoundingClientRect().top + scrollY;
    const end = document.documentElement.scrollHeight - vh, last = cards.length - 1;
    const about = y(place('.sp-about')) - vh * 0.55, skill = y(place('.sp-skills')) - vh * 0.5;
    keys = [
      { el: place('.sp-hero'), from: -1e9, to: vh * 0.1 },
      { el: place('.sp-about'), from: about - vh * 0.12, to: about + vh * 0.12 },
      ...spots.map((el, i) => ({ el, from: top + (i - 0.06) * step, to: top + (i + (i === last ? 0.3 : 0.45)) * step })),
      { el: place('.sp-skills'), from: skill - vh * 0.1, to: end - vh * 0.45 }, // stays behind so the jobs text is never covered
      { el: place('.sp-end'), from: end - vh * 0.08, to: 1e9 },
    ];
  };

  // Spin: a slow turn, plus whatever the visitor throws at it, plus rolling as it travels.
  let ry = -1.55, rx = 0.32, rz = 0, vy = 0.35, vx = 0, grab = false, px = 0, py = 0, lastX = 0, lastS = scrollY, pace = 0, born = 0;
  const drop = gsap.parseEase('bounce.out');
  const down = (e: PointerEvent) => { grab = true; px = e.clientX; py = e.clientY; host.setPointerCapture(e.pointerId); e.preventDefault(); };
  const move = (e: PointerEvent) => {
    if (!grab) return;
    const dx = e.clientX - px, dy = e.clientY - py, r = host.getBoundingClientRect().width / 2 || 1;
    px = e.clientX; py = e.clientY;
    ry += dx / r; rx = clamp(rx + dy / r, -1.2, 1.2);
    vy = (dx / r) * 60; vx = (dy / r) * 60;
  };
  const up = () => { grab = false; };

  const paint = (radius: number) => {
    const sx = Math.sin(rx), cx = Math.cos(rx), sz = Math.sin(rz), cz = Math.cos(rz);
    const at = (lon: number, lat: number) => {
      const X = Math.cos(lat) * Math.sin(lon + ry), Y0 = Math.sin(lat), Z0 = Math.cos(lat) * Math.cos(lon + ry);
      const Y = Y0 * cx - Z0 * sx, Z = Y0 * sx + Z0 * cx;
      return [SIZE / 2 + (X * cz + Y * sz) * R, SIZE / 2 - (Y * cz - X * sz) * R, Z];
    };
    c.clearRect(0, 0, SIZE, SIZE);
    c.fillStyle = YELLOW; c.strokeStyle = PLUM; c.lineJoin = 'round';
    c.lineWidth = clamp((2.6 * R) / radius, 4, 18);
    c.beginPath(); c.arc(SIZE / 2, SIZE / 2, R - c.lineWidth / 2, 0, 7); c.fill(); c.stroke();
    const line = (f: (k: number) => number[]) => {
      c.beginPath();
      let on = false;
      for (let k = 0; k <= 60; k++) { const [x, y, z] = f(k / 60); if (z < 0) { on = false; continue; } if (on) c.lineTo(x, y); else { c.moveTo(x, y); on = true; } }
      c.stroke();
    };
    const n = radius < 60 ? 6 : 12;
    for (let i = 0; i < n; i++) line((k) => at((i / n) * Math.PI * 2, (k - 0.5) * Math.PI));
    for (const l of radius < 60 ? [0] : [-1.047, -0.5236, 0, 0.5236, 1.047]) line((k) => at(k * Math.PI * 2, l));
    const [x, y, z] = at((80.27 * Math.PI) / 180, (13.08 * Math.PI) / 180); // Chennai
    if (z > 0.05) { c.fillStyle = RED; c.lineWidth *= 0.8; c.beginPath(); c.arc(x, y, clamp((9 * R) / radius, 20, 52), 0, 7); c.fill(); c.stroke(); }
  };

  const frame = (time: number, delta: number) => {
    const s = scrollY, dt = Math.min(0.05, delta / 1000);
    let i = keys.length - 1;
    while (i > 0 && s < keys[i].from) i--;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    const p = b === a ? 0 : clamp((s - a.to) / Math.max(1, b.from - a.to));
    const ra = a.el.getBoundingClientRect(), rb = b.el.getBoundingClientRect();
    const mix = (m: number, n: number) => m + (n - m) * p;
    const x = mix(ra.left + ra.width / 2, rb.left + rb.width / 2), r = mix(ra.width, rb.width) / 2;
    let y = mix(ra.top + ra.height / 2, rb.top + rb.height / 2) - Math.sin(p * Math.PI) * vh * 0.24;
    if (!born) born = time;
    y -= (1 - drop(clamp((time - born - 0.15) / 1.3))) * vh;
    pace += (Math.min(1, Math.abs(s - lastS) / 6) - pace) * 0.2; lastS = s;
    const edge = p > 0 && p < 1 ? Math.min(p, 1 - p) / 0.1 : 1, squash = edge < 1 ? 0.15 * pace * Math.sin(edge * Math.PI) : 0;

    if (!grab) {
      vy += (0.35 - vy) * (1 - Math.exp(-dt * 0.9)); vx *= Math.exp(-dt * 2);
      ry += vy * dt; rx = clamp(rx + vx * dt, -1.2, 1.2); rx += (0.32 - rx) * (1 - Math.exp(-dt * 0.7));
    }
    if (lastX && r) rz += (x - lastX) / r;
    if (p === 0 || p === 1) { rz %= Math.PI * 2; rz *= Math.exp(-dt * 3); }
    lastX = x;
    const seen = y + r > -20 && y - r < vh + 20;
    host.style.visibility = seen ? 'visible' : 'hidden';
    if (seen) {
      paint(r);
      host.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) scale(${(r / R) * (1 + squash)}, ${(r / R) * (1 - squash)})`;
    }

    // Cards open from the landing spot.
    const box = pin.firstElementChild!.getBoundingClientRect(), far = Math.hypot(box.width, box.height);
    cards.forEach((el, k) => {
      if (!k) return;
      const q = clamp((s - top - (k - 0.08) * step) / (0.34 * step));
      el.style.visibility = q > 0 ? 'visible' : 'hidden';
      if (q > 0 && q < 1) { const o = spots[k].getBoundingClientRect(); el.style.clipPath = `circle(${q * q * far}px at ${o.left + o.width / 2 - box.left}px ${o.top + o.height / 2 - box.top}px)`; }
      else el.style.clipPath = 'none';
    });
  };

  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  addEventListener('resize', measure);
  host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move);
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  gsap.ticker.add(frame);
  return () => {
    gsap.ticker.remove(frame); ro.disconnect(); removeEventListener('resize', measure);
    host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move);
    host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
    cards.forEach((el) => { el.style.clipPath = ''; el.style.visibility = ''; });
  };
}
