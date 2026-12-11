import { objeto } from '../utils/validar.js';
import { AppError } from '../utils/errores.js';

// "cliente_id" -> "clienteId"
const propiedad = (columna) => columna.replace(/_([a-z])/g, (_, letra) => letra.toUpperCase());

// Base de las clases del dominio. Los datos de una petición solo entran por los setters
// de cada subclase, que validan; los campos privados (#) no se pueden tocar desde fuera.
export class Entidad {
  #guardado = null; // columnas tal como están en la base; null si todavía no existe

  // Cada subclase define qué columnas recibe al crearse y cuáles al actualizarse.
  static camposNuevos = [];
  static camposEditables = [];

  // Cualquier campo que no esté en la lista (p. ej. "valor" o "estado") se ignora.
  aplicar(datos, { parcial = false } = {}) {
    objeto(datos);
    const permitidos = parcial ? this.constructor.camposEditables : this.constructor.camposNuevos;
    const campos = parcial ? permitidos.filter((c) => datos[c] !== undefined) : permitidos;
    if (!campos.length) {
      throw new AppError(400, `Debe enviar al menos uno de estos campos: ${permitidos.join(', ')}`);
    }
    for (const campo of campos) {
      const nombre = propiedad(campo);
      if (!(nombre in this)) throw new Error(`${this.constructor.name} no tiene el setter ${nombre}`);
      this[nombre] = datos[campo];
    }
    this.validar();
    return this;
  }

  // Reglas entre varios campos; las subclases la sobrescriben si la necesitan.
  validar() {}

  // Columnas que se guardan en la base. Las define cada subclase.
  aFila() {
    throw new Error(`${this.constructor.name} debe implementar aFila()`);
  }

  // La llama el modelo al construir la entidad desde una fila.
  marcarGuardada() {
    this.#guardado = this.aFila();
    return this;
  }

  // Lo que el modelo debe escribir: si es nueva, las columnas con valor;
  // si ya existe, solo las que cambiaron.
  cambios() {
    return Object.fromEntries(
      Object.entries(this.aFila()).filter(([columna, valor]) =>
        this.#guardado ? valor !== this.#guardado[columna] : valor !== null && valor !== undefined,
      ),
    );
  }
}
