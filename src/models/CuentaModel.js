import { Cuenta } from '../domain/Cuenta.js';

export class CuentaModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  // El correo identifica la cuenta: si ya existe se reutiliza, si no se crea.
  async buscarOCrear(cuenta) {
    const [fila] = await this.#sql`
      INSERT INTO authentication.cuenta (correo, nombre, foto_url)
      VALUES (${cuenta.correo}, ${cuenta.nombre}, ${cuenta.fotoUrl})
      ON CONFLICT (correo) DO UPDATE
        SET nombre = EXCLUDED.nombre, foto_url = EXCLUDED.foto_url
      RETURNING id, correo, nombre, foto_url, creada_en`;
    return Cuenta.desdeFila(fila);
  }

  async buscarPorId(id) {
    const [fila] = await this.#sql`
      SELECT id, correo, nombre, foto_url, creada_en
      FROM authentication.cuenta WHERE id = ${id}`;
    return fila && Cuenta.desdeFila(fila);
  }
}
