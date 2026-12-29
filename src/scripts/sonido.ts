// Sonidos de la interfaz, sintetizados al momento: ni archivos ni librerías.
// Criterios: milisegundos de duración, graves y cálidos, muy por debajo de la voz, con una
// variación mínima de tono para que no cansen. Nunca suenan sin permiso ni antes de un gesto.
import { guardar } from './pagina';

let ctx: AudioContext | undefined;
let efectos: GainNode, voz: GainNode, medidor: AnalyserNode, ruido: AudioBuffer;
let activo = guardar('localStorage', 'sonido') === 'si';
const oyentes = new Set<(v: boolean) => void>();

export const suena = () => activo;
export const alCambiarSonido = (fn: (v: boolean) => void) => { oyentes.add(fn); fn(activo); };

/** Solo tiene efecto dentro de un gesto del usuario. */
export function despertar() {
  if (!activo) return;
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' });
    const limite = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 6 });
    limite.connect(ctx.destination);
    efectos = new GainNode(ctx, { gain: .55 }); efectos.connect(limite);
    voz = new GainNode(ctx, { gain: .9 });
    medidor = new AnalyserNode(ctx, { fftSize: 512, smoothingTimeConstant: .6 });
    voz.connect(medidor).connect(limite);
    ruido = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export function ponerSonido(v: boolean, recordar = true) {
  activo = v;
  if (recordar) guardar('localStorage', 'sonido', v ? 'si' : 'no');
  if (v) despertar(); else ctx?.suspend();
  oyentes.forEach((fn) => fn(v));
}

const listo = () => activo && ctx?.state === 'running';
const vario = (n: number) => 1 + (Math.random() - .5) * n;

function golpe(hz: number, q: number, volumen: number, dura: number, cuando = 0) {
  const t = ctx!.currentTime + cuando;
  const s = new AudioBufferSourceNode(ctx!, { buffer: ruido });
  const f = new BiquadFilterNode(ctx!, { type: 'bandpass', frequency: hz * vario(.08), Q: q });
  const g = new GainNode(ctx!, { gain: volumen });
  g.gain.setValueAtTime(volumen, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  s.connect(f).connect(g).connect(efectos);
  s.start(t, Math.random() * .2, dura + .02);
}
function tono(de: number, a: number, volumen: number, dura: number, cuando = 0, tipo: OscillatorType = 'sine') {
  const t = ctx!.currentTime + cuando;
  const o = new OscillatorNode(ctx!, { type: tipo, frequency: de });
  const g = new GainNode(ctx!, { gain: 0 });
  o.frequency.setValueAtTime(de, t);
  o.frequency.exponentialRampToValueAtTime(a, t + dura);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + .004);
  g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(g).connect(efectos);
  o.start(t); o.stop(t + dura + .02);
}

// Pentatónica: dos enlaces seguidos siempre suenan bien juntos.
const ESCALA = [523.25, 587.33, 659.25, 783.99, 880];
export const sonidos = {
  roce(i = 0) { if (!listo()) return; golpe(2600, 1.2, .035, .012); tono(ESCALA[i % 5] * vario(.01), ESCALA[i % 5] * .97, .018, .07); },
  clic() { if (!listo()) return; golpe(1900, .9, .16, .014); tono(240 * vario(.04), 96, .2, .06); },
  suelta() { if (!listo()) return; golpe(3000, 1.4, .06, .01); tono(330, 440, .035, .05); },
  tecla() { if (!listo()) return; golpe(1500 + Math.random() * 900, 1.6, .09, .016); },
  paso() { if (!listo()) return; golpe(900, .8, .1, .022); tono(170, 120, .08, .05); },
  // Trinquete: dos chasquidos metálicos muy juntos, como una recámara que encaja.
  tambor() { if (!listo()) return; golpe(3400, 5, .1, .009); golpe(1500, 3, .15, .02, .018); tono(210 * vario(.05), 120, .07, .04, .018); },
  burbuja() { if (!listo()) return; tono(300, 760, .09, .11); tono(420, 980, .05, .09, .06); golpe(1200, .8, .05, .03); },
  nace() { if (!listo()) return; [0, 2, 3, 4].forEach((n, i) => tono(ESCALA[n] / 2, ESCALA[n] / 2 * 1.005, .06, .5, i * .075, 'triangle')); golpe(500, .5, .07, .28); },
  duerme() { if (!listo()) return; [3, 2, 0].forEach((n, i) => tono(ESCALA[n] / 2, ESCALA[n] / 2 * .99, .05, .3, i * .08, 'triangle')); },
};

/* Voz: un archivo por idioma, con todas las frases seguidas. */
const VOCES: Record<string, string> = { es: 'gema-es', en: 'emma-en' };
const pistas = new Map<string, Promise<AudioBuffer | null>>();
const pista = (idioma: string) => {
  if (!pistas.has(idioma)) {
    pistas.set(idioma, fetch(`/voz/${VOCES[idioma]}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((b) => ctx!.decodeAudioData(b)).catch(() => null));
  }
  return pistas.get(idioma)!;
};
export const prepararVoz = (idioma: string) => { if (activo && ctx) pista(idioma); };

let fuente: AudioBufferSourceNode | undefined, corte: GainNode | undefined;
export function callar() {
  if (!fuente || !ctx) return;
  corte!.gain.setTargetAtTime(0, ctx.currentTime, .03);
  fuente.stop(ctx.currentTime + .15);
  fuente = undefined;
}
/** Reproduce un tramo. Devuelve falso si no hay sonido o no está el archivo. */
export async function reproducir(idioma: string, [de, a]: readonly [number, number]) {
  if (!listo()) return false;
  const b = await pista(idioma);
  if (!b || !listo()) return false;
  callar();
  corte = new GainNode(ctx!, { gain: 1 });
  fuente = new AudioBufferSourceNode(ctx!, { buffer: b });
  fuente.connect(corte).connect(voz);
  fuente.start(0, Math.max(0, de - .05), a - de + .2);
  return true;
}
const onda = new Uint8Array(256);
/** Volumen de la voz en este instante, de 0 a 1. */
export function intensidad() {
  if (!listo() || !fuente) return 0;
  medidor.getByteTimeDomainData(onda);
  let s = 0;
  for (const v of onda) s += ((v - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(s / onda.length) * 5);
}

/* Roces y clics de toda la página, con un único oyente. */
const PULSABLE = 'a, button, label, [data-suena]';
let ultimo: Element | null = null, cuando = 0;
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('pointerover', (e) => {
    const el = (e.target as Element).closest?.(PULSABLE) ?? null;
    if (el && el !== ultimo && performance.now() - cuando > 45) {
      cuando = performance.now();
      sonidos.roce([...(el.parentElement?.children ?? [])].indexOf(el));
    }
    ultimo = el;
  }, { passive: true });
}
document.addEventListener('pointerdown', (e) => {
  despertar();
  if ((e.target as Element).closest?.(PULSABLE)) sonidos.clic();
}, { passive: true });
document.addEventListener('keydown', () => despertar());
