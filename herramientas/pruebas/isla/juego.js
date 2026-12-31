/**
 * Iced Island, una muestra en el navegador: el puerto, una casa y el faro. La nieve se derrite por zonas, paga por
 * metro cuadrado y por casilla, y con eso el Capitán vende mejores herramientas. Alcances, gas y precios son los del juego.
 */
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PointLight, Vector3, WebGLRenderer } from 'three';
import { Nieve, distanciaALaOrilla } from './nieve.js';
import { ARBOLES, CAPITAN, CASA, FARO, MUELLE, crearMundo, estaBajoUnEdificio } from './mundo.js';
import { Particulas, Sonidos } from './efectos.js';
import { Controles } from './controles.js';

const buscar = (identificador) => document.getElementById(identificador);

/** `radio` va más grande que en el juego: aquí la isla es chica y la partida dura unos minutos. */
const HERRAMIENTAS = [
  { clave: 'encendedor', nombre: 'Encendedor', alcance: 4, radio: 0.95, ritmo: 1.6, gasto: 2, recarga: 3, precio: 0, color: '#ffb347', sonido: 0.05 },
  { clave: 'soplete', nombre: 'Soplete', alcance: 4.5, radio: 1.3, ritmo: 6, gasto: 3, recarga: 6, precio: 120, color: '#7cc4ff', sonido: 0.09, descripcion: 'Llama corta y concentrada: derrite rápido una zona pequeña.' },
  { clave: 'lanzallamas', nombre: 'Lanzallamas', alcance: 9, radio: 2.4, ritmo: 1.8, gasto: 6, recarga: 15, precio: 450, color: '#ff8a2b', sonido: 0.16, descripcion: 'Derrite zonas amplias a media distancia. Gasta mucho gas.' },
];
const MEJORAS = [
  { clave: 'llama', nombre: 'Llama más fuerte', precio: 60, descripcion: 'Derrite más área de una vez, con cualquier herramienta.' },
  { clave: 'deposito', nombre: 'Más capacidad de gas', precio: 45, descripcion: 'Depósito el doble de grande.' },
];
const DINERO_INICIAL = 25;
const DOLARES_POR_METRO = 0.8;
const BONO_POR_CASILLA = 4;
const PREMIOS = { faro: 60, casa: 120, cofre: 75 };
const PARTE_PARA_DESPERTAR = 0.85;
const PARTE_PARA_TERMINAR = 0.97;
const ALTURA_DE_LOS_OJOS = 1.6;
const VELOCIDAD = { andar: 4.5, correr: 8 };
const GRAVEDAD = 18;
const FRASES_DEL_CAPITAN = [
  '¡Ah, grumete! Bienvenido a la isla. Ya ves que el hielo no perdona.',
  'Mira ese faro, al fondo. Si vuelve a brillar, la isla despertará.',
  '¿Se te acaba el gas? Te recargo el encendedor por poco.',
  'Dicen que hay cofres enterrados. Yo no sé nada.',
];

const nieve = new Nieve(estaBajoUnEdificio);
const mundo = crearMundo(nieve);
const lienzo = buscar('juego');
const pintor = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
pintor.shadowMap.enabled = true;
pintor.shadowMap.type = PCFShadowMap;
const camara = new PerspectiveCamera(70, 1, 0.05, 600);
camara.rotation.order = 'YXZ';
mundo.escena.add(camara);
const particulas = new Particulas(mundo.escena);
const sonidos = new Sonidos();

const partida = {
  dinero: DINERO_INICIAL, gas: 100, herramienta: 0, compradas: new Set(['encendedor']), mejoras: new Set(), metros: 0,
  despiertos: new Set(), segundos: 0, terminada: false, charla: 0,
};
const jugador = { posicion: new Vector3(31, 0, 0.6), caida: 0, enElSuelo: true, vaiven: 0 };
let situacion = 'portada';
let cerca = null;

// ---------- Herramienta en la mano ----------

