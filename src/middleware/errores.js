import { AppError } from '../utils/errores.js';

// Códigos de error de PostgreSQL que son culpa de la petición y no del servidor.
const ERRORES_PG = {
  23505: [409, 'Ya existe un registro con esos datos'],
  23503: [409, 'La operación afecta registros relacionados'],
  23514: [400, 'Los datos no cumplen una restricción'],
  22001: [400, 'Un texto supera el tamaño permitido'],
  22003: [400, 'Número fuera de rango'],
  22007: [400, 'Fecha inválida'],
  22008: [400, 'Fecha inválida'],
  '22P02': [400, 'Formato de dato inválido'],
};

// La base de datos (o su pooler) no responde: el servicio sigue vivo, pero no puede atender.
const CODIGOS_BD_NO_DISPONIBLE = new Set([
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'EPIPE',
  'CONNECT_TIMEOUT', 'CONNECTION_CLOSED', 'CONNECTION_ENDED', 'CONNECTION_DESTROYED',
  '57P01', '57P03', '53300', '08000', '08001', '08003', '08006',
]);

export function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

// Express reconoce el manejador de errores porque recibe cuatro parámetros.
// El detalle (traza, SQL, mensajes internos) solo se escribe en el registro del servidor.
export function manejarErrores(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    if (err.status >= 500) console.error(`[${req.method} ${req.path}] ${err.status}: ${err.message}`, err.cause ?? '');
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo no es un JSON válido' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(400).json({ error: 'El cuerpo de la petición es demasiado grande' });
  }
  if (ERRORES_PG[err.code]) {
    const [status, mensaje] = ERRORES_PG[err.code];
    return res.status(status).json({ error: mensaje });
  }
  if (CODIGOS_BD_NO_DISPONIBLE.has(err.code) || CODIGOS_BD_NO_DISPONIBLE.has(err.errno)) {
    console.error(`[${req.method} ${req.path}] Base de datos no disponible (${err.code}): ${err.message}`);
    return res.status(503).json({ error: 'El servicio no está disponible temporalmente. Intente más tarde' });
  }

  console.error(`[${req.method} ${req.path}]`, err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
