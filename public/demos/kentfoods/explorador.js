'use strict';

/** Cada campo sabe de qué dimensión sale, cómo se lee en una orden y cómo se escribe en SQL. */
const CAMPOS = {
  anio: { nombre: 'Año', tabla: 'D_TIEMPO', llave: 'ID_TIEMPO', columna: 'ANIO', leer: (orden) => String(orden.tiempo.ANIO) },
  mes: { nombre: 'Mes', tabla: 'D_TIEMPO', llave: 'ID_TIEMPO', columna: 'MES', leer: (orden) => modelo.nombresDeMeses[orden.tiempo.MES - 1] },
  region: { nombre: 'Región', tabla: 'D_TERRITORIO', llave: 'TerritorioID', columna: 'REGION', leer: (orden) => orden.territorio.REGION },
  territorio: { nombre: 'Territorio', tabla: 'D_TERRITORIO', llave: 'TerritorioID', columna: 'Territorio', leer: (orden) => orden.territorio.Territorio },
  categoria: { nombre: 'Categoría', tabla: 'D_PRODUCTO', llave: 'ProductoID', columna: 'Categoria', leer: (orden) => orden.producto.Categoria },
  producto: { nombre: 'Producto', tabla: 'D_PRODUCTO', llave: 'ProductoID', columna: 'Producto', leer: (orden) => orden.producto.Producto },
  cliente: { nombre: 'Cliente', tabla: 'D_CLIENTE', llave: 'ClienteID', columna: 'Empresa', leer: (orden) => orden.cliente.Empresa },
  empleado: { nombre: 'Vendedor', tabla: 'D_EMPLEADO', llave: 'EmpleadoID', columna: 'Apellido', leer: (orden) => orden.empleado.Apellido },
};
const ORDEN_DE_REGIONES = ['Norte', 'Centro', 'Sur', 'Austral'];

const formatoDePesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const formatoDeNumero = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const enMillones = (monto) => `$${(monto / 1e6).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`;
const enPorcentaje = (proporcion) => `${(proporcion * 100).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;

const MEDIDAS = {
  ventas: { nombre: 'Ventas', calcular: (total) => total.ventas, mostrar: enMillones, consulta: 'SUM(orden.PrecioUnitario * orden.Cantidad * (1 - orden.Descuento))' },
  unidades: { nombre: 'Unidades', calcular: (total) => total.unidades, mostrar: (valor) => formatoDeNumero.format(valor), consulta: 'SUM(orden.Cantidad)' },
  ordenes: { nombre: 'Órdenes', calcular: (total) => total.ordenes, mostrar: (valor) => formatoDeNumero.format(valor), consulta: 'COUNT(*)' },
  descuento: { nombre: 'Descuento promedio', calcular: (total) => total.descuento / total.ordenes, mostrar: enPorcentaje, consulta: 'AVG(orden.Descuento)' },
};

const estado = { filtros: {}, dimension: 'cliente', filas: 'categoria', columnas: 'region', medida: 'ventas' };
const elemento = (identificador) => document.getElementById(identificador);
const crear = (etiqueta, propiedades = {}, hijos = []) => {
  const nuevo = Object.assign(document.createElement(etiqueta), propiedades);
  nuevo.append(...[].concat(hijos));
  return nuevo;
};
const crearSvg = (etiqueta, atributos = {}, texto = '') => {
  const nuevo = document.createElementNS('http://www.w3.org/2000/svg', etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) nuevo.setAttribute(nombre, valor);
  nuevo.textContent = texto;
  return nuevo;
};

// Unir la tabla de órdenes con sus dimensiones una sola vez, como hace el modelo estrella.
const indexar = (filas, llave) => new Map(filas.map((fila) => [fila[llave], fila]));
const clientesPorLlave = indexar(modelo.clientes, 'ClienteID');
const productosPorLlave = indexar(modelo.productos, 'ProductoID');
const empleadosPorLlave = indexar(modelo.empleados, 'EmpleadoID');
const territoriosPorLlave = indexar(modelo.territorios, 'TerritorioID');
const tiemposPorLlave = indexar(modelo.tiempos, 'ID_TIEMPO');
const ordenesUnidas = modelo.ordenes.map((orden) => ({
  ...orden,
  cliente: clientesPorLlave.get(orden.ClienteID),
  producto: productosPorLlave.get(orden.ProductoID),
  empleado: empleadosPorLlave.get(orden.EmpleadoID),
  territorio: territoriosPorLlave.get(orden.TerritorioID),
  tiempo: tiemposPorLlave.get(orden.ID_TIEMPO),
}));

const filtrar = (filtros) =>
  ordenesUnidas.filter((orden) => Object.entries(filtros).every(([campo, valor]) => CAMPOS[campo].leer(orden) === valor));

function sumar(ordenes) {
  const total = { ventas: 0, unidades: 0, ordenes: ordenes.length, descuento: 0 };
  for (const orden of ordenes) {
    total.ventas += orden.PrecioUnitario * orden.Cantidad * (1 - orden.Descuento);
    total.unidades += orden.Cantidad;
    total.descuento += orden.Descuento;
  }
  return total;
}

function agrupar(ordenes, leer) {
  const grupos = new Map();
  for (const orden of ordenes) {
    const llave = leer(orden);
    if (!grupos.has(llave)) grupos.set(llave, []);
    grupos.get(llave).push(orden);
  }
  return new Map([...grupos].map(([llave, lista]) => [llave, sumar(lista)]));
}

/** Años, meses y regiones tienen un orden propio. Lo demás va de mayor a menor. */
function ordenarValores(campo, totales, calcular) {
  const valores = [...totales.keys()];
  if (campo === 'anio') return valores.sort();
  if (campo === 'mes') return modelo.nombresDeMeses.filter((mes) => totales.has(mes));
  if (campo === 'region') return ORDEN_DE_REGIONES.filter((region) => totales.has(region));
  return valores.sort((primero, segundo) => calcular(totales.get(segundo)) - calcular(totales.get(primero)));
}

// ---------------------------------------------------------------- globo de detalle
const globo = elemento('globo');
function mostrarGlobo(evento, titulo, lineas) {
  globo.replaceChildren(crear('strong', { textContent: titulo }), ...lineas.map((linea) => crear('span', { textContent: linea })));
  globo.hidden = false;
  const marco = globo.getBoundingClientRect();
  globo.style.left = `${Math.min(window.innerWidth - marco.width - 12, Math.max(12, evento.clientX + 14))}px`;
  globo.style.top = `${Math.max(12, evento.clientY - marco.height - 12)}px`;
}
const ocultarGlobo = () => { globo.hidden = true; };

// ---------------------------------------------------------------- cifras
function dibujarCifras(ordenes) {
  const total = sumar(ordenes);
  const anio = estado.filtros.anio;
  const anterior = anio && anio !== '2021' ? sumar(filtrar({ ...estado.filtros, anio: String(Number(anio) - 1) })) : null;
  elemento('cifras').replaceChildren(...Object.entries(MEDIDAS).map(([clave, medida]) => {
    const valor = total.ordenes ? medida.calcular(total) : 0;
    const partes = [crear('span', { className: 'nombre', textContent: medida.nombre }), crear('strong', { textContent: medida.mostrar(valor) })];
    if (anterior?.ordenes) {
      const previo = medida.calcular(anterior);
      const cambio = clave === 'descuento' ? valor - previo : (valor - previo) / previo;
      const texto = clave === 'descuento'
        ? `${cambio >= 0 ? '+' : ''}${(cambio * 100).toLocaleString('es-CL', { maximumFractionDigits: 1 })} puntos frente a ${Number(anio) - 1}`
        : `${cambio >= 0 ? '+' : ''}${enPorcentaje(cambio)} frente a ${Number(anio) - 1}`;
      partes.push(crear('small', { textContent: texto }));
    } else {
      partes.push(crear('small', { textContent: anio ? 'Primer año con datos' : 'De 2021 a 2023' }));
    }
    return crear('div', {}, partes);
  }));
}

// ---------------------------------------------------------------- ventas por mes
function dibujarMeses(ordenes) {
  const contenedor = elemento('graficoMeses');
  const medida = MEDIDAS[estado.medida];
  elemento('tituloMeses').textContent = `${medida.nombre} por mes`;
  const anios = estado.filtros.anio ? [estado.filtros.anio] : ['2021', '2022', '2023'];
  const totales = agrupar(ordenes, (orden) => `${orden.tiempo.ANIO}-${orden.tiempo.MES}`);
  const puntos = anios.flatMap((anio) => modelo.nombresDeMeses.map((mes, indice) => {
    const total = totales.get(`${anio}-${indice + 1}`);
    return { anio, mes, valor: total ? medida.calcular(total) : 0 };
  }));

  const ancho = Math.max(300, contenedor.clientWidth);
  const alto = 230;
  const margen = { arriba: 22, derecha: 12, abajo: 26, izquierda: 62 };
  const maximo = Math.max(...puntos.map((punto) => punto.valor)) || 1;
  const potencia = 10 ** Math.floor(Math.log10(maximo / 3));
  const paso = [1, 2, 2.5, 5, 10].map((factor) => factor * potencia).find((candidato) => maximo / candidato <= 3.6) ?? potencia * 10;
  const tope = Math.ceil(maximo / paso) * paso;
  const horizontal = (indice) => margen.izquierda + (indice / (puntos.length - 1)) * (ancho - margen.izquierda - margen.derecha);
  const vertical = (valor) => alto - margen.abajo - (valor / tope) * (alto - margen.arriba - margen.abajo);

  const mayor = puntos.reduce((mejor, punto) => (punto.valor > mejor.valor ? punto : mejor));
  const dibujo = crearSvg('svg', { width: ancho, height: alto, role: 'img', 'aria-label': `${medida.nombre} por mes. El mes más alto es ${mayor.mes.toLowerCase()} de ${mayor.anio}, con ${medida.mostrar(mayor.valor)}.` });
  for (let valor = 0; valor <= tope + paso / 2; valor += paso) {
    dibujo.append(
      crearSvg('line', { class: 'guia', x1: margen.izquierda, x2: ancho - margen.derecha, y1: vertical(valor), y2: vertical(valor) }),
      crearSvg('text', { class: 'eje', x: margen.izquierda - 10, y: vertical(valor) + 4, 'text-anchor': 'end' }, medida.mostrar(valor)),
    );
  }
  puntos.forEach((punto, indice) => {
    const muestraMes = anios.length === 1 ? (ancho > 620 || indice % 2 === 0) : indice % 12 === 0;
    if (muestraMes) dibujo.append(crearSvg('text', { class: 'eje', x: horizontal(indice), y: alto - 6, 'text-anchor': indice === 0 ? 'start' : 'middle' }, anios.length === 1 ? punto.mes.slice(0, 3) : punto.anio));
  });
  const trazo = puntos.map((punto, indice) => `${indice ? 'L' : 'M'}${horizontal(indice).toFixed(1)} ${vertical(punto.valor).toFixed(1)}`).join('');
  dibujo.append(
    crearSvg('path', { class: 'relleno', d: `${trazo}L${horizontal(puntos.length - 1)} ${vertical(0)}L${horizontal(0)} ${vertical(0)}Z` }),
    crearSvg('path', { class: 'linea', d: trazo }),
  );
  const indiceMayor = puntos.indexOf(mayor);
  const cercaDelBorde = horizontal(indiceMayor) > ancho - 120;
  dibujo.append(
    crearSvg('circle', { class: 'punto', cx: horizontal(indiceMayor), cy: vertical(mayor.valor), r: 4.5 }),
    crearSvg('text', { class: 'destacado', x: horizontal(indiceMayor) + (cercaDelBorde ? -10 : 10), y: vertical(mayor.valor) - 6, 'text-anchor': cercaDelBorde ? 'end' : 'start' }, medida.mostrar(mayor.valor)),
  );
  const cursor = crearSvg('line', { class: 'cursor', y1: margen.arriba, y2: alto - margen.abajo, visibility: 'hidden' });
  const marca = crearSvg('circle', { class: 'punto', r: 5, visibility: 'hidden' });
  dibujo.append(cursor, marca);
  dibujo.addEventListener('pointermove', (evento) => {
    const posicion = evento.clientX - dibujo.getBoundingClientRect().left;
    const indice = Math.max(0, Math.min(puntos.length - 1, Math.round(((posicion - margen.izquierda) / (ancho - margen.izquierda - margen.derecha)) * (puntos.length - 1))));
    const punto = puntos[indice];
    for (const [nombre, valor] of [['x1', horizontal(indice)], ['x2', horizontal(indice)], ['visibility', 'visible']]) cursor.setAttribute(nombre, valor);
    for (const [nombre, valor] of [['cx', horizontal(indice)], ['cy', vertical(punto.valor)], ['visibility', 'visible']]) marca.setAttribute(nombre, valor);
    mostrarGlobo(evento, `${punto.mes} de ${punto.anio}`, [`${medida.nombre}: ${medida.mostrar(punto.valor)}`]);
  });
  dibujo.addEventListener('pointerleave', () => {
    cursor.setAttribute('visibility', 'hidden');
    marca.setAttribute('visibility', 'hidden');
    ocultarGlobo();
  });
  contenedor.replaceChildren(dibujo);
}

// ---------------------------------------------------------------- barras por dimensión
function dibujarBarras(ordenes) {
  const medida = MEDIDAS[estado.medida];
  const totales = agrupar(ordenes, CAMPOS[estado.dimension].leer);
  const valores = ordenarValores(estado.dimension === 'region' ? 'region' : 'otro', totales, medida.calcular).slice(0, 8);
  const mayor = Math.max(...valores.map((valor) => medida.calcular(totales.get(valor)))) || 1;
  elemento('barras').replaceChildren(...valores.map((valor) => {
    const total = totales.get(valor);
    const cantidad = medida.calcular(total);
    const boton = crear('button', { type: 'button' }, [
      crear('span', { className: 'rotulo', textContent: valor }),
      crear('span', { className: 'pista' }, crear('i', { style: `width:${(cantidad / mayor) * 100}%` })),
      crear('span', { className: 'cantidad', textContent: medida.mostrar(cantidad) }),
    ]);
    boton.setAttribute('aria-pressed', String(estado.filtros[estado.dimension] === valor));
    boton.addEventListener('click', () => alternarFiltro(estado.dimension, valor));
    boton.addEventListener('pointermove', (evento) => mostrarGlobo(evento, valor, [
      `Ventas: ${formatoDePesos.format(total.ventas)}`, `Unidades: ${formatoDeNumero.format(total.unidades)}`, `Órdenes: ${formatoDeNumero.format(total.ordenes)}`,
    ]));
    boton.addEventListener('pointerleave', ocultarGlobo);
    return crear('li', {}, boton);
  }));
}

// ---------------------------------------------------------------- tabla cruzada
function dibujarTabla(ordenes) {
  const medida = MEDIDAS[estado.medida];
  const leerFila = CAMPOS[estado.filas].leer;
  const leerColumna = CAMPOS[estado.columnas].leer;
  const totalesPorFila = agrupar(ordenes, leerFila);
  const totalesPorColumna = agrupar(ordenes, leerColumna);
  const cruces = agrupar(ordenes, (orden) => `${leerFila(orden)}\u0000${leerColumna(orden)}`);
  const filas = ordenarValores(estado.filas, totalesPorFila, medida.calcular);
  const columnas = ordenarValores(estado.columnas, totalesPorColumna, medida.calcular).slice(0, 12);
  const valores = [...cruces.values()].map(medida.calcular);
  const menor = Math.min(...valores);
  const mayor = Math.max(...valores);

  const celda = (total, esTotal) => {
    const nueva = crear('td', { textContent: total ? medida.mostrar(medida.calcular(total)) : 'Sin ventas' });
    if (esTotal) nueva.className = 'total';
    else if (total) {
      const nivel = mayor === menor ? 0 : Math.min(5, Math.floor(((medida.calcular(total) - menor) / (mayor - menor)) * 6));
      nueva.className = `nivel-${nivel}`;
    } else nueva.className = 'vacia';
    return nueva;
  };
  const encabezado = (texto) => Object.assign(crear('th', { textContent: texto }), { scope: 'col' });
  const tabla = crear('table', {}, [
    crear('thead', {}, crear('tr', {}, [encabezado(CAMPOS[estado.filas].nombre), ...columnas.map(encabezado), encabezado('Total')])),
    crear('tbody', {}, filas.map((fila) => crear('tr', {}, [
      Object.assign(crear('th', { textContent: fila }), { scope: 'row' }),
      ...columnas.map((columna) => celda(cruces.get(`${fila}\u0000${columna}`))),
      celda(totalesPorFila.get(fila), true),
    ]))),
    crear('tfoot', {}, crear('tr', {}, [
      Object.assign(crear('th', { textContent: 'Total' }), { scope: 'row' }),
      ...columnas.map((columna) => celda(totalesPorColumna.get(columna), true)),
      celda(sumar(ordenes), true),
    ])),
  ]);
  elemento('tablaCruzada').replaceChildren(ordenes.length ? tabla : crear('p', { className: 'ayuda', textContent: 'No hay ventas con estos filtros. Quita alguno para ver datos.' }));
}

// ---------------------------------------------------------------- consulta
function escribirConsulta() {
  const alias = { D_TIEMPO: 'tiempo', D_TERRITORIO: 'territorio', D_PRODUCTO: 'producto', D_CLIENTE: 'cliente', D_EMPLEADO: 'empleado' };
  const columnaDe = (campo) => `${alias[CAMPOS[campo].tabla]}.${CAMPOS[campo].columna}`;
  const camposUsados = [estado.filas, estado.columnas, ...Object.keys(estado.filtros)];
  const tablas = new Map(camposUsados.map((campo) => [CAMPOS[campo].tabla, CAMPOS[campo].llave]));
  const condiciones = Object.entries(estado.filtros).map(([campo, valor]) => {
    if (campo === 'anio') return `${columnaDe(campo)} = ${valor}`;
    if (campo === 'mes') return `${columnaDe(campo)} = ${modelo.nombresDeMeses.indexOf(valor) + 1}`;
    return `${columnaDe(campo)} = '${valor.replaceAll("'", "''")}'`;
  });
  return [
    `SELECT ${columnaDe(estado.filas)}, ${columnaDe(estado.columnas)},`,
    `       ${MEDIDAS[estado.medida].consulta} AS ${estado.medida}`,
    'FROM H_ORDEN AS orden',
    ...[...tablas].map(([tabla, llave]) => `JOIN ${tabla} AS ${alias[tabla]} ON ${alias[tabla]}.${llave} = orden.${llave}`),
    ...(condiciones.length ? [`WHERE ${condiciones.join('\n  AND ')}`] : []),
    `GROUP BY ${columnaDe(estado.filas)}, ${columnaDe(estado.columnas)}`,
    `ORDER BY ${estado.medida} DESC;`,
  ].join('\n');
}

