// Carga en esqueleto. Un frente de luz recorre la pantalla de arriba a la izquierda a abajo
// a la derecha y cambia cada línea del esqueleto por su contenido.
// La clase «anima» la pone un script en <head>; no aparece con «reducir movimiento» ni al volver atrás.
import { animate, inView } from 'motion';
import { alEntrar, guardar } from './pagina';

const raiz = document.documentElement;
const RAIZ2 = Math.SQRT2;
const TEXTO = 'h1, h2, h3, h4, p, time, li, dt, dd, pre, blockquote';
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Contornos de las líneas de texto, botones e imágenes, en coordenadas del bloque. */
function contornos(bloque: HTMLElement) {
  const base = bloque.getBoundingClientRect();
  const trazos: string[] = [];
  const caja = (x: number, y: number, w: number, h: number, r: number) => {
    if (w < 2 || h < 2 || y + base.top > innerHeight + 200) return;
    r = Math.min(r, w / 2, h / 2);
    trazos.push(`M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`);
  };
  const entera = (e: Element, r: number) => {
    const b = e.getBoundingClientRect();
    caja(b.left - base.left, b.top - base.top, b.width, b.height, r);
  };
  bloque.querySelectorAll('.lamina').forEach((e) => entera(e, 14));
  bloque.querySelectorAll('.boton').forEach((e) => entera(e, 8));

  const textos = [...(bloque.matches(TEXTO) ? [bloque] : []), ...bloque.querySelectorAll<HTMLElement>(TEXTO)]
    .filter((e) => !e.querySelector(TEXTO) && !e.closest('.boton'));
  for (const e of textos) {
    const rango = document.createRange();
    rango.selectNodeContents(e);
    // Un renglón puede venir en varios trozos (enlaces, negritas): se juntan por altura.
    const lineas: { l: number; r: number; t: number; b: number }[] = [];
    for (const c of rango.getClientRects()) {
      if (!c.width) continue;
      const igual = lineas.find((v) => Math.abs((v.t + v.b) / 2 - (c.top + c.bottom) / 2) < c.height / 2);
      if (igual) { igual.l = Math.min(igual.l, c.left); igual.r = Math.max(igual.r, c.right); }
      else lineas.push({ l: c.left, r: c.right, t: c.top, b: c.bottom });
    }
    for (const v of lineas) {
      const alto = v.b - v.t;
      caja(v.l - base.left, v.t - base.top + alto * .24, v.r - v.l, alto * .52, 5);
    }
  }
  return trazos.join('');
}

function ponerEsqueleto(bloque: HTMLElement) {
  const padre = bloque.parentElement!;
  if (getComputedStyle(padre).position === 'static') padre.style.position = 'relative';
  const b = bloque.getBoundingClientRect(), p = padre.getBoundingClientRect();
  const hueso = document.createElement('div');
  hueso.className = 'esqueleto';
  hueso.setAttribute('aria-hidden', 'true');
  hueso.style.cssText = `left:${b.left - p.left}px;top:${b.top - p.top}px;width:${b.width}px;height:${b.height}px`;
  hueso.style.clipPath = `path("${contornos(bloque)}")`;
  padre.append(hueso);
  return hueso;
}

const frente = (e: HTMLElement, px: number) => e.style.setProperty('--frente', `${px}px`);

function terminar(bloque: HTMLElement, hueso: HTMLElement) {
  bloque.classList.add('lista');
  bloque.style.removeProperty('--frente');
  hueso.remove();
}

/** Si el bloque tiene una captura, el esqueleto espera a que haya llegado de verdad. */
const imagenes = (bloque: HTMLElement) => Promise.race([
  Promise.all([...bloque.querySelectorAll('img')].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })),
  espera(3000),
]);

async function iniciar(senal: AbortSignal) {
  await Promise.race([document.fonts.ready, espera(700)]);
  if (senal.aborted) return;
  const bloques = [...document.querySelectorAll<HTMLElement>('[data-carga]')];
  const visibles = bloques.filter((b) => { const r = b.getBoundingClientRect(); return r.top < innerHeight - 40 && r.bottom > 0; });

  // La primera página se toma su tiempo; las siguientes van más rápido.
  const primera = !guardar('sessionStorage', 'vista');
  guardar('sessionStorage', 'vista', '1');

  // Lo visible comparte un único frente que cruza toda la pantalla.
  const piezas = visibles.map((b) => {
    const r = b.getBoundingClientRect();
    return { b, hueso: ponerEsqueleto(b), d: (r.left + r.top) / RAIZ2 };
  });
  if (piezas.length) {
    const desde = Math.max(0, Math.min(...piezas.map((p) => p.d)));
    animate(desde, (innerWidth + innerHeight) / RAIZ2 + 200, {
      duration: primera ? 1.15 : .7, delay: primera ? .32 : .1, ease: [.45, .05, .35, 1],
      onUpdate: (v) => piezas.forEach((p) => { frente(p.b, v - p.d); frente(p.hueso, v - p.d); }),
      onComplete: () => piezas.forEach((p) => terminar(p.b, p.hueso)),
    });
  }

  // El resto se carga al llegar a cada bloque.
  for (const b of bloques.filter((x) => !visibles.includes(x))) {
    const dejar = inView(b, () => {
      const hueso = ponerEsqueleto(b);
      const lados = Math.min(b.offsetWidth, innerWidth) + Math.min(b.offsetHeight, innerHeight);
      imagenes(b).then(() => animate(0, lados / RAIZ2 + 200, {
        duration: .85, delay: .12, ease: [.45, .05, .35, 1],
        onUpdate: (v) => { frente(b, v); frente(hueso, v); },
        onComplete: () => terminar(b, hueso),
      }));
    }, { margin: '0px 0px -70px 0px' });
    senal.addEventListener('abort', dejar);
  }
}

alEntrar((senal) => {
  raiz.dataset.motor = 'listo';
  if (!raiz.classList.contains('anima')) return;
  const empezar = () => iniciar(senal).catch((e) => { console.error(e); raiz.classList.remove('anima'); });
  // Si está la terminal de inicio, el contenido se carga cuando se retira.
  if (raiz.classList.contains('portada')) document.addEventListener('portada:fin', empezar, { once: true, signal: senal });
  else empezar();
});
