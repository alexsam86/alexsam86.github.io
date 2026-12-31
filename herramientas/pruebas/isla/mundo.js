/** Todo lo que se ve: isla, muelle, barco, casa, faro, árboles y la capa de nieve. Figuras simples, como en el juego. */
import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Fog, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry,
  PointLight, RepeatWrapping, SRGBColorSpace, Scene, Shape, SphereGeometry,
} from 'three';
import { LADO, LADO_DE_CASILLA, PUNTOS_POR_LADO, aCoordenada, distanciaALaOrilla } from './nieve.js';

const NIVEL_DEL_MAR = -1.7;
const materiales = new Map();
const pintar = (color) => {
  if (!materiales.has(color)) materiales.set(color, new MeshLambertMaterial({ color, flatShading: true }));
  return materiales.get(color);
};

/** Azar con semilla: la isla es siempre la misma, como en la versión de Roblox. */
let semilla = 1987;
export function azar() {
  semilla = (semilla * 48271) % 2147483647;
  return semilla / 2147483647;
}

function poner(grupo, geometria, color, [horizontal, altura, fondo], [giroHorizontal, giroVertical, giroDelFondo] = [0, 0, 0]) {
  const pieza = new Mesh(geometria, typeof color === 'object' ? color : pintar(color));
  pieza.position.set(horizontal, altura, fondo);
  pieza.rotation.set(giroHorizontal, giroVertical, giroDelFondo);
  pieza.castShadow = true;
  pieza.receiveShadow = true;
  grupo.add(pieza);
  return pieza;
}
const caja = (grupo, medidas, color, lugar, giro) => poner(grupo, new BoxGeometry(...medidas), color, lugar, giro);

export const MUELLE = { desde: 19, hasta: 38, mitad: 2.6 };
export const CASA = { horizontal: -5, fondo: 9, ancho: 7, largo: 5.6, radio: 7.5 };
export const FARO = { horizontal: -12, fondo: -11, pie: 2.5, radio: 7.5 };
export const CAPITAN = { horizontal: 23.5, fondo: -1.85 };
export const COFRES = [{ horizontal: 13, fondo: 13 }, { horizontal: -15.5, fondo: 3 }, { horizontal: 5, fondo: -14.5 }];
export const ARBOLES = [[15, -13, 1.15], [10, 15, 1], [-15, 14, 1.25], [-17, -4, 0.9], [1, 16.5, 0.85], [-3, -17, 1.1], [16.5, 6.5, 0.8], [2.5, -8.5, 0.95]]
  .map(([horizontal, fondo, tamano]) => ({ horizontal, fondo, tamano }));

export const estaBajoUnEdificio = (horizontal, fondo) =>
  (Math.abs(horizontal - CASA.horizontal) < CASA.ancho / 2 + 0.1 && Math.abs(fondo - CASA.fondo) < CASA.largo / 2 + 0.1)
  || Math.hypot(horizontal - FARO.horizontal, fondo - FARO.fondo) < FARO.pie;

// ---------- Isla, mar y cielo ----------

function crearIsla(escena) {
  const contorno = new Shape();
  for (let paso = 0; paso <= 72; paso += 1) {
    const angulo = (paso / 72) * Math.PI * 2;
    const [horizontal, fondo] = [Math.cos(angulo), Math.sin(angulo)];
    const alcance = 1 / distanciaALaOrilla(horizontal, fondo);
    contorno[paso ? 'lineTo' : 'moveTo'](horizontal * alcance, fondo * alcance);
  }
  const tierra = new Mesh(new ExtrudeGeometry(contorno, { depth: 2, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1.6, bevelSegments: 2, curveSegments: 8 }), pintar('#c79a52'));
  tierra.rotation.x = Math.PI / 2;
  tierra.position.y = -1.4;
  tierra.receiveShadow = true;
  escena.add(tierra);

  const pasto = new Mesh(new ExtrudeGeometry(contorno, { depth: 0.05, bevelEnabled: false }), pintar('#8f9a55'));
  pasto.rotation.x = Math.PI / 2;
  pasto.scale.setScalar(0.94);
  pasto.position.y = 0.012;
  pasto.receiveShadow = true;
  escena.add(pasto);
}

