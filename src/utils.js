// Formatos de presentación (el servidor siempre devuelve datos crudos).
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export const pesos = (v) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(v));

// "2026-03-15" o "2026-03-15T00:00:00Z" → "15/03/2026" (sin pasar por Date: evita desfases de zona horaria).
export function fecha(v) {
  if (!v) return '—';
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v);
}

// "2026-03" → "Mar 2026"
export function periodo(v) {
  const m = String(v ?? '').match(/^(\d{4})-(\d{2})/);
  return m ? `${MESES[Number(m[2]) - 1] ?? m[2]} ${m[1]}` : String(v ?? '—');
}

export const numero = (v) =>
  v === null || v === undefined ? '—' : new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(Number(v));

export const inicial = (texto) => (String(texto ?? '?').trim()[0] ?? '?').toUpperCase();
