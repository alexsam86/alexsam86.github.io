/** La ventana del programa: busca, muestra la lista, el detalle y el correo. */
import { OFERTAS, PORTALES } from './ofertas.js';
import { analizarOferta, maneja, normalizar, tecnologiasDeOferta } from './analisis.js';
import { SIN_INDICAR, criteriosIniciales, evaluarOferta, formatearSueldo, normalizarEmpresa, separarLista } from './filtros.js';
import { construirCorreo, revisarCorreo } from './correo.js';

const MILISEGUNDOS_POR_BUSQUEDA = 110;
const buscarElemento = (identificador) => document.getElementById(identificador);
const REEMPLAZOS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const proteger = (valor) => String(valor).replace(/[&<>"']/g, (signo) => REEMPLAZOS[signo]);
const esperar = (milisegundos) => new Promise((resolver) => { setTimeout(resolver, milisegundos); });

const curriculum = {
  nombre: 'Sammy Alayoubi',
  conocimientos: ['C#', '.NET Framework', 'SQL Server', 'SQL', 'Python', 'Django', 'APIs REST', 'Git', 'GitHub', 'Unity', 'Tkinter', 'SQLite'],
};
const criterios = criteriosIniciales();
let encontradas = [];
let elegida = null;
let vistaActual = 'todas';
let detenida = false;
let buscando = false;

// ---------- Filtros ----------

const CASILLAS = {
  modalidades: { titulo: 'Modalidad', opciones: ['Remoto', 'Híbrido', 'Presencial'] },
  niveles: { titulo: 'Nivel', opciones: ['Práctica/Trainee', 'Junior', 'Semi Senior', 'Senior', 'Lead/Jefatura', SIN_INDICAR] },
};

function dibujarFiltros() {
  const lista = (nombre, titulo, filas) => `<label>${titulo}<textarea name="${nombre}" rows="${filas}">${proteger(criterios[nombre].join(', '))}</textarea></label>`;
  const numero = (nombre, titulo, extras) => `<label>${titulo}<input type="number" name="${nombre}" value="${criterios[nombre]}" ${extras}></label>`;
  const casilla = (nombre, titulo) => `<label class="casilla"><input type="checkbox" name="${nombre}"${criterios[nombre] ? ' checked' : ''}> ${titulo}</label>`;
  const grupo = (nombre) => `<fieldset><legend>${CASILLAS[nombre].titulo}</legend>${CASILLAS[nombre].opciones.map((opcion) =>
    `<label class="casilla"><input type="checkbox" name="${nombre}" value="${opcion}"${criterios[nombre].includes(opcion) ? ' checked' : ''}> ${opcion}</label>`).join('')}</fieldset>`;
  buscarElemento('filtros').innerHTML = [
    lista('puestos', 'Puestos o cargos', 4),
    lista('habilidades', 'Mis habilidades', 3),
    grupo('modalidades'),
    grupo('niveles'),
    numero('aniosMaximos', 'Años de experiencia, máximo', 'min="0" max="20"'),
    numero('salarioMinimo', 'Sueldo mínimo en pesos', 'min="0" step="50000"'),
    numero('diasMaximos', 'Días desde que se publicó', 'min="0" max="365"'),
    lista('ubicaciones', 'Lugares', 2),
    lista('excluirEnTitulo', 'Descartar si el título dice', 4),
    casilla('excluirInglesAvanzado', 'Descartar si pide inglés avanzado'),
    casilla('soloConCorreo', 'Solo si se postula por correo'),
    '<button type="reset">Volver al perfil inicial</button>',
  ].join('');
}

function leerFiltros() {
  const datos = new FormData(buscarElemento('filtros'));
  for (const nombre of ['puestos', 'habilidades', 'ubicaciones', 'excluirEnTitulo']) criterios[nombre] = separarLista(datos.get(nombre));
  for (const nombre of ['modalidades', 'niveles']) criterios[nombre] = datos.getAll(nombre);
  for (const nombre of ['aniosMaximos', 'salarioMinimo', 'diasMaximos']) criterios[nombre] = Number(datos.get(nombre)) || 0;
  for (const nombre of ['excluirInglesAvanzado', 'soloConCorreo']) criterios[nombre] = datos.has(nombre);
}

/** Vuelve a evaluar todo lo encontrado. Se llama con cada cambio de filtro, sin buscar otra vez. */
function evaluarTodas() {
  for (const oferta of encontradas) Object.assign(oferta, { coincidentes: [], desglose: [], puntaje: 0 }, evaluarOferta(oferta, criterios));
  dibujarLista();
}

// ---------- Búsqueda ----------

const registrar = (texto) => { buscarElemento('textoDelRegistro').textContent += `${texto}\n`; };
const escribirResumen = (texto) => { buscarElemento('resumen').textContent = texto; };

async function buscar() {
  if (buscando) return;
  buscando = true;
  detenida = false;
  const anteriores = new Map(encontradas.map((oferta) => [oferta.identificador, oferta]));
  encontradas = [];
  elegida = null;
  buscarElemento('buscar').disabled = true;
  buscarElemento('detener').disabled = false;
  const terminos = [...criterios.puestos, ...criterios.palabrasDeBusqueda];
  registrar(`===== Búsqueda iniciada ${new Date().toLocaleString('es-CL')} — portales: ${PORTALES.join(', ')}\nTérminos: ${terminos.join(', ') || '(ninguno)'}`);

  const vistas = new Set();
  const motivos = new Map();
  for (const portal of PORTALES) {
    for (const termino of terminos) {
      if (detenida) break;
      escribirResumen(`${portal}: buscando «${termino}»…`);
      await esperar(MILISEGUNDOS_POR_BUSQUEDA);
    }
    if (detenida) break;
    const delPortal = OFERTAS.map((oferta, posicion) => ({ ...oferta, identificador: posicion })).filter((oferta) => oferta.fuente === portal);
    // Algunas empresas publican la misma oferta en varios portales.
    const nuevas = delPortal.filter((oferta) => {
      const clave = `${normalizar(oferta.titulo)}|${normalizarEmpresa(oferta.empresa)}`;
      if (vistas.has(clave)) return false;
      vistas.add(clave);
      return true;
    });
    for (const oferta of nuevas) {
      const { estado = 'nueva', notas = '' } = anteriores.get(oferta.identificador) ?? {};
      encontradas.push({ ...analizarOferta(oferta), estado, notas });
    }
    evaluarTodas();
    const suyas = encontradas.filter((oferta) => oferta.fuente === portal);
    for (const { motivo, titulo } of suyas.filter((oferta) => oferta.motivo)) {
      registrar(`   ✖ ${titulo}: ${motivo}`);
      const clase = motivo.split(':')[0].replace(/\d+/, 'más');
      motivos.set(clase, (motivos.get(clase) ?? 0) + 1);
    }
    registrar(`✔ ${portal}: ${delPortal.length} encontradas, ${nuevas.length} sin repetir, ${suyas.filter((oferta) => !oferta.motivo).length} pasan los filtros`);
  }
  registrar(detenida ? 'Búsqueda detenida por el usuario.\n' : `Motivos de descarte más frecuentes: ${[...motivos].sort((primero, segundo) => segundo[1] - primero[1]).map(([motivo, cantidad]) => `${motivo} (${cantidad})`).join(', ')}\n`);
  buscando = false;
  buscarElemento('buscar').disabled = false;
  buscarElemento('detener').disabled = true;
  const enComputador = window.matchMedia('(min-width: 761px)').matches;
  if (enComputador) elegida = obtenerVisibles()[0]?.identificador ?? null;
  dibujarLista();
}

// ---------- Lista ----------

const VISTAS = {
  todas: { nombre: 'Todas', incluye: () => true },
  conCorreo: { nombre: 'Con correo', incluye: (oferta) => oferta.correos.length > 0 },
  favorita: { nombre: 'Favoritas', incluye: (oferta) => oferta.estado === 'favorita' },
  postulada: { nombre: 'Postuladas', incluye: (oferta) => oferta.estado === 'postulada' },
  descartadas: { nombre: 'No pasaron', incluye: () => true, rechazadas: true },
};
const estaRechazada = (oferta) => Boolean(oferta.motivo) || oferta.estado === 'descartada';
const listarVista = ({ incluye, rechazadas = false }) => encontradas.filter((oferta) => estaRechazada(oferta) === rechazadas && incluye(oferta));

function obtenerVisibles() {
  const palabras = normalizar(buscarElemento('textoBuscado').value).split(' ').filter(Boolean);
  return listarVista(VISTAS[vistaActual]).filter((oferta) => palabras.every((palabra) => oferta.texto.includes(palabra))).sort((primera, segunda) => segunda.puntaje - primera.puntaje);
}

const describirDias = (dias) => (dias === 0 ? 'Hoy' : dias === 1 ? 'Ayer' : `Hace ${dias} días`);
const NOMBRES_DE_ESTADO = { nueva: 'Nueva', favorita: 'Favorita', postulada: 'Postulada', descartada: 'Descartada' };

function dibujarLista() {
  const visibles = obtenerVisibles();
  buscarElemento('vistas').innerHTML = Object.entries(VISTAS).map(([clave, vista]) =>
    `<button type="button" data-vista="${clave}" aria-pressed="${clave === vistaActual}">${vista.nombre} ${listarVista(vista).length}</button>`).join('');
  buscarElemento('lista').innerHTML = visibles.map((oferta) => `
    <li><button type="button" data-oferta="${oferta.identificador}" aria-current="${oferta.identificador === elegida}"${oferta.estado === 'postulada' ? ' class="apagada"' : ''}>
      <span class="calce">${oferta.motivo ? '–' : oferta.puntaje}</span>
      <span><b>${proteger(oferta.titulo)}</b><span>${proteger(oferta.empresa)}, ${proteger(oferta.ubicacion)}</span></span>
      ${estaRechazada(oferta) ? `<span class="motivo">${proteger(oferta.motivo || 'la descartaste tú')}</span>`
    : `<span class="extra"><span>${oferta.modalidad}</span>${oferta.correos.length ? '<span>Con correo</span>' : ''}</span><span class="extra"><span>${describirDias(oferta.diasAtras)}</span><span>${NOMBRES_DE_ESTADO[oferta.estado]}</span></span>`}
    </button></li>`).join('') || `<li class="vacio">${buscando ? 'Buscando…' : 'No hay ofertas aquí. Afloja algún filtro o cambia de vista.'}</li>`;
  if (!buscando) {
    const pasan = listarVista(VISTAS.todas).length;
    escribirResumen(`${pasan} ofertas, ${listarVista(VISTAS.conCorreo).length} con correo para postular, ${encontradas.length - pasan} descartadas`);
  }
  dibujarDetalle();
}

// ---------- Detalle ----------

const obtenerElegida = () => encontradas.find((oferta) => oferta.identificador === elegida);

/** Marca en la descripción las habilidades y los correos encontrados. */
function resaltar(oferta) {
  const terminos = [...criterios.habilidades, ...oferta.correos].sort((primero, segundo) => segundo.length - primero.length)
    .map((termino) => termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!terminos.length) return proteger(oferta.descripcion);
  return oferta.descripcion.split(new RegExp(`((?<![\\p{L}\\p{N}])(?:${terminos.join('|')})(?![\\p{L}\\p{N}]))`, 'giu'))
    .map((parte, posicion) => (posicion % 2 ? `<mark>${proteger(parte)}</mark>` : proteger(parte))).join('');
}

function dibujarDetalle() {
  const oferta = obtenerElegida();
  buscarElemento('ofertas').classList.toggle('viendo-oferta', Boolean(oferta));
  if (!oferta) {
    buscarElemento('detalle').innerHTML = `<p class="vacio">${buscando ? 'Las ofertas van llegando a la lista.' : 'Elige una oferta para ver por qué calza contigo.'}</p>`;
    return;
  }
  const pedidas = tecnologiasDeOferta(oferta);
  const etiquetas = (lista, clase = '') => `<ul class="etiquetas">${lista.map((tecnologia) => `<li class="${clase}">${proteger(tecnologia)}</li>`).join('')}</ul>`;
  const tiene = pedidas.filter((tecnologia) => maneja(curriculum.conocimientos, tecnologia));
  const falta = pedidas.filter((tecnologia) => !tiene.includes(tecnologia));
  const condiciones = [
    ['Modalidad', oferta.modalidad], ['Nivel', oferta.nivel || SIN_INDICAR],
    ['Experiencia', oferta.aniosDeExperiencia === null ? 'No lo dice' : oferta.aniosDeExperiencia === 0 ? 'No piden' : `${oferta.aniosDeExperiencia} ${oferta.aniosDeExperiencia === 1 ? 'año' : 'años'}`],
    ['Sueldo', formatearSueldo(oferta) || 'No lo dice'], ['Idioma', oferta.idioma || 'No detectado'], ['Postular a', oferta.correos[0] ?? 'En el portal'],
    ['Publicada', `${describirDias(oferta.diasAtras)}, en ${oferta.fuente}`],
  ];
  const cambiar = (estado, texto, clase = '') => `<button type="button" class="${clase}" data-estado="${estado}" aria-pressed="${oferta.estado === estado}">${texto}</button>`;
  buscarElemento('detalle').innerHTML = `
    <button type="button" class="volver-a-la-lista" data-volver>Volver a la lista</button>
    <div class="titular">
      <span class="anillo" style="--parte: ${Math.min(100, oferta.puntaje)}">${oferta.motivo ? '–' : oferta.puntaje}</span>
      <div><h2>${proteger(oferta.titulo)}</h2><p>${proteger(oferta.empresa)}, ${proteger(oferta.ubicacion)}</p></div>
    </div>
    <div class="acciones">
      <button type="button" class="principal" data-preparar>Preparar correo</button>
      ${cambiar('favorita', 'Favorita')}${cambiar('postulada', 'Ya postulé')}${cambiar('descartada', 'Descartar', 'quitar')}
    </div>
    ${oferta.motivo ? `<h3>Por qué no pasó los filtros</h3><p>${proteger(oferta.motivo[0].toUpperCase() + oferta.motivo.slice(1))}.</p>` : ''}
    ${tiene.length ? `<h3>Lo que piden y tú sabes</h3>${etiquetas(tiene)}` : ''}
    ${falta.length ? `<h3>Lo que piden y no está en tu CV</h3>${etiquetas(falta, 'falta')}` : ''}
    <h3>Condiciones</h3><dl>${condiciones.map(([nombre, valor]) => `<dt>${nombre}</dt><dd>${proteger(valor)}</dd>`).join('')}</dl>
    ${oferta.desglose.length ? `<h3>De dónde sale el puntaje</h3><dl class="puntos">${oferta.desglose.map(([nombre, puntos]) => `<dt>${proteger(nombre)}</dt><dd>+${puntos}</dd>`).join('')}</dl>` : ''}
    <h3>Descripción</h3><p>${resaltar(oferta)}</p>
    <h3><label for="notas">Mis notas</label></h3><textarea id="notas" rows="2">${proteger(oferta.notas)}</textarea>`;
}

// ---------- Correo ----------

const leerBorrador = () => ({ para: buscarElemento('para').value, asunto: buscarElemento('asunto').value, cuerpo: buscarElemento('cuerpo').value });

function mostrarRevision() {
  const avisos = revisarCorreo(leerBorrador(), curriculum);
  buscarElemento('revision').innerHTML = avisos.map((aviso) => `<li class="problema">${proteger(aviso)}</li>`).join('') || '<li>Nada que no esté en tu CV ni datos pendientes.</li>';
  buscarElemento('enviar').disabled = avisos.length > 0;
}

function abrirCorreo() {
  const correo = construirCorreo(obtenerElegida(), curriculum);
  for (const campo of ['para', 'asunto', 'cuerpo']) buscarElemento(campo).value = correo[campo];
  buscarElemento('adaptaciones').innerHTML = correo.adaptaciones.map((adaptacion) => `<li>${proteger(adaptacion)}</li>`).join('');
  buscarElemento('copiar').textContent = 'Copiar texto';
  mostrarRevision();
  buscarElemento('ventanaDelCorreo').showModal();
}

// ---------- Eventos ----------

const pestanas = [...document.querySelectorAll('[role=tab]')];
function abrirPestana(elegidaAhora) {
  for (const pestana of pestanas) {
    const abierta = pestana === elegidaAhora;
    pestana.setAttribute('aria-selected', String(abierta));
    pestana.tabIndex = abierta ? 0 : -1;
    buscarElemento(pestana.getAttribute('aria-controls')).hidden = !abierta;
  }
}
for (const [posicion, pestana] of pestanas.entries()) {
  pestana.addEventListener('click', () => abrirPestana(pestana));
  pestana.addEventListener('keydown', (evento) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!paso) return;
    const siguiente = pestanas.at((posicion + paso) % pestanas.length);
    abrirPestana(siguiente);
    siguiente.focus();
  });
}

