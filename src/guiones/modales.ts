export {};

/**
 * Abre cada proyecto en un modal sin salir de la portada. La dirección cambia a la página propia
 * del proyecto, así que se puede compartir, recargar o abrir en otra pestaña.
 */

const modales = new Map<string, HTMLDialogElement>();
document.querySelectorAll<HTMLDialogElement>('dialog[data-modal]').forEach((modal) => modales.set(modal.dataset.modal!, modal));

const conMovimiento = document.documentElement.classList.contains('con-movimiento');
const resorte = getComputedStyle(document.documentElement).getPropertyValue('--resorte').trim();
const tituloOriginal = document.title;
let enlaceQueAbrio: HTMLElement | null = null;
let cambioLaDireccion = false;

const modalAbierto = (): HTMLDialogElement | undefined => [...modales.values()].find((modal) => modal.open && !modal.hasAttribute('data-cerrando'));
const fichaDe = (modal: HTMLDialogElement): HTMLElement | null => document.querySelector<HTMLElement>(`[data-ficha="${modal.dataset.modal}"]:not([hidden]) .marco`);

/** El recorte que deja a la vista solo el pedazo del modal que está sobre la ficha: desde ahí crece y hacia ahí se achica. */
function recorteSobre(modal: HTMLDialogElement, origen: Element | null): string {
  const marco = modal.getBoundingClientRect();
  const lugar = origen?.getBoundingClientRect();
  const estaALaVista = lugar && lugar.width > 0 && lugar.bottom > 0 && lugar.top < window.innerHeight;
  if (!estaALaVista) return `inset(${(marco.height * 0.3).toFixed()}px ${(marco.width * 0.3).toFixed()}px round 26px)`;
  const bordes = [lugar.top - marco.top, marco.right - lugar.right, marco.bottom - lugar.bottom, lugar.left - marco.left];
  return `inset(${bordes.map((borde) => `${Math.max(0, borde).toFixed()}px`).join(' ')} round 18px)`;
}

function mostrar(modal: HTMLDialogElement, origen: Element | null = null): void {
  modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
  document.documentElement.style.overflow = 'hidden';
  document.title = modal.dataset.titulo!;
  if (!conMovimiento) return;
  modal.animate([{ clipPath: recorteSobre(modal, origen), opacity: 0.3 }, { opacity: 1, offset: 0.25 }, { clipPath: 'inset(0px 0px 0px 0px round 26px)', opacity: 1 }], { duration: 820, easing: 'cubic-bezier(0.3, 0.05, 0.1, 1)' });
  // La misma vibración suave de las fichas, casi al llegar a su tamaño.
  modal.animate([{ scale: 0.965 }, { scale: 1 }], { duration: 1500, easing: resorte });
}

async function ocultar(modal: HTMLDialogElement): Promise<void> {
  document.documentElement.style.overflow = '';
  document.title = tituloOriginal;
  const enlace = enlaceQueAbrio;
  enlaceQueAbrio = null;
  if (conMovimiento) {
    modal.setAttribute('data-cerrando', '');
    const destino = recorteSobre(modal, fichaDe(modal));
    await modal.animate([{ clipPath: 'inset(0px 0px 0px 0px round 26px)', opacity: 1 }, { opacity: 1, offset: 0.55 }, { clipPath: destino, opacity: 0 }], { duration: 440, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }).finished;
    modal.close();
    modal.removeAttribute('data-cerrando');
    modal.getAnimations().forEach((animacion) => animacion.cancel());
  } else modal.close();
  if (modalAbierto()) return;
  enlace?.focus({ preventScroll: true });
  // Si la ficha ya se achicó, su botón está oculto y no recibe el foco: se devuelve al título.
  if (document.activeElement !== enlace) document.querySelector<HTMLElement>(`[data-ficha="${modal.dataset.modal}"] h3 a`)?.focus({ preventScroll: true });
}

/** Cerrar es volver atrás: así el botón del navegador y el del modal hacen lo mismo. */
function cerrar(modal: HTMLDialogElement): void {
  if (cambioLaDireccion) history.back();
  else void ocultar(modal);
}

