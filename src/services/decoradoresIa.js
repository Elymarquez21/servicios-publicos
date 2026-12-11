// Patrón Decorator: envuelven al cliente de IA, con su mismo método generar(),
// para añadir comportamiento sin modificarlo.

export class IaConReintentos {
  #ia;
  #intentos;
  #esperaMs;

  constructor(ia, { intentos = 2, esperaMs = 500 } = {}) {
    this.#ia = ia;
    this.#intentos = intentos;
    this.#esperaMs = esperaMs;
  }

  async generar(...args) {
    for (let intento = 1; ; intento++) {
      try {
        return await this.#ia.generar(...args);
      } catch (error) {
        // Un 4xx (llave mala, cuota agotada) no se arregla repitiendo.
        const definitivo = error.status >= 400 && error.status < 500;
        if (definitivo || intento >= this.#intentos) throw error;
        await new Promise((ok) => setTimeout(ok, this.#esperaMs));
      }
    }
  }
}

export class IaConRegistro {
  #ia;

  constructor(ia) {
    this.#ia = ia;
  }

  async generar(...args) {
    const inicio = Date.now();
    let resultado = 'falló';
    try {
      const texto = await this.#ia.generar(...args);
      resultado = 'respondió';
      return texto;
    } finally {
      console.log(`IA ${resultado} en ${Date.now() - inicio} ms`);
    }
  }
}
