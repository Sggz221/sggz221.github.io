// El asistente: una pelota de puntos que acompaña al visitante.
//
// Cada punto persigue su sitio en la esfera por su cuenta. Los de delante llegan antes y los de
// atrás se retrasan, así que la pelota se estira hacia donde va sin deformarla a mano.
// Antes de ser el asistente es el donut ASCII que gira en la terminal. Al arrancar crece, sus
// letras pasan a ser puntos y el agujero se cierra hasta quedar una esfera, que abre los ojos.
// Después vive en grande durante la presentación y en pequeño junto a lo que se está viendo.
import { navigate } from 'astro:transitions/client';
import { GUION, type Tema } from '../datos/guion';
import { SITIO } from '../config';
import { TEXTOS, ruta, type Idioma } from '../i18n';
import { campo } from './campo';
import { alEntrar, guardar, reducido, mando } from './pagina';
import { callar, intensidad, reproducir, sonidos, suena } from './sonido';

const caja = document.querySelector<HTMLElement>('[data-asistente]')!;
const $ = <T extends HTMLElement>(s: string) => caja.querySelector<T>(s)!;
const lienzo = $<HTMLCanvasElement>('canvas'), ctx = lienzo.getContext('2d')!;
const bola = $('[data-bola]'), globo = $('[data-globo]'), panel = $('[data-panel]');
const quieto = reducido();
const tactil = !matchMedia('(hover: hover) and (pointer: fine)').matches;

let idioma = document.documentElement.lang as Idioma;
let dormido = guardar('localStorage', 'asistente') === 'dormido';
let modo: 'terminal' | 'grande' | 'pagina' = 'pagina';
let recitando = false; // en la reflexión se pone encima del texto
let horno: HTMLElement | null = null; // hueco de la terminal donde gira el donut
let W = 0, H = 0, R = 30;
const raton = { x: -1, y: -1 };

/* ---------- Dibujo ---------- */
const AUREO = Math.PI * (3 - Math.sqrt(5));
const ANILLO = .77, TUBO = .385, LEJOS = 4.2; // proporciones del donut clásico y distancia de la cámara
type Punto = { x: number; y: number; z: number; ox: number; oy: number; tx: number; ty: number; tz: number; nx: number; ny: number; nz: number };
const esfera = (n: number): Punto[] => Array.from({ length: n }, (_, i) => {
  const y = 1 - (2 * (i + .5)) / n, r = Math.sqrt(1 - y * y);
  const c = Math.cos(i * AUREO), s = Math.sin(i * AUREO);
  // El mismo punto en el donut: el ecuador es el borde de fuera y los polos, el del agujero.
  const o = y * Math.PI, co = Math.cos(o), so = Math.sin(o), d = ANILLO + TUBO * co;
  return { x: c * r, y, z: s * r, ox: 0, oy: 0, tx: c * d, ty: TUBO * so, tz: s * d, nx: c * co, ny: so, nz: s * co };
});
// En pequeño bastan 300 puntos; en grande hacen falta muchos más para que se lea como materia.
const pocos = esfera(300), muchos = esfera(matchMedia('(max-width: 760px)').matches ? 900 : 1500);
const p = { x: 0, y: 0, vx: 0, vy: 0, r: 30 };
const giro = { x: 0, y: 0 }, mirada = { x: 0, y: 0 };
/** Paso de donut a esfera. `t` en segundos; `corto` cuando se salta la presentación. */
let muda: { t: number; corto: boolean; x: number; y: number; r: number } | null = null;
const donut = { a: 1.1, b: .5, prisa: 1, cols: 44 };
let parpadeo = 3, cierre = 0, tiempo = 0, voz = 0, ojos = 1;
const toque = { x: 0, y: 0, e: 9 };

