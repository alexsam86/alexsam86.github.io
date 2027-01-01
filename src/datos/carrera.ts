import type { TextoEnDosIdiomas } from './perfil';

/** Un ramo de la carrera: una parada del mapa que se ve en la tarjeta de estudios. */
export interface Ramo {
  identificador: string;
  nombre: TextoEnDosIdiomas;
  /** Lo que se lee bajo la parada. */
  corto: TextoEnDosIdiomas;
  /** Semestre de la malla. Los complementarios no tienen uno fijo. */
  semestre?: number;
  relato: TextoEnDosIdiomas;
  herramientas?: string[];
  /** Identificador del proyecto que nació en el ramo. */
  proyecto?: string;
}

/** Varios ramos seguidos. Si terminan en un certificado, lleva su nombre oficial. */
export interface Tramo {
  identificador: string;
  /** En pantallas anchas, el mapa empieza una fila nueva con este tramo. */
  abreFila?: boolean;
  /** El color dice de qué área es: código, datos, sistemas, gestión o complementos. */
  tono: 'coral' | 'hielo' | 'bosque' | 'ambar' | 'violeta';
  nombre: TextoEnDosIdiomas;
  certificado?: TextoEnDosIdiomas;
  ramos: Ramo[];
}

/** Los ramos de Ingeniería en Informática de Duoc UC que cuentan qué aprendí. */
export const carrera: Tramo[] = [
  {
    identificador: 'programacion',
    tono: 'coral',
    nombre: { es: 'Programación', en: 'Programming' },
    certificado: { es: 'Programación de Software', en: 'Software Programming' },
    ramos: [
      {
        identificador: 'algoritmos',
        semestre: 1,
        nombre: { es: 'Programación de algoritmos', en: 'Algorithm programming' },
        corto: { es: 'Algoritmos', en: 'Algorithms' },
        relato: { es: 'Mis primeros programas: variables, condiciones, ciclos y funciones.', en: 'My first programs: variables, conditions, loops and functions.' },
        herramientas: ['Python'],
      },
      {
        identificador: 'escritorio',
        semestre: 2,
        nombre: { es: 'Desarrollo de software de escritorio', en: 'Desktop software development' },
        corto: { es: 'Escritorio', en: 'Desktop' },
        relato: { es: 'BiblioDUOC, un programa para los préstamos de una biblioteca: libros, usuarios, devoluciones y morosos.', en: 'BiblioDUOC, a program for library loans: books, members, returns and overdue items.' },
        herramientas: ['Java', 'NetBeans', 'MySQL'],
      },
      {
        identificador: 'web',
        semestre: 3,
        nombre: { es: 'Programación web', en: 'Web programming' },
        corto: { es: 'Web', en: 'Web' },
        relato: { es: 'Mundo Verde, una tienda de jardinería con carrito, ofertas y donaciones. La hicimos entre tres.', en: 'Mundo Verde, a gardening shop with a cart, offers and donations. Three of us built it.' },
        herramientas: ['Python', 'Django', 'MySQL', 'Bootstrap'],
      },
      {
        identificador: 'moviles',
        semestre: 4,
        nombre: { es: 'Programación de aplicaciones móviles', en: 'Mobile app programming' },
        corto: { es: 'Móviles', en: 'Mobile' },
        relato: { es: 'La tienda de computadores y una aplicación que pasa asistencia leyendo un código QR.', en: 'The computer shop, and an app that takes attendance by reading a QR code.' },
        herramientas: ['Angular', 'Ionic', 'TypeScript'],
        proyecto: 'desafio-universitario',
      },
    ],
  },
  {
    identificador: 'negocios',
    tono: 'hielo',
    nombre: { es: 'Inteligencia de negocios', en: 'Business intelligence' },
    certificado: { es: 'Inteligencia de Negocios', en: 'Business Intelligence' },
    ramos: [
      {
        identificador: 'procesos',
        semestre: 5,
        nombre: { es: 'BPM, gestión de procesos', en: 'BPM, process management' },
        corto: { es: 'Procesos', en: 'Processes' },
        relato: { es: 'Los procesos de una veterinaria, dibujados como eran y como debían quedar. Aquí usé ETL para mover y ordenar datos.', en: 'The processes of a veterinary clinic, mapped as they were and as they should be. I used ETL here to move and clean data.' },
        herramientas: ['BPMN', 'ETL'],
      },
      {
        identificador: 'inteligencia',
        semestre: 6,
        nombre: { es: 'Inteligencia de negocios', en: 'Business intelligence' },
        corto: { es: 'Negocios', en: 'Business' },
        relato: { es: 'Ventas sueltas convertidas en un modelo y un cubo que responden preguntas.', en: 'Raw sales turned into a model and a cube that answer questions.' },
        herramientas: ['SQL Server', 'SSIS', 'SSAS', 'Power BI'],
        proyecto: 'kentfoods',
      },
      {
        identificador: 'mineria',
        semestre: 7,
        nombre: { es: 'Minería de datos', en: 'Data mining' },
        corto: { es: 'Minería', en: 'Data mining' },
        relato: { es: 'Buscar patrones en muchos datos para anticipar lo que viene.', en: 'Finding patterns in a lot of data to anticipate what comes next.' },
      },
    ],
  },
  {
    identificador: 'ingles',
    tono: 'violeta',
    nombre: { es: 'Inglés', en: 'English' },
    certificado: { es: 'Internacional en Inglés Intermedio Alto', en: 'International Upper-Intermediate English' },
    ramos: [
      {
        identificador: 'ingles',
        semestre: 5,
        nombre: { es: 'Inglés intermedio alto', en: 'Upper-intermediate English' },
        corto: { es: 'Intermedio alto', en: 'Upper intermediate' },
        relato: { es: 'Cinco niveles seguidos, desde el básico hasta el intermedio alto.', en: 'Five levels in a row, from basic to upper intermediate.' },
      },
    ],
  },
  {
    identificador: 'datos',
    abreFila: true,
    tono: 'hielo',
    nombre: { es: 'Modelos de datos', en: 'Data models' },
    certificado: { es: 'Análisis y Desarrollo de Modelos de Datos', en: 'Data Model Analysis and Development' },
    ramos: [
      {
        identificador: 'modelamiento',
        semestre: 1,
        nombre: { es: 'Modelamiento de bases de datos', en: 'Database modelling' },
        corto: { es: 'Modelar', en: 'Modelling' },
        relato: { es: 'La base de datos de una empresa de buses: viajes, boletos, conductores y terminales.', en: 'The database of a bus company: trips, tickets, drivers and terminals.' },
        herramientas: ['Oracle SQL'],
      },
      {
        identificador: 'consultas',
        semestre: 2,
        nombre: { es: 'Consulta de bases de datos', en: 'Database queries' },
        corto: { es: 'Consultar', en: 'Queries' },
        relato: { es: 'Filtrar, unir y agrupar tablas para responder preguntas.', en: 'Filtering, joining and grouping tables to answer questions.' },
        herramientas: ['Oracle SQL'],
      },
      {
        identificador: 'procedimientos',
        semestre: 3,
        nombre: { es: 'Programación de bases de datos', en: 'Database programming' },
        corto: { es: 'Programar', en: 'Procedures' },
        relato: { es: 'Procedimientos y funciones que viven dentro de la base de datos.', en: 'Procedures and functions that live inside the database.' },
        herramientas: ['Oracle SQL', 'PL/SQL'],
      },
    ],
  },
  {
    identificador: 'arquitectura',
    tono: 'bosque',
    nombre: { es: 'Arquitectura de software', en: 'Software architecture' },
    certificado: { es: 'Arquitectura de Software', en: 'Software Architecture' },
    ramos: [
      {
        identificador: 'arquitectura',
        semestre: 4,
        nombre: { es: 'Arquitectura', en: 'Architecture' },
        corto: { es: 'Arquitectura', en: 'Architecture' },
        relato: { es: 'Un monitor con sensores de sonido, luz y temperatura que avisa por WhatsApp. Lo hicimos entre cinco y fui el líder del proyecto.', en: 'A monitor with sound, light and temperature sensors that sends alerts by WhatsApp. Five of us built it and I led the project.' },
        herramientas: ['Arduino', 'C++', 'Python', 'MongoDB'],
        proyecto: 'monitor-de-bebes',
      },
      {
        identificador: 'integracion',
        semestre: 5,
        nombre: { es: 'Integración de plataformas', en: 'Platform integration' },
        corto: { es: 'Integración', en: 'Integration' },
        relato: { es: 'La API de una tienda, con clientes, ventas, bodegas y despachos, para que otros sistemas la usen.', en: 'The API of a shop, with customers, sales, warehouses and deliveries, for other systems to use.' },
        herramientas: ['API REST', 'SOAP', 'Django', 'Postman'],
      },
      {
        identificador: 'seguridad',
        semestre: 6,
        nombre: { es: 'Seguridad en sistemas computacionales', en: 'Computer systems security' },
        corto: { es: 'Seguridad', en: 'Security' },
        relato: { es: 'Redes, virus y protección de datos, también lo que dice la ley. La práctica fue con Kali Linux.', en: 'Networks, viruses and data protection, including what the law says. The hands-on part used Kali Linux.' },
        herramientas: ['Kali Linux'],
      },
    ],
  },
  {
    identificador: 'complementaria',
    tono: 'violeta',
    nombre: { es: 'Formación complementaria', en: 'Elective courses' },
    ramos: [
      {
        identificador: 'scrum',
        nombre: { es: 'Scrum', en: 'Scrum' },
        corto: { es: 'Scrum', en: 'Scrum' },
        relato: { es: 'Un ramo dedicado a esta forma de trabajar en equipo. Hoy la uso en mi trabajo.', en: 'A course about this way of working as a team. I use it in my job today.' },
      },
      {
        identificador: 'machine-learning',
        nombre: { es: 'Machine learning', en: 'Machine learning' },
        corto: { es: 'Machine learning', en: 'Machine learning' },
        relato: { es: 'Un modelo que estima cuántas bajas logra un jugador de Counter-Strike, con 79 mil registros de partidas.', en: 'A model that estimates how many kills a Counter-Strike player gets, from 79 thousand match records.' },
        herramientas: ['Python', 'scikit-learn', 'pandas'],
      },
      {
        identificador: 'personas',
        nombre: { es: 'Gestión de recursos humanos', en: 'Human resources management' },
        corto: { es: 'Personas', en: 'People' },
        relato: { es: 'Cómo se organiza y se acompaña a un equipo de trabajo.', en: 'How to organise and support a team at work.' },
      },
    ],
  },
  {
    identificador: 'requerimientos',
    abreFila: true,
    tono: 'ambar',
    nombre: { es: 'Requerimientos', en: 'Requirements' },
    certificado: { es: 'Análisis y Planificación de Requerimientos Informáticos', en: 'IT Requirements Analysis and Planning' },
    ramos: [
      {
        identificador: 'requisitos',
        semestre: 1,
        nombre: { es: 'Diseño y gestión de requisitos', en: 'Requirements design and management' },
        corto: { es: 'Requisitos', en: 'Gathering' },
        relato: { es: 'Conversar con quien pide el sistema y dejar claro qué tiene que hacer.', en: 'Talking to whoever needs the system and making clear what it has to do.' },
      },
      {
        identificador: 'prototipos',
        semestre: 2,
        nombre: { es: 'Diseño de prototipos', en: 'Prototype design' },
        corto: { es: 'Prototipos', en: 'Prototypes' },
        relato: { es: 'Dibujar las pantallas y probarlas antes de programar.', en: 'Drawing the screens and trying them out before writing code.' },
      },
      {
        identificador: 'ingenieria',
        semestre: 3,
        nombre: { es: 'Ingeniería de software', en: 'Software engineering' },
        corto: { es: 'Ingeniería', en: 'Engineering' },
        relato: { es: 'Aquí nació TuPráctica: requisitos, diagramas y roles, en un equipo de cuatro.', en: 'TuPráctica was born here: requirements, diagrams and roles, in a team of four.' },
        proyecto: 'tupractica',
      },
    ],
  },
  {
    identificador: 'calidad',
    tono: 'ambar',
    nombre: { es: 'Calidad', en: 'Quality' },
    certificado: { es: 'Calidad de Software', en: 'Software Quality' },
    ramos: [
      {
        identificador: 'calidad',
        semestre: 4,
        nombre: { es: 'Calidad de software', en: 'Software quality' },
        corto: { es: 'Pruebas', en: 'Testing' },
        relato: { es: 'Planificar pruebas y comprobar que un programa cumple lo que se pidió. Probé Garden Store, una tienda hecha por otro equipo.', en: 'Planning tests and checking that a program does what was asked. I tested Garden Store, a shop built by another team.' },
      },
    ],
  },
  {
    identificador: 'proyectos',
    tono: 'ambar',
    nombre: { es: 'Gestión de proyectos', en: 'Project management' },
    certificado: { es: 'Gestión de Proyectos Informáticos', en: 'IT Project Management' },
    ramos: [
      {
        identificador: 'evaluacion',
        semestre: 5,
        nombre: { es: 'Evaluación de proyectos', en: 'Project appraisal' },
        corto: { es: 'Evaluar', en: 'Appraisal' },
        relato: { es: 'Calcular si un proyecto conviene antes de empezarlo.', en: 'Working out whether a project is worth it before starting.' },
      },
      {
        identificador: 'gestion',
        semestre: 6,
        nombre: { es: 'Gestión de proyectos informáticos', en: 'IT project management' },
        corto: { es: 'Gestionar', en: 'Managing' },
        relato: { es: 'Planificar un proyecto y seguirlo hasta la entrega, con metodologías ágiles y tradicionales.', en: 'Planning a project and following it through to delivery, with agile and traditional methods.' },
      },
      {
        identificador: 'riesgos',
        semestre: 7,
        nombre: { es: 'Gestión de riesgos', en: 'Risk management' },
        corto: { es: 'Riesgos', en: 'Risks' },
        relato: { es: 'Anticipar lo que puede salir mal y tener lista una respuesta.', en: 'Anticipating what can go wrong and having an answer ready.' },
      },
    ],
  },
  {
    identificador: 'cierre',
    tono: 'violeta',
    nombre: { es: 'Cierre', en: 'Finish' },
    ramos: [
      {
        identificador: 'capstone',
        semestre: 8,
        nombre: { es: 'Capstone, el proyecto final', en: 'Capstone, the final project' },
        corto: { es: 'Capstone', en: 'Capstone' },
        relato: { es: 'El último proyecto de la carrera, donde se junta todo lo anterior. Fue TuPráctica, y ahí vi DevOps.', en: 'The last project of the degree, where everything before comes together. It was TuPráctica, and there I learned DevOps.' },
        herramientas: ['Django', 'Bootstrap', 'DevOps'],
        proyecto: 'tupractica',
      },
    ],
  },
];

export const certificados = carrera.flatMap((tramo) => (tramo.certificado ? [tramo.certificado] : []));
