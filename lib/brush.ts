/** A small ink brush for canvas: bristle strokes and layered washes. Seeded, so drawings are stable. */

export type P = [number, number];
export const INK = '24,36,34';
export const RED = '168,32,44';

export class Brush {
  private s: number;
  constructor(public c: CanvasRenderingContext2D, seed = 1) {
    this.s = seed * 7919 + 13;
    c.lineCap = 'round';
    c.lineJoin = 'round';
  }

  r() {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  j(n: number) { return (this.r() - 0.5) * 2 * n; }

  /** Catmull-Rom through the points. */
  private smooth(pts: P[]): P[] {
    if (pts.length < 3) {
      const [a, b] = pts;
      const n = Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1]) / 9 | 0);
      return Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
    }
    const out: P[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
      const n = Math.max(3, Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 8 | 0);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (d: 0 | 1) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /** One brush stroke. dry (0..1) makes the bristles break up. */
  line(pts: P[], width = 5, alpha = 0.8, dry = 0.2, color = INK) {
    const c = this.c, path = this.smooth(pts), n = path.length;
    const bristles = Math.max(2, Math.min(26, Math.round(width * 1.3)));
    for (let b = 0; b < bristles; b++) {
      const off = bristles === 1 ? 0 : b / (bristles - 1) - 0.5;
      const phase = this.r() * 9, a = alpha * (0.45 + this.r() * 0.55);
      c.strokeStyle = `rgba(${color},${a})`;
      c.lineWidth = Math.max(0.7, (width / bristles) * (1.2 + this.r()));
      c.beginPath();
      let down = false;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const press = 0.35 + 0.65 * Math.min(1, t * 7 + 0.3, (1 - t) * 4 + 0.1);
        const p = path[i], q = path[Math.min(n - 1, i + 1)], o = path[Math.max(0, i - 1)];
        const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
        const w = off * width * press + Math.sin(i * 0.35 + phase) * 0.35;
        const x = p[0] - (dy / l) * w, y = p[1] + (dx / l) * w;
        const gap = Math.sin(i * 0.55 + phase * 3) * 0.5 + 0.5 < dry * (0.25 + t) * (0.5 + Math.abs(off));
        if (gap) { down = false; continue; }
        if (down) c.lineTo(x, y); else { c.moveTo(x, y); down = true; }
      }
      c.stroke();
    }
  }

  private rough(pts: P[], amount: number, rounds: number): P[] {
    let p = pts;
    for (let k = 0; k < rounds; k++) {
      const next: P[] = [];
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * amount;
        next.push(a, [(a[0] + b[0]) / 2 + this.j(l), (a[1] + b[1]) / 2 + this.j(l)]);
      });
      p = next;
    }
    return p;
  }

  /** Transparent layers with slightly different edges, the way diluted ink dries. */
  wash(pts: P[], alpha = 0.3, spread = 0.06, color = INK) {
    const c = this.c, layers = alpha < 0.35 ? 3 : 6, base = this.rough(pts, spread, 2);
    c.fillStyle = `rgba(${color},${1 - Math.pow(1 - alpha, 1 / layers)})`;
    for (let i = 0; i < layers; i++) {
      const p = this.rough(base, spread * 1.4, 2);
      c.beginPath();
      p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    }
  }

  box(x: number, y: number, w: number, h: number, alpha = 0.3) {
    this.wash([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], alpha, 0.025);
  }
  /** Outline with four separate strokes that overshoot a little. */
  frame(x: number, y: number, w: number, h: number, t = 4, a = 0.85) {
    this.line([[x - 3, y], [x + w + 3, y + this.j(2)]], t, a);
    this.line([[x + w, y - 2], [x + w + this.j(2), y + h]], t, a);
    this.line([[x, y - 2], [x + this.j(2), y + h]], t, a);
    this.line([[x - 2, y + h], [x + w + 2, y + h]], t, a);
  }
  ring(x: number, y: number, r: number, t = 4, a = 0.85, from = 0, to = Math.PI * 2.05) {
    const n = 14;
    this.line(Array.from({ length: n + 1 }, (_, i) => {
      const g = from + ((to - from) * i) / n;
      return [x + Math.cos(g) * r, y + Math.sin(g) * r] as P;
    }), t, a, 0.15);
  }
  blob(x: number, y: number, rx: number, ry: number, alpha = 0.3, color = INK) {
    this.wash(Array.from({ length: 12 }, (_, i) => {
      const g = (i / 12) * Math.PI * 2;
      return [x + Math.cos(g) * rx, y + Math.sin(g) * ry] as P;
    }), alpha, 0.1, color);
  }

  /** Hill that is dark on the ridge and dissolves downwards. */
  hill(ridge: P[], depth: number, alpha: number) {
    const c = this.c, top = Math.min(...ridge.map((p) => p[1]));
    const g = c.createLinearGradient(0, top, 0, top + depth);
    g.addColorStop(0, `rgba(${INK},${alpha})`);
    g.addColorStop(0.45, `rgba(${INK},${alpha * 0.38})`);
    g.addColorStop(1, `rgba(${INK},0)`);
    const s = this.smooth(ridge);
    c.fillStyle = g;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      s.forEach(([x, y], i) => {
        const yy = y + this.j(3) + k * 7;
        if (i) c.lineTo(x, yy); else c.moveTo(x, yy);
      });
      c.lineTo(s[s.length - 1][0], top + depth);
      c.lineTo(s[0][0], top + depth);
      c.closePath();
      c.fill();
    }
    this.line(ridge, 3, alpha * 0.7, 0.8);
  }

  /** Palmyra: a straight ringed trunk under a round crown of stiff fans. */
  palmyra(x: number, base: number, h: number, a = 0.85) {
    const k = h / 300, lean = this.j(16 * k), top: P = [x + lean, base - h];
    this.line([[x, base], [x + lean * 0.3, base - h * 0.5], top], 13 * k, a, 0.25);
    for (let i = 1; i < 13; i++) {
      const t = i / 13;
      this.line([[x + lean * t * t - 6 * k, base - h * t], [x + lean * t * t + 6 * k, base - h * t + 2]], 1.6 * k, a * 0.6);
    }
    for (let i = 0; i < 17; i++) {
      const g = -Math.PI / 2 + ((i - 8) / 8) * 2.35 + this.j(0.08);
      const len = (46 + this.r() * 14) * k;
      const hub: P = [top[0] + Math.cos(g) * len * 0.7, top[1] + Math.sin(g) * len * 0.7];
      this.line([top, hub], 2.6 * k, a);
      for (let f = -4; f <= 4; f++) {
        const q = g + f * 0.2, l = len * (0.95 - Math.abs(f) * 0.09);
        this.line([hub, [hub[0] + Math.cos(q) * l, hub[1] + Math.sin(q) * l + Math.abs(f) * k]], 3.4 * k, a * (0.45 + this.r() * 0.5), 0.35);
      }
    }
    for (let i = 0; i < 5; i++) this.blob(top[0] + (i - 2) * 9 * k, top[1] + 13 * k + this.j(3), 6 * k, 6 * k, a * 0.8);
  }

  /** Temple tower: shrinking tiers with niches, barrel roof and finials. */
  gopuram(x: number, base: number, w: number, h: number, a = 0.7) {
    const tiers = 7, bh = h * 0.17;
    this.box(x - w / 2, base - bh, w, bh, a * 0.75);
    this.wash([[x - w * 0.1, base], [x - w * 0.1, base - bh * 0.8], [x + w * 0.1, base - bh * 0.8], [x + w * 0.1, base]], a, 0.03);
    let y = base - bh;
    const th = (h * 0.68) / tiers;
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers, tw = w * (0.92 - t * 0.5), nw = w * (0.92 - (i + 1) / tiers * 0.5);
      this.wash([[x - tw / 2, y], [x - nw / 2 - 2, y - th], [x + nw / 2 + 2, y - th], [x + tw / 2, y]], a * (0.4 + t * 0.2), 0.03);
      this.line([[x - tw / 2 - 5, y], [x + tw / 2 + 5, y]], w * 0.018, a * 1.1, 0.1);
      const n = 9 - i;
      for (let k = 0; k < n; k++) {
        const nx = x - tw / 2 + (tw / n) * (k + 0.5);
        this.line([[nx, y - th * 0.18], [nx + this.j(1), y - th * 0.78]], (tw / n) * 0.36, a, 0.1);
        this.line([[nx - tw / n * 0.3, y - th * 0.8], [nx, y - th * 0.98], [nx + tw / n * 0.3, y - th * 0.8]], w * 0.009, a);
      }
      y -= th;
    }
    const rw = w * 0.44, rh = h * 0.1;
    this.wash([[x - rw / 2, y], [x - rw * 0.52, y - rh * 0.6], [x - rw * 0.36, y - rh], [x + rw * 0.36, y - rh], [x + rw * 0.52, y - rh * 0.6], [x + rw / 2, y]], a, 0.04);
    for (let i = 0; i < 5; i++) {
      const fx = x + (i - 2) * rw * 0.17;
      this.line([[fx, y - rh], [fx, y - rh - h * 0.045]], w * 0.014, a);
    }
  }
}
