/** Cada pantalla recibe los datos ya calculados y devuelve su HTML, con la misma estructura que las plantillas de Django. */
import { ESTADOS, MODALIDADES, ORDENES, REGIONES, contarVacantesLibres, estaVigente, habilidades } from './reglas.js';

const REEMPLAZOS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Texto escrito por una persona: se protege antes de ponerlo en la página. */
export const texto = (valor) => String(valor ?? '').replace(/[&<>"']/g, (signo) => REEMPLAZOS[signo]);
const si = (condicion, contenido) => (condicion ? contenido() : '');
const plural = (cantidad, uno, varios) => (cantidad === 1 ? uno : varios);
const pesos = (valor) => `$${valor.toLocaleString('es-CL')}`;
const fechaCorta = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long' });
const escribirDia = (fecha) => fechaCorta.format(typeof fecha === 'string' ? new Date(`${fecha}T12:00`) : fecha);
const parrafos = (contenido) => texto(contenido).split(/\n{2,}/).map((parrafo) => `<p>${parrafo.replaceAll('\n', '<br>')}</p>`).join('');
const enMinuscula = (contenido) => texto(contenido.toLowerCase());

const iniciales = (nombre) => {
  const conMayuscula = nombre.split(/\s+/).filter((palabra) => palabra && palabra[0] !== palabra[0].toLowerCase());
  return texto((conMayuscula.length ? conMayuscula : [nombre]).slice(0, 2).map((palabra) => palabra[0]).join(''));
};
const inicial = (nombre) => `<span class="inicial" aria-hidden="true">${iniciales(nombre)}</span>`;
const etiquetas = (lista) => `<ul class="etiquetas">${lista.map((habilidad) => `<li>${texto(habilidad)}</li>`).join('')}</ul>`;

const casillas = (calce, laTiene, leFalta) => [
  ...calce.tiene.map((habilidad) => `<li class="tiene" title="${texto(habilidad)}: ${laTiene}"><span>${texto(habilidad)}<span class="oculto">, ${laTiene}</span></span></li>`),
  ...calce.falta.map((habilidad) => `<li class="falta" title="${texto(habilidad)}: ${leFalta}"><span>${texto(habilidad)}<span class="oculto">, ${leFalta}</span></span></li>`),
].join('');

const barraDeCalce = (calce, conNombres = false) => `
  <div class="calce${conNombres ? ' con-nombres' : ''}">
    <p><strong>${calce.porcentaje}%</strong> ${calce.falta.length ? `calce, te ${plural(calce.falta.length, 'falta', 'faltan')} ${calce.falta.length}` : 'calce, tienes todo'}</p>
    <ul>${casillas(calce, 'la tienes', 'te falta')}</ul>
  </div>`;

const opciones = (posibles, elegida) =>
  Object.entries(posibles).map(([valor, nombre]) => `<option value="${valor}"${valor === elegida ? ' selected' : ''}>${texto(nombre)}</option>`).join('');

function campo({ nombre, titulo, valor = '', error = '', ayuda = '', completo = false, tipo = 'text', lista = null, filas = 0, atributos = '' }) {
  const comunes = `id="campo-${nombre}" name="${nombre}"${error ? ` aria-invalid="true" aria-describedby="error-${nombre}"` : ''} ${atributos}`;
  const control = lista ? `<select ${comunes}>${opciones(lista, valor)}</select>`
    : filas ? `<textarea ${comunes} rows="${filas}">${texto(valor)}</textarea>`
      : `<input type="${tipo}" ${comunes}${tipo === 'file' ? '' : ` value="${texto(valor)}"`}>`;
  return `<div class="campo${completo ? ' completo' : ''}"><label for="campo-${nombre}">${titulo}</label>${control}
    ${ayuda && !error ? `<small>${ayuda}</small>` : ''}${error ? `<small class="error" id="error-${nombre}">${texto(error)}</small>` : ''}</div>`;
}

const eleccionDeHabilidades = ({ titulo, nota, elegidas, error }) => `
  <fieldset class="completo habilidades">
    <legend>${titulo}</legend>
    <p class="nota">${nota}</p>
    <div>${habilidades.map((habilidad) => `<label><input type="checkbox" name="habilidades" value="${texto(habilidad)}"${elegidas.includes(habilidad) ? ' checked' : ''}><span>${texto(habilidad)}</span></label>`).join('')}</div>
    ${error ? `<small class="error">${texto(error)}</small>` : ''}
  </fieldset>`;

const vacio = (titulo, explicacion, boton = '') => `<div class="vacio"><h2>${titulo}</h2><p>${explicacion}</p>${boton}</div>`;
const mensaje = (aviso) => `<p class="aviso ${aviso.tipo}">${texto(aviso.texto)}${si(aviso.correo, () => ' <button class="enlace" type="button" data-ver-correo>Ver el correo que se envía</button>')}</p>`;

export function cabecera({ ruta, cuenta, tipo }) {
  const enlace = (direccion, nombre) => `<a href="#/${direccion}"${ruta === direccion ? ' aria-current="page"' : ''}>${nombre}</a>`;
  const propios = { estudiante: enlace('mis-postulaciones', 'Mis postulaciones') + enlace('perfil', 'Mi perfil'), empresa: enlace('empresa', 'Mis anuncios') };
  return `
    <nav aria-label="Principal">${enlace('practicas', 'Prácticas')}${propios[tipo] ?? ''}</nav>
    <div class="cuenta">${cuenta
    ? `<span>${texto(tipo === 'empresa' ? cuenta.nombre : `${cuenta.nombre} ${cuenta.apellido}`)}</span><button class="enlace" type="button" data-salir>Salir</button>`
    : '<a href="#/entrar">Entrar</a><a class="boton" href="#/registro/estudiante">Crear cuenta</a>'}</div>`;
}

export const avisos = (lista) => (lista.length ? `<div class="ancho avisos" role="status">${lista.map(mensaje).join('')}</div>` : '');

const tarjetaDeAnuncio = ({ anuncio, calce, yaPostulo }) => `
  <article class="anuncio">
    ${inicial(anuncio.empresa.nombre)}
    <div class="texto">
      <h3><a href="#/practicas/${anuncio.identificador}">${texto(anuncio.titulo)}</a></h3>
      <p>${texto(anuncio.empresa.nombre)}</p>
      <p class="datos">${MODALIDADES[anuncio.modalidad]}${anuncio.modalidad === 'remota' ? '' : ` en ${REGIONES[anuncio.region]}`}, ${anuncio.horas} horas${si(anuncio.pagoMensual, () => `, <b>${pesos(anuncio.pagoMensual)} al mes</b>`)}</p>
    </div>
    <div class="lado">${si(yaPostulo, () => '<span class="estado pendiente">Ya postulaste</span>')}${calce ? barraDeCalce(calce) : etiquetas(anuncio.habilidades.slice(0, 4))}</div>
  </article>`;

export const inicio = ({ recientes, total, ejemplo, calceDeEjemplo }) => `
  <section class="portada"><div class="ancho">
    <div>
      <h1>Busca tu práctica por lo que ya sabes hacer</h1>
      <p>Marca tus habilidades una vez. Cada anuncio te muestra cuáles tienes y cuáles te faltan, antes de postular.</p>
      <form data-formulario="buscar" role="search">
        <label class="oculto" for="buscar">Buscar prácticas</label>
        <input id="buscar" type="search" name="texto" placeholder="Django, soporte, datos…">
        <button class="boton claro">Buscar prácticas</button>
      </form>
      <p class="empresas">¿Buscas practicantes? <a href="#/registro/empresa">Publica un anuncio</a></p>
    </div>
    ${si(ejemplo, () => `<div class="muestra"><h2>${texto(ejemplo.titulo)}</h2><p>${texto(ejemplo.empresa.nombre)}, ${enMinuscula(MODALIDADES[ejemplo.modalidad])}</p>${barraDeCalce(calceDeEjemplo, true)}</div>`)}
  </div></section>
  <section class="ancho seccion">
    <div class="titulo"><h2>Publicadas hace poco</h2><a href="#/practicas">Ver las ${total} abiertas</a></div>
    <div class="lista">${recientes.map(tarjetaDeAnuncio).join('')}</div>
  </section>`;

export const anuncios = ({ encontrados, filtros, orden, sinHabilidades, hayFiltros }) => `
  <div class="ancho seccion">
    <h1>Prácticas abiertas</h1>
    ${si(sinHabilidades, () => '<p class="aviso">Marca tus habilidades en <a href="#/perfil">tu perfil</a> y verás qué tan bien calzas con cada práctica.</p>')}
    <input class="oculto" type="checkbox" id="ver-filtros"><label class="boton secundario ver-filtros" for="ver-filtros">Filtrar y ordenar</label>
    <div class="con-filtros">
      <form class="filtros" data-formulario="filtrar">
        ${campo({ nombre: 'texto', titulo: 'Buscar', valor: filtros.texto, tipo: 'search', atributos: 'placeholder="Cargo, empresa o habilidad"' })}
        ${campo({ nombre: 'region', titulo: 'Región', valor: filtros.region, lista: { '': 'Todo Chile', ...REGIONES } })}
        <fieldset><legend>Modalidad</legend>${Object.entries(MODALIDADES).map(([valor, nombre]) => `<label class="casilla"><input type="checkbox" name="modalidad" value="${valor}"${filtros.modalidad.includes(valor) ? ' checked' : ''}> ${nombre}</label>`).join('')}</fieldset>
        <label class="casilla"><input type="checkbox" name="pagada"${filtros.pagada ? ' checked' : ''}> Solo pagadas</label>
        ${campo({ nombre: 'orden', titulo: 'Ordenar por', valor: orden, lista: ORDENES })}
        <div class="botones"><button class="boton">Aplicar</button>${si(hayFiltros, () => '<a href="#/practicas">Quitar filtros</a>')}</div>
      </form>
      <div>
        <p class="cuenta-de-resultados">${encontrados.length} ${plural(encontrados.length, 'práctica', 'prácticas')}</p>
        <div class="lista">${encontrados.map(tarjetaDeAnuncio).join('') || vacio('No hay prácticas con esos filtros', 'Prueba con otra región o quita la modalidad.', '<a class="boton" href="#/practicas">Ver todas</a>')}</div>
      </div>
    </div>
  </div>`;

function accionesDelAnuncio({ anuncio, postulacion, tipo, esMio, cuenta }) {
  if (postulacion) {
    return `<p class="aviso">Postulaste el ${escribirDia(postulacion.fecha)}. Estado: <b>${enMinuscula(ESTADOS[postulacion.estado])}</b>.</p><a class="boton secundario" href="#/mis-postulaciones">Ver mis postulaciones</a>`;
  }
  if (esMio) return `<a class="boton" href="#/empresa/${anuncio.identificador}">Ver postulantes</a>`;
  if (!estaVigente(anuncio)) return '<p class="aviso">Este anuncio ya cerró.</p>';
  if (tipo === 'estudiante') {
    return `<form data-formulario="postular" data-anuncio="${anuncio.identificador}">
      ${campo({ nombre: 'mensaje', titulo: 'Mensaje para la empresa (opcional)', filas: 4, atributos: 'maxlength="600" placeholder="Por qué te interesa y cuándo puedes empezar"' })}
      <p class="nota">${cuenta.curriculum ? 'Va con el currículum de tu perfil.' : 'Todavía no subes tu currículum. <a href="#/perfil">Súbelo en tu perfil</a>.'}</p>
      <button class="boton">Postular</button></form>`;
  }
  if (!tipo) return '<a class="boton" href="#/entrar">Entrar para postular</a><p class="nota">¿No tienes cuenta? <a href="#/registro/estudiante">Créala aquí</a>.</p>';
  return '';
}

export const detalle = (datos) => {
  const { anuncio, calce } = datos;
  const dato = (nombre, valor) => `<div><dt>${nombre}</dt><dd>${valor}</dd></div>`;
  return `
  <div class="ancho seccion detalle">
    <article>
      <a class="volver" href="#/practicas">Todas las prácticas</a>
      <h1>${texto(anuncio.titulo)}</h1>
      <p class="empresa">${inicial(anuncio.empresa.nombre)}${texto(anuncio.empresa.nombre)}, ${enMinuscula(anuncio.empresa.rubro)}</p>
      <dl class="condiciones">
        ${dato('Modalidad', MODALIDADES[anuncio.modalidad])}${dato('Región', REGIONES[anuncio.region])}${dato('Duración', `${anuncio.horas} horas`)}
        ${dato('Pago', anuncio.pagoMensual ? `${pesos(anuncio.pagoMensual)} al mes` : 'No pagada')}${dato('Vacantes', anuncio.vacantes)}${dato('Cierra', escribirDia(anuncio.fechaCierre))}
      </dl>
      <h2>Qué harás</h2><div class="prosa">${parrafos(anuncio.descripcion)}</div>
      ${si(anuncio.empresa.descripcion, () => `<h2>Sobre ${texto(anuncio.empresa.nombre)}</h2><div class="prosa">${parrafos(anuncio.empresa.descripcion)}</div>`)}
    </article>
    <aside class="tarjeta">
      ${calce ? `<h2>Tu calce con esta práctica</h2>${barraDeCalce(calce, true)}` : `<h2>Lo que piden</h2>${etiquetas(anuncio.habilidades)}`}
      ${accionesDelAnuncio(datos)}
    </aside>
  </div>`;
};

export const misPostulaciones = ({ postulaciones }) => `
  <div class="ancho seccion"><h1>Mis postulaciones</h1><div class="lista">${postulaciones.map((postulacion) => `
    <article class="anuncio">
      ${inicial(postulacion.anuncio.empresa.nombre)}
      <div class="texto">
        <h3><a href="#/practicas/${postulacion.anuncio.identificador}">${texto(postulacion.anuncio.titulo)}</a></h3>
        <p>${texto(postulacion.anuncio.empresa.nombre)}</p>
        <p class="datos">Postulaste el ${escribirDia(postulacion.fecha)} con ${postulacion.compatibilidad}% de calce${si(postulacion.fechaRespuesta, () => `. Respondieron el ${escribirDia(postulacion.fechaRespuesta)}`)}.</p>
      </div>
      <div class="lado"><span class="estado ${postulacion.estado}">${ESTADOS[postulacion.estado]}</span></div>
    </article>`).join('') || vacio('Todavía no postulas a ninguna', 'Aquí verás en qué va cada una y cuándo respondieron.', '<a class="boton" href="#/practicas">Buscar prácticas</a>')}</div></div>`;

export const perfil = ({ datos, errores = {}, curriculum }) => `
  <div class="ancho seccion angosto"><h1>Mi perfil</h1>
    <form class="tarjeta formulario" data-formulario="perfil" novalidate>
      ${eleccionDeHabilidades({ titulo: 'Lo que sabes hacer', nota: 'Marca solo lo que podrías explicar en una entrevista. Con esto se calcula tu calce.', elegidas: datos.habilidades })}
      ${campo({ nombre: 'carrera', titulo: 'Carrera', valor: datos.carrera, error: errores.carrera })}
      ${campo({ nombre: 'institucion', titulo: 'Institución', valor: datos.institucion, error: errores.institucion })}
      ${campo({ nombre: 'region', titulo: 'Región', valor: datos.region, lista: REGIONES })}
      ${campo({ nombre: 'curriculum', titulo: 'Currículum en PDF', tipo: 'file', error: errores.curriculum, atributos: 'accept="application/pdf"', ayuda: `${curriculum ? `Guardado: ${texto(curriculum)}. ` : ''}En la prueba el archivo no sale de tu equipo.` })}
      ${campo({ nombre: 'presentacion', titulo: 'Presentación', valor: datos.presentacion, filas: 4, completo: true, error: errores.presentacion })}
      <div class="completo botones"><button class="boton">Guardar perfil</button></div>
    </form></div>`;

export const panelDeEmpresa = ({ propios }) => `
  <div class="ancho seccion">
    <div class="titulo"><h1>Mis anuncios</h1><a class="boton" href="#/empresa/nuevo">Publicar una práctica</a></div>
    ${propios.length === 0 ? vacio('Publica tu primera práctica', 'Elige las habilidades que necesitas y los postulantes llegarán ordenados por calce.', '<a class="boton" href="#/empresa/nuevo">Publicar una práctica</a>') : `
    <div class="tabla"><table>
      <thead><tr><th>Práctica</th><th class="numero">Por revisar</th><th class="numero">Postulantes</th><th class="numero">Vacantes</th><th>Cierra</th><th><span class="oculto">Acciones</span></th></tr></thead>
      <tbody>${propios.map(({ anuncio, total, pendientes, aprobadas }) => `
        <tr>
          <td><a class="principal" href="#/empresa/${anuncio.identificador}">${texto(anuncio.titulo)}</a>${estaVigente(anuncio) ? '' : ' <span class="estado rechazada">Cerrado</span>'}</td>
          <td class="numero">${pendientes ? `<span class="por-revisar">${pendientes}</span>` : 0}</td>
          <td class="numero">${total}</td><td class="numero">${aprobadas} de ${anuncio.vacantes}</td><td>${escribirDia(anuncio.fechaCierre)}</td>
          <td class="acciones"><a href="#/empresa/${anuncio.identificador}/editar">Editar</a><button class="enlace" type="button" data-apertura="${anuncio.identificador}">${anuncio.abierto ? 'Cerrar' : 'Reabrir'}</button></td>
        </tr>`).join('')}</tbody>
    </table></div>`}
  </div>`;

export const formularioDeAnuncio = ({ datos, errores = {}, identificador = null }) => `
  <div class="ancho seccion angosto">
    <a class="volver" href="#/empresa">Mis anuncios</a>
    <h1>${identificador ? 'Editar anuncio' : 'Publicar una práctica'}</h1>
    <form class="tarjeta formulario" data-formulario="anuncio" data-anuncio="${identificador ?? ''}" novalidate>
      ${campo({ nombre: 'titulo', titulo: 'Título', valor: datos.titulo, error: errores.titulo, completo: true })}
      ${eleccionDeHabilidades({ titulo: 'Qué tiene que saber', nota: 'Elige hasta 8. Quien postule verá cuáles tiene y cuáles le faltan.', elegidas: datos.habilidades, error: errores.habilidades })}
      ${campo({ nombre: 'descripcion', titulo: 'Descripción', valor: datos.descripcion, error: errores.descripcion, filas: 6, completo: true })}
      ${campo({ nombre: 'modalidad', titulo: 'Modalidad', valor: datos.modalidad, lista: MODALIDADES })}
      ${campo({ nombre: 'region', titulo: 'Región', valor: datos.region, lista: REGIONES })}
      ${campo({ nombre: 'horas', titulo: 'Horas de práctica', valor: datos.horas, error: errores.horas, tipo: 'number' })}
      ${campo({ nombre: 'vacantes', titulo: 'Vacantes', valor: datos.vacantes, error: errores.vacantes, tipo: 'number' })}
      ${campo({ nombre: 'pagoMensual', titulo: 'Pago mensual', valor: datos.pagoMensual, error: errores.pagoMensual, tipo: 'number', ayuda: 'En pesos. Deja 0 si no es pagada.' })}
      ${campo({ nombre: 'fechaCierre', titulo: 'Fecha de cierre', valor: datos.fechaCierre, error: errores.fechaCierre, tipo: 'date' })}
      <div class="completo botones"><button class="boton">${identificador ? 'Guardar cambios' : 'Publicar práctica'}</button></div>
    </form>
  </div>`;

export const postulantes = ({ anuncio, recibidas }) => {
  const pendientes = recibidas.filter(({ postulacion }) => postulacion.estado === 'pendiente').length;
  return `
  <div class="ancho seccion">
    <a class="volver" href="#/empresa">Mis anuncios</a>
    <div class="titulo"><h1>${texto(anuncio.titulo)}</h1><a class="boton secundario" href="#/empresa/${anuncio.identificador}/editar">Editar anuncio</a></div>
    <p class="resumen">${si(recibidas.length, () => `${recibidas.length} ${plural(recibidas.length, 'postulante', 'postulantes')}, ${pendientes} por revisar. `)}${contarVacantesLibres(anuncio)} de ${anuncio.vacantes} ${plural(anuncio.vacantes, 'vacante libre', 'vacantes libres')}.</p>
    <div class="lista">${recibidas.map(({ postulacion, calce }) => `
      <article class="postulante">
        <div class="persona">
          <h2>${texto(postulacion.estudiante.nombre)} ${texto(postulacion.estudiante.apellido)}</h2>
          <p>${texto(postulacion.estudiante.carrera)}, ${texto(postulacion.estudiante.institucion)}</p>
          ${si(postulacion.mensaje, () => `<blockquote>${texto(postulacion.mensaje)}</blockquote>`)}
        </div>
        <div class="calce con-nombres"><p><strong>${postulacion.compatibilidad}%</strong> calce al postular</p><ul>${casillas(calce, 'la tiene', 'le falta')}</ul></div>
        <div class="respuesta">${postulacion.estado === 'pendiente'
    ? `<form data-formulario="responder" data-postulacion="${postulacion.identificador}"><button class="boton" value="aprobada">Aprobar</button><button class="boton secundario" value="rechazada">Rechazar</button></form>`
    : `<span class="estado ${postulacion.estado}">${ESTADOS[postulacion.estado]}</span>`}</div>
      </article>`).join('') || vacio('Todavía no hay postulantes', 'Te avisaremos por correo cuando llegue el primero.')}</div>
  </div>`;
};

export const entrar = () => `
  <div class="ancho seccion acceso"><h1>Entrar</h1>
    <div class="tarjeta formulario una">
      <p>En esta prueba no hay contraseñas. Elige con qué cuenta inventada quieres entrar.</p>
      <button class="boton" type="button" data-entrar="estudiante">Entrar como estudiante</button>
      <button class="boton secundario" type="button" data-entrar="empresa">Entrar como empresa</button>
    </div>
    <p>¿No tienes cuenta? <a href="#/registro/estudiante">Soy estudiante</a> o <a href="#/registro/empresa">soy empresa</a>.</p>
  </div>`;

export const registro = ({ tipo, datos, errores = {} }) => {
  const llenar = (nombre, titulo, extras = {}) => campo({ nombre, titulo, valor: datos[nombre], error: errores[nombre], ...extras });
  return `
  <div class="ancho seccion acceso ancha"><h1>Crear cuenta</h1>
    <nav class="tipos" aria-label="Tipo de cuenta">
      <a href="#/registro/estudiante"${tipo === 'estudiante' ? ' aria-current="page"' : ''}>Busco práctica</a>
      <a href="#/registro/empresa"${tipo === 'empresa' ? ' aria-current="page"' : ''}>Ofrezco prácticas</a>
    </nav>
    <form class="tarjeta formulario" data-formulario="registro" data-tipo="${tipo}" novalidate>
      ${llenar('nombre', 'Nombre')}${llenar('apellido', 'Apellido')}${llenar('correo', 'Correo', { tipo: 'email', completo: true, ayuda: 'No se envía a ninguna parte: la cuenta dura hasta que recargues la página.' })}
      ${tipo === 'estudiante' ? llenar('carrera', 'Carrera') + llenar('institucion', 'Institución') : llenar('nombreEmpresa', 'Nombre de la empresa', { completo: true }) + llenar('rubro', 'Rubro')}
      ${llenar('region', 'Región', { lista: REGIONES })}
      <div class="completo botones"><button class="boton">Crear cuenta</button></div>
    </form>
    <p>¿Ya tienes una? <a href="#/entrar">Entrar</a></p>
  </div>`;
};

export const noExiste = () => `<div class="ancho seccion">${vacio('Esa página no existe', 'Puede que el anuncio se haya borrado al recargar la prueba.', '<a class="boton" href="#/practicas">Ver las prácticas</a>')}</div>`;

export function correo({ para, asunto, clase, postulacion }) {
  const { anuncio, estudiante } = postulacion;
  const cuerpo = clase === 'recibida'
    ? `<p>Calza en un ${postulacion.compatibilidad}% con lo que pide el anuncio. Estudia ${texto(estudiante.carrera)} en ${texto(estudiante.institucion)}.</p>
       ${si(postulacion.mensaje, () => `<blockquote>${texto(postulacion.mensaje)}</blockquote>`)}<p>Entra a TuPráctica, abre «Mis anuncios» y responde desde ahí.</p>`
    : `<p>Hola, ${texto(estudiante.nombre)}:</p><p>${postulacion.estado === 'aprobada'
      ? `${texto(anuncio.empresa.nombre)} revisó tu perfil y quiere que hagas tu práctica con ellos. Te escribirán a este mismo correo para coordinar el inicio.`
      : `Esta vez ${texto(anuncio.empresa.nombre)} siguió con otra persona para ${texto(anuncio.titulo)}. Tu perfil sigue activo y puedes postular a otras prácticas abiertas.`}</p>
       <blockquote>${texto(anuncio.titulo)}<br>${MODALIDADES[anuncio.modalidad]}, ${REGIONES[anuncio.region]}, ${anuncio.horas} horas</blockquote>`;
  return `<p class="nota">Para ${texto(para)}. En la prueba no se envía de verdad.</p><div class="marca-del-correo">TuPráctica</div><h2>${texto(asunto)}</h2>${cuerpo}`;
}
