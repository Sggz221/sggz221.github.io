import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITIO } from '../config';
import { entradas } from '../contenido';

export const GET = async (ctx: APIContext) =>
  rss({
    title: `Blog de ${SITIO.nombre}`,
    description: SITIO.descripcion,
    site: ctx.site!,
    customData: '<language>es</language>',
    items: (await entradas()).map((e) => ({
      title: e.data.titulo, description: e.data.resumen, pubDate: e.data.fecha, link: `/blog/${e.id}/`,
    })),
  });
