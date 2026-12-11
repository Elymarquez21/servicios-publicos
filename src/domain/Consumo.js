import * as v from '../utils/validar.js';
import { AppError } from '../utils/errores.js';
import { Entidad } from './Entidad.js';

const FACTURADO = 'El consumo ya tiene factura y no se puede modificar ni eliminar';
const redondear = (n) => Math.round(n * 100) / 100;

export class Consumo extends Entidad {
  static camposNuevos = ['servicio_id', 'periodo', 'lectura_anterior', 'lectura_actual', 'fecha_lectura'];
  static camposEditables = ['periodo', 'lectura_anterior', 'lectura_actual', 'fecha_lectura'];

  #id = null;
  #servicioId;
  #periodo;
  #lecturaAnterior;
  #lecturaActual;
  #fechaLectura = null; // null: la base pone la fecha de hoy
  #temperaturaPromedioC = null;
  #precipitacionPromedioMm = null;
  #facturado = false;
  // Datos del servicio y del cliente que trae la consulta; no salen en la respuesta.
  #tipo = null;
  #clienteId = null;
  #clienteActivo = true;
  #ciudad = null;

  static nuevo(datos) {
    return new Consumo().aplicar(datos);
  }

  static desdeFila(fila) {
    const c = new Consumo();
    c.#id = fila.id;
    c.#servicioId = fila.servicio_id;
    c.#periodo = fila.periodo;
    c.#lecturaAnterior = fila.lectura_anterior;
    c.#lecturaActual = fila.lectura_actual;
    c.#fechaLectura = fila.fecha_lectura;
    c.#temperaturaPromedioC = fila.temperatura_promedio_c ?? null;
    c.#precipitacionPromedioMm = fila.precipitacion_promedio_mm ?? null;
    c.#facturado = Boolean(fila.facturado);
    c.#tipo = fila.tipo ?? null;
    c.#clienteId = fila.cliente_id ?? null;
    if (fila.estado_cliente !== undefined) c.#clienteActivo = fila.estado_cliente === 1;
    c.#ciudad = fila.ciudad ?? null;
    return c.marcarGuardada();
  }

  get id() { return this.#id; }
  get facturado() { return this.#facturado; }
  get tipo() { return this.#tipo; }
  get clienteId() { return this.#clienteId; }
  get clienteActivo() { return this.#clienteActivo; }
  get ciudad() { return this.#ciudad; }

  // Se calcula: no tiene setter.
  get consumo() { return redondear(this.#lecturaActual - this.#lecturaAnterior); }

  get servicioId() { return this.#servicioId; }
  set servicioId(valor) {
    if (this.#id !== null) throw new AppError(409, 'No se puede cambiar el servicio de un consumo');
    this.#servicioId = v.entero(valor, 'servicio_id');
  }

  get periodo() { return this.#periodo; }
  set periodo(valor) {
    this.verificarModificable();
    this.#periodo = v.periodo(valor, 'periodo');
  }

  get lecturaAnterior() { return this.#lecturaAnterior; }
  set lecturaAnterior(valor) {
    this.verificarModificable();
    this.#lecturaAnterior = v.lectura(valor, 'lectura_anterior');
  }

  get lecturaActual() { return this.#lecturaActual; }
  set lecturaActual(valor) {
    this.verificarModificable();
    this.#lecturaActual = v.lectura(valor, 'lectura_actual');
  }

  // Vacío conserva la fecha actual (o la de hoy si el consumo es nuevo).
  get fechaLectura() { return this.#fechaLectura; }
  set fechaLectura(valor) {
    this.verificarModificable();
    this.#fechaLectura = v.opcional(v.fechaNoFutura)(valor, 'fecha_lectura') ?? this.#fechaLectura;
  }

  get temperaturaPromedioC() { return this.#temperaturaPromedioC; }
  get precipitacionPromedioMm() { return this.#precipitacionPromedioMm; }

  // El clima no llega en la petición: lo pone el service con los datos de la API externa.
  registrarClima({ temperatura_promedio_c, precipitacion_promedio_mm }) {
    this.#temperaturaPromedioC = v.numeroONulo(temperatura_promedio_c, 'temperatura_promedio_c');
    this.#precipitacionPromedioMm = v.numeroONulo(precipitacion_promedio_mm, 'precipitacion_promedio_mm');
  }

  verificarModificable() {
    if (this.#facturado) throw new AppError(409, FACTURADO);
  }

  // El consumo (actual - anterior) debe ser positivo.
  validar() {
    if (this.#lecturaActual <= this.#lecturaAnterior) {
      throw new AppError(400, 'El campo lectura_actual debe ser mayor que lectura_anterior');
    }
  }

  aFila() {
    return {
      servicio_id: this.#servicioId,
      periodo: this.#periodo,
      lectura_anterior: this.#lecturaAnterior,
      lectura_actual: this.#lecturaActual,
      fecha_lectura: this.#fechaLectura,
      temperatura_promedio_c: this.#temperaturaPromedioC,
      precipitacion_promedio_mm: this.#precipitacionPromedioMm,
    };
  }

  toJSON() {
    return {
      id: this.#id,
      servicio_id: this.#servicioId,
      periodo: this.#periodo,
      lectura_anterior: this.#lecturaAnterior,
      lectura_actual: this.#lecturaActual,
      consumo: this.consumo,
      fecha_lectura: this.#fechaLectura,
      temperatura_promedio_c: this.#temperaturaPromedioC,
      precipitacion_promedio_mm: this.#precipitacionPromedioMm,
      facturado: this.#facturado,
    };
  }
}
