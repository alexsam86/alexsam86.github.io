export {};

/** Pone en marcha la entrada de cada pieza cuando se asoma en pantalla. */
const piezas = document.querySelectorAll<HTMLElement>('[data-aparece]');
const vigia = new IntersectionObserver(
  (entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      const pieza = entrada.target as HTMLElement;
      vigia.unobserve(pieza);
      pieza.setAttribute('data-visible', '');
      const soltar = (): void => {
        pieza.removeAttribute('data-aparece');
        pieza.removeAttribute('data-visible');
      };
      const animaciones = pieza.getAnimations().filter((animacion) => animacion instanceof CSSAnimation);
      if (animaciones.length === 0) soltar();
      else void Promise.allSettled(animaciones.map((animacion) => animacion.finished)).then(soltar);
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
piezas.forEach((pieza) => vigia.observe(pieza));
