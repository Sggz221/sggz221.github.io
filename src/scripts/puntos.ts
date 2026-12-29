// Portada de puntos con la inicial del título, para los proyectos sin captura.
const FUENTE = '"Source Serif 4 Variable", Georgia';
export async function dibujarInicial(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, titulo: string, paso = 13) {
  await document.fonts.load(`600 40px ${FUENTE}`, titulo);
  const cols = Math.floor(w / paso), filas = Math.floor(h / paso);
  const m = document.createElement('canvas');
  m.width = cols * 8; m.height = filas * 8;
  const t = m.getContext('2d')!, letra = titulo[0];
  t.fillStyle = '#fff'; t.font = `600 ${Math.floor(Math.min(m.height * .92, m.width * 1.05))}px ${FUENTE}`;
  const b = t.measureText(letra);
  t.fillText(letra, m.width / 2 + (b.actualBoundingBoxLeft - b.actualBoundingBoxRight) / 2, m.height / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2);
  const f = document.createElement('canvas');
  f.width = cols; f.height = filas;
  const s = f.getContext('2d', { willReadFrequently: true })!;
  s.imageSmoothingQuality = 'high'; s.drawImage(m, 0, 0, cols, filas);
  const d = s.getImageData(0, 0, cols, filas).data, k = paso / 13;
  c.fillStyle = '#161410'; c.fillRect(x, y, w, h);
  for (let i = 0; i < cols * filas; i++) {
    const l = d[i * 4 + 3] / 255;
    c.fillStyle = l > .1 ? '#fbe9b4' : '#4a4537';
    c.beginPath(); c.arc(x + ((i % cols) + .5) * (w / cols), y + (Math.floor(i / cols) + .5) * (h / filas), (1.7 + l * 4) * k, 0, 6.2832); c.fill();
  }
}
