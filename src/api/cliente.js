// Único lugar del frontend que hace llamadas HTTP.
const URLS = {
  autenticacion: import.meta.env.VITE_AUTH_URL ?? 'http://localhost:3001',
  servicios: import.meta.env.VITE_SERVICIOS_URL ?? 'http://localhost:3000',
  reportes: import.meta.env.VITE_REPORTES_URL ?? 'http://localhost:3002',
};

// Un servicio gratuito de Render suspendido tarda cerca de un minuto en despertar.
const TIEMPO_MAX_MS = 75_000;

const CLAVE = 'token';
let token = null;
try {
  token = localStorage.getItem(CLAVE);
} catch {
  // Sin almacenamiento: la sesión dura lo que dure la pestaña.
}
let alExpirar = () => {};

export const sesion = {
  activa: () => Boolean(token),
  guardar(nuevo) {
    token = nuevo;
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch { /* queda en memoria */ }
  },
  cerrar() {
    token = null;
    try {
      localStorage.removeItem(CLAVE);
    } catch { /* nada que borrar */ }
  },
  alExpirar(funcion) {
    alExpirar = funcion;
  },
};

export const urlLogin = `${URLS.autenticacion}/api/auth/google`;

async function enviar(servicio, ruta, { method = 'GET', body } = {}) {
  const conToken = token;
  let respuesta;
  try {
    respuesta = await fetch(`${URLS[servicio]}${ruta}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(conToken && { Authorization: `Bearer ${conToken}` }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIEMPO_MAX_MS),
    });
  } catch (e) {
    const agotado = e.name === 'TimeoutError' || e.name === 'AbortError';
    throw new Error(
      agotado
        ? `El servicio de ${servicio} tardó demasiado en responder. Puede estar despertando; intente de nuevo en un minuto.`
        : `No fue posible conectar con el servicio de ${servicio}. Intente más tarde.`,
    );
  }

  if (respuesta.ok) return respuesta;

  const { error } = await respuesta.json().catch(() => ({}));
  if (respuesta.status === 401 && conToken) {
    const mensaje = 'Su sesión terminó. Inicie sesión de nuevo.';
    sesion.cerrar();
    alExpirar(mensaje);
    throw new Error(mensaje);
  }
  throw new Error(error ?? `El servicio de ${servicio} no pudo completar la operación.`);
}

export async function pedir(servicio, ruta, opciones) {
  const respuesta = await enviar(servicio, ruta, opciones);
  return respuesta.status === 204 ? null : respuesta.json();
}

export async function descargar(ruta) {
  const respuesta = await enviar('reportes', ruta);
  const nombre = respuesta.headers.get('Content-Disposition')?.match(/filename="(.+?)"/)?.[1];
  const url = URL.createObjectURL(await respuesta.blob());
  const enlace = Object.assign(document.createElement('a'), { href: url, download: nombre ?? 'reporte.pdf' });
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
