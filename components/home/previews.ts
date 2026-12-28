/** Small live sketches shown on the home cards. */
export type Sketch = (c: CanvasRenderingContext2D, w: number, h: number, t: number, mx: number, my: number) => void;

const dust = Array.from({ length: 90 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, s: 0.4 + ((i * 7) % 10) / 8, v: 0.01 + ((i * 3) % 7) / 260 }));

export const signal: Sketch = (c, w, h, t, mx, my) => {
  c.fillStyle = '#0c0a12';
  c.fillRect(0, 0, w, h);
  const x = w * (0.5 + (mx - 0.5) * 0.1), y = h * (0.4 + (my - 0.5) * 0.08), s = Math.min(w, 520);
  const g = c.createRadialGradient(x, y, 0, x, y, h * 0.62);
  g.addColorStop(0, 'rgba(255,176,150,.6)'); g.addColorStop(0.35, 'rgba(150,72,84,.3)'); g.addColorStop(1, 'rgba(12,10,18,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save();
  c.translate(x, y); c.rotate(0.14 + Math.sin(t * 0.5) * 0.07);
  c.shadowColor = '#ffc2ab'; c.shadowBlur = 50; c.fillStyle = '#fff1ea';
  c.fillRect(-s * 0.31, -s * 0.09, s * 0.62, s * 0.18);
  c.restore();
  c.fillStyle = '#08070c';
  c.beginPath(); c.moveTo(0, h);
  for (let i = 0; i <= 24; i++) c.lineTo((w * i) / 24, h * (0.79 - Math.abs(i / 24 - 0.5) * 0.2) + Math.sin(i * 2.3) * 9 + Math.sin(i * 5.1) * 5);
  c.lineTo(w, h); c.fill();
  for (const d of dust) {
    const yy = (((d.y - t * d.v) % 1) + 1) % 1;
    c.fillStyle = `rgba(255,196,150,${0.25 + 0.5 * Math.abs(Math.sin(t + d.x * 20))})`;
    c.beginPath(); c.arc((d.x + Math.sin(t * 0.3 + d.y * 9) * 0.02) * w, yy * h, d.s, 0, 7); c.fill();
  }
};

export const liquid: Sketch = (c, w, h, t, mx, my) => {
  c.fillStyle = '#cfd8e6';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const k = i / 9, x = w * (0.5 + Math.sin(t * 0.33 + i * 1.7) * 0.36 * (1 - k * 0.5) + (mx - 0.5) * k * 0.7);
    const y = h * (0.46 + Math.cos(t * 0.27 + i * 2.1) * 0.3 * (1 - k * 0.5) + (my - 0.5) * k * 0.7), r = Math.min(w, h) * (0.3 - k * 0.14);
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const col = i % 3 ? '22,30,74' : '64,88,214';
    g.addColorStop(0, `rgba(${col},.82)`); g.addColorStop(0.55, `rgba(${col},.4)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
};

export const spark: Sketch = (c, w, h, t, mx, my) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#ff5a3c'); g.addColorStop(0.55, '#e0218a'); g.addColorStop(1, '#5a1fb8');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const R = Math.min(w * 0.42, h * 0.27), x = w / 2, y = h * 0.43, ry = t * 0.35 + (mx - 0.5) * 1.6, rx = 0.45 + (my - 0.5);
  c.strokeStyle = 'rgba(255,240,225,.75)'; c.lineWidth = 1.1;
  const pt = (a: number, b: number) => {
    const X = Math.cos(b) * Math.cos(a + ry), Z = Math.cos(b) * Math.sin(a + ry), Y = Math.sin(b);
    return [x + X * R, y + (Y * Math.cos(rx) - Z * Math.sin(rx)) * R] as const;
  };
  for (let i = 0; i < 9; i++) { c.beginPath(); for (let k = 0; k <= 48; k++) c.lineTo(...pt((i / 9) * Math.PI, (k / 48) * Math.PI * 2)); c.stroke(); }
  for (let i = 1; i < 7; i++) { c.beginPath(); for (let k = 0; k <= 48; k++) c.lineTo(...pt((k / 48) * Math.PI * 2, (i / 7 - 0.5) * Math.PI)); c.stroke(); }
};
