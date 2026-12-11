// Error de aplicación: lleva el código HTTP con el que se debe responder.
export class AppError extends Error {
  constructor(status, mensaje, detalles) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
  }
}

// Un identificador que llega en el CUERPO de la petición y no existe es un dato inválido (400);
// un identificador de la URL que no existe es un recurso inexistente (404).
export async function referencia(operacion, campo) {
  try {
    return await operacion();
  } catch (error) {
    if (error instanceof AppError && error.status === 404) {
      throw new AppError(400, `El campo ${campo} hace referencia a un registro que no existe`);
    }
    throw error;
  }
}
