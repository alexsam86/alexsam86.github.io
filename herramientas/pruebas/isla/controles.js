/** Teclado, mouse y toques. Entrega siempre lo mismo: hacia dónde camina, hacia dónde mira y qué botones aprieta. */

const TECLAS = { KeyW: 'adelante', ArrowUp: 'adelante', KeyS: 'atras', ArrowDown: 'atras', KeyA: 'izquierda', ArrowLeft: 'izquierda', KeyD: 'derecha', ArrowRight: 'derecha', ShiftLeft: 'correr', ShiftRight: 'correr', Space: 'saltar' };
const RADIANES_POR_PIXEL = 0.0024;
const INCLINACION_MAXIMA = 1.4;

export class Controles {
  constructor(lienzo, { alInteractuar, alElegir, alPausar }) {
    this.lienzo = lienzo;
    this.apretadas = new Set();
    this.giro = Math.PI / 2;
    this.inclinacion = -0.12;
    this.quemando = false;
    this.palanca = { horizontal: 0, fondo: 0 };
    this.activo = false;
    this.esTactil = window.matchMedia('(pointer: coarse)').matches;

    document.addEventListener('keydown', (evento) => {
      if (!this.activo) return;
      if (TECLAS[evento.code]) { this.apretadas.add(TECLAS[evento.code]); evento.preventDefault(); }
      if (evento.repeat) return;
      if (evento.code === 'KeyE') alInteractuar();
      if (/^Digit[1-9]$/.test(evento.code)) alElegir(Number(evento.code.at(-1)) - 1);
      if (evento.code === 'KeyP') alPausar();
    });
    document.addEventListener('keyup', (evento) => this.apretadas.delete(TECLAS[evento.code]));
    window.addEventListener('blur', () => this.soltarTodo());

    lienzo.addEventListener('pointerdown', (evento) => {
      if (!this.activo || evento.pointerType !== 'mouse') return;
      if (document.pointerLockElement !== lienzo) this.capturar();
      if (evento.button === 0) this.quemando = true;
    });
    window.addEventListener('pointerup', (evento) => { if (evento.pointerType === 'mouse') this.quemando = false; });
    document.addEventListener('mousemove', (evento) => {
      // Sin captura del mouse, por ejemplo dentro de otra página, también se puede mirar arrastrando.
      if (this.activo && (document.pointerLockElement === lienzo || (this.sinCaptura && evento.buttons === 1))) this.mirar(evento.movementX, evento.movementY);
    });
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement !== lienzo && this.activo && !this.soltadoAProposito) alPausar();
      this.soltadoAProposito = false;
    });
    document.addEventListener('pointerlockerror', () => { this.sinCaptura = true; });
    lienzo.addEventListener('wheel', (evento) => { if (this.activo) alElegir(evento.deltaY > 0 ? 'siguiente' : 'anterior'); }, { passive: true });
  }

  /** En el teléfono: una palanca para caminar, arrastrar para mirar y un botón para el fuego. */
  prepararToques({ palanca, fuego }) {
    const perilla = palanca.firstElementChild;
    const mover = (evento) => {
      const marco = palanca.getBoundingClientRect();
      const radio = marco.width / 2;
      const [horizontal, fondo] = [(evento.clientX - marco.left - radio) / radio, (evento.clientY - marco.top - radio) / radio];
      const largo = Math.max(1, Math.hypot(horizontal, fondo));
      this.palanca = { horizontal: horizontal / largo, fondo: fondo / largo };
      perilla.style.transform = `translate(${this.palanca.horizontal * radio * 0.6}px, ${this.palanca.fondo * radio * 0.6}px)`;
    };
    palanca.addEventListener('pointerdown', (evento) => { palanca.setPointerCapture(evento.pointerId); mover(evento); });
    palanca.addEventListener('pointermove', (evento) => { if (palanca.hasPointerCapture(evento.pointerId)) mover(evento); });
    const soltar = () => { this.palanca = { horizontal: 0, fondo: 0 }; perilla.style.transform = ''; };
    palanca.addEventListener('pointerup', soltar);
    palanca.addEventListener('pointercancel', soltar);

    const anteriores = new Map();
    const seguir = (elemento) => {
      elemento.addEventListener('pointerdown', (evento) => { if (evento.pointerType !== 'mouse') { elemento.setPointerCapture(evento.pointerId); anteriores.set(evento.pointerId, [evento.clientX, evento.clientY]); } });
      elemento.addEventListener('pointermove', (evento) => {
        const anterior = anteriores.get(evento.pointerId);
        if (!anterior || !this.activo) return;
        this.mirar((evento.clientX - anterior[0]) * 2.4, (evento.clientY - anterior[1]) * 2.4);
        anteriores.set(evento.pointerId, [evento.clientX, evento.clientY]);
      });
      for (const nombre of ['pointerup', 'pointercancel']) elemento.addEventListener(nombre, (evento) => anteriores.delete(evento.pointerId));
    };
    seguir(this.lienzo);
    // El botón del fuego también sirve para apuntar mientras se mantiene apretado.
    seguir(fuego);
    fuego.addEventListener('pointerdown', () => { this.quemando = true; });
    for (const nombre of ['pointerup', 'pointercancel']) fuego.addEventListener(nombre, () => { this.quemando = false; });
  }

  mirar(horizontal, vertical) {
    this.giro -= horizontal * RADIANES_POR_PIXEL;
    this.inclinacion = Math.max(-INCLINACION_MAXIMA, Math.min(INCLINACION_MAXIMA, this.inclinacion - vertical * RADIANES_POR_PIXEL));
  }

  async capturar() {
    if (this.esTactil || this.sinCaptura) return;
    try {
      await this.lienzo.requestPointerLock();
    } catch {
      this.sinCaptura = true;
    }
  }

  activar(activo) {
    this.activo = activo;
    if (activo) {
      this.capturar();
      return;
    }
    this.soltarTodo();
    if (document.pointerLockElement === this.lienzo) {
      this.soltadoAProposito = true;
      document.exitPointerLock();
    }
  }

  soltarTodo() {
    this.apretadas.clear();
    this.quemando = false;
    this.palanca = { horizontal: 0, fondo: 0 };
  }

  leerPaso() {
    const tecla = (nombre) => (this.apretadas.has(nombre) ? 1 : 0);
    return {
      horizontal: tecla('derecha') - tecla('izquierda') + this.palanca.horizontal,
      fondo: tecla('atras') - tecla('adelante') + this.palanca.fondo,
      correr: tecla('correr') === 1 || Math.hypot(this.palanca.horizontal, this.palanca.fondo) > 0.92,
      saltar: tecla('saltar') === 1,
    };
  }
}
