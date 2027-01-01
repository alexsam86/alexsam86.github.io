export {};

/** Formulario de contacto. Envía el mensaje sin salir de la página y, si falla, ofrece mandarlo por WhatsApp o correo. */
const ventana = document.querySelector<HTMLDialogElement>('dialog[data-ventana-de-contacto]')!;
const formulario = ventana.querySelector<HTMLFormElement>('[data-formulario-de-contacto]')!;
const confirmacion = ventana.querySelector<HTMLElement>('[data-mensaje-enviado]')!;
const fallo = ventana.querySelector<HTMLElement>('[data-fallo]')!;
const botonDeEnvio = ventana.querySelector<HTMLButtonElement>('[data-enviar]')!;
const textoDelBoton = botonDeEnvio.textContent!;
const ESPERA_MAXIMA = 15000;

const valorDe = (nombre: string): string => (formulario.elements.namedItem(nombre) as HTMLInputElement).value.trim();
const textosDeError: Record<string, string> = {
  nombre: formulario.dataset.faltaNombre!,
  email: formulario.dataset.faltaCorreo!,
  mensaje: formulario.dataset.faltaMensaje!,
};

function revisar(nombre: string): boolean {
  const campo = formulario.elements.namedItem(nombre) as HTMLInputElement;
  const estaBien = campo.value.trim() !== '' && campo.validity.valid;
  campo.setAttribute('aria-invalid', String(!estaBien));
  formulario.querySelector(`[data-error-de="${nombre}"]`)!.textContent = estaBien ? '' : textosDeError[nombre];
  return estaBien;
}

function abrir(): void {
  formulario.hidden = false;
  confirmacion.hidden = true;
  ventana.showModal();
  document.documentElement.style.overflow = 'hidden';
  formulario.querySelector<HTMLInputElement>('input')!.focus();
}

function ofrecerOtrasVias(): void {
  const texto = [valorDe('mensaje'), [valorDe('nombre'), valorDe('empresa')].filter(Boolean).join(', '), valorDe('email')].join('\n\n');
  fallo.querySelector<HTMLAnchorElement>('[data-por-whatsapp]')!.href = `${formulario.dataset.whatsapp}?text=${encodeURIComponent(texto)}`;
  fallo.querySelector<HTMLAnchorElement>('[data-por-correo]')!.href = `mailto:${formulario.dataset.correo}?subject=${encodeURIComponent(formulario.dataset.asunto!)}&body=${encodeURIComponent(texto)}`;
  fallo.hidden = false;
}

async function enviar(): Promise<void> {
  const respuesta = await fetch(formulario.action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      nombre: valorDe('nombre'),
      email: valorDe('email'),
      empresa: valorDe('empresa'),
      mensaje: valorDe('mensaje'),
      _honey: valorDe('_honey'),
      _subject: `${formulario.dataset.asunto}: ${valorDe('nombre')}`,
      _template: 'table',
    }),
    signal: AbortSignal.timeout(ESPERA_MAXIMA),
  });
  const resultado = await respuesta.json();
  // El servicio puede responder 200 y aun así avisar en "success" que no lo entregó.
  if (!respuesta.ok || String(resultado.success) !== 'true') throw new Error(resultado.message);
}

document.querySelectorAll<HTMLElement>('[data-abrir-contacto]').forEach((boton) => {
  // La vía del formulario se muestra recién cuando hay guion que la atienda.
  boton.closest<HTMLElement>('[data-con-guiones]')?.removeAttribute('hidden');
  boton.addEventListener('click', (evento) => {
    evento.preventDefault();
    abrir();
  });
});
ventana.querySelectorAll('[data-cerrar-contacto]').forEach((boton) => boton.addEventListener('click', () => ventana.close()));
ventana.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
for (const nombre of Object.keys(textosDeError)) {
  formulario.querySelector(`[name="${nombre}"]`)!.addEventListener('input', (evento) => {
    if ((evento.target as Element).getAttribute('aria-invalid') === 'true') revisar(nombre);
  });
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (botonDeEnvio.disabled) return;
  fallo.hidden = true;
  const conError = Object.keys(textosDeError).filter((nombre) => !revisar(nombre));
  if (conError.length > 0) {
    (formulario.elements.namedItem(conError[0]) as HTMLElement).focus();
    return;
  }
  botonDeEnvio.disabled = true;
  botonDeEnvio.textContent = formulario.dataset.enviando!;
  try {
    await enviar();
    formulario.reset();
    formulario.hidden = true;
    confirmacion.hidden = false;
    confirmacion.querySelector('h2')!.focus();
  } catch {
    ofrecerOtrasVias();
  } finally {
    botonDeEnvio.disabled = false;
    botonDeEnvio.textContent = textoDelBoton;
  }
});
