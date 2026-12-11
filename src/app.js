import express from 'express';
import cors from 'cors';
import { ServiciosPublicosClient } from './services/ServiciosPublicosClient.js';
import { TextosIaService } from './services/TextosIaService.js';
import { ReporteService } from './services/ReporteService.js';
import { ReporteController } from './controllers/ReporteController.js';
import { reportesRoutes } from './routes/reportes.routes.js';
import { autenticar } from './middleware/autenticar.js';
import { manejarErrores, rutaNoEncontrada } from './middleware/errores.js';

export function crearApp({ config, ia }) {
  const reportes = new ReporteService({
    datos: new ServiciosPublicosClient(config.serviciosUrl, { timeoutMs: config.serviciosTimeoutMs }),
    textos: new TextosIaService(ia),
  });

  const app = express();
  app.disable('x-powered-by'); // no revelar la tecnología del servidor
  app.use(cors({ origin: config.corsOrigin, exposedHeaders: ['Content-Disposition'] }));
  app.get('/', (req, res) => res.json({ mensaje: 'Servicio de reportes e IA activo' }));
  app.get('/health', (req, res) => res.json({ estado: 'ok' }));
  app.use(
    '/api/reportes',
    autenticar(config.jwtSecret),
    reportesRoutes(new ReporteController(reportes)),
  );
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
