import { useEffect, useState } from 'react';
import { auth } from './api/index.js';
import { sesion, urlLogin } from './api/cliente.js';
import Aviso from './components/Aviso.jsx';
import Icono from './components/Icono.jsx';
import Clientes from './pages/Clientes.jsx';
import Consumos from './pages/Consumos.jsx';
import Facturas from './pages/Facturas.jsx';
import Inicio from './pages/Inicio.jsx';
import Pqrs from './pages/Pqrs.jsx';
import Servicios from './pages/Servicios.jsx';
import { inicial } from './utils.js';

const PAGINAS = [
  { nombre: 'Inicio', icono: 'inicio', Pagina: Inicio },
  { nombre: 'Clientes', icono: 'clientes', Pagina: Clientes },
  { nombre: 'Servicios', icono: 'servicios', Pagina: Servicios },
  { nombre: 'Consumos', icono: 'consumos', Pagina: Consumos },
  { nombre: 'Facturas', icono: 'facturas', Pagina: Facturas },
  { nombre: 'PQRS', icono: 'pqrs', Pagina: Pqrs },
];

// El código sirve una sola vez, así que el canje se hace una sola vez,
// fuera de React (StrictMode ejecuta los efectos dos veces).
const codigo = new URLSearchParams(window.location.search).get('codigo');
if (codigo) window.history.replaceState({}, '', window.location.pathname);
const canje = codigo ? auth.canjear(codigo).then(({ token }) => sesion.guardar(token)) : Promise.resolve();

function Marca() {
  return (
    <div className="marca">
      <span className="marca-logo"><Icono nombre="energia" tam={22} /></span>
      <span className="marca-texto">Servicios<br />Públicos</span>
    </div>
  );
}

function Ingreso({ error }) {
  return (
    <div className="ingreso">
      <section className="ingreso-hero">
        <Marca />
        <div>
          <h1>Agua, energía y gas<br />en <em>un solo lugar</em>.</h1>
          <p>
            Administre clientes, consumos, facturas y PQRS de sus servicios públicos domiciliarios,
            con reportes en PDF y análisis de consumo con IA.
          </p>
          <ul className="ingreso-chips">
            <li><Icono nombre="agua" /> Acueducto</li>
            <li><Icono nombre="energia" /> Energía</li>
            <li><Icono nombre="gas" /> Gas</li>
          </ul>
        </div>
        <small>© {new Date().getFullYear()} Servicios Públicos</small>
      </section>

      <section className="ingreso-panel">
        <div className="ingreso-tarjeta">
          <h2>Bienvenido</h2>
          <p>Inicie sesión con su cuenta de Google para continuar.</p>
          <Aviso error={error} />
          <a className="btn-google" href={urlLogin}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
              <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            Continuar con Google
          </a>
          <small>Su sesión se cierra automáticamente al vencer el token.</small>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [listo, setListo] = useState(false);
  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState('');
  const [pagina, setPagina] = useState('Inicio');
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    sesion.alExpirar((mensaje) => {
      setPerfil(null);
      setError(mensaje);
    });
    canje
      .then(async () => {
        if (sesion.activa()) setPerfil(await auth.perfil());
      })
      .catch((e) => setError(e.message))
      .finally(() => setListo(true));
  }, []);

  function salir() {
    sesion.cerrar();
    setPerfil(null);
    setError('');
    setPagina('Inicio');
    setMenuAbierto(false);
  }

  function navegar(nombre) {
    setPagina(nombre);
    setMenuAbierto(false);
    window.scrollTo({ top: 0 });
  }

  if (!listo) {
    return (
      <div className="pantalla-carga" role="status" aria-label="Cargando">
        <span className="rueda" />
      </div>
    );
  }

  if (!perfil) return <Ingreso error={error} />;

  const nombre = perfil.nombre || perfil.correo;
  const { Pagina } = PAGINAS.find((p) => p.nombre === pagina);

  return (
    <div className="app">
      <header className="barra-movil">
        <button className="btn btn-icono" aria-label="Abrir menú" onClick={() => setMenuAbierto(true)}>
          <Icono nombre="menu" tam={22} />
        </button>
        <Marca />
      </header>

      {menuAbierto && <div className="velo-menu" onClick={() => setMenuAbierto(false)} />}

      <aside className={`lateral${menuAbierto ? ' abierto' : ''}`}>
        <Marca />
        <nav className="menu" aria-label="Principal">
          {PAGINAS.map((p) => (
            <button
              key={p.nombre} className="enlace"
              aria-current={p.nombre === pagina ? 'page' : undefined}
              onClick={() => navegar(p.nombre)}
            >
              <Icono nombre={p.icono} tam={20} /> {p.nombre}
            </button>
          ))}
        </nav>

        <div className="usuario">
          {perfil.foto_url ? (
            <img className="avatar" src={perfil.foto_url} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span className="avatar">{inicial(nombre)}</span>
          )}
          <div className="usuario-datos">
            <strong>{nombre}</strong>
            {perfil.nombre && <small>{perfil.correo}</small>}
          </div>
          <button className="btn btn-icono" title="Cerrar sesión" aria-label="Cerrar sesión" onClick={salir}>
            <Icono nombre="salir" />
          </button>
        </div>
      </aside>

      <main className="contenido">
        <div className="pagina" key={pagina}>
          <Pagina nombre={nombre.split(' ')[0]} navegar={navegar} />
        </div>
      </main>
    </div>
  );
}
