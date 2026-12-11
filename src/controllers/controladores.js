import { entero } from '../utils/validar.js';

// Los controladores solo traducen HTTP: leen la petición, llaman al service y responden.
// No tienen SQL ni reglas de negocio; los datos se validan en los setters del dominio.
const id = (req, nombre = 'id') => entero(req.params[nombre], nombre);

export const clienteController = (service) => ({
  listar: async (req, res) => res.json(await service.listar()),
  detalle: async (req, res) => res.json(await service.detalle(id(req))),
  crear: async (req, res) => res.status(201).json(await service.crear(req.body, req.usuario.id)),
  actualizar: async (req, res) => res.json(await service.actualizar(id(req), req.body)),
  eliminar: async (req, res) => {
    await service.eliminar(id(req));
    res.status(204).end();
  },
});

export const servicioController = (service) => ({
  listar: async (req, res) => res.json(await service.listar()),
  porCliente: async (req, res) => res.json(await service.listarPorCliente(id(req, 'clienteId'))),
  crear: async (req, res) => res.status(201).json(await service.crear(req.body)),
  actualizar: async (req, res) => res.json(await service.actualizar(id(req), req.body)),
  eliminar: async (req, res) => {
    await service.eliminar(id(req));
    res.status(204).end();
  },
});

export const consumoController = (service) => ({
  porServicio: async (req, res) => res.json(await service.listarPorServicio(id(req, 'servicioId'))),
  crear: async (req, res) => res.status(201).json(await service.crear(req.body)),
  actualizar: async (req, res) => res.json(await service.actualizar(id(req), req.body)),
  eliminar: async (req, res) => {
    await service.eliminar(id(req));
    res.status(204).end();
  },
});

export const facturaController = (service) => ({
  porCliente: async (req, res) => res.json(await service.listarPorCliente(id(req, 'clienteId'))),
  detalle: async (req, res) => res.json(await service.detalle(id(req))),
  crear: async (req, res) => res.status(201).json(await service.crear(req.body)),
  pagar: async (req, res) => res.json(await service.pagar(id(req))),
});

export const pqrsController = (service) => ({
  listar: async (req, res) => res.json(await service.listar()),
  detalle: async (req, res) => res.json(await service.detalle(id(req))),
  crear: async (req, res) => res.status(201).json(await service.crear(req.body)),
  actualizar: async (req, res) => res.json(await service.actualizar(id(req), req.body)),
  eliminar: async (req, res) => {
    await service.eliminar(id(req));
    res.status(204).end();
  },
  responder: async (req, res) => res.json(await service.responder(id(req), req.body?.respuesta)),
});
