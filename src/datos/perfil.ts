import type { Idioma } from './idiomas';

export type TextoEnDosIdiomas = Record<Idioma, string>;
type ListaEnDosIdiomas = Record<Idioma, string[]>;

export type IdentificadorDeTrabajo = 'confidencial' | 'netcore';

/** Lo que dibuja la pantalla de una tarjeta mientras explica algo. Cada dibujo está en Escena.astro. */
export type NombreDeEscena =
  | 'persianas' | 'colegio' | 'codigo-vb' | 'codigo-csharp' | 'consulta' | 'incidente'
  | 'tablero' | 'sprint' | 'documento' | 'servidor' | 'capas' | 'base';

export interface Tarea {
  /** Lo que se lee en la tarjeta y en el CV. */
  texto: TextoEnDosIdiomas;
  /** Lo que se cuenta al elegirla. */
  titulo: TextoEnDosIdiomas;
  relato: TextoEnDosIdiomas;
  escena: NombreDeEscena;
}

export interface Tecnologia {
  nombre: string;
  relato: TextoEnDosIdiomas;
  escena: NombreDeEscena;
}

export interface Trabajo {
  identificador: IdentificadorDeTrabajo;
  empresa: TextoEnDosIdiomas;
  cargo: TextoEnDosIdiomas;
  periodo: TextoEnDosIdiomas;
  /** Fecha corta para la línea de tiempo. */
  fecha: TextoEnDosIdiomas;
  /** Si sigue en este trabajo. */
  esActual?: boolean;
  /** Lo primero que muestra la pantalla de la tarjeta. */
  presentacion: TextoEnDosIdiomas;
  escena: NombreDeEscena;
  tareas: Tarea[];
  tecnologias: Tecnologia[];
}

/** Dónde usó una habilidad y para qué. Sin `para` se muestra la bajada del proyecto o el cargo del trabajo. */
export type Uso = ({ trabajo: IdentificadorDeTrabajo } | { proyecto: string } | { ramo: string }) & { para?: TextoEnDosIdiomas };

export interface Habilidad {
  nombre: TextoEnDosIdiomas;
  nivel?: 'avanzado' | 'intermedioAvanzado' | 'intermedio';
  /** Hasta cuatro, de lo más a lo menos importante. */
  usos: Uso[];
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
  ciudad: { es: 'Santiago, Región Metropolitana, Chile', en: 'Santiago, Metropolitan Region, Chile' } satisfies TextoEnDosIdiomas,
  region: { es: 'Región Metropolitana, Chile', en: 'Santiago Metropolitan Region, Chile' } satisfies TextoEnDosIdiomas,
  curriculum: { es: 'cv/Sammy-Alayoubi-CV.pdf', en: 'cv/Sammy-Alayoubi-CV-English.pdf' } satisfies TextoEnDosIdiomas,
};

export const presentacion = {
  cargo: { es: 'Ingeniero en Informática', en: 'Software Engineer' } satisfies TextoEnDosIdiomas,
  /** Presentación corta que va junto al nombre. */
  portada: {
    es: 'Me dedico al desarrollo de software con .NET, SQL y Python. Me apasiona llevar una idea hasta algo que la gente pueda usar: desde la agenda de una barbería hasta un videojuego.',
    en: 'I build software with .NET, SQL and Python. I love taking an idea all the way to something people can use, from a barbershop scheduler to a video game.',
  } satisfies TextoEnDosIdiomas,
  curriculum: {
    es: 'Ingeniero en Informática y desarrollador de software con experiencia en backend, soporte técnico de nivel 3 y SQL Server. Trabajo con VB.NET, C#, .NET Framework, Python y SQL, en equipo con Scrum.',
    en: 'Software engineer and developer with experience in backend, level 3 technical support and SQL Server. I work with VB.NET, C#, .NET Framework, Python and SQL, in a Scrum team.',
  } satisfies TextoEnDosIdiomas,
};

