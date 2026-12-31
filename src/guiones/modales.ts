export {};

/**
 * Abre cada proyecto en un modal sin salir de la portada. La dirección cambia a la página propia
 * del proyecto, así que se puede compartir, recargar o abrir en otra pestaña.
 */

const modales = new Map<string, HTMLDialogElement>();
document.querySelectorAll<HTMLDialogElement>('dialog[data-modal]').forEach((modal) => modales.set(modal.dataset.modal!, modal));

const tituloOriginal = document.title;
let enlaceQueAbrio: HTMLElement | null = null;
let cambioLaDireccion = false;

const modalAbierto = (): HTMLDialogElement | undefined => [...modales.values()].find((modal) => modal.open);

function mostrar(modal: HTMLDialogElement): void {
  modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
  document.documentElement.style.overflow = 'hidden';
  document.title = modal.dataset.titulo!;
}

function ocultar(modal: HTMLDialogElement): void {
  modal.close();
  document.documentElement.style.overflow = '';
  document.title = tituloOriginal;
  enlaceQueAbrio?.focus({ preventScroll: true });
  // Si la ficha ya se achicó, su botón está oculto y no recibe el foco: se devuelve al título.
  if (enlaceQueAbrio && document.activeElement !== enlaceQueAbrio) document.querySelector<HTMLElement>(`[data-ficha="${modal.dataset.modal}"] h3 a`)?.focus({ preventScroll: true });
  enlaceQueAbrio = null;
}

/** Cerrar es volver atrás: así el botón del navegador y el del modal hacen lo mismo. */
function cerrar(modal: HTMLDialogElement): void {
  if (cambioLaDireccion) history.back();
  else ocultar(modal);
}

document.addEventListener('click', (evento) => {
  const enlace = (evento.target as Element).closest<HTMLAnchorElement>('a[data-abrir-proyecto]');
  if (!enlace || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button !== 0) return;
  const modal = modales.get(enlace.dataset.abrirProyecto!);
  if (!modal) return;
  evento.preventDefault();
  enlaceQueAbrio = enlace;
  try {
    history.pushState({ proyecto: modal.dataset.modal }, '', modal.dataset.direccion);
    cambioLaDireccion = true;
  } catch {
    // Algunos marcos incrustados no dejan cambiar la dirección: el modal se abre igual.
    cambioLaDireccion = false;
  }
  mostrar(modal);
});

for (const modal of modales.values()) {
  modal.querySelector('[data-cerrar]')!.addEventListener('click', () => cerrar(modal));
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
  const botonCopiar = modal.querySelector<HTMLButtonElement>('[data-copiar-direccion]')!;
  const textoOriginal = botonCopiar.textContent;
  botonCopiar.addEventListener('click', async () => {
    await navigator.clipboard.writeText(new URL(modal.dataset.direccion!, location.href).href);
    botonCopiar.textContent = botonCopiar.dataset.textoCopiado!;
    setTimeout(() => { botonCopiar.textContent = textoOriginal; }, 2000);
  });
}

window.addEventListener('popstate', (evento) => {
  const abierto = modalAbierto();
  const siguiente = modales.get(evento.state?.proyecto);
  // Al cerrar una versión de prueba abierta desde un proyecto, se vuelve al mismo modal.
  if (abierto && abierto === siguiente) return;
  if (abierto) ocultar(abierto);
  if (siguiente) {
    cambioLaDireccion = true;
    mostrar(siguiente);
  }
});
