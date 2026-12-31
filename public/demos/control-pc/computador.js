/** El computador de mentira: ventanas, música, volumen, bloqueo y apagado. Solo cambia por las órdenes que recibe o por el mouse. */

const buscar = (identificador) => document.getElementById(identificador);
const pantalla = buscar('pantalla');
const zonaDeVentanas = buscar('ventanas');
const cursor = buscar('cursor');
const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor));
const escribirReloj = (fecha = new Date()) => fecha.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });

const CANCIONES = ['Garúa en Valparaíso', 'Última micro', 'Cordillera a las seis', 'Lámpara prendida'];
const SEGUNDOS_POR_CANCION = 190;
const SEGUNDOS_PARA_APAGAR = 60;
const LUGARES = [[15, 6], [23, 13], [31, 20], [39, 9], [19, 24]];

const estado = {
  situacion: 'activo', volumen: 40, silencio: false, sonando: false, cancion: 0, segundo: 24, apagadoEn: null,
  encendidoDesde: Date.now() - 72 * 60_000, texto: '', cuenta: '0', capturas: [], posicion: { horizontal: 62, vertical: 55 },
};
let relojDelVolumen = 0;
let siguienteCapa = 10;
let abiertas = 0;

const lista = (elementos) => `<ul>${elementos.map((elemento) => `<li>${elemento}</li>`).join('')}</ul>`;
const TECLAS_DE_CALCULADORA = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'];

/** `consumo`: lo que cada programa le suma al procesador, a la tarjeta de video y a la memoria. */
export const PROGRAMAS = {
  chrome: { nombre: 'Chrome', icono: '🌐', consumo: [6, 4, 1.1], dibujar: () => `<h3>Portafolio de Sammy</h3><p>Una pestaña cualquiera, para que haya algo que mover con la rueda.</p>${lista(Array.from({ length: 14 }, (sinUso, posicion) => `Resultado ${posicion + 1}`))}` },
  youtube: { nombre: 'YouTube', icono: '▶️', consumo: [9, 14, 1.4], dibujar: dibujarReproductor },
  discord: { nombre: 'Discord', icono: '💬', consumo: [3, 2, 0.5], dibujar: () => `<div class="oscura">${lista(['<b>Matías</b> ¿jugamos en la noche?', '<b>Camila</b> yo llego a las 9', '<b>Matías</b> dale'])}</div>` },
  docker: { nombre: 'Docker', icono: '🐳', consumo: [8, 0, 2.3], dibujar: () => lista(['postgres, funcionando', 'redis, funcionando', 'sitio, detenido']) },
  explorador: { nombre: 'Explorador', icono: '📁', consumo: [1, 0, 0.1], dibujar: () => lista(['📁 Documentos', '📁 Proyectos', ...estado.capturas.map((nombre) => `🖼️ ${nombre}`)]) },
  calculadora: { nombre: 'Calculadora', icono: '🧮', consumo: [0, 0, 0.1], dibujar: () => `<div class="cuentas"><output>${estado.cuenta}</output><div>${TECLAS_DE_CALCULADORA.map((tecla) => `<button type="button" data-tecla="${tecla}">${tecla.replace('*', '×').replace('/', '÷')}</button>`).join('')}</div></div>` },
  tareas: { nombre: 'Admin. de tareas', icono: '📊', consumo: [2, 0, 0.1], dibujar: dibujarAdministrador },
  configuracion: { nombre: 'Configuración', icono: '⚙️', consumo: [1, 0, 0.2], dibujar: () => lista(['Sistema', 'Bluetooth y dispositivos', 'Red e Internet', 'Personalización']) },
  notas: { nombre: 'Bloc de notas', icono: '📝', consumo: [0, 0, 0.1], dibujar: () => `<pre>${estado.texto.replace(/[&<>]/g, (signo) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[signo])}</pre>` },
  juego: { nombre: 'Juego 3D', icono: '🎮', consumo: [24, 71, 2.6], dibujar: () => `<div class="juego"><div class="cubo">${'<i></i>'.repeat(6)}</div></div>` },
};

function dibujarReproductor() {
  const avance = (estado.segundo / SEGUNDOS_POR_CANCION) * 100;
  return `<div class="reproductor${estado.sonando ? ' sonando' : ''}"><div class="ondas">${'<i></i>'.repeat(9)}</div>
    <strong>${CANCIONES[estado.cancion]}</strong><span>${estado.sonando ? 'Sonando' : 'En pausa'}</span><div class="avance"><i style="width: ${avance}%"></i></div></div>`;
}

