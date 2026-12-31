/** Lee el texto de una oferta: correos, años de experiencia, idioma, nivel y tecnologías. Versión en JavaScript de analisis.py. */

export const normalizar = (texto) => (texto ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

const patronesGuardados = new Map();
/** Busca un término como palabra completa. Respeta casos como «c#» o «.net». */
export function contieneTermino(textoNormalizado, termino) {
  const buscado = normalizar(termino);
  if (!buscado) return false;
  let patron = patronesGuardados.get(buscado);
  if (!patron) {
    const inicio = /[\p{L}\p{N}]/u.test(buscado[0]) ? '(?<![a-z0-9])' : '';
    const final = /[\p{L}\p{N}]/u.test(buscado.at(-1)) ? '(?![a-z0-9])' : '';
    patron = new RegExp(inicio + buscado.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + final);
    patronesGuardados.set(buscado, patron);
  }
  return patron.test(textoNormalizado);
}
export const terminosPresentes = (textoNormalizado, terminos) => terminos.filter((termino) => contieneTermino(textoNormalizado, termino));

// ---------- Correos ----------

const PATRON_CORREO = /[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9][A-Za-z0-9.-]*\.[A-Za-z]{2,}/g;
const PREFIJOS_FALSOS = ['noreply', 'no-reply', 'no_reply', 'donotreply', 'tucorreo', 'tu.correo', 'nombre.apellido', 'usuario'];

function extraerCorreos(texto) {
  const limpio = texto.replace(/\s*[[({]\s*(?:at|arroba)\s*[\])}]\s*/gi, '@').replace(/\s*[[({]\s*(?:dot|punto)\s*[\])}]\s*/gi, '.');
  const correos = (limpio.match(PATRON_CORREO) ?? []).map((correo) => correo.replace(/^[.\-_]+|[.\-_]+$/g, '').toLowerCase());
  return [...new Set(correos)].filter((correo) => !PREFIJOS_FALSOS.some((prefijo) => correo.startsWith(prefijo)));
}

// ---------- Experiencia ----------

const PALABRA = '(?:experiencia|trayectoria|exp\\.)';
const PATRONES_DE_EXPERIENCIA = [
  // «2 a 4 años de experiencia»
  new RegExp(`(\\d{1,2})\\s*\\+?\\s*(?:a|-|–|o)\\s*\\d{1,2}\\s*\\+?\\s*anos?\\s+(?:de\\s+|en\\s+|como\\s+)?${PALABRA}`, 'g'),
  // «3 años de experiencia», «2 o más años de experiencia»
  new RegExp(`(\\d{1,2})\\s*\\+?\\s*(?:o\\s+mas\\s+)?anos?\\s+(?:de\\s+|en\\s+|como\\s+)?(?:\\w+\\s+){0,2}?${PALABRA}`, 'g'),
  // «experiencia mínima de 2 años»
  new RegExp(`${PALABRA}\\s+(?:laboral\\s+|profesional\\s+)?(?:minima\\s+|comprobable\\s+|demostrable\\s+|requerida\\s+)?(?:de\\s+|:\\s*)?(?:al\\s+menos\\s+|minimo\\s+|mas\\s+de\\s+)?(\\d{1,2})\\s*\\+?\\s*anos?`, 'g'),
  /(?:minimo|al\s+menos|mas\s+de)\s+(\d{1,2})\s*\+?\s*anos?/g,
  /(\d{1,2})\s*\+?\s*(?:-|to)?\s*(?:\d{1,2}\s*)?\+?\s*years?\s+(?:of\s+)?(?:\w+\s+){0,3}?experience/g,
  /(?:at\s+least|minimum(?:\s+of)?)\s+(\d{1,2})\s*\+?\s*years?/g,
];
const SIN_EXPERIENCIA = /sin\s+experiencia|no\s+(?:se\s+)?requiere\s+experiencia|no\s+es\s+necesaria\s+experiencia|no\s+experience\s+(?:required|needed)|recien\s+egresad|practica\s+profesional|trainee|primer\s+empleo|entry[- ]level/;

/** El mayor número de años que pide, o null si no lo dice. */
export function extraerAniosDeExperiencia(textoNormalizado) {
  const valores = PATRONES_DE_EXPERIENCIA.flatMap((patron) => [...textoNormalizado.matchAll(patron)].map((coincidencia) => Number(coincidencia[1])))
    .filter((valor) => valor <= 20);
  if (valores.length) return Math.max(...valores);
  return SIN_EXPERIENCIA.test(textoNormalizado) ? 0 : null;
}

// ---------- Idioma y nivel ----------

const PALABRAS_EN_ESPANOL = new Set(['de', 'la', 'que', 'el', 'en', 'y', 'los', 'para', 'con', 'una', 'por', 'las', 'del', 'se', 'experiencia', 'trabajo', 'conocimientos', 'empresa']);
const PALABRAS_EN_INGLES = new Set(['the', 'and', 'to', 'of', 'with', 'you', 'we', 'our', 'for', 'is', 'are', 'will', 'experience', 'work', 'team', 'skills']);

function detectarIdioma(textoNormalizado) {
  const palabras = textoNormalizado.slice(0, 5000).match(/[a-z]+/g) ?? [];
  const enEspanol = palabras.filter((palabra) => PALABRAS_EN_ESPANOL.has(palabra)).length;
  const enIngles = palabras.filter((palabra) => PALABRAS_EN_INGLES.has(palabra)).length;
  if (enEspanol === 0 && enIngles === 0) return '';
  return enEspanol >= enIngles ? 'Español' : 'Inglés';
}

const INGLES_AVANZADO = /ingles\s*(?::\s*)?(?:nivel\s*)?(?:es\s+)?(?:avanzado|fluido|nativo|bilingue|c1|c2|b2|intermedio[- ]avanzado|intermedio\s+alto|profesional|conversacional\s+avanzado)|(?:avanzado|fluido|alto\s+nivel\s+de|dominio\s+(?:del\s+)?)\s*(?:nivel\s+de\s+)?ingles|(?:fluent|advanced|native|proficient|professional|excellent)\s+(?:level\s+)?(?:of\s+|in\s+)?english|english\s*(?:level\s*)?(?::\s*)?(?:b2|c1|c2|fluent|advanced)|bilingual|bilingue/;

const PATRONES_DE_NIVEL = [
  ['Práctica/Trainee', /(?<![a-z])(?:practica|practicante|trainee|intern|internship|pasantia|pasante|alumno en practica)(?![a-z])/],
  ['Semi Senior', /(?<![a-z])(?:semi[\s-]?senior|ssr|semisr|mid[\s-]?level|mid[\s-]?senior|intermedio)(?![a-z])/],
  ['Junior', /(?<![a-z])(?:junior|jr)(?![a-z])/],
  ['Lead/Jefatura', /(?<![a-z])(?:lead|lider|tech\s+lead|jefe|jefa|jefatura|head\s+of|principal|staff|arquitecto|arquitecta|architect|manager|gerente|director|directora|coordinador|coordinadora)(?![a-z])/],
  ['Senior', /(?<![a-z])(?:senior|sr|ssr\+)(?![a-z])/],
];
const detectarNivel = (tituloNormalizado) => PATRONES_DE_NIVEL.find(([, patron]) => patron.test(tituloNormalizado))?.[0] ?? '';

/** Agrega a la oferta todo lo que se puede leer de su texto. */
export function analizarOferta(oferta) {
  const textoCompleto = [oferta.titulo, oferta.empresa, oferta.ubicacion, oferta.descripcion].join(' \n ');
  const texto = normalizar(textoCompleto);
  const idioma = detectarIdioma(normalizar(`${oferta.titulo} ${oferta.descripcion}`));
  return {
    ...oferta, texto, idioma,
    correos: extraerCorreos(textoCompleto),
    aniosDeExperiencia: extraerAniosDeExperiencia(texto),
    pideInglesAvanzado: idioma === 'Inglés' || INGLES_AVANZADO.test(texto),
    nivel: detectarNivel(normalizar(oferta.titulo)),
  };
}

// ---------- Tecnologías ----------

export const TECNOLOGIAS = [
  'C#', '.NET', '.NET Framework', '.NET Core', 'ASP.NET', 'ASP.NET MVC', 'ASP.NET Core', 'Web API', 'Entity Framework', 'LINQ', 'Blazor', 'WinForms',
  'Windows Forms', 'WPF', 'VB.NET', 'Visual Basic', 'Razor', 'MVC', 'SQL Server', 'T-SQL', 'SQL', 'PL/SQL', 'Oracle', 'MySQL', 'PostgreSQL', 'SQLite',
  'MongoDB', 'Redis', 'Python', 'Django', 'Django REST Framework', 'Flask', 'FastAPI', 'Pandas', 'Java', 'Spring Boot', 'JavaScript', 'TypeScript',
  'Node.js', 'NestJS', 'Express', 'React', 'Next.js', 'Angular', 'Vue', 'jQuery', 'HTML', 'HTML5', 'CSS', 'CSS3', 'Bootstrap', 'Tailwind', 'PHP', 'Laravel',
  'Git', 'GitHub', 'GitLab', 'Azure', 'Azure DevOps', 'AWS', 'Google Cloud', 'Docker', 'Kubernetes', 'Linux', 'APIs REST', 'API REST', 'REST', 'SOAP', 'JSON',
  'XML', 'Scrum', 'Kanban', 'Jira', 'Unity', 'Power BI', 'Excel', 'Selenium', 'xUnit', 'NUnit', 'Pruebas unitarias', 'CI/CD', 'Visual Studio', 'Odoo', 'Kotlin', 'Go',
];
const EQUIVALENCIAS = {
  'apis rest': ['api rest', 'rest'], 'api rest': ['apis rest', 'rest'], rest: ['api rest', 'apis rest'],
  '.net': ['.net framework', '.net core', 'asp.net'], sql: ['sql server', 't-sql', 'postgresql', 'mysql'],
};

export function tecnologiasDeOferta(oferta) {
  const texto = normalizar(`${oferta.titulo} ${oferta.descripcion} `);
  const encontradas = [];
  for (const tecnologia of terminosPresentes(texto, TECNOLOGIAS)) {
    const nombre = normalizar(tecnologia);
    if (!encontradas.some((otra) => normalizar(otra).includes(nombre) || nombre.includes(normalizar(otra)))) encontradas.push(tecnologia);
  }
  return encontradas;
}

export function maneja(conocimientos, tecnologia) {
  const todo = normalizar(conocimientos.join(' '));
  return [tecnologia, ...(EQUIVALENCIAS[normalizar(tecnologia)] ?? [])].some((candidata) => contieneTermino(todo, candidata));
}
