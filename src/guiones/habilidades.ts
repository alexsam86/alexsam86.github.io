export {};

/** Al elegir una habilidad, el panel muestra su nivel y los trabajos y proyectos donde se usó. */
document.querySelectorAll<HTMLElement>('[data-habilidades]').forEach((tablero) => {
  const panel = tablero.querySelector<HTMLElement>('[data-panel]')!;
  const nombre = panel.querySelector<HTMLElement>('[data-panel-nombre]')!;
  const grado = panel.querySelector<HTMLElement>('[data-panel-grado]')!;
  const nivel = panel.querySelector<HTMLElement>('[data-panel-nivel]')!;
  const evidencia = panel.querySelector<HTMLElement>('[data-panel-evidencia]')!;
  const barras = [...grado.querySelectorAll('i')];
  const botones = [...tablero.querySelectorAll<HTMLButtonElement>('[data-habilidad]')];
  const enUnaColumna = window.matchMedia('(max-width: 70rem)');
  let elegida = botones[0];

  const contenedorDeGrupos = tablero.querySelector<HTMLElement>('[data-grupos]')!;
  const grupos = [...tablero.querySelectorAll<HTMLElement>('[data-grupo]')];

  /** En pantallas angostas el panel se abre debajo de la fila de la habilidad elegida; en las anchas queda al costado. */
  const ubicarPanel = (): void => {
    if (!enUnaColumna.matches) {
      tablero.append(panel);
      return;
    }
    const columnas = getComputedStyle(contenedorDeGrupos).gridTemplateColumns.split(' ').length;
    const posicion = grupos.indexOf(elegida.closest<HTMLElement>('[data-grupo]')!);
    const finDeLaFila = Math.min(grupos.length - 1, posicion - (posicion % columnas) + columnas - 1);
    grupos[finDeLaFila].after(panel);
  };

  const elegir = (boton: HTMLButtonElement): void => {
    for (const otro of botones) otro.setAttribute('aria-pressed', String(otro === boton));
    elegida = boton;
    const puntos = Number(boton.dataset.puntos);
    nombre.textContent = boton.dataset.habilidad!;
    nivel.textContent = boton.dataset.nivel ?? '';
    grado.hidden = puntos === 0;
    barras.forEach((barra, posicion) => barra.classList.toggle('lleno', posicion < puntos));
    const contenido = boton.parentElement!.querySelector<HTMLElement>('[data-evidencia]')!;
    evidencia.replaceChildren(...[...contenido.children].map((hijo) => hijo.cloneNode(true)));
    ubicarPanel();
    // Se quita y se pone el atributo para que la entrada vuelva a correr.
    panel.removeAttribute('data-cambio');
    void panel.offsetWidth;
    panel.setAttribute('data-cambio', '');
  };

  for (const boton of botones) {
    boton.addEventListener('click', () => {
      elegir(boton);
      if (!enUnaColumna.matches) return;
      const marco = panel.getBoundingClientRect();
      if (marco.bottom > window.innerHeight - 90) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }
  enUnaColumna.addEventListener('change', ubicarPanel);
  tablero.setAttribute('data-lista', '');
  panel.hidden = false;
  elegir(elegida);
});
