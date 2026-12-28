// El fondo: una superficie de puntos con oleaje, en WebGL.
//
// Todo lo que se mueve en la web la toca. El puntero la ilumina, un clic lanza una onda, las
// ventanas y botones la apartan, y el asistente deja estela y la hace vibrar cuando habla.
// Es una sola capa que se conserva al navegar. Sin WebGL o con movimiento reducido queda la
// retícula fija de CSS.
import { reducido } from './pagina';

const PASO = 22, ONDAS = 6, ESTELA = 16;

const VERTICE = `#version 300 es
precision highp float;
layout(location = 0) in vec2 celda;
uniform vec2 lado, raton;
uniform float t, dpr, amp, luzRaton, voz;
uniform vec4 hueco, masa;            // centro y medio lado; centro, radio y fuerza
uniform float fHueco, radio;
uniform vec4 ondas[${ONDAS}];        // x, y, edad, fuerza
uniform vec3 estela[${ESTELA}];      // x, y, calor
out float brillo; out float tam;

float caja(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

void main() {
  vec2 base = celda * ${PASO}. + ${PASO / 2}.;
  vec2 p = base;
  // Mar de fondo: tres trenes de olas cruzados. El principal viaja en diagonal.
  float h = 0.; vec2 d = vec2(0.);
  vec2 v1 = vec2(.80, .60), v2 = vec2(-.36, .93), v3 = vec2(.97, -.24);
  float a1 = dot(base, v1) * .0125 - t * .85, a2 = dot(base, v2) * .0190 - t * .62, a3 = dot(base, v3) * .0071 - t * .38;
  a1 += sin(a3) * .9;
  h += sin(a1) * .55 + sin(a2) * .28 + sin(a3) * .3;
  d += v1 * cos(a1) * 9. + v2 * cos(a2) * 5. + v3 * cos(a3) * 6.;
  p += d * amp;
  float cresta = smoothstep(.25, 1.1, h);
  float luz = cresta * (.07 + .3 * amp);

  // Ondas de los clics.
  for (int i = 0; i < ${ONDAS}; i++) {
    vec4 o = ondas[i];
    if (o.w <= 0.) continue;
    vec2 q = base - o.xy; float r = length(q) + .001;
    float f = exp(-pow((r - o.z * 560.) / 46., 2.)) * exp(-o.z * 1.9) * o.w;
    p += q / r * f * 15.; luz += f * .9;
  }
  // Estela del asistente.
  for (int i = 0; i < ${ESTELA}; i++) {
    float r = length(base - estela[i].xy);
    luz += estela[i].z * exp(-r * r / 700.) * .8;
  }
  // El puntero aparta e ilumina.
  vec2 q = base - raton; float r = length(q) + .001;
  float c = luzRaton * max(0., 1. - r / 165.);
  p += q / r * c * c * 13.; luz += c * c * .75;

  // El asistente en grande: la superficie se hunde a su alrededor y vibra con su voz.
  if (masa.w > 0.) {
    q = base - masa.xy; r = length(q) + .001;
    float fuera = max(0., r - masa.z);
    float n = exp(-fuera / (masa.z * .55 + 20.)) * masa.w;
    float s = sin(fuera * .055 - t * 9.) * voz * exp(-fuera / 330.) * masa.w;
    p += q / r * (n * masa.z * .16 + s * 13.);
    luz += n * .16 + max(0., s) * .85;
  }

  // Una ventana, un botón o una lámina: los puntos se apilan en su borde.
  float tapa = 1.;
  if (fHueco > 0.) {
    vec2 l = base - hueco.xy;
    float s = caja(l, hueco.zw, radio);
    float n = max(0., 1. - abs(s) / 74.);
    vec2 g = vec2(caja(l + vec2(1., 0.), hueco.zw, radio) - s, caja(l + vec2(0., 1.), hueco.zw, radio) - s);
    if (s > 0.) p += g * n * n * 15. * fHueco;
    luz += n * n * (s > 0. ? .62 : 0.) * fHueco;
  }

  gl_Position = vec4(p / lado * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  brillo = clamp(luz, 0., 1.);
  tam = 1. + h * .42 * (.4 + amp) + brillo * 1.5;
  tam = max(.55, tam);
  gl_PointSize = (tam * 2. + 1.5) * dpr;
}`;

const FRAGMENTO = `#version 300 es
precision highp float;
in float brillo; in float tam; uniform float dpr; out vec4 sale;
void main() {
  float r = length(gl_PointCoord - .5) * (tam * 2. + 1.5);
  float a = 1. - smoothstep(tam - .5, tam + .5, r);
  vec3 c = mix(vec3(.227, .212, .169), vec3(.984, .914, .706), smoothstep(0., .8, brillo));
  a *= mix(.55, .95, brillo);
  sale = vec4(c * a, a);
}`;

const lienzo = document.querySelector<HTMLCanvasElement>('[data-campo]');
const fijo = document.querySelector<HTMLElement>('.reticula');
const gl = !reducido() && lienzo ? lienzo.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }) : null;

const ondas = Array.from({ length: ONDAS }, () => ({ x: 0, y: 0, e: 9, f: 0 }));
const estela = Array.from({ length: ESTELA }, () => ({ x: 0, y: 0, c: 0 }));
let nOnda = 0, nEstela = 0;
let amp = .3, metaAmp = .3;
let elemento: Element | null = null, rHueco = 14, fHueco = 0, ventana: Element | null = null;
const hueco = { x: 0, y: 0, w: 0, h: 0 };
const masa = { x: 0, y: 0, r: 0, f: 0, v: 0 };
const raton = { x: -999, y: -999, luz: 0, meta: 0 };

