/** Arma la versión de prueba de Agenda Barbería a partir del código del proyecto. Uso: node herramientas/pruebas/armar-barberia.mjs <carpeta barber> */
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.argv[2]) throw new Error('Falta la carpeta del proyecto barber.');
const carpetaDelProyecto = resolve(process.argv[2]);
const carpeta = join(dirname(fileURLToPath(import.meta.url)), 'barberia');
const raiz = join(carpeta, '..', '..', '..');
const carpetaDeSalida = join(raiz, 'public', 'demos', 'agenda-barberia');
mkdirSync(carpetaDeSalida, { recursive: true });

/** Lo único que cambia de la interfaz: a dónde van los pedidos, las descargas y los enlaces a WhatsApp. */
const CAMBIOS = {
  'estado.js': [
    ['respuesta = await fetch(', 'respuesta = await atenderPedido('],
    ['export class ErrorDeOperacion', "import { atenderPedido, prepararDescarga } from '@prueba/servidor.js';\nimport { CanalDePrueba, avisarEnlaceExterno, guardarArchivo } from '@prueba/navegador.js';\n\nexport class ErrorDeOperacion"],
    ["new EventSource('/api/avisos')", 'new CanalDePrueba()'],
    ['canal.readyState === EventSource.CLOSED', 'false'],
    [/export function descargar\(direccion\) \{[\s\S]*?\n\}/, 'export const descargar = async (direccion) => guardarArchivo(await prepararDescarga(direccion));'],
    ["window.open(direccion, '_blank', 'noopener');", 'avisarEnlaceExterno(direccion);'],
  ],
  'acceso.js': [["src: '/icono.png'", "src: 'icono.png'"]],
  'cobro.js': [
    ['src: `/comprobante/${identificador}`', 'src: crearDireccionDelComprobante(identificador)'],
    ['marco.src = `/comprobante/${identificador}`', 'marco.src = crearDireccionDelComprobante(identificador)'],
    [/^/, "import { crearDireccionDelComprobante } from '@prueba/servidor.js';\n"],
  ],
  'aplicacion.js': [
    ['async function abrirAplicacion()', 'export async function abrirAplicacion()'],
    ["history.replaceState(null, '', '/')", "history.replaceState(null, '', location.pathname)"],
  ],
};

const adaptar = {
  name: 'adaptar',
  setup(armado) {
    armado.onResolve({ filter: /^@servidor\// }, ({ path }) => ({ path: join(carpetaDelProyecto, 'servidor', path.slice(10)) }));
    armado.onResolve({ filter: /^@interfaz\// }, ({ path }) => ({ path: join(carpetaDelProyecto, 'interfaz', path.slice(10)) }));
    armado.onResolve({ filter: /^@prueba\// }, ({ path }) => ({ path: join(carpeta, path.slice(8)) }));
    armado.onResolve({ filter: /^\/librerias\// }, ({ path }) => ({ path: join(carpetaDelProyecto, 'interfaz', path) }));
    armado.onResolve({ filter: /^node:sqlite$/ }, () => ({ path: join(carpeta, 'sqlite.js') }));
    armado.onResolve({ filter: /\/claves$/ }, () => ({ path: join(carpeta, 'claves.js') }));
    armado.onLoad({ filter: /interfaz[\\/]modulos[\\/][a-z-]+\.js$/ }, ({ path }) => {
      let contenido = readFileSync(path, 'utf8');
      for (const [antes, despues] of CAMBIOS[path.split(/[\\/]/).at(-1)] ?? []) {
        const cambiado = contenido.replace(antes, () => despues);
        if (cambiado === contenido) throw new Error(`No se encontró en ${path}: ${antes}`);
        contenido = cambiado;
      }
      return { contents: contenido, loader: 'js' };
    });
  },
};

await build({
  entryPoints: [join(carpeta, 'entrada.js')], outfile: join(carpetaDeSalida, 'agenda.js'), bundle: true, format: 'esm', target: 'es2022',
  minify: true, legalComments: 'linked', plugins: [adaptar], logLevel: 'warning', external: ['fs', 'path', 'crypto'],
  // Los módulos del proyecto barber están fuera de esta carpeta y también usan estas dependencias.
  nodePaths: [join(raiz, 'node_modules')],
});
const hojas = ['base', 'agenda', 'pantallas', 'administracion', 'telefono'].map((nombre) => readFileSync(join(carpetaDelProyecto, 'interfaz', 'estilos', `${nombre}.css`), 'utf8'));
writeFileSync(join(carpetaDeSalida, 'estilos.css'), [...hojas, readFileSync(join(carpeta, 'barra.css'), 'utf8')].join('\n').replace("url('/fuentes/", "url('../fuentes/"));
copyFileSync(join(carpeta, 'index.html'), join(carpetaDeSalida, 'index.html'));
copyFileSync(join(carpetaDelProyecto, 'interfaz', 'icono.png'), join(carpetaDeSalida, 'icono.png'));
copyFileSync(join(raiz, 'node_modules', 'sql.js', 'dist', 'sql-wasm-browser.wasm'), join(carpetaDeSalida, 'sqlite.wasm'));
const licencias = [
  `sql.js\n\n${readFileSync(join(raiz, 'node_modules', 'sql.js', 'LICENSE'), 'utf8')}`,
  'QR Code Generator for JavaScript\n\nCopyright (c) 2009 Kazuhiko Arase\nLicensed under the MIT license: http://www.opensource.org/licenses/mit-license.php',
];
writeFileSync(join(carpetaDeSalida, 'LICENCIAS.txt'), `${licencias.join('\n\n----------\n\n')}\n`);
