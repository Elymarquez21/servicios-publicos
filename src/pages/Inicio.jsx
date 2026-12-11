import { clientes, contratados, pqrs } from '../api/index.js';
import Aviso from '../components/Aviso.jsx';
import Encabezado from '../components/Encabezado.jsx';
import Icono, { TIPO_ICONO } from '../components/Icono.jsx';
import { useCarga } from '../components/hooks.js';
import Insignia from '../components/Insignia.jsx';

const TIPOS = ['Acueducto', 'Energía', 'Gas'];

function saludo() {
  const h = new Date().getHours();
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

export default function Inicio({ nombre, navegar }) {
  const cl = useCarga(clientes.listar);
  const sv = useCarga(contratados.listar);
  const pq = useCarga(pqrs.listar);

  const activos = sv.datos.filter((s) => s.estado === 1);
  const abiertas = pq.datos.filter((p) => p.estado === 'abierta');
  const porTipo = TIPOS.map((tipo) => ({ tipo, n: activos.filter((s) => s.tipo === tipo).length }));
  const maximo = Math.max(1, ...porTipo.map((t) => t.n));
  const dato = (carga, valor) => (carga.cargando ? '…' : valor);

  return (
    <>
      <Encabezado
        titulo={`${saludo()}, ${nombre}`}
        subtitulo="Este es el resumen de su operación de servicios públicos."
      />
      <Aviso error={cl.error || sv.error || pq.error} />

      <div className="estadisticas">
        <button className="tarjeta estadistica destacada enlace-tarjeta" onClick={() => navegar('Clientes')}>
          <span className="etiqueta">Clientes</span>
          <span className="valor">{dato(cl, cl.datos.length)}</span>
          <small>Registrados en el sistema</small>
          <span className="fondo-icono"><Icono nombre="clientes" tam={120} /></span>
        </button>
        <button className="tarjeta estadistica enlace-tarjeta" onClick={() => navegar('Servicios')}>
          <span className="etiqueta">Servicios activos</span>
          <span className="valor">{dato(sv, activos.length)}</span>
          <small>Acueducto, energía y gas</small>
          <span className="fondo-icono"><Icono nombre="servicios" tam={120} /></span>
        </button>
        <button className="tarjeta estadistica enlace-tarjeta" onClick={() => navegar('PQRS')}>
          <span className="etiqueta">PQRS abiertas</span>
          <span className="valor">{dato(pq, abiertas.length)}</span>
          <small>Esperando respuesta</small>
          <span className="fondo-icono"><Icono nombre="pqrs" tam={120} /></span>
        </button>
      </div>

      <div className="rejilla-dos">
        <section className="tarjeta">
          <h2 className="titulo-seccion">Servicios por tipo</h2>
          <ul className="barras">
            {porTipo.map(({ tipo, n }) => (
              <li key={tipo}>
                <span className="barra-nombre"><Icono nombre={TIPO_ICONO[tipo]} tam={16} /> {tipo}</span>
                <span className="barra-pista"><span className="barra-relleno" style={{ width: `${(n / maximo) * 100}%` }} /></span>
                <span className="barra-valor">{sv.cargando ? '…' : n}</span>
              </li>
            ))}
          </ul>
          <div className="atajos">
            <button className="btn btn-fantasma" onClick={() => navegar('Consumos')}>
              <Icono nombre="consumos" /> Registrar consumo
            </button>
            <button className="btn btn-fantasma" onClick={() => navegar('Facturas')}>
              <Icono nombre="facturas" /> Ver facturas
            </button>
          </div>
        </section>

        <section className="tarjeta">
          <h2 className="titulo-seccion">PQRS por atender</h2>
          {pq.cargando ? (
            <p className="tenue">Cargando…</p>
          ) : abiertas.length === 0 ? (
            <p className="tenue">No hay solicitudes pendientes. ¡Todo al día!</p>
          ) : (
            <ul className="lista-pqrs">
              {[...abiertas].sort((a, b) => b.id - a.id).slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Insignia tono="rojo">{p.tipo}</Insignia>
                  <span className="recorte-1">{p.asunto}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="atajos">
            <button className="btn btn-fantasma" onClick={() => navegar('PQRS')}>
              Ir a PQRS <Icono nombre="flecha" />
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
