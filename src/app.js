import express from 'express';
import cors from 'cors';
import { ClienteModel } from './models/ClienteModel.js';
import { ServicioModel } from './models/ServicioModel.js';
import { ConsumoModel } from './models/ConsumoModel.js';
import { FacturaModel } from './models/FacturaModel.js';
import { PqrsModel } from './models/PqrsModel.js';
import { ClienteService } from './services/ClienteService.js';
import { ServicioService } from './services/ServicioService.js';
import { ConsumoService } from './services/ConsumoService.js';
import { FacturaService } from './services/FacturaService.js';
import { PqrsService } from './services/PqrsService.js';
import { crearTarifas } from './services/tarifas.js';
import * as c from './controllers/controladores.js';
import { rutas } from './routes/index.js';
import { autenticar } from './middleware/autenticar.js';
import { manejarErrores, rutaNoEncontrada } from './middleware/errores.js';

export function crearApp({ config, sql, clima }) {
  const clienteModel = new ClienteModel(sql);
  const servicioModel = new ServicioModel(sql);
  const consumoModel = new ConsumoModel(sql);

  const clientes = new ClienteService({ clientes: clienteModel, servicios: servicioModel });
  const servicios = new ServicioService({ servicios: servicioModel, clientes });
  const consumos = new ConsumoService({ consumos: consumoModel, servicios, clima });
  const facturas = new FacturaService({
    facturas: new FacturaModel(sql),
    consumos: consumoModel,
    clientes,
    tarifaDe: crearTarifas(config.tarifas),
  });
  const pqrs = new PqrsService({ pqrs: new PqrsModel(sql), clientes });

  const app = express();
  app.disable('x-powered-by'); // no revelar la tecnología del servidor
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '100kb' }));
  app.get('/', (req, res) => res.json({ mensaje: 'Servicio de gestión de servicios públicos activo' }));
  app.get('/health', (req, res) => res.json({ estado: 'ok' }));
  app.use(
    '/api',
    autenticar(config.jwtSecret),
    rutas({
      clientes: c.clienteController(clientes),
      servicios: c.servicioController(servicios),
      consumos: c.consumoController(consumos),
      facturas: c.facturaController(facturas),
      pqrs: c.pqrsController(pqrs),
    }),
  );
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
