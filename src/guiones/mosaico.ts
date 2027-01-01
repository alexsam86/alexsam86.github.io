import { prepararFiltro } from './filtro';
import { prepararHielo } from './hielo';

/** Cuánto hay que dejar quieto el cursor sobre una ficha para que crezca. Al pasar de largo no se abre ninguna. */
const PAUSA_AL_ENTRAR = 210;
/** Cuánto puede moverse el cursor, en píxeles, y seguir contando como quieto. */
const TEMBLOR_PERMITIDO = 24;
const PAUSA_AL_SALIR = 160;
/** Tamaño de la ficha abierta, en rem salvo la proporción. */
const PROPORCION_DE_ANCHO = 1.24;
const ANCHO_ADICIONAL_MAXIMO = 7;
const ANCHO_MINIMO = 34.5;
const ALTO_ADICIONAL = 3.9;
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
  const crecida = Math.min(lugar.width * PROPORCION_DE_ANCHO, lugar.width + ANCHO_ADICIONAL_MAXIMO * rem);
  const ancho = Math.min(Math.max(crecida, ANCHO_MINIMO * rem), limites.width);
  const alto = Math.max(lugar.height + ALTO_ADICIONAL * rem, ALTO_MINIMO * rem);
  const margen = MARGEN_CON_LA_VENTANA * rem;
  // La barra queda fija arriba: la ficha se abre por debajo de ella.
  const techo = Math.max(margen, (document.querySelector('[data-barra]')?.getBoundingClientRect().bottom ?? 0) + margen);

  const izquierda = limitar(lugar.left - (ancho - lugar.width) / 2, limites.left, limites.right - ancho);
  const dentroDeLaVentana = limitar(lugar.top - (alto - lugar.height) / 2, techo, Math.max(techo, window.innerHeight - margen - alto));
  // Tampoco se pasa de la última fila, salvo que la barra la obligue a bajar.
  const sinPasarseAbajo = Math.max(techo, Math.min(dentroDeLaVentana, limites.bottom + margen - alto));
  const arriba = limitar(sinPasarseAbajo, Math.max(limites.top, lugar.bottom - alto), lugar.top);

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
  const creceEncima = window.matchMedia('(min-width: 46.01rem)');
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
    // El brillo de la ficha sigue al cursor.
    const marco = ficha.querySelector<HTMLElement>('.marco')!;
    marco.addEventListener('pointermove', (evento) => {
      if (!esElCursor(evento)) return;
      const lugar = marco.getBoundingClientRect();
      marco.style.setProperty('--cursor-horizontal', `${(evento.clientX - lugar.left).toFixed(0)}px`);
      marco.style.setProperty('--cursor-vertical', `${(evento.clientY - lugar.top).toFixed(0)}px`);
    });
    prepararHerramientas(ficha);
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

  prepararFiltro(mosaico, fichas, () => activar(null));
  mosaico.querySelectorAll<HTMLElement>('[data-escena-hielo]').forEach((escena) => prepararHielo(escena, escena.closest<HTMLElement>('[data-ficha]')!));
}

/** Al pasar por una herramienta, el relato de la ficha cambia por una frase que dice para qué se usó. */
function prepararHerramientas(ficha: HTMLElement): void {
  const detalle = ficha.querySelector<HTMLElement>('.mas')!;
  const explicacion = ficha.querySelector<HTMLElement>('[data-explicacion]')!;
  const botones = [...ficha.querySelectorAll<HTMLButtonElement>('[data-para]')];
  const explicar = (elegido: HTMLButtonElement | null): void => {
    for (const boton of botones) boton.toggleAttribute('data-elegida', boton === elegido);
    detalle.toggleAttribute('data-explicando', elegido !== null);
    if (elegido) explicacion.textContent = elegido.dataset.para!;
  };
  for (const boton of botones) {
    boton.addEventListener('pointerenter', (evento) => { if (evento.pointerType === 'mouse') explicar(boton); });
    boton.addEventListener('focus', () => { if (boton.matches(':focus-visible')) explicar(boton); });
    boton.addEventListener('click', () => explicar(boton));
    boton.addEventListener('blur', () => explicar(null));
  }
  ficha.querySelector('[data-herramientas]')!.addEventListener('pointerleave', () => explicar(null));
}