export const campo = {
  activo: false,
  onda(x: number, y: number, f = 1) { Object.assign(ondas[nOnda++ % ONDAS], { x, y, e: 0, f }); },
  estela(x: number, y: number, c: number) {
    const u = estela[(nEstela + ESTELA - 1) % ESTELA];
    if (Math.hypot(u.x - x, u.y - y) < 24 && u.c > .2) return;
    Object.assign(estela[nEstela++ % ESTELA], { x, y, c });
  },
  /** Altura del oleaje: 0 en calma, 1 en la portada. */
  oleaje(v: number) { metaAmp = v; },
  /** Ventana que aparta los puntos. Tiene prioridad sobre lo que haya bajo el puntero. */
  ventana(e: Element | null) { ventana = e; },
  masa(x: number, y: number, r: number, f: number, v: number) { masa.x = x; masa.y = y; masa.r = r; masa.f = f; masa.v = v; },
};

if (gl && lienzo) {
  const pieza = (tipo: number, s: string) => { const o = gl.createShader(tipo)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, pieza(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(prog, pieza(gl.FRAGMENT_SHADER, FRAGMENTO));
  gl.linkProgram(prog);
  if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    campo.activo = true;
    if (fijo) fijo.hidden = true;
    gl.useProgram(prog);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.enableVertexAttribArray(0);
    const L: Record<string, WebGLUniformLocation | null> = {};
    for (const n of ['lado', 'raton', 't', 'dpr', 'amp', 'luzRaton', 'voz', 'hueco', 'masa', 'fHueco', 'radio', 'ondas', 'estela']) L[n] = gl.getUniformLocation(prog, n);
    let W = 0, H = 0, dpr = 1, total = 0;
    const medir = () => {
      W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      lienzo.width = W * dpr; lienzo.height = H * dpr;
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      const c = Math.ceil(W / PASO) + 4, f = Math.ceil(H / PASO) + 4, d = new Float32Array(c * f * 2);
      total = c * f;
      for (let i = 0; i < total; i++) { d[i * 2] = (i % c) - 2; d[i * 2 + 1] = Math.floor(i / c) - 2; }
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    };
    medir(); addEventListener('resize', medir);

    const bo = new Float32Array(ONDAS * 4), be = new Float32Array(ESTELA * 3);
    let previo = 0, t = Math.random() * 60, marcha = false;
    const cuadro = (ahora: number) => {
      if (document.hidden) { marcha = false; return; }
      const dt = Math.min(.05, (ahora - previo) / 1000 || .016); previo = ahora; t += dt;
      amp += (metaAmp - amp) * Math.min(1, dt * 1.6);
      raton.luz += (raton.meta - raton.luz) * Math.min(1, dt * 6);
      ondas.forEach((o, i) => { o.e += dt; if (o.e > 2.6) o.f = 0; bo.set([o.x, o.y, o.e, o.f], i * 4); });
      estela.forEach((e, i) => { e.c = Math.max(0, e.c - dt * .95); be.set([e.x, e.y, e.c], i * 3); });

      const e = ventana ?? elemento;
      const hay = !!e?.isConnected;
      if (hay) {
        const r = e!.getBoundingClientRect(), k = fHueco < .02 || ventana ? 1 : Math.min(1, dt * 14);
        hueco.x += (r.left + r.width / 2 - hueco.x) * k; hueco.y += (r.top + r.height / 2 - hueco.y) * k;
        hueco.w += (r.width / 2 - hueco.w) * k; hueco.h += (r.height / 2 - hueco.h) * k;
      }
      fHueco += ((hay ? 1 : 0) - fHueco) * Math.min(1, dt * 7);
      if (fHueco < .01 && !hay) fHueco = 0;

      gl.uniform2f(L.lado, W, H); gl.uniform2f(L.raton, raton.x, raton.y);
      gl.uniform1f(L.t, t); gl.uniform1f(L.dpr, dpr); gl.uniform1f(L.amp, amp); gl.uniform1f(L.luzRaton, raton.luz);
      gl.uniform1f(L.voz, masa.v); gl.uniform4f(L.masa, masa.x, masa.y, masa.r, masa.f);
      gl.uniform4f(L.hueco, hueco.x, hueco.y, hueco.w, hueco.h); gl.uniform1f(L.fHueco, fHueco); gl.uniform1f(L.radio, rHueco);
      gl.uniform4fv(L.ondas, bo); gl.uniform3fv(L.estela, be);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, total);
      requestAnimationFrame(cuadro);
    };
    const arrancar = () => { if (!marcha) { marcha = true; previo = performance.now(); requestAnimationFrame(cuadro); } };
    document.addEventListener('visibilitychange', arrancar);
    arrancar();

    document.addEventListener('pointerdown', (ev) => campo.onda(ev.clientX, ev.clientY, .9), { passive: true });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', (ev) => { raton.x = ev.clientX; raton.y = ev.clientY; raton.meta = 1; }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { raton.meta = 0; elemento = null; });
      document.addEventListener('pointerover', (ev) => {
        const h = (ev.target as Element).closest?.('.boton, .lamina, [data-hueco]') ?? null;
        elemento = h;
      }, { passive: true });
    }
  }
}
