// Carrusel con lente, en WebGL y sin librerías.
//
// El centro es cristal plano: la portada se ve tal cual. Hacia los lados el cristal se curva:
// pinza la imagen, la vuelve a abrir, la repite en espejo y separa sus colores. Al mismo tiempo
// la imagen se deshace en puntos sobre la misma cuadrícula de la página.
// La lámina del centro se inclina hacia el puntero. El primer clic pide al asistente que cuente
// el proyecto y el segundo lo abre.
import { springValue } from 'motion';
import { alEntrar, reducido } from './pagina';
import { sonidos } from './sonido';
import { contarProyecto, escena as asistente } from './asistente';

const VERTICE = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

const FRAGMENTO = `#version 300 es
precision highp float;
uniform vec2 lado, raton, origen, giro;  // px CSS; giro en radianes
uniform float dpr, pos, total, ancho, alto, salto, borde, vel, entrada, nivel, encima;
uniform sampler2D atlas;
uniform float cols, filas;
out vec4 sale;

float caja(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

// De un punto de la pantalla al punto de la tira que se ve a través del cristal.
// k es la longitud de onda: cada color se dobla un poco distinto.
vec2 cristal(vec2 p, float k, float v) {
  float m = lado.x * .5, w = m * (1. - borde);
  float x = sign(p.x) * (abs(p.x) - max(0., v) * w + w * (v - (.52 + .16 * k) * v * v));
  float h = 1. - .17 * smoothstep(0., .45, v) + (.55 + .2 * k) * v * v * v;
  return vec2(v > 0. ? x : p.x, p.y / h);
}

vec4 portada(vec2 q, float v) {
  float n = q.x / salto + pos;
  float i = round(n);
  vec2 l = vec2((n - i) * salto, q.y), hondo = vec2(0.);
  // La del centro es una lámina de verdad: gira en perspectiva y la imagen queda más honda que el canto.
  if (i == round(pos)) {
    l /= 1. + encima * .025;
    vec2 g = giro * (1. - smoothstep(0., .35, v)), s = l;
    for (int k = 0; k < 3; k++) { float z = -s.x * sin(g.y) + s.y * sin(g.x); s = l * (1. - z / 1000.) / vec2(cos(g.y), cos(g.x)); }
    l = s; hondo = vec2(-g.y, g.x) * .11;
  }
  vec2 b = vec2(ancho, alto) * .5;
  float d = caja(l, b, 18.);
  float a = 1. - smoothstep(-.7, .7, d);
  if (a <= 0.) return vec4(0.);
  float id = mod(i, total);
  vec2 uv = (l / vec2(ancho, alto) + hondo) * (1. - .05 * encima) + .5;
  uv = clamp(uv, .004, .996);
  vec2 celda = vec2(mod(id, cols), floor(id / cols));
  vec3 c = textureLod(atlas, (celda + uv) / vec2(cols, filas), nivel + v * 2.5).rgb;
  // Canto de cristal: tenue, y encendido cerca del puntero.
  float canto = smoothstep(-2.2, -.6, d);
  float luz = .24 + v * .5 + encima * exp(-length(q - raton) / 170.);
  c += canto * luz * vec3(1., .95, .8);
  // Reflejo en banda sobre la portada, según el puntero.
  float banda = dot(l / b, vec2(.86, .5)) - (raton.x / b.x) * .9;
  float b1 = 1. - smoothstep(0., .02, abs(banda) - .13), b2 = 1. - smoothstep(0., .02, abs(banda - .27) - .035);
  float grano = 1. - smoothstep(.9, 1.6, length(mod(l, 7.) - 3.5));
  float cola = smoothstep(-.62, -.12, banda) * (1. - step(-.12, banda));
  c += encima * (b1 * .085 + b2 * .05 + grano * (b1 * .3 + cola * cola * .3)) * vec3(1., .95, .82);
  return vec4(c, 1.) * a;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, lado.y * dpr - gl_FragCoord.y) / dpr;
  vec2 p = px - lado * .5;
  float m = lado.x * .5;
  float u = abs(p.x) / m;
  float v0 = clamp((u - borde) / (1. - borde), 0., 1.);
  float PASO = 22. / 3.;

  vec4 suma = vec4(0.); vec3 pesos = vec3(0.);
  for (int j = 0; j < 7; j++) {
    float k = float(j) / 3. - 1.;                     // -1 rojo, 0 verde, 1 azul
    vec3 w = max(vec3(0.), 1. - abs(k - vec3(-.62, 0., .62)) * 1.1);
    // Los puntos de cada color se separan hacia los lados.
    vec2 g = px + vec2(sign(p.x) * k * v0 * v0 * 5., 0.) - vec2(vel * k * 2.5, 0.);
    vec2 centro = (floor((g - origen) / PASO) + .5) * PASO + origen;
    vec2 pc = centro - lado * .5;
    float vc = clamp((abs(pc.x) / m - borde) / (1. - borde), 0., 1.);
    float trama = smoothstep(.2, .95, vc);
    float frente = clamp(entrada * 2.6 - (centro.x / lado.x + centro.y / lado.y) * .8, 0., 1.);
    // Fuera de la trama los círculos son tan grandes que no se distinguen: es la imagen entera.
    float lleno = frente * (1. - trama);
    vec4 fina = portada(cristal(p, k, v0), v0);
    vec4 gruesa = portada(cristal(pc, k, vc), vc + .25);
    float brillo = dot(gruesa.rgb, vec3(.3, .59, .11));
    float r = PASO * mix((.13 + .42 * sqrt(clamp(brillo, 0., 1.))) * min(1., frente * 2.), .78, lleno * lleno);
    float disco = 1. - smoothstep(r - .55, r + .55, length(g - centro));
    vec4 c = mix(gruesa * vec4(vec3(1.15 + vc * .7), 1.), fina, smoothstep(.25, .9, lleno));
    c *= disco;
    suma.rgb += c.rgb * w; suma.a += c.a / 7.; pesos += w;
  }
  vec3 c = suma.rgb / pesos;
  float fin = 1. - smoothstep(mix(.86, .95, step(lado.x, 700.)), 1., u);
  sale = vec4(c, max(suma.a, max(c.r, max(c.g, c.b)))) * fin;
}`;

