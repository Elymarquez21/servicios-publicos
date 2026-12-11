import { Consumo } from '../domain/Consumo.js';
import { AppError, referencia } from '../utils/errores.js';

export class ConsumoService {
  #consumos;
  #servicios;
  #clima;

  constructor({ consumos, servicios, clima }) {
    this.#clima = clima;
    this.#consumos = consumos;
    this.#servicios = servicios;
  }

  async listarPorServicio(servicioId) {
    await this.#servicios.exigir(servicioId);
    return this.#consumos.listarPorServicio(servicioId);
  }

  async crear(datos) {
    const consumo = Consumo.nuevo(datos); // valida lecturas, periodo y fecha
    const servicio = await referencia(() => this.#servicios.exigir(consumo.servicioId), 'servicio_id');
    if (!servicio.activo || !servicio.clienteActivo) {
      throw new AppError(409, 'El servicio o su cliente están inactivos');
    }
    consumo.registrarClima(await this.#clima.delPeriodo(servicio.ciudad, consumo.periodo));
    return this.#consumos.crear(consumo);
  }

  async actualizar(id, datos) {
    const consumo = await this.#exigir(id);
    const periodoAnterior = consumo.periodo;
    consumo.aplicar(datos, { parcial: true }); // 409 si ya está facturado
    // Se vuelve a consultar si cambia el periodo o si el dato había quedado vacío.
    if (consumo.periodo !== periodoAnterior || consumo.temperaturaPromedioC === null) {
      consumo.registrarClima(await this.#clima.delPeriodo(consumo.ciudad, consumo.periodo));
    }
    const cambios = consumo.cambios();
    if (!Object.keys(cambios).length) return consumo;
    const actualizado = await this.#consumos.actualizar(id, cambios);
    if (!actualizado) throw new AppError(409, 'El consumo ya tiene factura y no se puede modificar ni eliminar');
    return actualizado;
  }

  async eliminar(id) {
    (await this.#exigir(id)).verificarModificable();
    await this.#consumos.eliminar(id);
  }

  async #exigir(id) {
    const consumo = await this.#consumos.buscar(id);
    if (!consumo) throw new AppError(404, 'Consumo no encontrado');
    return consumo;
  }
}
