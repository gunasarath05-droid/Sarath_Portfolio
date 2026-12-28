/**
 * Wet type. A small WebGL2 fluid solver whose dye keeps settling back into the shapes on the page:
 * [data-ink] words, [data-drop] circles and the [data-pool] at the end.
 */
import { gsap } from '@/lib/gsap';

const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 px; uniform float asp, dt;`;

const FS = {
  // Move velocity along itself, follow the page scroll, add a faint current and the slosh of scrolling.
  flow: `${HEAD} uniform sampler2D v; uniform float shift, time;
  void main(){
    vec2 a = vec2(asp,1.), c = uv - dt*texture(v,uv).xy/a - vec2(0.,shift);
    vec2 u = texture(v,c).xy * exp(-dt*1.7), q = uv*a;
    u += dt*.014*vec2(sin(q.y*9.+time*.7)+sin(q.y*17.-time*.5), cos(q.x*8.-time*.6)+cos(q.x*15.+time*.4));
    u += clamp(shift,-.03,.03)*.45*vec2(sin(q.y*11.+q.x*7.+time), cos(q.x*13.+time*1.3));
    o = vec4(u,0.,1.);
  }`,
  splat: `${HEAD} uniform sampler2D t; uniform vec2 at; uniform vec3 add; uniform float r;
  void main(){ vec2 d=(uv-at)*vec2(asp,1.); o = texture(t,uv)+vec4(add*exp(-dot(d,d)/(r*r)),0.); }`,
  curl: `${HEAD} uniform sampler2D v;
  void main(){ o = vec4(texture(v,uv+vec2(px.x,0.)).y-texture(v,uv-vec2(px.x,0.)).y-texture(v,uv+vec2(0.,px.y)).x+texture(v,uv-vec2(0.,px.y)).x,0.,0.,1.); }`,
  swirl: `${HEAD} uniform sampler2D v, c;
  void main(){
    float l=abs(texture(c,uv-vec2(px.x,0.)).x), r=abs(texture(c,uv+vec2(px.x,0.)).x), b=abs(texture(c,uv-vec2(0.,px.y)).x), t=abs(texture(c,uv+vec2(0.,px.y)).x);
    vec2 f=vec2(t-b,l-r); f/=length(f)+1e-4;
    o = vec4(clamp(texture(v,uv).xy+f*texture(c,uv).x*dt*7.,-4.,4.),0.,1.);
  }`,
  div: `${HEAD} uniform sampler2D v;
  void main(){ o = vec4(.5*(texture(v,uv+vec2(px.x,0.)).x-texture(v,uv-vec2(px.x,0.)).x+texture(v,uv+vec2(0.,px.y)).y-texture(v,uv-vec2(0.,px.y)).y),0.,0.,1.); }`,
  press: `${HEAD} uniform sampler2D p, d;
  void main(){ o = vec4((texture(p,uv+vec2(px.x,0.)).x+texture(p,uv-vec2(px.x,0.)).x+texture(p,uv+vec2(0.,px.y)).x+texture(p,uv-vec2(0.,px.y)).x-texture(d,uv).x)*.25,0.,0.,1.); }`,
  grad: `${HEAD} uniform sampler2D p, v;
  void main(){ o = vec4(texture(v,uv).xy-.5*vec2(texture(p,uv+vec2(px.x,0.)).x-texture(p,uv-vec2(px.x,0.)).x,texture(p,uv+vec2(0.,px.y)).x-texture(p,uv-vec2(0.,px.y)).x),0.,1.); }`,
  // Carry the ink, then let it gather back into the mask. Moving water delays the gathering.
  ink: `${HEAD} uniform sampler2D t, v, m; uniform float shift;
  void main(){
    vec3 k=texture(m,vec2(uv.x,1.-uv.y)).rgb;
    vec2 u=texture(v,uv).xy*(1.-.7*k.b), c=uv-dt*u/vec2(asp,1.)-vec2(0.,shift);
    vec2 d=texture(t,c).xy*step(0.,c.y)*step(c.y,1.);
    float calm=exp(-length(u)*5.), want=max(k.r,k.g);
    float rate=want>d.x ? mix(4.2*calm+.9,11.,max(k.g,k.b)) : 2.*calm+.35;
    d.x+=(want-d.x)*(1.-exp(-dt*rate)); d.y*=exp(-dt*.42);
    o=vec4(d,0.,1.);
  }`,
  // Ink absorbs light, so thin ink reads blue and thick ink reads navy.
  show: `${HEAD} uniform sampler2D t; uniform vec3 paper;
  float n(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
  void main(){
    vec2 d=max(texture(t,uv).xy,0.);
    vec3 c=paper*exp(-d.x*vec3(2.75,2.3,1.02)-d.y*vec3(2.3,1.45,.12));
    o=vec4(c+(n(gl_FragCoord.xy)-.5)/200.,1.);
  }`,
};
type Name = keyof typeof FS;
type Tex = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
type Pair = { a: Tex; b: Tex };

export function createFluid(canvas: HTMLCanvasElement, root: HTMLElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })!;
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('No float targets');

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VS);
  const prog = Object.fromEntries(Object.entries(FS).map(([k, src]) => {
    const p = gl.createProgram()!;
    gl.attachShader(p, vs); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    const loc: Record<string, WebGLUniformLocation | null> = {};
    return [k, { p, u: (n: string) => (loc[n] !== undefined ? loc[n] : (loc[n] = gl.getUniformLocation(p, n))) }];
  })) as Record<Name, { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }>;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const target = (w: number, h: number): Tex => {
    const t = texture(), f = gl.createFramebuffer()!;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Float target refused');
    return { t, f, w, h };
  };
  const pair = (w: number, h: number): Pair => ({ a: target(w, h), b: target(w, h) });
  const swap = (p: Pair) => { [p.a, p.b] = [p.b, p.a]; };
  const free = (...ts: Tex[]) => ts.forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });

  let W = 0, H = 0, asp = 1, scale = 1, dt = 0.016;
  let vel!: Pair, prs!: Pair, dye!: Pair, crl!: Tex, dvg!: Tex;
  const mask = document.createElement('canvas'), m2 = mask.getContext('2d')!, maskTex = texture();

  const run = (name: Name, out: Tex | null, tex: Record<string, WebGLTexture>, num: Record<string, number | number[]> = {}) => {
    const { p, u } = prog[name];
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
    const w = out?.w ?? canvas.width, h = out?.h ?? canvas.height;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u('px'), 1 / w, 1 / h); gl.uniform1f(u('asp'), asp); gl.uniform1f(u('dt'), dt);
    Object.entries(tex).forEach(([k, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(k), i); });
    for (const [k, v] of Object.entries(num)) {
      if (typeof v === 'number') gl.uniform1f(u(k), v); else if (v.length === 2) gl.uniform2fv(u(k), v); else gl.uniform3fv(u(k), v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // Ink is measured against the window's height, so narrow windows need smaller drops.
  const fit = () => Math.min(1, Math.max(0.4, asp / 1.3));
  const splat = (p: Pair, x: number, y: number, add: number[], r: number) => { run('splat', p.b, { t: p.a.t }, { at: [x, y], add, r }); swap(p); };

  const words = [...root.querySelectorAll<HTMLElement>('[data-ink] span')].map((el) => {
    const s = getComputedStyle(el);
    return { el, s, text: el.textContent ?? '' };
  });
  const drops = [...root.querySelectorAll<HTMLElement>('[data-drop]')];
  const pool = root.querySelector<HTMLElement>('[data-pool]');
  let dirty = true;

  /** Draw every visible shape where it sits on screen now. Red is type, green is solid ink that text sits on, blue marks smaller type that must dry fast. */
  const drawMask = (time: number) => {
    let alive = false;
    const seen = (r: DOMRect) => r.bottom > -40 && r.top < H + 40;
    const live = [...drops, ...(pool ? [pool] : [])].some((el) => seen(el.getBoundingClientRect()));
    if (!dirty && !live) return;
    m2.setTransform(1, 0, 0, 1, 0, 0);
    m2.fillStyle = '#000'; m2.fillRect(0, 0, mask.width, mask.height);
    m2.setTransform(scale, 0, 0, scale, 0, 0);
    m2.textBaseline = 'alphabetic';
    for (const w of words) {
      const r = w.el.getBoundingClientRect();
      if (!seen(r)) continue;
      m2.font = `${w.s.fontStyle} ${w.s.fontWeight} ${w.s.fontSize} ${w.s.fontFamily}`;
      if ('letterSpacing' in m2) m2.letterSpacing = w.s.letterSpacing === 'normal' ? '0px' : w.s.letterSpacing;
      m2.fillStyle = parseFloat(w.s.fontSize) < 110 ? '#f0f' : '#f00';
      const f = m2.measureText(w.text), a = f.fontBoundingBoxAscent, d = f.fontBoundingBoxDescent;
      m2.fillText(w.text, r.left, r.top + (r.height * a) / (a + d));
    }
    m2.fillStyle = '#0f0';
    drops.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (!seen(r)) return;
      alive = true;
      const R = r.width / 2;
      m2.beginPath();
      for (let k = 0; k <= 60; k++) {
        const g = (k / 60) * Math.PI * 2, q = R * (0.965 + 0.022 * Math.sin(g * 3 + time * 0.9 + i) + 0.013 * Math.sin(g * 5 - time * 1.3 + i * 2));
        m2.lineTo(r.left + R + Math.cos(g) * q, r.top + R + Math.sin(g) * q);
      }
      m2.fill();
    });
    if (pool) {
      const r = pool.getBoundingClientRect();
      if (seen(r)) {
        alive = true;
        m2.beginPath(); m2.moveTo(0, H + 80);
        for (let x = 0; x <= W + 16; x += 16) m2.lineTo(x, r.top + 40 + Math.sin(x / 190 + time * 0.8) * 20 + Math.sin(x / 83 - time * 1.1) * 9);
        m2.lineTo(W + 16, H + 80); m2.fill();
      }
    }
    dirty = alive;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; asp = W / H;
    scale = Math.min(devicePixelRatio, 1.5, 1900 / Math.max(W, H));
    canvas.width = mask.width = Math.round(W * scale); canvas.height = mask.height = Math.round(H * scale);
    if (vel) free(vel.a, vel.b, prs.a, prs.b, dye.a, dye.b, crl, dvg);
    const s = 144, sw = Math.round(asp > 1 ? s * asp : s), sh = Math.round(asp > 1 ? s : s / asp);
    vel = pair(sw, sh); prs = pair(sw, sh); crl = target(sw, sh); dvg = target(sw, sh); dye = pair(canvas.width, canvas.height);
    dirty = true;
  };

  let mx = -1, my = -1, fx = 0, fy = 0, scroll = scrollY, last = 0, born = 0;
  const move = (e: PointerEvent) => {
    const x = e.clientX / W, y = 1 - e.clientY / H;
    if (mx >= 0) { fx += (x - mx) * asp; fy += y - my; }
    mx = x; my = y;
  };
  const drop = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a')) return;
    const x = e.clientX / W, y = 1 - e.clientY / H;
    const f = fit();
    splat(dye, x, y, [0.1, 1.5, 0], 0.05 * f);
    for (let i = 0; i < 6; i++) { const g = (i / 6) * 6.283 + 0.4; splat(vel, x + Math.cos(g) * 0.03 * f / asp, y + Math.sin(g) * 0.03 * f, [Math.cos(g) * 0.55 * f, Math.sin(g) * 0.55 * f, 0], 0.035 * f); }
  };

  const frame = (sec: number) => {
    resize();
    dt = Math.min(0.033, Math.max(0.004, sec - last)); last = sec;
    if (!born) {
      // Opening: the name arrives as three drops that swirl, then gather into letters.
      born = sec;
      const f = fit(), up = f < 1 ? 0.12 : 0; // the name sits higher on a phone
      [[0.2, 0.62], [0.48, 0.7], [0.72, 0.58]].forEach(([x, y], i) => { splat(dye, x, y + up, [0.9, 0.5, 0], 0.1 * f); splat(vel, x, y + up + 0.05 * f, [(i % 2 ? -1.6 : 1.6) * f, (i - 1) * f, 0], 0.12 * f); });
    }
    const now = scrollY, shift = (now - scroll) / H;
    if (now !== scroll) { scroll = now; dirty = true; }
    drawMask(sec);

    const s = Math.max(-1, Math.min(1, shift));
    run('flow', vel.b, { v: vel.a.t }, { shift: s, time: sec }); swap(vel);
    if (fx || fy) {
      const c = 9, l = Math.hypot(fx, fy) * c, k = l > 1.7 ? 1.7 / l : 1;
      splat(vel, mx, my, [fx * c * k, fy * c * k, 0], 0.062 * fit());
      splat(dye, mx, my, [0, Math.min(0.09, l * 0.05), 0], 0.03 * fit());
      fx = fy = 0;
    }
    run('curl', crl, { v: vel.a.t });
    run('swirl', vel.b, { v: vel.a.t, c: crl.t }); swap(vel);
    run('div', dvg, { v: vel.a.t });
    for (let i = 0; i < 16; i++) { run('press', prs.b, { p: prs.a.t, d: dvg.t }); swap(prs); }
    run('grad', vel.b, { p: prs.a.t, v: vel.a.t }); swap(vel);
    run('ink', dye.b, { t: dye.a.t, v: vel.a.t, m: maskTex }, { shift: s }); swap(dye);
    run('show', null, { t: dye.a.t }, { paper: [0.812, 0.855, 0.91] });
  };

  resize();
  const redraw = () => { dirty = true; };
  const kick = document.fonts.ready.then(redraw);
  void kick;
  addEventListener('pointermove', move, { passive: true });
  addEventListener('click', drop);
  addEventListener('resize', redraw);
  gsap.ticker.add(frame); // after Lenis, so ink and page move in the same frame

  return () => {
    gsap.ticker.remove(frame);
    removeEventListener('pointermove', move); removeEventListener('click', drop); removeEventListener('resize', redraw);
    free(vel.a, vel.b, prs.a, prs.b, dye.a, dye.b, crl, dvg); gl.deleteTexture(maskTex);
    Object.values(prog).forEach((x) => gl.deleteProgram(x.p));
  };
}
