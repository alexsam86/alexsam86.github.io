export {};

/** La luz del faro en la barra: apunta a la sección que se está leyendo y, al pasar el cursor, a la que se va a elegir. */
const cabecera = document.querySelector<HTMLElement>('[data-cabecera]');
if (cabecera) preparar(cabecera);

function preparar(contenedor: HTMLElement): void {
  const barra = contenedor.querySelector<HTMLElement>('[data-barra]')!;
  const navegacion = barra.querySelector<HTMLElement>('[data-navegacion]')!;
  const linterna = barra.querySelector<SVGRectElement>('[data-linterna]')!;
  const enlaces = [...navegacion.querySelectorAll<HTMLAnchorElement>('[data-destino]')];
  const enlaceDe = (seccion: string | undefined): HTMLAnchorElement | undefined => enlaces.find((enlace) => enlace.dataset.destino === seccion);
  let actual = enlaceDe(contenedor.dataset.seccionFija);

  const alumbrar = (enlace: HTMLAnchorElement | undefined): void => {
    barra.toggleAttribute('data-alumbra', Boolean(enlace));
    for (const otro of enlaces) otro.toggleAttribute('data-alumbrado', otro === enlace);
    if (!enlace) {
      barra.style.setProperty('--haz-largo', '0px');
      return;
    }
    const marcoDeLaBarra = barra.getBoundingClientRect();
    const marcoDeLaLuz = linterna.getBoundingClientRect();
    const marcoDelEnlace = enlace.getBoundingClientRect();
    const inicioDelHaz = marcoDeLaLuz.right - marcoDeLaBarra.left;
    const medidas = {
      '--haz-inicio': inicioDelHaz,
      '--haz-altura': marcoDeLaLuz.top + marcoDeLaLuz.height / 2 - marcoDeLaBarra.top,
      '--haz-largo': marcoDelEnlace.left + marcoDelEnlace.width / 2 - marcoDeLaBarra.left - inicioDelHaz,
      '--foco-inicio': enlace.offsetLeft,
      '--foco-ancho': enlace.offsetWidth,
    };
    for (const [nombre, valor] of Object.entries(medidas)) barra.style.setProperty(nombre, `${valor.toFixed(1)}px`);
  };

  const elegir = (enlace: HTMLAnchorElement | undefined): void => {
    if (enlace === actual) return;
    actual?.removeAttribute('aria-current');
    actual = enlace;
    actual?.setAttribute('aria-current', 'true');
    document.documentElement.dataset.seccion = actual?.dataset.destino ?? 'inicio';
    alumbrar(actual);
  };

  for (const enlace of enlaces) {
    enlace.addEventListener('pointerenter', (evento) => { if (evento.pointerType === 'mouse') alumbrar(enlace); });
    enlace.addEventListener('focus', () => { if (enlace.matches(':focus-visible')) alumbrar(enlace); });
    enlace.addEventListener('blur', () => alumbrar(actual));
  }
  navegacion.addEventListener('pointerleave', () => alumbrar(actual));

  // Al cambiar de ancho, o cuando aparece el nombre, los enlaces se corren y la luz los sigue.
  new ResizeObserver(() => alumbrar(actual)).observe(barra);
  barra.querySelector('.nombre')!.addEventListener('transitionend', () => alumbrar(actual));
  void document.fonts.ready.then(() => alumbrar(actual));

  if (contenedor.dataset.seccionFija) return;

  const secciones = enlaces.map((enlace) => document.getElementById(enlace.dataset.destino!)).filter((seccion) => seccion !== null);
  let pedido = 0;
  const buscarSeccion = (): void => {
    pedido = 0;
    const lineaDeLectura = window.innerHeight * 0.42;
    const llegoAlFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const leida = llegoAlFinal ? secciones.at(-1) : secciones.findLast((seccion) => seccion.getBoundingClientRect().top <= lineaDeLectura);
    elegir(enlaceDe(leida?.id));
  };
  const pedirBusqueda = (): void => { pedido ||= requestAnimationFrame(buscarSeccion); };
  window.addEventListener('scroll', pedirBusqueda, { passive: true });
  window.addEventListener('resize', pedirBusqueda);
  buscarSeccion();

  const nombreGrande = document.querySelector('[data-nombre]');
  if (nombreGrande) new IntersectionObserver(([entrada]) => barra.toggleAttribute('data-con-nombre', !entrada.isIntersecting), { rootMargin: '-70px 0px 0px' }).observe(nombreGrande);
}
