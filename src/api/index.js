import { pedir, descargar } from './cliente.js';

const servicios = (ruta, method, body) => pedir('servicios', `/api${ruta}`, { method, body });

const recurso = (nombre) => ({
  crear: (datos) => servicios(`/${nombre}`, 'POST', datos),
  editar: (id, datos) => servicios(`/${nombre}/${id}`, 'PUT', datos),
  eliminar: (id) => servicios(`/${nombre}/${id}`, 'DELETE'),
});

export const auth = {
  canjear: (codigo) => pedir('autenticacion', '/api/auth/oauth/token', { method: 'POST', body: { codigo } }),
  perfil: () => pedir('autenticacion', '/api/auth/perfil'),
};

export const clientes = { ...recurso('clientes'), listar: () => servicios('/clientes') };
export const contratados = { ...recurso('servicios'), listar: () => servicios('/servicios') };
export const consumos = {
  ...recurso('consumos'),
  porServicio: (id) => servicios(`/consumos/servicio/${id}`),
};
export const facturas = {
  porCliente: (id) => servicios(`/facturas/cliente/${id}`),
  crear: (consumoId) => servicios('/facturas', 'POST', { consumo_id: consumoId }),
  pagar: (id) => servicios(`/facturas/${id}/pagar`, 'PUT'),
};
export const pqrs = {
  ...recurso('pqrs'),
  listar: () => servicios('/pqrs'),
  responder: (id, respuesta) => servicios(`/pqrs/${id}/responder`, 'PUT', { respuesta }),
};
export const reportes = {
  factura: (id) => descargar(`/api/reportes/factura/${id}`),
  consumos: (clienteId) => descargar(`/api/reportes/consumos/${clienteId}`),
  pqrs: () => descargar('/api/reportes/pqrs'),
};