// ---------------------------------------------------------------- controles
function llenarSelector(selector, opciones, valor) {
  selector.replaceChildren(...opciones.map(([clave, nombre]) => crear('option', { value: clave, textContent: nombre })));
  selector.value = valor;
}

function alternarFiltro(campo, valor) {
  if (!valor || estado.filtros[campo] === valor) delete estado.filtros[campo];
  else estado.filtros[campo] = valor;
  actualizar();
}

function dibujarFiltrosActivos() {
  const enSelector = { anio: 'filtroAnio', region: 'filtroRegion', categoria: 'filtroCategoria' };
  for (const [campo, identificador] of Object.entries(enSelector)) elemento(identificador).value = estado.filtros[campo] ?? '';
  const otros = Object.entries(estado.filtros).filter(([campo]) => !(campo in enSelector));
  elemento('filtrosActivos').replaceChildren(...otros.map(([campo, valor]) => {
    const boton = crear('button', { type: 'button', textContent: `${CAMPOS[campo].nombre}: ${valor}. Quitar` });
    boton.addEventListener('click', () => alternarFiltro(campo, valor));
    return boton;
  }));
  elemento('botonLimpiar').disabled = Object.keys(estado.filtros).length === 0;
}

function dibujarPestanas() {
  elemento('dimensiones').replaceChildren(...['cliente', 'producto', 'empleado', 'territorio'].map((campo) => {
    const boton = crear('button', { type: 'button', textContent: CAMPOS[campo].nombre });
    boton.setAttribute('aria-pressed', String(estado.dimension === campo));
    boton.addEventListener('click', () => { estado.dimension = campo; actualizar(); });
    return boton;
  }));
}