const mano = new Group();
mano.position.set(0.3, -0.27, -0.6);
camara.add(mano);
const luzDelFuego = new PointLight('#ff9b3d', 0, 9, 1.8);
mundo.escena.add(luzDelFuego);
const gris = new MeshLambertMaterial({ color: '#59636b', flatShading: true });
const modelos = [
  [[new BoxGeometry(0.075, 0.13, 0.04), '#b5262b', [0, 0, 0]], [new BoxGeometry(0.07, 0.035, 0.038), gris, [0, 0.08, 0]]],
  [[new CylinderGeometry(0.05, 0.05, 0.22, 10), '#2c6db0', [0, -0.05, 0.05]], [new CylinderGeometry(0.014, 0.02, 0.24, 8), gris, [0, 0.09, -0.08], [-1.2, 0, 0]]],
  [[new CylinderGeometry(0.028, 0.034, 0.62, 10), gris, [0, 0.02, -0.1], [Math.PI / 2, 0, 0]], [new BoxGeometry(0.05, 0.15, 0.07), '#7a4a26', [0, -0.08, 0.12]], [new CylinderGeometry(0.06, 0.06, 0.24, 10), '#d8952b', [0, -0.08, -0.12], [Math.PI / 2, 0, 0]]],
].map((piezas) => {
  const modelo = new Group();
  for (const [geometria, color, lugar, giro = [0, 0, 0]] of piezas) {
    const pieza = new Mesh(geometria, typeof color === 'string' ? new MeshLambertMaterial({ color, flatShading: true }) : color);
    pieza.position.set(...lugar);
    pieza.rotation.set(...giro);
    modelo.add(pieza);
  }
  mano.add(modelo);
  return modelo;
});
const BOCAS = [[0, 0.1, 0], [0, 0.14, -0.2], [0, 0.02, -0.44]];
/** La base de la llama queda en el origen, para que al crecer suba y no baje. */
const llama = new Mesh(new ConeGeometry(0.022, 0.09, 8).translate(0, 0.04, 0), new MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.95 }));
mano.add(llama);

// ---------- Marcador y avisos ----------

const escribirDinero = (monto) => `$${Math.floor(monto).toLocaleString('es-CL')}`;
const obtenerDeposito = () => (partida.mejoras.has('deposito') ? 200 : 100);

function avisar(texto, clase = '') {
  const aviso = Object.assign(document.createElement('p'), { textContent: texto, className: clase });
  buscar('avisos').append(aviso);
  while (buscar('avisos').children.length > 4) buscar('avisos').firstChild.remove();
  setTimeout(() => aviso.remove(), clase === 'historia' ? 7000 : 2400);
}

function obtenerObjetivo() {
  const parteDe = (edificio) => `${Math.min(100, Math.floor((nieve.medirAlrededor(edificio) / PARTE_PARA_DESPERTAR) * 100))}\u00a0%`;
  if (partida.metros < 25) return 'Derrite la nieve del muelle hacia adentro. Cada metro paga.';
  if (!partida.despiertos.has('faro')) return `Lo primero, el faro: despeja la nieve a su alrededor. Vas en ${parteDe(FARO)}.`;
  if (!partida.despiertos.has('casa')) return `Ahora la casa del techo rojo. Vas en ${parteDe(CASA)}.`;
  return 'La isla ya despertó. Queda el último hielo.';
}

function actualizarMarcador() {
  buscar('dinero').textContent = escribirDinero(partida.dinero);
  buscar('despejado').textContent = `${Math.floor(nieve.obtenerParteDespejada() * 100)} %`;
  const parte = partida.gas / obtenerDeposito();
  buscar('gas').style.width = `${parte * 100}%`;
  buscar('gas').classList.toggle('bajo', parte < 0.2);
  buscar('objetivo').textContent = obtenerObjetivo();
}

