import { CircuitBreaker } from './CircuitBreaker.js';

const SIN_DATO = Object.freeze({ temperatura_promedio_c: null, precipitacion_promedio_mm: null });
const DIAS_DE_RETRASO = 5; // el archivo histórico no tiene los días más recientes

const aFecha = (d) => d.toISOString().slice(0, 10);

function promedio(valores = []) {
  const numeros = valores.filter((x) => typeof x === 'number');
  if (!numeros.length) return null;
  return Math.round((numeros.reduce((a, b) => a + b, 0) / numeros.length) * 100) / 100;
}

// Patrón Adapter: traduce Open-Meteo a los dos datos que usa el negocio.
export class ClimaClient {
  #config;
  #breaker;

  constructor(config, breaker = new CircuitBreaker()) {
    this.#config = config;
    this.#breaker = breaker;
  }

  // Nunca lanza errores: el clima no puede bloquear el registro de un consumo.
  async delPeriodo(ciudad, periodo) {
    const rango = this.#rango(periodo);
    if (!rango) return SIN_DATO;
    try {
      return await this.#breaker.ejecutar(() => this.#consultar(ciudad, rango));
    } catch (error) {
      console.error(`Clima no disponible (${ciudad}, ${periodo}): ${error.message}`);
      return SIN_DATO;
    }
  }

  // Mes completo, o hasta donde haya datos. null si todavía no hay ninguno.
  #rango(periodo) {
    const [anio, mes] = periodo.split('-').map(Number);
    const inicio = aFecha(new Date(Date.UTC(anio, mes - 1, 1)));
    const finDeMes = aFecha(new Date(Date.UTC(anio, mes, 0)));
    const limite = aFecha(new Date(Date.now() - DIAS_DE_RETRASO * 86_400_000));
    const fin = finDeMes < limite ? finDeMes : limite;
    return inicio <= fin ? { inicio, fin } : null;
  }

  async #consultar(ciudad, { inicio, fin }) {
    const lugar = await this.#pedir(this.#config.geocodificacionUrl, {
      name: ciudad,
      count: 1,
      language: 'es',
      countryCode: this.#config.pais,
    });
    const hallado = lugar.results?.[0];
    // Una ciudad desconocida no es una falla de la API: no cuenta para el circuito.
    if (!hallado) {
      console.error(`Clima: no se encontró la ciudad "${ciudad}"`);
      return SIN_DATO;
    }

    const { daily } = await this.#pedir(this.#config.archivoUrl, {
      latitude: hallado.latitude,
      longitude: hallado.longitude,
      start_date: inicio,
      end_date: fin,
      daily: 'temperature_2m_mean,precipitation_sum',
      timezone: 'auto',
    });
    return {
      temperatura_promedio_c: promedio(daily?.temperature_2m_mean),
      precipitacion_promedio_mm: promedio(daily?.precipitation_sum),
    };
  }

  // Un reintento ante errores de red o respuestas no exitosas.
  async #pedir(base, parametros, intentos = 2) {
    const url = new URL(base);
    for (const [k, v] of Object.entries(parametros)) url.searchParams.set(k, v);
    for (let intento = 1; ; intento++) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(this.#config.timeoutMs ?? 4000) });
        if (!r.ok) throw new Error(`la API respondió ${r.status}`);
        return await r.json();
      } catch (error) {
        if (intento >= intentos) throw error;
      }
    }
  }
}
