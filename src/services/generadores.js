import { ReporteConsumos, ReporteFactura, ReportePqrs } from '../pdf/reportes.js';

// Patrón Factory Method: generar() es igual para todos y cada subclase
// decide en crearReporte() qué datos reunir y qué reporte construir.
class GeneradorReporte {
  #datos;
  #textos;

  constructor({ datos, textos }) {
    this.#datos = datos;
    this.#textos = textos;
  }

  crearReporte() {
    throw new Error('El generador debe implementar crearReporte()');
  }

  async generar({ id, correo, authorization }) {
    // Las subclases no ven los campos privados: reciben solo lo que necesitan.
    const obtener = (ruta) => this.#datos.obtener(ruta, authorization);
    const reporte = await this.crearReporte(id, { obtener, textos: this.#textos });
    return reporte.generar(correo);
  }
}

class GeneradorFactura extends GeneradorReporte {
  async crearReporte(id, { obtener }) {
    return new ReporteFactura(await obtener(`/api/facturas/${id}`));
  }
}

class GeneradorConsumos extends GeneradorReporte {
  async crearReporte(clienteId, { obtener, textos }) {
    const cliente = await obtener(`/api/clientes/${clienteId}`);
    const servicios = await Promise.all(
      cliente.servicios.map(async (s) => ({
        ...s,
        consumos: await obtener(`/api/consumos/servicio/${s.id}`),
      })),
    );
    const conConsumos = servicios.filter((s) => s.consumos.length);
    const explicacion = conConsumos.length ? await textos.explicarConsumos(conConsumos) : null;
    return new ReporteConsumos(cliente, servicios, explicacion);
  }
}

class GeneradorPqrs extends GeneradorReporte {
  async crearReporte(_id, { obtener, textos }) {
    const [pqrs, clientes] = await Promise.all([obtener('/api/pqrs'), obtener('/api/clientes')]);
    const borradores = await textos.borradores(pqrs.filter((p) => p.estado === 'abierta'));
    return new ReportePqrs(pqrs, clientes, borradores);
  }
}

export function crearGeneradores(dependencias) {
  return {
    factura: new GeneradorFactura(dependencias),
    consumos: new GeneradorConsumos(dependencias),
    pqrs: new GeneradorPqrs(dependencias),
  };
}