function dibujarAdministrador() {
  const { procesador, video, memoria } = medir();
  const fila = (nombre, valor, parte) => `<li>${nombre}: ${valor}<span class="carga" style="width: ${parte}%"></span></li>`;
  return `<ul>${fila('Procesador', `${procesador} %`, procesador)}${fila('Tarjeta de video', `${video} %`, video)}${fila('Memoria', `${memoria.toFixed(1)} de 16 GB`, memoria * 6.25)}</ul>`;
}

// ---------- Ventanas ----------

const listarVentanas = () => [...zonaDeVentanas.children].sort((primera, segunda) => segunda.style.zIndex - primera.style.zIndex);
const obtenerActiva = () => listarVentanas().find((ventana) => !ventana.hidden);
const buscarVentana = (programa) => zonaDeVentanas.querySelector(`[data-programa="${programa}"]`);

function refrescar(programa) {
  const ventana = buscarVentana(programa);
  if (ventana) ventana.querySelector(':scope > div').innerHTML = PROGRAMAS[programa].dibujar();
}

function marcarActiva() {
  const activa = obtenerActiva();
  for (const ventana of zonaDeVentanas.children) ventana.classList.toggle('con-foco', ventana === activa);
  buscar('tareas').innerHTML = [...zonaDeVentanas.children].map((ventana) =>
    `<button type="button" data-traer="${ventana.dataset.programa}" class="${ventana === activa ? 'con-foco' : ''}">${PROGRAMAS[ventana.dataset.programa].nombre}</button>`).join('');
}

function traerAlFrente(ventana) {
  ventana.hidden = false;
  siguienteCapa += 1;
  ventana.style.zIndex = siguienteCapa;
  marcarActiva();
}

function abrir(programa) {
  let ventana = buscarVentana(programa);
  if (!ventana) {
    const [izquierda, arriba] = LUGARES[abiertas % LUGARES.length];
    abiertas += 1;
    ventana = document.createElement('section');
    ventana.className = 'ventana';
    ventana.dataset.programa = programa;
    ventana.style.cssText = `left: ${izquierda}%; top: ${arriba}%`;
    ventana.innerHTML = `<header>${PROGRAMAS[programa].nombre}<button type="button" data-cerrar aria-label="Cerrar ${PROGRAMAS[programa].nombre}">✕</button></header><div></div>`;
    zonaDeVentanas.append(ventana);
    refrescar(programa);
  }
  traerAlFrente(ventana);
  return `abrió ${PROGRAMAS[programa].nombre}`;
}

function cerrar(ventana) {
  if (!ventana) return 'no hay ventanas abiertas';
  const { programa } = ventana.dataset;
  if (programa === 'youtube') estado.sonando = false;
  ventana.remove();
  marcarActiva();
  return `cerró ${PROGRAMAS[programa].nombre}`;
}

// ---------- Avisos, volumen y música ----------

export function avisar(titulo, texto, duracion = 5000) {
  const aviso = document.createElement('p');
  aviso.innerHTML = `<b>${titulo}</b>${texto}`;
  buscar('avisosDelPc').append(aviso);
  setTimeout(() => aviso.remove(), duracion);
  return aviso;
}

function mostrarVolumen() {
  const cuadro = buscar('volumen');
  buscar('textoDelVolumen').textContent = estado.silencio ? 'En silencio' : `Volumen ${estado.volumen} %`;
  buscar('barraDelVolumen').style.width = `${estado.silencio ? 0 : estado.volumen}%`;
  cuadro.hidden = false;
  clearTimeout(relojDelVolumen);
  relojDelVolumen = setTimeout(() => { cuadro.hidden = true; }, 1600);
  return estado.silencio ? 'en silencio' : `volumen en ${estado.volumen} %`;
}

function cambiarVolumen(cuanto) {
  estado.volumen = limitar(estado.volumen + cuanto, 0, 100);
  estado.silencio = false;
  return mostrarVolumen();
}

function cambiarCancion(paso) {
  estado.cancion = (estado.cancion + paso + CANCIONES.length) % CANCIONES.length;
  estado.segundo = 0;
  estado.sonando = true;
  if (!buscarVentana('youtube')) abrir('youtube');
  refrescar('youtube');
  return `suena ${CANCIONES[estado.cancion]}`;
}

