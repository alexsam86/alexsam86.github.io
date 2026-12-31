/** Une las reglas con las pantallas: qué mostrar en cada dirección y qué hace cada formulario. */
import * as reglas from './reglas.js';
import * as vistas from './vistas.js';

const contenido = document.getElementById('contenido');
const zonaDeCabecera = document.getElementById('cabecera');
const zonaDeAvisos = document.getElementById('avisos');
const ventanaDelCorreo = document.getElementById('correo');

let sesion = { tipo: 'estudiante', cuenta: reglas.primerEstudiante };
let avisosPendientes = [];

const estudianteActual = () => (sesion?.tipo === 'estudiante' ? sesion.cuenta : null);
const empresaActual = () => (sesion?.tipo === 'empresa' ? sesion.cuenta : null);
const avisar = (aviso) => avisosPendientes.push(aviso);

function irA(direccion) {
  if (location.hash === `#/${direccion}`) mostrar();
  else location.hash = `/${direccion}`;
}

function leerFiltros(parametros) {
  return {
    texto: parametros.get('texto') ?? '', region: parametros.get('region') ?? '', modalidad: parametros.getAll('modalidad'),
    pagada: parametros.has('pagada'), orden: parametros.get('orden') ?? '',
  };
}

const sinDatos = (campos) => Object.fromEntries(campos.map((campo) => [campo, '']));
const ANUNCIO_NUEVO = () => ({
  titulo: '', descripcion: '', habilidades: [], region: empresaActual().region, modalidad: 'hibrida', horas: 360, vacantes: 1, pagoMensual: 0, fechaCierre: '',
});

/** Cada dirección con su pantalla. `para` dice qué tipo de cuenta la puede ver. */
const RUTAS = [
  { patron: /^$/, titulo: 'TuPráctica, prácticas profesionales según lo que sabes', ver: () => {
    const vigentes = reglas.listarVigentes();
    const [ejemplo] = vigentes;
    return vistas.inicio({
      total: vigentes.length, ejemplo, recientes: vigentes.slice(0, 4).map((anuncio) => ({ anuncio })),
      // Muestra cómo se ve el calce con un perfil imaginario que tiene casi todo lo pedido.
      calceDeEjemplo: ejemplo && reglas.calcularCompatibilidad(ejemplo.habilidades, ejemplo.habilidades.slice(0, -1)),
    });
  } },
  { patron: /^practicas$/, titulo: 'Prácticas abiertas', ver: (sinUso, parametros) => {
    const filtros = leerFiltros(parametros);
    const estudiante = estudianteActual();
    return vistas.anuncios({ filtros, hayFiltros: parametros.size > 0, sinHabilidades: estudiante?.habilidades.length === 0, ...reglas.buscarAnuncios(filtros, estudiante) });
  } },
  { patron: /^practicas\/(\d+)$/, titulo: 'Práctica', ver: ([, identificador]) => {
    const anuncio = reglas.buscarAnuncio(identificador);
    if (!anuncio) return null;
    const estudiante = estudianteActual();
    return vistas.detalle({
      anuncio, cuenta: sesion?.cuenta, tipo: sesion?.tipo, esMio: anuncio.empresa === empresaActual(),
      calce: estudiante && reglas.calcularCompatibilidad(anuncio.habilidades, estudiante.habilidades), postulacion: estudiante && reglas.buscarPostulacion(anuncio, estudiante),
    });
  } },
  { patron: /^mis-postulaciones$/, para: 'estudiante', titulo: 'Mis postulaciones', ver: () => vistas.misPostulaciones({ postulaciones: reglas.listarPostulacionesDe(estudianteActual()) }) },
  { patron: /^perfil$/, para: 'estudiante', titulo: 'Mi perfil', ver: () => vistas.perfil({ datos: estudianteActual(), curriculum: estudianteActual().curriculum }) },
  { patron: /^empresa$/, para: 'empresa', titulo: 'Mis anuncios', ver: () => vistas.panelDeEmpresa({ propios: reglas.listarAnunciosDe(empresaActual()) }) },
  { patron: /^empresa\/nuevo$/, para: 'empresa', titulo: 'Publicar una práctica', ver: () => vistas.formularioDeAnuncio({ datos: ANUNCIO_NUEVO() }) },
  { patron: /^empresa\/(\d+)$/, para: 'empresa', titulo: 'Postulantes', ver: ([, identificador]) => {
    const anuncio = buscarPropio(identificador);
    if (!anuncio) return null;
    const recibidas = reglas.listarPostulaciones(anuncio)
      .sort((primera, segunda) => segunda.compatibilidad - primera.compatibilidad || primera.fecha - segunda.fecha)
      .map((postulacion) => ({ postulacion, calce: reglas.calcularCompatibilidad(anuncio.habilidades, postulacion.estudiante.habilidades) }));
    return vistas.postulantes({ anuncio, recibidas });
  } },
  { patron: /^empresa\/(\d+)\/editar$/, para: 'empresa', titulo: 'Editar anuncio', ver: ([, identificador]) => {
    const anuncio = buscarPropio(identificador);
    return anuncio && vistas.formularioDeAnuncio({ datos: anuncio, identificador });
  } },
  { patron: /^entrar$/, titulo: 'Entrar', ver: () => vistas.entrar() },
  { patron: /^registro\/(estudiante|empresa)$/, titulo: 'Crear cuenta', ver: ([, tipo]) =>
    vistas.registro({ tipo, datos: { ...sinDatos(['nombre', 'apellido', 'correo', 'carrera', 'institucion', 'nombreEmpresa', 'rubro']), region: 'metropolitana' } }) },
];

