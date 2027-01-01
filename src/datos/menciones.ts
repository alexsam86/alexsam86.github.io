import type { Mencion } from './clasificacion';

/**
 * Trabajos chicos, casi todos de la carrera. Los que llevaron a un proyecto grande no van aquí: se cuentan dentro
 * de ese proyecto, en su campo `historia`. En este orden calzan de a dos por fila en el teléfono.
 */
export const menciones: Mencion[] = [
  {
    identificador: 'counter-strike',
    anio: '2023',
    corto: { es: 'Counter-Strike', en: 'Counter-Strike' },
    nombre: { es: 'Predicción en Counter-Strike', en: 'Counter-Strike predictions' },
    relato: {
      es: 'Un modelo que estima cuántas bajas logra un jugador. Lo entrenamos entre dos, con 79 mil registros de partidas.',
      en: 'A model that estimates how many kills a player gets. Two of us trained it, with 79 thousand match records.',
    },
    herramientas: ['Python', 'scikit-learn', 'pandas'],
    areas: ['datos'],
    tipos: [],
    lenguajes: ['Python'],
  },
  {
    identificador: 'mascota-feliz',
    anio: '2023',
    corto: { es: 'Veterinaria', en: 'Vet clinic' },
    nombre: { es: 'Procesos de una veterinaria', en: 'Veterinary clinic processes' },
    relato: {
      es: 'Cómo trabajaba la clínica y cómo debía quedar, dibujado paso a paso para encontrar dónde se perdía tiempo.',
      en: 'How the clinic worked and how it should work, drawn step by step to find where time was being lost.',
    },
    herramientas: ['BPMN'],
    areas: ['gestion'],
    tipos: [],
    lenguajes: [],
  },
  {
    identificador: 'api-de-una-tienda',
    anio: '2023',
    corto: { es: 'API de una tienda', en: 'API for a shop' },
    nombre: { es: 'API de una tienda', en: 'API for a shop' },
    relato: {
      es: 'Un servicio para que otros sistemas lean y guarden clientes, ventas, bodegas y despachos. Tiene una parte REST y otra SOAP.',
      en: 'A service that lets other systems read and save customers, sales, warehouses and deliveries. It has a REST side and a SOAP side.',
    },
    herramientas: ['Django REST', 'SOAP', 'Postman'],
    areas: ['desarrollo', 'arquitectura'],
    tipos: ['web'],
    lenguajes: ['Python'],
  },
  {
    identificador: 'medserv',
    anio: '2023',
    corto: { es: 'MedServ', en: 'MedServ' },
    nombre: { es: 'Evaluación para MedServ', en: 'MedServ appraisal' },
    relato: {
      es: 'La propuesta de un sistema para una empresa de equipos médicos: qué existe ya en el mercado, cuánto cuesta y si conviene hacerlo.',
      en: 'A proposal for a medical equipment company: what the market already offers, what a system would cost and whether it is worth building.',
    },
    herramientas: [],
    areas: ['gestion'],
    tipos: [],
    lenguajes: [],
  },
  {
    identificador: 'asistencia-con-qr',
    anio: '2022',
    corto: { es: 'Asistencia con QR', en: 'QR attendance' },
    nombre: { es: 'Asistencia con código QR', en: 'QR code attendance' },
    relato: {
      es: 'Dos aplicaciones para el celular: el profesor genera el código de la clase y cada alumno lo escanea para quedar presente.',
      en: 'Two phone apps: the teacher creates the code for the class and each student scans it to be marked present.',
    },
    herramientas: ['Ionic', 'Angular'],
    areas: ['desarrollo'],
    tipos: ['movil'],
    lenguajes: ['TypeScript'],
  },
  {
    identificador: 'instalum',
    anio: '2021',
    corto: { es: 'Instalum', en: 'Instalum' },
    nombre: { es: 'Requisitos para Instalum', en: 'Requirements for Instalum' },
    relato: {
      es: 'Qué tenía que hacer un sistema de agenda y consultas para una empresa de puertas y ventanas que anotaba todo a mano.',
      en: 'What a scheduling and enquiry system had to do for a door and window company that wrote everything down by hand.',
    },
    herramientas: [],
    areas: ['gestion'],
    tipos: [],
    lenguajes: [],
  },
  {
    identificador: 'garden-store',
    anio: '2022',
    corto: { es: 'Garden Store', en: 'Garden Store' },
    nombre: { es: 'Pruebas a Garden Store', en: 'Testing Garden Store' },
    relato: {
      es: 'Una tienda de jardinería hecha por otro equipo. A nosotros nos tocó el control de calidad: el plan de pruebas y el informe de lo que cumplía.',
      en: 'A gardening shop built by another team. Our part was quality control: the test plan and a report on what met the requirements.',
    },
    herramientas: [],
    areas: ['qa'],
    tipos: ['web'],
    lenguajes: [],
  },
  {
    identificador: 'biblioduoc',
    anio: '2021',
    corto: { es: 'BiblioDUOC', en: 'BiblioDUOC' },
    nombre: { es: 'BiblioDUOC', en: 'BiblioDUOC' },
    relato: {
      es: 'Un programa de escritorio para los préstamos de una biblioteca: libros, usuarios, devoluciones y morosos.',
      en: 'A desktop program for library loans: books, members, returns and overdue items.',
    },
    herramientas: ['Java', 'NetBeans', 'MySQL'],
    areas: ['desarrollo'],
    tipos: ['escritorio'],
    lenguajes: ['Java', 'SQL'],
  },
];
