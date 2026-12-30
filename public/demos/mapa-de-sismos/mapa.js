'use strict';

const DIRECCION_DE_LA_API = 'https://earthquake.usgs.gov/fdsnws/event/1/query';
const ZONA = { minlatitude: -56.5, maxlatitude: -17, minlongitude: -78, maxlongitude: -66 };
const CANTIDAD_EN_LA_LISTA = 12;
const LIMITE_DE_RESULTADOS = 1500;

const PUNTOS_CARDINALES = { N: 'norte', S: 'sur', E: 'este', W: 'oeste' };
const CIUDADES = [
  ['Arica', -18.48, -70.32], ['Antofagasta', -23.65, -70.4], ['Copiapó', -27.37, -70.33], ['La Serena', -29.9, -71.25],
  ['Santiago', -33.45, -70.66], ['Concepción', -36.83, -73.05], ['Temuco', -38.74, -72.6],
  ['Puerto Montt', -41.47, -72.94], ['Coyhaique', -45.57, -72.07], ['Punta Arenas', -53.16, -70.92],
];

const elemento = (identificador) => document.getElementById(identificador);
const formulario = elemento('filtros');
const fechaInicio = elemento('fechaInicio');
const fechaFin = elemento('fechaFin');
const magnitudMinima = elemento('magnitudMinima');
const mensajeDeError = elemento('error');
const botonBuscar = elemento('botonBuscar');
const resumen = elemento('resumen');
const lista = elemento('lista');

