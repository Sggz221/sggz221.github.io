// La visita guiada. Si nadie dice nada, el asistente enseña la web entera: proyectos, reflexión,
// quién es Samuel, trayectoria, cómo está hecha y contacto. Cualquier gesto la detiene en el acto
// y se puede seguir desde donde se quedó. Vive fuera de las páginas, así que sobrevive al navegar.
import { animate } from 'motion';
import { navigate } from 'astro:transitions/client';
import { TEXTOS, ruta, type Idioma, type Pagina } from '../i18n';
import type { Tema } from '../datos/guion';
import { escena } from './asistente';
import { mando, reducido } from './pagina';

const boton = document.querySelector<HTMLButtonElement>('[data-visita]')!, rotulo = boton.querySelector('span:last-child')!;
let paso = 0, proyecto = 0, control: AbortController | null = null, navegando = false, inicio = 0, olvido = 0;

/* Esperas que se cortan en cuanto se detiene la visita. */
const hecho = async <T>(p: Promise<T> | T) => {
  const s = control!.signal;
  s.throwIfAborted();
  await Promise.race([p, new Promise((_, no) => s.addEventListener('abort', () => no(s.reason), { once: true }))]);
};
const ms = async (n: number) => {
  await hecho(new Promise((r) => setTimeout(r, n)));
  while (document.hidden) await hecho(new Promise((r) => setTimeout(r, 300)));
};
const hasta = async (fn: () => unknown, tope: number) => { for (let i = 0; i < tope / 150 && !fn(); i++) await ms(150); };
const $ = (s: string) => document.querySelector<HTMLElement>(s);
const alto = (e: HTMLElement) => e.getBoundingClientRect().top + scrollY;

async function bajar(y: number, dura?: number) {
  const de = scrollY, a = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)), d = Math.abs(a - de);
  if (d < 4) return;
  const marcha = animate(de, a, { duration: dura ?? Math.max(.9, Math.min(2.2, d / 900)), ease: dura ? 'linear' : [.45, 0, .15, 1], onUpdate: (v) => scrollTo({ top: v, behavior: 'instant' as ScrollBehavior }) });
  control!.signal.addEventListener('abort', () => marcha.stop(), { once: true });
  await hecho(marcha.then(() => {}));
}
const centrar = (e: HTMLElement) => bajar(alto(e) - Math.max(90, (innerHeight - e.offsetHeight) / 2));
const decir = (tema: Tema) => hecho(escena.decir(tema, $(`[data-guia="${tema}"]`)));

const PASOS: { pagina: Pagina; hacer: () => Promise<void> }[] = [
  { pagina: 'inicio', async hacer() { await hasta(() => !escena.habla(), 9000); await ms(500); } },
  { pagina: 'inicio', async hacer() {
    await centrar($('#proyectos')!);
    await hasta(() => mando.carrusel, 2500);
    const c = mando.carrusel;
    if (!c) { await decir('proyectos'); return; }
    for (; proyecto < c.total; proyecto++) {
      c.mostrar(proyecto); await ms(750);
      await hecho(c.contar(proyecto)); await ms(450);
    }
  } },
  { pagina: 'inicio', async hacer() {
    const k = $('[data-karaoke]')!;
    await bajar(alto(k) + (k.offsetHeight - innerHeight) * .05);
    await hasta(() => k.classList.contains('dicho'), 24000); await ms(2400);
  } },
  { pagina: 'sobre', async hacer() { await bajar(0); await decir('quien'); await ms(900); } },
  { pagina: 'sobre', async hacer() {
    const t = $('[data-trayecto]')!;
    await bajar(alto(t.closest('section')!) - 100);
    const voz = decir('trayectoria'); voz.catch(() => {});
    await bajar(alto(t) + t.offsetHeight - innerHeight * .7, Math.max(6, t.querySelectorAll('li').length * 2.4));
    await voz; await ms(600);
  } },
  { pagina: 'sobre', async hacer() { await centrar($('.grupos')!.closest('section')!); await ms(3200); } },
  { pagina: 'sobre', async hacer() { await centrar($('#web')!); await decir('web'); await ms(500); } },
  { pagina: 'sobre', async hacer() { await centrar($('#contacto')!); await decir('contacto'); } },
];

async function llegar(pagina: Pagina) {
  const url = ruta(document.documentElement.lang as Idioma, pagina);
  if (location.pathname === url) return;
  const cargada = new Promise<void>((r) => document.addEventListener('astro:page-load', () => r(), { once: true }));
  navegando = true;
  try { navigate(url); await hecho(cargada); } finally { navegando = false; }
  await ms(900);
}

function pintar(estado: 'activa' | 'parada' | 'nada') {
  clearTimeout(olvido);
  boton.hidden = estado === 'nada';
  boton.classList.toggle('parada', estado === 'parada');
  const x = TEXTOS[document.documentElement.lang as Idioma].asistente;
  rotulo.textContent = estado === 'parada' ? x.seguir : x.pausar;
  if (estado === 'parada') olvido = window.setTimeout(() => { if (!boton.matches(':hover, :focus')) boton.hidden = true; }, 20000);
}
function detener() {
  if (!control) return;
  control.abort(); control = null; mando.guiada = false;
  pintar('parada');
}
async function seguir() {
  if (reducido()) return;
  control?.abort();
  const mio = control = new AbortController();
  mando.guiada = true; inicio = performance.now(); escena.despertar(); pintar('activa');
  try {
    for (; paso < PASOS.length; paso++) { await llegar(PASOS[paso].pagina); pintar('activa'); await PASOS[paso].hacer(); }
    control = null; mando.guiada = false; paso = proyecto = 0; pintar('nada');
  } catch (e) {
    // Detenida a propósito: no hay nada que hacer. Cualquier otro fallo no debe dejarla a medias.
    if (!mio.signal.aborted) { detener(); pintar('nada'); console.error(e); }
  }
}
document.addEventListener('visita:empezar', () => { paso = proyecto = 0; seguir(); });
boton.addEventListener('click', () => { if (control) { escena.parar(); detener(); } else seguir(); });

/* Cualquier gesto del visitante manda sobre la visita. Mover el puntero o activar el sonido, no. */
const gesto = (e: Event) => {
  if (!control || performance.now() - inicio < 500) return;
  const propio = (e.target as Element)?.closest?.('[data-visita], [data-sonido]');
  if (propio && !(e instanceof KeyboardEvent && !/^(Enter| )$/.test(e.key))) return;
  if (e instanceof KeyboardEvent && /^(Shift|Control|Alt|Meta|CapsLock|Audio|Media)/.test(e.key)) return;
  detener();
};
for (const tipo of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(tipo, gesto, { capture: true, passive: true });
document.addEventListener('astro:before-preparation', () => { if (!navegando) detener(); });
