import postgres from 'postgres';

// Patrón Singleton: una sola conexión (pool) para todo el servicio.
let instancia;

export function obtenerDb({ databaseUrl, databaseSsl, databaseMax }) {
  instancia ??= postgres(databaseUrl, {
    ssl: databaseSsl ? 'require' : false,
    prepare: false, // necesario con el "transaction pooler" de Supabase (Vercel); también sirve en Render
    max: databaseMax,
    connect_timeout: 15, // segundos; una base pausada o caída no deja la petición colgada
    idle_timeout: 20,
  });
  return instancia;
}
