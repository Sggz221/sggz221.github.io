import { scroll } from 'motion';
import { REFLEXION } from '../datos/guion';
import type { Idioma } from '../i18n';
import { escena } from './asistente';
import { campo } from './campo';
import { alEntrar, mando, reducido } from './pagina';

alEntrar((senal) => {
  const caja = document.querySelector<HTMLElement>('[data-karaoke]');
  if (!caja || reducido()) return;
  caja.classList.add('viva');
  const idioma = document.documentElement.lang as Idioma;
  const versos = [...caja.querySelectorAll<HTMLElement>('[data-verso]')].map((v) => [...v.querySelectorAll('span')]);
  const frases = REFLEXION[idioma];
  // Cada palabra ocupa un trozo del total según sus letras, y un momento de la voz.
  const letras = frases.map((f) => f.texto.length), total = letras.reduce((a, b) => a + b);
  const palabras = versos.flatMap((spans, i) => {
    let n = 0;
    const antes = letras.slice(0, i).reduce((a, b) => a + b, 0), [de, a] = frases[i].tramo;
    return spans.map((el) => {
      const largo = el.textContent!.length, x0 = n / letras[i], x1 = (n + largo) / letras[i];
      n += largo + 1;
      return { el, d0: (antes + x0 * letras[i]) / total, d1: (antes + x1 * letras[i]) / total, t0: de + (a - de) * x0 * .97, t1: de + (a - de) * x1 * .97 };
    });
  });
  const inicio = frases[0].tramo[0], fin = frases.at(-1)!.tramo[1];
  let avance = 0, dentro = false, contada = false, arranque = 0, hablado = 0, marcha = 0, visto = -1;

  // La palabra se llena con lo que vaya por delante: la voz o el desplazamiento.
  const pintar = () => {
    marcha = 0;
    if (arranque) hablado = Math.min(fin, inicio + (performance.now() - arranque) / 1000);
    let llenas = 0;
    for (const p of palabras) {
      const v = Math.max((avance - p.d0) / (p.d1 - p.d0), hablado ? (hablado - p.t0) / (p.t1 - p.t0) : 0);
      const q = Math.max(0, Math.min(1, v));
      if (q === 1) llenas++;
      p.el.style.setProperty('--p', `${(q * 101).toFixed(1)}%`);
    }
    caja.classList.toggle('dicho', llenas === palabras.length);
    if (arranque && hablado < fin) seguir();
  };
  const seguir = () => { marcha ||= requestAnimationFrame(pintar); };

  let pausa = 0;
  const cambiar = (v: boolean) => {
    if (v === dentro) return;
    dentro = v; clearTimeout(pausa);
    // Quien solo pasa por aquí de camino a otra sección no la activa.
    if (v) { pausa = window.setTimeout(entrar, 280); return; }
    campo.oleaje(.3); escena.recitar(false);
    if (arranque && hablado < fin) { escena.parar(); arranque = 0; }
  };
  const entrar = () => {
    campo.oleaje(.75); escena.recitar(true);
    if (contada) return;
    escena.narrar([inicio, fin]).then((suena) => {
      // En la visita guiada las palabras avanzan solas aunque no haya voz.
      if (!(suena || mando.guiada) || senal.aborted || !dentro) return;
      contada = true; arranque = performance.now(); seguir();
    });
  };
  const parar = scroll((p: number) => {
    if (document.documentElement.classList.contains('portada')) return;
    // El primer tramo deja sitio a que la voz arranque; el último, a leerlo entero.
    avance = Math.max(0, Math.min(1, (p - .1) / .7));
    cambiar(p > .02 && p < .985);
    if (avance !== visto) { visto = avance; seguir(); }
  }, { target: caja, offset: ['start start', 'end end'] });
  senal.addEventListener('abort', () => { parar(); clearTimeout(pausa); cancelAnimationFrame(marcha); if (dentro) { escena.recitar(false); if (hablado < fin) escena.parar(); } });
});