const mapa = L.map('mapa', { zoomControl: false, minZoom: 4, maxZoom: 9, attributionControl: true });
mapa.attributionControl.setPrefix('');
mapa.attributionControl.addAttribution('Sismos: USGS. Contornos: Natural Earth. Mapa: Leaflet');
L.control.zoom({ position: 'topright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(mapa);
mapa.setView([-31, -71], 5);

const capaDePaises = L.layerGroup().addTo(mapa);
const capaDeSismos = L.layerGroup().addTo(mapa);

const formatearNumero = (numero) => numero.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const formatearFecha = (momento) =>
  new Date(momento).toLocaleString('es-CL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });

/** Fecha local en el formato que usan los campos de fecha (año-mes-día). */
function fechaParaCampo(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** El USGS entrega el lugar en inglés: "41 km WSW of Carahue, Chile". */
function traducirLugar(lugar) {
  if (!lugar) return 'Lugar sin nombre';
  const partes = lugar.match(/^(\d+) km ([NSEW]{1,3}) of (.+)$/);
  if (!partes) return lugar;
  const [, distancia, rumbo, referencia] = partes;
  const direccion = rumbo.length === 1 ? PUNTOS_CARDINALES[rumbo] : rumbo.replaceAll('W', 'O');
  return `${distancia} km al ${direccion} de ${referencia.replace('Peru', 'Perú')}`;
}

function colorPorProfundidad(profundidad) {
  if (profundidad < 70) return '#e0912f';
  if (profundidad < 150) return '#c2412d';
  return '#5a2358';
}

/** El radio crece más rápido que la magnitud, porque cada grado libera mucha más energía. */
const radioPorMagnitud = (magnitud) => Math.max(3, 1.7 ** (magnitud - 2) * 1.6);

function revisarFiltros() {
  if (!fechaInicio.value || !fechaFin.value) return 'Elige las dos fechas.';
  if (fechaInicio.value > fechaFin.value) return 'La fecha de inicio tiene que ser anterior a la fecha final.';
  if (fechaInicio.value > fechaParaCampo(new Date())) return 'La fecha de inicio todavía no llega.';
  return '';
}

function crearVentana(sismo) {
  const contenido = document.createElement('div');
  const titulo = document.createElement('strong');
  titulo.textContent = `Magnitud ${formatearNumero(sismo.magnitud)}`;
  const detalle = document.createElement('div');
  detalle.textContent = `${sismo.lugar}. Profundidad: ${Math.round(sismo.profundidad)} km.`;
  const fecha = document.createElement('div');
  fecha.textContent = formatearFecha(sismo.momento);
  contenido.append(titulo, detalle, fecha);
  return contenido;
}

function dibujarSismos(sismos) {
  capaDeSismos.clearLayers();
  // Los más fuertes primero, para que los pequeños queden encima y se puedan elegir.
  for (const sismo of sismos) {
    sismo.circulo = L.circleMarker([sismo.latitud, sismo.longitud], {
      radius: radioPorMagnitud(sismo.magnitud),
      color: '#ffffff',
      weight: 1,
      fillColor: colorPorProfundidad(sismo.profundidad),
      fillOpacity: 0.82,
    }).bindPopup(crearVentana(sismo)).addTo(capaDeSismos);
  }
}

function dibujarLista(sismos) {
  lista.replaceChildren(...sismos.slice(0, CANTIDAD_EN_LA_LISTA).map((sismo) => {
    const fila = document.createElement('li');
    const boton = document.createElement('button');
    boton.type = 'button';
    const magnitud = document.createElement('span');
    magnitud.className = 'magnitud';
    magnitud.textContent = formatearNumero(sismo.magnitud);
    const texto = document.createElement('span');
    const lugar = document.createElement('strong');
    lugar.textContent = sismo.lugar;
    const fecha = document.createElement('small');
    fecha.textContent = formatearFecha(sismo.momento);
    texto.append(lugar, fecha);
    boton.append(magnitud, texto);
    boton.addEventListener('click', () => {
      mapa.setView([sismo.latitud, sismo.longitud], 7);
      sismo.circulo.openPopup();
    });
    fila.append(boton);
    return fila;
  }));
}

async function buscarSismos() {
  mensajeDeError.textContent = revisarFiltros();
  if (mensajeDeError.textContent) return;

  const parametros = new URLSearchParams({
    format: 'geojson',
    starttime: new Date(`${fechaInicio.value}T00:00:00`).toISOString(),
    endtime: new Date(`${fechaFin.value}T23:59:59`).toISOString(),
    minmagnitude: magnitudMinima.value,
    orderby: 'magnitude',
    limit: String(LIMITE_DE_RESULTADOS),
    ...ZONA,
  });

  botonBuscar.setAttribute('aria-busy', 'true');
  botonBuscar.textContent = 'Buscando';
  try {
    const respuesta = await fetch(`${DIRECCION_DE_LA_API}?${parametros}`);
    if (!respuesta.ok) throw new Error(`El USGS respondió ${respuesta.status}`);
    const datos = await respuesta.json();
    const sismos = datos.features.map((registro) => ({
      longitud: registro.geometry.coordinates[0],
      latitud: registro.geometry.coordinates[1],
      profundidad: registro.geometry.coordinates[2] ?? 0,
      magnitud: registro.properties.mag ?? 0,
      lugar: traducirLugar(registro.properties.place),
      momento: registro.properties.time,
    }));
    dibujarSismos(sismos);
    dibujarLista(sismos);
    if (sismos.length === 0) {
      resumen.textContent = 'No hay sismos con esos filtros. Prueba con más días o una magnitud menor.';
    } else {
      const alcanzoElLimite = sismos.length === LIMITE_DE_RESULTADOS ? ' (los más fuertes)' : '';
      resumen.textContent = `${sismos.length} ${sismos.length === 1 ? 'sismo encontrado' : 'sismos encontrados'}${alcanzoElLimite}`;
    }
  } catch (error) {
    console.error('Error al consultar el USGS:', error);
    mensajeDeError.textContent = 'No se pudo consultar el USGS. Revisa tu conexión e inténtalo de nuevo.';
  } finally {
    botonBuscar.removeAttribute('aria-busy');
    botonBuscar.textContent = 'Buscar sismos';
  }
}

async function dibujarPaises() {
  const respuesta = await fetch('paises.json');
  const paises = await respuesta.json();
  L.geoJSON(paises, {
    interactive: false,
    style: (pais) => ({
      color: '#a9bfc8',
      weight: 0.8,
      fillColor: pais.properties.nombre === 'Chile' ? '#ffffff' : '#e6eef0',
      fillOpacity: 1,
    }),
  }).addTo(capaDePaises);
  for (const [nombre, latitud, longitud] of CIUDADES) {
    L.circleMarker([latitud, longitud], { radius: 2, color: '#35535f', weight: 1, fillOpacity: 1, interactive: false })
      .bindTooltip(nombre, { permanent: true, direction: 'left', className: 'ciudad', offset: [-4, 0] })
      .addTo(capaDePaises);
  }
}

const hoy = new Date();
const haceTreintaDias = new Date(hoy);
haceTreintaDias.setDate(hoy.getDate() - 30);
fechaInicio.value = fechaParaCampo(haceTreintaDias);
fechaFin.value = fechaParaCampo(hoy);
fechaInicio.max = fechaParaCampo(hoy);

magnitudMinima.addEventListener('input', () => {
  elemento('magnitudElegida').textContent = formatearNumero(Number(magnitudMinima.value));
});
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  buscarSismos();
});

// Primero el mapa y después los sismos, para que los círculos queden encima.
dibujarPaises().catch((error) => console.error('No se pudo dibujar el mapa base:', error)).then(buscarSismos);
