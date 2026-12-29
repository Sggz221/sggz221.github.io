import { alEntrar, reducido } from './pagina';
import { escena } from './asistente';
import { campo } from './campo';
import { sonidos } from './sonido';

const raiz = document.documentElement;

alEntrar((senal) => {
  const caja = document.querySelector<HTMLDialogElement>('[data-indice]')!, abre = document.querySelector<HTMLElement>('[data-abrir-indice]')!;
  const tambor = caja.querySelector<HTMLElement>('[data-tambor]')!, cara = caja.querySelector<HTMLElement>('[data-recamaras]')!;
  const items = [...caja.querySelectorAll('li')], enlaces = items.map((l) => l.querySelector('a')!), balas = [...cara.children];
  const N = items.length, quieto = reducido(), o = { signal: senal };
  const oleaje = () => campo.oleaje(.3);
  if (quieto) caja.classList.add('lista');

  let pos = 0, meta = 0, vel = 0, marcha = 0, previo = 0, central = -1;
  const mod = (n: number) => ((n % N) + N) % N;
  const colocar = () => {
    const alto = enlaces[0].offsetHeight, radio = alto * 1.95;
    items.forEach((l, i) => {
      let d = mod(i - pos); if (d > N / 2) d -= N;
      const a = d * .56, lejos = Math.abs(d), s = 1 - Math.min(1, lejos) * .2;
      l.style.transform = `translate3d(0, ${(Math.sin(Math.max(-1.57, Math.min(1.57, a))) * radio).toFixed(1)}px, ${((Math.cos(Math.min(1.57, Math.abs(a))) - 1) * radio).toFixed(1)}px) rotateX(${(-a * 32).toFixed(2)}deg) scale(${s.toFixed(3)})`;
      l.style.opacity = String(Math.max(0, Math.min(1, 2.75 - lejos)) * (lejos < .5 ? 1 : .8));
      l.style.visibility = lejos > 2.7 ? 'hidden' : 'visible';
      l.style.zIndex = String(20 - Math.round(lejos * 4));
    });
    cara.style.setProperty('--giro', `${(.25 - pos / N).toFixed(4)}turn`);
    const c = mod(Math.round(pos));
    if (c !== central) {
      if (central >= 0) { items[central].classList.remove('central'); balas[central].classList.remove('cargada'); sonidos.tambor(); }
      central = c; items[c].classList.add('central'); balas[c].classList.add('cargada');
      campo.ventana(enlaces[c]);
    }
  };
  // Muelle seco y con un pequeño rebote: gira, encaja y se para.
  const cuadro = (ahora: number) => {
    const dt = Math.min(.034, (ahora - previo) / 1000 || .016); previo = ahora;
    if (!tirando) for (let i = 0; i < 2; i++) { vel += ((meta - pos) * 260 - vel * 21) * dt / 2; pos += vel * dt / 2; }
    colocar();
    marcha = caja.open && (tirando || Math.abs(vel) > .002 || Math.abs(meta - pos) > .001) ? requestAnimationFrame(cuadro) : 0;
  };
  const seguir = () => { if (!marcha) { previo = performance.now(); marcha = requestAnimationFrame(cuadro); } };
  const ir = (n: number, enfocar = true) => {
    meta = n; seguir();
    if (enfocar) enlaces[mod(n)].focus({ preventScroll: true });
  };
  /** Camino más corto hasta una entrada. */
  const cercana = (i: number) => { let d = mod(i - meta); if (d > N / 2) d -= N; return Math.round(meta + d); };

  const cerrar = () => { if (caja.open) caja.close(); };
  abre.addEventListener('click', () => {
    caja.showModal(); raiz.classList.add('con-indice'); abre.setAttribute('aria-expanded', 'true');
    escena.parar(); campo.oleaje(1); sonidos.suelta();
    const aqui = Math.max(0, enlaces.findIndex((a) => a.hasAttribute('aria-current')));
    if (quieto) { enlaces[aqui].focus(); return; }
    // Entra girando, como al cerrar el tambor de un golpe.
    central = -1; pos = aqui - 3; meta = aqui; vel = 0; colocar(); ir(aqui);
  }, o);
  caja.addEventListener('close', () => {
    raiz.classList.remove('con-indice'); abre.setAttribute('aria-expanded', 'false');
    campo.ventana(null); oleaje(); abre.focus({ preventScroll: true });
  }, o);
  caja.querySelector('[data-cerrar-indice]')!.addEventListener('click', cerrar, o);
  senal.addEventListener('abort', () => { cancelAnimationFrame(marcha); campo.ventana(null); });

  let tirando = false;
  enlaces.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (!quieto && i !== mod(Math.round(meta))) {
      // Una entrada lateral primero gira hasta el centro y después se abre.
      e.preventDefault(); ir(cercana(i)); setTimeout(() => { if (caja.open) a.click(); }, 330); return;
    }
    cerrar();
  }, o));
  if (quieto) return;

  enlaces.forEach((a, i) => a.addEventListener('focus', () => { if (i !== mod(Math.round(meta))) ir(cercana(i), false); }, o));
  caja.addEventListener('keydown', (e) => {
    const paso = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (paso) { e.preventDefault(); ir(Math.round(meta) + paso); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); ir(cercana(e.key === 'Home' ? 0 : N - 1)); }
  }, o);
  // Rueda: un golpe, una entrada. En trackpad, según lo que se arrastre.
  let suma = 0, ultima = 0;
  caja.addEventListener('wheel', (e) => {
    e.preventDefault();
    const ahora = performance.now();
    if (ahora - ultima > 220) suma = 0;
    ultima = ahora;
    suma += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(suma) > 55) { ir(Math.round(meta) + Math.sign(suma)); suma = 0; }
  }, { passive: false, signal: senal });
  let y0 = 0, p0 = 0, movido = false, yPrevia = 0, tPrevio = 0, impulso = 0;
  tambor.addEventListener('pointerdown', (e) => { if (!e.button) { y0 = yPrevia = e.clientY; tPrevio = e.timeStamp; p0 = pos; movido = false; impulso = 0; } }, o);
  tambor.addEventListener('pointermove', (e) => {
    if (!(e.buttons & 1)) return;
    if (!movido && Math.abs(e.clientY - y0) > 7) { movido = true; tirando = true; tambor.setPointerCapture(e.pointerId); }
    if (!movido) return;
    pos = p0 - (e.clientY - y0) / (enlaces[0].offsetHeight * 1.05);
    impulso = -(e.clientY - yPrevia) / Math.max(8, e.timeStamp - tPrevio); yPrevia = e.clientY; tPrevio = e.timeStamp;
    seguir();
  }, o);
  const soltar = () => { if (!tirando) return; tirando = false; ir(Math.round(pos + Math.max(-3, Math.min(3, impulso * 1.6)))); };
  tambor.addEventListener('pointerup', soltar, o); tambor.addEventListener('pointercancel', soltar, o);
  tambor.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } else if (!(e.target as Element).closest('a')) cerrar(); }, { capture: true, signal: senal });
  tambor.addEventListener('dragstart', (e) => e.preventDefault(), o);
  addEventListener('resize', () => { if (caja.open) colocar(); }, o);
});
