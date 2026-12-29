// La escena de entrada: terminal, presentación del asistente y elección de destino.
import { navigate } from 'astro:transitions/client';
import { animate, springValue } from 'motion';
import { TEXTOS, ruta, type Idioma, type Pagina } from '../i18n';
import type { Tema } from '../datos/guion';
import { escena, grande, sinSaludarIdioma } from './asistente';
import { campo } from './campo';
import { alEntrar, guardar } from './pagina';
import { ponerSonido, prepararVoz, sonidos } from './sonido';

const raiz = document.documentElement;
const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ORDEN = 'npm run portfolio';

alEntrar((senal) => {
  const caja = document.querySelector<HTMLElement>('[data-escenario]');
  if (!caja || !raiz.classList.contains('portada')) { campo.oleaje(.3); campo.ventana(null); return; }
  const $ = <T extends HTMLElement>(s: string) => caja.querySelector<T>(s)!;
  raiz.dataset.terminal = 'lista';
  const ventana = $('[data-ventana]'), form = $<HTMLFormElement>('form'), salida = $('[data-salida]'), linea = $('[data-linea]');
  const eco = $('[data-eco]'), orden = $<HTMLInputElement>('[data-orden]'), enviar = $('[data-enviar]');
  const presentacion = $('[data-presentacion]'), frase = $('[data-frase]'), destinos = $('[data-destinos]'), siguiente = $('[data-siguiente]');
  const tactil = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  const en = <K extends keyof HTMLElementEventMap>(el: EventTarget, tipo: K | string, fn: (e: any) => void) => el.addEventListener(tipo, fn, { signal: senal });

  const resto = [...document.body.children].filter((e) => e !== caja && !e.contains(caja) && e.tagName !== 'SCRIPT') as HTMLElement[];
  resto.forEach((e) => { e.inert = true; });

  /* ---------- Idioma ---------- */
  let alTraducir: (() => void) | null = null, alRepetir: (() => void) | null = null;
  const actual = raiz.lang as Idioma;
  // Manda lo que ya eligió; si no, la dirección en inglés; si no, el idioma del sistema. Ante la duda, inglés.
  const sistema = (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2)).find((l) => l === 'es' || l === 'en') as Idioma | undefined;
  let idioma: Idioma = (guardar('localStorage', 'idioma') as Idioma) || (actual === 'en' ? 'en' : sistema ?? 'en');
  const x = () => TEXTOS[idioma].terminal;
  let boton: 'empezar' | 'confirmar' = 'empezar';
  const traducir = () => {
    caja.lang = idioma; escena.idioma(idioma);
    const leer = (o: object, clave: string) => clave.split('.').reduce((v: any, k) => v[k], o) as string;
    caja.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => { e.textContent = leer(x(), e.dataset.t!); });
    caja.querySelectorAll<HTMLElement>('[data-p]').forEach((e) => { e.textContent = leer(TEXTOS[idioma].presentacion, e.dataset.p!); });
    caja.querySelectorAll<HTMLElement>('[data-p-aria]').forEach((e) => e.setAttribute('aria-label', leer(TEXTOS[idioma].presentacion, e.dataset.pAria!)));
    enviar.textContent = x()[boton];
    caja.querySelectorAll<HTMLElement>('[data-lengua]').forEach((e) => e.setAttribute('aria-pressed', String(e.dataset.lengua === idioma)));
    orden.setAttribute('aria-label', x().entrada);
  };
  traducir();
  // Se puede cambiar en cualquier momento, desde la barra de la ventana.
  caja.querySelectorAll<HTMLElement>('[data-lengua]').forEach((b) => en(b, 'click', () => {
    if (idioma === b.dataset.lengua) return;
    idioma = b.dataset.lengua as Idioma; guardar('localStorage', 'idioma', idioma); traducir(); alRepetir?.(); alTraducir?.(); sonidos.tecla();
    if (!linea.hidden && !tecleando) entretener();
  }));

  /* ---------- La ventana flota y se inclina hacia el puntero ---------- */
  let fase: 'terminal' | 'presentacion' | 'fin' = 'terminal';
  escena.hornear($('[data-horno]'));
  campo.oleaje(1); campo.ventana(ventana);
  const muelle = { stiffness: 60, damping: 14, mass: 1 };
  const px = springValue(0, muelle), py = springValue(0, muelle);
  en(window, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType === 'touch' || fase !== 'terminal') return;
    px.set(e.clientX / innerWidth - .5); py.set(e.clientY / innerHeight - .5);
    const r = ventana.getBoundingClientRect();
    ventana.style.setProperty('--mx', `${e.clientX - r.left}px`); ventana.style.setProperty('--my', `${e.clientY - r.top}px`);
    ventana.style.setProperty('--canto', '1');
  });
  const t0 = performance.now();
  const flotar = (ahora: number) => {
    if (senal.aborted || fase !== 'terminal') return;
    const t = (ahora - t0) / 1000, X = px.get() as number, Y = py.get() as number, f = tactil ? .5 : 1;
    const s = ventana.style;
    s.setProperty('--tx', `${(Math.sin(t * .53) * 9 * f - X * 22).toFixed(2)}px`);
    s.setProperty('--ty', `${(Math.sin(t * .81 + 1) * 8 * f - Y * 16).toFixed(2)}px`);
    s.setProperty('--ry', `${(Math.sin(t * .43) * 1.1 * f + X * 7).toFixed(3)}deg`);
    s.setProperty('--rx', `${(Math.cos(t * .61) * .8 * f - Y * 6).toFixed(3)}deg`);
    requestAnimationFrame(flotar);
  };
  requestAnimationFrame(flotar);

  /* ---------- Escribir en la terminal ---------- */
  // Las líneas viejas se van enteras por arriba, como al desplazarse una terminal.
  const recortar = () => { while (salida.childElementCount > 1 && salida.scrollHeight > salida.clientHeight + 1) salida.firstElementChild!.remove(); };
  const imprimir = (texto: string, clase = '') => {
    const l = Object.assign(document.createElement('p'), { className: clase });
    texto.split(/(\*[^*]+\*)/).forEach((trozo) => l.append(trozo.startsWith('*') && trozo.length > 1 ? Object.assign(document.createElement('b'), { textContent: trozo.slice(1, -1) }) : trozo));
    salida.append(l);
    recortar();
    return l;
  };
  const comando = (texto: string) => imprimir(`*portfolio %* ${texto}`, 'orden');

  // Mientras nadie toca nada, la terminal se entretiene sola y siempre vuelve a la misma orden.
  let turno = 0, tecleando = false, usada = false;
  const teclear = async (texto: string, n: number) => {
    for (let i = 1; i <= texto.length; i++) {
      if (n !== turno || senal.aborted) return false;
      eco.textContent = texto.slice(0, i);
      await espera(34 + Math.random() * 60);
    }
    return true;
  };
  const borrar = async (n: number) => {
    while (eco.textContent) {
      if (n !== turno || senal.aborted) return false;
      eco.textContent = eco.textContent.slice(0, -1);
      await espera(22);
    }
    return true;
  };
  const responder = (o: string): boolean | string => {
    const c = o.trim().toLowerCase();
    if (c === '' || /^(npm|pnpm|yarn|bun)( run)? (portfolio|start|dev)$/.test(c)) return true;
    if (/^(exit|quit|skip|salir)$/.test(c)) return 'salir';
    if (c === 'clear') { salida.replaceChildren(); return false; }
    comando(o);
    if (c === 'whoami') imprimir(`samuel gómez, ${x().oficio}`);
    else if (/^ls( |$)/.test(c)) imprimir(caja.dataset.proyectos!);
    else if (/^(help|ayuda|man)/.test(c)) imprimir(x().ayuda);
    else if (/^(stack|npm (ls|list))$/.test(c)) imprimir(x().stack);
    else if (/^(ps|top)( |$)/.test(c)) imprimir(x().ronca);
    else if (/^sudo /.test(c)) imprimir(idioma === 'es' ? 'Buen intento.' : 'Nice try.');
    else imprimir(`${x().desconocido} ${o.trim().split(' ')[0]}`);
    return false;
  };
  const entretener = async () => {
    const n = ++turno;
    await espera(500);
    if (!(await teclear(ORDEN, n))) return;
    const numeros = [() => 'whoami', () => (idioma === 'es' ? 'ls proyectos' : 'ls projects'), () => 'ps aux | grep donut'];
    for (let i = 0; ; i = (i + 1) % numeros.length) {
      await espera(6500);
      if (n !== turno) return;
      // Si nadie dice nada, la orden se lanza sola. Quien ya ha escrito algo va a su ritmo.
      if (!usada && !document.hidden) { alEnviar(); return; }
      if (!(await borrar(n))) return;
      const o = numeros[i]();
      if (!(await teclear(o, n))) return;
      await espera(420);
      if (n !== turno) return;
      eco.textContent = ''; salida.replaceChildren(); responder(o);
      await espera(1100);
      if (n !== turno || !(await teclear(ORDEN, n))) return;
    }
  };
  entretener();
  if (!tactil) orden.focus({ preventScroll: true });
  // Al escribir, manda el visitante. Si lo deja vacío, la terminal vuelve a lo suyo.
  en(orden, 'input', () => {
    usada = true; turno++; tecleando = !!orden.value; eco.textContent = orden.value; sonidos.tecla();
    if (!tecleando) entretener();
  });
  en(ventana, 'pointerup', (e: Event) => { if (!tactil && !linea.hidden && !(e.target as Element)?.closest?.('button') && !getSelection()?.toString()) orden.focus({ preventScroll: true }); });

  /* ---------- Pasos ---------- */
  let alEnviar: () => void = () => {
    const o = tecleando ? orden.value : ORDEN, r = responder(o);
    if (r === true) despegar();
    else if (r === 'salir') saltar();
    else { orden.value = ''; tecleando = false; eco.textContent = ''; entretener(); }
  };
  en(form, 'submit', (e: Event) => { e.preventDefault(); alEnviar(); });

  let sola = false;
  function preguntar<T extends string>(titulo: () => string, opciones: [T, () => string][], inicial: T) {
    return new Promise<T>((resolver) => {
      const f = document.createElement('fieldset');
      const rotulo = Object.assign(document.createElement('legend'), { textContent: `? ${titulo()}` });
      f.append(rotulo);
      opciones.forEach(([valor, texto]) => {
        const l = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'radio', name: 'opcion', value: valor, checked: valor === inicial });
        l.append(i, Object.assign(document.createElement('span'), { textContent: texto() }));
        f.append(l);
      });
      const elegido = () => f.querySelector<HTMLInputElement>('input:checked')!.value as T;
      // Si nadie contesta, sigue en silencio: el sonido solo se pone con permiso.
      const solo = setTimeout(() => { f.querySelector<HTMLInputElement>('input[value="no"]')!.checked = true; sola = true; fin(); }, 5500);
      f.addEventListener('change', () => { clearTimeout(solo); sonidos.tecla(); });
      alTraducir = () => { rotulo.textContent = `? ${titulo()}`; f.querySelectorAll('label span').forEach((e, i) => { e.textContent = opciones[i][1](); }); };
      const fin = () => {
        if (!f.isConnected) return;
        clearTimeout(solo);
        const v = elegido(); alTraducir = null;
        f.replaceWith(imprimir(`*✓* ${titulo()}  ${opciones.find(([k]) => k === v)![1]()}`));
        resolver(v);
      };
      // Con un toque o un clic se elige y se confirma a la vez; con teclado, flechas y Enter.
      f.querySelectorAll('label').forEach((l) => l.addEventListener('pointerup', () => setTimeout(fin, 190)));
      alEnviar = () => fin();
      salida.append(f); recortar();
      f.querySelector<HTMLInputElement>('input:checked')!.focus({ preventScroll: true });
    });
  }

  async function despegar() {
    turno++; alEnviar = () => {};
    linea.hidden = true; salida.replaceChildren();
    campo.onda(innerWidth / 2, innerHeight / 2, 1); sonidos.clic();
    comando(ORDEN);
    await espera(260); imprimir('> portfolio@2.0.0 portfolio\n> astro dev');
    await espera(420);
    if (saliendo) return;
    boton = 'confirmar'; enviar.textContent = x().confirmar;
    const eco = () => `*✓* ${x().idioma}  ${idioma === 'es' ? 'español' : 'english'}`;
    let dicho = imprimir(eco()); alRepetir = () => { const n = imprimir(eco()); dicho.replaceWith(n); dicho = n; };
    await espera(200);
    if (saliendo) return;
    const s = await preguntar(() => x().sonido, [['si', () => x().si], ['no', () => x().no]], guardar('localStorage', 'sonido') === 'no' ? 'no' : 'si');
    if (saliendo) return;
    ponerSonido(s === 'si', !sola); prepararVoz(`intro-${idioma}`); prepararVoz(idioma); caja!.querySelectorAll<HTMLButtonElement>('[data-lengua]').forEach((b) => { b.disabled = true; });
    form.querySelector<HTMLElement>('.enviar')!.hidden = true;
    form.classList.add('cargando');
    for (const [i, texto] of x().cargas.entries()) {
      const l = document.createElement('p'); l.className = 'carga';
      const barra = document.createElement('i'), cifra = document.createElement('span');
      l.append(Object.assign(document.createElement('span'), { textContent: texto }), barra, cifra); salida.append(l); recortar();
      let ultimo = 0;
      await animate(0, 100, { duration: [.55, .7, .8][i], ease: [.4, 0, .2, 1], onUpdate: (v) => {
        barra.style.setProperty('--parte', `${v}%`); cifra.textContent = `${Math.round(v)} %`; escena.acelerar((i + v / 100) / 3);
        if (v - ultimo > 14) { ultimo = v; sonidos.tecla(); }
      } });
      if (saliendo) return;
    }
    sonidos.suelta();
    await espera(260);
    if (!saliendo) presentar();
  }

  /* ---------- Presentación ---------- */
  const pasos = [...caja.querySelectorAll('[data-pasos] i')];
  let avanzar: (() => void) | null = null;
  const o = (...p: Promise<unknown>[]) => Promise.race([...p, new Promise<void>((r) => { avanzar = r; })]);
  const medir = () => { const g = grande(); presentacion.style.setProperty('--r', `${g.r}px`); presentacion.style.setProperty('--cy', `${g.y}px`); };
  en(window, 'resize', medir);

  async function presentar() {
    fase = 'presentacion';
    campo.ventana(null); medir();
    presentacion.hidden = false; caja!.classList.add('presenta');
    caja!.setAttribute('aria-label', TEXTOS[idioma].presentacion.nombre);
    escena.transformar(); campo.onda(innerWidth / 2, innerHeight / 2, 1.2);
    siguiente.focus({ preventScroll: true });
    await o(espera(2500));

    const decir = (tema: Tema) => escena.contar(tema, frase);
    for (const [i, tema] of (['saludo', 'creador', 'puntos'] as Tema[]).entries()) {
      if (saliendo) return;
      pasos.forEach((p, n) => p.classList.toggle('activo', n === i));
      tocado = false;
      const dicho = decir(tema);
      if (tema !== 'puntos') { await o(dicho.then(() => espera(650))); continue; }
      // Espera un rato a que alguien lo toque. Si nadie se anima, sigue.
      const roce = new Promise<void>((r) => { alTocar = r; });
      await o(roce, dicho.then(() => espera(3000)));
      if (tocado && !saliendo) await o(decir('cosquillas').then(() => espera(350)));
      alTocar = null;
    }
    if (saliendo) return;
    pasos.forEach((p, n) => p.classList.toggle('activo', n === 3));
    siguiente.hidden = true; destinos.hidden = false;
    destinos.querySelector<HTMLElement>('button')!.focus({ preventScroll: true });
    // Sin respuesta, lo enseña todo. Si el puntero se mueve o hay teclado, la cuenta vuelve a empezar.
    const todo = destinos.querySelector<HTMLElement>('[data-destino="visita"]')!;
    let cuenta = 0, ultima = 0;
    const contar = () => {
      if (saliendo || performance.now() - ultima < 250) return;
      ultima = performance.now(); clearTimeout(cuenta);
      todo.classList.remove('cuenta'); void todo.offsetWidth; todo.classList.add('cuenta');
      cuenta = window.setTimeout(() => { if (!saliendo) terminar('despierto', 'inicio', true); }, 5000);
    };
    escena.contar('destino', frase).then(() => { contar(); ['pointermove', 'keydown'].forEach((t) => en(window, t, contar)); });
  }
  let tocado = false, alTocar: (() => void) | null = null;
  en($('[data-toque]'), 'click', (e: MouseEvent) => {
    const g = grande();
    escena.tocar(e.detail ? e.clientX : g.x - g.r * .4, e.detail ? e.clientY : g.y - g.r * .3); sonidos.burbuja();
    tocado = true; alTocar?.();
  });
  en(siguiente, 'click', () => { escena.parar(); avanzar?.(); });
  en(destinos, 'click', (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-destino]');
    const d = b?.dataset.destino;
    if (d) terminar('despierto', d === 'visita' ? 'inicio' : d as Pagina, d === 'visita');
  });

  /* ---------- Salida ---------- */
  let saliendo = false;
  const saltar = () => terminar(fase === 'presentacion' ? 'despierto' : 'dormido', 'inicio');
  function terminar(como: 'dormido' | 'despierto', pagina: Pagina, guiada = false) {
    if (saliendo) return;
    const elegido = !destinos.hidden && fase === 'presentacion';
    saliendo = true; turno++; avanzar?.();
    guardar('sessionStorage', 'entrada', '1'); guardar('localStorage', 'idioma', idioma);
    if (fase === 'terminal' && como === 'dormido') ponerSonido(false);
    fase = 'fin';
    escena.parar();
    campo.ventana(null); campo.oleaje(.3); campo.onda(innerWidth / 2, innerHeight * .4, 1.2);
    caja!.classList.add('fuera');
    escena.acompanar(como, guiada ? 'visita' : elegido ? 'contigo' : undefined);
    resto.forEach((e) => { e.inert = false; });
    setTimeout(() => {
      const aqui = idioma === actual && (pagina === 'inicio' || pagina === 'proyectos');
      const guiar = () => { if (guiada) document.dispatchEvent(new Event('visita:empezar')); };
      if (!aqui) { document.addEventListener('astro:page-load', guiar, { once: true }); sinSaludarIdioma(); navigate(pagina === 'proyectos' ? `${ruta(idioma, 'inicio')}#proyectos` : ruta(idioma, pagina)); return; }
      raiz.classList.remove('portada');
      document.dispatchEvent(new Event('portada:fin')); guiar();
      if (pagina === 'proyectos') document.getElementById('proyectos')!.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    }, 380);
  }
  caja.querySelectorAll('[data-saltar]').forEach((b) => en(b, 'click', saltar));
  en(document, 'keydown', (e: KeyboardEvent) => { if (e.key === 'Escape') saltar(); });
});
