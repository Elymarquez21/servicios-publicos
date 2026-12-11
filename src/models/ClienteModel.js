import { Cliente } from '../domain/Cliente.js';

// Solo SQL: recibe y devuelve objetos del dominio, nunca conoce la petición HTTP.
export class ClienteModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  // Columnas explícitas: cuenta_id (del servicio de autenticación) no se lee.
  #columnas() {
    return this.#sql`id, documento, nombre, correo, telefono, direccion, ciudad, estado`;
  }

  async listarActivos() {
    const filas = await this.#sql`
      SELECT ${this.#columnas()} FROM servicios_publicos.cliente WHERE estado = 1 ORDER BY id`;
    return filas.map(Cliente.desdeFila);
  }

  async buscarActivo(id) {
    const [fila] = await this.#sql`
      SELECT ${this.#columnas()} FROM servicios_publicos.cliente WHERE id = ${id} AND estado = 1`;
    return fila && Cliente.desdeFila(fila);
  }

  async crear(cliente) {
    const [fila] = await this.#sql`
      INSERT INTO servicios_publicos.cliente ${this.#sql(cliente.cambios())}
      RETURNING ${this.#columnas()}`;
    return Cliente.desdeFila(fila);
  }

  async actualizar(id, cambios) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.cliente SET ${this.#sql(cambios)}
      WHERE id = ${id} AND estado = 1 RETURNING ${this.#columnas()}`;
    return fila && Cliente.desdeFila(fila);
  }

  // Borrado lógico.
  async desactivar(id) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.cliente SET estado = 0
      WHERE id = ${id} AND estado = 1 RETURNING id`;
    return Boolean(fila);
  }
}
