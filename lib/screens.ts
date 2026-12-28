/** What the big screen plays: small wireframe demos of each kind of project. 960 x 540. */
import type { SceneId } from './content';

export type Channel = SceneId | 'boot';
export const SW = 960;
export const SH = 540;

/** Colour each demo throws onto the stage: [paper, accent, deep]. */
export const tone: Record<Channel, [string, string, string]> = {
  boot: ['#ffe3d3', '#e0633a', '#40182a'],
  shop: ['#ffc7a3', '#d9441f', '#4a1420'],
  hospital: ['#a6eadc', '#0b8a7a', '#083b40'],
  school: ['#ffe08a', '#c27400', '#46290a'],
  houses: ['#bfd2ff', '#3a5be0', '#141f55'],
  car: ['#ffab99', '#c9281f', '#450f1c'],
  ledger: ['#d6ec9f', '#5c8a12', '#22360c'],
  lamp: ['#ffcf83', '#d86a00', '#4a1f08'],
  boat: ['#94c8ff', '#1266c4', '#07264f'],
  speaker: ['#f6b3e6', '#b62a96', '#43103f'],
};

type C = CanvasRenderingContext2D;
const box = (c: C, x: number, y: number, w: number, h: number, f: string, r = 8, a = 1) => {
  if (w <= 0 || h <= 0) return;
  c.globalAlpha = a; c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); c.globalAlpha = 1;
};
const text = (c: C, s: string, x: number, y: number, size: number, f: string, font: string, align: CanvasTextAlign = 'left') => {
  c.fillStyle = f; c.font = `600 ${size}px ${font}`; c.textAlign = align; c.fillText(s, x, y);
};
/** 0..1 ramp between a and b seconds of a loop, eased. */
const ramp = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return 1 - Math.pow(1 - k, 3); };

