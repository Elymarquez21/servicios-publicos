import { Cliente } from '../domain/Cliente.js';
import { AppError } from '../utils/errores.js';

export class ClienteService {
  #clientes;
  #servicios;

  constructor({ clientes, servicios }) {
    this.#clientes = clientes;
    this.#servicios = servicios;
  }

  listar() {
    return this.#clientes.listarActivos();
  }

  // Lo usan los demás services: un cliente inactivo se trata como inexistente.
  async exigirActivo(id) {
    const cliente = await this.#clientes.buscarActivo(id);
    if (!cliente) throw new AppError(404, 'Cliente no encontrado');
    return cliente;
  }

  async detalle(id) {
    const cliente = await this.exigirActivo(id);
    return { ...cliente.toJSON(), servicios: await this.#servicios.listarPorCliente(id) };
  }

  // Los setters de Cliente validan cada campo.
  crear(datos, cuentaId) {
    return this.#clientes.crear(Cliente.nuevo(datos, cuentaId));
  }

  async actualizar(id, datos) {
    const cliente = (await this.exigirActivo(id)).aplicar(datos, { parcial: true });
    const cambios = cliente.cambios();
    if (!Object.keys(cambios).length) return cliente;
    const actualizado = await this.#clientes.actualizar(id, cambios);
    if (!actualizado) throw new AppError(404, 'Cliente no encontrado');
    return actualizado;
  }

  async eliminar(id) {
    if (!(await this.#clientes.desactivar(id))) throw new AppError(404, 'Cliente no encontrado');
  }
}
