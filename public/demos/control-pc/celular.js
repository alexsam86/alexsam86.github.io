/** La aplicación del celular: muestra el estado del PC y manda una orden con cada toque. */
import { ORDENES, PROGRAMAS, avisar, medir, moverCursor, responde } from './computador.js';

const MILISEGUNDOS_ENTRE_CONSULTAS = 2000;
const ORDENES_A_LA_VISTA = 5;
const PIN_DE_PRUEBA = '1234';
/** Cuánto avanza el cursor del PC por cada píxel que se desliza el dedo. */
const VELOCIDAD_DEL_MOUSE = 0.16;

const buscar = (identificador) => document.getElementById(identificador);
const paginas = buscar('paginas');
const conexion = buscar('conexion');
const escribirHora = () => new Date().toLocaleTimeString('es-CL', { hour12: false });
const esperar = (milisegundos) => new Promise((resolver) => { setTimeout(resolver, milisegundos); });

let paginaActual = 'panel';
let relojDelEspejo = 0;

// ---------- Conexión con el PC ----------

function anotarOrden(nombre, resultado, fallo = false) {
  const fila = document.createElement('li');
  fila.classList.toggle('fallo', fallo);
  for (const texto of [escribirHora(), nombre, resultado]) fila.append(Object.assign(document.createElement('span'), { textContent: texto }));
  buscar('ordenes').prepend(fila);
  while (buscar('ordenes').children.length > ORDENES_A_LA_VISTA) buscar('ordenes').lastChild.remove();
}

async function ordenar(orden, dato, nombre) {
  // Un poco de demora, como en la red de una casa.
  await esperar(30 + Math.random() * 50);
  if (!responde()) {
    anotarOrden(nombre, 'el PC no contesta', true);
    mostrarConexion();
    return;
  }
  anotarOrden(nombre, `el PC contesta: ${ORDENES[orden](dato)}`);
}

function mostrarConexion() {
  const conectado = responde();
  conexion.textContent = conectado ? `● Conectado al PC de prueba, ${escribirHora()}` : '● Sin respuesta del PC';
  conexion.classList.toggle('cortada', !conectado);
}

function consultar() {
  mostrarConexion();
  const monitor = buscar('monitor');
  if (monitor && responde()) monitor.innerHTML = dibujarMedidas(medir());
}

// ---------- Páginas ----------

const medida = (nombre, valor, detalle) => `<dl class="medida"><dt>${nombre}</dt><dd class="valor">${valor}</dd><dd>${detalle}</dd></dl>`;
const escribirDuracion = (minutos) => (minutos >= 60 ? `${Math.floor(minutos / 60)} h ${minutos % 60} min` : `${minutos} min`);

const dibujarMedidas = (datos) => [
  medida('CPU', `${datos.procesador}%, ${datos.temperaturaDelProcesador} °C`, `${datos.frecuencia} MHz, ${datos.vatiosDelProcesador} W`),
  medida('GPU', `${datos.video}%, ${datos.temperaturaDeVideo} °C`, `${datos.vatiosDeVideo} W, ventilador 47%`),
  medida('RAM', `${datos.memoria.toFixed(1)} / 16 GB`, `${Math.round(datos.memoria * 6.25)}% en uso`),
  medida('VRAM', `${datos.memoriaDeVideo} MB`, 'de 4096 MB'),
  medida('FPS', datos.cuadros ?? '–', datos.cuadros ? 'Juego 3D' : 'Sin juego 3D activo'),
  medida('Red', `↓ ${datos.bajada} KB/s`, `↑ ${datos.subida} KB/s`),
  medida('Disco C:', '215 GB libres', 'de 930 GB'),
  medida('Encendido', escribirDuracion(datos.minutosEncendido), 'desde el último inicio'),
].join('');

const tecla = (nombre, atributos, clase = '') => `<button type="button" class="tecla ${clase}" ${atributos}>${nombre}</button>`;
const orden = (nombre, cual, dato = '', clase = '') => tecla(nombre, `data-orden="${cual}" data-dato="${dato}"`, clase);
const seccion = (titulo, teclas) => `<h3>${titulo}</h3><div class="rejilla">${teclas.join('')}</div>`;

