// Patrón Circuit Breaker: tras varios fallos seguidos deja de llamar por un tiempo.
export class CircuitBreaker {
  #maxFallos;
  #esperaMs;
  #fallos = 0;
  #abiertoHasta = 0;

  constructor({ maxFallos = 3, esperaMs = 30_000 } = {}) {
    this.#maxFallos = maxFallos;
    this.#esperaMs = esperaMs;
  }

  async ejecutar(operacion) {
    if (Date.now() < this.#abiertoHasta) {
      throw new Error('Circuito abierto: no se llama a la API externa');
    }
    try {
      const resultado = await operacion();
      this.#fallos = 0;
      return resultado;
    } catch (error) {
      // Pasada la espera se permite un intento; si falla, el circuito vuelve a abrirse.
      if (++this.#fallos >= this.#maxFallos) this.#abiertoHasta = Date.now() + this.#esperaMs;
      throw error;
    }
  }
}