function medir() {
  W = document.documentElement.clientWidth; H = innerHeight;
  R = W < 760 ? 24 : 31;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = W * dpr; lienzo.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
const base = () => ({ x: W - R - (W < 760 ? 14 : 28), y: H - R - (W < 760 ? 16 : 28), r: R });
/** Sitio y tamaño en la presentación. */
export const grande = () => {
  const w = document.documentElement.clientWidth, h = innerHeight;
  // En móvil deja más sitio abajo para la frase y las opciones.
  if (w < 620 && h < 680) return { x: w / 2, y: h * .23, r: h * .145 };
  return w < 620 ? { x: w / 2, y: h * .31, r: Math.min(w * .29, h * .17) } : { x: w / 2, y: h * .37, r: Math.min(w * .3, h * .235, 320) };
};

let ancla: HTMLElement | null = null;
/** Sitio al que quiere ir. Habla junto a lo que explica; callado, te sigue por el margen. */
function destino() {
  if (modo === 'grande') return grande();
  if (modo === 'terminal' && horno) {
    const r = horno.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.max(1, Math.min(r.width, r.height) * .45) };
  }
  if (recitando && !dormido) return { x: W / 2, y: H * .155, r: Math.min(W * .14, H * .075) };
  if (abierto) return { x: p.x + p.vx * .05, y: p.y + p.vy * .05, r: R };
  if (dormido || W < 760) return base();
  if ((hablando || candidata) && ancla?.isConnected) {
    const r = ancla.getBoundingClientRect();
    if (r.top > 30 && r.top < H - 50) return { x: Math.min(W - R - 20, r.left), y: r.top, r: R };
  }
  const margen = (W - Math.min(1120, W - 40)) / 2;
  if (margen < R * 2 + 12 || raton.y < 0 || tactil) return base();
  return { x: W - margen / 2, y: Math.max(120, Math.min(H - R - 28, raton.y)), r: R };
}

