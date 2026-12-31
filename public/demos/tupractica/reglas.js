/** Las reglas del sitio, sin nada de pantalla. Son las mismas de la versión en Django, con los datos en la memoria de la pestaña. */
import { ANUNCIOS, EMPRESAS, ESTUDIANTES, HABILIDADES, POSTULACIONES } from './datos.js';

export const REGIONES = {
  arica: 'Arica y Parinacota', tarapaca: 'Tarapacá', antofagasta: 'Antofagasta', atacama: 'Atacama', coquimbo: 'Coquimbo', valparaiso: 'Valparaíso',
  metropolitana: 'Metropolitana', ohiggins: "O'Higgins", maule: 'Maule', nuble: 'Ñuble', biobio: 'Biobío', araucania: 'La Araucanía',
  los_rios: 'Los Ríos', los_lagos: 'Los Lagos', aysen: 'Aysén', magallanes: 'Magallanes',
};
export const MODALIDADES = { presencial: 'Presencial', hibrida: 'Híbrida', remota: 'Remota' };
export const ESTADOS = { pendiente: 'En revisión', aprobada: 'Aprobada', rechazada: 'No seleccionada' };
export const ORDENES = { compatibilidad: 'Mejor calce', fecha: 'Más recientes', pago: 'Mejor pagadas' };
export const habilidades = [...HABILIDADES].sort((primera, segunda) => primera.localeCompare(segunda, 'es'));

export class ErrorDeFormulario extends Error {
  constructor(errores) {
    super('Revisa los campos marcados.');
    this.errores = errores;
  }
}

const MILISEGUNDOS_POR_DIA = 86_400_000;
const sumarDias = (dias) => new Date(Date.now() + dias * MILISEGUNDOS_POR_DIA);
const escribirFecha = (fecha) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
export const hoy = () => escribirFecha(new Date());

/** Compara dos listas de habilidades. Cada habilidad pedida vale lo mismo. */
export function calcularCompatibilidad(pedidas, propias) {
  const tiene = pedidas.filter((habilidad) => propias.includes(habilidad));
  const falta = pedidas.filter((habilidad) => !propias.includes(habilidad));
  return { porcentaje: pedidas.length ? Math.round((100 * tiene.length) / pedidas.length) : 100, tiene, falta };
}

const empresas = EMPRESAS.map((empresa, posicion) => ({ ...empresa, identificador: posicion + 1, correo: `empresa${posicion + 1}@tupractica.example` }));
const estudiantes = ESTUDIANTES.map((estudiante, posicion) => ({
  ...estudiante, identificador: posicion + 1, correo: `estudiante${posicion + 1}@tupractica.example`, presentacion: '', curriculum: `CV ${estudiante.nombre} ${estudiante.apellido}.pdf`,
}));
const anuncios = ANUNCIOS.map(({ diasParaElCierre, empresa, ...anuncio }, posicion) => ({
  ...anuncio, identificador: posicion + 1, empresa: empresas[empresa], abierto: true,
  fechaPublicacion: sumarDias(-posicion - 9), fechaCierre: escribirFecha(sumarDias(diasParaElCierre)),
}));
const postulaciones = POSTULACIONES.map(({ estudiante, anuncio, diasAtras, ...postulacion }, posicion) => ({
  ...postulacion, identificador: posicion + 1, estudiante: estudiantes[estudiante], anuncio: anuncios[anuncio],
  compatibilidad: calcularCompatibilidad(anuncios[anuncio].habilidades, estudiantes[estudiante].habilidades).porcentaje,
  fecha: sumarDias(-diasAtras), fechaRespuesta: postulacion.estado === 'pendiente' ? null : sumarDias(2 - diasAtras),
}));

/** Correos que mandaría el sitio. En la prueba solo se pueden leer aquí. */
export const correosEnviados = [];

export const primeraEmpresa = empresas[0];
export const primerEstudiante = estudiantes[0];

export const estaVigente = (anuncio) => anuncio.abierto && anuncio.fechaCierre >= hoy();
export const buscarAnuncio = (identificador) => anuncios.find((anuncio) => anuncio.identificador === Number(identificador));
const masNuevosPrimero = (lista) => [...lista].sort((primero, segundo) => segundo.fechaPublicacion - primero.fechaPublicacion);
export const listarVigentes = () => masNuevosPrimero(anuncios.filter(estaVigente));
export const listarPostulaciones = (anuncio) => postulaciones.filter((postulacion) => postulacion.anuncio === anuncio);
export const contarVacantesLibres = (anuncio) =>
  Math.max(0, anuncio.vacantes - listarPostulaciones(anuncio).filter((postulacion) => postulacion.estado === 'aprobada').length);
