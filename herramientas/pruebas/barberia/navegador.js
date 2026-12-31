/** Lo que la agenda le pide al navegador y en la prueba se resuelve sin salir de la página. */
import { avisar } from '@interfaz/modulos/dialogos.js';

/** Ocupa el lugar de EventSource: en la prueba hay una sola pestaña, así que no llegan avisos de otras. */
export class CanalDePrueba {
  addEventListener() {}
  close() {}
}

/** Los teléfonos son inventados y podrían ser de alguien: no se abre WhatsApp. */
export function avisarEnlaceExterno(direccion) {
  if (direccion.startsWith('https://wa.me/')) avisar('En la agenda real esto abre WhatsApp con el mensaje escrito.');
  else window.open(direccion, '_blank', 'noopener');
}

export function guardarArchivo({ nombre, contenido }) {
  const direccion = URL.createObjectURL(new Blob([contenido]));
  const enlace = document.createElement('a');
  enlace.href = direccion;
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(direccion), 1000);
}
