// Patrón Adapter sobre la API de Gemini (generateContent).
export class IaClient {
  #config;

  constructor(config) {
    this.#config = config;
  }

  // Devuelve el texto generado. Si falla lanza un error (con status si la API respondió).
  async generar(instruccion, datos, { json = false } = {}) {
    const { url, modelo, apiKey, timeoutMs = 20_000 } = this.#config;
    const respuesta = await fetch(`${url.replace(/\/$/, '')}/models/${modelo}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruccion }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(datos) }] }],
        ...(json && { generationConfig: { responseMimeType: 'application/json' } }),
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!respuesta.ok) {
      throw Object.assign(new Error(`la API respondió ${respuesta.status}`), { status: respuesta.status });
    }

    const cuerpo = await respuesta.json();
    const texto = (cuerpo.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought)
      .map((p) => p.text ?? '')
      .join('')
      .trim();
    if (!texto) throw new Error('la API no devolvió texto');
    return texto;
  }
}
