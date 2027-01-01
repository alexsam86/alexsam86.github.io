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
| Contacto, trabajos y habilidades | `src/datos/perfil.ts` |
| Los ramos de la carrera y qué hiciste en cada uno | `src/datos/carrera.ts` |
| Los trabajos chicos de "También hice" | `src/datos/menciones.ts` |
| Las áreas, tipos y lenguajes de los filtros | `src/datos/clasificacion.ts` |
| Los dibujos animados de las tarjetas | `src/componentes/Escena.astro` |
| Textos de botones y títulos | `src/datos/textos.ts` |
| Colores de día y de noche, tamaños y rebotes de las animaciones | inicio de `src/estilos/global.css` |
| Cuánto y cuándo crecen las tarjetas | inicio de `src/guiones/mosaico.ts` |
| Qué tan lento crecen | `--crecer`, en `src/componentes/FichaProyecto.astro` |

**Agregar un proyecto:** copia un archivo de `src/contenido/proyectos/`, cámbiale el nombre (será su dirección) y completa los dos idiomas. `orden` decide su lugar en el mosaico. `areas`, `tipos` y `lenguajes` son los que usan los filtros. Si su color es claro, `noche` lleva otro para el modo oscuro. Al agrandar una ficha se ven las cuatro primeras `herramientas`, y al pasar por cada una se lee la primera frase de su `para`. Si falta un texto, la compilación avisa cuál.

**Contar de dónde viene un proyecto:** su `historia` es una línea de tiempo que se ve en el detalle; el último paso es el de hoy. `antes` la resume en una frase y agrega el botón "Antes" en la ficha.

**Mencionar algo chico:** si no da para un proyecto, suma un bloque en `src/datos/menciones.ts`. Aparece bajo el mosaico y obedece a los mismos filtros.

**Agregar un trabajo:** suma un bloque al principio de `trabajos`, en `src/datos/perfil.ts`. Aparece solo en el carrusel, en la línea de tiempo y en el CV. Cada tarea y cada herramienta lleva un `relato`, que es lo que se lee al pasar por ella, y una `escena`, que es el dibujo que la acompaña. Para que una habilidad lo mencione, agrégalo a los `usos` de esa habilidad.

**Cambiar un ramo:** cada parada del mapa de estudios es un bloque de `src/datos/carrera.ts`. `proyecto` agrega el botón que abre ese proyecto, y `certificado` pone el nombre oficial del tramo, que también sale en el CV.

**Actualizar el CV:** sale de los mismos datos. Después de cambiar `perfil.ts`:

    npm run build
    npm run cv

Usa el Chrome o el Edge instalado y deja los PDF en `public/cv/`.

## Las demostraciones

Están en `public/demos/` y se publican con el sitio.

| Carpeta | De dónde sale |
|---|---|
| `monitor-de-bebes`, `kentfoods`, `creador-de-dialogos`, `mapa-de-sismos`, `tupractica`, `autobuscador`, `control-pc` | Se editan ahí mismo, son HTML, CSS y JavaScript |
| `agenda-barberia` | Se arma desde el proyecto `barber`: `node herramientas/pruebas/armar-barberia.mjs ..\barber` |
| `iced-island` | Se arma desde `herramientas/pruebas/isla`: `node herramientas/pruebas/armar-isla.mjs` |
| `tienda-de-computadores` | Se compila desde `proyectos-mejorados/tienda-de-computadores` (ver su README) |

Todas usan datos inventados y guardan todo en la memoria de la pestaña.

`proyectos-mejorados/` guarda el código de las versiones nuevas de la tienda, AutoBuscador y TuPráctica. Está en `.gitignore`: no se publica hasta que tú lo decidas.

## Modo oscuro

La página sigue al navegador hasta que alguien toca el botón del sol y la luna; desde ahí recuerda lo elegido (`src/guiones/tema.ts`). Todos los colores que cambian están en `html[data-tema='oscuro']`, en `src/estilos/global.css`. Al escribir un componente nuevo basta con usar esas variables.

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

El formulario de contacto usa FormSubmit, porque una página estática no puede mandar correos. Con un servidor propio basta cambiar `destinoDelFormulario` en `src/datos/perfil.ts`. `npx astro add node` permite tener páginas que se ejecutan en el servidor; las actuales pueden seguir siendo estáticas.

## Variables

| Variable | Para qué | Si falta |
|---|---|---|
| `SITIO_URL` | Dirección pública del sitio | `https://alexsam86.github.io` |
| `RUTA_BASE` | Subcarpeta donde queda publicado | `/` |

## Créditos

Contornos del mapa de sismos: Natural Earth. Mapa: Leaflet. Datos: USGS. Tipografía: Archivo.