// ---------- Teclado y mouse ----------

function calcular(tecla) {
  if (tecla === 'Escape') estado.cuenta = '0';
  else if (tecla === '=' || tecla === 'Enter') {
    const partes = estado.cuenta.match(/^(-?[\d.]+)([-+*/])(-?[\d.]+)$/);
    if (partes) {
      const [primero, segundo] = [Number(partes[1]), Number(partes[3])];
      const resultado = { '+': primero + segundo, '-': primero - segundo, '*': primero * segundo, '/': primero / segundo }[partes[2]];
      estado.cuenta = Number.isFinite(resultado) ? String(Math.round(resultado * 1e8) / 1e8) : 'No se puede';
    }
  } else if (/^[\d.+\-*/]$/.test(tecla)) {
    if (/[-+*/]/.test(tecla) && /\d[-+*/]\d/.test(estado.cuenta)) calcular('=');
    estado.cuenta = /^(0|No se puede)$/.test(estado.cuenta) && /\d/.test(tecla) ? tecla : (estado.cuenta + tecla).slice(0, 14);
  }
  refrescar('calculadora');
}

function escribir(texto) {
  if (obtenerActiva()?.dataset.programa === 'calculadora') {
    for (const letra of texto) calcular(letra);
    return `calculadora: ${estado.cuenta}`;
  }
  if (obtenerActiva()?.dataset.programa !== 'notas') abrir('notas');
  estado.texto = (estado.texto + texto).slice(-600);
  refrescar('notas');
  return `escribió ${texto.length} letras`;
}

function tecla(nombre) {
  const activa = obtenerActiva();
  const programa = activa?.dataset.programa;
  if (programa === 'calculadora' && ['Enter', 'Escape'].includes(nombre)) calcular(nombre);
  else if (programa === 'notas' && nombre === 'Enter') escribir('\n');
  else if (programa === 'notas' && nombre === 'Retroceso') { estado.texto = estado.texto.slice(0, -1); refrescar('notas'); }
  else if (activa && ['Arriba', 'Abajo'].includes(nombre)) girarRueda(nombre === 'Arriba' ? -1 : 1);
  return activa ? `tecla ${nombre} en ${PROGRAMAS[programa].nombre}` : `tecla ${nombre}`;
}

function girarRueda(sentido) {
  const punto = obtenerPunto();
  const ventana = buscarVentanaEn(punto) ?? obtenerActiva();
  ventana?.querySelector(':scope > div').scrollBy({ top: sentido * 60, behavior: 'smooth' });
  return sentido < 0 ? 'rueda arriba' : 'rueda abajo';
}

function obtenerPunto() {
  const marco = pantalla.getBoundingClientRect();
  return { horizontal: marco.left + (marco.width * estado.posicion.horizontal) / 100, vertical: marco.top + (marco.height * estado.posicion.vertical) / 100 };
}
const contiene = (elemento, { horizontal, vertical }) => {
  const marco = elemento.getBoundingClientRect();
  return marco.width > 0 && horizontal >= marco.left && horizontal <= marco.right && vertical >= marco.top && vertical <= marco.bottom;
};
const buscarVentanaEn = (punto) => listarVentanas().find((ventana) => !ventana.hidden && contiene(ventana, punto));

export function moverCursor(horizontal, vertical) {
  estado.posicion.horizontal = limitar(estado.posicion.horizontal + horizontal, 0, 99);
  estado.posicion.vertical = limitar(estado.posicion.vertical + vertical, 0, 98);
  cursor.style.left = `${estado.posicion.horizontal}%`;
  cursor.style.top = `${estado.posicion.vertical}%`;
}

/** El clic del celular busca qué hay bajo el cursor, de lo más cercano a lo más lejano. */
function hacerClic() {
  cursor.classList.remove('pulso');
  void cursor.getBoundingClientRect();
  cursor.classList.add('pulso');
  const punto = obtenerPunto();
  const tapa = buscar('tapa');
  const dondeBuscar = !tapa.hidden ? [tapa]
    : [pantalla.querySelector('.menu-del-pc'), pantalla.querySelector('.tareas'), buscarVentanaEn(punto), buscar('iconos')].filter((zona) => zona && contiene(zona, punto));
  const [zona] = dondeBuscar;
  const boton = zona && [...zona.querySelectorAll('button')].find((candidato) => contiene(candidato, punto));
  if (boton) {
    const nombre = boton.getAttribute('aria-label') ?? boton.textContent.trim();
    boton.click();
    return `clic en ${nombre}`;
  }
  cerrarMenu();
  if (zona?.classList.contains('ventana')) { traerAlFrente(zona); return `clic en ${PROGRAMAS[zona.dataset.programa].nombre}`; }
  return 'clic en el escritorio';
}