function dibujarBarra() {
  buscar('barra').innerHTML = HERRAMIENTAS.map((herramienta, posicion) => {
    const tiene = partida.compradas.has(herramienta.clave);
    return `<button type="button" data-herramienta="${posicion}" aria-pressed="${posicion === partida.herramienta}"${tiene ? '' : ' disabled'}><kbd>${posicion + 1}</kbd>${herramienta.nombre}${tiene ? '' : `<small>${escribirDinero(herramienta.precio)}</small>`}</button>`;
  }).join('');
  modelos.forEach((modelo, posicion) => { modelo.visible = posicion === partida.herramienta; });
  llama.position.set(...BOCAS[partida.herramienta]);
}

function elegir(cual) {
  const disponibles = HERRAMIENTAS.map((sinUso, posicion) => posicion).filter((posicion) => partida.compradas.has(HERRAMIENTAS[posicion].clave));
  const paso = { siguiente: 1, anterior: -1 }[cual];
  const elegida = paso ? disponibles.at((disponibles.indexOf(partida.herramienta) + paso) % disponibles.length) : cual;
  if (!disponibles.includes(elegida)) return;
  partida.herramienta = elegida;
  dibujarBarra();
}

// ---------- Derretir ----------

const mirada = new Vector3();
const boca = new Vector3();

/** Camina por la línea de la vista hasta tocar la nieve o el suelo. */
function buscarGolpe(alcance) {
  for (let lejania = 0.4; lejania <= alcance; lejania += 0.12) {
    const [horizontal, altura, fondo] = [camara.position.x + mirada.x * lejania, camara.position.y + mirada.y * lejania, camara.position.z + mirada.z * lejania];
    if (altura <= nieve.medirAltura(horizontal, fondo) + 0.02) return { horizontal, altura: Math.max(0, altura), fondo };
    if (altura < 0) return null;
  }
  return null;
}

function quemar(segundos) {
  const herramienta = HERRAMIENTAS[partida.herramienta];
  if (partida.gas <= 0) return false;
  partida.gas = Math.max(0, partida.gas - herramienta.gasto * segundos);
  if (partida.gas === 0) avisar(controles.esTactil ? 'Sin gas. Vuelve donde el Capitán, en el muelle.' : 'Sin gas. El Capitán te recarga en el muelle (E).', 'historia');

  const golpe = buscarGolpe(herramienta.alcance);
  const destino = golpe ? [golpe.horizontal, golpe.altura, golpe.fondo] : [camara.position.x + mirada.x * herramienta.alcance, camara.position.y + mirada.y * herramienta.alcance, camara.position.z + mirada.z * herramienta.alcance];
  if (Math.random() < segundos * 60) {
    const rapidez = 3.4;
    const abrir = () => (Math.random() - 0.5) * herramienta.radio * 0.7;
    particulas.lanzar({
      posicion: boca.toArray(), duracion: 1 / rapidez, color: Math.random() < 0.4 ? '#fff0b8' : herramienta.color, tamano: 0.025, crece: 0.05 + herramienta.radio * 0.07,
      velocidad: destino.map((valor, eje) => (valor + abrir() - boca.getComponent(eje)) * rapidez),
    });
  }
  if (!golpe) return true;

  const radio = herramienta.radio * (partida.mejoras.has('llama') ? 1.35 : 1);
  const { metros, terminadas, zona } = nieve.derretir(golpe.horizontal, golpe.fondo, radio, herramienta.ritmo * segundos);
  if (metros > 0) {
    mundo.malla.actualizar(zona);
    partida.metros += metros;
    partida.dinero += metros * DOLARES_POR_METRO;
    if (Math.random() < segundos * 22) particulas.lanzar({ posicion: destino, velocidad: [(Math.random() - 0.5) * 0.7, 0.9 + Math.random(), (Math.random() - 0.5) * 0.7], color: '#f4f8fb', tamano: 0.08, crece: 0.3, duracion: 0.9 });
  }
  if (terminadas.length) {
    partida.dinero += terminadas.length * BONO_POR_CASILLA;
    avisar(`Casilla despejada, +$${terminadas.length * BONO_POR_CASILLA}`);
    sonidos.tocar([660, 990]);
    revisarAvance();
  }
  return true;
}

// ---------- Lo que va despertando ----------

