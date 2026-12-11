import express from 'express';
import cors from 'cors';
import { CuentaModel } from './models/CuentaModel.js';
import { CodigoModel } from './models/CodigoModel.js';
import { AuthService } from './services/AuthService.js';
import { AuthController } from './controllers/AuthController.js';
import { authRoutes } from './routes/auth.routes.js';
import { autenticar } from './middleware/autenticar.js';
import { manejarErrores, rutaNoEncontrada } from './middleware/errores.js';

// Las dependencias entran por parámetro, así se pueden reemplazar en las pruebas.
export function crearApp({ config, sql, google }) {
  const auth = new AuthService({
    google,
    config,
    cuentas: new CuentaModel(sql),
    codigos: new CodigoModel(sql),
  });

  const app = express();
  app.disable('x-powered-by'); // no revelar la tecnología del servidor
  app.set('trust proxy', 1);
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '100kb' }));
  app.get('/', (req, res) => res.json({ mensaje: 'Servicio de autenticación activo' }));
  app.get('/health', (req, res) => res.json({ estado: 'ok' }));
  app.use('/api/auth', authRoutes(new AuthController(auth), autenticar(config.jwtSecret)));
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
