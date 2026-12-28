import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { entradas, slug } from '../contenido';
import { ruta, t, type Idioma } from '../i18n';

export const canal = (idioma: Idioma) => async (ctx: APIContext) =>
  rss({
    title: t(idioma).blog.rss,
    description: t(idioma).blog.descripcion,
    site: ctx.site!,
    customData: `<language>${idioma}</language>`,
    items: (await entradas(idioma)).map((e) => ({
      title: e.data.titulo, description: e.data.resumen, pubDate: e.data.fecha, link: ruta(idioma, 'blog', slug(e)),
    })),
  });
