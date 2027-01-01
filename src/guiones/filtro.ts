const SALIDA = 240;
const REACOMODO = 1000;

const GRUPOS = ['area', 'tipo', 'lenguaje'] as const;
type Grupo = (typeof GRUPOS)[number];
type Eleccion = Record<Grupo, string>;
const SIN_ELEGIR: Eleccion = { area: '', tipo: '', lenguaje: '' };

/** Una ficha o una mención dice en sus atributos a qué áreas, tipos y lenguajes pertenece. */
const corresponde = (pieza: HTMLElement, eleccion: Eleccion): boolean =>
  GRUPOS.every((grupo) => eleccion[grupo] === '' || pieza.dataset[grupo]!.split('|').includes(eleccion[grupo]));

/**
 * Filtra por área, tipo y lenguaje a la vez. Las fichas que no corresponden se retiran y las demás viajan
 * desde donde estaban hasta su nuevo lugar, para que se entienda qué pasó. Las menciones siguen el mismo filtro.
 */
export function prepararFiltro(mosaico: HTMLElement, fichas: HTMLElement[], cerrarFicha: () => void): void {
  const filtro = document.querySelector<HTMLElement>('[data-filtro]');
  if (!filtro) return;
  const cajaDeMenciones = document.querySelector<HTMLElement>('[data-menciones]')!;
  const menciones = [...cajaDeMenciones.querySelectorAll<HTMLElement>('[data-mencion]')];
  const piezas = [...fichas, ...menciones];
  const luz = filtro.querySelector<HTMLElement>('[data-luz]')!;
  const resultado = filtro.querySelector<HTMLElement>('[data-resultado]')!;
  const palabras = JSON.parse(resultado.dataset.palabras!) as { proyectos: [string, string]; menciones: [string, string]; y: string };
  const verTodos = filtro.querySelector<HTMLButtonElement>('[data-ver-todos]')!;
  const botones = Object.fromEntries(GRUPOS.map((grupo) => [grupo, [...filtro.querySelectorAll<HTMLButtonElement>(`[data-grupo="${grupo}"] [data-valor]`)]])) as Record<Grupo, HTMLButtonElement[]>;
  const conMovimiento = document.documentElement.classList.contains('con-movimiento');
  const resorte = getComputedStyle(document.documentElement).getPropertyValue('--resorte').trim();
  let eleccion = SIN_ELEGIR;
  let ultimoCambio = 0;

  const moverLaLuz = (): void => {
    const elegido = botones.area.find((boton) => boton.dataset.valor === eleccion.area)!;
    luz.style.setProperty('--luz-inicio', `${elegido.offsetLeft}px`);
    luz.style.setProperty('--luz-ancho', `${elegido.offsetWidth}px`);
    luz.style.top = `${elegido.offsetTop}px`;
    luz.style.height = `${elegido.offsetHeight}px`;
  };

  const contar = (cantidad: number, [una, varias]: [string, string]): string => `${cantidad} ${cantidad === 1 ? una : varias}`;

  const actualizarBotones = (): void => {
    for (const grupo of GRUPOS) {
      for (const boton of botones[grupo]) {
        const valor = boton.dataset.valor!;
        boton.setAttribute('aria-pressed', String(valor === eleccion[grupo]));
        if (valor === '') continue;
        const cuantas = piezas.filter((pieza) => corresponde(pieza, { ...eleccion, [grupo]: valor })).length;
        boton.querySelector('[data-cuantas]')!.textContent = String(cuantas);
        boton.toggleAttribute('data-sin-calce', cuantas === 0);
      }
    }
    const deProyectos = fichas.filter((ficha) => corresponde(ficha, eleccion)).length;
    const deMenciones = menciones.filter((mencion) => corresponde(mencion, eleccion)).length;
    const [principal, secundario] = [resultado.querySelector('strong')!, resultado.querySelector('span')!];
    principal.textContent = deProyectos > 0 ? contar(deProyectos, palabras.proyectos) : contar(deMenciones, palabras.menciones);
    secundario.textContent = deProyectos > 0 && deMenciones > 0 ? `${palabras.y} ${contar(deMenciones, palabras.menciones)}` : '';
    verTodos.hidden = GRUPOS.every((grupo) => eleccion[grupo] === '');
    moverLaLuz();
  };

  const mostrarMenciones = (): void => {
    const recienLlegadas = menciones.filter((mencion) => mencion.hidden && corresponde(mencion, eleccion));
    for (const mencion of menciones) mencion.hidden = !corresponde(mencion, eleccion);
    const visibles = menciones.filter((mencion) => !mencion.hidden);
    cajaDeMenciones.hidden = visibles.length === 0;
    if (conMovimiento) for (const mencion of recienLlegadas) mencion.animate([{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { duration: 700, easing: resorte });
    // Si la mención que se estaba leyendo ya no corresponde, se cuenta la primera que queda.
    const elegida = visibles.find((mencion) => mencion.querySelector('[aria-pressed="true"]')) ?? visibles.at(0);
    if (elegida) cajaDeMenciones.dispatchEvent(new CustomEvent('explicar', { detail: elegida.querySelector<HTMLElement>('[data-opcion]')!.dataset.opcion }));
  };

  const reordenar = async (): Promise<void> => {
    ultimoCambio += 1;
    const esteCambio = ultimoCambio;
    cerrarFicha();
    for (const ficha of fichas) ficha.getAnimations().forEach((animacion) => { if (!(animacion instanceof CSSTransition)) animacion.cancel(); });
    const quedan = fichas.filter((ficha) => corresponde(ficha, eleccion));
    const seVan = fichas.filter((ficha) => !ficha.hidden && !quedan.includes(ficha));
    if (conMovimiento && seVan.length > 0) {
      const salidas = seVan.map((ficha) => ficha.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.84 }], { duration: SALIDA, easing: 'ease-in', fill: 'forwards' }));
      await Promise.allSettled(salidas.map((salida) => salida.finished));
      if (esteCambio !== ultimoCambio) return;
      for (const salida of salidas) salida.cancel();
    }
    const antes = new Map(quedan.filter((ficha) => !ficha.hidden).map((ficha) => [ficha, ficha.getBoundingClientRect()]));
    const altoAnterior = mosaico.offsetHeight;
    for (const ficha of fichas) ficha.hidden = !quedan.includes(ficha);
    // Con todo a la vista, los primeros proyectos ocupan más lugar; filtrado, todos pesan lo mismo.
    mosaico.toggleAttribute('data-completo', quedan.length === fichas.length);
    mostrarMenciones();
    if (!conMovimiento) return;
    const altoNuevo = mosaico.offsetHeight;
    if (altoNuevo !== altoAnterior) mosaico.animate([{ height: `${altoAnterior}px` }, { height: `${altoNuevo}px` }], { duration: 650, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' });
    quedan.forEach((ficha, orden) => {
      const lugarAnterior = antes.get(ficha);
      const lugar = ficha.getBoundingClientRect();
      if (!lugarAnterior) {
        ficha.animate([{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { duration: REACOMODO, delay: orden * 45, easing: resorte, fill: 'backwards' });
        return;
      }
      const horizontal = lugarAnterior.left - lugar.left;
      const vertical = lugarAnterior.top - lugar.top;
      const cambiaDeTamano = Math.abs(lugarAnterior.width - lugar.width) > 1;
      if (Math.hypot(horizontal, vertical) < 1 && !cambiaDeTamano) return;
      const desde: Keyframe = { translate: `${horizontal}px ${vertical}px` };
      const hasta: Keyframe = { translate: '0 0' };
      if (cambiaDeTamano) {
        Object.assign(desde, { width: `${lugarAnterior.width}px`, height: `${lugarAnterior.height}px` });
        Object.assign(hasta, { width: `${lugar.width}px`, height: `${lugar.height}px` });
      }
      ficha.animate([desde, hasta], { duration: REACOMODO, easing: resorte });
    });
  };

  /** Lo recién elegido manda: si no calza con lo demás, se suelta lo necesario para que siempre haya algo que ver. */
  const elegir = (grupo: Grupo, valor: string): void => {
    if (valor === eleccion[grupo]) return;
    const nueva = { ...eleccion, [grupo]: valor };
    for (const otro of [...GRUPOS].reverse()) if (otro !== grupo && !piezas.some((pieza) => corresponde(pieza, nueva))) nueva[otro] = '';
    eleccion = nueva;
    actualizarBotones();
    void reordenar();
  };

  for (const grupo of GRUPOS) {
    for (const boton of botones[grupo]) {
      boton.addEventListener('click', () => {
        // Tocar de nuevo un tipo o un lenguaje lo suelta.
        const yaEstaba = boton.dataset.valor === eleccion[grupo];
        elegir(grupo, yaEstaba && grupo !== 'area' ? '' : boton.dataset.valor!);
        const fila = boton.parentElement!;
        if (fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: boton.offsetLeft - (fila.clientWidth - boton.offsetWidth) / 2, behavior: conMovimiento ? 'smooth' : 'auto' });
      });
    }
  }
  verTodos.addEventListener('click', () => {
    eleccion = SIN_ELEGIR;
    actualizarBotones();
    void reordenar();
    botones.area[0].focus({ preventScroll: true });
  });

  filtro.hidden = false;
  actualizarBotones();
  new ResizeObserver(moverLaLuz).observe(filtro);
  void document.fonts.ready.then(moverLaLuz);
}
