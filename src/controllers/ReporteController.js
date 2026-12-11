import { AppError } from '../utils/errores.js';

function id(valor, nombre) {
  if (!/^[1-9]\d{0,8}$/.test(valor)) throw new AppError(400, `El campo ${nombre} debe ser un entero positivo`);
  return Number(valor);
}

const solicitante = (req) => ({
  correo: req.usuario.correo,
  authorization: req.headers.authorization,
});

function enviarPdf(res, pdf, nombre) {
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${nombre}.pdf"`,
    'Cache-Control': 'no-store',
  });
  res.send(pdf);
}

export class ReporteController {
  #reportes;

  constructor(reportes) {
    this.#reportes = reportes;
  }

  factura = async (req, res) => {
    const facturaId = id(req.params.facturaId, 'facturaId');
    enviarPdf(res, await this.#reportes.generarReporteFactura(facturaId, solicitante(req)), `factura-servicios-publicos-${facturaId}`);
  };

  consumos = async (req, res) => {
    const clienteId = id(req.params.clienteId, 'clienteId');
    enviarPdf(res, await this.#reportes.generarReporteConsumos(clienteId, solicitante(req)), `historial-consumos-cliente-${clienteId}`);
  };

  pqrs = async (req, res) => {
    enviarPdf(res, await this.#reportes.generarReportePqrs(solicitante(req)), `reporte-pqrs-${new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })}`);
  };
}
