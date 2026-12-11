import { AppError } from '../utils/errores.js';

// Reportes no consulta la base de otro servicio: pide los datos por HTTP(S),
// reenviando el token de quien hizo la petición.
export class ServiciosPublicosClient {
  #baseUrl;
  #timeoutMs;

  // Un servicio gratuito de Render suspendido tarda cerca de un minuto en despertar.
  constructor(baseUrl, { timeoutMs = 60_000 } = {}) {
    this.#baseUrl = baseUrl.replace(/\/$/, '');
    this.#timeoutMs = timeoutMs;
  }

  async obtener(ruta, authorization) {
    let respuesta;
    try {
      respuesta = await fetch(`${this.#baseUrl}${ruta}`, {
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(this.#timeoutMs),
      });
    } catch (error) {
      const agotado = error.name === 'TimeoutError' || error.name === 'AbortError';
      console.error(`Servicios públicos no responde (${ruta}): ${error.message}`);
      throw new AppError(
        agotado ? 503 : 502,
        agotado
          ? 'El servicio de servicios públicos tardó demasiado en responder. Intente de nuevo'
          : 'El servicio de servicios públicos no responde',
      );
    }
    // Mensajes propios: no se reenvía el cuerpo de error de otro servicio.
    if (respuesta.status === 401) throw new AppError(401, 'La sesión no es válida o expiró');
    if (respuesta.status === 404) throw new AppError(404, 'No se encontraron los datos solicitados');
    if (respuesta.status === 503) throw new AppError(503, 'El servicio de servicios públicos no está disponible temporalmente');
    if (!respuesta.ok) {
      console.error(`Servicios públicos respondió ${respuesta.status} en ${ruta}`);
      throw new AppError(502, 'Error en el servicio de servicios públicos');
    }
    try {
      return await respuesta.json();
    } catch {
      throw new AppError(502, 'Respuesta incompleta del servicio de servicios públicos');
    }
  }
}
