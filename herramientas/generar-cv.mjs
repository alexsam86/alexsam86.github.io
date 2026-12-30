/**
 * Convierte las páginas /cv/ y /en/cv/ en los PDF que se descargan desde el portafolio.
 * Usa el Chrome o el Edge que ya está instalado. Ejecutar después de `npm run build`.
 */
import { createServer } from 'node:http';
import { readFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ejecutar = promisify(execFile);
const carpetaDelProyecto = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const carpetaCompilada = path.join(carpetaDelProyecto, 'dist');
const documentos = [
  { pagina: 'cv', archivo: 'Sammy-Alayoubi-CV.pdf' },
  { pagina: 'en/cv', archivo: 'Sammy-Alayoubi-CV-English.pdf' },
];
const tiposDeArchivo = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

const navegadoresPosibles = [
  process.env.NAVEGADOR,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const navegador = navegadoresPosibles.find((candidato) => existsSync(candidato));

if (!navegador) {
  console.error('No encontré Chrome ni Edge. Indica dónde está con la variable NAVEGADOR.');
  process.exit(1);
}
if (!existsSync(path.join(carpetaCompilada, 'cv', 'index.html'))) {
  console.error('Primero compila el sitio con: npm run build');
  process.exit(1);
}

const servidor = createServer(async (pedido, respuesta) => {
  const ruta = decodeURIComponent(new URL(pedido.url, 'http://localhost').pathname);
  const archivo = path.join(carpetaCompilada, ruta.endsWith('/') ? `${ruta}index.html` : ruta);
  try {
    if (!archivo.startsWith(carpetaCompilada)) throw new Error('Fuera de la carpeta');
    const contenido = await readFile(archivo);
    respuesta.writeHead(200, { 'content-type': tiposDeArchivo[path.extname(archivo)] ?? 'application/octet-stream' });
    respuesta.end(contenido);
  } catch {
    respuesta.writeHead(404).end();
  }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const { port: puerto } = servidor.address();

await mkdir(path.join(carpetaDelProyecto, 'public', 'cv'), { recursive: true });
for (const documento of documentos) {
  const destino = path.join(carpetaDelProyecto, 'public', 'cv', documento.archivo);
  await ejecutar(navegador, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=4000',
    ...(process.platform === 'linux' ? ['--no-sandbox'] : []),
    `--print-to-pdf=${destino}`, `http://127.0.0.1:${puerto}/${documento.pagina}/`,
  ]);
  await mkdir(path.join(carpetaCompilada, 'cv'), { recursive: true });
  await copyFile(destino, path.join(carpetaCompilada, 'cv', documento.archivo));
  console.log(`Listo: public/cv/${documento.archivo}`);
}
servidor.close();
