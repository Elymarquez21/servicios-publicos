import { ServicioContratado } from '../domain/ServicioContratado.js';

export class ServicioModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  #columnas() {
    return this.#sql`s.id, s.cliente_id, s.tipo, s.direccion,
      to_char(s.fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio, s.estado`;
  }

  async listar() {
    const filas = await this.#sql`
      SELECT ${this.#columnas()}
      FROM servicios_publicos.servicio_contratado s
      JOIN servicios_publicos.cliente c ON c.id = s.cliente_id AND c.estado = 1
      ORDER BY s.id`;
    return filas.map(ServicioContratado.desdeFila);
  }

  async listarPorCliente(clienteId) {
    const filas = await this.#sql`
      SELECT ${this.#columnas()}
      FROM servicios_publicos.servicio_contratado s
      WHERE s.cliente_id = ${clienteId} ORDER BY s.id`;
    return filas.map(ServicioContratado.desdeFila);
  }

  async buscar(id) {
    const [fila] = await this.#sql`
      SELECT ${this.#columnas()}, c.estado AS estado_cliente, c.ciudad
      FROM servicios_publicos.servicio_contratado s
      JOIN servicios_publicos.cliente c ON c.id = s.cliente_id
      WHERE s.id = ${id}`;
    return fila && ServicioContratado.desdeFila(fila);
  }

  async crear(servicio) {
    const [fila] = await this.#sql`
      INSERT INTO servicios_publicos.servicio_contratado AS s ${this.#sql(servicio.cambios())}
      RETURNING ${this.#columnas()}`;
    return ServicioContratado.desdeFila(fila);
  }

  async actualizar(id, cambios) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.servicio_contratado AS s SET ${this.#sql(cambios)}
      WHERE s.id = ${id} RETURNING ${this.#columnas()}`;
    return fila && ServicioContratado.desdeFila(fila);
  }

  // Una factura siempre nace de un consumo, así que basta con revisar los consumos.
  async tieneConsumos(id) {
    const [{ existe }] = await this.#sql`
      SELECT EXISTS (SELECT 1 FROM servicios_publicos.consumo WHERE servicio_id = ${id}) AS existe`;
    return existe;
  }

  async eliminar(id) {
    await this.#sql`DELETE FROM servicios_publicos.servicio_contratado WHERE id = ${id}`;
  }
}
