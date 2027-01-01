import { getCollection, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

/** Los colores propios del proyecto, de día y de noche. Van en `style` junto a la clase `color-propio`. */
export function coloresDe({ data: { fondo, tinta, noche } }: Proyecto): string {
  return `--fondo-de-dia:${fondo};--tinta-de-dia:${tinta};--fondo-de-noche:${noche?.fondo ?? fondo};--tinta-de-noche:${noche?.tinta ?? tinta}`;
}

export async function obtenerProyectos(): Promise<Proyecto[]> {
  const proyectos = await getCollection('proyectos');
  return proyectos.sort((primero, segundo) => primero.data.orden - segundo.data.orden);
}
