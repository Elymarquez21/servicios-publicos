import { ReporteBase, fechaHora, numero, pesos, unidad } from './ReporteBase.js';
import { SIN_IA } from '../services/TextosIaService.js';

export class ReporteFactura extends ReporteBase {
  #f;

  constructor(factura) {
    super();
    this.#f = factura;
  }

  get titulo() {
    return `Factura N.º ${this.#f.id}`;
  }

  contenido() {
    const f = this.#f;
    this.subtitulo('Cliente');
    this.campo('Nombre', f.cliente.nombre);
    this.campo('Documento', f.cliente.documento);
    this.campo('Correo', f.cliente.correo);
    this.campo('Dirección', `${f.cliente.direccion}, ${f.cliente.ciudad}`);

    this.subtitulo('Servicio y consumo');
    this.campo('Servicio', `${f.servicio.tipo} — ${f.servicio.direccion}`);
    this.campo('Periodo', f.periodo);
    this.campo('Consumo', `${numero(f.consumo)} ${unidad(f.servicio.tipo)}`);
    this.campo('Tarifa por unidad', pesos(f.tarifa_unitaria));

    this.subtitulo('Pago');
    this.campo('Valor total', pesos(f.valor));
    this.campo('Fecha de emisión', f.fecha_emision);
    this.campo('Fecha de vencimiento', f.fecha_vencimiento);
    this.campo('Estado', f.estado === 'pagada' ? `Pagada el ${fechaHora(f.fecha_pago)}` : 'Pendiente de pago');
  }
}

export class ReporteConsumos extends ReporteBase {
  #cliente;
  #servicios;
  #explicacion;

  constructor(cliente, servicios, explicacion) {
    super();
    this.#cliente = cliente;
    this.#servicios = servicios;
    this.#explicacion = explicacion;
  }

  get titulo() {
    return 'Historial de consumos';
  }

  contenido() {
    this.campo('Cliente', `${this.#cliente.nombre} (documento ${this.#cliente.documento})`);
    this.campo('Ciudad', this.#cliente.ciudad);

    if (!this.#servicios.length) {
      this.doc.moveDown();
      this.parrafo('Sin registros');
      return;
    }

    for (const s of this.#servicios) {
      const inactivo = s.estado === 1 ? '' : ' (inactivo)';
      this.subtitulo(`${s.tipo} — ${s.direccion}${inactivo}`);
      if (!s.consumos.length) {
        this.parrafo('Sin registros');
        continue;
      }
      this.tabla(
        ['Periodo', 'Lectura anterior', 'Lectura actual', `Consumo (${unidad(s.tipo)})`,
          'Temperatura media (°C)', 'Precipitación media (mm/día)'],
        [1, 1, 1, 1, 1.1, 1.2],
        s.consumos.map((c) => [
          c.periodo,
          numero(c.lectura_anterior),
          numero(c.lectura_actual),
          numero(c.consumo),
          numero(c.temperatura_promedio_c),
          numero(c.precipitacion_promedio_mm),
        ]),
      );
    }

    if (this.#servicios.some((s) => s.consumos.length)) {
      this.subtitulo('Análisis y recomendación');
      this.sugerenciaIa(this.#explicacion ?? SIN_IA);
    }
  }
}

export class ReportePqrs extends ReporteBase {
  #pqrs;
  #clientes;
  #borradores;

  constructor(pqrs, clientes, borradores) {
    super();
    this.#pqrs = pqrs;
    this.#clientes = new Map(clientes.map((c) => [c.id, c.nombre]));
    this.#borradores = borradores;
  }

  get titulo() {
    return 'Reporte de PQRS';
  }

  contenido() {
    if (!this.#pqrs.length) {
      this.parrafo('Sin registros');
      return;
    }
    const cliente = (p) => this.#clientes.get(p.cliente_id) ?? `Cliente ${p.cliente_id} (inactivo)`;

    this.tabla(
      ['N.º', 'Cliente', 'Tipo', 'Estado', 'Fecha'],
      [0.5, 2.2, 1.1, 1, 1.4],
      this.#pqrs.map((p) => [p.id, cliente(p), p.tipo, p.estado, fechaHora(p.creada_en)]),
    );

    const abiertas = this.#pqrs.filter((p) => p.estado === 'abierta');
    if (!abiertas.length) return;

    this.subtitulo('Borradores para las PQRS abiertas');
    for (const p of abiertas) {
      this.subtitulo(`N.º ${p.id} — ${p.tipo}: ${p.asunto}`);
      this.campo('Cliente', cliente(p));
      this.campo('Solicitud', p.descripcion);
      this.sugerenciaIa(this.#borradores.get(p.id) ?? SIN_IA);
    }
  }
}
