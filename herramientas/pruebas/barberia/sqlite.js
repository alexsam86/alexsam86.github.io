/** Da a SQLite en WebAssembly la misma forma que el módulo node:sqlite que usa el servidor de la agenda. */
import initSqlJs from 'sql.js/dist/sql-wasm-browser.js';

let motor = null;
export async function prepararSqlite(direccionDelMotor) {
  motor = await initSqlJs({ locateFile: () => direccionDelMotor });
}

export class DatabaseSync {
  constructor() {
    this.base = new motor.Database();
    this.preparadas = new Map();
  }

  exec(sentencias) { this.base.run(sentencias); }

  prepare(sentencia) {
    let preparada = this.preparadas.get(sentencia);
    if (!preparada) {
      preparada = this.base.prepare(sentencia);
      this.preparadas.set(sentencia, preparada);
    }
    const recorrer = (parametros, alLeer) => {
      preparada.bind(parametros);
      try {
        while (preparada.step()) if (alLeer(preparada.getAsObject()) === false) break;
      } finally {
        preparada.reset();
      }
    };
    return {
      all: (...parametros) => { const filas = []; recorrer(parametros, (fila) => { filas.push(fila); }); return filas; },
      get: (...parametros) => { let primera; recorrer(parametros, (fila) => { primera = fila; return false; }); return primera; },
      run: (...parametros) => {
        recorrer(parametros, () => {});
        return { changes: this.base.getRowsModified(), lastInsertRowid: this.leerUltimoIdentificador() };
      },
    };
  }

  leerUltimoIdentificador() {
    this.ultimo ??= this.base.prepare('SELECT last_insert_rowid()');
    this.ultimo.step();
    const [identificador] = this.ultimo.get();
    this.ultimo.reset();
    return identificador;
  }

  /** El archivo completo, para descargar un respaldo. Al exportar, el motor cierra las sentencias preparadas. */
  exportar() {
    const contenido = this.base.export();
    this.preparadas.clear();
    this.ultimo = undefined;
    this.base.run('PRAGMA foreign_keys = ON;');
    return contenido;
  }

  close() { this.base.close(); }
}
