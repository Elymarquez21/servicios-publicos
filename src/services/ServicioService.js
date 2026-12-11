import { ServicioContratado } from '../domain/ServicioContratado.js';
import { AppError, referencia } from '../utils/errores.js';

const DUPLICADO = 'El cliente ya tiene un servicio activo de ese tipo';

export class ServicioService {
  #servicios;
  #clientes;

  constructor({ servicios, clientes }) {
    this.#servicios = servicios;
    this.#clientes = clientes;
  }

  listar() {
    return this.#servicios.listar();
  }

  async listarPorCliente(clienteId) {
    await this.#clientes.exigirActivo(clienteId);
    return this.#servicios.listarPorCliente(clienteId);
  }

  async exigir(id) {
    const servicio = await this.#servicios.buscar(id);
    if (!servicio) throw new AppError(404, 'Servicio no encontrado');
    return servicio;
  }

  async crear(datos) {
    const servicio = ServicioContratado.nuevo(datos);
    await referencia(() => this.#clientes.exigirActivo(servicio.clienteId), 'cliente_id');
    return this.#traducirDuplicado(() => this.#servicios.crear(servicio));
  }

  async actualizar(id, datos) {
    const servicio = await this.exigir(id);
    const tipoAnterior = servicio.tipo;
    servicio.aplicar(datos, { parcial: true });
    // Cambiar el tipo alteraría el historial de consumos y facturas.
    if (servicio.tipo !== tipoAnterior && (await this.#servicios.tieneConsumos(id))) {
      throw new AppError(409, 'No se puede cambiar el tipo de un servicio con consumos');
    }
    const cambios = servicio.cambios();
    if (!Object.keys(cambios).length) return servicio;
    return this.#traducirDuplicado(() => this.#servicios.actualizar(id, cambios));
  }

  async eliminar(id) {
    await this.exigir(id);
    if (await this.#servicios.tieneConsumos(id)) {
      throw new AppError(409, 'No se puede eliminar un servicio con consumos o facturas');
    }
    await this.#servicios.eliminar(id);
  }

  // El índice único de la base es el que garantiza la regla, aun con peticiones simultáneas.
  async #traducirDuplicado(operacion) {
    try {
      return await operacion();
    } catch (error) {
      if (error.code === '23505') throw new AppError(409, DUPLICADO);
      throw error;
    }
  }
}