function actualizar() {
  const ordenes = filtrar(estado.filtros);
  dibujarFiltrosActivos();
  dibujarPestanas();
  dibujarCifras(ordenes);
  dibujarMeses(ordenes);
  dibujarBarras(ordenes);
  dibujarTabla(ordenes);
  elemento('consulta').textContent = escribirConsulta();
  ocultarGlobo();
}

const categorias = [...new Set(modelo.productos.map((producto) => producto.Categoria))].sort();
llenarSelector(elemento('filtroAnio'), [['', 'Todos'], ['2021', '2021'], ['2022', '2022'], ['2023', '2023']], '');
llenarSelector(elemento('filtroRegion'), [['', 'Todas'], ...ORDEN_DE_REGIONES.map((region) => [region, region])], '');
llenarSelector(elemento('filtroCategoria'), [['', 'Todas'], ...categorias.map((categoria) => [categoria, categoria])], '');
const opcionesDeEje = Object.entries(CAMPOS).map(([clave, campo]) => [clave, campo.nombre]);
llenarSelector(elemento('ejeFilas'), opcionesDeEje, estado.filas);
llenarSelector(elemento('ejeColumnas'), opcionesDeEje.filter(([clave]) => !['producto', 'cliente'].includes(clave)), estado.columnas);
llenarSelector(elemento('medida'), Object.entries(MEDIDAS).map(([clave, medida]) => [clave, medida.nombre]), estado.medida);

