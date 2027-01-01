export {};

/**
 * Abre la versión de prueba de un proyecto en una ventana sobre la misma página. Se carga recién al abrirla
 * y se retira al cerrarla. Con Ctrl o el botón central el enlace se abre en otra pestaña, como siempre.
 */
const ventana = document.querySelector<HTMLDialogElement>('dialog[data-ventana-de-prueba]')!;
const lugar = ventana.querySelector<HTMLElement>('[data-lugar-de-prueba]')!;
const titulo = ventana.querySelector<HTMLElement>('[data-titulo-de-prueba]')!;
const PASOS_MAXIMOS = 60;

let enlaceQueAbrio: HTMLElement | null = null;
let desplazamientoAnterior = '';
let agregoHistorial = false;

const pasoActualEsDePrueba = (): boolean => Boolean(history.state?.prueba);

function mostrar(enlace: HTMLAnchorElement): void {
  const direccion = new URL('index.html', enlace.href);
  const carpetaDeLaPrueba = new URL('.', direccion);
  const marco = document.createElement('iframe');
  titulo.textContent = enlace.dataset.probar!;
  marco.title = enlace.dataset.probar!;
  marco.allow = 'fullscreen; clipboard-write';
  marco.addEventListener('load', () => {
    const documento = marco.contentDocument;
    if (documento) {
      // Dentro de la ventana sobra el enlace de vuelta: cerrar hace lo mismo.
      const estilo = documento.createElement('style');
      estilo.textContent = 'a[href*="../proyectos/"], a.volver { display: none !important; }';
      documento.head.append(estilo);
      documento.addEventListener('click', (evento) => {
        const pulsado = (evento.target as Element).closest?.('a');
        const saleHaciaElPortafolio = pulsado?.origin === location.origin && !pulsado.pathname.startsWith(carpetaDeLaPrueba.pathname);
        if (!saleHaciaElPortafolio) return;
        evento.preventDefault();
        cerrar();
      }, { capture: true });
    }
    marco.setAttribute('data-lista', '');
    marco.contentWindow?.focus();
  });
  marco.src = direccion.href;
  lugar.replaceChildren(marco);
  desplazamientoAnterior = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  ventana.showModal();
}

async function ocultar(): Promise<void> {
  if (!ventana.open || ventana.hasAttribute('data-cerrando')) return;
  if (document.documentElement.classList.contains('con-movimiento')) {
    ventana.setAttribute('data-cerrando', '');
    await ventana.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.95, translate: '0 1.5rem' }], { duration: 260, easing: 'ease-in' }).finished;
    ventana.removeAttribute('data-cerrando');
  }
  lugar.replaceChildren();
  ventana.close();
  document.documentElement.style.overflow = desplazamientoAnterior;
  enlaceQueAbrio?.focus({ preventScroll: true });
  enlaceQueAbrio = null;
}

/** Retrocede hasta la página de antes. La prueba pudo sumar pasos propios al historial, por eso puede tomar más de uno. */
async function volverEnElHistorial(): Promise<void> {
  for (let paso = 0; paso < PASOS_MAXIMOS && pasoActualEsDePrueba(); paso += 1) {
    history.back();
    await new Promise<void>((seguir) => {
      const limite = setTimeout(seguir, 120);
      window.addEventListener('popstate', () => { clearTimeout(limite); seguir(); }, { once: true });
    });
  }
}

function cerrar(): void {
  void ocultar();
  if (agregoHistorial) void volverEnElHistorial();
  agregoHistorial = false;
}

document.addEventListener('click', (evento) => {
  const enlace = (evento.target as Element).closest<HTMLAnchorElement>('a[data-probar]');
  if (!enlace || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button !== 0) return;
  evento.preventDefault();
  enlaceQueAbrio = enlace;
  try {
    // El botón Atrás del navegador o del teléfono cierra la prueba en vez de salir del portafolio.
    history.pushState({ ...history.state, prueba: true }, '');
    agregoHistorial = true;
  } catch {
    agregoHistorial = false;
  }
  mostrar(enlace);
});

ventana.querySelector('[data-cerrar-prueba]')!.addEventListener('click', cerrar);
ventana.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrar();
});
window.addEventListener('popstate', () => {
  if (pasoActualEsDePrueba()) return;
  agregoHistorial = false;
  void ocultar();
});
