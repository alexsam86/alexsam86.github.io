import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { areas, lenguajes, tipos } from './datos/clasificacion';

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
      nota: textoEnDosIdiomas.optional(),
      /** Lo que hice antes de llegar a este proyecto, en una frase. Se lee en la ficha. */
      antes: textoEnDosIdiomas.optional(),
      /** De dónde viene, paso a paso. El último es el proyecto como está hoy. */
      historia: z.array(z.object({ cuando: textoEnDosIdiomas, nombre: textoEnDosIdiomas, relato: textoEnDosIdiomas })).default([]),
      tecnologias: z.array(z.string()).min(1),
      /** Para los filtros: qué parte del trabajo muestra, qué clase de proyecto es y con qué lenguajes se hizo. */
      areas: z.array(z.enum(areas)).min(1),
      tipos: z.array(z.enum(tipos)).min(1),
      lenguajes: z.array(z.enum(lenguajes)).min(1),
      /** Colores de la ficha, tomados del propio proyecto. Si son claros, lleva otros para el modo oscuro. */
      fondo: z.string(),
      tinta: z.string(),
      noche: z.object({ fondo: z.string(), tinta: z.string() }).optional(),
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
