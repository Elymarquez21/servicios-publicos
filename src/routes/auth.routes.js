import { Router } from 'express';

export function authRoutes(controller, autenticado) {
  const router = Router();
  router.get('/google', controller.iniciar);
  router.get('/google/callback', controller.callback);
  router.post('/oauth/token', controller.token);
  router.get('/oauth/resultado', controller.resultado);
  router.get('/perfil', autenticado, controller.perfil);
  return router;
}
