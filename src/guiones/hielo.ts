/**
 * La capa de hielo de la ficha de Iced Island. Se derrite como en el juego: por zonas, con una
 * cuadrícula que lleva la cuenta. Solo hay hielo donde se ve: el lado del texto, que cubre el color
 * de la ficha, queda despejado y no entra en la cuenta.
 */

const COLUMNAS = 48;
const FILAS = 27;
const RADIO_DEL_ENCENDEDOR = 46;
/** Desde qué parte del ancho de la escena se ve el hielo. Coincide con el final del degradado de FichaProyecto.astro. */
const INICIO_VISIBLE = 0.36;
/** Con esta parte derretida se da por terminada. */
const AVANCE_SUFICIENTE = 0.96;
/** Zonas despejadas al entrar, para que se vea el castillo: horizontal, vertical y radio. */
const ZONAS_INICIALES: [number, number, number][] = [
  [380, 200, 170], [520, 200, 165], [640, 235, 135], [450, 370, 150], [585, 375, 150], [665, 345, 90],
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
  const lienzo = tela.getContext('2d', { willReadFrequently: true });
  if (!lienzo) return;
  const medidor = zonaSensible.querySelector<HTMLElement>('[data-medidor]')!;
  const marcha = medidor.querySelector<HTMLElement>('[data-marcha]')!;
  const final = medidor.querySelector<HTMLElement>('[data-final]')!;
  const porcentaje = medidor.querySelector<HTMLElement>('[data-porcentaje]')!;
  const { width: ancho, height: alto } = tela;
  const anchoDeCasilla = ancho / COLUMNAS;
  const altoDeCasilla = alto / FILAS;
  const pincel = crearPincel(200);
  /** Las casillas que tienen hielo al empezar, y de ellas las que ya se derritieron. */
  const conHielo = new Set<number>();
  const derretidas = new Set<number>();
  let puntoAnterior: { horizontal: number; vertical: number } | null = null;
  let vuelta = 0;

  /** Qué parte del lienzo se ve: con object-fit: cover, lo que sobra a los lados o arriba queda recortado. */
  const medirVista = () => {
    const marco = tela.getBoundingClientRect();
    const escala = Math.max(marco.width / ancho, marco.height / alto) || 1;
    const anchoVisible = marco.width / escala || ancho;
    const altoVisible = marco.height / escala || alto;
    return { marco, escala, anchoVisible, altoVisible, izquierda: (ancho - anchoVisible) * 0.5, arriba: (alto - altoVisible) * 0.45 };
  };
  const centroDe = (casilla: number) => ({ horizontal: ((casilla % COLUMNAS) + 0.5) * anchoDeCasilla, vertical: (Math.floor(casilla / COLUMNAS) + 0.5) * altoDeCasilla });

  const derretir = (horizontal: number, vertical: number, radio: number): void => {
    lienzo.globalCompositeOperation = 'destination-out';
    lienzo.save();
    lienzo.translate(horizontal, vertical);
    lienzo.rotate((horizontal * 0.013 + vertical * 0.017) % (Math.PI * 2));
    lienzo.drawImage(pincel, -radio, -radio, radio * 2, radio * 2);
    lienzo.restore();
    for (const casilla of conHielo) {
      const centro = centroDe(casilla);
      if (Math.hypot(centro.horizontal - horizontal, centro.vertical - vertical) <= radio * 0.86) derretidas.add(casilla);
    }
  };

  /** La cuenta es sobre el hielo que se ve en este momento; con unas pocas astillas ya se da por terminada. */
  const mostrarAvance = (): void => {
    const vista = medirVista();
    let visibles = 0;
    let listas = 0;
    for (const casilla of conHielo) {
      const centro = centroDe(casilla);
      const seVe = centro.horizontal > vista.izquierda && centro.horizontal < vista.izquierda + vista.anchoVisible && centro.vertical > vista.arriba && centro.vertical < vista.arriba + vista.altoVisible;
      if (!seVe) continue;
      visibles += 1;
      if (derretidas.has(casilla)) listas += 1;
    }
    const avance = visibles === 0 ? 0 : listas / visibles;
    const terminada = avance >= AVANCE_SUFICIENTE;
    porcentaje.textContent = `${Math.round(avance * 100)} %`;
    marcha.hidden = terminada;
    final.hidden = !terminada;
    zonaSensible.toggleAttribute('data-derretida', terminada);
  };

  /** Pinta el hielo solo en la parte de la escena que no tapa el color de la ficha, con un borde irregular. */
  const congelar = (): void => {
    conHielo.clear();
    derretidas.clear();
    pintarHielo(lienzo, ancho, alto);
    const vista = medirVista();
    const orilla = vista.izquierda + vista.anchoVisible * INICIO_VISIBLE;
    lienzo.globalCompositeOperation = 'destination-out';
    lienzo.fillStyle = '#000';
    lienzo.fillRect(0, 0, Math.max(0, orilla - 34), alto);
    const azar = crearAzar(41);
    for (let vertical = 0; vertical <= alto + 40; vertical += 44) derretir(orilla - 52 + azar() * 34, vertical, 62 + azar() * 26);
    for (const [horizontal, vertical, radio] of ZONAS_INICIALES) derretir(horizontal, vertical, radio);
    const pixeles = lienzo.getImageData(0, 0, ancho, alto).data;
    for (let casilla = 0; casilla < COLUMNAS * FILAS; casilla += 1) {
      const centro = centroDe(casilla);
      if (pixeles[(Math.floor(centro.vertical) * ancho + Math.floor(centro.horizontal)) * 4 + 3] > 40) conHielo.add(casilla);
    }
    mostrarAvance();
  };

  /** Convierte la posición del cursor a la del lienzo. */
  const ubicar = (evento: PointerEvent): { horizontal: number; vertical: number } => {
    const vista = medirVista();
    return { horizontal: vista.izquierda + (evento.clientX - vista.marco.left) / vista.escala, vertical: vista.arriba + (evento.clientY - vista.marco.top) / vista.escala };
  };

  const seguirPuntero = (evento: PointerEvent): void => {
    const punto = ubicar(evento);
    const inicio = puntoAnterior ?? punto;
    puntoAnterior = punto;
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
    mostrarAvance();
  };

  const soltarPuntero = (): void => {
    puntoAnterior = null;
    if (!zonaSensible.hasAttribute('data-derretida')) return;
    // Al irse, la isla vuelve a congelarse para la próxima visita.
    clearTimeout(vuelta);
    vuelta = window.setTimeout(() => {
      congelar();
      tela.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-out' });
    }, 1200);
  };

  congelar();
  medidor.hidden = false;
  // La ficha recorta la escena de otra forma al crecer: se vuelve a contar con cada cambio de tamaño.
  new ResizeObserver(mostrarAvance).observe(tela);
  zonaSensible.addEventListener('pointerenter', () => clearTimeout(vuelta));
  zonaSensible.addEventListener('pointermove', seguirPuntero);
  zonaSensible.addEventListener('pointerleave', soltarPuntero);
  zonaSensible.addEventListener('pointercancel', soltarPuntero);
}