const DESPERTARES = {
  faro() {
    mundo.faro.lampara.color.set('#fff3b0');
    mundo.faro.haces.visible = true;
    mundo.faro.nieveDelTecho.visible = false;
    mundo.crearPersona({ horizontal: FARO.horizontal + 3.4, fondo: FARO.fondo + 0.6, giro: Math.PI / 2, color: '#7b3fa0', sombrero: '#5a2b78' });
    avisar(`¡El faro vuelve a brillar! La farera te da $${PREMIOS.faro}.`, 'historia');
  },
  casa() {
    mundo.casa.vidrio.emissiveIntensity = 1.5;
    mundo.casa.farol.intensity = 22;
    mundo.casa.nieveDelTecho.visible = false;
    mundo.crearPersona({ horizontal: CASA.horizontal + CASA.ancho / 2 + 1.3, fondo: CASA.fondo + 1.4, giro: Math.PI / 2, color: '#d2691e', sombrero: '#b04a18' });
    avisar(`La casa se ha descongelado: el fuego vuelve a encenderse. +$${PREMIOS.casa}`, 'historia');
  },
};

function revisarAvance() {
  for (const [clave, lugar] of [['faro', FARO], ['casa', CASA]]) {
    if (partida.despiertos.has(clave) || nieve.medirAlrededor(lugar) < PARTE_PARA_DESPERTAR) continue;
    partida.despiertos.add(clave);
    partida.dinero += PREMIOS[clave];
    DESPERTARES[clave]();
    sonidos.tocar([523, 659, 784, 1047], 0.09);
  }
  for (const arbol of mundo.arboles) {
    if (arbol.nevado.visible && nieve.medirAltura(arbol.horizontal, arbol.fondo) === 0) arbol.nevado.visible = false;
  }
  if (!partida.terminada && nieve.obtenerParteDespejada() >= PARTE_PARA_TERMINAR && partida.despiertos.size === 2) terminar();
}

function terminar() {
  partida.terminada = true;
  sonidos.tocar([392, 523, 659, 784, 1047, 1319], 0.1);
  const minutos = Math.floor(partida.segundos / 60);
  buscar('resumenFinal').textContent = `Derretiste ${Math.round(partida.metros).toLocaleString('es-CL')} m² en ${minutos} min ${Math.floor(partida.segundos % 60)} s y encontraste ${mundo.cofres.filter((cofre) => cofre.abierto).length} de ${mundo.cofres.length} cofres.`;
  cambiarSituacion('final');
}

// ---------- Tienda ----------

function dibujarTienda() {
  const { recarga, nombre } = HERRAMIENTAS[partida.herramienta];
  const llena = partida.gas >= obtenerDeposito() - 0.5;
  const fila = (clave, titulo, descripcion, precio, comprada) => `
    <li><div><strong>${titulo}</strong><p>${descripcion}</p></div>
    <button type="button" data-comprar="${clave}"${comprada || partida.dinero < precio ? ' disabled' : ''}>${comprada || `${precio === 0 ? 'Gratis' : escribirDinero(precio)}`}</button></li>`;
  // Sin dinero igual se puede recargar: nadie se queda atascado en la isla.
  const precioDeRecarga = partida.dinero < recarga ? 0 : recarga;
  buscar('fraseDelCapitan').textContent = FRASES_DEL_CAPITAN[partida.charla % FRASES_DEL_CAPITAN.length];
  buscar('dineroEnLaTienda').textContent = `Tienes ${escribirDinero(partida.dinero)}`;
  buscar('articulos').innerHTML = [
    fila('gas', 'Recargar gas', `Llena el depósito de tu ${nombre.toLowerCase()}.`, precioDeRecarga, llena && 'Lleno'),
    ...HERRAMIENTAS.slice(1).map(({ clave, nombre: titulo, descripcion, precio }) => fila(clave, titulo, descripcion, precio, partida.compradas.has(clave) && 'Comprado')),
    ...MEJORAS.map(({ clave, nombre: titulo, descripcion, precio }) => fila(clave, titulo, descripcion, precio, partida.mejoras.has(clave) && 'Comprado')),
  ].join('');
}

