/**
 * La capa de hielo de la ficha de Iced Island. Se derrite como en el juego: por zonas, con una
 * cuadrícula que lleva la cuenta de cuánto se ha despejado.
 */

const COLUMNAS = 48;
const FILAS = 27;
const RADIO_DEL_ENCENDEDOR = 46;
/** Zonas ya derretidas al entrar, para que se vea el castillo: horizontal, vertical y radio. */
const ZONAS_INICIALES: [number, number, number][] = [
  [250, 230, 130], [380, 200, 170], [540, 190, 170], [690, 210, 150], [330, 350, 140], [480, 370, 160], [640, 370, 150], [160, 330, 90],
];

/** Azar con semilla, para que el hielo se vea igual en cada visita. */
function crearAzar(semillaInicial: number): () => number {
  let semilla = semillaInicial;
  return () => {
    semilla = (semilla * 48271) % 2147483647;
    return semilla / 2147483647;
  };
}

function crearPincel(diametro: number): HTMLCanvasElement {
  const pincel = document.createElement('canvas');
  pincel.width = diametro;
  pincel.height = diametro;
  const lienzo = pincel.getContext('2d')!;
  const azar = crearAzar(77);
  const centro = diametro / 2;
  const cantidadDePuntas = 26;
  lienzo.beginPath();
  for (let punta = 0; punta < cantidadDePuntas; punta += 1) {
    const angulo = (punta / cantidadDePuntas) * Math.PI * 2;
    const distancia = centro * (0.74 + azar() * 0.24);
    lienzo.lineTo(centro + Math.cos(angulo) * distancia, centro + Math.sin(angulo) * distancia);
  }
  lienzo.closePath();
  lienzo.fill();
  return pincel;
}

function pintarHielo(lienzo: CanvasRenderingContext2D, ancho: number, alto: number): void {
  const azar = crearAzar(2026);
  lienzo.globalCompositeOperation = 'source-over';

  const fondo = lienzo.createLinearGradient(0, 0, 0, alto);
  fondo.addColorStop(0, '#f2f7fa');
  fondo.addColorStop(0.45, '#e4eef3');
  fondo.addColorStop(1, '#cfe0e9');
  lienzo.fillStyle = fondo;
  lienzo.fillRect(0, 0, ancho, alto);

  // Placas grandes y planas, como el hielo del juego.
  const lado = Math.max(70, ancho / 13);
  for (let fila = 0; fila * lado < alto + lado; fila += 1) {
    for (let columna = 0; columna * lado < ancho + lado; columna += 1) {
      const horizontal = columna * lado + (azar() - 0.5) * lado * 0.7;
      const vertical = fila * lado + (azar() - 0.5) * lado * 0.7;
      const intensidad = (vertical / alto) * 0.5;
      lienzo.fillStyle = azar() > 0.5 ? `rgb(255 255 255 / ${0.18 + intensidad * 0.5})` : `rgb(132 172 192 / ${0.03 + intensidad * 0.2})`;
      lienzo.beginPath();
      for (let punta = 0; punta < 5; punta += 1) {
        const angulo = (punta / 5) * Math.PI * 2 + azar() * 0.8;
        const distancia = lado * (0.45 + azar() * 0.45);
        lienzo.lineTo(horizontal + Math.cos(angulo) * distancia, vertical + Math.sin(angulo) * distancia);
      }
      lienzo.closePath();
      lienzo.fill();
    }
  }
}

