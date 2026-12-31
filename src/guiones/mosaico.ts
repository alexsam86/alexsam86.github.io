import { prepararHielo } from './hielo';

/** Cuánto hay que dejar quieto el cursor sobre una ficha para que crezca. Al pasar de largo no se abre ninguna. */
const PAUSA_AL_ENTRAR = 350;
/** Cuánto puede moverse el cursor, en píxeles, y seguir contando como quieto. */
const TEMBLOR_PERMITIDO = 24;
const PAUSA_AL_SALIR = 140;
/** Tamaño de la ficha abierta, en rem salvo la proporción. */
const PROPORCION_DE_ANCHO = 1.2;
const ANCHO_MINIMO = 34;
const ALTO_ADICIONAL = 4;
const ALTO_MINIMO = 19;
const MARGEN_CON_LA_VENTANA = 0.75;

const limitar = (valor: number, minimo: number, maximo: number): number => Math.max(minimo, Math.min(maximo, valor));

/**
 * Calcula dónde se abre la ficha: centrada sobre su lugar y corrida lo necesario para caber en el mosaico y en la ventana.
 * Nunca sale del mosaico: así no tapa el nombre, la presentación ni el filtro que están arriba.
 * Siempre cubre su lugar original, así el cursor queda adentro y la ficha no parpadea.
 */
function ubicarAbierta(mosaico: HTMLElement, ficha: HTMLElement): void {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const lugar = ficha.getBoundingClientRect();
  const limites = mosaico.getBoundingClientRect();
  const ancho = Math.min(Math.max(lugar.width * PROPORCION_DE_ANCHO, ANCHO_MINIMO * rem), limites.width);
  const alto = Math.max(lugar.height + ALTO_ADICIONAL * rem, ALTO_MINIMO * rem);
  const margen = MARGEN_CON_LA_VENTANA * rem;

  const izquierda = limitar(lugar.left - (ancho - lugar.width) / 2, limites.left, limites.right - ancho);
  const dentroDeLaVentana = limitar(lugar.top - (alto - lugar.height) / 2, margen, Math.max(margen, window.innerHeight - margen - alto));
  const arriba = limitar(dentroDeLaVentana, Math.max(limites.top, lugar.bottom - alto), lugar.top);

  const medidas = {
    '--ancho-abierta': ancho,
    '--alto-abierta': alto,
    '--izquierda': izquierda - lugar.left,
    '--derecha': lugar.right - izquierda - ancho,
    '--arriba': arriba - lugar.top,
    '--abajo': lugar.bottom - arriba - alto,
  };
  for (const [nombre, valor] of Object.entries(medidas)) ficha.style.setProperty(nombre, `${valor.toFixed(1)}px`);
}

/**
 * Agranda la ficha donde se queda el cursor, el foco del teclado o un toque. En pantallas anchas crece por encima
 * de las demás; en el teléfono se despliega en su lugar. Las transiciones están en la hoja de estilos.
 */