export const buscarPostulacion = (anuncio, estudiante) => postulaciones.find((postulacion) => postulacion.anuncio === anuncio && postulacion.estudiante === estudiante);
export const listarPostulacionesDe = (estudiante) =>
  postulaciones.filter((postulacion) => postulacion.estudiante === estudiante).sort((primera, segunda) => segunda.fecha - primera.fecha);

const normalizar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function buscarAnuncios({ texto = '', region = '', modalidad = [], pagada = false, orden = '' }, estudiante) {
  const propias = estudiante?.habilidades ?? [];
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  const encontrados = listarVigentes()
    .filter((anuncio) => {
      const dondeBuscar = normalizar([anuncio.titulo, anuncio.empresa.nombre, ...anuncio.habilidades].join(' | '));
      return palabras.every((palabra) => dondeBuscar.includes(palabra))
        // Una práctica remota sirve desde cualquier región.
        && (!region || anuncio.region === region || anuncio.modalidad === 'remota')
        && (modalidad.length === 0 || modalidad.includes(anuncio.modalidad))
        && (!pagada || anuncio.pagoMensual > 0);
    })
    .map((anuncio) => ({
      anuncio,
      calce: propias.length ? calcularCompatibilidad(anuncio.habilidades, propias) : null,
      yaPostulo: Boolean(estudiante && buscarPostulacion(anuncio, estudiante)),
    }));
  const ordenElegido = orden || (propias.length ? 'compatibilidad' : 'fecha');
  if (ordenElegido === 'compatibilidad' && propias.length) encontrados.sort((primero, segundo) => segundo.calce.porcentaje - primero.calce.porcentaje);
  if (ordenElegido === 'pago') encontrados.sort((primero, segundo) => segundo.anuncio.pagoMensual - primero.anuncio.pagoMensual);
  return { encontrados, orden: ordenElegido };
}

/** Devuelve el aviso para la persona. */
export function postular(anuncio, estudiante, mensaje) {
  if (!estaVigente(anuncio)) return { tipo: 'error', texto: 'Este anuncio ya cerró.' };
  if (mensaje.length > 600) return { tipo: 'error', texto: 'El mensaje puede tener hasta 600 letras.' };
  if (buscarPostulacion(anuncio, estudiante)) return { tipo: 'info', texto: 'Ya habías postulado a esta práctica.' };
  const postulacion = {
    identificador: postulaciones.length + 1, anuncio, estudiante, mensaje, estado: 'pendiente', fecha: new Date(), fechaRespuesta: null,
    // Se guarda el valor del momento: si después cambia el perfil, la empresa sigue viendo con qué postuló.
    compatibilidad: calcularCompatibilidad(anuncio.habilidades, estudiante.habilidades).porcentaje,
  };
  postulaciones.push(postulacion);
  correosEnviados.push({ clase: 'recibida', para: anuncio.empresa.correo, asunto: `${estudiante.nombre} ${estudiante.apellido} postuló a ${anuncio.titulo}`, postulacion });
  return { tipo: 'success', texto: `Postulaste a ${anuncio.titulo}. Te avisaremos por correo cuando respondan.`, postulo: true };
}

export function responder(identificador, respuesta, empresa) {
  const postulacion = postulaciones.find((una) => una.identificador === Number(identificador) && una.anuncio.empresa === empresa);
  if (!postulacion) return { tipo: 'error', texto: 'Esa postulación no es de tu empresa.' };
  if (postulacion.estado !== 'pendiente') return { tipo: 'info', texto: 'Esa postulación ya tenía respuesta.' };
  if (respuesta === 'aprobada' && contarVacantesLibres(postulacion.anuncio) === 0) {
    return { tipo: 'error', texto: 'Ya llenaste todas las vacantes. Edita el anuncio si necesitas más.' };
  }
  postulacion.estado = respuesta;
  postulacion.fechaRespuesta = new Date();
  correosEnviados.push({
    clase: 'respuesta', para: postulacion.estudiante.correo, postulacion,
    asunto: respuesta === 'aprobada' ? `Te aprobaron para ${postulacion.anuncio.titulo}` : `Respuesta a tu postulación en ${postulacion.anuncio.empresa.nombre}`,
  });
  return { tipo: 'success', texto: `Listo. Le avisamos por correo a ${postulacion.estudiante.nombre}.` };
}