/** El donut de toda la vida: se recorre el toro, se guarda lo más cercano de cada casilla y su luz elige la letra. */
const LETRAS = '.,-~:;=!*#$@';
let zeta = new Float32Array(0), luces = new Float32Array(0);
function pintarAscii(x: number, y: number, r: number, opacidad: number) {
  const cols = donut.cols, cw = (r * 2.3) / cols, ch = cw * 1.85, filas = Math.ceil((r * 2.3) / ch), n = cols * filas;
  if (zeta.length !== n) { zeta = new Float32Array(n); luces = new Float32Array(n); }
  zeta.fill(-9); luces.fill(-1);
  const ca = Math.cos(donut.a), sa = Math.sin(donut.a), cb = Math.cos(donut.b), sb = Math.sin(donut.b);
  for (let o = 0; o < 6.283; o += .085) {
    const co = Math.cos(o), so = Math.sin(o), d = ANILLO + TUBO * co, h = TUBO * so;
    for (let f = 0; f < 6.283; f += .035) {
      const cf = Math.cos(f), sf = Math.sin(f);
      const x1 = d * cf, z1 = d * sf, y2 = h * ca - z1 * sa, z2 = h * sa + z1 * ca;
      const x3 = x1 * cb - y2 * sb, y3 = x1 * sb + y2 * cb, k = LEJOS / (LEJOS - z2);
      const c = Math.floor((x3 * k / 2.3 + .5) * cols), l = Math.floor((y3 * k / 2.3 + .5) * filas);
      if (c < 0 || c >= cols || l < 0 || l >= filas) continue;
      const q = l * cols + c;
      if (z2 <= zeta[q]) continue;
      zeta[q] = z2;
      const n1 = co * cf, m1 = co * sf, n2 = so * ca - m1 * sa, m2 = so * sa + m1 * ca;
      luces[q] = Math.max(0, -.5 * (n1 * cb - n2 * sb) - .62 * (n1 * sb + n2 * cb) + .6 * m2);
    }
  }
  ctx.font = `600 ${(cw / .6).toFixed(2)}px ui-monospace, 'SF Mono', Menlo, Consolas, monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let q = 0; q < n; q++) {
    const l = luces[q];
    if (l < 0) continue;
    ctx.globalAlpha = opacidad * (.42 + .58 * Math.min(1, l * 1.3));
    ctx.fillStyle = l > .8 ? '#fffaf0' : '#fbe9b4';
    ctx.fillText(LETRAS[Math.min(11, Math.floor(l * 12))], x - r * 1.15 + ((q % cols) + .5) * cw, y - r * 1.15 + (Math.floor(q / cols) + .5) * ch);
  }
  ctx.globalAlpha = 1;
}

/** `m` va de 0 (donut) a 1 (esfera). */
const CASILLAS = 44, cerca = new Float32Array(CASILLAS * CASILLAS);
function dibujar(puntos: Punto[], opacidad: number, m: number, radio: number, dt: number, e: number, dx: number, dy: number, vel: number, cara: { ex: number; ey: number; sep: number; hueco: number }) {
  const cy = Math.cos(giro.y), sy = Math.sin(giro.y), cx = Math.cos(giro.x + donut.a), sx = Math.sin(giro.x + donut.a), cb = Math.cos(donut.b), sb = Math.sin(donut.b);
  const paso = radio * Math.sqrt(12.566 / puntos.length); // distancia entre puntos vecinos
  const toro = m < 1;
  // En el donut, la parte de delante tapa a la de detrás: primero se mira qué hay más cerca en cada casilla.
  const vuelta = (q: Punto) => {
    let x = q.x, y = q.y, z = q.z, nx = x, ny = y, nz = z;
    if (toro) {
      x = q.tx + (x - q.tx) * m; y = q.ty + (y - q.ty) * m; z = q.tz + (z - q.tz) * m;
      nx = q.nx + (nx - q.nx) * m; ny = q.ny + (ny - q.ny) * m; nz = q.nz + (nz - q.nz) * m;
    }
    const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const n1 = nx * cy + nz * sy, m1 = nz * cy - nx * sy, n2 = ny * cx - m1 * sx, m2 = ny * sx + m1 * cx;
    const k = toro ? 1 + (LEJOS / (LEJOS - z2) - 1) * (1 - m) : 1;
    V.x = (x1 * cb - y2 * sb) * k; V.y = (x1 * sb + y2 * cb) * k; V.z = z2;
    V.nx = n1 * cb - n2 * sb; V.ny = n1 * sb + n2 * cb; V.nz = m2;
  };
  const casilla = () => Math.max(0, Math.min(CASILLAS - 1, Math.floor((V.y / 2.7 + .5) * CASILLAS))) * CASILLAS + Math.max(0, Math.min(CASILLAS - 1, Math.floor((V.x / 2.7 + .5) * CASILLAS)));
  if (toro) { cerca.fill(-9); for (const q of puntos) { vuelta(q); if (V.nz > 0) { const c = casilla(); if (V.z > cerca[c]) cerca[c] = V.z; } } }

  for (const q of puntos) {
    vuelta(q);
    const { x: x1, y: y1, nx, ny, nz: z } = V;
    const tapado = toro && V.z < cerca[casilla()] - .3;
    const along = x1 * dx + y1 * dy, cross = -x1 * dy + y1 * dx;
    const onda = 1 + voz * .06 * Math.sin(tiempo * 15 + q.y * 7) + voz * .035 * Math.sin(tiempo * 9 - x1 * 9);
    const l = along * (1 + e) * radio * onda, w = cross * (1 - e * .55) * radio * onda;
    let tx = p.x + l * dx - w * dy, ty = p.y + l * dy + w * dx;
    if (radio > 60 && !muda) {
      // El puntero abre un hueco en la superficie y un toque la recorre como una onda.
      const ax = tx - raton.x, ay = ty - raton.y, d = Math.hypot(ax, ay) + .01, al = radio * .5;
      if (d < al && z > 0) { const f = (1 - d / al) ** 2 * radio * .2; tx += (ax / d) * f; ty += (ay / d) * f; }
      if (toque.e < 1.6) {
        const bx = tx - toque.x, by = ty - toque.y, b = Math.hypot(bx, by) + .01;
        const f = Math.sin(b * (9 / radio) - toque.e * 17) * Math.exp(-toque.e * 3) * radio * .17;
        tx += (bx / b) * f; ty += (by / b) * f;
      }
    }
    const k = quieto || muda ? 1 : 1 - Math.exp(-(46 - 37 * Math.min(1, vel / 700) * (.5 - along / 2)) * dt);
    q.ox += (tx - q.ox) * k; q.oy += (ty - q.oy) * k;
    if (opacidad <= .01 || tapado) continue;
    if (z < -.05 && (toro || vel < 60)) continue;
    if (ojos > .02 && z > 0) {
      const { ex, ey, sep, hueco } = cara, ay = (q.oy - ey) / .92;
      if (Math.min(Math.hypot((q.ox - ex + sep) * 1.35, ay), Math.hypot((q.ox - ex - sep) * 1.35, ay)) < hueco * ojos) continue;
    }
    const luz = Math.max(0, -.5 * nx - .62 * ny + .6 * Math.max(z, 0));
    ctx.globalAlpha = opacidad * (dormido ? .55 : 1) * (z < -.05 ? .35 : .3 + .7 * Math.min(1, luz * 1.2 + .06));
    ctx.fillStyle = luz > .8 ? '#fffaf0' : '#fbe9b4';
    ctx.beginPath(); ctx.arc(q.ox, q.oy, Math.max(.5, paso * (.1 + luz * .26)), 0, 6.2832); ctx.fill();
  }
}
const V = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 };

const suave = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const derecho = (v: number) => Math.round(v / 6.2832) * 6.2832;

function pintar(dt: number) {
  tiempo += dt; toque.e += dt;
  const antes = { x: p.x, y: p.y }, a = destino();
  ctx.clearRect(0, 0, W, H);

  /* Donut en la terminal. El puntero, al pasar cerca, lo acelera. */
  if (modo === 'terminal' || muda) {
    const roce = Math.hypot(raton.x - p.x, raton.y - p.y) < p.r * 1.6 ? 1.6 : 0;
    donut.a += dt * (1.05 * donut.prisa + roce); donut.b += dt * (.52 * donut.prisa + roce * .4);
  }
  if (modo === 'terminal') {
    Object.assign(p, a, { vx: 0, vy: 0 });
    donut.cols = Math.round(Math.max(24, Math.min(46, (p.r * 2.3) / 6)));
    pintarAscii(p.x, p.y, p.r, 1);
    campo.masa(p.x, p.y, 0, 0, 0);
    return;
  }

  let ascii = 0, m = 1;
  if (muda) {
    const t = (muda.t += dt), c = muda.corto;
    // Viaja y crece como donut de letras; luego las letras se vuelven puntos; luego se cierra.
    const v = suave(0, c ? .6 : .95, t);
    p.x = muda.x + (a.x - muda.x) * v; p.y = muda.y + (a.y - muda.y) * v - Math.sin(v * Math.PI) * (c ? 60 : 26);
    p.r = muda.r + (a.r - muda.r) * v; p.vx = p.vy = 0;
    ascii = 1 - suave(c ? .5 : .85, c ? .75 : 1.25, t);
    m = suave(c ? .55 : 1.3, c ? 1 : 2.25, t);
    if (t > (c ? .45 : 1.15)) donut.prisa *= Math.exp(-dt * 2.2); else donut.prisa = Math.max(donut.prisa, 2.6);
    if (!mudaSonada && t > (c ? .5 : 1.3)) { mudaSonada = true; sonidos.nace(); campo.onda(p.x, p.y, c ? 1 : 1.6); }
    if (t > (c ? 1.05 : 2.3)) { muda = null; }
  } else {
    // Ya es una esfera: endereza el eje del donut sin que se note.
    donut.a += (derecho(donut.a) - donut.a) * Math.min(1, dt * 1.5); donut.b += (derecho(donut.b) - donut.b) * Math.min(1, dt * 1.5);
    if (quieto) { p.x = a.x; p.y = a.y; p.r = a.r; p.vx = p.vy = 0; } else {
      const pasos = Math.ceil(dt / .009);
      for (let n = 0; n < pasos; n++) {
        const h = dt / pasos;
        p.vx += ((a.x - p.x) * 52 - p.vx * 10.5) * h; p.vy += ((a.y - p.y) * 52 - p.vy * 10.5) * h;
        p.x += p.vx * h; p.y += p.vy * h;
      }
      p.r += (a.r - p.r) * (1 - Math.exp(-dt * 4.6));
    }
  }
  if (!quieto && Math.hypot(p.x - antes.x, p.y - antes.y) > 1.5) campo.estela(p.x, p.y, Math.min(1, Math.hypot(p.x - antes.x, p.y - antes.y) / dt / 420));

  const vel = Math.hypot(p.vx, p.vy), dx = vel > 1 ? p.vx / vel : 1, dy = vel > 1 ? p.vy / vel : 0;
  const e = Math.min(.5, vel / 2400);
  const nivel = !hablando ? 0 : vozReal && suena() ? intensidad() : .25 + .2 * Math.sin(tiempo * 11) * Math.sin(tiempo * 4.3);
  voz += (nivel - voz) * Math.min(1, dt * 18);
  // Rueda al moverse y respira en reposo.
  const ruedo = Math.max(8, p.r) * 2.2;
  giro.y += (p.vx * dt) / ruedo + (dormido ? .12 : .18) * dt; giro.x -= (p.vy * dt) / ruedo;
  const radio = p.r * (1 + (quieto || m < 1 ? 0 : (dormido ? .04 : .02) * Math.sin(tiempo * (dormido ? 1.3 : 1.9))) + voz * .1) * (dormido && !muda ? .82 : 1);
  campo.masa(p.x, p.y, radio, modo === 'grande' ? Math.min(1, radio / 120) : .45, voz);

  // Cuerpo oscuro, para que se lea sobre cualquier fondo.
  if (m > .6) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(1 + e * .8, 1 - e * .5);
    ctx.globalAlpha = .9 * suave(.6, 1, m); ctx.fillStyle = '#0c0b08';
    ctx.beginPath(); ctx.arc(0, 0, radio + 2, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  // Ojos: miran al puntero; al moverse, hacia donde va. Al hablar en grande, al visitante.
  const haciaX = raton.x < 0 ? 0 : raton.x - p.x, haciaY = raton.y < 0 ? 0 : raton.y - p.y;
  const lejos = Math.hypot(haciaX, haciaY) || 1, alcance = modo === 'grande' ? 700 : 160, fuerza = Math.min(1, lejos / alcance) * (modo === 'grande' ? .45 : 1);
  const mx = vel > 160 ? dx : (haciaX / lejos) * fuerza, my = vel > 160 ? dy : (haciaY / lejos) * fuerza;
  mirada.x += (mx - mirada.x) * Math.min(1, dt * 7); mirada.y += (my - mirada.y) * Math.min(1, dt * 7);
  const ex = p.x + mirada.x * radio * .34, ey = p.y + mirada.y * radio * .3 - radio * .06, sep = radio * .27;
  ojos += ((m > .93 ? 1 : 0) - ojos) * Math.min(1, dt * 7);
  if (muda && m < .9) ojos = 0;

  const mezcla = suave(38, 66, p.r), cara = { ex, ey, sep, hueco: radio * .27 };
  if (mezcla < 1) dibujar(pocos, (1 - mezcla) * (1 - ascii), m, radio, dt, e, dx, dy, vel, cara);
  if (mezcla > 0) dibujar(muchos, mezcla * (1 - ascii), m, radio, dt, e, dx, dy, vel, cara);
  if (ascii > 0) pintarAscii(p.x, p.y, p.r, ascii);

  parpadeo -= dt;
  if (parpadeo < 0) { parpadeo = 2.4 + Math.random() * 3.6; cierre = 1; }
  cierre = Math.max(0, cierre - dt * 7);
  const abre = Math.min(dormido ? .1 : 1, toque.e < 1.1 ? .25 : 1) * (1 - Math.sin(Math.min(1, cierre) * Math.PI) * .9);
  apertura += (abre * (ojos > .5 ? 1 : .1) - apertura) * Math.min(1, dt * 14);
  if (ojos > .02) {
    ctx.globalAlpha = (dormido ? .75 : 1) * ojos; ctx.fillStyle = '#fffaf0';
    const an = radio * (.105 + (1 - apertura) * .03), al = radio * .2 * apertura;
    for (const s of [-sep, sep]) { ctx.beginPath(); ctx.ellipse(ex + s, ey, an, Math.max(radio * .03, al), 0, 0, 6.2832); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
let apertura = .1, mudaSonada = false;

let previo = 0, enMarcha = false;
function ciclo(ahora: number) {
  if (document.hidden || caja.hidden) { enMarcha = false; return; }
  pintar(Math.min(.1, (ahora - previo) / 1000 || .016));
  previo = ahora;
  if (modo === 'pagina') colocar();
  // Con movimiento reducido basta con unas pocas imágenes por segundo.
  if (quieto) setTimeout(() => requestAnimationFrame(ciclo), 180); else requestAnimationFrame(ciclo);
}
const arrancar = () => { if (!enMarcha) { enMarcha = true; previo = performance.now(); requestAnimationFrame(ciclo); } };
document.addEventListener('visibilitychange', arrancar);

let lado = '';
const pausa = $('[data-visita]');
function colocar() {
  bola.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
  const pieza = abierto ? panel : globo;
  if (!abierto && !globo.classList.contains('visible')) { lado = ''; return; }
  const w = pieza.offsetWidth, h = pieza.offsetHeight, sep = R + 16;
  // El lado se elige al abrirse y no cambia, para que el texto no salte mientras se lee.
  if (!lado) lado = ancla?.dataset.lado === 'izq' || destino().x + sep + w > W - 12 ? 'izq' : 'der';
  if (lado === 'der' && destino().x + sep + w > W - 12) lado = 'izq';
  let x = lado === 'der' ? p.x + sep : p.x - sep - w, y = abierto ? p.y - 40 : p.y + 28 - h;
  x = Math.max(12, Math.min(W - w - 12, x)); y = Math.max(12, Math.min(H - h - (W < 760 && !pausa.hidden ? 78 : 12), y));
  pieza.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}

/* ---------- Voz y subtítulos ---------- */
const dichas = new Set((guardar('sessionStorage', 'dichas') ?? '').split(' '));
const anotar = (...t: Tema[]) => { t.forEach((x) => dichas.add(x)); guardar('sessionStorage', 'dichas', [...dichas].join(' ')); };
let vozReal = false, hablando: Tema | null = null, relojes: number[] = [], soltar: (() => void) | null = null;

function parar() {
  relojes.forEach(clearTimeout); relojes = [];
  callar(); hablando = null;
  globo.classList.remove('visible');
  soltar?.(); soltar = null;
}

/** Dice una frase y escribe cada palabra en `sitio` cuando le toca. Se resuelve al acabar o al cortarla. */
function contar(tema: Tema, sitio: HTMLElement) {
  parar();
  anotar(tema);
  hablando = tema;
  const { texto, tramo, pista = '' } = GUION[idioma][tema] as { texto: string; tramo: readonly [number, number]; pista?: string };
  const dura = (tramo[1] - tramo[0]) * 1000;
  sitio.lang = idioma;
  const palabras = texto.split(' ').map((w) => Object.assign(document.createElement('i'), { textContent: w, className: quieto ? 'dicha' : '' }));
  sitio.replaceChildren(...palabras.flatMap((w) => [w, ' ']));
  return new Promise<void>((fin) => {
    soltar = fin;
    reproducir(pista + idioma, tramo).then((conVoz) => {
      if (hablando !== tema || soltar !== fin) { if (conVoz && !hablando) callar(); return; }
      vozReal = conVoz;
      let letras = 0;
      palabras.forEach((w) => {
        relojes.push(window.setTimeout(() => w.classList.add('dicha'), (letras / texto.length) * dura * .96));
        letras += w.textContent!.length + 1;
      });
      relojes.push(window.setTimeout(() => { hablando = null; soltar = null; fin(); }, dura + 350));
    });
  });
}
function decir(tema: Tema, sitio: HTMLElement | null = null) {
  const fin = contar(tema, globo);
  ancla = sitio; lado = '';
  if (tema === 'contacto') {
    const enlace = (href: string, textContent: string) => Object.assign(document.createElement('a'), { href, textContent, rel: 'me noopener' });
    globo.append(document.createElement('br'), ...(SITIO.correo ? [enlace(`mailto:${SITIO.correo}`, TEXTOS[idioma].correo)] : []), enlace(SITIO.linkedin, 'LinkedIn'));
  }
  globo.classList.add('visible');
  fin.then(() => {
    if (hablando) return;
    ancla = null;
    relojes.push(window.setTimeout(() => globo.classList.remove('visible'), tema === 'contacto' ? 9000 : 1500));
  });
  return fin;
}

/* Lo que hay en pantalla marca de qué se habla. Cada frase se dice una vez por visita. */
let candidata: Tema | null = null, desde = 0;
setInterval(() => {
  if (caja.hidden || dormido || abierto || recitando || mando.guiada || modo !== 'pagina' || document.hidden) return;
  if (!dichas.has('hola')) { if (!hablando && performance.now() - llegada > 1500) decir('hola'); return; }
  const vista = [...document.querySelectorAll<HTMLElement>('[data-guia]')].find((e) => {
    const r = e.getBoundingClientRect();
    return r.top > 70 && r.top < H - 60 && !dichas.has(e.dataset.guia!) && e.dataset.guia! in GUION.es;
  });
  const tema = (vista?.dataset.guia ?? null) as Tema | null;
  if (tema !== candidata) { candidata = tema; desde = performance.now(); if (!hablando) ancla = vista ?? null; return; }
  if (tema && !hablando && performance.now() - desde > 550) decir(tema, vista);
}, 120);
let llegada = performance.now();

/* ---------- Panel ---------- */
let abierto = false;
function abrir(v: boolean) {
  if (v === abierto) return;
  if (v) { parar(); lado = ''; }
  abierto = v; panel.hidden = !v;
  bola.setAttribute('aria-expanded', String(v));
  if (v) { colocar(); panel.querySelector<HTMLElement>('li button')!.focus({ preventScroll: true }); sonidos.suelta(); }
}
function dormir(v: boolean) {
  dormido = v; guardar('localStorage', 'asistente', v ? 'dormido' : 'despierto');
  if (v) { parar(); sonidos.duerme(); } else {
    sonidos.nace(); campo.onda(p.x, p.y, 1);
    for (const q of pocos) { q.ox += (Math.random() - .5) * 90; q.oy += (Math.random() - .5) * 90; }
  }
}
bola.addEventListener('click', () => { if (dormido) { anotar('hola'); dormir(false); } abrir(!abierto); });
$('[data-cerrar]').addEventListener('click', () => { abrir(false); bola.focus({ preventScroll: true }); });
globo.addEventListener('click', (e) => { if (!(e.target as Element).closest('a')) parar(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || modo !== 'pagina') return;
  if (abierto) { abrir(false); bola.focus({ preventScroll: true }); } else parar();
});
document.addEventListener('pointerdown', (e) => { if (abierto && !caja.contains(e.target as Node)) abrir(false); });
if (quieto) panel.querySelectorAll('[data-pregunta="repetir"], [data-pregunta="visita"]').forEach((b) => b.parentElement!.remove());
panel.addEventListener('click', (e) => {
  const cual = (e.target as HTMLElement).closest<HTMLElement>('[data-pregunta]')?.dataset.pregunta;
  if (!cual) return;
  abrir(false); bola.focus({ preventScroll: true });
  const buscar = (g: string) => document.querySelector<HTMLElement>(`[data-guia="${g}"]`);
  if (cual === 'dormir') dormir(true);
  if (cual === 'quien') decir('quien', buscar('quien'));
  if (cual === 'como') decir('web', buscar('web'));
  if (cual === 'contacto') decir('contacto', buscar('contacto'));
  if (cual === 'visita') document.dispatchEvent(new Event('visita:empezar'));
  if (cual === 'repetir') { guardar('sessionStorage', 'entrada', ''); guardar('sessionStorage', 'dichas', ''); location.assign(ruta(idioma, 'inicio')); }
  if (cual === 'proyectos') {
    dichas.delete('proyectos');
    if (document.querySelector('[data-carrusel]')) document.getElementById('proyectos')!.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
    else navigate(`${ruta(idioma, 'inicio')}#proyectos`);
  }
});

