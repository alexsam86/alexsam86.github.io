import { getCollection, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

export async function obtenerProyectos(): Promise<Proyecto[]> {
  const proyectos = await getCollection('proyectos');
  return proyectos.sort((primero, segundo) => primero.data.orden - segundo.data.orden);
}
