export {};

/** La portada: hora de Santiago, paisaje según el sol de allá y letras que reaccionan al cursor. */
const presentacion = document.querySelector<HTMLElement>('[data-presentacion]');
if (presentacion) preparar(presentacion);

function preparar(portada: HTMLElement): void {
  mostrarLaHora(portada);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // La bandera se anima dentro del dibujo y no obedece a la hoja de estilos: se detiene aparte.
    portada.querySelector<SVGSVGElement>('[data-dibujo]')!.pauseAnimations();
    return;
  }
  seguirElCursor(portada);
}

type Momento = 'amanecer' | 'dia' | 'atardecer' | 'noche';

/** Hora de salida y puesta del sol en Santiago, con la fórmula de la declinación solar. Se equivoca en unos diez minutos. */
function calcularSol(horaLocal: Date, ahora: Date): { salida: number; puesta: number } {
  const latitud = (-33.45 * Math.PI) / 180;
  const longitud = -70.67;
  const milisegundosPorDia = 86_400_000;
  const diaDelAnio = Math.floor((horaLocal.getTime() - new Date(horaLocal.getFullYear(), 0, 0).getTime()) / milisegundosPorDia);
  const declinacion = ((-23.44 * Math.PI) / 180) * Math.cos((2 * Math.PI * (diaDelAnio + 10)) / 365);
  const horasDeLuz = (24 / Math.PI) * Math.acos(-Math.tan(latitud) * Math.tan(declinacion));
  const horaUniversal = ahora.getUTCHours() + ahora.getUTCMinutes() / 60;
  const horaDeReloj = horaLocal.getHours() + horaLocal.getMinutes() / 60;
  const desfase = Math.round(((horaDeReloj - horaUniversal + 36) % 24) - 12);
  const mediodia = 12 - longitud / 15 + desfase;
  return { salida: mediodia - horasDeLuz / 2, puesta: mediodia + horasDeLuz / 2 };
}

function mostrarLaHora(portada: HTMLElement): void {
  const reloj = portada.querySelector<HTMLElement>('[data-reloj]')!;
  const hora = reloj.querySelector<HTMLTimeElement>('[data-hora]')!;
  const nombre = reloj.querySelector<HTMLElement>('[data-nombre-del-momento]')!;
  const nombres = JSON.parse(portada.dataset.nombresDeMomentos!) as Record<Momento, string>;
  const momentos = Object.keys(nombres) as Momento[];
  let elegidoPorLaVisita = false;

  const mostrar = (momento: Momento): void => {
    portada.dataset.momento = momento;
    nombre.textContent = nombres[momento];
  };

  const actualizar = (): void => {
    const ahora = new Date();
    const enSantiago = new Date(ahora.toLocaleString('en-US', { timeZone: 'America/Santiago' }));
    const horaDeReloj = enSantiago.getHours() + enSantiago.getMinutes() / 60;
    const texto = `${String(enSantiago.getHours()).padStart(2, '0')}:${String(enSantiago.getMinutes()).padStart(2, '0')}`;
    hora.textContent = texto;
    hora.dateTime = texto;
    if (elegidoPorLaVisita) return;
    // Con la página de noche, el paisaje también: se ven las estrellas y las ventanas encendidas.
    if (document.documentElement.dataset.tema === 'oscuro') {
      mostrar('noche');
      return;
    }
    const { salida, puesta } = calcularSol(enSantiago, ahora);
    if (horaDeReloj >= salida - 0.6 && horaDeReloj < salida + 1.1) mostrar('amanecer');
    else if (horaDeReloj >= salida + 1.1 && horaDeReloj < puesta - 1.2) mostrar('dia');
    else if (horaDeReloj >= puesta - 1.2 && horaDeReloj < puesta + 0.5) mostrar('atardecer');
    else mostrar('noche');
  };

  actualizar();
  reloj.hidden = false;
  setInterval(actualizar, 15_000);
  document.addEventListener('cambio-de-tema', () => {
    elegidoPorLaVisita = false;
    actualizar();
  });
  reloj.querySelector('[data-cambiar-hora]')!.addEventListener('click', () => {
    elegidoPorLaVisita = true;
    mostrar(momentos[(momentos.indexOf(portada.dataset.momento as Momento) + 1) % momentos.length]);
  });
}

function seguirElCursor(portada: HTMLElement): void {
  const letras = [...portada.querySelectorAll<HTMLElement>('.letra')];
  const ALCANCE = 150;
  let centros: { horizontal: number; vertical: number }[] = [];
  let pedido = 0;

  // Los centros se miden con las letras en reposo; si no, al ensancharse correrían a las demás.
  const medir = (): void => {
    centros = letras.map((letra) => {
      const marco = letra.getBoundingClientRect();
      return { horizontal: marco.left + marco.width / 2 + window.scrollX, vertical: marco.top + marco.height / 2 + window.scrollY };
    });
  };

  portada.addEventListener('pointerenter', medir);
  portada.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => {
      const marco = portada.getBoundingClientRect();
      portada.style.setProperty('--mirada-horizontal', (((evento.clientX - marco.left) / marco.width) * 2 - 1).toFixed(3));
      portada.style.setProperty('--mirada-vertical', (((evento.clientY - marco.top) / marco.height) * 2 - 1).toFixed(3));
      letras.forEach((letra, posicion) => {
        const distancia = Math.hypot(evento.pageX - centros[posicion].horizontal, (evento.pageY - centros[posicion].vertical) * 1.25);
        letra.style.setProperty('--cerca', Math.max(0, 1 - distancia / ALCANCE).toFixed(3));
      });
    });
  });
  portada.addEventListener('pointerleave', () => {
    cancelAnimationFrame(pedido);
    portada.style.removeProperty('--mirada-horizontal');
    portada.style.removeProperty('--mirada-vertical');
    for (const letra of letras) letra.style.removeProperty('--cerca');
  });
}