elemento('filtroAnio').addEventListener('change', (evento) => alternarFiltro('anio', evento.target.value));
elemento('filtroRegion').addEventListener('change', (evento) => alternarFiltro('region', evento.target.value));
elemento('filtroCategoria').addEventListener('change', (evento) => alternarFiltro('categoria', evento.target.value));
elemento('filtros').addEventListener('submit', (evento) => evento.preventDefault());
elemento('filtros').addEventListener('reset', (evento) => { evento.preventDefault(); estado.filtros = {}; actualizar(); });

/** Cruzar un campo consigo mismo no dice nada: si se repiten, se intercambian. */
for (const [identificador, propio, contrario] of [['ejeFilas', 'filas', 'columnas'], ['ejeColumnas', 'columnas', 'filas']]) {
  elemento(identificador).addEventListener('change', (evento) => {
    const anterior = estado[propio];
    if (evento.target.value === estado[contrario]) {
      estado[contrario] = ['producto', 'cliente'].includes(anterior) && contrario === 'columnas' ? 'anio' : anterior;
      elemento(contrario === 'filas' ? 'ejeFilas' : 'ejeColumnas').value = estado[contrario];
    }
    estado[propio] = evento.target.value;
    actualizar();
  });
}
elemento('medida').addEventListener('change', (evento) => { estado.medida = evento.target.value; actualizar(); });
elemento('copiarConsulta').addEventListener('click', async (evento) => {
  const boton = evento.currentTarget;
  try {
    await navigator.clipboard.writeText(elemento('consulta').textContent);
    boton.textContent = 'Copiada';
  } catch {
    boton.textContent = 'Selecciona el texto y cópialo';
  }
  setTimeout(() => { boton.textContent = 'Copiar'; }, 2000);
});

let anchoAnterior = 0;
new ResizeObserver(([medicion]) => {
  if (Math.abs(medicion.contentRect.width - anchoAnterior) < 2) return;
  anchoAnterior = medicion.contentRect.width;
  dibujarMeses(filtrar(estado.filtros));
}).observe(elemento('graficoMeses'));
actualizar();