function crearMar(escena) {
  const mar = new Mesh(new PlaneGeometry(600, 600), new MeshLambertMaterial({ color: '#2f7296' }));
  mar.rotation.x = -Math.PI / 2;
  mar.position.y = NIVEL_DEL_MAR;
  escena.add(mar);

  // Hielo roto por donde entró el barco, y más entero a lo lejos.
  const placas = new InstancedMesh(new CylinderGeometry(1, 1.08, 0.3, 5), pintar('#e9f1f6'), 420);
  const molde = new Object3D();
  for (let numero = 0; numero < 420; numero += 1) {
    const angulo = azar() * Math.PI * 2;
    const lejania = 36 + azar() ** 0.7 * 130;
    const [horizontal, fondo] = [Math.cos(angulo) * lejania, Math.sin(angulo) * lejania];
    const enElCanal = horizontal > 0 && Math.abs(fondo + 4) < 13;
    const tamano = enElCanal ? 0.001 : 1 + (lejania / 40) * (1 + azar() * 2.4);
    molde.position.set(horizontal, NIVEL_DEL_MAR + 0.05, fondo);
    molde.rotation.set((azar() - 0.5) * 0.06, azar() * 3, (azar() - 0.5) * 0.06);
    molde.scale.set(tamano, 1, tamano * (0.7 + azar() * 0.6));
    molde.updateMatrix();
    placas.setMatrixAt(numero, molde.matrix);
  }
  escena.add(placas);
}

function crearCielo(escena) {
  const lienzo = Object.assign(document.createElement('canvas'), { width: 4, height: 256 });
  const pincel = lienzo.getContext('2d');
  const degradado = pincel.createLinearGradient(0, 0, 0, 256);
  for (const [lugar, color] of [[0, '#4f7fb8'], [0.36, '#a9c8e2'], [0.5, '#e7eef2'], [1, '#e7eef2']]) degradado.addColorStop(lugar, color);
  pincel.fillStyle = degradado;
  pincel.fillRect(0, 0, 4, 256);
  const textura = new CanvasTexture(lienzo);
  textura.colorSpace = SRGBColorSpace;
  const cielo = new Mesh(new SphereGeometry(260, 24, 16), new MeshBasicMaterial({ map: textura, side: DoubleSide, fog: false, depthWrite: false }));
  escena.add(cielo);
  escena.fog = new Fog('#dfe9ef', 55, 230);
  return cielo;
}

function crearLuces(escena) {
  escena.add(new HemisphereLight('#dceaf6', '#8a7a58', 1.55), new AmbientLight('#ffffff', 0.35));
  const sol = new DirectionalLight('#fff1d6', 2.3);
  sol.position.set(26, 34, 18);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -34, right: 42, top: 34, bottom: -34, near: 5, far: 100 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.05;
  escena.add(sol, sol.target);
}

// ---------- Construcciones ----------

function crearMuelle(escena) {
  const grupo = new Group();
  const largo = MUELLE.hasta - MUELLE.desde;
  caja(grupo, [largo, 0.3, MUELLE.mitad * 2], '#9a5a33', [(MUELLE.desde + MUELLE.hasta) / 2, -0.14, 0]);
  for (let horizontal = MUELLE.desde + 0.5; horizontal < MUELLE.hasta; horizontal += 1) caja(grupo, [0.05, 0.02, MUELLE.mitad * 2], '#7b4526', [horizontal, 0.02, 0]);
  for (let horizontal = MUELLE.desde + 2; horizontal <= MUELLE.hasta; horizontal += 4) {
    for (const lado of [-1, 1]) {
      poner(grupo, new CylinderGeometry(0.2, 0.2, 4, 7), '#4a3324', [horizontal, -1.5, lado * MUELLE.mitad]);
      poner(grupo, new CylinderGeometry(0.24, 0.24, 0.12, 7), '#2c211a', [horizontal, 0.52, lado * MUELLE.mitad]);
    }
  }
  caja(grupo, [1.1, 0.9, 1.1], '#8a5b34', [27, 0.45, -1.7], [0, 0.3, 0]);
  caja(grupo, [0.9, 0.7, 0.9], '#a06a3c', [28.2, 0.35, -1.9], [0, -0.2, 0]);
  escena.add(grupo);
}