const cerrarMenu = () => pantalla.querySelector('.menu-del-pc')?.remove();
function abrirMenu() {
  cerrarMenu();
  const menu = document.createElement('div');
  menu.className = 'menu-del-pc';
  menu.style.cssText = `left: ${Math.min(estado.posicion.horizontal, 78)}%; top: ${Math.min(estado.posicion.vertical, 66)}%`;
  menu.innerHTML = '<button type="button" data-traer="chrome">Abrir Chrome</button><button type="button" data-traer="notas">Nuevo documento</button><button type="button" data-traer="configuracion">Personalizar</button>';
  pantalla.append(menu);
  return 'clic derecho';
}

// ---------- Sistema ----------

function cambiarSituacion(situacion) {
  estado.situacion = situacion;
  estado.apagadoEn = null;
  if (situacion !== 'activo') estado.sonando = false;
  const tapa = buscar('tapa');
  tapa.hidden = situacion === 'activo';
  tapa.className = `tapa${situacion === 'bloqueado' ? ' bloqueo' : ''}`;
  tapa.innerHTML = {
    activo: '',
    bloqueado: `<strong>${escribirReloj()}</strong><span>PC bloqueado</span><button type="button" data-situacion="activo">Desbloquear</button>`,
    suspendido: '<button type="button" data-situacion="activo">Despertar el PC</button>',
    apagado: '<button type="button" data-situacion="encender">Encender el PC</button>',
  }[situacion];
  refrescar('youtube');
}

function encender() {
  zonaDeVentanas.replaceChildren();
  Object.assign(estado, { texto: '', cuenta: '0', encendidoDesde: Date.now() });
  marcarActiva();
  cambiarSituacion('activo');
}

let avisoDeApagado = null;
function programarApagado(accion) {
  estado.apagadoEn = { momento: Date.now() + SEGUNDOS_PARA_APAGAR * 1000, accion };
  avisoDeApagado?.remove();
  avisoDeApagado = avisar(accion === 'reiniciar' ? 'El PC se va a reiniciar' : 'El PC se va a apagar', '', SEGUNDOS_PARA_APAGAR * 1000 + 500);
  contarParaApagar();
  return `${accion} en ${SEGUNDOS_PARA_APAGAR} segundos`;
}
function contarParaApagar() {
  if (!estado.apagadoEn) return;
  const faltan = Math.ceil((estado.apagadoEn.momento - Date.now()) / 1000);
  if (faltan > 0) {
    avisoDeApagado.lastChild.textContent = `Faltan ${faltan} segundos. Cancélalo desde el celular.`;
    return;
  }
  avisoDeApagado.remove();
  if (estado.apagadoEn.accion === 'reiniciar') encender();
  else cambiarSituacion('apagado');
}

function guardarCaptura() {
  const destello = document.createElement('div');
  destello.className = 'destello';
  pantalla.append(destello);
  setTimeout(() => destello.remove(), 400);
  const nombre = `Captura ${estado.capturas.length + 1}.png`;
  estado.capturas.push(nombre);
  refrescar('explorador');
  avisar('Captura guardada', `${nombre} está en el Explorador.`);
  return `guardó ${nombre}`;
}

// ---------- Órdenes ----------