export const listarAnunciosDe = (empresa) =>
  masNuevosPrimero(anuncios.filter((anuncio) => anuncio.empresa === empresa)).map((anuncio) => {
    const recibidas = listarPostulaciones(anuncio);
    const contar = (estado) => recibidas.filter((postulacion) => postulacion.estado === estado).length;
    return { anuncio, total: recibidas.length, pendientes: contar('pendiente'), aprobadas: contar('aprobada') };
  });

// ---------- Formularios ----------

const exigirTextos = (datos, largos) => {
  const errores = {};
  for (const [campo, largo] of Object.entries(largos)) {
    if (!datos[campo]) errores[campo] = 'Este campo es obligatorio.';
    else if (datos[campo].length > largo) errores[campo] = `Puede tener hasta ${largo} letras.`;
  }
  return errores;
};

function exigirEntero(errores, datos, campo, minimo, maximo) {
  const valor = Number(datos[campo]);
  if (datos[campo] === '' || !Number.isInteger(valor)) errores[campo] = 'Escribe un número entero.';
  else if (valor < minimo) errores[campo] = `El mínimo es ${minimo}.`;
  else if (valor > maximo) errores[campo] = `El máximo es ${maximo}.`;
}

export function guardarAnuncio(datos, empresa, anuncio = null) {
  const errores = exigirTextos(datos, { titulo: 80, descripcion: 1500 });
  exigirEntero(errores, datos, 'horas', 80, 960);
  exigirEntero(errores, datos, 'vacantes', 1, 30);
  exigirEntero(errores, datos, 'pagoMensual', 0, 9_999_999);
  if (!datos.fechaCierre) errores.fechaCierre = 'Elige una fecha.';
  else if (datos.fechaCierre < hoy()) errores.fechaCierre = 'La fecha de cierre ya pasó.';
  if (datos.habilidades.length === 0) errores.habilidades = 'Elige al menos una.';
  else if (datos.habilidades.length > 8) errores.habilidades = 'Elige hasta 8: pide solo lo que de verdad se necesita.';
  if (Object.keys(errores).length) throw new ErrorDeFormulario(errores);
  const guardado = anuncio ?? { identificador: anuncios.length + 1, empresa, abierto: true, fechaPublicacion: new Date() };
  Object.assign(guardado, datos, { horas: Number(datos.horas), vacantes: Number(datos.vacantes), pagoMensual: Number(datos.pagoMensual) });
  if (!anuncio) anuncios.push(guardado);
  return guardado;
}

export function guardarPerfil(datos, estudiante) {
  const errores = exigirTextos(datos, { carrera: 80, institucion: 80 });
  if (datos.presentacion.length > 500) errores.presentacion = 'Puede tener hasta 500 letras.';
  if (datos.curriculum === 'invalido') errores.curriculum = 'Sube el currículum en PDF.';
  if (Object.keys(errores).length) throw new ErrorDeFormulario(errores);
  const { curriculum, ...resto } = datos;
  Object.assign(estudiante, resto, curriculum ? { curriculum } : {});
}

export function crearCuenta(tipo, datos) {
  const errores = exigirTextos(datos, tipo === 'estudiante'
    ? { nombre: 40, apellido: 40, correo: 80, carrera: 80, institucion: 80 }
    : { nombre: 40, apellido: 40, correo: 80, nombreEmpresa: 80, rubro: 60 });
  const correo = datos.correo.toLowerCase();
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) errores.correo = 'Escribe un correo válido.';
  else if ([...empresas, ...estudiantes].some((cuenta) => cuenta.correo === correo)) errores.correo = 'Ya hay una cuenta con ese correo.';
  if (Object.keys(errores).length) throw new ErrorDeFormulario(errores);
  if (tipo === 'estudiante') {
    const { nombre, apellido, carrera, institucion, region } = datos;
    estudiantes.push({ identificador: estudiantes.length + 1, nombre, apellido, correo, carrera, institucion, region, presentacion: '', habilidades: [], curriculum: '' });
    return estudiantes.at(-1);
  }
  empresas.push({ identificador: empresas.length + 1, nombre: datos.nombreEmpresa, rubro: datos.rubro, region: datos.region, descripcion: '', correo });
  return empresas.at(-1);
}