/** Del más reciente al más antiguo. Para sumar un trabajo basta agregarlo aquí: aparece en el carrusel, en la línea de tiempo y en el CV. */
export const trabajos: Trabajo[] = [
  {
    identificador: 'confidencial',
    empresa: { es: 'Confidencial', en: 'Confidential' },
    cargo: { es: 'Desarrollador .NET', en: '.NET Developer' },
    periodo: { es: 'Diciembre de 2026 a la actualidad', en: 'December 2026 to present' },
    fecha: { es: 'Dic 2026', en: 'Dec 2026' },
    esActual: true,
    presentacion: {
      es: 'La empresa es confidencial: no la nombro ni muestro sus pantallas. Sí puedo contarte en qué consiste mi trabajo.',
      en: 'The company is confidential, so I do not name it or show its screens. What I can tell you is what my work is about.',
    },
    escena: 'persianas',
    tareas: [
      {
        texto: { es: 'Desarrollo y mantengo módulos en VB.NET sobre .NET Framework 4.8.', en: 'Develop and maintain modules in VB.NET on .NET Framework 4.8.' },
        titulo: { es: 'Desarrollar módulos', en: 'Developing modules' },
        relato: {
          es: 'Un módulo es una parte del sistema, con sus pantallas y sus reglas. Agrego lo que falta y cuido que lo que ya funciona siga funcionando.',
          en: 'A module is one part of the system, with its own screens and rules. I add what is missing and make sure that what works keeps working.',
        },
        escena: 'codigo-vb',
      },
      {
        texto: { es: 'Reviso incidentes hasta dar con la causa y corrijo el código o los datos.', en: 'Investigate incidents until I find the cause, then fix the code or the data.' },
        titulo: { es: 'Resolver incidentes', en: 'Solving incidents' },
        relato: {
          es: 'Repito el error hasta entenderlo y sigo la pista hasta donde nace. Se corrige ahí, no solo donde se nota.',
          en: 'I repeat the error until I understand it and follow the trail to where it starts. That is where I fix it, not just where it shows.',
        },
        escena: 'incidente',
      },
      {
        texto: { es: 'Trabajo en equipo con Scrum, con entregas por sprint.', en: 'Work in a Scrum team that delivers every sprint.' },
        titulo: { es: 'Avanzar en equipo', en: 'Moving forward as a team' },
        relato: {
          es: 'Las tareas pasan por un tablero que ve todo el equipo: qué falta, qué está en curso y qué quedó listo.',
          en: 'Tasks move across a board that the whole team can see: what is left, what is in progress and what is done.',
        },
        escena: 'tablero',
      },
    ],
    tecnologias: [
      {
        nombre: 'VB.NET',
        relato: {
          es: 'Visual Basic sobre .NET. Puede hacer lo mismo que C#, pero se escribe con palabras en vez de llaves.',
          en: 'Visual Basic on .NET. It can do the same as C#, but it is written with words instead of braces.',
        },
        escena: 'codigo-vb',
      },
      {
        nombre: '.NET Framework 4.8',
        relato: {
          es: 'La plataforma de Microsoft sobre la que corre el sistema. Es común en empresas con programas que llevan años funcionando.',
          en: 'The Microsoft platform the system runs on. It is common in companies whose software has been running for years.',
        },
        escena: 'capas',
      },
      {
        nombre: 'Scrum',
        relato: {
          es: 'Una forma de organizarse en ciclos cortos, llamados sprints. Cada uno termina con algo que ya se puede usar.',
          en: 'A way of organising work in short cycles, called sprints. Each one ends with something people can already use.',
        },
        escena: 'sprint',
      },
    ],
  },
  {
    identificador: 'netcore',
    empresa: { es: 'Netcore', en: 'Netcore' },
    cargo: { es: 'Ingeniero de Soporte Técnico Nivel 3', en: 'Level 3 Technical Support Engineer' },
    periodo: { es: 'Agosto de 2024 a febrero de 2025', en: 'August 2024 to February 2025' },
    fecha: { es: 'Ago 2024', en: 'Aug 2024' },
    presentacion: {
      es: 'Software de gestión escolar: el sistema donde un colegio lleva sus datos del día a día.',
      en: 'School management software: the system where a school keeps its day-to-day data.',
    },
    escena: 'colegio',
    tareas: [
      {
        texto: { es: 'Desarrollé y mantuve módulos en C# y .NET Framework para un sistema de gestión escolar.', en: 'Developed and maintained modules in C# and .NET Framework for a school management system.' },
        titulo: { es: 'Desarrollar módulos', en: 'Developing modules' },
        relato: {
          es: 'Un módulo es una parte del sistema, con sus pantallas y sus reglas. Agregué funciones nuevas y mejoré las que ya existían.',
          en: 'A module is one part of the system, with its own screens and rules. I added new features and improved existing ones.',
        },
        escena: 'codigo-csharp',
      },
      {
        texto: {
          es: 'Atendí incidentes complejos de sistemas críticos: busqué la causa raíz y corregí código o datos.',
          en: 'Handled complex incidents in critical systems: found the root cause and fixed code or data.',
        },
        titulo: { es: 'Soporte de nivel 3', en: 'Level 3 support' },
        relato: {
          es: 'Al nivel 3 llega lo que los niveles anteriores no pudieron resolver. Hay que entrar al código o a los datos para dar con la causa.',
          en: 'Level 3 gets what the earlier levels could not solve. You have to go into the code or the data to find the cause.',
        },
        escena: 'incidente',
      },
      {
        texto: { es: 'Escribí consultas y procedimientos almacenados en SQL Server (T-SQL).', en: 'Wrote queries and stored procedures in SQL Server (T-SQL).' },
        titulo: { es: 'Consultas y procedimientos', en: 'Queries and procedures' },
        relato: {
          es: 'Un procedimiento almacenado es una consulta guardada dentro de la base de datos. El sistema la llama por su nombre cuando la necesita.',
          en: 'A stored procedure is a query saved inside the database. The system calls it by name whenever it needs it.',
        },
        escena: 'consulta',
      },
      {
        texto: { es: 'Redacté documentación técnica y apoyé implementaciones y capacitaciones internas.', en: 'Wrote technical documentation and supported deployments and internal training.' },
        titulo: { es: 'Documentar y enseñar', en: 'Documenting and teaching' },
        relato: {
          es: 'Dejé por escrito cómo funciona cada parte, y ayudé a instalar el sistema y a enseñarlo dentro de la empresa.',
          en: 'I wrote down how each part works, and helped to install the system and teach it inside the company.',
        },
        escena: 'documento',
      },
    ],
    tecnologias: [
      {
        nombre: 'C#',
        relato: { es: 'El lenguaje de los módulos y de las correcciones. Es el más usado para programar en .NET.', en: 'The language of the modules and the fixes. It is the most widely used one for .NET.' },
        escena: 'codigo-csharp',
      },
      {
        nombre: '.NET Framework',
        relato: { es: 'La plataforma de Microsoft sobre la que corría el sistema. Trae listas las piezas para pantallas, datos y seguridad.', en: 'The Microsoft platform the system ran on. It comes with ready-made parts for screens, data and security.' },
        escena: 'capas',
      },
      {
        nombre: 'SQL Server',
        relato: { es: 'La base de datos de Microsoft. Ahí vivía la información del sistema.', en: 'Microsoft’s database. It is where the system’s information lived.' },
        escena: 'base',
      },
      {
        nombre: 'T-SQL',
        relato: { es: 'El SQL propio de SQL Server. Además de consultar datos, permite escribir lógica con variables y condiciones.', en: 'SQL Server’s own SQL. Besides querying data, it lets you write logic with variables and conditions.' },
        escena: 'consulta',
      },
      {
        nombre: 'Windows Server',
        relato: { es: 'El Windows de los servidores. Desde ahí el sistema llegaba a todos los que se conectaban.', en: 'The Windows that servers use. From there the system reached everyone who connected.' },
        escena: 'servidor',
      },
    ],
  },
];

