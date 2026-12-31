/** La capa de nieve: cuánta queda en cada punto, cuánto se derrite y qué casillas ya están despejadas. Sin nada de dibujo. */

export const LADO = 40;
const PASO = 0.5;
export const PUNTOS_POR_LADO = LADO / PASO + 1;
export const LADO_DE_CASILLA = 4;
const CASILLAS_POR_LADO = LADO / LADO_DE_CASILLA;
const FRACCION_DESPEJADA = 0.96;
const RADIO_DE_LA_ISLA = 20.6;

/** La isla es un cuadrado de esquinas redondas. Vale 1 en la orilla. */
export const distanciaALaOrilla = (horizontal, fondo) => ((Math.abs(horizontal) / RADIO_DE_LA_ISLA) ** 4 + (Math.abs(fondo) / RADIO_DE_LA_ISLA) ** 4) ** 0.25;

export const aCoordenada = (indice) => indice * PASO - LADO / 2;
const aIndice = (coordenada) => (coordenada + LADO / 2) / PASO;

const ondular = (horizontal, fondo) =>
  Math.sin(horizontal * 0.31 + 1.7) * Math.cos(fondo * 0.27) * 0.5 + Math.sin(horizontal * 0.13 - fondo * 0.19) * 0.35 + Math.sin(fondo * 0.71 + horizontal * 0.4) * 0.15;

export class Nieve {
  /** `estaLibre` dice qué puntos no llevan nieve, por ejemplo bajo un edificio. */
  constructor(estaLibre) {
    this.profundidad = new Float32Array(PUNTOS_POR_LADO ** 2);
    this.inicial = new Float32Array(PUNTOS_POR_LADO ** 2);
    this.casillas = Array.from({ length: CASILLAS_POR_LADO ** 2 }, () => ({ total: 0, queda: 0, despejada: false }));
    for (let fila = 0; fila < PUNTOS_POR_LADO; fila += 1) {
      for (let columna = 0; columna < PUNTOS_POR_LADO; columna += 1) {
        const [horizontal, fondo] = [aCoordenada(columna), aCoordenada(fila)];
        const orilla = distanciaALaOrilla(horizontal, fondo);
        if (orilla > 0.96 || estaLibre(horizontal, fondo)) continue;
        const adelgazar = Math.min(1, (0.98 - orilla) * 7);
        const indice = fila * PUNTOS_POR_LADO + columna;
        this.inicial[indice] = Math.max(0.3, (0.95 + ondular(horizontal, fondo) * 0.55) * adelgazar);
        this.profundidad[indice] = this.inicial[indice];
        const casilla = this.casillas[this.obtenerCasilla(columna, fila)];
        casilla.total += 1;
        casilla.queda += 1;
      }
    }
    this.total = this.casillas.reduce((suma, casilla) => suma + casilla.total, 0);
    this.queda = this.total;
  }

  obtenerCasilla(columna, fila) {
    const aCasilla = (indice) => Math.min(CASILLAS_POR_LADO - 1, Math.floor((indice * PASO) / LADO_DE_CASILLA));
    return aCasilla(fila) * CASILLAS_POR_LADO + aCasilla(columna);
  }

  /** Altura de la nieve en cualquier punto, mezclando los cuatro vecinos. */
  medirAltura(horizontal, fondo) {
    const columna = Math.max(0, Math.min(PUNTOS_POR_LADO - 1.001, aIndice(horizontal)));
    const fila = Math.max(0, Math.min(PUNTOS_POR_LADO - 1.001, aIndice(fondo)));
    const [primeraColumna, primeraFila] = [Math.floor(columna), Math.floor(fila)];
    const [parteHorizontal, parteDelFondo] = [columna - primeraColumna, fila - primeraFila];
    const leer = (cualColumna, cualFila) => this.profundidad[cualFila * PUNTOS_POR_LADO + cualColumna];
    const cerca = leer(primeraColumna, primeraFila) * (1 - parteHorizontal) + leer(primeraColumna + 1, primeraFila) * parteHorizontal;
    const lejos = leer(primeraColumna, primeraFila + 1) * (1 - parteHorizontal) + leer(primeraColumna + 1, primeraFila + 1) * parteHorizontal;
    return cerca * (1 - parteDelFondo) + lejos * parteDelFondo;
  }

