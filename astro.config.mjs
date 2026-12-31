import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Para cambiar de alojamiento basta con definir SITIO_URL (y RUTA_BASE si no queda en la raíz).
const direccionDelSitio = process.env.SITIO_URL || 'https://alexsam86.github.io';
const rutaBase = process.env.RUTA_BASE || '/';

export default defineConfig({
  site: direccionDelSitio,
  base: rutaBase,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: (pagina) => !/\/cv\/$/.test(pagina) })],
});
