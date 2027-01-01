/**
 * Simulación del Monitor de Bebés Smart (2022). La placa repite el ciclo del programa original de Arduino: mismos
 * pines, mismo límite de temperatura y misma pausa después de cada aviso. El programa del computador lee una palabra
 * por el puerto serial y con ella manda el mensaje y guarda la alerta.
 */
const LIMITE_DE_TEMPERATURA = 32;
const PAUSA_DE_LA_PLACA = 5000;
const DURACION_DEL_LLANTO = 3600;
const VIAJE_POR_EL_CABLE = 1100;
const AVISOS_VISIBLES = 6;

const sensores = {
  sonido: { nombre: 'Sensor de sonido', mensaje: 'Ruidos molestos', activo: true },
  temperatura: { nombre: 'Sensor de temperatura', mensaje: 'Temperaturas altas', activo: true },
  luz: { nombre: 'Sensor de luz', mensaje: 'Luz encendida', activo: true },
};
const pieza = { hayRuido: false, hayLuz: false, temperatura: 24 };
const programa = { escuchando: true, numero: '+56 9 0000 0000' };

const buscar = (selector) => document.querySelector(selector);
const esperar = (milisegundos) => new Promise((seguir) => setTimeout(seguir, milisegundos));
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dosCifras = (numero) => String(numero).padStart(2, '0');
const fechaCorta = (fecha) => `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;
const horaCorta = (fecha) => `${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;

/* ---------- La pieza ---------- */
const dibujoDeLaPieza = buscar('#pieza');
const botonDeRuido = buscar('#ruido');
const botonDeLuz = buscar('#luz');
const termostato = buscar('#temperatura');
let finDelLlanto = 0;
let laVisitaYaToco = false;

function despertar() {
  pieza.hayRuido = true;
  dibujoDeLaPieza.classList.add('llorando');
  botonDeRuido.setAttribute('aria-pressed', 'true');
  clearTimeout(finDelLlanto);
  finDelLlanto = setTimeout(dormir, DURACION_DEL_LLANTO);
}
function dormir() {
  pieza.hayRuido = false;
  dibujoDeLaPieza.classList.remove('llorando');
  botonDeRuido.setAttribute('aria-pressed', 'false');
}
function cambiarLaLuz() {
  pieza.hayLuz = !pieza.hayLuz;
  dibujoDeLaPieza.classList.toggle('iluminada', pieza.hayLuz);
  botonDeLuz.setAttribute('aria-pressed', String(pieza.hayLuz));
  buscar('#texto-de-luz').textContent = pieza.hayLuz ? 'Apagar la luz' : 'Prender la luz';
}
function cambiarLaTemperatura() {
  pieza.temperatura = Number(termostato.value);
  const avance = (pieza.temperatura - 18) / 20;
  const alto = 14 + avance * 66;
  buscar('#mercurio').setAttribute('y', String(92 - alto));
  buscar('#mercurio').setAttribute('height', String(alto));
  buscar('#grados').textContent = `${pieza.temperatura} °C`;
  termostato.setAttribute('aria-valuetext', `${pieza.temperatura} grados`);
  termostato.style.setProperty('--avance', `${avance * 100}%`);
  termostato.closest('label').classList.toggle('alta', pieza.temperatura >= LIMITE_DE_TEMPERATURA);
  dibujoDeLaPieza.style.setProperty('--calor', String(Math.max(0, (pieza.temperatura - 27) / 11)));
}
botonDeRuido.addEventListener('click', () => { laVisitaYaToco = true; despertar(); });
botonDeLuz.addEventListener('click', () => { laVisitaYaToco = true; cambiarLaLuz(); });
buscar('#lampara').addEventListener('click', () => { laVisitaYaToco = true; cambiarLaLuz(); });
termostato.addEventListener('input', () => { laVisitaYaToco = true; cambiarLaTemperatura(); });

/* ---------- La placa ---------- */
const estadoDeLaPlaca = buscar('#estado-de-la-placa');
const pausa = buscar('#pausa');
const anillo = buscar('#anillo');
const segundos = buscar('#segundos');
const viajera = buscar('#palabra-viajera');

const encender = (nombre) => document.querySelectorAll('[data-led]').forEach((luz) => luz.classList.toggle('prendido', luz.dataset.led === nombre));
const detectar = (nombre, detecta) => {
  buscar(`[data-sensor="${nombre}"]`).classList.toggle('detecta', detecta);
  buscar(`[data-cable="${nombre}"]`).classList.toggle('detecta', detecta);
};

function mandarPorElCable(palabra) {
  viajera.querySelector('text').textContent = palabra;
  if (!sinMovimiento) {
    viajera.getAnimations().forEach((animacion) => animacion.cancel());
    viajera.animate([{ offsetDistance: '0%', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { offsetDistance: '100%', opacity: 0 }], { duration: VIAJE_POR_EL_CABLE, easing: 'cubic-bezier(0.4, 0, 0.5, 1)', fill: 'both' });
  }
  setTimeout(() => recibirEnElPrograma(palabra), sinMovimiento ? 0 : VIAJE_POR_EL_CABLE * 0.85);
}

/** La placa manda una palabra, cambia de luz y se queda quieta cinco segundos: lo mismo que el código original. */
async function avisarDesdeLaPlaca(palabra) {
  mandarPorElCable(palabra);
  encender('enviando');
  estadoDeLaPlaca.textContent = `Mandó “${palabra}”`;
  pausa.classList.add('corriendo');
  const inicio = performance.now();
  for (let falta = PAUSA_DE_LA_PLACA; falta > 0; falta = PAUSA_DE_LA_PLACA - (performance.now() - inicio)) {
    segundos.textContent = String(Math.ceil(falta / 1000));
    anillo.setAttribute('stroke-dashoffset', String(100 - (falta / PAUSA_DE_LA_PLACA) * 100));
    await esperar(80);
  }
  pausa.classList.remove('corriendo');
}

async function repetirElCiclo() {
  for (;;) {
    encender('encendido');
    estadoDeLaPlaca.textContent = 'Revisando los sensores';
    if (pieza.hayRuido) await avisarDesdeLaPlaca('sonido');
    if (pieza.hayLuz) await avisarDesdeLaPlaca('luz');
    if (pieza.temperatura >= LIMITE_DE_TEMPERATURA) await avisarDesdeLaPlaca('temperatura');
    await esperar(120);
  }
}
setInterval(() => {
  detectar('sonido', pieza.hayRuido);
  detectar('luz', pieza.hayLuz);
  detectar('temperatura', pieza.temperatura >= LIMITE_DE_TEMPERATURA);
}, 100);

/* ---------- El programa ---------- */
function agregarArriba(lista, elemento) {
  lista.querySelector('.vacio, .tranquilo')?.remove();
  lista.prepend(elemento);
  while (lista.children.length > AVISOS_VISIBLES) lista.lastElementChild.remove();
}
function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function recibirEnElPrograma(palabra) {
  const ahora = new Date();
  const sensor = sensores[palabra];
  const renglon = crear('li');
  renglon.append(crear('time', '', `${horaCorta(ahora)}:${dosCifras(ahora.getSeconds())}`), crear('b', '', palabra));
  if (!programa.escuchando) renglon.append(crear('i', '', 'nadie escucha: el sistema está apagado'));
  else if (!sensor.activo) renglon.append(crear('i', '', 'sensor desactivado, no se avisa'));
  agregarArriba(buscar('#puerto'), renglon);
  if (!programa.escuchando || !sensor.activo) return;
  guardarLaAlerta(palabra, sensor, ahora);
  enviarElMensaje(sensor, ahora);
}

function guardarLaAlerta(palabra, sensor, fecha) {
  const documento = crear('li', 'documento');
  const campos = [['tipo_sensor', palabra], ['mensaje_alerta', sensor.mensaje], ['hora_alerta', `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())} ${horaCorta(fecha)}`], ['num_telefono', programa.numero]];
  for (const [campo, valor] of campos) {
    const renglon = crear('span');
    renglon.append(crear('b', '', `${campo}: `), `"${valor}"`);
    documento.append(renglon);
  }
  agregarArriba(buscar('#coleccion'), documento);
}

const CARA = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="16" fill="#f9cda9"/><path fill="#8a5a38" d="M10 9c6-7 16-7 21 0-6-1-9 1-12 4-3-3-6-4-9-4z"/><circle cx="14" cy="21" r="2" fill="#4a2c1b"/><circle cx="26" cy="21" r="2" fill="#4a2c1b"/><circle cx="10" cy="26" r="3" fill="#f5a08c" opacity=".6"/><circle cx="30" cy="26" r="3" fill="#f5a08c" opacity=".6"/><path d="M16 27c2.5 2.5 5.5 2.5 8 0" fill="none" stroke="#4a2c1b" stroke-width="2" stroke-linecap="round"/></svg>';
function enviarElMensaje(sensor, fecha) {
  const aviso = crear('li', 'aviso');
  const globo = crear('p');
  aviso.innerHTML = CARA;
  globo.append(crear('strong', '', sensor.mensaje), `${fechaCorta(fecha)}, ${horaCorta(fecha)} hrs.`);
  aviso.append(globo);
  agregarArriba(buscar('#avisos'), aviso);
  buscar('.telefono').animate?.(sinMovimiento ? [] : [{ rotate: '0deg' }, { rotate: '-1.4deg' }, { rotate: '1.2deg' }, { rotate: '-0.7deg' }, { rotate: '0deg' }], { duration: 420 });
}

const paginas = [...document.querySelectorAll('[data-pagina]')];
function ir(nombre) {
  for (const pagina of paginas) pagina.hidden = pagina.dataset.pagina !== nombre;
  paginas.find((pagina) => pagina.dataset.pagina === nombre).querySelector('h3')?.focus({ preventScroll: true });
}
function mostrarElEstado() {
  const estado = buscar('#estado-del-sistema');
  estado.classList.toggle('apagado', !programa.escuchando);
  estado.textContent = programa.escuchando ? `Sistema activo. Avisa al ${programa.numero}` : 'Sistema apagado';
  buscar('#activar').textContent = programa.escuchando ? 'Desactivar sistema' : 'Activar sistema';
}
for (const [identificador, sensor] of Object.entries(sensores)) {
  const fila = crear('li');
  const estado = crear('span', 'activado', 'Activado');
  const boton = crear('button', 'rosa', 'Desactivar');
  boton.type = 'button';
  boton.setAttribute('aria-label', `Desactivar ${sensor.nombre.toLowerCase()}`);
  boton.addEventListener('click', () => {
    sensor.activo = !sensor.activo;
    estado.textContent = sensor.activo ? 'Activado' : 'Desactivado';
    estado.className = sensor.activo ? 'activado' : 'desactivado';
    boton.textContent = sensor.activo ? 'Desactivar' : 'Activar';
    boton.setAttribute('aria-label', `${boton.textContent} ${sensor.nombre.toLowerCase()}`);
    buscar(`[data-sensor="${identificador}"]`).classList.toggle('sin-uso', !sensor.activo);
  });
  fila.append(crear('b', '', sensor.nombre), estado, boton);
  buscar('#sensores').append(fila);
}
document.querySelectorAll('[data-ir]').forEach((boton) => boton.addEventListener('click', () => ir(boton.dataset.ir)));
buscar('#activar').addEventListener('click', () => {
  programa.escuchando = !programa.escuchando;
  mostrarElEstado();
});
buscar('form').addEventListener('submit', (evento) => {
  evento.preventDefault();
  programa.numero = buscar('#numero').value.trim() || programa.numero;
  mostrarElEstado();
  ir('inicio');
});

/* ---------- Partida ---------- */
const ponerLaHora = () => { buscar('#hora').textContent = horaCorta(new Date()); };
ponerLaHora();
setInterval(ponerLaHora, 5000);
cambiarLaTemperatura();
mostrarElEstado();
void repetirElCiclo();
// Un primer llanto muestra el recorrido completo, si quien mira todavía no toca nada.
setTimeout(() => { if (!laVisitaYaToco) despertar(); }, 1400);
