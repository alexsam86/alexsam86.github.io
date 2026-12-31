/** Una barbería inventada de dos locales, con sus últimas semanas de trabajo. Sale del cargador de datos de prueba del proyecto. */
import { fechaATexto } from '@servidor/datos/validaciones.js';

const DIAS_ANTERIORES = 24;
const DIAS_SIGUIENTES = 10;

// Generador con semilla fija: los mismos datos en cada ejecución.
let semilla = 20261221;
function azar() {
  semilla = (semilla * 48271) % 2147483647;
  return semilla / 2147483647;
}
const elegir = (lista) => lista[Math.floor(azar() * lista.length)];

const NOMBRES = [
  'Joaquín', 'Diego', 'Benjamín', 'Tomás', 'Cristóbal', 'Ignacio', 'Sebastián', 'Felipe', 'Vicente', 'Nicolás', 'Martín',
  'Gabriel', 'Franco', 'Lucas', 'Alonso', 'Renato', 'Emilio', 'Bruno', 'Agustín', 'Maximiliano', 'Pablo', 'Simón',
];
const APELLIDOS = [
  'Riquelme', 'Sepúlveda', 'Araya', 'Fuentealba', 'Muñoz', 'Vera', 'Lagos', 'Contreras', 'Saavedra', 'Pizarro', 'Orellana',
  'Toro', 'Espinoza', 'Henríquez', 'Bravo', 'Cifuentes', 'Navarrete', 'Salinas', 'Godoy',
];
const FICHAS = [
  { lados: '0.5', nuca: '0', arriba: '4', degradado: 'medio', terminacionNuca: 'natural', detalle: 'Raya a la izquierda. Cuidado con el remolino de la coronilla.' },
  { lados: '1', nuca: '1', arriba: 'tijera', barba: '2', degradado: 'bajo', terminacionNuca: 'cuadrada', detalle: 'Arriba solo despuntar.' },
  { lados: '2', nuca: '1.5', arriba: '6', degradado: 'sin', terminacionNuca: 'redonda' },
  { lados: '0', nuca: '0', arriba: '3', degradado: 'alto', detalle: 'Línea marcada en la ceja izquierda.' },
];
const HORARIO = Array.from({ length: 7 }, () => ({ abierto: true, apertura: 600, cierre: 1200 }));

/** Muebles de cada local, además de los puestos. */
const MUEBLES = [
  { tipo: 'espejo', nombre: '', horizontal: 60, vertical: 10, ancho: 100, alto: 12, giro: 0 },
  { tipo: 'espejo', nombre: '', horizontal: 200, vertical: 10, ancho: 100, alto: 12, giro: 0 },
  { tipo: 'lavacabezas', nombre: 'Lavado', horizontal: 420, vertical: 30, ancho: 70, alto: 110, giro: 0 },
  { tipo: 'bano', nombre: 'Baño', horizontal: 640, vertical: 0, ancho: 160, alto: 150, giro: 0 },
  { tipo: 'recepcion', nombre: 'Recepción', horizontal: 470, vertical: 300, ancho: 160, alto: 60, giro: 0 },
  { tipo: 'espera', nombre: 'Espera', horizontal: 60, vertical: 410, ancho: 240, alto: 60, giro: 0 },
  { tipo: 'puerta', nombre: '', horizontal: 640, vertical: 410, ancho: 90, alto: 90, giro: 180 },
  { tipo: 'planta', nombre: '', horizontal: 330, vertical: 420, ancho: 45, alto: 45, giro: 0 },
];

function crearFecha(diasDesdeHoy) {
  const fecha = new Date();
  fecha.setHours(12);
  fecha.setDate(fecha.getDate() + diasDesdeHoy);
  return fecha;
}

