import type { Idioma } from './idiomas';

type TextoEnDosIdiomas = Record<Idioma, string>;
type ListaEnDosIdiomas = Record<Idioma, string[]>;

export interface Habilidad {
  nombre: TextoEnDosIdiomas;
  nivel?: 'avanzado' | 'intermedioAvanzado' | 'intermedio';
  /** Identificadores de proyectos donde se nota la habilidad. */
  proyectos?: string[];
  /** Si además la usó en su trabajo. */
  enNetcore?: boolean;
}

export interface GrupoDeHabilidades {
  nombre: TextoEnDosIdiomas;
  habilidades: Habilidad[];
}

export const contacto = {
  nombre: 'Sammy Alayoubi',
  nombreCompleto: 'Sammy Alayoubi Hernandez',
  correo: 'sammy5alayoubi@gmail.com',
  telefono: '+56 9 5043 4509',
  telefonoParaMarcar: '+56950434509',
  linkedin: 'https://www.linkedin.com/in/sammy-alayoubi-hernandez-352234369/',
  github: 'https://github.com/alexsam86',
  ciudad: { es: 'Santiago, Chile', en: 'Santiago, Chile' } satisfies TextoEnDosIdiomas,
  curriculum: { es: 'cv/Sammy-Alayoubi-CV.pdf', en: 'cv/Sammy-Alayoubi-CV-English.pdf' } satisfies TextoEnDosIdiomas,
};

export const presentacion = {
  cargo: { es: 'Ingeniero en Informática', en: 'Software Engineer' } satisfies TextoEnDosIdiomas,
  portada: {
    es: 'Desarrollo software con C#, .NET, Python y SQL. En mis proyectos he hecho desde la agenda de una barbería hasta un videojuego.',
    en: 'I build software with C#, .NET, Python and SQL. My projects range from a barbershop scheduler to a video game.',
  } satisfies TextoEnDosIdiomas,
  curriculum: {
    es: 'Ingeniero en Informática con experiencia en desarrollo de software, soporte técnico de nivel 3 y bases de datos. Trabajo con C#, .NET, Python y SQL, y desarrollo proyectos propios de principio a fin. Busco un cargo donde aportar soluciones eficientes y seguir creciendo como desarrollador.',
    en: 'Software engineer with experience in software development, level 3 technical support and databases. I work with C#, .NET, Python and SQL, and I build my own projects from start to finish. I am looking for a role where I can contribute efficient solutions and keep growing as a developer.',
  } satisfies TextoEnDosIdiomas,
};

export const experiencia = {
  empresa: 'Netcore',
  cargo: { es: 'Ingeniero de Soporte Técnico Nivel 3', en: 'Level 3 Technical Support Engineer' } satisfies TextoEnDosIdiomas,
  periodo: { es: 'Agosto de 2024 a febrero de 2025', en: 'August 2024 to February 2025' } satisfies TextoEnDosIdiomas,
  tareas: {
    es: [
      'Desarrollé y mantuve módulos en C# y .NET Framework para un sistema de gestión escolar.',
      'Atendí incidentes complejos de sistemas críticos, buscando la causa raíz y corrigiendo el error en el código o en los datos.',
      'Escribí consultas y procedimientos en SQL Server.',
      'Redacté documentación técnica y apoyé implementaciones y capacitaciones internas.',
    ],
    en: [
      'Developed and maintained modules in C# and .NET Framework for a school management system.',
      'Handled complex incidents in critical systems, finding the root cause and fixing the error in the code or the data.',
      'Wrote queries and stored procedures in SQL Server.',
      'Wrote technical documentation and supported deployments and internal training.',
    ],
  } satisfies ListaEnDosIdiomas,
  tecnologias: ['C#', '.NET Framework', 'SQL Server', 'T-SQL', 'Windows Server'],
};

export const estudios = [
  {
    titulo: { es: 'Ingeniería en Informática', en: 'Degree in Computer Engineering' },
    lugar: 'Duoc UC',
    periodo: { es: '2021 a 2024', en: '2021 to 2024' },
  },
  {
    titulo: { es: 'Enseñanza media', en: 'Secondary education' },
    lugar: 'Liceo Nacional Bicentenario de Excelencia',
    periodo: { es: '2015 a 2019', en: '2015 to 2019' },
  },
] satisfies { titulo: TextoEnDosIdiomas; lugar: string; periodo: TextoEnDosIdiomas }[];