/** Un sprint, el ciclo de trabajo de Scrum, contado en cuatro pasos. */
export const pasosDelSprint: { nombre: TextoEnDosIdiomas; relato: TextoEnDosIdiomas }[] = [
  {
    nombre: { es: 'Planificar', en: 'Plan' },
    relato: { es: 'Al empezar, el equipo elige qué va a terminar en las próximas semanas y lo divide en tareas chicas.', en: 'At the start, the team chooses what it will finish in the coming weeks and splits it into small tasks.' },
  },
  {
    nombre: { es: 'Desarrollar', en: 'Build' },
    relato: { es: 'Cada persona toma una tarea. Una reunión corta al día sirve para contar el avance y pedir ayuda.', en: 'Each person takes a task. A short daily meeting is there to share progress and ask for help.' },
  },
  {
    nombre: { es: 'Revisar', en: 'Review' },
    relato: { es: 'Lo terminado se muestra a quien lo pidió. Con su opinión se ajusta la lista de pendientes.', en: 'The finished work is shown to whoever asked for it. Their feedback updates the list of what is left.' },
  },
  {
    nombre: { es: 'Mejorar', en: 'Improve' },
    relato: { es: 'El equipo conversa qué resultó bien y qué cambiar. Con eso empieza el sprint siguiente.', en: 'The team talks about what went well and what to change. The next sprint starts from there.' },
  },
];