/** Una empresa solo encuentra sus propios anuncios. */
function buscarPropio(identificador) {
  const anuncio = reglas.buscarAnuncio(identificador);
  return anuncio?.empresa === empresaActual() ? anuncio : null;
}

function mostrar() {
  const [ruta, consulta = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const encontrada = RUTAS.map((posible) => ({ ...posible, partes: posible.patron.exec(ruta) })).find(({ partes }) => partes);
  if (encontrada?.para && encontrada.para !== sesion?.tipo) {
    irA(sesion ? (sesion.tipo === 'empresa' ? 'empresa' : 'practicas') : 'entrar');
    return;
  }
  dibujar(encontrada?.ver(encontrada.partes, new URLSearchParams(consulta)) ?? vistas.noExiste(), encontrada?.titulo ?? 'No existe', ruta);
  window.scrollTo(0, 0);
}

function dibujar(pagina, titulo, ruta) {
  document.title = titulo.includes('TuPráctica') ? titulo : `${titulo} | TuPráctica`;
  zonaDeCabecera.innerHTML = vistas.cabecera({ ruta, ...sesion });
  zonaDeAvisos.innerHTML = vistas.avisos(avisosPendientes);
  avisosPendientes = [];
  contenido.innerHTML = pagina;
  for (const boton of document.querySelectorAll('[data-cuenta]')) boton.setAttribute('aria-pressed', String(boton.dataset.cuenta === (sesion?.tipo ?? '')));
}

function entrarComo(tipo) {
  sesion = tipo === 'estudiante' ? { tipo, cuenta: reglas.primerEstudiante } : tipo === 'empresa' ? { tipo, cuenta: reglas.primeraEmpresa } : null;
  irA({ estudiante: 'practicas', empresa: 'empresa' }[tipo] ?? '');
}

const leerTextos = (formulario) => Object.fromEntries([...new FormData(formulario)].filter(([, valor]) => typeof valor === 'string').map(([campo, valor]) => [campo, valor.trim()]));
const leerElegidas = (formulario) => new FormData(formulario).getAll('habilidades');

/** Igual que el sitio real, mira los primeros bytes: la extensión la puede cambiar cualquiera. */
async function revisarCurriculum(archivo) {
  if (!archivo) return '';
  return (await archivo.slice(0, 5).text()) === '%PDF-' ? archivo.name : 'invalido';
}

/** Guarda y, si algo está mal, vuelve a mostrar el formulario con lo escrito y cada error en su campo. */
function intentar(guardar, volverAMostrar) {
  try {
    guardar();
  } catch (error) {
    if (!(error instanceof reglas.ErrorDeFormulario)) throw error;
    const [ruta] = location.hash.replace(/^#\/?/, '').split('?');
    dibujar(volverAMostrar(error.errores), document.title, ruta);
    contenido.querySelector('[aria-invalid], .error')?.scrollIntoView({ block: 'center' });
  }
}

const AL_ENVIAR = {
  buscar: (formulario) => irA(`practicas?${new URLSearchParams(leerTextos(formulario))}`),
  filtrar(formulario) {
    const parametros = new URLSearchParams([...new FormData(formulario)].filter(([, valor]) => valor !== ''));
    irA(`practicas?${parametros}`);
  },
  postular(formulario) {
    const aviso = reglas.postular(reglas.buscarAnuncio(formulario.dataset.anuncio), estudianteActual(), leerTextos(formulario).mensaje);
    avisar({ ...aviso, correo: aviso.postulo });
    if (aviso.postulo) irA('mis-postulaciones');
    else mostrar();
  },
  responder(formulario, boton) {
    const aviso = reglas.responder(formulario.dataset.postulacion, boton.value, empresaActual());
    avisar({ ...aviso, correo: aviso.tipo === 'success' });
    mostrar();
  },
  async perfil(formulario) {
    const datos = { ...leerTextos(formulario), habilidades: leerElegidas(formulario), curriculum: await revisarCurriculum(formulario.curriculum.files[0]) };
    intentar(() => {
      reglas.guardarPerfil(datos, estudianteActual());
      avisar({ tipo: 'success', texto: 'Perfil guardado. Los anuncios ya están ordenados según lo que sabes.' });
      irA('practicas');
    }, (errores) => vistas.perfil({ datos, errores, curriculum: estudianteActual().curriculum }));
  },
  anuncio(formulario) {
    const datos = { ...leerTextos(formulario), habilidades: leerElegidas(formulario) };
    const existente = formulario.dataset.anuncio ? buscarPropio(formulario.dataset.anuncio) : null;
    intentar(() => {
      const guardado = reglas.guardarAnuncio(datos, empresaActual(), existente);
      avisar({ tipo: 'success', texto: existente ? 'Cambios guardados.' : 'Tu anuncio ya está publicado.' });
      irA(existente ? `empresa/${guardado.identificador}` : `practicas/${guardado.identificador}`);
    }, (errores) => vistas.formularioDeAnuncio({ datos, errores, identificador: existente?.identificador }));
  },
  registro(formulario) {
    const { tipo } = formulario.dataset;
    const datos = leerTextos(formulario);
    intentar(() => {
      sesion = { tipo, cuenta: reglas.crearCuenta(tipo, datos) };
      avisar({ tipo: 'success', texto: 'Tu cuenta está lista.' });
      irA(tipo === 'estudiante' ? 'perfil' : 'empresa/nuevo');
    }, (errores) => vistas.registro({ tipo, datos, errores }));
  },
};

document.addEventListener('submit', (evento) => {
  const accion = AL_ENVIAR[evento.target.dataset.formulario];
  if (!accion) return;
  evento.preventDefault();
  accion(evento.target, evento.submitter);
});

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  if (boton.dataset.cuenta !== undefined) entrarComo(boton.dataset.cuenta);
  else if (boton.dataset.entrar) entrarComo(boton.dataset.entrar);
  else if ('salir' in boton.dataset) entrarComo('');
  else if ('verCorreo' in boton.dataset) {
    ventanaDelCorreo.querySelector('div').innerHTML = vistas.correo(reglas.correosEnviados.at(-1));
    ventanaDelCorreo.showModal();
  } else if (boton.dataset.apertura) {
    const anuncio = buscarPropio(boton.dataset.apertura);
    anuncio.abierto = !anuncio.abierto;
    avisar({ tipo: 'success', texto: anuncio.abierto ? 'El anuncio volvió a estar visible.' : 'El anuncio ya no recibe postulaciones.' });
    mostrar();
  }
});

window.addEventListener('hashchange', mostrar);
mostrar();
