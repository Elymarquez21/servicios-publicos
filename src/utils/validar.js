import { AppError } from './errores.js';

const fallo = (mensaje) => {
  throw new AppError(400, mensaje);
};

export const texto = (max = 200) => (v, campo) => {
  if (typeof v !== 'string' || !v.trim()) fallo(`El campo ${campo} es obligatorio`);
  if (v.includes('\0')) fallo(`El campo ${campo} tiene caracteres no permitidos`);
  if (v.trim().length > max) fallo(`El campo ${campo} admite máximo ${max} caracteres`);
  return v.trim();
};

export const correo = (v, campo) => {
  const valor = texto(150)(v, campo).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) fallo(`El campo ${campo} no es un correo válido`);
  return valor;
};

export const entero = (v, campo) => {
  const n = typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v;
  if (!Number.isInteger(n) || n <= 0 || n > 2147483647) fallo(`El campo ${campo} debe ser un entero positivo`);
  return n;
};

export const lectura = (v, campo) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v >= 1e10) {
    fallo(`El campo ${campo} debe ser un número mayor o igual a cero`);
  }
  if (Math.round(v * 100) / 100 !== v) fallo(`El campo ${campo} admite máximo dos decimales`);
  return v;
};

export const opcion = (...validas) => (v, campo) => {
  // Se ignoran tildes y mayúsculas: "energia" se guarda como "Energía".
  const plano = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const hallada = typeof v === 'string' ? validas.find((o) => plano(o) === plano(v)) : undefined;
  if (hallada === undefined) fallo(`El campo ${campo} debe ser uno de: ${validas.join(', ')}`);
  return hallada;
};

export const estado = (v, campo) => {
  if (v !== 0 && v !== 1) fallo(`El campo ${campo} debe ser 0 o 1`);
  return v;
};

export const periodo = (v, campo) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) fallo(`El campo ${campo} debe tener el formato AAAA-MM`);
  return v;
};

export const fecha = (v, campo) => {
  const valida = /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    !Number.isNaN(Date.parse(v)) &&
    new Date(v).toISOString().startsWith(v);
  if (!valida) fallo(`El campo ${campo} debe ser una fecha AAAA-MM-DD`);
  return v;
};

export const fechaNoFutura = (v, campo) => {
  const valor = fecha(v, campo);
  // "Hoy" según la hora de Colombia, no la del servidor.
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
  if (valor > hoy) fallo(`El campo ${campo} no puede ser una fecha futura`);
  return valor;
};

export const opcional = (regla) => (v, campo) =>
  v === undefined || v === null || v === '' ? undefined : regla(v, campo);

export function objeto(datos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) fallo('Se esperaba un objeto JSON');
  return datos;
}

// Datos que llegan de la API de clima: número o null.
export const numeroONulo = (v, campo) => {
  if (v === null || v === undefined) return null;
  if (typeof v !== 'number' || !Number.isFinite(v)) fallo(`El campo ${campo} debe ser numérico`);
  return v;
};
