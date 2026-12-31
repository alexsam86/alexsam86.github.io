/** Compara cada oferta con los criterios y le pone puntaje. Versión en JavaScript de filtros.py. */
import { normalizar, terminosPresentes } from './analisis.js';

export const SIN_INDICAR = 'Sin indicar';
const OTRO_IDIOMA = 'Otro / no detectado';

/** El perfil con que parte el programa: junior y trainee en .NET, Python y SQL. */
export const criteriosIniciales = () => ({
  puestos: ['Desarrollador .NET', 'Desarrollador C#', 'Desarrollador Python', 'Desarrollador Junior', 'Programador Junior', 'Desarrollador Trainee', 'Analista Programador'],
  palabrasDeBusqueda: ['Desarrollador Django'],
  requeridasAlguna: ['C#', '.NET', 'Python', 'Django', 'SQL', 'API', 'Git', 'programación', 'programador', 'programadora', 'desarrollador', 'desarrolladora', 'desarrolladores', 'developer', 'desarrollo de software'],
  excluirEnTitulo: ['Senior', 'Sr', 'Semi Senior', 'Ssr', 'Lead', 'Líder', 'Jefe', 'Jefa', 'Gerente', 'Head', 'Manager', 'Director', 'Arquitecto', 'Docente', 'Profesor'],
  ubicaciones: ['Santiago', 'Región Metropolitana', 'Chile', 'Remoto'],
  modalidades: ['Remoto', 'Híbrido', 'Presencial', SIN_INDICAR],
  aniosMaximos: 2,
  niveles: ['Práctica/Trainee', 'Junior', SIN_INDICAR],
  idiomas: ['Español', OTRO_IDIOMA],
  excluirInglesAvanzado: true,
  habilidades: ['C#', '.NET', '.NET Framework', 'SQL Server', 'SQL', 'Python', 'Django', 'API', 'REST', 'Git', 'GitHub', 'Visual Studio', 'Bases de datos'],
  minimoDeHabilidades: 1,
  salarioMinimo: 0,
  diasMaximos: 30,
  soloConCorreo: false,
});

/** «Empresa Andes S.A.» y «Empresa Andes Ltda.» son la misma. */
export const normalizarEmpresa = (nombre) =>
  normalizar(nombre).replace(/(?<![a-z0-9])(s\.?\s?a\.?|spa|ltda\.?|limitada|s\.?p\.?a\.?|e\.?i\.?r\.?l\.?|inc\.?|llc|chile)(?![a-z0-9])/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();

export const formatearSueldo = (oferta) => {
  const montos = [...new Set([oferta.salarioMinimo, oferta.salarioMaximo])].filter((monto) => monto !== null);
  return montos.length ? montos.map((monto) => `$${monto.toLocaleString('es-CL')}`).join(' a ') : '';
};

/** Devuelve el motivo para descartarla, o el puntaje: cuanto más alto, mejor encaja. */
export function evaluarOferta(oferta, criterios) {
  const rechazar = (motivo) => ({ motivo });
  const titulo = normalizar(oferta.titulo);

  const excluidas = terminosPresentes(titulo, criterios.excluirEnTitulo);
  if (excluidas.length) return rechazar(`título contiene: ${excluidas.join(', ')}`);

  const presentes = terminosPresentes(oferta.texto, criterios.requeridasAlguna);
  if (criterios.requeridasAlguna.length && !presentes.length) return rechazar('no contiene ninguna de las palabras opcionales');

  const modalidad = oferta.modalidad || SIN_INDICAR;
  if (criterios.modalidades.length && !criterios.modalidades.includes(modalidad)) return rechazar(`modalidad ${modalidad}`);

  if (criterios.ubicaciones.length) {
    const lugar = normalizar([oferta.ubicacion, oferta.modalidad, oferta.titulo, oferta.descripcion.slice(0, 800)].join(' '));
    const aceptaRemoto = criterios.ubicaciones.some((ubicacion) => ['remoto', 'remote', 'teletrabajo'].includes(normalizar(ubicacion)));
    if (!terminosPresentes(lugar, criterios.ubicaciones).length && !(aceptaRemoto && oferta.modalidad === 'Remoto')) return rechazar(`ubicación: ${oferta.ubicacion || 'no indicada'}`);
  }

  const anios = oferta.aniosDeExperiencia;
  if (criterios.aniosMaximos !== null && anios !== null && anios > criterios.aniosMaximos) return rechazar(`pide ${anios} años de experiencia`);

  const nivel = oferta.nivel || SIN_INDICAR;
  if (criterios.niveles.length && !criterios.niveles.includes(nivel)) return rechazar(`nivel ${nivel}`);

  const idioma = ['Español', 'Inglés'].includes(oferta.idioma) ? oferta.idioma : OTRO_IDIOMA;
  if (criterios.idiomas.length && !criterios.idiomas.includes(idioma)) return rechazar(`idioma ${idioma}`);
  if (criterios.excluirInglesAvanzado && oferta.pideInglesAvanzado) return rechazar('pide inglés avanzado');

  const coincidentes = terminosPresentes(oferta.texto, criterios.habilidades);
  if (coincidentes.length < criterios.minimoDeHabilidades) return rechazar(`solo coincide en ${coincidentes.length} habilidades`);

  const sueldo = Math.max(oferta.salarioMinimo ?? 0, oferta.salarioMaximo ?? 0);
  if (criterios.salarioMinimo > 0 && sueldo > 0 && sueldo < criterios.salarioMinimo) return rechazar(`salario bajo (${formatearSueldo(oferta)})`);

  if (criterios.diasMaximos && oferta.diasAtras > criterios.diasMaximos) return rechazar(`publicada hace ${oferta.diasAtras} días`);
  if (criterios.soloConCorreo && !oferta.correos.length) return rechazar('no publica correo para postular');

  const desglose = [
    ['El título es uno de los puestos que buscas', terminosPresentes(titulo, criterios.puestos).length ? 15 : 0],
    [`${coincidentes.length} de tus habilidades`, 8 * coincidentes.length],
    [`${presentes.length} palabras del rubro`, 4 * presentes.length],
    ['Se postula por correo', oferta.correos.length ? 12 : 0],
    ['Dice cuánta experiencia pide', criterios.aniosMaximos !== null && anios !== null ? 6 : 0],
    ['Es reciente', Math.max(0, 10 - oferta.diasAtras)],
  ].filter(([, puntos]) => puntos > 0);
  return { motivo: '', coincidentes, desglose, puntaje: desglose.reduce((suma, [, puntos]) => suma + puntos, 0) };
}

export const separarLista = (texto) => {
  const vistos = new Set();
  return texto.split(/[,;\n]/).map((elemento) => elemento.trim()).filter((elemento) => {
    const clave = elemento.toLowerCase();
    if (!elemento || vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
};
