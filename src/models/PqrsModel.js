import { Pqrs } from '../domain/Pqrs.js';

export class PqrsModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  #columnas() {
    return this.#sql`id, cliente_id, tipo, asunto, descripcion, estado, respuesta, creada_en, respondida_en`;
  }

  async listar() {
    const filas = await this.#sql`
      SELECT ${this.#columnas()} FROM servicios_publicos.pqrs ORDER BY creada_en DESC, id DESC`;
    return filas.map(Pqrs.desdeFila);
  }

  async buscar(id) {
    const [fila] = await this.#sql`
      SELECT ${this.#columnas()} FROM servicios_publicos.pqrs WHERE id = ${id}`;
    return fila && Pqrs.desdeFila(fila);
  }

  // El estado no se envía: la base lo crea como "abierta".
  async crear(pqrs) {
    const [fila] = await this.#sql`
      INSERT INTO servicios_publicos.pqrs ${this.#sql(pqrs.cambios())} RETURNING ${this.#columnas()}`;
    return Pqrs.desdeFila(fila);
  }

  // La condición sobre el estado cubre una respuesta que llegue mientras tanto.
  async actualizar(id, cambios) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.pqrs SET ${this.#sql(cambios)}
      WHERE id = ${id} AND estado = 'abierta' RETURNING ${this.#columnas()}`;
    return fila && Pqrs.desdeFila(fila);
  }

  async eliminar(id) {
    const [fila] = await this.#sql`
      DELETE FROM servicios_publicos.pqrs WHERE id = ${id} AND estado = 'abierta' RETURNING id`;
    return Boolean(fila);
  }

  async responder(pqrs) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.pqrs
      SET respuesta = ${pqrs.respuesta}, estado = 'respondida', respondida_en = now()
      WHERE id = ${pqrs.id} AND estado = 'abierta' RETURNING ${this.#columnas()}`;
    return fila && Pqrs.desdeFila(fila);
  }
}