/* ---------- Entradas ---------- */
addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { raton.x = e.clientX; raton.y = e.clientY; } }, { passive: true });
addEventListener('resize', medir);

/** Lo que usa la portada para dirigir la escena. */
export const escena = {
  /** El donut se pone a girar en el hueco de la terminal. */
  hornear(sitio: HTMLElement) {
    horno = sitio; modo = 'terminal'; donut.prisa = 1;
    caja.hidden = false; caja.classList.add('en-escena'); medir(); arrancar();
  },
  /** Cuanto más cargado, más deprisa gira. */
  acelerar(v: number) { donut.prisa = 1 + v * 2.4; },
  /** El donut sale de la terminal, crece y se transforma en el asistente. */
  transformar() {
    dormido = false; guardar('localStorage', 'asistente', 'despierto');
    muda = { t: 0, corto: false, x: p.x, y: p.y, r: p.r }; mudaSonada = false; ojos = 0;
    modo = 'grande';
  },
  tocar(x: number, y: number) {
    Object.assign(toque, { x, y, e: 0 }); campo.onda(x, y, 1.4);
    // Se aparta un poco, como quien da un respingo.
    p.vx += (p.x - x) * 3; p.vy += (p.y - y) * 3 - 120;
  },
  contar, parar, decir,
  habla: () => !!hablando,
  despertar() { abrir(false); anotar('hola', 'proyectos'); if (dormido) dormir(false); },
  recitar(v: boolean) { recitando = v; if (v) { abrir(false); if (hablando) parar(); } },
  /** Voz sin bocadillo, para un texto que ya está en la página. Falso si no va a sonar. */
  async narrar(pista: string, tramo: [number, number]) {
    if (dormido || !suena()) return false;
    parar(); hablando = 'hola'; vozReal = true;
    const si = await reproducir(pista, tramo);
    if (!si) { hablando = null; return false; }
    relojes.push(window.setTimeout(() => { hablando = null; }, (tramo[1] - tramo[0]) * 1000 + 200));
    return true;
  },
  idioma(i: Idioma) { idioma = i; },
  /** Se encoge y pasa a acompañar. */
  acompanar(como: 'dormido' | 'despierto', tema?: Tema) {
    anotar('hola', 'claude');
    const enTerminal = modo === 'terminal';
    modo = 'pagina'; horno = null;
    dormido = como === 'dormido'; guardar('localStorage', 'asistente', como);
    caja.classList.remove('en-escena');
    // Si se salta la presentación, el donut se transforma de camino a su esquina.
    if (enTerminal) { muda = { t: 0, corto: true, x: p.x, y: p.y, r: p.r }; mudaSonada = false; ojos = 0; }
    else muda = null;
    llegada = performance.now(); candidata = null;
    if (tema && !dormido) decir(tema);
  },
};

