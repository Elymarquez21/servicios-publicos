import * as v from '../utils/validar.js';
import { AppError } from '../utils/errores.js';
import { Entidad } from './Entidad.js';

export const TIPOS_PQRS = ['Petición', 'Queja', 'Reclamo', 'Sugerencia'];

// Solo se modifican las abiertas: las respondidas quedan como historial.
export class Pqrs extends Entidad {
  static camposNuevos = ['cliente_id', 'tipo', 'asunto', 'descripcion'];
  static camposEditables = ['tipo', 'asunto', 'descripcion'];

  #id = null;
  #clienteId;
  #tipo;
  #asunto;
  #descripcion;
  #estado = 'abierta'; // no se recibe en la petición
  #respuesta = null;
  #creadaEn = null;
  #respondidaEn = null;

  static nueva(datos) {
    return new Pqrs().aplicar(datos);
  }

  static desdeFila(fila) {
    const p = new Pqrs();
    p.#id = fila.id;
    p.#clienteId = fila.cliente_id;
    p.#tipo = fila.tipo;
    p.#asunto = fila.asunto;
    p.#descripcion = fila.descripcion;
    p.#estado = fila.estado;
    p.#respuesta = fila.respuesta;
    p.#creadaEn = fila.creada_en;
    p.#respondidaEn = fila.respondida_en;
    return p.marcarGuardada();
  }

  get id() { return this.#id; }
  get estado() { return this.#estado; }
  get abierta() { return this.#estado === 'abierta'; }
  get respuesta() { return this.#respuesta; }
  get creadaEn() { return this.#creadaEn; }
  get respondidaEn() { return this.#respondidaEn; }

  get clienteId() { return this.#clienteId; }
  set clienteId(valor) {
    if (this.#id !== null) throw new AppError(409, 'No se puede cambiar el cliente de una PQRS');
    this.#clienteId = v.entero(valor, 'cliente_id');
  }

  get tipo() { return this.#tipo; }
  set tipo(valor) {
    this.exigirAbierta();
    this.#tipo = v.opcion(...TIPOS_PQRS)(valor, 'tipo');
  }

  get asunto() { return this.#asunto; }
  set asunto(valor) {
    this.exigirAbierta();
    this.#asunto = v.texto(150)(valor, 'asunto');
  }

  get descripcion() { return this.#descripcion; }
  set descripcion(valor) {
    this.exigirAbierta();
    this.#descripcion = v.texto(2000)(valor, 'descripcion');
  }

  // Responder cambia el estado: es la única forma de que deje de estar abierta.
  responder(texto) {
    if (!this.abierta) throw new AppError(409, 'La PQRS ya fue respondida');
    this.#respuesta = v.texto(4000)(texto, 'respuesta');
    this.#estado = 'respondida';
    this.#respondidaEn = new Date();
  }

  exigirAbierta() {
    if (!this.abierta) {
      throw new AppError(409, 'La PQRS ya fue respondida y no se puede modificar ni eliminar');
    }
  }

  aFila() {
    return {
      cliente_id: this.#clienteId,
      tipo: this.#tipo,
      asunto: this.#asunto,
      descripcion: this.#descripcion,
    };
  }

  toJSON() {
    return {
      id: this.#id,
      cliente_id: this.#clienteId,
      tipo: this.#tipo,
      asunto: this.#asunto,
      descripcion: this.#descripcion,
      estado: this.#estado,
      respuesta: this.#respuesta,
      creada_en: this.#creadaEn,
      respondida_en: this.#respondidaEn,
    };
  }
}
