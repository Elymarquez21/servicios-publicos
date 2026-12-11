import { Pqrs } from '../domain/Pqrs.js';
import { AppError, referencia } from '../utils/errores.js';

const RESPONDIDA = 'La PQRS ya fue respondida y no se puede modificar ni eliminar';

export class PqrsService {
  #pqrs;
  #clientes;

  constructor({ pqrs, clientes }) {
    this.#pqrs = pqrs;
    this.#clientes = clientes;
  }

  listar() {
    return this.#pqrs.listar();
  }

  async detalle(id) {
    const pqrs = await this.#pqrs.buscar(id);
    if (!pqrs) throw new AppError(404, 'PQRS no encontrada');
    return pqrs;
  }

  async crear(datos) {
    const pqrs = Pqrs.nueva(datos);
    await referencia(() => this.#clientes.exigirActivo(pqrs.clienteId), 'cliente_id');
    return this.#pqrs.crear(pqrs);
  }

  async actualizar(id, datos) {
    const pqrs = (await this.detalle(id)).aplicar(datos, { parcial: true }); // 409 si ya se respondió
    const cambios = pqrs.cambios();
    if (!Object.keys(cambios).length) return pqrs;
    return (await this.#pqrs.actualizar(id, cambios)) ?? this.#rechazar(RESPONDIDA);
  }

  async eliminar(id) {
    (await this.detalle(id)).exigirAbierta();
    if (!(await this.#pqrs.eliminar(id))) this.#rechazar(RESPONDIDA);
  }

  async responder(id, respuesta) {
    const pqrs = await this.detalle(id);
    pqrs.responder(respuesta); // valida el texto y que siga abierta
    return (await this.#pqrs.responder(pqrs)) ?? this.#rechazar('La PQRS ya fue respondida');
  }

  // Cubre el caso en que otra petición la respondió entre la lectura y la escritura.
  #rechazar(mensaje) {
    throw new AppError(409, mensaje);
  }
}