buscarElemento('buscar').addEventListener('click', buscar);
buscarElemento('detener').addEventListener('click', () => { detenida = true; });
buscarElemento('textoBuscado').addEventListener('input', dibujarLista);
buscarElemento('filtros').addEventListener('input', () => { leerFiltros(); evaluarTodas(); });
buscarElemento('filtros').addEventListener('submit', (evento) => evento.preventDefault());
buscarElemento('filtros').addEventListener('reset', (evento) => {
  evento.preventDefault();
  Object.assign(criterios, criteriosIniciales());
  dibujarFiltros();
  evaluarTodas();
});
buscarElemento('vistas').addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-vista]');
  if (!boton) return;
  vistaActual = boton.dataset.vista;
  dibujarLista();
  buscarElemento('vistas').querySelector(`[data-vista="${vistaActual}"]`).focus();
});
buscarElemento('lista').addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-oferta]');
  if (!boton) return;
  elegida = Number(boton.dataset.oferta);
  for (const otro of buscarElemento('lista').querySelectorAll('[data-oferta]')) otro.setAttribute('aria-current', String(otro === boton));
  dibujarDetalle();
  buscarElemento('detalle').scrollTop = 0;
  if (!window.matchMedia('(min-width: 761px)').matches) window.scrollTo(0, 0);
});
buscarElemento('detalle').addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  const oferta = obtenerElegida();
  if ('preparar' in boton.dataset) abrirCorreo();
  else if ('volver' in boton.dataset) { elegida = null; dibujarLista(); }
  else if (boton.dataset.estado) {
    oferta.estado = oferta.estado === boton.dataset.estado ? 'nueva' : boton.dataset.estado;
    dibujarLista();
    buscarElemento('detalle').querySelector(`[data-estado="${boton.dataset.estado}"]`)?.focus();
  }
});
buscarElemento('detalle').addEventListener('input', (evento) => { if (evento.target.id === 'notas') obtenerElegida().notas = evento.target.value; });

