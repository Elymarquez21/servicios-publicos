import { AppError } from '../utils/errores.js';

const COOKIE = 'oauth_state';

function leerCookie(req, nombre) {
  const par = (req.headers.cookie ?? '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${nombre}=`));
  return par?.slice(nombre.length + 1);
}

function texto(valor, nombre) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new AppError(400, `El campo ${nombre} es obligatorio`);
  }
  return valor.trim();
}

export class AuthController {
  #auth;

  constructor(auth) {
    this.#auth = auth;
  }

  iniciar = (req, res) => {
    const { state, url } = this.#auth.iniciar();
    res.cookie(COOKIE, state, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure,
      maxAge: 10 * 60 * 1000,
      path: '/api/auth/google',
    });
    res.redirect(url);
  };

  callback = async (req, res) => {
    const esperado = leerCookie(req, COOKIE);
    res.clearCookie(COOKIE, { path: '/api/auth/google' });

    // Se comprueba el state antes que nada, para evitar CSRF.
    if (!esperado || req.query.state !== esperado) {
      throw new AppError(400, 'El parámetro state no coincide. Inicie sesión de nuevo');
    }
    if (req.query.error === 'access_denied') {
      throw new AppError(400, 'Se canceló el inicio de sesión con Google');
    }
    if (req.query.error) {
      throw new AppError(400, 'Google no completó el inicio de sesión');
    }
    res.redirect(await this.#auth.completar(texto(req.query.code, 'code')));
  };

  token = async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(await this.#auth.canjear(texto(req.body?.codigo, 'codigo')));
  };

  // Solo muestra el código recibido: no lo canjea ni lo valida.
  resultado = (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ codigo: texto(req.query.codigo, 'codigo') });
  };

  perfil = async (req, res) => {
    res.json(await this.#auth.perfil(req.usuario.id));
  };
}
