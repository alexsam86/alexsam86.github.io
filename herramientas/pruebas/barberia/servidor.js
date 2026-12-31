/**
 * El servidor de Agenda Barbería dentro del navegador. Usa las mismas operaciones, permisos y tablas que el
 * servidor real; aquí solo cambia cómo llegan los pedidos y que la base de datos vive en la memoria.
 */
import { prepararSqlite } from './sqlite.js';
import { crearHuella } from './claves.js';
import { crearAcceso, abrirBaseDeDatos } from '@servidor/datos/base-de-datos.js';
import { ErrorDeUsuario, fechaATexto } from '@servidor/datos/validaciones.js';
import { paraAdministrador, exigirAdministrador, PERMISOS_DE_ADMINISTRADOR } from '@servidor/datos/permisos.js';
import { crearCuentas, crearOperacionesDeUsuarios, elegirPermisos } from '@servidor/datos/operaciones-usuarios.js';
import { crearOperacionesDeAjustes, leerConfiguracion } from '@servidor/datos/operaciones-ajustes.js';
import { crearOperacionesDeLocales } from '@servidor/datos/operaciones-locales.js';
import { crearHorarios, crearOperacionesDeHorarios } from '@servidor/datos/operaciones-horarios.js';
import { crearOperacionesDeEquipo } from '@servidor/datos/operaciones-equipo.js';
import { crearOperacionesDeClientes, crearVisibilidadDeClientes } from '@servidor/datos/operaciones-clientes.js';
import { crearOperacionesDeAgenda } from '@servidor/datos/operaciones-agenda.js';
import { crearCajas, crearOperacionesDeCajas } from '@servidor/datos/operaciones-cajas.js';
import { crearOperacionesDeVentas } from '@servidor/datos/operaciones-ventas.js';
import { crearOperacionesDeLimpieza } from '@servidor/limpieza.js';
import { construirComprobante } from '@servidor/comprobante.js';
import { describirActividad } from '@servidor/actividad.js';
import { exportarClientes, exportarVentas } from '@servidor/exportaciones.js';
import { llenarConDatosInventados } from './datos.js';

const CLAVE_DE_PRUEBA = 'prueba123';
export const CUENTAS_DE_PRUEBA = { administrador: 'admin', barbero: 'matias' };

let conexion = null;
let acceso = null;
let cuentas = null;
let operaciones = {};
let secretoDeSesion = '';

function anotarActividad(nombreUsuario, descripcion) {
  const ahora = new Date();
  acceso.ejecutar('INSERT INTO actividad (fecha, minuto, usuario, descripcion) VALUES (?, ?, ?, ?)',
    fechaATexto(ahora), ahora.getHours() * 60 + ahora.getMinutes(), nombreUsuario, descripcion.slice(0, 300));
}

async function ejecutarOperacion(nombreOperacion, datos, sesion) {
  const operacion = Object.hasOwn(operaciones, nombreOperacion) ? operaciones[nombreOperacion] : null;
  if (!operacion) throw new ErrorDeUsuario(`Operación desconocida: ${nombreOperacion}.`);
  if (!sesion) throw new ErrorDeUsuario('Tu sesión terminó. Entra de nuevo.', 'sin_sesion');
  if (operacion.soloAdministrador) exigirAdministrador(sesion, operacion.exige);
  const resultado = await operacion.ejecutar(datos ?? {}, sesion);
  const descripcion = describirActividad(nombreOperacion, datos ?? {}, resultado);
  if (descripcion) anotarActividad(sesion.usuario.nombreUsuario, descripcion);
  return resultado;
}

export async function encenderServidor(direccionDelMotor) {
  await prepararSqlite(direccionDelMotor);
  conexion = abrirBaseDeDatos('memoria');
  acceso = crearAcceso(conexion);
  cuentas = crearCuentas(acceso, { haySuperadmin: () => false });
  const horarios = crearHorarios(acceso);
  const cajas = crearCajas(acceso);
  const visibilidad = crearVisibilidadDeClientes(acceso);
  const deLocales = crearOperacionesDeLocales(acceso);
  const deEquipo = crearOperacionesDeEquipo(acceso);
  const limpieza = crearOperacionesDeLimpieza(acceso, { respaldarAntesDeLimpiar: () => 'antes-de-limpiar.db' });
  operaciones = {
    ...crearOperacionesDeAjustes(acceso, { ...deLocales, ...deEquipo }),
    ...deLocales,
    ...deEquipo,
    ...crearOperacionesDeUsuarios(acceso),
    ...crearOperacionesDeHorarios(acceso, horarios),
    ...crearOperacionesDeClientes(acceso, visibilidad),
    ...crearOperacionesDeAgenda(acceso, horarios, visibilidad),
    ...crearOperacionesDeCajas(acceso, cajas),
    ...crearOperacionesDeVentas(acceso, cajas, visibilidad),
    ...limpieza.operaciones,
    'actividad.listar': paraAdministrador(() => acceso.consultarTodos('SELECT * FROM actividad ORDER BY identificador DESC LIMIT 200'), { exige: 'respaldos' }),
    'sistema.informacion': paraAdministrador(() => ({ version: '2.1.1', carpetaDeDatos: 'La memoria de esta pestaña', ultimoRespaldo: null }), { exige: 'respaldos' }),
  };

  const permisos = elegirPermisos(PERMISOS_DE_ADMINISTRADOR, () => true);
  const sesionDeCarga = { usuario: { identificador: 0, nombreUsuario: 'datos de prueba', rol: 'admin', barberoIdentificador: null, permisos } };
  await cuentas.instalar({ nombreUsuario: CUENTAS_DE_PRUEBA.administrador, clave: CLAVE_DE_PRUEBA });
  await llenarConDatosInventados({
    operar: (nombreOperacion, datos) => operaciones[nombreOperacion].ejecutar(datos ?? {}, sesionDeCarga),
    acceso,
    nombreDelBarbero: CUENTAS_DE_PRUEBA.barbero,
  });
  acceso.ejecutar("UPDATE usuarios SET huella_clave = ? WHERE huella_clave = ''", await crearHuella(CLAVE_DE_PRUEBA));
  await entrarComo(CUENTAS_DE_PRUEBA.administrador);
}

