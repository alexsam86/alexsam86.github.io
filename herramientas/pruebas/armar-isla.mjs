/** Arma la muestra de Iced Island en un solo archivo. Uso: node herramientas/pruebas/armar-isla.mjs */
import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const carpeta = join(dirname(fileURLToPath(import.meta.url)), 'isla');
const carpetaDeSalida = join(carpeta, '..', '..', '..', 'public', 'demos', 'iced-island');
mkdirSync(carpetaDeSalida, { recursive: true });
await build({ entryPoints: [join(carpeta, 'juego.js')], outfile: join(carpetaDeSalida, 'juego.js'), bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'linked', logLevel: 'warning' });
for (const archivo of ['index.html', 'estilos.css']) copyFileSync(join(carpeta, archivo), join(carpetaDeSalida, archivo));