function crearBarco(escena) {
  const barco = new Group();
  const casco = new Shape();
  casco.moveTo(-13, -3.4);
  for (const [horizontal, fondo] of [[9, -3.4], [13, -2], [16, 0], [13, 2], [9, 3.4], [-13, 3.4], [-14, 2], [-14, -2]]) casco.lineTo(horizontal, fondo);
  const extruir = (alto, color, altura, tamano = 1) => {
    const pieza = new Mesh(new ExtrudeGeometry(casco, { depth: alto, bevelEnabled: false }), pintar(color));
    pieza.rotation.x = Math.PI / 2;
    pieza.position.y = altura;
    pieza.scale.set(tamano, tamano, 1);
    pieza.castShadow = true;
    pieza.receiveShadow = true;
    barco.add(pieza);
  };
  extruir(0.5, '#a3232b', -1.2);
  extruir(3, '#232936', 1.8);
  extruir(0.12, '#e8dfc9', 1.86, 1.004);
  extruir(0.1, '#9a5a33', 1.9, 0.955);
  caja(barco, [6.5, 2.3, 4.6], '#d8c6a6', [-8, 3, 0]);
  caja(barco, [6.6, 0.5, 4.7], '#f1ead9', [-8, 3.3, 0]);
  caja(barco, [4.4, 1.7, 3.6], '#d8c6a6', [-8.4, 5, 0]);
  caja(barco, [4.8, 0.2, 4], '#27303f', [-8.4, 5.95, 0]);
  for (const horizontal of [-9.6, -7.4]) {
    poner(barco, new CylinderGeometry(0.55, 0.6, 3, 12), '#b5262e', [horizontal, 7.3, 0]);
    poner(barco, new CylinderGeometry(0.57, 0.57, 0.5, 12), '#1f242d', [horizontal, 8.7, 0]);
  }
  poner(barco, new CylinderGeometry(0.13, 0.17, 9, 7), '#6d3f24', [5, 6.3, 0]);
  caja(barco, [0.1, 0.12, 5], '#6d3f24', [5, 9, 0]);
  caja(barco, [1.2, 0.7, 0.06], '#e0b32c', [5.7, 10.2, 0]);
  const colores = ['#d8952b', '#3f8f3a', '#2e5b9b', '#b03a35'];
  colores.forEach((color, posicion) => caja(barco, [2, 1.3, 1.4], color, [-2.8 + posicion * 1.7, 2.55, posicion % 2 ? -1.2 : 1.1]));
  barco.position.set(35, -0.6, -7.4);
  escena.add(barco);
  return barco;
}

function crearPersona(escena, { horizontal, fondo, giro = 0, color, sombrero, altura = 0 }) {
  const persona = new Group();
  poner(persona, new CylinderGeometry(0.3, 0.36, 1.1, 10), color, [0, 0.55, 0]);
  poner(persona, new SphereGeometry(0.27, 12, 9), '#e9b993', [0, 1.32, 0]);
  poner(persona, new CylinderGeometry(0.42, 0.42, 0.07, 12), sombrero, [0, 1.5, 0]);
  poner(persona, new CylinderGeometry(0.24, 0.27, 0.3, 12), sombrero, [0, 1.66, 0]);
  for (const lado of [-1, 1]) poner(persona, new SphereGeometry(0.04, 6, 5), '#1c1c1c', [lado * 0.1, 1.36, 0.25]);
  persona.position.set(horizontal, altura, fondo);
  persona.rotation.y = giro;
  escena.add(persona);
  return persona;
}

