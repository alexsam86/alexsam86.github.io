export {};

/** Carrusel de experiencia: flechas, línea de tiempo, arrastre con el cursor y una luz que muestra qué tarjetas se están viendo. */
document.querySelectorAll<HTMLElement>('[data-carrusel]').forEach((carrusel) => {
  const pista = carrusel.querySelector<HTMLElement>('[data-pista]')!;
  const recorrido = carrusel.querySelector<HTMLElement>('[data-recorrido]')!;
  const luz = recorrido.querySelector<HTMLElement>('[data-luz]')!;
  const etapas = [...pista.querySelectorAll<HTMLElement>('[data-etapa]')];
  const fechas = [...recorrido.querySelectorAll<HTMLButtonElement>('[data-ir-a]')];
  const anterior = recorrido.querySelector<HTMLButtonElement>('[data-anterior]')!;
  const siguiente = recorrido.querySelector<HTMLButtonElement>('[data-siguiente]')!;
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** Qué parte de la tarjeta tiene que verse para que la luz la incluya. */
  const PARTE_VISIBLE = 0.6;
  const unaPorVez = window.matchMedia('(max-width: 62rem)');
  let pedido = 0;

  const relleno = (): number => parseFloat(getComputedStyle(pista).paddingLeft);
  const posicionDe = (etapa: HTMLElement): number => etapa.offsetLeft - relleno();
  const maximo = (): number => pista.scrollWidth - pista.clientWidth;
  /** La tarjeta que está pegada al borde izquierdo, o la más cercana. */
  const masCercana = (posicion: number): number => {
    const distancias = etapas.map((etapa) => Math.abs(posicionDe(etapa) - posicion));
    return distancias.indexOf(Math.min(...distancias));
  };

  const actualizar = (): void => {
    pedido = 0;
    const inicio = pista.scrollLeft;
    const final = inicio + pista.clientWidth;
    const margen = relleno();
    const aLaVista: number[] = [];
    etapas.forEach((etapa, orden) => {
      const izquierda = etapa.offsetLeft;
      const derecha = izquierda + etapa.offsetWidth;
      const visible = Math.max(0, Math.min(derecha, final - margen) - Math.max(izquierda, inicio + margen)) / etapa.offsetWidth;
      if (visible >= PARTE_VISIBLE) aLaVista.push(orden);
      etapa.style.setProperty('--fuera', sinMovimiento.matches ? '0' : Math.min(1, Math.max(0, 1 - visible)).toFixed(3));
      etapa.style.setProperty('--lado', izquierda < inicio + margen ? '-1' : '1');
    });
    fechas.forEach((fecha, orden) => fecha.toggleAttribute('data-a-la-vista', aLaVista.includes(orden)));
    const primera = fechas[aLaVista[0] ?? 0].parentElement!;
    const ultima = fechas[aLaVista.at(-1) ?? 0].parentElement!;
    luz.style.setProperty('--luz-inicio', `${primera.offsetLeft}px`);
    luz.style.setProperty('--luz-ancho', `${ultima.offsetLeft + ultima.offsetWidth - primera.offsetLeft}px`);
    // En pantallas angostas se ve una tarjeta por vez: el carrusel toma el alto de esa y no el de la más larga.
    const estilo = getComputedStyle(pista);
    pista.style.height = unaPorVez.matches ? `${etapas[aLaVista[0] ?? masCercana(inicio)].offsetHeight + parseFloat(estilo.paddingTop) + parseFloat(estilo.paddingBottom)}px` : '';
    anterior.disabled = inicio <= 2;
    siguiente.disabled = inicio >= maximo() - 2;
  };

  const deslizarHasta = (posicion: number): void => pista.scrollTo({ left: Math.max(0, Math.min(maximo(), posicion)), behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
  const irA = (orden: number): void => deslizarHasta(posicionDe(etapas[Math.max(0, Math.min(etapas.length - 1, orden))]));
  const destacar = (etapa: HTMLElement): void => {
    etapa.removeAttribute('data-destacada');
    void etapa.offsetWidth;
    etapa.setAttribute('data-destacada', '');
    setTimeout(() => etapa.removeAttribute('data-destacada'), 1600);
  };

  anterior.addEventListener('click', () => irA(masCercana(pista.scrollLeft) - 1));
  siguiente.addEventListener('click', () => irA(masCercana(pista.scrollLeft) + 1));
  fechas.forEach((fecha, orden) => fecha.addEventListener('click', () => {
    irA(orden);
    destacar(etapas[orden]);
  }));
  pista.addEventListener('scroll', () => { pedido ||= requestAnimationFrame(actualizar); }, { passive: true });
  pista.addEventListener('keydown', (evento) => {
    // Dentro de una tarjeta las flechas son de la tarjeta.
    if (evento.target !== pista || (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight')) return;
    evento.preventDefault();
    irA(masCercana(pista.scrollLeft) + (evento.key === 'ArrowRight' ? 1 : -1));
  });

  // Desde Habilidades se puede venir directo a un trabajo o a un ramo de la carrera.
  document.addEventListener('click', (evento) => {
    const enlace = (evento.target as Element).closest<HTMLAnchorElement>('a[data-ver-etapa]');
    const etapa = enlace && etapas.find((candidata) => candidata.id === enlace.dataset.verEtapa);
    if (!etapa) return;
    evento.preventDefault();
    carrusel.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
    irA(etapas.indexOf(etapa));
    if (enlace.dataset.verOpcion) etapa.querySelector('[data-explicador]')?.dispatchEvent(new CustomEvent('explicar', { detail: enlace.dataset.verOpcion }));
    setTimeout(() => destacar(etapa), sinMovimiento.matches ? 0 : 650);
  });

  prepararArrastre(pista, (velocidad) => {
    const destino = pista.scrollLeft - velocidad * 260;
    irA(masCercana(destino));
  });
  const vigia = new ResizeObserver(actualizar);
  vigia.observe(pista);
  for (const etapa of etapas) vigia.observe(etapa);
  recorrido.hidden = false;
  actualizar();
});

/** Arrastrar con el cursor. En pantallas táctiles el navegador ya lo hace solo. */
function prepararArrastre(pista: HTMLElement, soltar: (velocidad: number) => void): void {
  let inicio: { cursor: number; desplazamiento: number } | null = null;
  let ultimo = { cursor: 0, instante: 0, velocidad: 0 };

  pista.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType !== 'mouse' || evento.button !== 0) return;
    inicio = { cursor: evento.clientX, desplazamiento: pista.scrollLeft };
    ultimo = { cursor: evento.clientX, instante: evento.timeStamp, velocidad: 0 };
  });
  window.addEventListener('pointermove', (evento) => {
    if (!inicio) return;
    const recorrido = evento.clientX - inicio.cursor;
    if (!pista.hasAttribute('data-arrastrando')) {
      if (Math.abs(recorrido) < 6) return;
      pista.setAttribute('data-arrastrando', '');
    }
    pista.scrollLeft = inicio.desplazamiento - recorrido;
    const tiempo = Math.max(1, evento.timeStamp - ultimo.instante);
    ultimo = { cursor: evento.clientX, instante: evento.timeStamp, velocidad: (evento.clientX - ultimo.cursor) / tiempo };
  });
  const terminar = (): void => {
    if (!inicio) return;
    inicio = null;
    if (!pista.hasAttribute('data-arrastrando')) return;
    // Al soltar después de arrastrar, el navegador manda un clic a lo que quedó bajo el cursor: no cuenta.
    const ignorarElClic = (evento: MouseEvent): void => { evento.preventDefault(); evento.stopPropagation(); };
    window.addEventListener('click', ignorarElClic, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', ignorarElClic, { capture: true }), 0);
    soltar(ultimo.velocidad);
    // El encaje vuelve cuando la tarjeta ya llegó; si volviera antes, daría un salto.
    const reponer = (): void => pista.removeAttribute('data-arrastrando');
    if ('onscrollend' in window) pista.addEventListener('scrollend', reponer, { once: true });
    setTimeout(reponer, 700);
  };
  window.addEventListener('pointerup', terminar);
  window.addEventListener('pointercancel', terminar);
}
