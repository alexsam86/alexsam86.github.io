/** En la prueba no hay contraseñas de verdad: todo vive en la memoria de esta pestaña y se borra al cerrarla. */
export const LARGO_MINIMO_DE_CLAVE = 8;
export const crearHuella = async (clave) => `prueba:${clave}`;
export const comprobarClave = async (clave, huellaGuardada) => huellaGuardada === `prueba:${clave}`;
export const crearSecreto = () => crypto.randomUUID?.() ?? String(Math.random()).slice(2);
export const resumirSecreto = (secreto) => String(secreto);
