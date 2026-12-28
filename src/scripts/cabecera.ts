import { scroll } from 'motion';
import { alEntrar, guardar } from './pagina';
import { alCambiarSonido, ponerSonido, sonidos, suena } from './sonido';

const pintar = (v: boolean) => {
  const b = document.querySelector<HTMLElement>('[data-sonido]');
  if (!b) return;
  b.setAttribute('aria-pressed', String(v));
  b.setAttribute('aria-label', (v ? b.dataset.no : b.dataset.si)!);
  b.title = b.getAttribute('aria-label')!;
};
alCambiarSonido(pintar);

alEntrar((signal) => {
  const barra = document.querySelector('[data-cabecera]');
  let antes = scrollY;
  signal.addEventListener('abort', scroll((_: number, info: any) => {
    const y = info.y.current, d = y - antes;
    if (Math.abs(d) < 6) return;
    barra?.classList.toggle('apartada', d > 0 && y > 160);
    antes = y;
  }));
  pintar(suena());
  document.querySelector('[data-sonido]')?.addEventListener('click', () => {
    ponerSonido(!suena());
    setTimeout(sonidos.suelta, 60);
  }, { signal });
  document.querySelector('[data-idioma]')?.addEventListener('click', (e) => guardar('localStorage', 'idioma', (e.currentTarget as HTMLElement).dataset.idioma!), { signal });
});