function crearCasa(escena) {
  const casa = new Group();
  const { ancho, largo } = CASA;
  caja(casa, [ancho, 0.5, largo], '#6f6a62', [0, 0.1, 0]);
  caja(casa, [ancho - 0.3, 2.7, largo - 0.3], '#e4d3b2', [0, 1.6, 0]);
  for (const [horizontal, fondo] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(casa, [0.28, 2.8, 0.28], '#5b3a22', [horizontal * (ancho / 2 - 0.15), 1.6, fondo * (largo / 2 - 0.15)]);
  const frontis = new Shape();
  frontis.moveTo(-largo / 2 + 0.15, 0);
  frontis.lineTo(largo / 2 - 0.15, 0);
  frontis.lineTo(0, 2.1);
  poner(casa, new ExtrudeGeometry(frontis, { depth: ancho - 0.3, bevelEnabled: false }), '#e4d3b2', [-ancho / 2 + 0.15, 2.9, 0], [0, Math.PI / 2, 0]);
  const inclinacion = Math.atan2(2.1, largo / 2);
  const nieveDelTecho = new Group();
  for (const lado of [-1, 1]) {
    caja(casa, [ancho + 0.8, 0.18, largo / 2 / Math.cos(inclinacion) + 0.5], '#b5262b', [0, 3.93, lado * (largo / 4 + 0.08)], [lado * inclinacion, 0, 0]);
    caja(nieveDelTecho, [ancho + 0.9, 0.34, largo / 2 / Math.cos(inclinacion) + 0.45], '#eef3f8', [0, 4.18, lado * (largo / 4 + 0.08)], [lado * inclinacion, 0, 0]);
  }
  casa.add(nieveDelTecho);
  caja(casa, [0.8, 1.8, 0.8], '#77706a', [ancho / 2 - 1.4, 5, 0.9]);
  // La puerta y dos ventanas miran al muelle.
  caja(casa, [0.12, 2, 1.1], '#5b3a22', [ancho / 2 - 0.12, 1.35, 0]);
  const vidrio = new MeshLambertMaterial({ color: '#27435a', emissive: '#ffb04a', emissiveIntensity: 0 });
  for (const fondo of [-1.75, 1.75]) {
    caja(casa, [0.14, 1.15, 1.15], '#5b3a22', [ancho / 2 - 0.13, 1.75, fondo]);
    caja(casa, [0.16, 0.9, 0.9], vidrio, [ancho / 2 - 0.12, 1.75, fondo]);
  }
  const farol = new PointLight('#ffb04a', 0, 14, 1.6);
  farol.position.set(ancho / 2 + 0.8, 2.6, 0);
  casa.add(farol);
  casa.position.set(CASA.horizontal, 0, CASA.fondo);
  escena.add(casa);
  return { nieveDelTecho, vidrio, farol, chimenea: { horizontal: CASA.horizontal + ancho / 2 - 1.4, altura: 6, fondo: CASA.fondo + 0.9 } };
}

function crearFaro(escena) {
  const faro = new Group();
  poner(faro, new CylinderGeometry(FARO.pie - 0.1, FARO.pie, 0.8, 10), '#77706a', [0, 0.4, 0]);
  const franjas = 6;
  for (let franja = 0; franja < franjas; franja += 1) {
    const [abajo, arriba] = [1.75 - franja * 0.11, 1.64 - franja * 0.11];
    poner(faro, new CylinderGeometry(arriba, abajo, 2, 16), franja % 2 ? '#c22a2a' : '#efe3cb', [0, 1.8 + franja * 2, 0]);
  }
  poner(faro, new CylinderGeometry(1.75, 1.45, 0.35, 16), '#232936', [0, 12.95, 0]);
  const lampara = new MeshBasicMaterial({ color: '#4c5a62' });
  poner(faro, new CylinderGeometry(0.75, 0.75, 1.5, 12), lampara, [0, 13.9, 0]).castShadow = false;
  for (let barrote = 0; barrote < 8; barrote += 1) {
    const angulo = (barrote / 8) * Math.PI * 2;
    caja(faro, [0.08, 1.5, 0.08], '#232936', [Math.cos(angulo) * 1.1, 13.9, Math.sin(angulo) * 1.1]);
  }
  poner(faro, new ConeGeometry(1.5, 1.4, 12), '#c22a2a', [0, 15.35, 0]);
  const nieveDelTecho = new Group();
  poner(nieveDelTecho, new ConeGeometry(1.62, 1.4, 12), '#eef3f8', [0, 15.52, 0]);
  faro.add(nieveDelTecho);
  caja(faro, [0.2, 1.9, 1.1], '#5b3a22', [1.72, 1.7, 0]);

  const haces = new Group();
  const luzDelHaz = new MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.2, side: DoubleSide, depthWrite: false, fog: false });
  for (const lado of [0, Math.PI]) {
    const haz = new Mesh(new ConeGeometry(3.4, 34, 16, 1, true), luzDelHaz);
    haz.geometry.translate(0, -17, 0);
    haz.rotation.set(0, lado, Math.PI / 2 - 0.05);
    haces.add(haz);
  }
  haces.position.y = 13.9;
  haces.visible = false;
  faro.add(haces);
  faro.position.set(FARO.horizontal, 0, FARO.fondo);
  escena.add(faro);
  return { lampara, haces, nieveDelTecho };
}

