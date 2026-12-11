import { cargarConfig } from './config/env.js';
import { crearApp } from './app.js';
import { IaClient } from './services/IaClient.js';
import { IaConRegistro, IaConReintentos } from './services/decoradoresIa.js';

const config = cargarConfig();
const ia = new IaConRegistro(new IaConReintentos(new IaClient(config.ia)));
const app = crearApp({ config, ia });

// Un error no previsto fuera de una petición se registra, pero no tumba el servicio.
process.on('unhandledRejection', (motivo) => console.error('Promesa rechazada sin manejar:', motivo));
process.on('uncaughtException', (error) => console.error('Excepción no capturada:', error));

// Vercel importa la app y la ejecuta por su cuenta; en Render y en local se escucha el puerto de PORT.
export default app;
if (!process.env.VERCEL) {
  app.listen(config.puerto, () => console.log(`Reportes e IA en el puerto ${config.puerto}`));
}