export const estudios = [
  {
    titulo: { es: 'Ingeniería en Informática', en: 'Degree in Computer Engineering' },
    lugar: 'Duoc UC',
    periodo: { es: '2021 a 2024', en: '2021 to 2024' },
    fecha: { es: '2021', en: '2021' },
  },
  {
    titulo: { es: 'Enseñanza media', en: 'Secondary education' },
    lugar: 'Liceo Nacional Bicentenario de Excelencia',
    periodo: { es: '2015 a 2019', en: '2015 to 2019' },
    fecha: { es: '2015', en: '2015' },
  },
] satisfies { titulo: TextoEnDosIdiomas; lugar: string; periodo: TextoEnDosIdiomas; fecha: TextoEnDosIdiomas }[];

export const lenguas = [
  { nombre: { es: 'Español', en: 'Spanish' }, nivel: { es: 'nativo', en: 'native' } },
  { nombre: { es: 'Inglés', en: 'English' }, nivel: { es: 'B2, intermedio alto con certificado de Duoc UC', en: 'B2, upper intermediate, certified by Duoc UC' } },
] satisfies { nombre: TextoEnDosIdiomas; nivel: TextoEnDosIdiomas }[];

export const habilidadesPersonales = {
  es: ['Comunicación efectiva', 'Capacidad analítica', 'Resolución de problemas', 'Adaptabilidad', 'Trabajo en equipo', 'Compromiso'],
  en: ['Clear communication', 'Analytical thinking', 'Problem solving', 'Adaptability', 'Teamwork', 'Commitment'],
} satisfies ListaEnDosIdiomas;

/** Lista plana para el CV: nombres completos y habituales, que es lo que buscan los filtros y los reclutadores. */
export const competenciasDelCurriculum = {
  es: [
    ['Lenguajes', 'C#, VB.NET, Python, SQL, T-SQL, PL/SQL, JavaScript, TypeScript, Java, HTML, CSS'],
    ['Frameworks', '.NET, .NET Framework 4.8, Django, Node.js, Angular, Ionic, Bootstrap'],
    ['Bases de datos y BI', 'Microsoft SQL Server, Oracle, SQLite, procedimientos almacenados, modelado de datos, ETL (SSIS), cubos OLAP (SSAS), Power BI, Business Intelligence'],
    ['Herramientas', 'Git, GitHub, Docker, Windows Server, Unity, Electron'],
    ['Prácticas', 'Scrum (metodología ágil), desarrollo backend, frontend y full stack, pruebas automatizadas, soporte técnico nivel 3, análisis de causa raíz, desarrollo asistido por inteligencia artificial (IA)'],
  ],
  en: [
    ['Languages', 'C#, VB.NET, Python, SQL, T-SQL, PL/SQL, JavaScript, TypeScript, Java, HTML, CSS'],
    ['Frameworks', '.NET, .NET Framework 4.8, Django, Node.js, Angular, Ionic, Bootstrap'],
    ['Databases and BI', 'Microsoft SQL Server, Oracle, SQLite, stored procedures, data modeling, ETL (SSIS), OLAP cubes (SSAS), Power BI, Business Intelligence'],
    ['Tools', 'Git, GitHub, Docker, Windows Server, Unity, Electron'],
    ['Practices', 'Scrum (agile methodology), backend, frontend and full stack development, automated testing, level 3 technical support, root cause analysis, AI-assisted development'],
  ],
} satisfies Record<Idioma, [string, string][]>;

/** Lo que usó en ramos de la carrera y no está en la lista anterior. Va en la parte de educación del CV. */
export const vistoEnLaCarrera = {
  es: 'API REST con Django, MongoDB (NoSQL), C++ con Arduino, DevOps, control de calidad (QA), Kali Linux y machine learning',
  en: 'Django REST API, MongoDB (NoSQL), C++ with Arduino, DevOps, quality assurance (QA), Kali Linux and machine learning',
} satisfies TextoEnDosIdiomas;

