import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { drawChannel, SH, SW, tone, type Channel } from '@/lib/screens';

export type Shot = 'hero' | 'about' | 'work' | 'far';
type V = [number, number, number, number, number, number]; // camera xyz, target xyz

const WIDE: Record<Shot, V> = {
  hero: [0, 1.5, 10.6, 0, 1.25, 0],
  about: [-5.4, 1.1, 8.6, -2.9, 1.9, 0],
  work: [-1.5, 1.9, 8.8, -2.15, 1.95, 0],
  far: [3, 5, 19, 0, 3.4, 0],
};
/** Shots fitted to the window. Stacked layouts put the screen in the upper half, above the text. */
function shots(): Record<Shot, V> {
  const aspect = innerWidth / innerHeight;
  if (innerWidth < 900 || aspect < 1.1) {
    const d = Math.max(9.5, 2.75 / (0.344 * aspect)), y = 2.35 - 0.145 * d;
    return { hero: [0, 1.6, d, 0, y, 0], about: [-d * 0.22, 1.4, d, 0, y, 0], work: [0, 1.8, d, 0, y, 0], far: [3, 5, 24, 0, 2, 0] };
  }
  const k = Math.max(1, 1.6 / aspect), fit = ([x, y, z, a, b, c]: V): V => [x, y, z * k, a, b, c];
  return { hero: fit(WIDE.hero), about: fit(WIDE.about), work: fit(WIDE.work), far: WIDE.far };
}

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), k = Math.floor(y), f = x - i, g = y - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, k) * (1 - u) + hash(i + 1, k) * u) * (1 - v) + (hash(i, k + 1) * (1 - u) + hash(i + 1, k + 1) * u) * v;
};
/** Flat stage in the middle, broken ground around it, a rim at the back. */
const height = (x: number, z: number) => {
  const r = Math.hypot(x, z), out = Math.min(1, Math.max(0, (r - 4) / 12));
  const n = noise(x * 0.35 + 9, z * 0.35) * 0.9 + noise(x * 1.1, z * 1.1 + 4) * 0.32 + noise(x * 3, z * 3) * 0.1;
  const rim = z < -6 ? Math.min(1, (-z - 6) / 9) * (2.4 + noise(x * 0.22, 3) * 4.4) : 0;
  return n * (0.35 + out * 1.1) - 0.5 + rim;
};

