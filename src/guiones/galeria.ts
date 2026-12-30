/** Botones y contador para la tira de capturas. Sin JavaScript la tira se desliza igual. */
document.querySelectorAll<HTMLElement>('[data-galeria]').forEach((galeria) => {
  const tira = galeria.querySelector<HTMLElement>('[data-tira]')!;
  const controles = galeria.querySelector<HTMLElement>('[data-controles]');
  if (!controles) return;
  const capturas = [...tira.children] as HTMLElement[];
  const anterior = controles.querySelector<HTMLButtonElement>('[data-anterior]')!;
  const siguiente = controles.querySelector<HTMLButtonElement>('[data-siguiente]')!;
  const posicion = controles.querySelector<HTMLElement>('[data-posicion]')!;
  let actual = 0;

  const actualizar = (): void => {
    const maximo = tira.scrollWidth - tira.clientWidth;
    controles.hidden = maximo <= 4;
    posicion.textContent = `${actual + 1} ${posicion.dataset.de} ${capturas.length}`;
    anterior.disabled = actual === 0;
    siguiente.disabled = actual === capturas.length - 1 || tira.scrollLeft >= maximo - 2;
  };

  const calcularActual = (): void => {
    const maximo = tira.scrollWidth - tira.clientWidth;
    const centroDeLaTira = tira.scrollLeft + tira.clientWidth / 2;
    const distancias = capturas.map((captura) => Math.abs(captura.offsetLeft - tira.offsetLeft + captura.offsetWidth / 2 - centroDeLaTira));
    actual = tira.scrollLeft >= maximo - 2 ? capturas.length - 1 : tira.scrollLeft <= 2 ? 0 : distancias.indexOf(Math.min(...distancias));
    actualizar();
  };

  const irA = (indice: number): void => {
    const captura = capturas[Math.max(0, Math.min(capturas.length - 1, indice))];
    const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    tira.scrollTo({ left: captura.offsetLeft - tira.offsetLeft - (tira.clientWidth - captura.offsetWidth) / 2, behavior: movimiento });
  };

  anterior.addEventListener('click', () => irA(actual - 1));
  siguiente.addEventListener('click', () => irA(actual + 1));
  tira.addEventListener('scroll', calcularActual, { passive: true });
  // Dentro de un modal cerrado mide cero: se calcula de nuevo al abrirlo.
  new ResizeObserver(calcularActual).observe(tira);
});