const FUENTE = '"Source Serif 4 Variable", Georgia';

/** Portada de puntos para los proyectos que no tienen captura. */
function dibujar(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, titulo: string) {
  const paso = 13, cols = Math.floor(w / paso), filas = Math.floor(h / paso);
  const m = document.createElement('canvas');
  m.width = cols * 8; m.height = filas * 8;
  const t = m.getContext('2d')!;
  t.fillStyle = '#fff'; t.font = `600 100px ${FUENTE}`;
  const letra = titulo[0];
  t.font = `600 ${Math.floor(m.height * .92)}px ${FUENTE}`;
  const b = t.measureText(letra);
  t.fillText(letra, m.width / 2 + (b.actualBoundingBoxLeft - b.actualBoundingBoxRight) / 2, m.height / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2);
  const f = document.createElement('canvas');
  f.width = cols; f.height = filas;
  const s = f.getContext('2d', { willReadFrequently: true })!;
  s.imageSmoothingQuality = 'high'; s.drawImage(m, 0, 0, cols, filas);
  const d = s.getImageData(0, 0, cols, filas).data;
  c.fillStyle = '#161410'; c.fillRect(x, y, w, h);
  for (let i = 0; i < cols * filas; i++) {
    const l = d[i * 4 + 3] / 255;
    c.fillStyle = l > .1 ? '#fbe9b4' : '#4a4537';
    c.beginPath(); c.arc(x + ((i % cols) + .5) * (w / cols), y + (Math.floor(i / cols) + .5) * (h / filas), 1.7 + l * 4, 0, 6.2832); c.fill();
  }
}