function comprar(clave) {
  if (clave === 'gas') {
    const { recarga } = HERRAMIENTAS[partida.herramienta];
    if (partida.dinero >= recarga) partida.dinero -= recarga;
    partida.gas = obtenerDeposito();
  } else {
    const herramienta = HERRAMIENTAS.findIndex((una) => una.clave === clave);
    const articulo = HERRAMIENTAS[herramienta] ?? MEJORAS.find((una) => una.clave === clave);
    if (partida.dinero < articulo.precio) return;
    partida.dinero -= articulo.precio;
    if (herramienta > 0) {
      partida.compradas.add(clave);
      partida.gas = obtenerDeposito();
      elegir(herramienta);
    } else {
      partida.mejoras.add(clave);
      if (clave === 'deposito') partida.gas = obtenerDeposito();
    }
  }
  sonidos.tocar([880, 1175]);
  dibujarTienda();
  actualizarMarcador();
  buscar('articulos').querySelector('button:not(:disabled)')?.focus();
}

// ---------- Interacción ----------

function buscarCerca() {
  const aDistancia = ({ horizontal, fondo }, limite) => Math.hypot(jugador.posicion.x - horizontal, jugador.posicion.z - fondo) < limite;
  if (aDistancia(CAPITAN, 2.8)) return { texto: 'Hablar con el Capitán', hacer: () => { partida.charla += 1; cambiarSituacion('tienda'); } };
  const cofre = mundo.cofres.find((uno) => !uno.abierto && aDistancia(uno, 2) && nieve.medirAltura(uno.horizontal, uno.fondo) < 0.15);
  if (!cofre) return null;
  return {
    texto: 'Abrir el cofre',
    hacer() {
      cofre.abierto = true;
      partida.dinero += PREMIOS.cofre;
      avisar(`Encontraste un cofre: +$${PREMIOS.cofre}`, 'historia');
      sonidos.tocar([784, 988, 1175, 1568]);
    },
  };
}

function interactuar() {
  if (situacion !== 'jugando') return;
  cerca?.hacer();
}

// ---------- Moverse ----------

const OBSTACULOS = [
  { horizontal: FARO.horizontal, fondo: FARO.fondo, radio: FARO.pie + 0.35 },
  ...ARBOLES.map(({ horizontal, fondo }) => ({ horizontal, fondo, radio: 0.55 })),
  { ...CAPITAN, radio: 0.75 }, { horizontal: 27.5, fondo: -1.8, radio: 1.15 },
];

function acomodar(posicion) {
  for (const { horizontal, fondo, radio } of OBSTACULOS) {
    const [lejosHorizontal, lejosAlFondo] = [posicion.x - horizontal, posicion.z - fondo];
    const lejania = Math.hypot(lejosHorizontal, lejosAlFondo);
    if (lejania >= radio || lejania === 0) continue;
    posicion.x = horizontal + (lejosHorizontal / lejania) * radio;
    posicion.z = fondo + (lejosAlFondo / lejania) * radio;
  }
  const [mitadDelAncho, mitadDelLargo] = [CASA.ancho / 2 + 0.4, CASA.largo / 2 + 0.4];
  const [enLaCasa, alFondoDeLaCasa] = [posicion.x - CASA.horizontal, posicion.z - CASA.fondo];
  if (Math.abs(enLaCasa) < mitadDelAncho && Math.abs(alFondoDeLaCasa) < mitadDelLargo) {
    if (mitadDelAncho - Math.abs(enLaCasa) < mitadDelLargo - Math.abs(alFondoDeLaCasa)) posicion.x = CASA.horizontal + Math.sign(enLaCasa) * mitadDelAncho;
    else posicion.z = CASA.fondo + Math.sign(alFondoDeLaCasa) * mitadDelLargo;
  }
  // Se puede estar en la isla o en el muelle; al mar no se cae nadie.
  const enElMuelle = posicion.x > MUELLE.desde - 1 && Math.abs(posicion.z) < MUELLE.mitad - 0.3;
  if (enElMuelle) {
    posicion.x = Math.min(posicion.x, MUELLE.hasta - 0.5);
    return;
  }
  if (posicion.x > MUELLE.desde + 1.2) {
    posicion.z = Math.sign(posicion.z) * (MUELLE.mitad - 0.31);
    return;
  }
  const orilla = distanciaALaOrilla(posicion.x, posicion.z);
  if (orilla > 0.985) {
    posicion.x *= 0.985 / orilla;
    posicion.z *= 0.985 / orilla;
  }
}

