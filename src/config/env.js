import 'dotenv/config';

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

function precio(nombre) {
  const valor = Number(requerida(nombre));
  if (!(valor > 0)) throw new Error(`${nombre} debe ser un número positivo`);
  return valor;
}

export function cargarConfig() {
  return {
    puerto: Number(process.env.PORT ?? 3000),
    databaseUrl: requerida('DATABASE_URL'),
    databaseSsl: process.env.DATABASE_SSL !== 'false',
    // En Vercel (serverless) cada instancia debe usar pocas conexiones: 1 o 2.
    databaseMax: Number(process.env.DB_POOL_MAX ?? 5),
    jwtSecret: requerida('JWT_SECRET'),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    clima: {
      geocodificacionUrl: requerida('CLIMA_GEOCODIFICACION_URL'),
      archivoUrl: requerida('CLIMA_ARCHIVO_URL'),
      pais: process.env.CLIMA_PAIS ?? 'CO',
    },
    tarifas: {
      Acueducto: precio('TARIFA_ACUEDUCTO'),
      'Energía': precio('TARIFA_ENERGIA'),
      Gas: precio('TARIFA_GAS'),
    },
  };
}
