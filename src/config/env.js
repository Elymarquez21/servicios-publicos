import 'dotenv/config';

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

// El token viaja en la petición: fuera del equipo local se exige HTTPS.
function urlSegura(nombre) {
  const url = new URL(requerida(nombre));
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !local) throw new Error(`${nombre} debe usar https://`);
  return url.toString();
}

export function cargarConfig() {
  return {
    puerto: Number(process.env.PORT ?? 3002),
    jwtSecret: requerida('JWT_SECRET'),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    serviciosUrl: urlSegura('SERVICIOS_URL'),
    serviciosTimeoutMs: Number(process.env.SERVICIOS_TIMEOUT_MS ?? 60_000),
    ia: {
      url: requerida('IA_API_URL'),
      modelo: requerida('IA_MODELO'),
      apiKey: requerida('IA_API_KEY'),
    },
  };
}
