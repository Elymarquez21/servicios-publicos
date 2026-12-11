import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errores.js';

// Responde 401 si el token falta, es falso o expiró.
export function autenticar(secreto) {
  return (req, res, next) => {
    const [esquema, token] = (req.headers.authorization ?? '').split(' ');
    if (esquema !== 'Bearer' || !token) {
      return next(new AppError(401, 'Falta el token'));
    }
    try {
      const datos = jwt.verify(token, secreto, { algorithms: ['HS256'] });
      req.usuario = { id: datos.sub, correo: datos.correo };
      next();
    } catch (error) {
      const mensaje = error.name === 'TokenExpiredError' ? 'El token expiró' : 'Token inválido';
      next(new AppError(401, mensaje));
    }
  };
}