/** Las mismas competencias de arriba escritas de otras formas. Van en el PDF del CV con texto blanco; no agregar nada que no esté también a la vista. */
export const variantesDelCurriculum = {
  es: 'C#, C Sharp, CSharp, C#.NET, .NET C#, VB.NET, VB .NET, VBNET, .NET VB, Visual Basic .NET, Visual Basic, .NET, dotnet, dot net, .NET Framework, .NET 4.8, .NET Framework 4.8, NET Framework, Python, Python3, Python 3, Django, SQL, TSQL, T-SQL, Transact-SQL, PLSQL, PL/SQL, PL SQL, SQL Server, SQLServer, MSSQL, MS SQL, MS SQL Server, Microsoft SQL Server, SQLite, SQLite3, ETL, SSIS, Integration Services, SSAS, Analysis Services, OLAP, PowerBI, Power BI, BI, Business Intelligence, JavaScript, Java Script, JS, NodeJS, Node.js, Node JS, TypeScript, Type Script, TS, Angular, Ionic, Bootstrap, HTML, HTML5, CSS, CSS3, Java, Git, GitHub, Git Hub, Docker, Windows Server, Unity, Unity3D, Electron, ElectronJS, backend, back-end, back end, frontend, front-end, front end, full stack, fullstack, full-stack, testing, procedimientos almacenados, stored procedures, inteligencia de negocios, pruebas automatizadas, soporte nivel 3, soporte N3, soporte L3, desarrollador de software, desarrollador backend, desarrollador .NET, desarrollador C#, desarrollador VB.NET, desarrollador Python, Scrum, metodologías ágiles, agile, inteligencia artificial, IA, Oracle, Oracle SQL, Oracle Database, MongoDB, Mongo DB, NoSQL, API REST, REST API, RESTful, Django REST, C++, CPP, Arduino, Kali Linux, Kali, machine learning, aprendizaje automático, ML, DevOps, Dev Ops, QA, control de calidad, aseguramiento de calidad',
  en: 'C#, C Sharp, CSharp, C#.NET, .NET C#, VB.NET, VB .NET, VBNET, .NET VB, Visual Basic .NET, Visual Basic, .NET, dotnet, dot net, .NET Framework, .NET 4.8, .NET Framework 4.8, NET Framework, Python, Python3, Python 3, Django, SQL, TSQL, T-SQL, Transact-SQL, PLSQL, PL/SQL, PL SQL, SQL Server, SQLServer, MSSQL, MS SQL, MS SQL Server, Microsoft SQL Server, SQLite, SQLite3, ETL, SSIS, Integration Services, SSAS, Analysis Services, OLAP, PowerBI, Power BI, BI, Business Intelligence, JavaScript, Java Script, JS, NodeJS, Node.js, Node JS, TypeScript, Type Script, TS, Angular, Ionic, Bootstrap, HTML, HTML5, CSS, CSS3, Java, Git, GitHub, Git Hub, Docker, Windows Server, Unity, Unity3D, Electron, ElectronJS, backend, back-end, back end, frontend, front-end, front end, full stack, fullstack, full-stack, testing, stored procedures, automated testing, level 3 support, L3 support, tier 3 support, software developer, backend developer, .NET developer, C# developer, VB.NET developer, Python developer, Scrum, agile, artificial intelligence, AI, Oracle, Oracle SQL, Oracle Database, MongoDB, Mongo DB, NoSQL, REST API, API REST, RESTful, Django REST, C++, CPP, Arduino, Kali Linux, Kali, machine learning, ML, DevOps, Dev Ops, QA, quality assurance, software testing',
} satisfies TextoEnDosIdiomas;

const igualEnLosDosIdiomas = (texto: string): TextoEnDosIdiomas => ({ es: texto, en: texto });

