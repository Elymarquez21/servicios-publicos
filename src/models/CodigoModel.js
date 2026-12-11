// Códigos de un solo uso. En la base solo se guarda su hash.
export class CodigoModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  async guardar(codigoHash, cuentaId, minutos) {
    await this.#sql`
      INSERT INTO authentication.codigo_oauth (codigo_hash, cuenta_id, expira_en)
      VALUES (${codigoHash}, ${cuentaId}, now() + make_interval(mins => ${minutos}))`;
  }

  // Marca y devuelve en una sola sentencia: dos peticiones no pueden usar el mismo código.
  async consumir(codigoHash) {
    const [fila] = await this.#sql`
      UPDATE authentication.codigo_oauth
      SET usado_en = now()
      WHERE codigo_hash = ${codigoHash} AND usado_en IS NULL AND expira_en > now()
      RETURNING cuenta_id`;
    return fila?.cuenta_id;
  }
}
