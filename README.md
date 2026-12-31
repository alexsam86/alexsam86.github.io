# Portafolio de Sammy Alayoubi

Sitio en español e inglés hecho con [Astro](https://astro.build) y TypeScript. Se compila a páginas estáticas, así que funciona en cualquier alojamiento.

## Trabajar en él

Necesitas Node 22.23.4 o más nuevo (o Node 24).

    npm install
    npm run dev        lo abre en http://localhost:4321
    npm run revisar    busca errores de tipos y de contenido
    npm run build      lo compila en dist/
    npm run ver        muestra lo compilado

## Cambiar el contenido

| Quiero cambiar | Dónde |
|---|---|
| Un proyecto | `src/contenido/proyectos/`, un archivo por proyecto |
| Las capturas | `src/imagenes/`, y su nombre en el archivo del proyecto |
| Contacto, experiencia, estudios y habilidades | `src/datos/perfil.ts` |
| Textos de botones y títulos | `src/datos/textos.ts` |
| Colores y tamaños generales | inicio de `src/estilos/global.css` |

**Agregar un proyecto:** copia un archivo de `src/contenido/proyectos/`, cámbiale el nombre (será su dirección) y completa los dos idiomas. `orden` decide su lugar en el mosaico, que está pensado para nueve fichas. Al agrandar una ficha se leen las dos primeras `herramientas` (en el teléfono, las cuatro primeras). Si falta un texto, la compilación avisa cuál.

**Actualizar el CV:** sale de los mismos datos. Después de cambiar `perfil.ts`:

    npm run build
    npm run cv

Usa el Chrome o el Edge instalado y deja los PDF en `public/cv/`.

## Las demostraciones

Están en `public/demos/` y se publican con el sitio.

| Carpeta | De dónde sale |
|---|---|
| `kentfoods`, `creador-de-dialogos`, `mapa-de-sismos`, `tupractica`, `autobuscador`, `control-pc` | Se editan ahí mismo, son HTML, CSS y JavaScript |
| `agenda-barberia` | Se arma desde el proyecto `barber`: `node herramientas/pruebas/armar-barberia.mjs ..\barber` |
| `iced-island` | Se arma desde `herramientas/pruebas/isla`: `node herramientas/pruebas/armar-isla.mjs` |
| `tienda-de-computadores` | Se compila desde `proyectos-mejorados/tienda-de-computadores` (ver su README) |

Todas usan datos inventados y guardan todo en la memoria de la pestaña.

`proyectos-mejorados/` guarda el código de las versiones nuevas de la tienda, AutoBuscador y TuPráctica. Está en `.gitignore`: no se publica hasta que tú lo decidas.

## Publicar en GitHub Pages

1. Copia `despliegue/publicar-en-github.yml` en `.github/workflows/publicar.yml`, si todavía no está ahí.
2. Crea un repositorio público llamado `alexsam86.github.io`.
3. En **Settings > Pages > Source**, elige **GitHub Actions**.
4. Sube esta carpeta a la rama `main`. Desde entonces, cada cambio que subas se publica solo.

## Pasarlo a Railway

En un proyecto de Railway, elige **Create > Website** y conecta el repositorio. Detecta que es estático y lo publica sin contenedor. Agrega la variable `SITIO_URL` con la dirección final, por ejemplo `https://sammyalayoubi.cl`, para que los enlaces al compartir queden bien.

## Pasarlo a un VPS

Con Docker instalado y el dominio apuntando al servidor:

    cd despliegue
    echo "DOMINIO=midominio.cl" > .env
    docker compose up -d --build

Caddy consigue y renueva el certificado solo.

## Agregar un servidor más adelante

Si algún día necesita un formulario o un panel, `npx astro add node` permite tener páginas que se ejecutan en el servidor. Las actuales pueden seguir siendo estáticas.

## Variables

| Variable | Para qué | Si falta |
|---|---|---|
| `SITIO_URL` | Dirección pública del sitio | `https://alexsam86.github.io` |
| `RUTA_BASE` | Subcarpeta donde queda publicado | `/` |

## Créditos

Contornos del mapa de sismos: Natural Earth. Mapa: Leaflet. Datos: USGS. Tipografía: Archivo.