/** Todo lo que el celular puede pedir. Cada orden devuelve qué pasó. */
export const ORDENES = {
  anterior: () => cambiarCancion(-1),
  siguiente: () => cambiarCancion(1),
  pausa() {
    if (!buscarVentana('youtube')) abrir('youtube');
    estado.sonando = !estado.sonando;
    refrescar('youtube');
    return estado.sonando ? `suena ${CANCIONES[estado.cancion]}` : 'en pausa';
  },
  silenciar() { estado.silencio = !estado.silencio; return mostrarVolumen(); },
  bajarVolumen: () => cambiarVolumen(-6),
  subirVolumen: () => cambiarVolumen(6),
  escribir,
  tecla,
  abrir: (programa) => abrir(programa),
  cambiarVentana() {
    const visibles = listarVentanas();
    if (visibles.length < 2) return 'no hay otra ventana';
    traerAlFrente(visibles.at(-1));
    return `pasó a ${PROGRAMAS[obtenerActiva().dataset.programa].nombre}`;
  },
  mostrarEscritorio() {
    const ocultar = Boolean(obtenerActiva());
    for (const ventana of zonaDeVentanas.children) ventana.hidden = ocultar;
    marcarActiva();
    return ocultar ? 'mostró el escritorio' : 'devolvió las ventanas';
  },
  cerrarVentana: () => cerrar(obtenerActiva()),
  clic: hacerClic,
  clicDerecho: abrirMenu,
  ruedaArriba: () => girarRueda(-1),
  ruedaAbajo: () => girarRueda(1),
  captura: guardarCaptura,
  bloquear() { cambiarSituacion('bloqueado'); return 'PC bloqueado'; },
  suspender() { cambiarSituacion('suspendido'); return 'PC suspendido'; },
  apagar: () => programarApagado('apagar'),
  reiniciar: () => programarApagado('reiniciar'),
  cancelarApagado() {
    if (!estado.apagadoEn) return 'no había nada que cancelar';
    estado.apagadoEn = null;
    avisoDeApagado.remove();
    return 'apagado cancelado';
  },
  aviso() { avisar('Control PC', 'El celular está conectado y todo funciona.'); return 'mostró el aviso'; },
};

/** Suspendido o apagado, el servidor del PC no contesta. */
export const responde = () => ['activo', 'bloqueado'].includes(estado.situacion);

/** Lo que el celular pregunta cada dos segundos. El consumo depende de los programas abiertos. */
export function medir() {
  const programas = [...zonaDeVentanas.children].map((ventana) => PROGRAMAS[ventana.dataset.programa].consumo);
  const sumar = (posicion) => programas.reduce((suma, consumo) => suma + consumo[posicion], 0);
  const variar = (cuanto) => Math.round((Math.random() - 0.5) * cuanto);
  const procesador = limitar(4 + sumar(0) + variar(6), 1, 100);
  const video = limitar(1 + sumar(1) + variar(4), 0, 100);
  const juegaAhora = Boolean(buscarVentana('juego'));
  return {
    procesador, video,
    temperaturaDelProcesador: Math.round(48 + procesador * 0.36), temperaturaDeVideo: Math.round(42 + video * 0.34),
    frecuencia: 3600 + Math.round(procesador * 11), vatiosDelProcesador: Math.round(22 + procesador * 0.6), vatiosDeVideo: Math.round(12 + video * 0.6),
    memoria: Math.min(15.6, 5.2 + sumar(2)), memoriaDeVideo: Math.round(620 + video * 31),
    cuadros: juegaAhora ? 118 + variar(14) : null,
    bajada: estado.sonando ? 820 + variar(300) : 6 + variar(6), subida: 8 + variar(6),
    minutosEncendido: Math.floor((Date.now() - estado.encendidoDesde) / 60_000),
  };
}

// ---------- Uso directo y reloj ----------

pantalla.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton) {
    const ventana = evento.target.closest('.ventana');
    if (ventana) traerAlFrente(ventana);
    return;
  }
  if (boton.dataset.situacion) boton.dataset.situacion === 'encender' ? encender() : cambiarSituacion('activo');
  else if ('cerrar' in boton.dataset) cerrar(boton.closest('.ventana'));
  else if (boton.dataset.traer) { abrir(boton.dataset.traer); cerrarMenu(); }
  else if (boton.dataset.tecla) { calcular(boton.dataset.tecla); traerAlFrente(buscarVentana('calculadora')); }
});

setInterval(() => {
  buscar('reloj').textContent = escribirReloj();
  contarParaApagar();
  if (!estado.sonando) return;
  estado.segundo += 1;
  if (estado.segundo >= SEGUNDOS_POR_CANCION) cambiarCancion(1);
  else buscarVentana('youtube')?.querySelector('.avance i').style.setProperty('width', `${(estado.segundo / SEGUNDOS_POR_CANCION) * 100}%`);
}, 1000);
setInterval(() => refrescar('tareas'), 2000);

buscar('iconos').innerHTML = ['juego', 'explorador', 'notas'].map((programa) => `<button type="button" data-traer="${programa}"><b aria-hidden="true">${PROGRAMAS[programa].icono}</b>${PROGRAMAS[programa].nombre}</button>`).join('');
buscar('reloj').textContent = escribirReloj();
moverCursor(0, 0);
abrir('chrome');
