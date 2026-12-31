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
  whatsapp: 'https://wa.me/56950434509',
  /** Servicio que recibe el formulario y lo manda al correo. Al pasar a un servidor propio, basta cambiar esta dirección. */
  destinoDelFormulario: 'https://formsubmit.co/ajax/sammy5alayoubi@gmail.com',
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
    es: 'Ingeniero en Informática y desarrollador de software con experiencia en desarrollo backend, soporte técnico de nivel 3 y bases de datos SQL Server. Trabajo con C#, .NET, Python y SQL, y desarrollo aplicaciones web y de escritorio propias de principio a fin. Busco un cargo como desarrollador.',
    en: 'Software engineer and developer with experience in backend development, level 3 technical support and SQL Server databases. I work with C#, .NET, Python and SQL, and I build my own web and desktop applications from start to finish. I am looking for a software developer role.',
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
      'Escribí consultas y procedimientos almacenados en SQL Server (T-SQL).',
      'Redacté documentación técnica y apoyé implementaciones y capacitaciones internas.',
    ],
    en: [
      'Developed and maintained modules in C# and .NET Framework for a school management system.',
      'Handled complex incidents in critical systems, finding the root cause and fixing the error in the code or the data.',
      'Wrote queries and stored procedures in SQL Server (T-SQL).',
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

/** Lista plana para el CV: nombres completos y habituales, que es lo que buscan los filtros y los reclutadores. */
export const competenciasDelCurriculum = {
  es: [
    ['Lenguajes', 'C#, Python, SQL, T-SQL, PL/SQL, JavaScript, TypeScript, Java, HTML, CSS'],
    ['Frameworks', '.NET, .NET Framework, Django, Node.js, Angular, Ionic, Bootstrap'],
    ['Bases de datos y BI', 'Microsoft SQL Server, SQLite, procedimientos almacenados, modelado de datos, ETL, SSIS (Integration Services), SSAS (Analysis Services), cubos OLAP, Power BI, inteligencia de negocios (Business Intelligence)'],
    ['Herramientas', 'Git, GitHub, Docker, Windows Server, Unity, Electron'],
    ['Prácticas', 'desarrollo backend, frontend y full stack, aplicaciones web, pruebas automatizadas, soporte técnico nivel 3, análisis de causa raíz, documentación técnica, desarrollo asistido por inteligencia artificial (IA)'],
  ],
  en: [
    ['Languages', 'C#, Python, SQL, T-SQL, PL/SQL, JavaScript, TypeScript, Java, HTML, CSS'],
    ['Frameworks', '.NET, .NET Framework, Django, Node.js, Angular, Ionic, Bootstrap'],
    ['Databases and BI', 'Microsoft SQL Server, SQLite, stored procedures, data modeling, ETL, SSIS (Integration Services), SSAS (Analysis Services), OLAP cubes, Power BI, Business Intelligence'],
    ['Tools', 'Git, GitHub, Docker, Windows Server, Unity, Electron'],
    ['Practices', 'backend, frontend and full stack development, web applications, automated testing, level 3 technical support, root cause analysis, technical documentation, AI-assisted development'],
  ],
} satisfies Record<Idioma, [string, string][]>;

/** Las mismas competencias de arriba escritas de otras formas. Van en el PDF del CV con texto blanco; no agregar nada que no esté también a la vista. */
export const variantesDelCurriculum = {
  es: 'C#, C Sharp, CSharp, C#.NET, .NET C#, .NET, dotnet, dot net, .NET Framework, .NET 4.8, .NET Framework 4.8, NET Framework, Python, Python3, Python 3, Django, SQL, TSQL, T-SQL, Transact-SQL, PLSQL, PL/SQL, PL SQL, SQL Server, SQLServer, MSSQL, MS SQL, MS SQL Server, Microsoft SQL Server, SQLite, SQLite3, ETL, SSIS, Integration Services, SSAS, Analysis Services, OLAP, PowerBI, Power BI, BI, Business Intelligence, JavaScript, Java Script, JS, NodeJS, Node.js, Node JS, TypeScript, Type Script, TS, Angular, Ionic, Bootstrap, HTML, HTML5, CSS, CSS3, Java, Git, GitHub, Git Hub, Docker, Windows Server, Unity, Unity3D, Electron, ElectronJS, backend, back-end, back end, frontend, front-end, front end, full stack, fullstack, full-stack, testing, procedimientos almacenados, stored procedures, inteligencia de negocios, pruebas automatizadas, soporte nivel 3, soporte N3, soporte L3, desarrollador de software, desarrollador backend, desarrollador .NET, desarrollador C#, desarrollador Python, inteligencia artificial, IA',
  en: 'C#, C Sharp, CSharp, C#.NET, .NET C#, .NET, dotnet, dot net, .NET Framework, .NET 4.8, .NET Framework 4.8, NET Framework, Python, Python3, Python 3, Django, SQL, TSQL, T-SQL, Transact-SQL, PLSQL, PL/SQL, PL SQL, SQL Server, SQLServer, MSSQL, MS SQL, MS SQL Server, Microsoft SQL Server, SQLite, SQLite3, ETL, SSIS, Integration Services, SSAS, Analysis Services, OLAP, PowerBI, Power BI, BI, Business Intelligence, JavaScript, Java Script, JS, NodeJS, Node.js, Node JS, TypeScript, Type Script, TS, Angular, Ionic, Bootstrap, HTML, HTML5, CSS, CSS3, Java, Git, GitHub, Git Hub, Docker, Windows Server, Unity, Unity3D, Electron, ElectronJS, backend, back-end, back end, frontend, front-end, front end, full stack, fullstack, full-stack, testing, stored procedures, automated testing, level 3 support, L3 support, tier 3 support, software developer, backend developer, .NET developer, C# developer, Python developer, artificial intelligence, AI',
} satisfies TextoEnDosIdiomas;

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
      { nombre: { es: 'Desarrollo asistido por IA', en: 'AI-assisted development' }, proyectos: ['agenda-barberia', 'autobuscador', 'iced-island'] },
      { nombre: igualEnLosDosIdiomas('Docker'), proyectos: ['agenda-barberia', 'tupractica'] },
      { nombre: igualEnLosDosIdiomas('Unity'), proyectos: ['iced-island'] },
    ],
  },
];
