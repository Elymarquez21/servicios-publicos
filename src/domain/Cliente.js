import * as v from '../utils/validar.js';
import { Entidad } from './Entidad.js';

export class Cliente extends Entidad {
  static camposNuevos = ['documento', 'nombre', 'correo', 'telefono', 'direccion', 'ciudad'];
  static camposEditables = this.camposNuevos;

  #id = null;
  #cuentaId = null; // dato del servicio de autenticación: se guarda, pero no tiene getter ni sale en las respuestas
  #documento;
  #nombre;
  #correo;
  #telefono = null;
  #direccion;
  #ciudad;
  #estado = 1;

  static nuevo(datos, cuentaId) {
    const cliente = new Cliente();
    cliente.#cuentaId = cuentaId;
    return cliente.aplicar(datos);
  }

  static desdeFila(fila) {
    const cliente = new Cliente();
    cliente.#id = fila.id;
    cliente.#documento = fila.documento;
    cliente.#nombre = fila.nombre;
    cliente.#correo = fila.correo;
    cliente.#telefono = fila.telefono;
    cliente.#direccion = fila.direccion;
    cliente.#ciudad = fila.ciudad;
    cliente.#estado = fila.estado;
    return cliente.marcarGuardada();
  }

  get id() { return this.#id; }
  get estado() { return this.#estado; }
  get activo() { return this.#estado === 1; }

  get documento() { return this.#documento; }
  set documento(valor) { this.#documento = v.texto(20)(valor, 'documento'); }

  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = v.texto(120)(valor, 'nombre'); }

  get correo() { return this.#correo; }
  set correo(valor) { this.#correo = v.correo(valor, 'correo'); }

  // Opcional: vacío o null lo borra.
  get telefono() { return this.#telefono; }
  set telefono(valor) { this.#telefono = v.opcional(v.texto(20))(valor, 'telefono') ?? null; }

  get direccion() { return this.#direccion; }
  set direccion(valor) { this.#direccion = v.texto(200)(valor, 'direccion'); }

  get ciudad() { return this.#ciudad; }
  set ciudad(valor) { this.#ciudad = v.texto(80)(valor, 'ciudad'); }

  aFila() {
    return {
      cuenta_id: this.#cuentaId ?? undefined,
      documento: this.#documento,
      nombre: this.#nombre,
      correo: this.#correo,
      telefono: this.#telefono,
      direccion: this.#direccion,
      ciudad: this.#ciudad,
    };
  }

  // Lo que ve quien consume la API (JSON.stringify lo llama automáticamente).
  toJSON() {
    return {
      id: this.#id,
      documento: this.#documento,
      nombre: this.#nombre,
      correo: this.#correo,
      telefono: this.#telefono,
      direccion: this.#direccion,
      ciudad: this.#ciudad,
      estado: this.#estado,
    };
  }
}
