/**
 * Sikku kolam: one unbroken line looping around a grid of dots.
 * The line is a 45 degree billiard path; when cols and rows share no factor it visits everything and closes.
 */
export function kolam(cols: number, rows: number, u: number) {
  const W = cols * 2, H = rows * 2;
  const fold = (v: number, m: number) => { const k = ((v % (2 * m)) + 2 * m) % (2 * m); return k > m ? 2 * m - k : k; };
  const steps = 2 * cols * rows * 2;
  const pt = (t: number) => [fold(1 + t, W) * u, fold(t, H) * u] as const;
  let d = '';
  for (let t = 0; t <= steps; t++) {
    const [x, y] = pt(t), [nx, ny] = pt(t + 1), mx = (x + nx) / 2, my = (y + ny) / 2;
    d += t ? `Q${x} ${y} ${mx} ${my}` : `M${mx} ${my}`;
  }
  const dots: [number, number][] = [];
  for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) dots.push([(i * 2 + 1) * u, (k * 2 + 1) * u]);
  return { d, dots, w: W * u, h: H * u };
}