const PAGINAS = {
  panel: () => [
    `<h3>Monitor del PC</h3><div class="rejilla" id="monitor">${dibujarMedidas(medir())}</div>`,
    seccion('Control directo', [
      tecla('🖱️ Mouse táctil', 'data-ir="mouse"', 'directa'), tecla('⌨️ Escribir texto', 'data-ir="texto"', 'directa'),
      tecla('👁️ Ver pantalla del PC', 'data-ir="espejo"', 'directa'), orden('📸 Guardar captura', 'captura'),
    ]),
    seccion('Música y video', [
      orden('⏮ Anterior', 'anterior'), orden('⏯ Play / Pausa', 'pausa'), orden('⏭ Siguiente', 'siguiente'),
      orden('🔇 Silenciar', 'silenciar'), orden('🔉 Bajar volumen', 'bajarVolumen'), orden('🔊 Subir volumen', 'subirVolumen'),
    ]),
    seccion('Teclado', [
      orden('↑ Arriba', 'tecla', 'Arriba'), orden('↓ Abajo', 'tecla', 'Abajo'), orden('Enter', 'tecla', 'Enter'),
      orden('Retroceso', 'tecla', 'Retroceso'), orden('Escape', 'tecla', 'Escape', 'ancha'),
    ]),
    seccion('Ventanas', [
      orden('Cambiar ventana', 'cambiarVentana'), orden('Mostrar escritorio', 'mostrarEscritorio'), orden('Cerrar ventana', 'cerrarVentana', '', 'peligrosa ancha'),
    ]),
    seccion('Programas', ['chrome', 'youtube', 'discord', 'docker', 'explorador', 'calculadora', 'tareas', 'configuracion']
      .map((programa) => orden(`${PROGRAMAS[programa].icono} ${PROGRAMAS[programa].nombre}`, 'abrir', programa))),
    seccion('Sistema', [
      orden('🔒 Bloquear PC', 'bloquear'), orden('💤 Suspender', 'suspender', '', 'peligrosa'), orden('Apagar en 1 min', 'apagar', '', 'peligrosa'),
      orden('🔄 Reiniciar en 1 min', 'reiniciar', '', 'peligrosa'), orden('✋ Cancelar apagado', 'cancelarApagado'), orden('🔔 Probar aviso en PC', 'aviso'),
    ]),
  ].join(''),
  mouse: () => `<h3>Mouse táctil</h3>
    <div class="tactil" id="tactil" tabindex="0" role="application" aria-label="Mouse táctil. Muévelo con las flechas y haz clic con Enter"><span>Desliza para mover<br>Toca para hacer clic</span></div>
    <div class="rejilla">${orden('Clic izquierdo', 'clic')}${orden('Clic derecho', 'clicDerecho')}${orden('↑ Rueda arriba', 'ruedaArriba')}${orden('↓ Rueda abajo', 'ruedaAbajo')}${tecla('Volver', 'data-ir="panel"', 'peligrosa ancha')}</div>`,
  texto: () => `<h3>Escribir texto</h3><p class="explicacion">Lo que envíes aparece en la ventana activa del PC. Con la calculadora abierta, prueba 12*4=</p>
    <form id="formularioDeTexto"><textarea id="texto" rows="4" maxlength="200" aria-label="Texto para el PC"></textarea>
    <div class="rejilla"><button class="tecla directa">Enviar</button>${orden('Enter', 'tecla', 'Enter')}${tecla('Volver', 'data-ir="panel"', 'peligrosa ancha')}</div></form>`,
  espejo: () => `<h3>Pantalla del PC</h3><div class="espejo" id="espejo"></div><p class="explicacion">Se actualiza cada segundo.</p>
    <div class="rejilla">${orden('📸 Guardar captura', 'captura')}${tecla('Volver', 'data-ir="panel"', 'peligrosa')}</div>`,
  kiosco: () => `<h3>Salir del modo kiosco</h3><p class="explicacion">El celular queda fijo en esta aplicación y pide un PIN para salir. En la prueba es ${PIN_DE_PRUEBA}.</p>
    <form id="formularioDePin"><input id="pin" type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="PIN">
    <p class="explicacion" id="respuestaDelPin" role="status"></p>
    <div class="rejilla">${tecla('Cancelar', 'data-ir="panel"')}<button class="tecla directa">Salir</button></div></form>`,
  inicio: () => `<h3>Pantalla de inicio</h3><p class="explicacion">Saliste del modo kiosco. El PC avisa que el celular se desconectó.</p><div class="rejilla">${tecla('Abrir Control PC', 'data-ir="panel"', 'directa ancha')}</div>`,
};