/** Cuenta un proyecto. Devuelve falso si no puede (dormido o sin frase) y entonces conviene abrir la página. */
export function contarProyecto(slug: string, sitio: HTMLElement | null) {
  if (dormido || quieto || caja.hidden || !(slug in GUION.es)) return false;
  anotar('hola', 'proyectos'); abrir(false);
  decir(slug as Tema, sitio);
  return true;
}

let recienCambiado = false;
export const sinSaludarIdioma = () => { recienCambiado = true; };
let idiomaPagina = document.documentElement.lang;
alEntrar(() => {
  const nuevo = document.documentElement.lang as Idioma, cambio = nuevo !== idiomaPagina && !recienCambiado;
  recienCambiado = false; idiomaPagina = nuevo;
  if (document.documentElement.classList.contains('portada')) return;
  idioma = nuevo;
  const x = TEXTOS[idioma].asistente;
  caja.lang = idioma;
  caja.setAttribute('aria-label', x.nombre);
  bola.setAttribute('aria-label', x.abrir);
  $('[data-cerrar]').setAttribute('aria-label', x.cerrar);
  caja.querySelectorAll<HTMLElement>('[data-texto]').forEach((n) => { n.textContent = x[n.dataset.texto as 'quien']; });
  abrir(false); recitando = false; candidata = null; ancla = null; llegada = performance.now();
  if (caja.hidden) {
    // Entrada directa a una página: aparece en su esquina, sin ceremonia.
    caja.hidden = false; medir();
    const b = base(); Object.assign(p, b);
    pocos.forEach((q) => { q.ox = b.x; q.oy = b.y; });
  }
  arrancar();
  if (cambio && !dormido) decir('idioma');
  // La voz que venía de la página anterior se deja terminar: aquí no se corta nada.
});
