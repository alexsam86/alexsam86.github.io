export {};

/** Cuánto se queda el cursor sobre algo para que se explique. Al pasar de largo no cambia nada. */
const PAUSA = 130;

/**
 * Una tarjeta con cosas para tocar y un visor que explica la elegida: su texto, su dibujo y, en el mapa de la
 * carrera, la luz que viaja hasta la parada. Los textos ya están en la página; aquí solo se muestra uno.
 */
document.querySelectorAll<HTMLElement>('[data-explicador]').forEach((tarjeta) => {
  const visor = tarjeta.querySelector<HTMLElement>('[data-visor]')!;
  const anuncio = tarjeta.querySelector<HTMLElement>('[data-anuncio]')!;
  const mapa = tarjeta.querySelector<HTMLElement>('[data-mapa]');
  const tren = tarjeta.querySelector<HTMLElement>('[data-tren]');
  const opciones = [...tarjeta.querySelectorAll<HTMLButtonElement>('[data-opcion]')];
  const detalles = [...tarjeta.querySelectorAll<HTMLElement>('[data-detalle]')];
  const cuadros = [...tarjeta.querySelectorAll<HTMLElement>('[data-escena]')];
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  let elegida = opciones.find((opcion) => opcion.getAttribute('aria-pressed') === 'true') ?? null;
  let pendiente: HTMLButtonElement | null = null;
  let espera = 0;

  const cancelarEspera = (): void => {
    clearTimeout(espera);
    pendiente = null;
  };

  const moverElTren = (): void => {
    if (!mapa || !tren || !elegida) return;
    const punto = elegida.querySelector<HTMLElement>('[data-punto]')!.getBoundingClientRect();
    const marco = mapa.getBoundingClientRect();
    // Mientras la tarjeta está inclinada o achicada por el carrusel, las medidas vienen con esa escala.
    const escala = marco.width / mapa.offsetWidth || 1;
    tren.style.translate = `${(punto.left + punto.width / 2 - marco.left) / escala}px ${(punto.top + punto.height / 2 - marco.top) / escala}px`;
  };

  /** En el teléfono el visor se abre justo debajo de lo que se tocó. La hoja de estilos dice cuándo. */
  const elVisorAcompana = (): boolean => getComputedStyle(tarjeta).getPropertyValue('--visor-acompana').trim() === 'si';
  const acercarElVisor = (opcion: HTMLButtonElement, fijo: HTMLElement): void => {
    if (!elVisorAcompana()) return;
    const alturaAnterior = fijo.getBoundingClientRect().top;
    const lugar = opcion.closest<HTMLElement>('[data-lugar]')!;
    const anterior = visor.previousElementSibling;
    if (lugar.dataset.lugar === 'dentro') lugar.append(visor);
    else lugar.after(visor);
    // Lo que se tocó no se mueve de donde estaba, aunque el visor haya salido de más arriba.
    window.scrollBy({ top: fijo.getBoundingClientRect().top - alturaAnterior, behavior: 'instant' });
    if (visor.previousElementSibling !== anterior && !sinMovimiento.matches) visor.animate([{ opacity: 0, translate: '0 -0.8rem' }, { opacity: 1, translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' });
  };

  /** Si la explicación quedó fuera de la pantalla, la página se corre lo justo para que se lea. */
  const mostrarElVisor = (opcion: HTMLElement): void => {
    const lugar = visor.getBoundingClientRect();
    // En pantallas anchas la barra queda fija arriba; en el teléfono, las secciones van fijas abajo.
    const barra = document.querySelector<HTMLElement>('[data-barra]')!;
    const secciones = barra.querySelector<HTMLElement>('nav')!;
    const vanAbajo = getComputedStyle(secciones).position === 'fixed';
    const techo = (vanAbajo ? 0 : barra.getBoundingClientRect().bottom) + 12;
    const piso = (vanAbajo ? secciones.getBoundingClientRect().top : window.innerHeight) - 12;
    let falta = 0;
    if (lugar.top < techo) falta = lugar.top - techo;
    else if (lugar.bottom > piso) falta = Math.min(lugar.bottom - piso, Math.min(lugar.top, opcion.getBoundingClientRect().top) - techo);
    if (Math.abs(falta) > 1) window.scrollBy({ top: falta, behavior: sinMovimiento.matches ? 'instant' : 'smooth' });
  };

  const elegir = (opcion: HTMLButtonElement): void => {
    cancelarEspera();
    if (opcion === elegida) return;
    elegida = opcion;
    for (const otra of opciones) {
      otra.setAttribute('aria-pressed', String(otra === opcion));
      // En el mapa se avanza con las flechas del teclado: con Tab se entra solo a la parada elegida.
      if (mapa) otra.tabIndex = otra === opcion ? 0 : -1;
    }
    for (const detalle of detalles) detalle.toggleAttribute('data-activo', detalle.dataset.detalle === opcion.dataset.opcion);
    anuncio.textContent = detalles.find((detalle) => detalle.hasAttribute('data-activo'))?.textContent ?? '';
    for (const cuadro of cuadros) {
      cuadro.toggleAttribute('data-activa', cuadro.dataset.escena === opcion.dataset.dibuja);
      if (cuadro.dataset.escena !== opcion.dataset.dibuja) continue;
      if (opcion.dataset.numeroDePaso) cuadro.dataset.paso = opcion.dataset.numeroDePaso;
      else delete cuadro.dataset.paso;
      cuadro.style.setProperty('--paso', opcion.dataset.numeroDePaso ?? '1');
    }
    tarjeta.setAttribute('data-explicando', '');
    moverElTren();
  };

  for (const opcion of opciones) {
    // Se escucha el movimiento y no la entrada: si la página se desplaza bajo un cursor quieto, no cuenta.
    opcion.addEventListener('pointermove', (evento) => {
      if (evento.pointerType !== 'mouse' || evento.buttons !== 0 || opcion === elegida || opcion === pendiente) return;
      cancelarEspera();
      pendiente = opcion;
      espera = window.setTimeout(() => elegir(opcion), PAUSA);
    });
    opcion.addEventListener('pointerleave', cancelarEspera);
    // Al apretar puede empezar un arrastre del carrusel: desde ahí decide el clic.
    opcion.addEventListener('pointerdown', cancelarEspera);
    opcion.addEventListener('click', () => {
      elegir(opcion);
      acercarElVisor(opcion, opcion);
      moverElTren();
      mostrarElVisor(opcion);
    });
  }

  const avanzar = (pasos: number): HTMLButtonElement => {
    const siguiente = opciones[(opciones.indexOf(elegida!) + pasos + opciones.length) % opciones.length];
    elegir(siguiente);
    return siguiente;
  };
  if (mapa) {
    for (const opcion of opciones) opcion.tabIndex = opcion === elegida ? 0 : -1;
    const pasos: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    mapa.addEventListener('keydown', (evento) => {
      if (!(evento.key in pasos)) return;
      evento.preventDefault();
      evento.stopPropagation();
      avanzar(pasos[evento.key]).focus({ preventScroll: true });
    });
    for (const [nombre, paso] of [['anterior', -1], ['siguiente', 1]] as const) {
      const boton = tarjeta.querySelector<HTMLButtonElement>(`[data-ramo-${nombre}]`)!;
      boton.addEventListener('click', () => {
        acercarElVisor(avanzar(paso), boton);
        moverElTren();
      });
    }
    new ResizeObserver(moverElTren).observe(mapa);
  }

  // Al pasar a una pantalla más ancha, el visor vuelve a su sitio.
  const cabeza = tarjeta.querySelector('header')!;
  new ResizeObserver(() => { if (visor.previousElementSibling !== cabeza && !elVisorAcompana()) cabeza.after(visor); }).observe(tarjeta);

  // Desde Habilidades se puede pedir que explique algo en particular.
  tarjeta.addEventListener('explicar', (evento) => {
    const pedida = opciones.find((opcion) => opcion.dataset.opcion === (evento as CustomEvent<string>).detail);
    if (!pedida) return;
    elegir(pedida);
    acercarElVisor(pedida, pedida);
    moverElTren();
  });
});