/** Pasa al proyecto de al lado sin cerrar: el que está se va hacia un costado y el otro entra por el contrario. */
async function pasarAlDeAlLado(modal: HTMLDialogElement, sentido: number): Promise<void> {
  const lista = [...modales.values()];
  const siguiente = lista[(lista.indexOf(modal) + sentido + lista.length) % lista.length];
  if (cambioLaDireccion) history.replaceState({ proyecto: siguiente.dataset.modal }, '', siguiente.dataset.direccion);
  if (conMovimiento) await modal.animate([{ translate: '0 0', opacity: 1 }, { translate: `${sentido * -5}rem 0`, opacity: 0 }], { duration: 230, easing: 'ease-in' }).finished;
  siguiente.setAttribute('data-relevo', '');
  siguiente.showModal();
  modal.close();
  siguiente.scrollTop = 0;
  siguiente.querySelector<HTMLElement>(`[data-otro="${sentido}"]`)!.focus({ preventScroll: true });
  document.title = siguiente.dataset.titulo!;
  enlaceQueAbrio = null;
  if (conMovimiento) await siguiente.animate([{ translate: `${sentido * 7}rem 0`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { translate: '0 0', opacity: 1 }], { duration: 1000, easing: resorte }).finished;
  siguiente.removeAttribute('data-relevo');
}

document.addEventListener('click', (evento) => {
  const enlace = (evento.target as Element).closest<HTMLAnchorElement>('a[data-abrir-proyecto]');
  if (!enlace || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button !== 0) return;
  const modal = modales.get(enlace.dataset.abrirProyecto!);
  if (!modal) return;
  evento.preventDefault();
  if (modalAbierto()) return;
  enlaceQueAbrio = enlace;
  try {
    history.pushState({ proyecto: modal.dataset.modal }, '', modal.dataset.direccion);
    cambioLaDireccion = true;
  } catch {
    // Algunos marcos incrustados no dejan cambiar la dirección: el modal se abre igual.
    cambioLaDireccion = false;
  }
  mostrar(modal, enlace.closest('.marco') ?? enlace);
});

for (const modal of modales.values()) {
  modal.querySelector('[data-cerrar]')!.addEventListener('click', () => cerrar(modal));
  modal.querySelectorAll<HTMLButtonElement>('[data-otro]').forEach((boton) => boton.addEventListener('click', () => void pasarAlDeAlLado(modal, Number(boton.dataset.otro))));
  modal.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrar(modal);
  });
  let empezoAfuera = false;
  modal.addEventListener('pointerdown', (evento) => { empezoAfuera = evento.target === modal; });
  modal.addEventListener('click', (evento) => {
    if (evento.target !== modal || !empezoAfuera) return;
    const marco = modal.getBoundingClientRect();
    const estaAdentro = evento.clientX >= marco.left && evento.clientX <= marco.right && evento.clientY >= marco.top && evento.clientY <= marco.bottom;
    if (!estaAdentro) cerrar(modal);
  });
  const textoDeCopiar = modal.querySelector<HTMLElement>('[data-copiar-direccion] [data-texto]')!;
  const textoOriginal = textoDeCopiar.textContent;
  modal.querySelector('[data-copiar-direccion]')!.addEventListener('click', async () => {
    await navigator.clipboard.writeText(new URL(modal.dataset.direccion!, location.href).href);
    textoDeCopiar.textContent = textoDeCopiar.dataset.textoCopiado!;
    setTimeout(() => { textoDeCopiar.textContent = textoOriginal; }, 2000);
  });
}

window.addEventListener('popstate', (evento) => {
  const abierto = modalAbierto();
  const siguiente = modales.get(evento.state?.proyecto);
  // Al cerrar una versión de prueba abierta desde un proyecto, se vuelve al mismo modal.
  if (abierto && abierto === siguiente) return;
  if (abierto) void ocultar(abierto);
  if (siguiente) {
    cambioLaDireccion = true;
    mostrar(siguiente, fichaDe(siguiente));
  }
});
