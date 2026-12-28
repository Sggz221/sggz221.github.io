import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '{es,en}/*.md', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    resumen: z.string(),
    fecha: z.coerce.date(),
    borrador: z.boolean().default(false),
    // Nombre del archivo equivalente en el otro idioma, si no se llama igual.
    traduccion: z.string().optional(),
  }),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '{es,en}/*.md', base: './src/content/proyectos' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      resumen: z.string(),
      periodo: z.string(),
      papel: z.string(),
      stack: z.array(z.string()),
      imagen: image().optional(),
      imagenAlt: z.string().default(''),
      web: z.url().optional(),
      codigo: z.array(z.object({ nombre: z.string(), url: z.url() })).default([]),
      enCurso: z.boolean().default(false),
      destacado: z.boolean().default(false),
      orden: z.number().default(99),
      borrador: z.boolean().default(false),
      traduccion: z.string().optional(),
    }),
});

export const collections = { blog, proyectos };
