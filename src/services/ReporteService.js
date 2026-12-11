import { crearGeneradores } from './generadores.js';

// Patrón Facade: un método por reporte oculta la consulta de datos,
// las llamadas a la IA y el dibujo del PDF.
export class ReporteService {
  #generadores;

  constructor(dependencias) {
    this.#generadores = crearGeneradores(dependencias);
  }

  generarReporteFactura(facturaId, solicitante) {
    return this.#generadores.factura.generar({ id: facturaId, ...solicitante });
  }

  generarReporteConsumos(clienteId, solicitante) {
    return this.#generadores.consumos.generar({ id: clienteId, ...solicitante });
  }

  generarReportePqrs(solicitante) {
    return this.#generadores.pqrs.generar(solicitante);
  }
}