alEntrar((senal) => {
  const raiz = document.querySelector<HTMLElement>('[data-carrusel]');
  if (!raiz || reducido()) return;
  const escena = raiz.querySelector<HTMLElement>('[data-escena]')!, lienzo = escena.querySelector('canvas')!;
  const gl = lienzo.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const fichas = [...raiz.querySelectorAll<HTMLElement>('[data-ficha]')], N = fichas.length;
  const marcas = [...raiz.querySelectorAll('.posicion i')];

  const pieza = (tipo: number, codigo: string) => { const s = gl.createShader(tipo)!; gl.shaderSource(s, codigo); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, pieza(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(prog, pieza(gl.FRAGMENT_SHADER, FRAGMENTO));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const lugares = new Map<string, WebGLUniformLocation | null>();
  const u = (n: string, ...v: number[]) => {
    if (!lugares.has(n)) lugares.set(n, gl.getUniformLocation(prog, n));
    if (v.length === 1) gl.uniform1f(lugares.get(n)!, v[0]); else gl.uniform2f(lugares.get(n)!, v[0], v[1]);
  };
  raiz.classList.add('con-lente');

  /* Todas las portadas en una sola textura. */
  const CW = 1024, CH = 640, cols = Math.ceil(Math.sqrt(N)), filas = Math.ceil(N / cols);
  const hoja = document.createElement('canvas');
  hoja.width = CW * cols; hoja.height = CH * filas;
  const c = hoja.getContext('2d')!;
  c.fillStyle = '#161410'; c.fillRect(0, 0, hoja.width, hoja.height);
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  const subir = () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hoja);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  let cargadas = false, entrada = 0, visible = false;
  Promise.all(fichas.map(async (f, i) => {
    const x = (i % cols) * CW, y = Math.floor(i / cols) * CH;
    try {
      if (!f.dataset.portada) throw 0;
      const img = new Image(); img.src = f.dataset.portada; await img.decode();
      const k = Math.max(CW / img.width, CH / img.height), w = img.width * k, h = img.height * k;
      c.save(); c.beginPath(); c.rect(x, y, CW, CH); c.clip();
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, x + (CW - w) / 2, y + (CH - h) / 2, w, h); c.restore();
    } catch { await document.fonts.load(`600 40px ${FUENTE}`, f.dataset.titulo); dibujar(c, x, y, CW, CH, f.dataset.titulo!); }
  })).then(() => { if (senal.aborted) return; subir(); cargadas = true; seguir(); });

  /* Medidas */
  let W = 0, H = 0, ancho = 0, alto = 0, salto = 0, dpr = 1;
  const medir = () => {
    W = escena.clientWidth; H = escena.clientHeight;
    if (!W) return;
    dpr = Math.min(devicePixelRatio || 1, W > 1700 ? 1.5 : 2);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    ancho = Math.min(W * (W < 700 ? .67 : .37), H * .78 * 1.6, 680); alto = ancho / 1.6;
    salto = ancho * (W < 700 ? 1.07 : 1.15);
    seguir();
  };
  const talla = new ResizeObserver(medir); talla.observe(escena);

  /* Movimiento: `pos` es la portada que está en el centro y puede tener decimales. */
  let pos = 0, meta = 0, vel = 0, actual = 0, arrastre: { x: number; pos: number; id: number; movido: boolean } | null = null;
  const raton = { x: 0, y: 0, sobre: 0, meta: 0 };
  const muelle = { stiffness: 170, damping: 17, mass: .7 };
  const gx = springValue(0, muelle), gy = springValue(0, muelle);
  let quietos = true;
  gx.on('change', () => { quietos = false; seguir(); }); gy.on('change', () => { quietos = false; seguir(); });
  let marcha = false, previo = 0;
  const seguir = () => { if (!marcha && visible && cargadas) { marcha = true; previo = performance.now(); requestAnimationFrame(cuadro); } };
  const mod = (n: number) => ((n % N) + N) % N;

  function cuadro(ahora: number) {
    if (senal.aborted) return;
    const dt = Math.min(.05, (ahora - previo) / 1000 || .016); previo = ahora;
    const antes = pos;
    if (arrastre) pos += (meta - pos) * Math.min(1, dt * 22);
    else { vel += ((meta - pos) * 70 - vel * 13) * dt; pos += vel * dt; }
    const v = (pos - antes) / dt;
    if (arrastre) vel = v;
    entrada = Math.min(1, entrada + dt / 1.5);
    raton.sobre += (raton.meta - raton.sobre) * Math.min(1, dt * 8);
    const cual = mod(Math.round(pos));
    if (cual !== actual) { fichas[actual].classList.remove('activa'); marcas[actual].classList.remove('activa'); actual = cual; fichas[cual].classList.add('activa'); marcas[cual].classList.add('activa'); sonidos.paso(); }

    // La cuadrícula de puntos coincide con la de la página, que está fija a la ventana.
    const r = escena.getBoundingClientRect();
    u('lado', W, H); u('dpr', dpr); u('pos', pos); u('total', N); u('ancho', ancho); u('alto', alto); u('salto', salto);
    u('borde', Math.min(.9, ancho / W + (W < 700 ? .02 : .06)) - Math.min(.12, Math.abs(v) * .025));
    u('vel', Math.max(-3, Math.min(3, v))); u('entrada', entrada * entrada * (3 - 2 * entrada));
    u('nivel', Math.max(0, Math.log2(CW / (ancho * dpr)) - .5)); u('cols', cols); u('filas', filas);
    u('raton', raton.x, raton.y); u('encima', raton.sobre); u('giro', gx.get() as number, gy.get() as number);
    u('origen', -(((r.left % 22) + 22) % 22), 0);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);

    const parado = !arrastre && Math.abs(vel) < .0008 && Math.abs(meta - pos) < .0004 && entrada === 1 && Math.abs(raton.meta - raton.sobre) < .004 && quietos;
    quietos = true;
    marcha = visible && !parado;
    if (marcha) requestAnimationFrame(cuadro);
  }
  const ver = new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.documentElement.classList.contains('portada'); if (visible) seguir(); }, { threshold: .15 });
  ver.observe(escena);
  // Con la portada delante no dibuja: vuelve a comprobarlo cuando se retira.
  document.addEventListener('portada:fin', () => { ver.unobserve(escena); ver.observe(escena); }, { signal: senal });

  // El proyecto que se ha contado. Otro clic sobre él lo abre.
  const abrir = raiz.querySelector<HTMLElement>('[data-abrir]')!;
  let contado = '';
  const marcar = (s: string) => { contado = s; raiz.classList.toggle('contado', !!s); abrir.tabIndex = s ? 0 : -1; };
  const enlace = () => fichas[mod(Math.round(meta))].querySelector<HTMLAnchorElement>('a')!;
  const elegir = () => {
    const f = fichas[mod(Math.round(meta))], s = f.dataset.ficha!;
    if (contado === s) { enlace().click(); return; }
    // En pantallas anchas se pone junto al texto; si no, junto al título de la sección.
    const junto = innerWidth >= 1240 ? f.querySelector<HTMLElement>('.ancla') : document.querySelector<HTMLElement>('[data-guia="proyectos"]');
    if (contarProyecto(s, junto)) marcar(s); else enlace().click();
  };
  abrir.addEventListener('click', () => enlace().click());
  const ir = (n: number) => { if (contado && mod(n) !== mod(Math.round(meta))) { marcar(''); asistente.parar(); } meta = n; seguir(); };

  raiz.querySelectorAll<HTMLElement>('[data-paso]').forEach((b) => b.addEventListener('click', () => ir(Math.round(meta) + Number(b.dataset.paso))));
  raiz.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') ir(Math.round(meta) - 1);
    else if (e.key === 'ArrowRight') ir(Math.round(meta) + 1);
  });

  const lugar = (e: PointerEvent) => { const r = escena.getBoundingClientRect(); return { x: e.clientX - r.left - W / 2, y: e.clientY - r.top - H / 2 }; };
  const central = (q: { x: number; y: number }) => Math.abs(q.x) < ancho / 2 && Math.abs(q.y) < alto / 2;
  escena.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    arrastre = { x: e.clientX, pos: meta = pos, id: e.pointerId, movido: false };
    seguir();
  });
  escena.addEventListener('pointermove', (e) => {
    const q = lugar(e);
    if (e.pointerType !== 'touch') {
      const dentro = central(q) && !arrastre?.movido;
      Object.assign(raton, q); raton.meta = dentro ? 1 : 0;
      gx.set(dentro ? (-q.y / alto) * .2 : 0); gy.set(dentro ? (q.x / ancho) * .24 : 0);
      escena.classList.toggle('sobre', central(q) && !arrastre?.movido);
    }
    if (arrastre) {
      const d = e.clientX - arrastre.x;
      if (!arrastre.movido && Math.abs(d) > 6) { arrastre.movido = true; escena.setPointerCapture(arrastre.id); escena.classList.add('arrastrando'); }
      if (arrastre.movido) meta = arrastre.pos - d / salto;
    }
    seguir();
  });
  const soltar = (e: PointerEvent) => {
    if (!arrastre) return;
    const { movido, pos: desde } = arrastre; arrastre = null;
    escena.classList.remove('arrastrando');
    if (movido) {
      sonidos.suelta();
      // Un gesto corto basta para pasar a la siguiente.
      const salida = Math.round(desde), d = meta - desde;
      let n = Math.round(meta + Math.max(-1, Math.min(1, vel * .2)));
      if (n === salida && Math.abs(d) > .09) n += Math.sign(d);
      ir(n); return;
    }
    if (e.type !== 'pointerup') { ir(Math.round(pos)); return; }
    const q = lugar(e);
    if (central(q)) { meta = Math.round(pos); sonidos.clic(); elegir(); }
    else ir(Math.round(pos) + Math.sign(q.x));
  };
  escena.addEventListener('pointerup', soltar); escena.addEventListener('pointercancel', soltar);
  escena.addEventListener('pointerleave', () => { raton.meta = 0; gx.set(0); gy.set(0); seguir(); });
  let rueda = 0;
  escena.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (performance.now() - rueda < 380 || Math.abs(e.deltaX) < 8) return;
    rueda = performance.now(); ir(Math.round(meta) + Math.sign(e.deltaX));
  }, { passive: false });

  senal.addEventListener('abort', () => { talla.disconnect(); ver.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); });
});
