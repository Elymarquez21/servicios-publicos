import { Consumo } from '../domain/Consumo.js';

export class ConsumoModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  #columnas() {
    return this.#sql`co.id, co.servicio_id, co.periodo,
      co.lectura_anterior::float8 AS lectura_anterior,
      co.lectura_actual::float8 AS lectura_actual,
      to_char(co.fecha_lectura, 'YYYY-MM-DD') AS fecha_lectura,
      co.temperatura_promedio_c::float8 AS temperatura_promedio_c,
      co.precipitacion_promedio_mm::float8 AS precipitacion_promedio_mm,
      EXISTS (SELECT 1 FROM servicios_publicos.factura f WHERE f.consumo_id = co.id) AS facturado`;
  }

  async listarPorServicio(servicioId) {
    const filas = await this.#sql`
      SELECT ${this.#columnas()}
      FROM servicios_publicos.consumo co
      WHERE co.servicio_id = ${servicioId} ORDER BY co.periodo`;
    return filas.map(Consumo.desdeFila);
  }

  async buscar(id) {
    const [fila] = await this.#sql`
      SELECT ${this.#columnas()}, s.tipo, s.cliente_id, c.estado AS estado_cliente, c.ciudad
      FROM servicios_publicos.consumo co
      JOIN servicios_publicos.servicio_contratado s ON s.id = co.servicio_id
      JOIN servicios_publicos.cliente c ON c.id = s.cliente_id
      WHERE co.id = ${id}`;
    return fila && Consumo.desdeFila(fila);
  }

  async crear(consumo) {
    const [fila] = await this.#sql`
      INSERT INTO servicios_publicos.consumo AS co ${this.#sql(consumo.cambios())}
      RETURNING ${this.#columnas()}`;
    return Consumo.desdeFila(fila);
  }

  // La condición NOT EXISTS evita modificar un consumo que se facturó mientras tanto.
  async actualizar(id, cambios) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.consumo AS co SET ${this.#sql(cambios)}
      WHERE co.id = ${id}
        AND NOT EXISTS (SELECT 1 FROM servicios_publicos.factura f WHERE f.consumo_id = co.id)
      RETURNING ${this.#columnas()}`;
    return fila && Consumo.desdeFila(fila);
  }

  async eliminar(id) {
    await this.#sql`DELETE FROM servicios_publicos.consumo WHERE id = ${id}`;
  }
}
