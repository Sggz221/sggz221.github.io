import { getCollection } from 'astro:content';

// Los borradores solo se ven en local, con `npm run dev`.
const visible = ({ data }: { data: { borrador: boolean } }) => import.meta.env.DEV || !data.borrador;

export const entradas = async () =>
  (await getCollection('blog', visible)).sort((a, b) => +b.data.fecha - +a.data.fecha);

export const proyectos = async () =>
  (await getCollection('proyectos', visible)).sort((a, b) => a.data.orden - b.data.orden);