function mover(segundos) {
  const paso = controles.leerPaso();
  const largo = Math.max(1, Math.hypot(paso.horizontal, paso.fondo));
  const rapidez = (paso.correr ? VELOCIDAD.correr : VELOCIDAD.andar) * segundos / largo;
  const [seno, coseno] = [Math.sin(controles.giro), Math.cos(controles.giro)];
  jugador.posicion.x += (paso.horizontal * coseno + paso.fondo * seno) * rapidez;
  jugador.posicion.z += (paso.fondo * coseno - paso.horizontal * seno) * rapidez;
  acomodar(jugador.posicion);

  const suelo = nieve.medirAltura(jugador.posicion.x, jugador.posicion.z);
  if (paso.saltar && jugador.enElSuelo) { jugador.caida = 6; jugador.enElSuelo = false; }
  jugador.caida -= GRAVEDAD * segundos;
  jugador.posicion.y += jugador.caida * segundos;
  if (jugador.posicion.y <= suelo || (jugador.enElSuelo && jugador.posicion.y - suelo < 0.35)) {
    jugador.posicion.y += (suelo - jugador.posicion.y) * Math.min(1, segundos * 14);
    jugador.caida = 0;
    jugador.enElSuelo = true;
  } else jugador.enElSuelo = false;

  const camina = Math.hypot(paso.horizontal, paso.fondo) > 0.1 && jugador.enElSuelo;
  if (camina) jugador.vaiven += segundos * (paso.correr ? 13 : 9);
  camara.position.set(jugador.posicion.x, jugador.posicion.y + ALTURA_DE_LOS_OJOS + (camina ? Math.sin(jugador.vaiven) * 0.035 : 0), jugador.posicion.z);
  camara.rotation.set(controles.inclinacion, controles.giro, 0);
}

// ---------- Ciclo ----------

let anterior = 0;
let esperaDelMarcador = 0;
let esperaDelHumo = 0;

function animarMundo(momento, segundos) {
  mundo.faro.haces.rotation.y += segundos * 0.42;
  mundo.barco.position.y = -0.6 + Math.sin(momento * 0.0009) * 0.07;
  mundo.barco.rotation.z = Math.sin(momento * 0.0007) * 0.006;
  mundo.cielo.position.copy(camara.position);
  for (const cofre of mundo.cofres) if (cofre.abierto) cofre.tapa.rotation.x += (-1.9 - cofre.tapa.rotation.x) * Math.min(1, segundos * 5);
  esperaDelHumo -= segundos;
  if (partida.despiertos.has('casa') && esperaDelHumo <= 0) {
    esperaDelHumo = 0.28;
    const { horizontal, altura, fondo } = mundo.casa.chimenea;
    particulas.lanzar({ posicion: [horizontal, altura, fondo], velocidad: [0.35, 0.9, 0.12], color: '#d9dee1', tamano: 0.16, crece: 0.55, duracion: 3.2 });
  }
  particulas.avanzar(segundos);
}

