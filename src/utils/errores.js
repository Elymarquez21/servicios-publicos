// Error de aplicación: lleva el código HTTP con el que se debe responder.
export class AppError extends Error {
  constructor(status, mensaje, detalles) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
  }
}
