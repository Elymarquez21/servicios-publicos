import { Factura } from '../domain/Factura.js';

export class FacturaModel {
  #sql;

  constructor(sql) {
    this.#sql = sql;
  }

  #columnas() {
    return this.#sql`f.id, f.consumo_id,
      f.tarifa_unitaria::float8 AS tarifa_unitaria, f.valor::float8 AS valor,
      to_char(f.fecha_emision, 'YYYY-MM-DD') AS fecha_emision,
      to_char(f.fecha_vencimiento, 'YYYY-MM-DD') AS fecha_vencimiento,
      f.estado, f.fecha_pago`;
  }

  async listarPorCliente(clienteId) {
    const filas = await this.#sql`
      SELECT ${this.#columnas()}, s.id AS servicio_id, s.tipo, co.periodo, co.consumo::float8 AS consumo,
        co.temperatura_promedio_c::float8 AS temperatura_promedio_c,
        co.precipitacion_promedio_mm::float8 AS precipitacion_promedio_mm
      FROM servicios_publicos.factura f
      JOIN servicios_publicos.consumo co ON co.id = f.consumo_id
      JOIN servicios_publicos.servicio_contratado s ON s.id = co.servicio_id
      WHERE s.cliente_id = ${clienteId}
      ORDER BY co.periodo DESC, f.id`;
    return filas.map(Factura.desdeFila);
  }

  // Del cliente solo se leen los datos que se imprimen en la factura.
  async detalle(id) {
    const [fila] = await this.#sql`
      SELECT ${this.#columnas()}, co.periodo, co.consumo::float8 AS consumo,
        json_build_object('tipo', s.tipo, 'direccion', s.direccion) AS servicio,
        json_build_object('nombre', c.nombre, 'documento', c.documento, 'correo', c.correo,
          'direccion', c.direccion, 'ciudad', c.ciudad) AS cliente
      FROM servicios_publicos.factura f
      JOIN servicios_publicos.consumo co ON co.id = f.consumo_id
      JOIN servicios_publicos.servicio_contratado s ON s.id = co.servicio_id
      JOIN servicios_publicos.cliente c ON c.id = s.cliente_id
      WHERE f.id = ${id}`;
    return fila && Factura.desdeFila(fila);
  }

  async crear(factura) {
    const [fila] = await this.#sql`
      INSERT INTO servicios_publicos.factura AS f ${this.#sql(factura.cambios())}
      RETURNING ${this.#columnas()}`;
    return Factura.desdeFila(fila);
  }

  // La condición sobre el estado evita pagar dos veces con peticiones simultáneas.
  async pagar(id) {
    const [fila] = await this.#sql`
      UPDATE servicios_publicos.factura AS f SET estado = 'pagada', fecha_pago = now()
      WHERE f.id = ${id} AND f.estado = 'pendiente'
      RETURNING ${this.#columnas()}`;
    return fila && Factura.desdeFila(fila);
  }

  async buscar(id) {
    const [fila] = await this.#sql`
      SELECT ${this.#columnas()} FROM servicios_publicos.factura f WHERE f.id = ${id}`;
    return fila && Factura.desdeFila(fila);
  }
}
