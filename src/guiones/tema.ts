export {};

/** El día y la noche de la página. Sigue al navegador hasta que alguien toca el botón; desde ahí recuerda lo elegido. */
type Tema = 'claro' | 'oscuro';
const DURACION = 1100;

const raiz = document.documentElement;
const boton = document.querySelector<HTMLButtonElement>('[data-cambiar-tema]')!;
const colorDelNavegador = document.querySelector<HTMLMetaElement>('[data-color-del-navegador]')!;
const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)');

function aplicar(tema: Tema): void {
  raiz.dataset.tema = tema;
  const esOscuro = tema === 'oscuro';
  boton.setAttribute('aria-pressed', String(esOscuro));
  boton.title = esOscuro ? boton.dataset.aClaro! : boton.dataset.aOscuro!;
  colorDelNavegador.content = getComputedStyle(raiz).getPropertyValue('--papel').trim();
  // El paisaje de la portada también se oscurece.
  document.dispatchEvent(new CustomEvent('cambio-de-tema'));
}

/** El tema nuevo crece como un círculo desde el botón. Donde el navegador no lo permite, cambia de una vez. */
async function cambiarDesdeElBoton(tema: Tema): Promise<void> {
  if (!('startViewTransition' in document) || !raiz.classList.contains('con-movimiento')) {
    aplicar(tema);
    return;
  }
  const marco = boton.getBoundingClientRect();
  const horizontal = marco.left + marco.width / 2;
  const vertical = marco.top + marco.height / 2;
  const radio = Math.hypot(Math.max(horizontal, window.innerWidth - horizontal), Math.max(vertical, window.innerHeight - vertical));
  const centro = `at ${horizontal}px ${vertical}px`;
  raiz.classList.add('cambiando-de-tema');
  const cambio = document.startViewTransition(() => aplicar(tema));
  try {
    await cambio.ready;
    raiz.animate({ clipPath: [`circle(0px ${centro})`, `circle(${radio}px ${centro})`] }, { duration: DURACION, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' });
    await cambio.finished;
  } finally {
    raiz.classList.remove('cambiando-de-tema');
  }
}

boton.addEventListener('click', () => {
  const tema: Tema = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
  try { localStorage.setItem('tema', tema); } catch { /* Sin permiso para guardar, dura lo que dure la visita. */ }
  void cambiarDesdeElBoton(tema);
});
prefiereOscuro.addEventListener('change', () => {
  let elegido: string | null = null;
  try { elegido = localStorage.getItem('tema'); } catch { /* Nada guardado. */ }
  if (!elegido) aplicar(prefiereOscuro.matches ? 'oscuro' : 'claro');
});

aplicar(raiz.dataset.tema as Tema);
boton.hidden = false;