/** El hielo tiene siempre el mismo tamaño interno y se estira con CSS: así la ficha puede crecer sin volver a pintarlo. */
export function prepararHielo(escena: HTMLElement, zonaSensible: HTMLElement): void {
  const tela = escena.querySelector('canvas')!;
  const lienzo = tela.getContext('2d');
  if (!lienzo) return;
  const medidor = zonaSensible.querySelector<HTMLElement>('[data-medidor]')!;
  const porcentaje = zonaSensible.querySelector<HTMLElement>('[data-porcentaje]')!;
  const { width: ancho, height: alto } = tela;
  const pincel = crearPincel(200);
  const casillasDespejadas = new Set<number>();
  let puntoAnterior: { horizontal: number; vertical: number } | null = null;

  const anotarCasillas = (horizontal: number, vertical: number, radio: number): void => {
    const anchoDeCasilla = ancho / COLUMNAS;
    const altoDeCasilla = alto / FILAS;
    const primeraColumna = Math.max(0, Math.floor((horizontal - radio) / anchoDeCasilla));
    const ultimaColumna = Math.min(COLUMNAS - 1, Math.floor((horizontal + radio) / anchoDeCasilla));
    const primeraFila = Math.max(0, Math.floor((vertical - radio) / altoDeCasilla));
    const ultimaFila = Math.min(FILAS - 1, Math.floor((vertical + radio) / altoDeCasilla));
    for (let fila = primeraFila; fila <= ultimaFila; fila += 1) {
      for (let columna = primeraColumna; columna <= ultimaColumna; columna += 1) {
        const distancia = Math.hypot((columna + 0.5) * anchoDeCasilla - horizontal, (fila + 0.5) * altoDeCasilla - vertical);
        if (distancia <= radio * 0.86) casillasDespejadas.add(fila * COLUMNAS + columna);
      }
    }
  };

  const derretir = (horizontal: number, vertical: number, radio: number): void => {
    lienzo.globalCompositeOperation = 'destination-out';
    lienzo.save();
    lienzo.translate(horizontal, vertical);
    lienzo.rotate((horizontal * 0.013 + vertical * 0.017) % (Math.PI * 2));
    lienzo.drawImage(pincel, -radio, -radio, radio * 2, radio * 2);
    lienzo.restore();
    anotarCasillas(horizontal, vertical, radio);
  };

  const mostrarPorcentaje = (): void => {
    porcentaje.textContent = `${Math.round((casillasDespejadas.size / (COLUMNAS * FILAS)) * 100)} %`;
  };

  /** Convierte la posición del cursor a la del lienzo, que se muestra recortado con object-fit: cover. */
  const ubicar = (evento: PointerEvent): { horizontal: number; vertical: number } => {
    const marco = tela.getBoundingClientRect();
    const escala = Math.max(marco.width / ancho, marco.height / alto);
    return {
      horizontal: (evento.clientX - marco.left + (ancho * escala - marco.width) * 0.5) / escala,
      vertical: (evento.clientY - marco.top + (alto * escala - marco.height) * 0.45) / escala,
    };
  };

  const seguirPuntero = (evento: PointerEvent): void => {
    const punto = ubicar(evento);
    const inicio = puntoAnterior ?? punto;
    const distancia = Math.hypot(punto.horizontal - inicio.horizontal, punto.vertical - inicio.vertical);
    const pasos = Math.max(1, Math.ceil(distancia / (RADIO_DEL_ENCENDEDOR * 0.4)));
    for (let paso = 1; paso <= pasos; paso += 1) {
      const avance = paso / pasos;
      derretir(
        inicio.horizontal + (punto.horizontal - inicio.horizontal) * avance,
        inicio.vertical + (punto.vertical - inicio.vertical) * avance,
        RADIO_DEL_ENCENDEDOR,
      );
    }
    puntoAnterior = punto;
    mostrarPorcentaje();
  };

  const soltarPuntero = (): void => {
    puntoAnterior = null;
  };

  pintarHielo(lienzo, ancho, alto);
  for (const [horizontal, vertical, radio] of ZONAS_INICIALES) derretir(horizontal, vertical, radio);
  mostrarPorcentaje();
  medidor.hidden = false;
  zonaSensible.addEventListener('pointermove', seguirPuntero);
  zonaSensible.addEventListener('pointerleave', soltarPuntero);
  zonaSensible.addEventListener('pointercancel', soltarPuntero);
}
