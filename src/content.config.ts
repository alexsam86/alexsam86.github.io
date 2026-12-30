import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Todo texto visible va en los dos idiomas: si falta uno, la compilación avisa. */
const textoEnDosIdiomas = z.object({ es: z.string().min(1), en: z.string().min(1) });
const listaEnDosIdiomas = z.object({ es: z.array(z.string()).min(1), en: z.array(z.string()).min(1) });

const proyectos = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/contenido/proyectos' }),
  schema: ({ image }) =>
    z.object({
      orden: z.number(),
      titulo: textoEnDosIdiomas,
      anio: textoEnDosIdiomas,
      /** Lo que se lee en el mosaico antes de agrandar la ficha: pocas palabras. */
      bajada: textoEnDosIdiomas,
      resumen: textoEnDosIdiomas,
      queResuelve: textoEnDosIdiomas,
      queIncluye: listaEnDosIdiomas,
      decisiones: listaEnDosIdiomas,
      /** Qué usa y para qué. Las primeras se muestran al agrandar la ficha, así que van de más a menos importante. */
      herramientas: z.array(z.object({ nombre: textoEnDosIdiomas, para: textoEnDosIdiomas })).min(4),
      /** Cómo se usa, paso a paso. */
      recorrido: listaEnDosIdiomas,
      flujo: z.array(z.object({ nombre: textoEnDosIdiomas, detalle: textoEnDosIdiomas })).min(2),
      estado: textoEnDosIdiomas,
      usoDeInteligenciaArtificial: textoEnDosIdiomas.optional(),
      nota: textoEnDosIdiomas.optional(),
      tecnologias: z.array(z.string()).min(1),
      /** Con qué lenguajes aparece al filtrar. */
      lenguajes: z.array(z.enum(['C#', 'Python', 'SQL', 'JavaScript', 'TypeScript', 'Java', 'Luau'])).min(1),
      /** Colores de la ficha, tomados del propio proyecto. */
      fondo: z.string(),
      tinta: z.string(),
      /** Cómo se muestran las capturas en el mosaico. */
      disposicion: z.enum(['pantalla', 'celulares', 'escena']),
      /** Agrega el diagrama del modelo de datos sobre las capturas. */
      diagrama: z.enum(['estrella']).optional(),
      capturas: z
        .array(z.object({ archivo: image(), descripcion: textoEnDosIdiomas, vertical: z.boolean().default(false) }))
        .default([]),
      enlaces: z.object({ demo: z.string().optional(), codigo: z.url().optional() }).default({}),
    }),
});

export const collections = { proyectos };
