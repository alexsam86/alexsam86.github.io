import { prepararHielo } from './hielo';

const PAUSA_AL_ENTRAR = 60;
const PAUSA_AL_SALIR = 220;

/**
 * Agranda la ficha que tiene el cursor, el foco del teclado o un toque. Solo decide cuál es:
 * los tamaños y las transiciones están en la hoja de estilos.
 */
export function prepararMosaico(mosaico: HTMLElement): void {
  const fichas = [...mosaico.querySelectorAll<HTMLElement>('[data-ficha]')];
  const enColumnas = window.matchMedia('(min-width: 62.01rem)');
  let activa: HTMLElement | null = null;
  let espera = 0;

  const activar = (ficha: HTMLElement | null): void => {
    clearTimeout(espera);
    if (ficha === activa) return;
    if (activa) {
      activa.removeAttribute('data-activa');
      activa.querySelector('[data-ampliar]')!.setAttribute('aria-expanded', 'false');
    }
    activa = ficha;
    if (!ficha) {
      delete mosaico.dataset.columna;
      delete mosaico.dataset.fila;
      return;
    }
    const posicion = fichas.indexOf(ficha);
    mosaico.dataset.columna = String((posicion % 3) + 1);
    mosaico.dataset.fila = String(Math.floor(posicion / 3) + 1);
    ficha.setAttribute('data-activa', '');
    ficha.querySelector('[data-ampliar]')!.setAttribute('aria-expanded', 'true');
  };

  const activarEn = (ficha: HTMLElement | null, pausa: number): void => {
    clearTimeout(espera);
    espera = window.setTimeout(() => activar(ficha), pausa);
  };

  for (const ficha of fichas) {
    ficha.addEventListener('pointerenter', (evento) => {
      if (enColumnas.matches && evento.pointerType === 'mouse') activarEn(ficha, PAUSA_AL_ENTRAR);
    });
    ficha.addEventListener('focusin', (evento) => {
      if (enColumnas.matches && (evento.target as Element).matches(':focus-visible')) activar(ficha);
    });
    ficha.querySelector('[data-ampliar]')!.addEventListener('click', () => activar(ficha === activa ? null : ficha));
  }
  mosaico.addEventListener('pointerleave', (evento) => {
    if (enColumnas.matches && evento.pointerType === 'mouse') activarEn(null, PAUSA_AL_SALIR);
  });
  mosaico.addEventListener('focusout', (evento) => {
    const destino = evento.relatedTarget as Element | null;
    // Al abrir un proyecto el foco pasa al modal: la ficha queda abierta para volver a ella al cerrarlo.
    if (enColumnas.matches && destino && !mosaico.contains(destino) && !destino.closest('dialog')) activar(null);
  });

  // En una tableta ancha no hay cursor: el primer toque agranda la ficha y el segundo abre el proyecto.
  let tipoDePuntero = 'mouse';
  mosaico.addEventListener('pointerdown', (evento) => { tipoDePuntero = evento.pointerType; }, { capture: true });
  mosaico.addEventListener('click', (evento) => {
    const ficha = (evento.target as Element).closest<HTMLElement>('[data-ficha]');
    if (!ficha || ficha === activa || !enColumnas.matches || tipoDePuntero === 'mouse' || evento.detail === 0) return;
    evento.preventDefault();
    evento.stopPropagation();
    activar(ficha);
  }, { capture: true });
  enColumnas.addEventListener('change', () => activar(null));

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
