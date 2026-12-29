// Detalles que responden al puntero. No se activan en táctil.
// Con «reducir movimiento» no hay inclinación ni desplazamiento.
import { animate, scroll, springValue } from 'motion';
import { dibujarInicial } from './puntos';
import { contarProyecto } from './asistente';
import { alEntrar, reducido } from './pagina';

const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

if (fino) {
  const reticula = document.querySelector<HTMLElement>('.reticula');
  let pendiente = false, x = 0, y = 0;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      reticula?.style.setProperty('--rx', `${x}px`);
      reticula?.style.setProperty('--ry', `${y}px`);
      reticula?.classList.add('activa');
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => reticula?.classList.remove('activa'));

}

alEntrar((senal) => {
  if (!fino) return;
  // La luz del botón entra por donde entra el puntero y lo sigue con un muelle corto.
  for (const b of document.querySelectorAll<HTMLElement>('.boton')) {
    const muelle = { stiffness: 420, damping: 34, mass: .5 };
    const bx = springValue(50, muelle), by = springValue(50, muelle);
    bx.on('change', (v: number) => b.style.setProperty('--bx', `${v.toFixed(2)}%`));
    by.on('change', (v: number) => b.style.setProperty('--by', `${v.toFixed(2)}%`));
    const lugar = (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
    };
    // Imán: el botón se deja llevar un poco hacia el puntero.
    const ix = springValue(0, { stiffness: 260, damping: 16, mass: .6 }), iy = springValue(0, { stiffness: 260, damping: 16, mass: .6 });
    if (!reducido()) {
      ix.on('change', (v: number) => b.style.setProperty('--imx', `${v.toFixed(2)}px`));
      iy.on('change', (v: number) => b.style.setProperty('--imy', `${v.toFixed(2)}px`));
      b.addEventListener('pointermove', (e) => { const [x, y] = lugar(e); ix.set((x - 50) * .13); iy.set((y - 50) * .11); }, { passive: true });
      b.addEventListener('pointerleave', () => { ix.set(0); iy.set(0); });
    }
    b.addEventListener('pointerenter', (e) => { const [x, y] = lugar(e); bx.jump(x); by.jump(y); });
    b.addEventListener('pointermove', (e) => { const [x, y] = lugar(e); bx.set(x); by.set(y); }, { passive: true });
  }

  for (const t of document.querySelectorAll<HTMLElement>('[data-tarjeta]')) {
    const lamina = t.querySelector<HTMLElement>('.lamina');
    if (!lamina) continue;
    const muelle = { stiffness: 170, damping: 17, mass: .7 };
    const px = springValue(.5, muelle), py = springValue(.5, muelle);
    if (!reducido()) {
      px.on('change', (v: number) => lamina.style.setProperty('--px', v.toFixed(4)));
      py.on('change', (v: number) => lamina.style.setProperty('--py', v.toFixed(4)));
    }
    t.addEventListener('pointermove', (e) => {
      // Se mide la ficha, que no se inclina, para que el giro no tiemble.
      const r = t.getBoundingClientRect(), alto = lamina.offsetHeight;
      px.set((e.clientX - r.left) / r.width);
      py.set(Math.min(1, (e.clientY - r.top) / alto));
    }, { passive: true });
    t.addEventListener('pointerleave', () => { px.set(.5); py.set(.5); });
  }
});

// Iniciales en puntos de los proyectos sin captura.
alEntrar((senal) => {
  const medida = new ResizeObserver((todas) => todas.forEach(({ target }) => {
    const caja = target as HTMLElement, w = caja.clientWidth, h = caja.clientHeight;
    if (!w) return;
    const lienzo = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = w * dpr; lienzo.height = h * dpr;
    dibujarInicial(lienzo.getContext('2d')!, 0, 0, lienzo.width, lienzo.height, caja.dataset.inicial!, Math.max(6, Math.min(9, w / 72)) * dpr).then(() => { if (!senal.aborted) caja.replaceChildren(lienzo); });
  }));
  document.querySelectorAll('[data-inicial]').forEach((e) => medida.observe(e));
  return () => medida.disconnect();
});

// Un clic en la captura y el asistente cuenta el proyecto; otro, y se abre. El título, el teclado
// y abrir en otra pestaña van directos a la página.
alEntrar((senal) => {
  const cartas = [...document.querySelectorAll<HTMLElement>('[data-tarjeta]')];
  for (const c of cartas) {
    c.addEventListener('click', (e) => {
      const r = c.querySelector('.lamina')?.getBoundingClientRect();
      if (!r || !e.detail || e.metaKey || e.ctrlKey || e.shiftKey || e.clientY > r.bottom || c.classList.contains('contado')) return;
      if (!contarProyecto(c.dataset.slug!, c.querySelector<HTMLElement>('.ancla'))) return;
      e.preventDefault(); e.stopPropagation();
      cartas.forEach((o) => o.classList.toggle('contado', o === c));
    }, { signal: senal, capture: true });
  }
});

// Las dos columnas del muro avanzan a distinta velocidad al desplazarse.
alEntrar((senal) => {
  if (reducido() || !matchMedia('(min-width: 801px)').matches) return;
  document.querySelectorAll<HTMLElement>('.muro > .pieza').forEach((p, i) => {
    const recorrido = i % 3 === 1 ? 64 : 18;
    senal.addEventListener('abort', scroll(animate(p, { y: [recorrido, -recorrido] }, { ease: 'linear' }), { target: p, offset: ['start end', 'end start'] }));
  });
});
