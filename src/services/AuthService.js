import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errores.js';
import { Cuenta } from '../domain/Cuenta.js';

const MINUTOS_CODIGO = 5;
const hash = (texto) => createHash('sha256').update(texto).digest('hex');

export class AuthService {
  #google;
  #cuentas;
  #codigos;
  #config;

  // De la configuración solo recibe lo que usa: no conoce la llave de Google ni la de la base.
  constructor({ google, cuentas, codigos, config: { jwtSecret, jwtDuracion, appRedirectUrl } }) {
    this.#google = google;
    this.#cuentas = cuentas;
    this.#codigos = codigos;
    this.#config = Object.freeze({ jwtSecret, jwtDuracion, appRedirectUrl });
  }

  iniciar() {
    const state = randomBytes(32).toString('hex');
    return { state, url: this.#google.urlDeAutorizacion(state) };
  }

  // Devuelve la URL del frontend con el código de un solo uso. El JWT nunca va en la URL.
  async completar(code) {
    const perfil = await this.#google.obtenerPerfil(code);
    const cuenta = await this.#cuentas.buscarOCrear(Cuenta.nueva(perfil));
    const codigo = randomBytes(32).toString('hex');
    await this.#codigos.guardar(hash(codigo), cuenta.id, MINUTOS_CODIGO);

    const destino = new URL(this.#config.appRedirectUrl);
    destino.searchParams.set('codigo', codigo);
    return destino.toString();
  }

  async canjear(codigo) {
    const cuentaId = await this.#codigos.consumir(hash(codigo));
    if (!cuentaId) throw new AppError(401, 'El código es inválido, ya se usó o venció');

    const cuenta = await this.#cuentas.buscarPorId(cuentaId);
    const token = jwt.sign({ correo: cuenta.correo }, this.#config.jwtSecret, {
      algorithm: 'HS256',
      subject: cuenta.id,
      expiresIn: this.#config.jwtDuracion,
    });
    return { token, tipo: 'Bearer' };
  }

  async perfil(cuentaId) {
    const cuenta = await this.#cuentas.buscarPorId(cuentaId);
    if (!cuenta) throw new AppError(404, 'La cuenta no existe');
    return cuenta;
  }
}
