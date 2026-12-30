'use strict';

/**
 * Datos inventados con la misma forma del modelo estrella de KentFoods: cinco dimensiones y una tabla de órdenes.
 * Se generan con semilla fija, así que cada visita ve los mismos números.
 */
const modelo = (() => {
  let semilla = 20231010;
  const azar = () => {
    semilla = (semilla * 48271) % 2147483647;
    return semilla / 2147483647;
  };
  const elegirPorPeso = (elementos) => {
    const total = elementos.reduce((suma, elemento) => suma + elemento.peso, 0);
    let objetivo = azar() * total;
    return elementos.find((elemento) => (objetivo -= elemento.peso) <= 0) ?? elementos.at(-1);
  };

  const clientes = [
    ['Almacén Los Boldos', 'La Serena', 5], ['Botillería y Abarrotes Sur', 'Valdivia', 3], ['Cafetería Puerto Claro', 'Valparaíso', 6],
    ['Casino Andamio', 'Antofagasta', 9], ['Colaciones Don Tito', 'Rancagua', 4], ['Distribuidora Maule', 'Talca', 11],
    ['Emporio La Higuera', 'Santiago', 8], ['Hotel Mirador del Lago', 'Puerto Varas', 7], ['Minimarket Quillay', 'Santiago', 5],
    ['Mercado Central Norte', 'Iquique', 10], ['Panadería El Trigal', 'Chillán', 4], ['Restorán Cordillera', 'Santiago', 9],
    ['Rotisería Barrio Alto', 'Concepción', 6], ['Supermercado Arrayán', 'Temuco', 13], ['Tienda Austral', 'Punta Arenas', 6],
  ].map(([Empresa, Ciudad, peso], indice) => ({ ClienteID: `C${String(indice + 1).padStart(3, '0')}`, Empresa, Ciudad, peso }));

  const productos = [
    ['Té negro en hojas', 'Bebidas', 4200, 7], ['Café molido 500 g', 'Bebidas', 7900, 11], ['Jugo de manzana 1 L', 'Bebidas', 1900, 9],
    ['Ají en pasta', 'Condimentos', 2100, 5], ['Merkén 100 g', 'Condimentos', 3400, 6], ['Aceite de oliva 500 ml', 'Condimentos', 6900, 9],
    ['Alfajor de manjar', 'Dulces', 900, 8], ['Chocolate amargo 100 g', 'Dulces', 2600, 9], ['Mermelada de mora', 'Dulces', 3100, 6],
    ['Queso mantecoso 1 kg', 'Lácteos', 9800, 13], ['Yogur natural 1 kg', 'Lácteos', 2900, 8], ['Mantequilla 250 g', 'Lácteos', 2700, 7],
    ['Fideos espirales 400 g', 'Granos', 1200, 9], ['Arroz grado 1, 1 kg', 'Granos', 1600, 11], ['Avena 800 g', 'Granos', 2300, 6],
    ['Salmón ahumado 200 g', 'Pescados', 8900, 8], ['Choritos en conserva', 'Pescados', 2400, 6], ['Atún al agua', 'Pescados', 1700, 9],
  ].map(([Producto, Categoria, precio, peso], indice) => ({ ProductoID: indice + 1, Producto, Categoria, precio, peso }));

  const empleados = [
    ['Paz', 'Olivares', 'Ejecutiva de ventas', 10], ['Hernán', 'Cubillos', 'Ejecutivo de ventas', 7], ['Rocío', 'Maturana', 'Ejecutiva de ventas', 12],
    ['Iván', 'Lagos', 'Vendedor en terreno', 6], ['Teresa', 'Fuenzalida', 'Jefa de ventas', 9], ['Marcelo', 'Quiroz', 'Vendedor en terreno', 5],
  ].map(([Nombre, Apellido, Cargo, peso], indice) => ({ EmpleadoID: indice + 1, Nombre, Apellido, Cargo, peso }));

  const territorios = [
    ['Iquique', 'Norte', 5], ['Antofagasta', 'Norte', 7], ['La Serena', 'Norte', 5], ['Valparaíso', 'Centro', 9], ['Santiago', 'Centro', 18],
    ['Rancagua', 'Centro', 6], ['Talca', 'Sur', 7], ['Concepción', 'Sur', 10], ['Temuco', 'Sur', 8], ['Puerto Montt', 'Austral', 6], ['Punta Arenas', 'Austral', 4],
  ].map(([Territorio, REGION, peso], indice) => ({ TerritorioID: String(1000 + indice * 7), Territorio, REGION, peso }));

  const nombresDeMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const temporada = [0.82, 0.74, 0.92, 0.95, 0.98, 1.0, 1.04, 1.02, 1.28, 1.05, 1.12, 1.46];
  const tiempos = [];
  const ordenes = [];
  for (const [posicion, ANIO] of [2021, 2022, 2023].entries()) {
    for (let MES = 1; MES <= 12; MES += 1) {
      const diasDelMes = new Date(ANIO, MES, 0).getDate();
      const cantidadDeOrdenes = Math.round(135 * temporada[MES - 1] * (1 + posicion * 0.17) * (0.92 + azar() * 0.16));
      const diasUsados = new Map();
      for (let numero = 0; numero < cantidadDeOrdenes; numero += 1) {
        const DIA = 1 + Math.floor(azar() * diasDelMes);
        if (!diasUsados.has(DIA)) {
          diasUsados.set(DIA, tiempos.length + 1);
          tiempos.push({ ID_TIEMPO: tiempos.length + 1, DIA, MES, ANIO, meses: nombresDeMeses[MES - 1] });
        }
        const producto = elegirPorPeso(productos);
        ordenes.push({
          ID_ORDEN: ordenes.length + 1,
          ClienteID: elegirPorPeso(clientes).ClienteID,
          ProductoID: producto.ProductoID,
          EmpleadoID: elegirPorPeso(empleados).EmpleadoID,
          TerritorioID: elegirPorPeso(territorios).TerritorioID,
          ID_TIEMPO: diasUsados.get(DIA),
          PrecioUnitario: Math.round((producto.precio * (1 + posicion * 0.05)) / 10) * 10,
          Cantidad: 4 + Math.floor(azar() ** 1.7 * 70),
          Descuento: azar() < 0.62 ? 0 : [0.05, 0.1, 0.15, 0.2][Math.floor(azar() * 4)],
        });
      }
    }
  }
  return { clientes, productos, empleados, territorios, tiempos, ordenes, nombresDeMeses };
})();

if (typeof module !== 'undefined') module.exports = modelo;
