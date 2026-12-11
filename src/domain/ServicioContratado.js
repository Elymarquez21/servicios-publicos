import * as v from '../utils/validar.js';
import { AppError } from '../utils/errores.js';
import { Entidad } from './Entidad.js';

export const TIPOS_SERVICIO = ['Acueducto', 'Energía', 'Gas'];

export class ServicioContratado extends Entidad {
  static camposNuevos = ['cliente_id', 'tipo', 'direccion', 'fecha_inicio'];
  static camposEditables = ['tipo', 'direccion', 'fecha_inicio', 'estado'];

  #id = null;
  #clienteId;
  #tipo;
  #direccion;
  #fechaInicio = null; // null: la base pone la fecha de hoy
  #estado = 1;
  // Datos del cliente que trae la consulta; los usan las reglas de negocio, no salen en la respuesta.
  #clienteActivo = true;
  #ciudad = null;

  static nuevo(datos) {
    return new ServicioContratado().aplicar(datos);
  }

  static desdeFila(fila) {
    const s = new ServicioContratado();
    s.#id = fila.id;
    s.#clienteId = fila.cliente_id;
    s.#tipo = fila.tipo;
    s.#direccion = fila.direccion;
    s.#fechaInicio = fila.fecha_inicio;
    s.#estado = fila.estado;
    if (fila.estado_cliente !== undefined) s.#clienteActivo = fila.estado_cliente === 1;
    s.#ciudad = fila.ciudad ?? null;
    return s.marcarGuardada();
  }

  get id() { return this.#id; }
  get clienteActivo() { return this.#clienteActivo; }
  get ciudad() { return this.#ciudad; }
  get activo() { return this.#estado === 1; }

  // El cliente se fija al crear el servicio y no se cambia después.
  get clienteId() { return this.#clienteId; }
  set clienteId(valor) {
    if (this.#id !== null) throw new AppError(409, 'No se puede cambiar el cliente de un servicio');
    this.#clienteId = v.entero(valor, 'cliente_id');
  }

  get tipo() { return this.#tipo; }
  set tipo(valor) { this.#tipo = v.opcion(...TIPOS_SERVICIO)(valor, 'tipo'); }

  get direccion() { return this.#direccion; }
  set direccion(valor) { this.#direccion = v.texto(200)(valor, 'direccion'); }

  // Vacío conserva la fecha actual (o la de hoy si el servicio es nuevo).
  get fechaInicio() { return this.#fechaInicio; }
  set fechaInicio(valor) { this.#fechaInicio = v.opcional(v.fecha)(valor, 'fecha_inicio') ?? this.#fechaInicio; }

  // 1 activo, 0 inactivo.
  get estado() { return this.#estado; }
  set estado(valor) { this.#estado = v.estado(valor, 'estado'); }

  aFila() {
    return {
      cliente_id: this.#clienteId,
      tipo: this.#tipo,
      direccion: this.#direccion,
      fecha_inicio: this.#fechaInicio,
      estado: this.#estado,
    };
  }

  toJSON() {
    return {
      id: this.#id,
      cliente_id: this.#clienteId,
      tipo: this.#tipo,
      direccion: this.#direccion,
      fecha_inicio: this.#fechaInicio,
      estado: this.#estado,
    };
  }
}