export const lenguas = [
  { nombre: { es: 'Español', en: 'Spanish' }, nivel: { es: 'nativo', en: 'native' } },
  { nombre: { es: 'Inglés', en: 'English' }, nivel: { es: 'B2, intermedio-avanzado', en: 'B2, upper intermediate' } },
] satisfies { nombre: TextoEnDosIdiomas; nivel: TextoEnDosIdiomas }[];

export const habilidadesPersonales = {
  es: ['Comunicación efectiva', 'Capacidad analítica', 'Resolución de problemas', 'Adaptabilidad', 'Trabajo en equipo', 'Compromiso'],
  en: ['Clear communication', 'Analytical thinking', 'Problem solving', 'Adaptability', 'Teamwork', 'Commitment'],
} satisfies ListaEnDosIdiomas;

const igualEnLosDosIdiomas = (texto: string): TextoEnDosIdiomas => ({ es: texto, en: texto });

export const gruposDeHabilidades: GrupoDeHabilidades[] = [
  {
    nombre: { es: 'Backend', en: 'Backend' },
    habilidades: [
      { nombre: { es: 'C# y .NET', en: 'C# and .NET' }, nivel: 'intermedio', proyectos: ['iced-island'], enNetcore: true },
      { nombre: igualEnLosDosIdiomas('Python'), nivel: 'intermedioAvanzado', proyectos: ['autobuscador', 'tupractica', 'control-pc'] },
      { nombre: igualEnLosDosIdiomas('Django'), nivel: 'intermedio', proyectos: ['tupractica'] },
      { nombre: igualEnLosDosIdiomas('Java'), nivel: 'intermedio', proyectos: ['control-pc'] },
    ],
  },
  {
    nombre: { es: 'Datos', en: 'Data' },
    habilidades: [
      { nombre: igualEnLosDosIdiomas('SQL'), nivel: 'intermedioAvanzado', proyectos: ['kentfoods', 'agenda-barberia', 'autobuscador'], enNetcore: true },
      { nombre: { es: 'PL/SQL y T-SQL', en: 'PL/SQL and T-SQL' }, nivel: 'intermedio', enNetcore: true },
      { nombre: { es: 'ETL y cubos OLAP', en: 'ETL and OLAP cubes' }, proyectos: ['kentfoods'] },
      { nombre: igualEnLosDosIdiomas('Power BI'), nivel: 'intermedioAvanzado' },
    ],
  },
  {
    nombre: { es: 'Frontend', en: 'Frontend' },
    habilidades: [
      { nombre: igualEnLosDosIdiomas('HTML'), nivel: 'avanzado', proyectos: ['agenda-barberia', 'tupractica', 'kentfoods'] },
      { nombre: igualEnLosDosIdiomas('JavaScript'), nivel: 'intermedio', proyectos: ['agenda-barberia', 'creador-de-dialogos', 'mapa-de-sismos'] },
      { nombre: { es: 'TypeScript y Angular', en: 'TypeScript and Angular' }, nivel: 'intermedio', proyectos: ['desafio-universitario'] },
      { nombre: igualEnLosDosIdiomas('Ionic'), proyectos: ['desafio-universitario'] },
      { nombre: igualEnLosDosIdiomas('Bootstrap') },
    ],
  },
  {
    nombre: { es: 'Trabajo diario', en: 'Day to day' },
    habilidades: [
      { nombre: { es: 'Pruebas automáticas', en: 'Automated tests' }, proyectos: ['agenda-barberia', 'tupractica'] },
      { nombre: { es: 'Git y GitHub', en: 'Git and GitHub' }, proyectos: ['desafio-universitario', 'iced-island'] },
      { nombre: igualEnLosDosIdiomas('Docker'), proyectos: ['agenda-barberia', 'tupractica'] },
      { nombre: igualEnLosDosIdiomas('Unity'), proyectos: ['iced-island'] },
    ],
  },
];