export async function entrarComo(nombreUsuario) {
  const sesion = await cuentas.entrar({ nombreUsuario, clave: CLAVE_DE_PRUEBA });
  if (!sesion) return false;
  secretoDeSesion = sesion.secreto;
  return true;
}

// ---------- Pedidos ----------

const buscarSesion = () => cuentas.buscarSesion(secretoDeSesion);

const RUTAS_DE_CUENTA = {
  async entrar({ nombreUsuario, clave }) {
    const sesion = await cuentas.entrar({ nombreUsuario, clave });
    if (!sesion) throw new ErrorDeUsuario(`En esta prueba entra con “admin” o “matias” y la contraseña ${CLAVE_DE_PRUEBA}.`);
    secretoDeSesion = sesion.secreto;
  },
  salir() {
    cuentas.cerrarSesion(secretoDeSesion);
    secretoDeSesion = '';
  },
  'consultar-invitacion': ({ secreto }) => cuentas.consultarInvitacion(secreto),
  async 'aceptar-invitacion'(datos) {
    secretoDeSesion = (await cuentas.aceptarInvitacion(datos)).secreto;
  },
};

async function responder(direccion, datos) {
  if (direccion === '/api/estado') {
    const usuario = buscarSesion()?.usuario ?? null;
    return {
      faltaInstalar: false,
      pideCodigoDeInstalacion: false,
      nombreBarberia: leerConfiguracion(acceso).nombreBarberia,
      usuario,
      direccionesParaEntrar: usuario?.rol === 'admin' ? [location.href.split('#')[0].replace(/\/$/, '')] : [],
    };
  }
  const cuenta = /^\/api\/cuenta\/([a-z-]+)$/.exec(direccion);
  if (cuenta && Object.hasOwn(RUTAS_DE_CUENTA, cuenta[1])) return RUTAS_DE_CUENTA[cuenta[1]](datos);
  const operacion = /^\/api\/operacion\/([A-Za-z.]+)$/.exec(direccion);
  if (operacion) return ejecutarOperacion(operacion[1], datos, buscarSesion());
  if (direccion === '/respaldo/restaurar') throw new ErrorDeUsuario('En esta prueba no se restauran respaldos.');
  throw new ErrorDeUsuario('Eso no está en la prueba.');
}

/** Reemplaza a fetch: recibe el mismo pedido y contesta con la misma forma que el servidor. */
export async function atenderPedido(direccion, opciones = {}) {
  let contenido;
  try {
    const datos = typeof opciones.body === 'string' ? JSON.parse(opciones.body) : {};
    // Ida y vuelta por JSON, igual que por la red: las pantallas nunca reciben un objeto compartido con el servidor.
    contenido = { correcto: true, resultado: await responder(direccion, datos) };
  } catch (error) {
    if (!(error instanceof ErrorDeUsuario)) console.error(error);
    contenido = error instanceof ErrorDeUsuario
      ? { correcto: false, codigo: error.codigo, mensaje: error.message }
      : { correcto: false, codigo: 'error_interno', mensaje: 'Algo falló en la prueba. Recarga la página.' };
  }
  const texto = JSON.stringify(contenido);
  return { json: async () => JSON.parse(texto) };
}

/** Página del comprobante, para mostrarla en el marco. */
export function crearDireccionDelComprobante(identificador) {
  const venta = operaciones['ventas.obtener'].ejecutar({ identificador }, buscarSesion());
  const pagina = construirComprobante(venta, leerConfiguracion(acceso)).replace('/fuentes/', new URL('../fuentes/', location.href).href);
  return URL.createObjectURL(new Blob([pagina], { type: 'text/html' }));
}

export async function prepararDescarga(direccion) {
  const { pathname: ruta, searchParams: parametros } = new URL(direccion, 'http://prueba');
  const hoy = fechaATexto(new Date());
  if (ruta === '/exportar/clientes.csv') {
    return { nombre: `clientes-${hoy}.csv`, contenido: exportarClientes(await ejecutarOperacion('clientes.listar', {}, buscarSesion())) };
  }
  if (ruta === '/exportar/ventas.csv') {
    const rango = { desde: parametros.get('desde'), hasta: parametros.get('hasta') };
    return { nombre: `ventas-${rango.desde}-a-${rango.hasta}.csv`, contenido: exportarVentas(await ejecutarOperacion('ventas.listar', rango, buscarSesion())) };
  }
  return { nombre: `respaldo-barberia-${hoy}.db`, contenido: conexion.exportar() };
}
