import 'dotenv/config';

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

export function cargarConfig() {
  return {
    puerto: Number(process.env.PORT ?? 3001),
    databaseUrl: requerida('DATABASE_URL'),
    databaseSsl: process.env.DATABASE_SSL !== 'false',
    // En Vercel (serverless) cada instancia debe usar pocas conexiones: 1 o 2.
    databaseMax: Number(process.env.DB_POOL_MAX ?? 5),
    jwtSecret: requerida('JWT_SECRET'),
    jwtDuracion: process.env.JWT_EXPIRES_IN ?? '1h',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    appRedirectUrl: requerida('APP_REDIRECT_URL'),
    google: {
      clientId: requerida('GOOGLE_CLIENT_ID'),
      clientSecret: requerida('GOOGLE_CLIENT_SECRET'),
      redirectUri: requerida('GOOGLE_REDIRECT_URI'),
    },
  };
}