function irA(pagina) {
  paginaActual = pagina;
  clearInterval(relojDelEspejo);
  paginas.innerHTML = PAGINAS[pagina]();
  paginas.scrollTop = 0;
  if (pagina === 'mouse') prepararMouse();
  if (pagina === 'espejo') { copiarPantalla(); relojDelEspejo = setInterval(copiarPantalla, 1000); }
  if (pagina === 'texto' && window.matchMedia('(min-width: 861px)').matches) buscar('texto').focus();
  if (pagina === 'inicio') avisar('Control PC', 'El celular se desconectó.');
}

/** El celular recibe una imagen de la pantalla. Aquí es una copia reducida de la de al lado. */
function copiarPantalla() {
  const original = buscar('pantalla');
  const copia = original.cloneNode(true);
  copia.removeAttribute('id');
  for (const elemento of copia.querySelectorAll('[id]')) elemento.removeAttribute('id');
  copia.inert = true;
  copia.style.width = `${original.offsetWidth}px`;
  copia.style.transform = `scale(${buscar('espejo').offsetWidth / original.offsetWidth})`;
  buscar('espejo').replaceChildren(copia);
}

// ---------- Mouse táctil ----------

function prepararMouse() {
  const tactil = buscar('tactil');
  let anterior = null;
  let recorrido = 0;
  tactil.addEventListener('pointerdown', (evento) => {
    tactil.setPointerCapture(evento.pointerId);
    anterior = { horizontal: evento.clientX, vertical: evento.clientY };
    recorrido = 0;
  });
  tactil.addEventListener('pointermove', (evento) => {
    if (!anterior || !responde()) return;
    const [horizontal, vertical] = [evento.clientX - anterior.horizontal, evento.clientY - anterior.vertical];
    recorrido += Math.abs(horizontal) + Math.abs(vertical);
    moverCursor(horizontal * VELOCIDAD_DEL_MOUSE * 2, vertical * VELOCIDAD_DEL_MOUSE * 3.4);
    anterior = { horizontal: evento.clientX, vertical: evento.clientY };
  });
  const soltar = (evento) => {
    if (anterior && evento.type === 'pointerup') ordenar(recorrido < 8 ? 'clic' : 'mover', '', recorrido < 8 ? 'Clic' : 'Mover el mouse');
    anterior = null;
  };
  tactil.addEventListener('pointerup', soltar);
  tactil.addEventListener('pointercancel', soltar);
  tactil.addEventListener('keydown', (evento) => {
    const paso = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[evento.key];
    if (paso) moverCursor(...paso);
    else if (evento.key === 'Enter' || evento.key === ' ') ordenar('clic', '', 'Clic');
    else return;
    evento.preventDefault();
  });
}
ORDENES.mover = () => 'movió el cursor';

// ---------- Eventos ----------

buscar('celular').addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  if (boton.dataset.ir) irA(boton.dataset.ir === 'kiosco' && paginaActual !== 'panel' ? (paginaActual === 'inicio' ? 'inicio' : 'panel') : boton.dataset.ir);
  else if (boton.dataset.orden) ordenar(boton.dataset.orden, boton.dataset.dato, boton.textContent.trim());
});
paginas.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (evento.target.id === 'formularioDeTexto') {
    const texto = buscar('texto').value;
    if (texto) ordenar('escribir', texto, 'Escribir texto');
    buscar('texto').value = '';
  } else if (buscar('pin').value === PIN_DE_PRUEBA) irA('inicio');
  else buscar('respuestaDelPin').textContent = 'Ese no es el PIN.';
});

irA('panel');
consultar();
setInterval(consultar, MILISEGUNDOS_ENTRE_CONSULTAS);
