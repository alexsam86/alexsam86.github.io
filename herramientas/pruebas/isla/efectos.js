/** Fuego, vapor, humo y sonidos. */
import { Color, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry } from 'three';

const CANTIDAD = 220;

export class Particulas {
  constructor(escena) {
    this.malla = new InstancedMesh(new SphereGeometry(1, 6, 5), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }), CANTIDAD);
    this.malla.frustumCulled = false;
    this.particulas = Array.from({ length: CANTIDAD }, () => ({ vida: 0, duracion: 1, tamano: 0, crece: 0, posicion: [0, 0, 0], velocidad: [0, 0, 0] }));
    this.siguiente = 0;
    this.molde = new Object3D();
    this.color = new Color();
    escena.add(this.malla);
  }

  lanzar({ posicion, velocidad, color, tamano, crece = 0, duracion }) {
    const numero = this.siguiente;
    this.siguiente = (numero + 1) % CANTIDAD;
    Object.assign(this.particulas[numero], { vida: duracion, duracion, tamano, crece, posicion: [...posicion], velocidad });
    this.malla.setColorAt(numero, this.color.set(color));
    this.malla.instanceColor.needsUpdate = true;
  }

  avanzar(segundos) {
    this.particulas.forEach((particula, numero) => {
      particula.vida = Math.max(0, particula.vida - segundos);
      const edad = 1 - particula.vida / particula.duracion;
      for (let eje = 0; eje < 3; eje += 1) particula.posicion[eje] += particula.velocidad[eje] * segundos;
      this.molde.position.set(...particula.posicion);
      this.molde.scale.setScalar(particula.vida > 0 ? (particula.tamano + particula.crece * edad) * Math.min(1, (1 - edad) * 3) : 0);
      this.molde.updateMatrix();
      this.malla.setMatrixAt(numero, this.molde.matrix);
    });
    this.malla.instanceMatrix.needsUpdate = true;
  }
}

/** Sonidos hechos en el momento, sin archivos. Parten con el primer clic, como exige el navegador. */
export class Sonidos {
  constructor() {
    this.contexto = null;
    this.encendido = true;
  }

  preparar() {
    if (this.contexto || !window.AudioContext) return;
    this.contexto = new AudioContext();
    const ruido = this.contexto.createBuffer(1, this.contexto.sampleRate * 2, this.contexto.sampleRate);
    const muestras = ruido.getChannelData(0);
    for (let numero = 0; numero < muestras.length; numero += 1) muestras[numero] = Math.random() * 2 - 1;
    const fuente = Object.assign(this.contexto.createBufferSource(), { buffer: ruido, loop: true });
    const filtro = Object.assign(this.contexto.createBiquadFilter(), { type: 'lowpass' });
    filtro.frequency.value = 520;
    this.fuego = this.contexto.createGain();
    this.fuego.gain.value = 0;
    fuente.connect(filtro).connect(this.fuego).connect(this.contexto.destination);
    fuente.start();
  }

  quemar(fuerza) {
    this.fuego?.gain.setTargetAtTime(this.encendido ? fuerza : 0, this.contexto.currentTime, 0.06);
  }

  tocar(notas, volumen = 0.07) {
    if (!this.contexto || !this.encendido) return;
    notas.forEach((frecuencia, posicion) => {
      const inicio = this.contexto.currentTime + posicion * 0.11;
      const oscilador = Object.assign(this.contexto.createOscillator(), { type: 'triangle' });
      const intensidad = this.contexto.createGain();
      oscilador.frequency.value = frecuencia;
      intensidad.gain.setValueAtTime(volumen, inicio);
      intensidad.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.32);
      oscilador.connect(intensidad).connect(this.contexto.destination);
      oscilador.start(inicio);
      oscilador.stop(inicio + 0.35);
    });
  }
}
