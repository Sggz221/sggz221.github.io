// Con la navegación sin recarga los módulos se ejecutan una sola vez.
// Esto llama a `fn` al entrar en cada página y a su limpieza al salir.
export function alEntrar(fn: (senal: AbortSignal) => void | (() => void)) {
  let control: AbortController | undefined;
  document.addEventListener('astro:page-load', () => {
    control = new AbortController();
    const limpiar = fn(control.signal);
    if (limpiar) control.signal.addEventListener('abort', limpiar);
  });
  document.addEventListener('astro:before-swap', () => control?.abort());
}
export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const guardar = (almacen: 'localStorage' | 'sessionStorage', clave: string, valor?: string) => {
  try {
    if (valor === undefined) return window[almacen].getItem(clave);
    window[almacen].setItem(clave, valor);
  } catch { /* sin almacenamiento */ }
  return null;
};

/** Lo que la visita guiada necesita de cada página, sin tener que importar sus módulos. */
export const mando: { guiada: boolean; carrusel?: { total: number; mostrar(i: number): void; contar(i: number): Promise<void> } } = { guiada: false };