function avanzar(momento) {
  requestAnimationFrame(avanzar);
  const segundos = Math.min(0.05, (momento - anterior) / 1000);
  anterior = momento;
  if (situacion === 'jugando') {
    partida.segundos += segundos;
    mover(segundos);
    camara.getWorldDirection(mirada);
    camara.updateMatrixWorld();
    boca.set(...BOCAS[partida.herramienta]);
    mano.localToWorld(boca);
    const quema = controles.quemando && quemar(segundos);
    llama.visible = quema || (partida.herramienta === 0 && partida.gas > 0);
    llama.scale.setScalar(quema ? 1.5 + Math.random() * 0.6 : 0.85 + Math.random() * 0.12);
    luzDelFuego.position.copy(boca).addScaledVector(mirada, 1.2);
    luzDelFuego.intensity = quema ? 9 + Math.random() * 5 : 0;
    sonidos.quemar(quema ? HERRAMIENTAS[partida.herramienta].sonido : 0);
    cerca = buscarCerca();
    esperaDelMarcador -= segundos;
    if (esperaDelMarcador <= 0) {
      esperaDelMarcador = 0.12;
      actualizarMarcador();
      const boton = buscar('interactuar');
      boton.hidden = !cerca;
      if (cerca) boton.querySelector('span').textContent = cerca.texto;
    }
  } else if (situacion === 'portada') {
    const vuelta = momento * 0.00005 + 0.5;
    camara.position.set(Math.cos(vuelta) * 40 + 3, 15, Math.sin(vuelta) * 40);
    camara.lookAt(0, 2, 0);
  }
  animarMundo(momento, segundos);
  pintor.render(mundo.escena, camara);
}

function ajustarTamano() {
  const { clientWidth: ancho, clientHeight: alto } = lienzo.parentElement;
  pintor.setPixelRatio(Math.min(window.devicePixelRatio, controles.esTactil ? 1.5 : 1.75));
  pintor.setSize(ancho, alto, false);
  camara.aspect = ancho / alto;
  camara.fov = ancho < alto ? 82 : 70;
  camara.updateProjectionMatrix();
}

// ---------- Menús ----------

const MENUS = { portada: 'portada', pausa: 'pausa', tienda: 'tienda', final: 'final' };

function cambiarSituacion(nueva) {
  situacion = nueva;
  document.body.dataset.situacion = nueva;
  for (const [cual, identificador] of Object.entries(MENUS)) buscar(identificador).hidden = cual !== nueva;
  mano.visible = nueva === 'jugando';
  luzDelFuego.intensity = 0;
  sonidos.quemar(0);
  if (nueva === 'tienda') dibujarTienda();
  controles.activar(nueva === 'jugando');
  buscar(MENUS[nueva])?.querySelector('button:not(:disabled)')?.focus();
  actualizarMarcador();
}

const controles = new Controles(lienzo, {
  alInteractuar: interactuar, alElegir: elegir, alPausar: () => { if (situacion === 'jugando') cambiarSituacion('pausa'); },
});
controles.prepararToques({ palanca: buscar('palanca'), fuego: buscar('fuego') });
document.body.classList.toggle('tactil', controles.esTactil);

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  if ('jugar' in boton.dataset) {
    sonidos.preparar();
    if (partida.segundos === 0) avisar(`Capitán: “${FRASES_DEL_CAPITAN[0]}”`, 'historia');
    cambiarSituacion('jugando');
  } else if (boton.dataset.comprar) comprar(boton.dataset.comprar);
  else if (boton.dataset.herramienta) elegir(Number(boton.dataset.herramienta));
  else if ('sonido' in boton.dataset) {
    sonidos.encendido = !sonidos.encendido;
    boton.textContent = sonidos.encendido ? 'Apagar el sonido' : 'Encender el sonido';
  } else if ('reiniciar' in boton.dataset) window.location.reload();
});
document.addEventListener('keydown', (evento) => { if (evento.key === 'Escape' && situacion === 'tienda') cambiarSituacion('jugando'); });
buscar('interactuar').addEventListener('click', interactuar);
buscar('pausar').addEventListener('click', () => cambiarSituacion('pausa'));
document.addEventListener('visibilitychange', () => { if (document.hidden && situacion === 'jugando') cambiarSituacion('pausa'); });
new ResizeObserver(ajustarTamano).observe(lienzo.parentElement);

ajustarTamano();
dibujarBarra();
cambiarSituacion('portada');
buscar('cargando').remove();
requestAnimationFrame(avanzar);