export const gruposDeHabilidades: GrupoDeHabilidades[] = [
  {
    nombre: { es: 'Backend', en: 'Backend' },
    habilidades: [
      {
        nombre: { es: 'C# y .NET', en: 'C# and .NET' },
        nivel: 'intermedio',
        usos: [
          { trabajo: 'netcore', para: { es: 'Módulos y correcciones del sistema escolar', en: 'Modules and fixes for the school system' } },
          { proyecto: 'iced-island', para: { es: 'Todo el juego en Unity, también el multijugador', en: 'The whole Unity game, multiplayer included' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('VB.NET'),
        usos: [
          { trabajo: 'confidencial', para: { es: 'Módulos sobre .NET Framework 4.8', en: 'Modules on .NET Framework 4.8' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('.NET Framework'),
        usos: [
          { trabajo: 'confidencial', para: { es: 'La versión 4.8, con VB.NET', en: 'Version 4.8, with VB.NET' } },
          { trabajo: 'netcore', para: { es: 'El sistema de gestión escolar, con C#', en: 'The school management system, with C#' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Python'),
        nivel: 'intermedioAvanzado',
        usos: [
          { proyecto: 'autobuscador', para: { es: 'La aplicación completa, sin librerías externas', en: 'The whole app, with no external libraries' } },
          { proyecto: 'tupractica', para: { es: 'El calce entre estudiantes y prácticas', en: 'Matching students with internships' } },
          { proyecto: 'control-pc', para: { es: 'El servidor que recibe las órdenes del celular', en: 'The server that takes orders from the phone' } },
          { ramo: 'machine-learning', para: { es: 'Predicciones con partidas de Counter-Strike', en: 'Predictions from Counter-Strike matches' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Django'),
        nivel: 'intermedio',
        usos: [
          { proyecto: 'tupractica', para: { es: 'Cuentas, permisos, formularios y páginas', en: 'Accounts, permissions, forms and pages' } },
          { ramo: 'web', para: { es: 'Mundo Verde, una tienda de jardinería', en: 'Mundo Verde, a gardening shop' } },
          { ramo: 'integracion', para: { es: 'Una API para las ventas y bodegas de una tienda', en: 'An API for the sales and stock of a shop' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Java'),
        nivel: 'intermedio',
        usos: [
          { proyecto: 'control-pc', para: { es: 'La aplicación del celular, con Android SDK', en: 'The phone app, with the Android SDK' } },
          { ramo: 'escritorio', para: { es: 'BiblioDUOC, los préstamos de una biblioteca', en: 'BiblioDUOC, loans for a library' } },
        ],
      },
      {
        nombre: { es: 'C++ y Arduino', en: 'C++ and Arduino' },
        usos: [
          { proyecto: 'monitor-de-bebes', para: { es: 'El programa de la placa y sus tres sensores', en: 'The program on the board and its three sensors' } },
        ],
      },
    ],
  },
  {
    nombre: { es: 'Datos', en: 'Data' },
    habilidades: [
      {
        nombre: igualEnLosDosIdiomas('SQL'),
        nivel: 'intermedioAvanzado',
        usos: [
          { trabajo: 'netcore', para: { es: 'Consultas para encontrar y corregir datos', en: 'Queries to find and fix data' } },
          { proyecto: 'kentfoods', para: { es: 'El modelo de ventas y sus consultas', en: 'The sales model and its queries' } },
          { proyecto: 'agenda-barberia', para: { es: 'Citas, cajas y comisiones, en SQLite', en: 'Bookings, tills and commissions, in SQLite' } },
          { ramo: 'consultas', para: { es: 'Tres ramos seguidos con Oracle', en: 'Three courses in a row with Oracle' } },
        ],
      },
      {
        nombre: { es: 'PL/SQL y T-SQL', en: 'PL/SQL and T-SQL' },
        nivel: 'intermedio',
        usos: [
          { trabajo: 'netcore', para: { es: 'Procedimientos almacenados en SQL Server', en: 'Stored procedures in SQL Server' } },
          { ramo: 'procedimientos', para: { es: 'PL/SQL en Oracle', en: 'PL/SQL in Oracle' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('MongoDB'),
        usos: [
          { proyecto: 'monitor-de-bebes', para: { es: 'Usuarios, sensores y cada alerta', en: 'Users, sensors and every alert' } },
        ],
      },
      {
        nombre: { es: 'ETL y cubos OLAP', en: 'ETL and OLAP cubes' },
        usos: [
          { proyecto: 'kentfoods', para: { es: 'La carga con SSIS y el cubo con SSAS', en: 'Loading with SSIS and the cube with SSAS' } },
          { ramo: 'procesos', para: { es: 'ETL para mover y ordenar datos', en: 'ETL to move and clean data' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Power BI'),
        nivel: 'intermedioAvanzado',
        usos: [
          { ramo: 'inteligencia', para: { es: 'Paneles para mirar los datos', en: 'Dashboards to look at the data' } },
        ],
      },
    ],
  },
  {
    nombre: { es: 'Frontend', en: 'Frontend' },
    habilidades: [
      {
        nombre: igualEnLosDosIdiomas('HTML'),
        nivel: 'avanzado',
        usos: [
          { proyecto: 'agenda-barberia', para: { es: 'Las pantallas de barberos y administrador', en: 'The barber and manager screens' } },
          { proyecto: 'tupractica', para: { es: 'Páginas que funcionan sin JavaScript', en: 'Pages that work without JavaScript' } },
          { proyecto: 'kentfoods', para: { es: 'El explorador de ventas', en: 'The sales explorer' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('JavaScript'),
        nivel: 'intermedio',
        usos: [
          { proyecto: 'agenda-barberia', para: { es: 'El servidor y todas las pantallas', en: 'The server and every screen' } },
          { proyecto: 'creador-de-dialogos', para: { es: 'El editor completo, sin librerías', en: 'The whole editor, with no libraries' } },
          { proyecto: 'mapa-de-sismos', para: { es: 'Pide los sismos y los dibuja en el mapa', en: 'Fetches the earthquakes and draws them on the map' } },
        ],
      },
      {
        nombre: { es: 'TypeScript y Angular', en: 'TypeScript and Angular' },
        nivel: 'intermedio',
        usos: [
          { proyecto: 'desafio-universitario', para: { es: 'Todo el código de la aplicación móvil', en: 'All the code of the mobile app' } },
          { ramo: 'moviles', para: { es: 'El ramo donde nació esa aplicación', en: 'The course where that app began' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Ionic'),
        usos: [
          { proyecto: 'desafio-universitario', para: { es: 'La aplicación móvil: menús, avisos y formularios', en: 'The mobile app: menus, notices and forms' } },
          { ramo: 'moviles', para: { es: 'El ramo donde nació esa aplicación', en: 'The course where that app began' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Bootstrap'),
        usos: [
          { proyecto: 'tupractica', para: { es: 'El diseño de la primera versión, de 2024', en: 'The design of the first version, from 2024' } },
          { ramo: 'web', para: { es: 'Mundo Verde y casi todos mis sitios de la carrera', en: 'Mundo Verde and almost every site from my degree' } },
        ],
      },
    ],
  },
  {
    nombre: { es: 'Trabajo diario', en: 'Day to day' },
    habilidades: [
      {
        nombre: igualEnLosDosIdiomas('Scrum'),
        usos: [
          { trabajo: 'confidencial', para: { es: 'Entregas por sprint, en equipo', en: 'Deliveries every sprint, as a team' } },
          { ramo: 'scrum', para: { es: 'Un ramo dedicado solo a esto', en: 'A course just about this' } },
        ],
      },
      {
        nombre: { es: 'Pruebas y QA', en: 'Testing and QA' },
        usos: [
          { proyecto: 'agenda-barberia', para: { es: '59 pruebas de reglas, permisos y seguridad', en: '59 tests of rules, permissions and security' } },
          { proyecto: 'tupractica', para: { es: '17 pruebas de calce, permisos y correos', en: '17 tests of matching, permissions and emails' } },
          { ramo: 'calidad', para: { es: 'El plan de pruebas de Garden Store, hecha por otro equipo', en: 'The test plan for Garden Store, built by another team' } },
        ],
      },
      {
        nombre: { es: 'Git y GitHub', en: 'Git and GitHub' },
        usos: [
          { proyecto: 'desafio-universitario', para: { es: 'El código está publicado en GitHub', en: 'The code is published on GitHub' } },
          { proyecto: 'iced-island', para: { es: 'El historial de versiones del juego', en: 'The version history of the game' } },
        ],
      },
      {
        nombre: { es: 'Desarrollo asistido por IA', en: 'AI-assisted development' },
        usos: [
          { proyecto: 'agenda-barberia' },
          { proyecto: 'autobuscador' },
          { proyecto: 'iced-island' },
        ],
      },
      {
        nombre: { es: 'DevOps y Docker', en: 'DevOps and Docker' },
        usos: [
          { proyecto: 'tupractica', para: { es: 'Mi proyecto final de la carrera, hoy listo para Railway', en: 'My final degree project, now ready for Railway' } },
          { proyecto: 'agenda-barberia', para: { es: 'El mismo sistema, listo para un servidor', en: 'The same system, ready for a server' } },
        ],
      },
      {
        nombre: igualEnLosDosIdiomas('Unity'),
        usos: [
          { proyecto: 'iced-island', para: { es: 'La versión original, con hielo que se derrite', en: 'The original version, with ice that melts' } },
        ],
      },
    ],
  },
];
