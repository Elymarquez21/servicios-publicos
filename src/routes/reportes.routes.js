import { Router } from 'express';

export function reportesRoutes(controller) {
  const router = Router();
  router.get('/factura/:facturaId', controller.factura);
  router.get('/consumos/:clienteId', controller.consumos);
  router.get('/pqrs', controller.pqrs);
  return router;
}
