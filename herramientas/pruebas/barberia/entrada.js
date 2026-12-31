/** Enciende el servidor de la prueba, muestra la barra de arriba y recién entonces abre la agenda. */
import { CUENTAS_DE_PRUEBA, encenderServidor, entrarComo } from './servidor.js';

const espera = document.getElementById('espera');
const botones = [...document.querySelectorAll('[data-cuenta]')];

const marcarCuenta = (cuenta) => {
  for (const boton of botones) boton.setAttribute('aria-pressed', String(boton.dataset.cuenta === cuenta));
};

try {
  await encenderServidor(new URL('sqlite.wasm', document.baseURI).href);
  const { abrirAplicacion } = await import('@interfaz/modulos/aplicacion.js');
  for (const boton of botones) {
    boton.disabled = false;
    boton.addEventListener('click', async () => {
      await entrarComo(CUENTAS_DE_PRUEBA[boton.dataset.cuenta]);
      marcarCuenta(boton.dataset.cuenta);
      await abrirAplicacion();
    });
  }
} catch (error) {
  console.error(error);
  espera.textContent = 'La prueba no pudo abrir en este navegador. Puedes ver las capturas en el portafolio.';
}
