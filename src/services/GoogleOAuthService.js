import { OAuth2Client } from 'google-auth-library';
import { AppError } from '../utils/errores.js';

// Encapsula todo lo que depende de Google (flujo Authorization Code).
export class GoogleOAuthService {
  #cliente;
  #clientId;

  constructor({ clientId, clientSecret, redirectUri }) {
    this.#clientId = clientId;
    this.#cliente = new OAuth2Client(clientId, clientSecret, redirectUri);
  }

  urlDeAutorizacion(state) {
    return this.#cliente.generateAuthUrl({
      scope: ['openid', 'email', 'profile'],
      state,
      prompt: 'select_account',
    });
  }

  async obtenerPerfil(code) {
    let datos;
    try {
      const { tokens } = await this.#cliente.getToken(code);
      const ticket = await this.#cliente.verifyIdToken({
        idToken: tokens.id_token,
        audience: this.#clientId,
      });
      datos = ticket.getPayload();
    } catch (error) {
      console.error('Falló la validación con Google:', error.message);
      // Si Google respondió y rechazó el código o el token, la sesión no es válida (401);
      // si no respondió (red, tiempo agotado, error 5xx), es una dependencia caída (502).
      const estado = error.response?.status ?? error.status;
      const rechazado = (estado >= 400 && estado < 500) || /token|audience|signature|expired/i.test(error.message ?? '');
      throw rechazado
        ? new AppError(401, 'No fue posible validar el inicio de sesión con Google')
        : new AppError(502, 'Google no responde en este momento. Intente de nuevo');
    }

    if (!datos.email_verified) {
      throw new AppError(400, 'Google no entregó un correo verificado para esta cuenta');
    }
    // Solo traduce el formato de Google; la clase Cuenta valida los datos.
    return {
      correo: datos.email,
      nombre: (datos.name ?? datos.email ?? '').slice(0, 150),
      fotoUrl: datos.picture ?? null,
    };
  }
}
