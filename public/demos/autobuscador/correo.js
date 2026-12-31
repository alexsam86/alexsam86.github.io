/** Arma el correo de postulación sin inventar nada: solo menciona lo que está en el CV. Versión en JavaScript de correo.py. */
import { TECNOLOGIAS, contieneTermino, maneja, normalizar, tecnologiasDeOferta } from './analisis.js';

const GRUPO_NET = ['.NET', 'C#', 'SQL Server', 'ASP.NET', 'VB.NET', 'Entity Framework', 'Visual Studio', '.NET Framework', '.NET Core'];
const GRUPO_PYTHON = ['Python', 'Django', 'Django REST Framework', 'Flask', 'FastAPI'];
const PERFILES = {
  net: 'Tengo formación en Ingeniería en Informática y alrededor de seis meses de experiencia como desarrollador, trabajando con .NET Framework, C# y SQL Server en desarrollo de funcionalidades y soporte a usuarios. Además, tengo conocimientos en Python y Django, desarrollo de APIs y control de versiones con Git/GitHub.',
  python: 'Tengo formación en Ingeniería en Informática y conocimientos en Python y Django, desarrollo de APIs y control de versiones con Git/GitHub. Además, cuento con alrededor de seis meses de experiencia como desarrollador, trabajando con .NET Framework, C# y SQL Server en desarrollo de funcionalidades y soporte a usuarios.',
};

export const unir = (elementos) => (elementos.length <= 1 ? elementos.join('') : `${elementos.slice(0, -1).join(', ')} y ${elementos.at(-1)}`);
const limpiarTitulo = (titulo) => titulo.split(/\s+[-–|]\s+|\(/)[0].trim().replaceAll('/a ', ' ').slice(0, 70);
const asuntoPedido = (texto) => /(?:asunto|subject|referencia)\s*(?:del\s+correo\s*)?(?::|de)?\s*[«"“'‘]([^»"”'’\n]{3,90})[»"”'’]/i.exec(texto)?.[1].trim() ?? '';

export function construirCorreo(oferta, { nombre, conocimientos }) {
  const puesto = limpiarTitulo(oferta.titulo);
  const texto = normalizar(`${oferta.titulo} ${oferta.descripcion}`);
  const contar = (grupo) => grupo.filter((termino) => contieneTermino(texto, termino)).length;
  const enfocaEnPython = contar(GRUPO_PYTHON) > contar(GRUPO_NET);
  const coincidencias = tecnologiasDeOferta(oferta).filter((tecnologia) => maneja(conocimientos, tecnologia)).slice(0, 6);
  const esTrainee = /trainee|practica|practicante/.test(normalizar(`${oferta.nivel} ${puesto}`));

  const cuerpo = [
    `Estimado equipo de Reclutamiento de ${oferta.empresa}:`,
    `Mi nombre es ${nombre || '[COMPLETAR: tu nombre]'} y les escribo para postular al cargo de ${puesto}, publicado en ${oferta.fuente}.`,
    enfocaEnPython ? PERFILES.python : PERFILES.net,
    coincidencias.length >= 2 ? `De lo que solicitan en la oferta, cuento con experiencia o conocimientos en ${unir(coincidencias)}.` : '',
    `Me considero una persona motivada, con muchas ganas de aprender y de enfrentar nuevos desafíos. Busco un cargo de ${esTrainee ? 'desarrollador junior o trainee' : 'desarrollador junior'} donde pueda aportar con compromiso desde el primer día y seguir creciendo profesionalmente junto a su equipo.`,
    'Adjunto mi currículum y quedo atento a sus comentarios. Agradezco de antemano su tiempo y consideración.',
    'Saludos cordiales,',
    nombre,
  ].filter(Boolean).join('\n\n');

  const pedido = asuntoPedido(oferta.descripcion);
  return {
    para: oferta.correos[0] ?? '',
    asunto: pedido || `Postulación ${puesto} – ${nombre}`,
    cuerpo,
    adaptaciones: [
      pedido ? `Asunto exacto que pide la oferta: «${pedido}».` : '',
      `Saludo dirigido a ${oferta.empresa}.`,
      enfocaEnPython ? 'Perfil con Python/Django primero (la oferta se enfoca en eso).' : 'Perfil con .NET/C#/SQL Server primero.',
      coincidencias.length >= 2 ? `Se mencionan solo coincidencias reales con tu CV: ${unir(coincidencias)}.` : '',
      esTrainee ? 'La oferta es de práctica o trainee: se menciona «junior o trainee».' : '',
    ].filter(Boolean),
  };
}

/** Antes de enviar: avisa si el texto dice algo que no está en el CV o si falta un dato. */
export function revisarCorreo({ para, asunto, cuerpo }, { conocimientos }) {
  const texto = normalizar(`${cuerpo} ${asunto}`);
  const avisos = TECNOLOGIAS
    .filter((tecnologia) => contieneTermino(texto, tecnologia) && !maneja(conocimientos, tecnologia))
    .filter((tecnologia) => !TECNOLOGIAS.some((otra) => otra !== tecnologia && contieneTermino(normalizar(otra), tecnologia) && maneja(conocimientos, otra)))
    .map((tecnologia) => `El correo menciona «${tecnologia}», que no está en tu CV.`);
  for (const coincidencia of cuerpo.toLowerCase().matchAll(/(\d+)\s*(?:\+\s*)?(años?|meses)\s+de\s+experiencia/g)) {
    const meses = Number(coincidencia[1]) * (coincidencia[2].startsWith('año') ? 12 : 1);
    if (meses > 8) avisos.push(`El correo dice «${coincidencia[0]}», pero tu CV suma unos 6 meses.`);
  }
  if (/\[completar/i.test(`${cuerpo} ${asunto}`)) avisos.push('Hay datos por completar marcados con [COMPLETAR …].');
  if (!para.includes('@')) avisos.push('Falta el correo del destinatario.');
  return avisos;
}
