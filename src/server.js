import { cargarConfig } from './config/env.js';
import { obtenerDb } from './config/db.js';
import { GoogleOAuthService } from './services/GoogleOAuthService.js';
import { crearApp } from './app.js';

const config = cargarConfig();
const app = crearApp({
  config,
  sql: obtenerDb(config),
  google: new GoogleOAuthService(config.google),
});

// Un error no previsto fuera de una petición se registra, pero no tumba el servicio.
process.on('unhandledRejection', (motivo) => console.error('Promesa rechazada sin manejar:', motivo));
process.on('uncaughtException', (error) => console.error('Excepción no capturada:', error));

// Vercel importa la app y la ejecuta por su cuenta; en Render y en local se escucha el puerto de PORT.
export default app;
if (!process.env.VERCEL) {
  app.listen(config.puerto, () => console.log(`Autenticación en el puerto ${config.puerto}`));
}
