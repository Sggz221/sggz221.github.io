// Detalles que responden al puntero. No se activan en táctil.
// Con «reducir movimiento» quedan los brillos, sin inclinación ni paralaje.
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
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

  for (const t of document.querySelectorAll<HTMLElement>('[data-tarjeta]')) {
    // Se mide el contenedor, que no se inclina, para que el giro no tiemble.
    t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.setProperty('--x', `${px * 100}%`);
      t.style.setProperty('--y', `${py * 100}%`);
      if (reducido) return;
      t.style.setProperty('--gy', `${(px - .5) * 2.4}deg`);
      t.style.setProperty('--gx', `${(.5 - py) * 2.4}deg`);
      t.style.setProperty('--mx', `${(.5 - px) * 10}px`);
      t.style.setProperty('--my', `${(.5 - py) * 10}px`);
    }, { passive: true });
    t.addEventListener('pointerleave', () => {
      for (const v of ['--gx', '--gy', '--mx', '--my']) t.style.removeProperty(v);
    });
  }
}
