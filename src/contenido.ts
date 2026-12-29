import { getCollection, type CollectionEntry } from 'astro:content';
import type { Idioma } from './i18n';

// Los borradores solo se ven en local, con `npm run dev`.
const visible = (idioma: Idioma) => ({ id, data }: { id: string; data: { borrador: boolean } }) =>
  id.startsWith(`${idioma}/`) && (import.meta.env.DEV || !data.borrador);

/** «es/freesla» es el archivo; «freesla», su dirección. */
export const slug = (e: { id: string }) => e.id.replace(/^(es|en)\//, '');

export const entradas = async (idioma: Idioma) =>
  (await getCollection('blog', visible(idioma))).sort((a, b) => +b.data.fecha - +a.data.fecha);

/** El blog solo existe si hay algo que leer: menú, inicio, RSS y página aparecen con la primera entrada. */
export const hayBlog = async (idioma: Idioma) => (await entradas(idioma)).length > 0;

export const proyectos = async (idioma: Idioma) =>
  (await getCollection('proyectos', visible(idioma))).sort((a, b) => a.data.orden - b.data.orden);

/** Dirección de la misma pieza en el otro idioma, si está traducida. */
export async function gemela(coleccion: 'blog' | 'proyectos', e: CollectionEntry<'blog'> | CollectionEntry<'proyectos'>) {
  const idioma: Idioma = e.id.startsWith('es/') ? 'es' : 'en';
  const otras = coleccion === 'blog' ? await entradas(idioma === 'es' ? 'en' : 'es') : await proyectos(idioma === 'es' ? 'en' : 'es');
  const clave = e.data.traduccion ?? slug(e);
  const par = otras.find((o) => slug(o) === clave || o.data.traduccion === slug(e));
  return par && slug(par);
}