  /**
   * Quita nieve alrededor de un punto. Devuelve los metros cuadrados derretidos, las casillas que se terminaron de
   * despejar y la zona que cambió, para volver a dibujar solo esa parte.
   */
  derretir(horizontal, fondo, radio, cantidad) {
    const limites = (coordenada) => [
      Math.max(0, Math.ceil(aIndice(coordenada - radio))), Math.min(PUNTOS_POR_LADO - 1, Math.floor(aIndice(coordenada + radio))),
    ];
    const [primeraColumna, ultimaColumna] = limites(horizontal);
    const [primeraFila, ultimaFila] = limites(fondo);
    const zona = { primeraColumna, ultimaColumna, primeraFila, ultimaFila };
    const terminadas = [];
    let metros = 0;
    for (let fila = primeraFila; fila <= ultimaFila; fila += 1) {
      for (let columna = primeraColumna; columna <= ultimaColumna; columna += 1) {
        const lejania = Math.hypot(aCoordenada(columna) - horizontal, aCoordenada(fila) - fondo) / radio;
        const indice = fila * PUNTOS_POR_LADO + columna;
        if (lejania > 1 || this.profundidad[indice] === 0) continue;
        metros += this.quitar(indice, cantidad * (1 - lejania * lejania * 0.6), this.casillas[this.obtenerCasilla(columna, fila)]);
      }
    }
    const [desde, hasta] = [this.obtenerCasilla(primeraColumna, primeraFila), this.obtenerCasilla(ultimaColumna, ultimaFila)];
    for (let numero = desde; numero <= hasta; numero += 1) {
      const casilla = this.casillas[numero];
      if (casilla.despejada || casilla.total === 0 || 1 - casilla.queda / casilla.total < FRACCION_DESPEJADA) continue;
      metros += this.terminarCasilla(numero, zona);
      terminadas.push(numero);
    }
    return { metros, terminadas, zona };
  }

  quitar(indice, cantidad, casilla) {
    const antes = this.profundidad[indice];
    let ahora = antes - cantidad;
    if (ahora < 0.06) ahora = 0;
    this.profundidad[indice] = ahora;
    if (ahora === 0) {
      casilla.queda -= 1;
      this.queda -= 1;
    }
    return ((antes - ahora) / this.inicial[indice]) * PASO * PASO;
  }

  /** Lo poco que queda en una casilla casi lista se va solo, para no andar buscando migas. */
  terminarCasilla(numero, zona) {
    const puntosPorCasilla = LADO_DE_CASILLA / PASO;
    const [fila, columna] = [Math.floor(numero / CASILLAS_POR_LADO), numero % CASILLAS_POR_LADO];
    const casilla = this.casillas[numero];
    let metros = 0;
    for (let cualFila = fila * puntosPorCasilla; cualFila <= Math.min(PUNTOS_POR_LADO - 1, (fila + 1) * puntosPorCasilla); cualFila += 1) {
      for (let cualColumna = columna * puntosPorCasilla; cualColumna <= Math.min(PUNTOS_POR_LADO - 1, (columna + 1) * puntosPorCasilla); cualColumna += 1) {
        const indice = cualFila * PUNTOS_POR_LADO + cualColumna;
        if (this.obtenerCasilla(cualColumna, cualFila) === numero && this.profundidad[indice] > 0) metros += this.quitar(indice, Infinity, casilla);
      }
    }
    casilla.despejada = true;
    zona.primeraFila = Math.min(zona.primeraFila, fila * puntosPorCasilla);
    zona.primeraColumna = Math.min(zona.primeraColumna, columna * puntosPorCasilla);
    zona.ultimaFila = Math.max(zona.ultimaFila, Math.min(PUNTOS_POR_LADO - 1, (fila + 1) * puntosPorCasilla));
    zona.ultimaColumna = Math.max(zona.ultimaColumna, Math.min(PUNTOS_POR_LADO - 1, (columna + 1) * puntosPorCasilla));
    return metros;
  }

  obtenerParteDespejada() {
    return 1 - this.queda / this.total;
  }

  /** Parte despejada alrededor de un edificio. */
  medirAlrededor({ horizontal, fondo, radio }) {
    let [total, limpios] = [0, 0];
    for (let fila = 0; fila < PUNTOS_POR_LADO; fila += 1) {
      for (let columna = 0; columna < PUNTOS_POR_LADO; columna += 1) {
        const indice = fila * PUNTOS_POR_LADO + columna;
        if (this.inicial[indice] === 0 || Math.hypot(aCoordenada(columna) - horizontal, aCoordenada(fila) - fondo) > radio) continue;
        total += 1;
        if (this.profundidad[indice] === 0) limpios += 1;
      }
    }
    return total ? limpios / total : 1;
  }
}
