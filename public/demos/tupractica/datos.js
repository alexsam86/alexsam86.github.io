/** Empresas, estudiantes y prácticas inventadas. Son las mismas que carga el proyecto en Django para probar el sitio. */

export const HABILIDADES = [
  "Python", "Django", "C#", ".NET", "SQL", "PostgreSQL", "JavaScript", "TypeScript",
  "Angular", "React", "HTML y CSS", "Git", "APIs REST", "Docker", "Linux", "Redes",
  "Soporte a usuarios", "Excel", "Power BI", "Figma", "Pruebas de software", "Java",
];

export const EMPRESAS = [
  { nombre: "Cobalto Software", rubro: "Desarrollo de software", region: "metropolitana", descripcion: "Hacemos sistemas de inventario para ferreterías y distribuidoras. Somos 14 personas." },
  { nombre: "Mañío Analítica", rubro: "Análisis de datos", region: "biobio", descripcion: "Ordenamos datos de producción para plantas forestales y pesqueras del sur." },
  { nombre: "Raulí Servicios", rubro: "Soporte informático", region: "valparaiso", descripcion: "Mantenemos equipos y redes de colegios y centros de salud." },
  { nombre: "Boldo Sistemas", rubro: "Desarrollo de software", region: "metropolitana", descripcion: "Desarrollamos aplicaciones para empresas de transporte." },
  { nombre: "Nube Austral", rubro: "Infraestructura en la nube", region: "los_lagos", descripcion: "Administramos servidores y respaldos para pymes." },
];

export const ANUNCIOS = [
  {
    empresa: 0, titulo: "Práctica en desarrollo web con Django", region: "metropolitana", modalidad: "hibrida", horas: 360, pagoMensual: 350000, vacantes: 2, diasParaElCierre: 34,
    habilidades: ["Python", "Django", "SQL", "Git", "APIs REST"],
    descripcion: "Vas a trabajar en el módulo de bodegas de nuestro sistema de inventario. Empezarás corrigiendo errores pequeños con alguien del equipo y después tendrás una mejora propia.\n\nRevisamos cada cambio en conjunto antes de publicarlo.",
  },
  {
    empresa: 3, titulo: "Práctica en desarrollo .NET", region: "metropolitana", modalidad: "presencial", horas: 480, pagoMensual: 400000, vacantes: 1, diasParaElCierre: 27,
    habilidades: ["C#", ".NET", "SQL", "Git"],
    descripcion: "Apoyarás la mantención de un sistema de rutas y despachos: procedimientos almacenados, reportes y nuevas pantallas.\n\nTendrás una persona a cargo durante toda la práctica.",
  },
  {
    empresa: 1, titulo: "Práctica en análisis de datos", region: "biobio", modalidad: "remota", horas: 320, pagoMensual: 300000, vacantes: 2, diasParaElCierre: 41,
    habilidades: ["SQL", "Python", "Excel", "Power BI"],
    descripcion: "Limpiarás datos de producción y armarás paneles que después usan los jefes de planta.\n\nNo necesitas saber de la industria: te la enseñamos la primera semana.",
  },
  {
    empresa: 2, titulo: "Práctica en soporte y redes", region: "valparaiso", modalidad: "presencial", horas: 360, pagoMensual: 280000, vacantes: 3, diasParaElCierre: 19,
    habilidades: ["Soporte a usuarios", "Redes", "Linux"],
    descripcion: "Atenderás solicitudes de colegios, configurarás equipos y saldrás a terreno con un técnico.",
  },
  {
    empresa: 0, titulo: "Práctica en desarrollo de interfaces", region: "metropolitana", modalidad: "remota", horas: 320, pagoMensual: 320000, vacantes: 1, diasParaElCierre: 22,
    habilidades: ["TypeScript", "Angular", "HTML y CSS", "Git", "Figma"],
    descripcion: "Pasarás diseños a pantallas reales y mejorarás las que ya existen, sobre todo en el celular.",
  },
  {
    empresa: 4, titulo: "Práctica en operaciones en la nube", region: "los_lagos", modalidad: "hibrida", horas: 400, pagoMensual: 360000, vacantes: 1, diasParaElCierre: 48,
    habilidades: ["Linux", "Docker", "Redes", "Python"],
    descripcion: "Automatizarás respaldos y revisarás alertas de servidores junto al equipo de guardia.",
  },
  {
    empresa: 3, titulo: "Práctica en pruebas de software", region: "metropolitana", modalidad: "hibrida", horas: 320, pagoMensual: 0, vacantes: 2, diasParaElCierre: 15,
    habilidades: ["Pruebas de software", "SQL", "Git"],
    descripcion: "Escribirás casos de prueba, buscarás errores antes que los clientes y aprenderás a automatizar los más repetidos.",
  },
];

export const ESTUDIANTES = [
  { nombre: "Valentina", apellido: "Rojas", carrera: "Ingeniería en Informática", institucion: "Instituto del Puerto", region: "metropolitana", habilidades: ["Python", "Django", "SQL", "Git", "HTML y CSS", "Linux"] },
  { nombre: "Matías", apellido: "Fuentes", carrera: "Analista Programador", institucion: "Instituto Los Aromos", region: "metropolitana", habilidades: ["Python", "Django", "SQL", "Git", "APIs REST", "Docker"] },
  { nombre: "Camila", apellido: "Soto", carrera: "Ingeniería en Informática", institucion: "Universidad del Estero", region: "valparaiso", habilidades: ["JavaScript", "React", "HTML y CSS", "Git", "SQL"] },
  { nombre: "Diego", apellido: "Paredes", carrera: "Técnico en Redes", institucion: "Instituto del Puerto", region: "valparaiso", habilidades: ["Redes", "Linux", "Soporte a usuarios"] },
  { nombre: "Antonia", apellido: "Vera", carrera: "Ingeniería en Informática", institucion: "Universidad del Estero", region: "biobio", habilidades: ["Python", "SQL", "APIs REST", "Excel"] },
];

export const POSTULACIONES = [
  { estudiante: 1, anuncio: 0, estado: "pendiente", diasAtras: 2, mensaje: "Hice una API con Django para mi proyecto de título. Puedo empezar en marzo, cuatro días a la semana." },
  { estudiante: 0, anuncio: 0, estado: "pendiente", diasAtras: 3, mensaje: "Me interesa aprender a trabajar con revisión de código. Tengo dos proyectos en Django publicados." },
  { estudiante: 4, anuncio: 0, estado: "pendiente", diasAtras: 1, mensaje: "Sé Python y APIs, y estoy aprendiendo Django por mi cuenta." },
  { estudiante: 2, anuncio: 0, estado: "rechazada", diasAtras: 6, mensaje: "Vengo del lado visual, pero quiero acercarme al servidor." },
  { estudiante: 0, anuncio: 2, estado: "aprobada", diasAtras: 9, mensaje: "Me gustan los datos y ya uso SQL a diario." },
  { estudiante: 0, anuncio: 6, estado: "pendiente", diasAtras: 4, mensaje: "" },
  { estudiante: 3, anuncio: 3, estado: "aprobada", diasAtras: 8, mensaje: "Ya hice soporte en el laboratorio de mi instituto." },
];