const play: Record<Channel, (c: C, t: number, a: string, d: string, font: string) => void> = {
  // Code on the left turns into a page on the right.
  boot(c, t, a, d) {
    const u = t % 9;
    box(c, 40, 40, 400, 460, d, 14);
    for (let i = 0; i < 13; i++) {
      const w = [150, 230, 190, 260, 120, 210, 240, 90, 200, 170, 250, 140, 80][i], x = 70 + [0, 1, 2, 2, 1, 1, 2, 2, 1, 2, 2, 1, 0][i] * 26;
      box(c, x, 72 + i * 32, w * ramp(u, i * 0.28, i * 0.28 + 0.4), 13, i % 4 === 1 ? a : '#fff', 7, i % 4 === 1 ? 1 : 0.8);
    }
    const k = (i: number) => ramp(u, 0.8 + i * 0.5, 1.5 + i * 0.5);
    box(c, 480, 40, 440 * k(0), 44, d, 10); box(c, 480, 104, 440, 180 * k(1), a, 12);
    box(c, 510, 160, 220 * k(2), 26, '#fff', 13); box(c, 510, 204, 130 * k(3), 22, '#fff', 11, 0.7);
    for (let i = 0; i < 3; i++) box(c, 480 + i * 150, 304, 140, 130 * k(4 + i), d, 12, 0.35);
    box(c, 480, 454, 440 * k(7), 46, d, 10, 0.8);
  },
  // Products, one goes to the cart, then the parcel moves along its route.
  shop(c, t, a, d, font) {
    const u = t % 7;
    box(c, 40, 32, 200, 30, d); box(c, 820, 24, 100, 46, a, 23);
    text(c, u > 2 ? '1' : '0', 870, 56, 28, '#fff', font, 'center');
    for (let i = 0; i < 4; i++) {
      const x = 40 + i * 225;
      box(c, x, 96, 205, 230, '#fff', 12, 0.65); c.globalAlpha = 0.85; c.fillStyle = i === 1 ? a : d;
      c.beginPath();
      if (i % 2) c.arc(x + 102, 186, 54, 0, 7); else c.roundRect(x + 52, 134, 100, 104, 20);
      c.fill(); c.globalAlpha = 1;
      box(c, x + 22, 266, 120, 14, d, 7); box(c, x + 22, 292, 70, 14, a, 7);
    }
    const f = ramp(u, 1, 2);
    if (f > 0 && f < 1) { c.fillStyle = a; c.beginPath(); c.arc(367 + 503 * f, 186 - 140 * f - Math.sin(f * 3.14) * 40, 54 - 40 * f, 0, 7); c.fill(); }
    const p = ramp(u, 2.6, 6);
    box(c, 40, 352, 880, 156, d, 14); box(c, 110, 424, 740, 8, '#fff', 4, 0.3); box(c, 110, 424, 740 * p, 8, a, 4);
    for (let i = 0; i < 4; i++) { c.fillStyle = p > i / 3 - 0.02 ? a : '#8d6f72'; c.beginPath(); c.arc(110 + (i * 740) / 3, 428, 17, 0, 7); c.fill(); }
    box(c, 110 + 740 * p - 28, 376, 56, 38, '#fff', 6);
  },
  // Language switch re-flows the copy; treated water runs below.
  hospital(c, t, a, d) {
    const n = Math.floor(t / 1.8) % 3, k = ramp(t % 1.8, 0, 0.6);
    box(c, 40, 32, 180, 30, d);
    for (let i = 0; i < 3; i++) box(c, 680 + i * 84, 24, 74, 44, i === n ? a : '#fff', 22, i === n ? 1 : 0.6);
    const lines = [[430, 360, 390, 240], [350, 440, 280, 330], [400, 290, 430, 180]][n];
    lines.forEach((w, i) => box(c, 40, 110 + i * 50, w * k, i ? 20 : 34, d, 12, i ? 0.55 : 1));
    box(c, 40, 316, 170, 46, a, 23);
    box(c, 560, 104, 360, 250, '#fff', 14, 0.7); box(c, 715, 159, 50, 140, a, 6); box(c, 670, 204, 140, 50, a, 6);
    for (let w = 0; w < 3; w++) {
      c.fillStyle = w === 2 ? d : a; c.globalAlpha = 0.4 + w * 0.25; c.beginPath(); c.moveTo(0, SH);
      for (let x = 0; x <= SW; x += 24) c.lineTo(x, 420 + w * 32 + Math.sin(x / 90 + t * (1.4 - w * 0.3) + w * 2) * 15);
      c.lineTo(SW, SH); c.fill();
    }
    c.globalAlpha = 1;
  },
  // Three portals over the same data.
  school(c, t, a, d, font) {
    ['Admin', 'Staff', 'Student'].forEach((s, i) => {
      const x = 40 + i * 300, on = Math.floor(t / 1.6) % 3 === i;
      box(c, x, 40, 280, 460, '#fff', 14, on ? 0.95 : 0.5); box(c, x, 40, 280, 74, on ? a : d, 14);
      text(c, s, x + 24, 90, 34, '#fff', font);
      for (let r = 0; r < [6, 4, 3][i]; r++) {
        const h = [46, 72, 98][i], y = 136 + r * (h + 14);
        box(c, x + 20, y, 240 * (on ? ramp(t % 1.6, r * 0.08, r * 0.08 + 0.4) : 1), h, d, 8, 0.16);
        box(c, x + 34, y + h / 2 - 9, 18, 18, a, 9); box(c, x + 66, y + h / 2 - 7, 110 + ((r * 37) % 60), 14, d, 7, 0.7);
      }
    });
  },
  // A landing page scrolling past a skyline.
  houses(c, t, a, d) {
    const y = -((1 - Math.cos((t % 10) / 10 * Math.PI * 2)) / 2) * 420;
    c.save(); c.translate(0, y);
    for (let i = 0; i < 16; i++) {
      const h = 130 + ((i * 83) % 190), x = i * 62 - 10;
      box(c, x, 400 - h, 54, h, i % 3 ? d : a, 3, i % 3 ? 0.85 : 1);
      for (let k = 0; k < h / 34 - 1; k++) { box(c, x + 10, 412 - h + k * 34, 12, 16, '#fff', 2, 0.7); box(c, x + 32, 412 - h + k * 34, 12, 16, '#fff', 2, 0.7); }
    }
    box(c, 0, 400, SW, 620, '#fff', 0);
    box(c, 40, 34, 420, 40, d, 12);
    for (let i = 0; i < 3; i++) { box(c, 40 + i * 300, 440, 280, 190, i === 1 ? a : d, 12, i === 1 ? 1 : 0.2); box(c, 40 + i * 300, 648, 190, 16, d, 8, 0.7); }
    box(c, 40, 720, 880, 210, a, 14); box(c, 90, 770, 360, 34, '#fff', 14); box(c, 90, 840, 180, 48, d, 24);
    c.restore();
  },
  // Admin panel on the left edits the car on the right.
  car(c, t, a, d) {
    const n = Math.floor(t / 1.7) % 4, cols = [a, d, '#f4efe9', '#2f6f86'], k = ramp(t % 1.7, 0, 0.5);
    box(c, 0, 0, 270, SH, d, 0);
    box(c, 34, 40, 140, 24, '#fff', 12);
    for (let i = 0; i < 4; i++) { box(c, 24, 100 + i * 78, 222, 62, '#fff', 10, i === n ? 0.95 : 0.14); box(c, 42, 117 + i * 78, 28, 28, cols[i], 14); box(c, 88, 124 + i * 78, 110, 14, i === n ? d : '#fff', 7, 0.8); }
    c.save(); c.translate(600 + (1 - k) * 60, 330); c.scale(1.25, 1.25);
    c.fillStyle = cols[n];
    c.beginPath(); c.moveTo(-215, 40); c.quadraticCurveTo(-218, -14, -140, -28); c.quadraticCurveTo(-80, -100, 10, -100); c.quadraticCurveTo(84, -98, 122, -34); c.quadraticCurveTo(212, -24, 215, 40); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath(); c.moveTo(-106, -30); c.quadraticCurveTo(-62, -82, -6, -83); c.lineTo(-6, -30); c.fill();
    c.beginPath(); c.moveTo(8, -83); c.quadraticCurveTo(62, -82, 94, -30); c.lineTo(8, -30); c.fill();
    for (const x of [-126, 128]) { c.fillStyle = '#1c1014'; c.beginPath(); c.arc(x, 42, 42, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 42, 17, 0, 7); c.fill(); }
    c.restore();
    box(c, 310, 438, 610, 6, d, 3, 0.5);
  },
  // Rows fill in, the total grows with them.
  ledger(c, t, a, d) {
    const u = t % 6;
    box(c, 40, 34, 880, 52, d, 10);
    for (let i = 0; i < 4; i++) box(c, 66 + i * 225, 53, 100, 14, '#fff', 7, 0.85);
    for (let r = 0; r < 7; r++) {
      const k = ramp(u, r * 0.45, r * 0.45 + 0.5), y = 100 + r * 46;
      box(c, 40, y, 880, 38, '#fff', 8, 0.55 * k);
      for (let i = 0; i < 4; i++) box(c, 66 + i * 225, y + 12, (i === 3 ? 60 + ((r * 41) % 90) : 90 + ((r * 53 + i * 31) % 80)) * k, 14, i === 3 ? a : d, 7, i === 3 ? 1 : 0.6);
    }
    box(c, 40, 440, 880, 66, d, 12); box(c, 64, 462, 832, 22, '#fff', 11, 0.2); box(c, 64, 462, 832 * ramp(u, 0.2, 4), 22, a, 11);
  },
  // Give, then the 80G receipt prints.
  lamp(c, t, a, d, font) {
    const u = t % 6, press = u > 1.2 && u < 1.5;
    box(c, 40, 40, 430, 460, '#fff', 16, 0.7);
    for (let i = 0; i < 3; i++) box(c, 72 + i * 124, 80, 112, 70, i === 1 ? a : d, 12, i === 1 ? 1 : 0.25);
    box(c, 72, 184, 366, 50, d, 10, 0.15); box(c, 72, 252, 366, 50, d, 10, 0.15);
    const g = press ? 6 : 0;
    box(c, 72 + g, 372 + g, 366 - g * 2, 86 - g * 2, a, 40); text(c, 'Donate', 255, 428, 38, '#fff', font, 'center');
    const h = 430 * ramp(u, 1.6, 3.4);
    box(c, 520, 40, 400, 16, d, 8);
    c.save(); c.beginPath(); c.rect(540, 50, 360, h); c.clip(); c.translate(0, h - 430);
    box(c, 545, 40, 350, 440, '#fffaf0', 6);
    text(c, '80G', 580, 130, 64, a, font); text(c, 'Receipt', 580, 172, 32, d, font);
    for (let i = 0; i < 5; i++) { box(c, 580, 210 + i * 38, 130 + ((i * 47) % 60), 13, d, 6, 0.5); box(c, 800, 210 + i * 38, 60, 13, d, 6, 0.8); }
    box(c, 580, 418, 280, 26, a, 13);
    c.restore();
  },
  // The old layout slides into the new one.
  boat(c, t, a, d) {
    const u = t % 6, k = ramp(u, 1.2, 2.4) - ramp(u, 5, 5.9);
    const from = [[40, 40, 880, 90], [40, 146, 200, 250], [256, 146, 440, 120], [712, 146, 208, 120], [256, 282, 664, 114]];
    const to = [[40, 40, 880, 50], [40, 106, 540, 290], [596, 106, 324, 138], [596, 258, 154, 138], [766, 258, 154, 138]];
    from.forEach((f, i) => { const [x, y, w, h] = f.map((v, n) => v + (to[i][n] - v) * k); box(c, x, y, w, h, i === 1 ? a : i === 0 ? d : '#fff', 4 + 10 * k, i > 1 ? 0.75 : 1); });
    for (let w = 0; w < 2; w++) {
      c.fillStyle = w ? d : a; c.globalAlpha = w ? 1 : 0.6; c.beginPath(); c.moveTo(0, SH);
      for (let x = 0; x <= SW; x += 20) c.lineTo(x, 450 + w * 30 + Math.sin(x / 80 + t * (1.5 - w * 0.6)) * 13);
      c.lineTo(SW, SH); c.fill();
      if (!w) { c.globalAlpha = 1; c.save(); c.translate(((t * 60) % 1160) - 100, 446 + Math.sin(t * 1.6) * 5); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(80, 0); c.lineTo(54, 34); c.lineTo(-50, 34); c.fill(); c.fillRect(-30, -34, 46, 34); c.restore(); }
    }
    c.globalAlpha = 1;
  },
  // Three windows, each taking its turn in front.
  speaker(c, t, a, d) {
    const n = Math.floor(t / 1.9) % 3;
    for (const i of [(n + 1) % 3, (n + 2) % 3, n]) {
      const top = i === n, k = top ? ramp(t % 1.9, 0, 0.5) : 0, x = 60 + i * 150, y = 50 + i * 46 - k * 12;
      box(c, x, y, 540, 370, top ? '#fff' : '#fbe3f5', 14); box(c, x, y, 540, 44, top ? a : d, 14);
      for (let q = 0; q < 3; q++) box(c, x + 18 + q * 24, y + 15, 14, 14, '#fff', 7, 0.8);
      if (i === 0) { box(c, x + 34, y + 80, 300, 40, d, 10); box(c, x + 34, y + 140, 210, 18, d, 9, 0.5); box(c, x + 34, y + 190, 470, 146, a, 12, 0.85); }
      if (i === 1) for (let b = 0; b < 7; b++) { const h = (60 + b * 30) * (top ? ramp(t % 1.9, b * 0.06, 0.6 + b * 0.06) : 1); box(c, x + 40 + b * 68, y + 336 - h, 46, h, b === 6 ? a : d, 8); }
      if (i === 2) { c.fillStyle = a; c.beginPath(); c.arc(x + 270, y + 170, 74, 0, 7); c.fill(); box(c, x + 130, y + 272, 280, 26, d, 13); box(c, x + 195, y + 314, 150, 34, a, 17); }
    }
  },
};

export function drawChannel(c: C, id: Channel, t: number, font: string) {
  const [paper, a, d] = tone[id];
  c.globalAlpha = 1; c.fillStyle = paper; c.fillRect(0, 0, SW, SH);
  play[id](c, t, a, d, font);
}
