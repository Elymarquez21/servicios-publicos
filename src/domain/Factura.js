import { AppError } from '../utils/errores.js';
import { Entidad } from './Entidad.js';

// La factura no recibe datos de la petición: el valor y la tarifa se calculan
// en el servidor. Por eso sus campos solo tienen getters.
export class Factura extends Entidad {
  #id = null;
  #consumoId;
  #tarifaUnitaria;
  #valor;
  #fechaEmision = null;
  #fechaVencimiento = null;
  #estado = 'pendiente';
  #fechaPago = null;
  // Datos de consulta (periodo, servicio, cliente…) que el modelo agrega para mostrar la factura.
  #contexto = Object.freeze({});

  // Patrón Strategy: la tarifa sabe calcular el valor según el tipo de servicio.
  static emitir(consumo, tarifa) {
    if (!consumo.clienteActivo) throw new AppError(409, 'El cliente está inactivo');
    if (consumo.facturado) throw new AppError(409, 'Ese consumo ya fue facturado');
    const f = new Factura();
    f.#consumoId = consumo.id;
    f.#tarifaUnitaria = tarifa.precio;
    f.#valor = tarifa.calcular(consumo.consumo);
    return f;
  }

  static desdeFila({
    id, consumo_id, tarifa_unitaria, valor, fecha_emision, fecha_vencimiento, estado, fecha_pago,
    ...contexto
  }) {
    const f = new Factura();
    f.#id = id;
    f.#consumoId = consumo_id;
    f.#tarifaUnitaria = tarifa_unitaria;
    f.#valor = valor;
    f.#fechaEmision = fecha_emision;
    f.#fechaVencimiento = fecha_vencimiento;
    f.#estado = estado;
    f.#fechaPago = fecha_pago;
    f.#contexto = Object.freeze(contexto);
    return f.marcarGuardada();
  }

  get id() { return this.#id; }
  get consumoId() { return this.#consumoId; }
  get tarifaUnitaria() { return this.#tarifaUnitaria; }
  get valor() { return this.#valor; }
  get fechaEmision() { return this.#fechaEmision; }
  get fechaVencimiento() { return this.#fechaVencimiento; }
  get estado() { return this.#estado; }
  get fechaPago() { return this.#fechaPago; }
  get pagada() { return this.#estado === 'pagada'; }

  // Única transición permitida: pendiente -> pagada.
  pagar() {
    if (this.pagada) throw new AppError(409, 'La factura ya está pagada');
    this.#estado = 'pagada';
    this.#fechaPago = new Date();
  }

  aFila() {
    return {
      consumo_id: this.#consumoId,
      tarifa_unitaria: this.#tarifaUnitaria,
      valor: this.#valor,
    };
  }

  toJSON() {
    return {
      id: this.#id,
      consumo_id: this.#consumoId,
      tarifa_unitaria: this.#tarifaUnitaria,
      valor: this.#valor,
      fecha_emision: this.#fechaEmision,
      fecha_vencimiento: this.#fechaVencimiento,
      estado: this.#estado,
      fecha_pago: this.#fechaPago,
      ...this.#contexto,
    };
  }
}
