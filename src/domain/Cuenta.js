import { AppError } from '../utils/errores.js';

const fallo = (mensaje) => {
  throw new AppError(400, mensaje);
};

// Cuenta de usuario. Los campos son privados y solo cambian por setters que validan.
export class Cuenta {
  #id = null;
  #correo;
  #nombre;
  #fotoUrl = null;
  #creadaEn = null;

  static nueva({ correo, nombre, fotoUrl }) {
    const cuenta = new Cuenta();
    cuenta.correo = correo;
    cuenta.nombre = nombre;
    cuenta.fotoUrl = fotoUrl;
    return cuenta;
  }

  static desdeFila(fila) {
    const cuenta = new Cuenta();
    cuenta.#id = fila.id;
    cuenta.#correo = fila.correo;
    cuenta.#nombre = fila.nombre;
    cuenta.#fotoUrl = fila.foto_url;
    cuenta.#creadaEn = fila.creada_en;
    return cuenta;
  }

  get id() { return this.#id; }
  get creadaEn() { return this.#creadaEn; }

  get correo() { return this.#correo; }
  set correo(valor) {
    const correo = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 254) {
      fallo('El correo de la cuenta no es válido');
    }
    this.#correo = correo;
  }

  get nombre() { return this.#nombre; }
  set nombre(valor) {
    if (typeof valor !== 'string' || !valor.trim()) fallo('El nombre de la cuenta es obligatorio');
    if (valor.trim().length > 150) fallo('El nombre de la cuenta admite máximo 150 caracteres');
    this.#nombre = valor.trim();
  }

  // Solo se acepta una URL https; cualquier otra cosa queda en null.
  get fotoUrl() { return this.#fotoUrl; }
  set fotoUrl(valor) {
    try {
      this.#fotoUrl = valor && new URL(valor).protocol === 'https:' ? valor : null;
    } catch {
      this.#fotoUrl = null;
    }
  }

  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      foto_url: this.#fotoUrl,
      creada_en: this.#creadaEn,
    };
  }
}
