import { Router } from 'express';

export function rutas({ clientes, servicios, consumos, facturas, pqrs }) {
  const r = Router();

  r.get('/clientes', clientes.listar);
  r.get('/clientes/:id', clientes.detalle);
  r.post('/clientes', clientes.crear);
  r.put('/clientes/:id', clientes.actualizar);
  r.delete('/clientes/:id', clientes.eliminar);

  r.get('/servicios', servicios.listar);
  r.get('/servicios/cliente/:clienteId', servicios.porCliente);
  r.post('/servicios', servicios.crear);
  r.put('/servicios/:id', servicios.actualizar);
  r.delete('/servicios/:id', servicios.eliminar);

  r.get('/consumos/servicio/:servicioId', consumos.porServicio);
  r.post('/consumos', consumos.crear);
  r.put('/consumos/:id', consumos.actualizar);
  r.delete('/consumos/:id', consumos.eliminar);

  r.get('/facturas/cliente/:clienteId', facturas.porCliente);
  r.get('/facturas/:id', facturas.detalle);
  r.post('/facturas', facturas.crear);
  r.put('/facturas/:id/pagar', facturas.pagar);

  r.get('/pqrs', pqrs.listar);
  r.get('/pqrs/:id', pqrs.detalle);
  r.post('/pqrs', pqrs.crear);
  r.put('/pqrs/:id/responder', pqrs.responder);
  r.put('/pqrs/:id', pqrs.actualizar);
  r.delete('/pqrs/:id', pqrs.eliminar);

  return r;
}