export function prepararMosaico(mosaico: HTMLElement): void {
  const fichas = [...mosaico.querySelectorAll<HTMLElement>('[data-ficha]')];
  const creceEncima = window.matchMedia('(min-width: 40.01rem)');
  let activa: HTMLElement | null = null;
  let pendiente: HTMLElement | null = null;
  let puntoDeEspera = { horizontal: 0, vertical: 0 };
  let espera = 0;
  let cierre = 0;

  const cancelarEspera = (): void => {
    clearTimeout(espera);
    pendiente = null;
  };

  const activar = (ficha: HTMLElement | null): void => {
    clearTimeout(cierre);
    // Al cerrar una ficha se respeta la espera de la siguiente, si el cursor ya pasó a otra.
    if (ficha) cancelarEspera();
    if (ficha === activa) return;
    if (activa) {
      activa.removeAttribute('data-activa');
      activa.querySelector('[data-ampliar]')!.setAttribute('aria-expanded', 'false');
    }
    activa = ficha;
    if (!ficha) return;
    if (creceEncima.matches) ubicarAbierta(mosaico, ficha);
    ficha.setAttribute('data-activa', '');
    ficha.querySelector('[data-ampliar]')!.setAttribute('aria-expanded', 'true');
  };

  const esElCursor = (evento: PointerEvent): boolean => creceEncima.matches && evento.pointerType === 'mouse';

  for (const ficha of fichas) {
    const esperarSobreEsta = (evento: PointerEvent): void => {
      if (!esElCursor(evento)) return;
      const recorrido = Math.hypot(evento.clientX - puntoDeEspera.horizontal, evento.clientY - puntoDeEspera.vertical);
      if (ficha === pendiente && recorrido <= TEMBLOR_PERMITIDO) return;
      cancelarEspera();
      if (ficha === activa) {
        clearTimeout(cierre);
        return;
      }
      pendiente = ficha;
      puntoDeEspera = { horizontal: evento.clientX, vertical: evento.clientY };
      espera = window.setTimeout(() => activar(ficha), PAUSA_AL_ENTRAR);
    };
    ficha.addEventListener('pointerenter', esperarSobreEsta);
    ficha.addEventListener('pointermove', esperarSobreEsta);
    ficha.addEventListener('pointerleave', (evento) => {
      if (!esElCursor(evento)) return;
      cancelarEspera();
      if (ficha === activa) cierre = window.setTimeout(() => activar(null), PAUSA_AL_SALIR);
    });
    ficha.addEventListener('focusin', (evento) => {
      if (creceEncima.matches && (evento.target as Element).matches(':focus-visible')) activar(ficha);
    });
    ficha.querySelector('[data-ampliar]')!.addEventListener('click', () => activar(ficha === activa ? null : ficha));
  }

  // Al recorrer la página con la rueda las fichas pasan bajo el cursor sin abrirse; se retoma cuando el cursor se mueve.
  window.addEventListener('scroll', () => { if (pendiente) cancelarEspera(); }, { passive: true });
  mosaico.addEventListener('focusout', (evento) => {
    const destino = evento.relatedTarget as Element | null;
    // Al abrir un proyecto el foco pasa al modal: la ficha queda abierta para volver a ella al cerrarlo.
    if (creceEncima.matches && destino && !mosaico.contains(destino) && !destino.closest('dialog')) activar(null);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && creceEncima.matches && !document.querySelector('dialog[open]')) activar(null);
  });

  // En una tableta no hay cursor: el primer toque agranda la ficha, el segundo abre el proyecto y un toque fuera la cierra.
  let tipoDePuntero = 'mouse';
  document.addEventListener('pointerdown', (evento) => {
    tipoDePuntero = evento.pointerType;
    const destino = evento.target as Element;
    if (creceEncima.matches && tipoDePuntero !== 'mouse' && activa && !activa.contains(destino) && !destino.closest('dialog')) activar(null);
  }, { capture: true });
  mosaico.addEventListener('click', (evento) => {
    cancelarEspera();
    const ficha = (evento.target as Element).closest<HTMLElement>('[data-ficha]');
    if (!ficha || ficha === activa || !creceEncima.matches || tipoDePuntero === 'mouse' || evento.detail === 0) return;
    evento.preventDefault();
    evento.stopPropagation();
    activar(ficha);
  }, { capture: true });

  creceEncima.addEventListener('change', () => activar(null));
  window.addEventListener('resize', () => { if (creceEncima.matches) activar(null); });

  prepararFiltro(fichas);
  mosaico.querySelectorAll<HTMLElement>('[data-escena-hielo]').forEach((escena) => prepararHielo(escena, escena.closest<HTMLElement>('[data-ficha]')!));
}

function prepararFiltro(fichas: HTMLElement[]): void {
  const filtro = document.querySelector<HTMLElement>('[data-filtro]');
  if (!filtro) return;
  const resultado = filtro.querySelector<HTMLElement>('[data-resultado]')!;
  const botones = [...filtro.querySelectorAll<HTMLButtonElement>('button')];
  filtro.hidden = false;
  for (const boton of botones) {
    boton.addEventListener('click', () => {
      const lenguaje = boton.dataset.lenguaje!;
      for (const otro of botones) otro.setAttribute('aria-pressed', String(otro === boton));
      let cantidad = 0;
      for (const ficha of fichas) {
        const corresponde = lenguaje === '' || ficha.dataset.lenguajes!.split('|').includes(lenguaje);
        ficha.toggleAttribute('data-fuera', !corresponde);
        if (corresponde) cantidad += 1;
      }
      resultado.textContent = lenguaje === '' ? '' : `${cantidad} ${cantidad === 1 ? resultado.dataset.uno : resultado.dataset.varios} ${lenguaje}`;
    });
  }
}
