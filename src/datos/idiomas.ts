export const IDIOMAS = ['es', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];

const rutaBase = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Agrega la ruta base, para que los enlaces funcionen también en una subcarpeta. */
export const rutaInterna = (ruta: string): string => `${rutaBase}/${ruta.replace(/^\//, '')}`;

export const rutaDeInicio = (idioma: Idioma): string => rutaInterna(idioma === 'es' ? '' : 'en/');

export const rutaDeProyecto = (idioma: Idioma, identificador: string): string =>
  rutaInterna(idioma === 'es' ? `proyectos/${identificador}/` : `en/projects/${identificador}/`);

export const otroIdioma = (idioma: Idioma): Idioma => (idioma === 'es' ? 'en' : 'es');