function crearArboles(escena) {
  return ARBOLES.map(({ horizontal, fondo, tamano }) => {
    const arbol = new Group();
    poner(arbol, new CylinderGeometry(0.16, 0.24, 1.4, 6), '#5b3a22', [0, 0.7, 0]);
    const nevado = new Group();
    for (const [altura, radio] of [[1.9, 1.4], [2.9, 1.1], [3.8, 0.75]]) {
      poner(arbol, new ConeGeometry(radio, 1.6, 7), '#2f6b46', [0, altura, 0]);
      poner(nevado, new ConeGeometry(radio * 0.94, 1.15, 7), '#eef3f8', [0, altura + 0.32, 0]);
    }
    arbol.add(nevado);
    arbol.position.set(horizontal, 0, fondo);
    arbol.scale.setScalar(tamano);
    arbol.rotation.y = azar() * 6;
    escena.add(arbol);
    return { horizontal, fondo, nevado };
  });
}

/** Pasto, flores y piedras que siempre estuvieron ahí, tapados por la nieve. */
function crearLoEnterrado(escena) {
  const molde = new Object3D();
  const repartir = (geometria, colores, cantidad, altura, tamanoMinimo) => {
    const grupo = new InstancedMesh(geometria, new MeshLambertMaterial({ color: '#ffffff', flatShading: true }), cantidad);
    for (let numero = 0; numero < cantidad; numero += 1) {
      let [horizontal, fondo] = [0, 0];
      do { [horizontal, fondo] = [(azar() - 0.5) * 37, (azar() - 0.5) * 37]; } while (distanciaALaOrilla(horizontal, fondo) > 0.9 || estaBajoUnEdificio(horizontal, fondo));
      const tamano = tamanoMinimo + azar() * 0.5;
      molde.position.set(horizontal, altura * tamano, fondo);
      molde.rotation.set(0, azar() * 6, 0);
      molde.scale.setScalar(tamano);
      molde.updateMatrix();
      grupo.setMatrixAt(numero, molde.matrix);
      grupo.setColorAt(numero, new Color(colores[Math.floor(azar() * colores.length)]));
    }
    escena.add(grupo);
  };
  repartir(new ConeGeometry(0.1, 0.32, 4), ['#5f8a3d', '#79a04a', '#4f7a38'], 1500, 0.15, 0.5);
  repartir(new IcosahedronGeometry(0.1, 0), ['#e2493f', '#f3c33c', '#f0f0f0', '#8c62c9'], 260, 0.24, 0.6);
  repartir(new IcosahedronGeometry(0.2, 0), ['#8b8a86', '#75746f'], 90, 0.06, 0.5);
}

function crearCofres(escena) {
  return COFRES.map((lugar) => {
    const cofre = new Group();
    caja(cofre, [0.85, 0.32, 0.55], '#7a4a26', [0, 0.16, 0]);
    const tapa = new Group();
    caja(tapa, [0.88, 0.16, 0.58], '#935c31', [0, 0.08, 0.29]);
    caja(tapa, [0.16, 0.18, 0.06], '#e0b32c', [0, 0.06, 0.6]);
    tapa.position.set(0, 0.32, -0.29);
    cofre.add(tapa);
    cofre.position.set(lugar.horizontal, 0, lugar.fondo);
    cofre.rotation.y = azar() * 6;
    escena.add(cofre);
    return { ...lugar, tapa, abierto: false };
  });
}

// ---------- Nieve ----------