export async function llenarConDatosInventados({ operar, acceso, nombreDelBarbero }) {
  await operar('configuracion.completarBienvenida', {
    configuracion: { nombreBarberia: 'Barbería El Sillón', redes: '@elsillon.ejemplo' },
    local: { nombre: 'Centro', direccion: 'Av. Ejemplo 123, Santiago', telefono: '911112222', horario: HORARIO, cantidadDePuestos: 2 },
    barberos: [
      { nombre: 'Matías', porcentajeComision: 50, porcentajeComisionProductos: 10 },
      { nombre: 'Rodrigo', porcentajeComision: 45, porcentajeComisionProductos: 10 },
      { nombre: 'Camila', porcentajeComision: 55, porcentajeComisionProductos: 15 },
    ],
    servicios: [
      { nombre: 'Corte clásico', categoria: 'corte', precio: 10000, duracionMinutos: 30, descripcion: 'Máquina y tijera, terminación con navaja' },
      { nombre: 'Degradado medio', categoria: 'corte', precio: 12000, duracionMinutos: 45, descripcion: 'Desde la piel, con contornos marcados' },
      { nombre: 'Degradado con diseño', categoria: 'corte', precio: 16000, duracionMinutos: 60 },
      { nombre: 'Corte de niño', categoria: 'corte', precio: 8000, duracionMinutos: 30, descripcion: 'Hasta 12 años' },
      { nombre: 'Perfilado de barba', categoria: 'barba', precio: 6000, duracionMinutos: 20 },
      { nombre: 'Cejas', categoria: 'otro', precio: 3000, duracionMinutos: 10 },
    ],
  });
  await operar('productos.guardar', { nombre: 'Cera mate', precio: 8990, existencias: 12, existenciasMinimas: 3 });
  await operar('productos.guardar', { nombre: 'Aceite para barba', precio: 11990, existencias: 2, existenciasMinimas: 3 });
  await operar('locales.guardar', { nombre: 'Providencia', direccion: 'Calle Inventada 456, Providencia', telefono: '', horario: HORARIO, cantidadDePuestos: 1 });

  const locales = await operar('locales.listar');
  const [centro, providencia] = locales;
  for (const local of locales) {
    const plano = await operar('plano.obtener', { localIdentificador: local.identificador });
    await operar('plano.guardar', { localIdentificador: local.identificador, ...plano, elementos: [...plano.elementos, ...MUEBLES] });
  }
  const barberos = await operar('barberos.listar');
  const [matias, rodrigo, camila] = barberos;

  // Matías y Rodrigo se turnan el puesto 1; Camila reparte la semana entre los dos locales.
  const crearTurno = (minutoInicio, minutoFin, local, posicion) => ({ minutoInicio, minutoFin, localIdentificador: local.identificador, puestoIdentificador: local.puestos[posicion].identificador });
  for (let dia = 0; dia < 7; dia += 1) {
    const fecha = crearFecha(dia);
    const enProvidencia = fecha.getDay() >= 4;
    const guardar = (barbero, turnos) => operar('horarios.guardarDia', { barberoIdentificador: barbero.identificador, fecha: fechaATexto(fecha), alcance: 'siempre', turnos });
    await guardar(rodrigo, []);
    await guardar(matias, [crearTurno(600, 900, centro, 0)]);
    await guardar(rodrigo, [crearTurno(900, 1200, centro, 0)]);
    await guardar(camila, enProvidencia ? [crearTurno(600, 1140, providencia, 0)] : [crearTurno(600, 840, centro, 1), crearTurno(900, 1200, centro, 1)]);
  }

  const servicios = await operar('servicios.listar');
  const cortes = servicios.filter((servicio) => servicio.categoria === 'corte');
  const perfilado = servicios.find((servicio) => servicio.nombre === 'Perfilado de barba');
  const clientes = [];
  for (let posicion = 0; posicion < 150; posicion += 1) {
    const ficha = FICHAS[posicion % FICHAS.length];
    const nombre = `${NOMBRES[posicion % NOMBRES.length]} ${APELLIDOS[(posicion * 7 + Math.floor(posicion / NOMBRES.length)) % APELLIDOS.length]}`;
    const barbero = barberos[posicion % barberos.length];
    const { identificador } = await operar('clientes.guardar', {
      nombre, ficha, barberoPreferidoIdentificador: barbero.identificador,
      telefono: `90000${String(1000 + posicion * 37)}`,
    });
    clientes.push({ identificador, barbero, corteUsual: cortes[posicion % 3], llevaBarba: Boolean(ficha.barba) });
  }

  async function agendar(cliente, fecha, minutoInicio, estado) {
    const corte = azar() < 0.8 ? cliente.corteUsual : elegir(cortes);
    const elegidos = cliente.llevaBarba ? [corte, perfilado] : [corte];
    const datos = {
      clienteIdentificador: cliente.identificador, barberoIdentificador: cliente.barbero.identificador, fecha, minutoInicio, estado,
      duracionMinutos: elegidos.reduce((suma, servicio) => suma + servicio.duracionMinutos, 0),
      serviciosIdentificadores: elegidos.map((servicio) => servicio.identificador),
    };
    try {
      const { identificador } = await operar('citas.guardar', datos);
      return { ...datos, identificador, elegidos };
    } catch (error) {
      if (['choque', 'fuera_de_turno'].includes(error.codigo)) return null;
      throw error;
    }
  }

  async function cobrar(cita) {
    const { identificador } = await operar('ventas.crear', {
      citaIdentificador: cita.identificador, clienteIdentificador: cita.clienteIdentificador, barberoIdentificador: cita.barberoIdentificador,
      nombreCliente: (await operar('citas.obtener', { identificador: cita.identificador })).nombreCliente,
      lineas: cita.elegidos.map((servicio) => ({ tipo: 'servicio', identificador: servicio.identificador, nombre: servicio.nombre, cantidad: 1, precioUnitario: servicio.precio })),
      medioPago: elegir(['efectivo', 'debito', 'debito', 'credito', 'transferencia']),
      propina: azar() < 0.3 ? 1000 : 0,
    });
    acceso.ejecutar('UPDATE ventas SET fecha = ?, minuto = ? WHERE identificador = ?', cita.fecha, cita.minutoInicio + cita.duracionMinutos, identificador);
  }

  const ahora = new Date().getHours() * 60 + new Date().getMinutes();
  for (let dia = -DIAS_ANTERIORES; dia <= DIAS_SIGUIENTES; dia += 1) {
    const fecha = crearFecha(dia);
    const texto = fechaATexto(fecha);
    const minutoDeCorte = dia < 0 ? 1440 : dia > 0 ? 0 : ahora;
    const citas = [];
    for (let vuelta = 0; vuelta < (dia > 0 ? Math.max(4, 22 - dia * 2) : 26); vuelta += 1) {
      const cita = await agendar(elegir(clientes), texto, 600 + Math.floor(azar() * 38) * 15, azar() < 0.5 ? 'confirmada' : 'por_confirmar');
      if (cita) citas.push(cita);
    }
    if (dia > 0) continue;
    for (const barbero of barberos) {
      const suyas = citas.filter((cita) => cita.barberoIdentificador === barbero.identificador).sort((primera, segunda) => primera.minutoInicio - segunda.minutoInicio);
      if (suyas.length === 0) continue;
      const { identificador: caja } = await operar('cajas.abrir', { barberoIdentificador: barbero.identificador, localIdentificador: centro.identificador, montoInicial: 20000 });
      acceso.ejecutar('UPDATE cajas SET fecha = ?, minuto_apertura = ? WHERE identificador = ?', texto, Math.min(suyas[0].minutoInicio - 10, ahora), caja);
      for (const cita of suyas) {
        if (cita.minutoInicio + cita.duracionMinutos < minutoDeCorte) {
          if (azar() < 0.06) await operar('citas.cambiarEstado', { identificador: cita.identificador, estado: 'no_asistio' });
          else await cobrar(cita);
        } else if (cita.minutoInicio < minutoDeCorte) await operar('citas.cambiarEstado', { identificador: cita.identificador, estado: 'en_atencion' });
      }
      if (dia === 0) continue;
      const { efectivoCalculado } = (await operar('cajas.listar', { desde: texto, hasta: texto })).find((una) => una.identificador === caja);
      await operar('cajas.cerrar', { identificador: caja, efectivoContado: efectivoCalculado - (azar() < 0.1 ? 1000 : 0) });
      acceso.ejecutar('UPDATE cajas SET fecha_cierre = ?, minuto_cierre = 1205 WHERE identificador = ?', texto, caja);
    }
  }
  await operar('usuarios.guardar', { nombreUsuario: nombreDelBarbero, barberoIdentificador: matias.identificador });
  acceso.ejecutar('DELETE FROM actividad');
}
