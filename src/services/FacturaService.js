import { Factura } from '../domain/Factura.js';
import { AppError } from '../utils/errores.js';
import * as v from '../utils/validar.js';

export class FacturaService {
  #facturas;
  #consumos;
  #clientes;
  #tarifaDe;

  constructor({ facturas, consumos, clientes, tarifaDe }) {
    this.#facturas = facturas;
    this.#consumos = consumos;
    this.#clientes = clientes;
    this.#tarifaDe = tarifaDe;
  }

  async listarPorCliente(clienteId) {
    await this.#clientes.exigirActivo(clienteId);
    return this.#facturas.listarPorCliente(clienteId);
  }

  async detalle(id) {
    const factura = await this.#facturas.detalle(id);
    if (!factura) throw new AppError(404, 'Factura no encontrada');
    return factura;
  }

  // Solo se recibe el consumo: el valor se calcula siempre en el servidor.
  async crear(datos) {
    const consumoId = v.entero(v.objeto(datos).consumo_id, 'consumo_id');
    const consumo = await this.#consumos.buscar(consumoId);
    if (!consumo) throw new AppError(400, 'El campo consumo_id hace referencia a un registro que no existe');
    const factura = Factura.emitir(consumo, this.#tarifaDe(consumo.tipo));
    return this.#facturas.crear(factura);
  }

  async pagar(id) {
    const factura = await this.#facturas.buscar(id);
    if (!factura) throw new AppError(404, 'Factura no encontrada');
    factura.pagar(); // 409 si ya estaba pagada
    const pagada = await this.#facturas.pagar(id);
    if (!pagada) throw new AppError(409, 'La factura ya está pagada');
    return pagada;
  }
}