/** Malla de la nieve, con las líneas de las casillas como en el juego. Solo recalcula la zona que cambió. */
class MallaDeNieve {
  constructor(escena, nieve) {
    this.nieve = nieve;
    const lienzo = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    const pincel = lienzo.getContext('2d');
    pincel.fillStyle = '#ffffff';
    pincel.fillRect(0, 0, 256, 256);
    pincel.strokeStyle = 'rgb(70 130 180 / 0.75)';
    pincel.lineWidth = 3;
    pincel.strokeRect(0, 0, 256, 256);
    const textura = new CanvasTexture(lienzo);
    textura.colorSpace = SRGBColorSpace;
    textura.wrapS = RepeatWrapping;
    textura.wrapT = RepeatWrapping;
    textura.anisotropy = 8;

    const cantidad = PUNTOS_POR_LADO ** 2;
    this.posiciones = new Float32Array(cantidad * 3);
    this.normales = new Float32Array(cantidad * 3);
    const lugares = new Float32Array(cantidad * 2);
    const indices = [];
    for (let fila = 0; fila < PUNTOS_POR_LADO; fila += 1) {
      for (let columna = 0; columna < PUNTOS_POR_LADO; columna += 1) {
        const indice = fila * PUNTOS_POR_LADO + columna;
        this.posiciones[indice * 3] = aCoordenada(columna);
        this.posiciones[indice * 3 + 2] = aCoordenada(fila);
        lugares[indice * 2] = (aCoordenada(columna) + LADO / 2) / LADO_DE_CASILLA;
        lugares[indice * 2 + 1] = (aCoordenada(fila) + LADO / 2) / LADO_DE_CASILLA;
        if (fila === PUNTOS_POR_LADO - 1 || columna === PUNTOS_POR_LADO - 1) continue;
        const debajo = indice + PUNTOS_POR_LADO;
        indices.push(indice, debajo, indice + 1, indice + 1, debajo, debajo + 1);
      }
    }
    const geometria = new BufferGeometry();
    geometria.setAttribute('position', new BufferAttribute(this.posiciones, 3));
    geometria.setAttribute('normal', new BufferAttribute(this.normales, 3));
    geometria.setAttribute('uv', new BufferAttribute(lugares, 2));
    geometria.setIndex(indices);
    this.malla = new Mesh(geometria, new MeshLambertMaterial({ color: '#e6edf5', map: textura }));
    this.malla.receiveShadow = true;
    this.malla.frustumCulled = false;
    this.actualizar({ primeraFila: 0, ultimaFila: PUNTOS_POR_LADO - 1, primeraColumna: 0, ultimaColumna: PUNTOS_POR_LADO - 1 });
    escena.add(this.malla);
  }

  actualizar(zona) {
    const { profundidad } = this.nieve;
    const recortar = (valor) => Math.max(0, Math.min(PUNTOS_POR_LADO - 1, valor));
    const recorrer = (margen, hacer) => {
      for (let fila = recortar(zona.primeraFila - margen); fila <= recortar(zona.ultimaFila + margen); fila += 1) {
        for (let columna = recortar(zona.primeraColumna - margen); columna <= recortar(zona.ultimaColumna + margen); columna += 1) hacer(columna, fila, fila * PUNTOS_POR_LADO + columna);
      }
    };
    // Donde ya no queda nieve la malla se esconde bajo el suelo.
    const leerAltura = (columna, fila) => profundidad[recortar(fila) * PUNTOS_POR_LADO + recortar(columna)] || -0.3;
    recorrer(0, (columna, fila, indice) => { this.posiciones[indice * 3 + 1] = leerAltura(columna, fila); });
    recorrer(1, (columna, fila, indice) => {
      const horizontal = leerAltura(columna - 1, fila) - leerAltura(columna + 1, fila);
      const fondo = leerAltura(columna, fila - 1) - leerAltura(columna, fila + 1);
      const largo = Math.hypot(horizontal, 1, fondo);
      this.normales.set([horizontal / largo, 1 / largo, fondo / largo], indice * 3);
    });
    this.malla.geometry.attributes.position.needsUpdate = true;
    this.malla.geometry.attributes.normal.needsUpdate = true;
  }
}

export function crearMundo(nieve) {
  const escena = new Scene();
  const cielo = crearCielo(escena);
  crearLuces(escena);
  crearMar(escena);
  crearIsla(escena);
  crearMuelle(escena);
  crearLoEnterrado(escena);
  return {
    escena, cielo,
    barco: crearBarco(escena),
    casa: crearCasa(escena),
    faro: crearFaro(escena),
    arboles: crearArboles(escena),
    cofres: crearCofres(escena),
    capitan: crearPersona(escena, { ...CAPITAN, giro: 1.2, color: '#27406b', sombrero: '#f2f2f2' }),
    crearPersona: (datos) => crearPersona(escena, datos),
    malla: new MallaDeNieve(escena, nieve),
  };
}