function halo() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(0.3, 'rgba(255,255,255,.26)'); r.addColorStop(0.65, 'rgba(255,255,255,.06)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createStage(canvas: HTMLCanvasElement, root: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  const NIGHT = new THREE.Color('#0d0a14');
  scene.background = NIGHT;
  scene.fog = new THREE.FogExp2(NIGHT, 0.036);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 90);

  // Ground and rocks.
  const geo = new THREE.PlaneGeometry(64, 48, 200, 150).rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const stone = new THREE.MeshStandardMaterial({ color: '#8b7f86', roughness: 0.52, metalness: 0.05 });
  scene.add(new THREE.Mesh(geo, stone));
  const rockGeo = new THREE.IcosahedronGeometry(1, 1);
  const rp = rockGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), k = 0.72 + noise(x * 2 + 5, y * 2 + z * 3) * 0.55;
    rp.setXYZ(i, x * k, y * k * 0.75, z * k);
  }
  rockGeo.computeVertexNormals();
  const N = 420, rocks = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: '#7d7078', roughness: 0.7, flatShading: true }), N);
  const m = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const a = hash(i, 1) * Math.PI * 2, r = 3.4 + Math.pow(hash(i, 2), 0.7) * 19, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.8;
    let s = 0.07 + Math.pow(hash(i, 3), 5) * 1.15;
    if (z > 1.5) s = Math.min(s, z > 5 ? 0.2 : 0.42); // keep the view of the screen clear
    m.position.set(x, height(x, z) + s * 0.25, z);
    m.rotation.set(hash(i, 4) * 6, hash(i, 5) * 6, hash(i, 6) * 6);
    m.scale.setScalar(s); m.updateMatrix(); rocks.setMatrixAt(i, m.matrix);
  }
  scene.add(rocks);

  // The screen: a live canvas texture, a thin case, and area lights that match its colour.
  const cv = document.createElement('canvas'), buf = document.createElement('canvas');
  cv.width = buf.width = SW; cv.height = buf.height = SH;
  const out = cv.getContext('2d')!, pic = buf.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const W = 4.8, H = 2.7, screen = new THREE.Group();
  screen.position.set(0, 2.35, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }));
  face.position.z = 0.061;
  screen.add(new THREE.Mesh(new THREE.BoxGeometry(W + 0.09, H + 0.09, 0.12), new THREE.MeshStandardMaterial({ color: '#15111b', roughness: 0.4 })), face);
  const front = new THREE.RectAreaLight('#fff', 6.5, W, H), rear = new THREE.RectAreaLight('#fff', 5, W, H);
  front.position.z = 0.1; front.rotation.y = Math.PI; rear.position.z = -0.1;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.4, fog: false }));
  glow.scale.set(13, 9, 1); glow.position.z = -0.4;
  screen.add(front, rear, glow);
  scene.add(screen, new THREE.HemisphereLight('#6b6a94', '#1a1016', 0.32));

  // Dust in the beam.
  const D = 520, dp = new Float32Array(D * 3);
  for (let i = 0; i < D; i++) { dp[i * 3] = (hash(i, 7) - 0.5) * 20; dp[i * 3 + 1] = hash(i, 8) * 8; dp[i * 3 + 2] = (hash(i, 9) - 0.4) * 14; }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dm = new THREE.PointsMaterial({ size: 0.035, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(dg, dm));

  const font = getComputedStyle(document.body).fontFamily;
  let channel: Channel = 'boot', since = performance.now(), last = 0, raf = 0, prev = 0;
  const light = new THREE.Color(tone.boot[0]), want = new THREE.Color(tone.boot[0]);
  const now: V = [...WIDE.hero], mouse = { x: 0, y: 0 };
  let first = true, drift = 0, driftTo = 0;

  const paint = (time: number) => {
    const t = Math.max(0, time - since) / 1000; // a frame can carry a timestamp from just before the switch
    drawChannel(pic, channel, still ? 3.9 : t, font);
    const g = still ? 0 : Math.max(0, 1 - t / 0.5); // picture tears briefly when the channel changes
    out.drawImage(buf, 0, 0);
    if (g > 0) {
      const n = 22, h = SH / n;
      for (let i = 0; i < n; i++) out.drawImage(buf, 0, i * h, SW, h, (hash(i, Math.floor(time / 45)) - 0.5) * 340 * g * g, i * h, SW, h + 1);
      out.fillStyle = `rgba(255,255,255,${g * 0.45})`; out.fillRect(0, 0, SW, SH);
    }
    tex.needsUpdate = true;
  };

  /** Camera position for the current scroll: hold a shot per section, blend on entering the next. */
  const aim = (): V => {
    const table = shots(), mid = innerHeight / 2;
    const els = root.querySelectorAll<HTMLElement>('[data-shot]');
    let res = table.hero, before = table.hero;
    els.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top > mid) return;
      const cur = table[el.dataset.shot as Shot], k = Math.min(1, (mid - top) / (innerHeight * 0.7)), e = k * k * (3 - 2 * k);
      res = cur.map((v, i) => before[i] + (v - before[i]) * e) as V;
      before = cur;
    });
    return res;
  };

  const cover = root.querySelector<HTMLElement>('.sig-contact');
  const frame = (time: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (time - prev) / 1000 || 0.016);
    prev = time;
    if (cover && cover.getBoundingClientRect().top < -innerHeight * 0.95) return;
    if (time - last > 33) { paint(time); last = time; }
    const ease = first || still ? 1 : 1 - Math.exp(-dt * 5);
    first = false;
    aim().forEach((v, i) => { now[i] += (v - now[i]) * ease; });
    drift += (driftTo - drift) * ease * 0.5;
    camera.position.set(now[0] + drift + mouse.x * 0.45, now[1] - mouse.y * 0.2, now[2]);
    camera.lookAt(now[3], now[4], now[5]);
    light.lerp(want, ease);
    front.color.copy(light); rear.color.copy(light); glow.material.color.copy(light); dm.color.copy(light);
    if (!still) {
      const s = time / 1000;
      screen.position.y = 2.35 + Math.sin(s * 0.6) * 0.06;
      screen.rotation.set(Math.sin(s * 0.45) * 0.02, Math.sin(s * 0.35) * 0.05, Math.sin(s * 0.4) * 0.012);
      for (let i = 0; i < D; i++) { dp[i * 3 + 1] += dt * (0.05 + (i % 7) * 0.012); dp[i * 3] += Math.sin(s * 0.4 + i) * dt * 0.05; if (dp[i * 3 + 1] > 8) dp[i * 3 + 1] = 0; }
      dg.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };

  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  const move = (e: PointerEvent) => { if (!still && e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; } };
  resize();
  addEventListener('resize', resize); addEventListener('pointermove', move);
  raf = requestAnimationFrame(frame);

  return {
    tune(id: Channel, i = 0) {
      if (id === channel) return;
      channel = id; since = performance.now();
      want.set(tone[id][0]);
      driftTo = innerWidth > 899 && id !== 'boot' ? (i % 2 ? 0.7 : -0.5) : 0;
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize); removeEventListener('pointermove', move);
      scene.traverse((o) => {
        const x = o as THREE.Mesh;
        x.geometry?.dispose();
        const mat = x.material as THREE.Material | undefined;
        mat?.dispose?.();
      });
      tex.dispose(); glow.material.map?.dispose(); renderer.dispose();
    },
  };
}