for (const campo of ['para', 'asunto', 'cuerpo']) buscarElemento(campo).addEventListener('input', mostrarRevision);
buscarElemento('enviar').addEventListener('click', () => {
  obtenerElegida().estado = 'postulada';
  registrar(`Correo preparado para ${leerBorrador().para} (en la prueba no se envía).`);
  buscarElemento('ventanaDelCorreo').close();
  dibujarLista();
});
buscarElemento('copiar').addEventListener('click', async () => {
  const { asunto, cuerpo } = leerBorrador();
  try {
    await navigator.clipboard.writeText(`${asunto}\n\n${cuerpo}`);
    buscarElemento('copiar').textContent = 'Copiado';
  } catch {
    buscarElemento('cuerpo').select();
    buscarElemento('copiar').textContent = 'Quedó seleccionado: cópialo con Ctrl+C';
  }
});

buscarElemento('nombre').value = curriculum.nombre;
buscarElemento('conocimientos').value = curriculum.conocimientos.join(', ');
buscarElemento('nombre').addEventListener('input', (evento) => { curriculum.nombre = evento.target.value.trim(); });
buscarElemento('conocimientos').addEventListener('input', (evento) => { curriculum.conocimientos = separarLista(evento.target.value); dibujarDetalle(); });

if (window.matchMedia('(max-width: 1120px)').matches) buscarElemento('panelDeFiltros').open = false;
dibujarFiltros();
buscar();
