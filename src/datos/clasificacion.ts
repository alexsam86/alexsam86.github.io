import type { TextoEnDosIdiomas } from './perfil';

/** Las tres formas de filtrar lo que hice. Un proyecto o una mención puede estar en varias de cada una. */
export const areas = ['desarrollo', 'datos', 'arquitectura', 'qa', 'devops', 'gestion'] as const;
export const tipos = ['web', 'escritorio', 'movil', 'juegos'] as const;
export const lenguajes = ['C#', 'Python', 'SQL', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Luau'] as const;

export type Area = (typeof areas)[number];
export type Tipo = (typeof tipos)[number];
export type Lenguaje = (typeof lenguajes)[number];

/** Algo que hice y se cuenta en pocas palabras, sin ficha propia. */
export interface Mencion {
  identificador: string;
  anio: string;
  /** Lo que se lee en la lista. El nombre completo va con la explicación. */
  corto: TextoEnDosIdiomas;
  nombre: TextoEnDosIdiomas;
  relato: TextoEnDosIdiomas;
  herramientas: string[];
  /** La primera es la principal: pone el ícono. */
  areas: Area[];
  tipos: Tipo[];
  lenguajes: Lenguaje[];
}
