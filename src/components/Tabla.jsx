import Icono from './Icono.jsx';

// columnas: [{ titulo, valor: (fila) => contenido }]
export default function Tabla({ columnas, filas, cargando, acciones, vacio = 'Aún no hay registros' }) {
  const total = columnas.length + (acciones ? 1 : 0);

  if (cargando) {
    return (
      <div className="tabla-marco" aria-busy="true">
        {Array.from({ length: 5 }, (_, i) => (
          <div className="esqueleto-fila" key={i} style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }}>
            {Array.from({ length: total }, (_, j) => <span className="esqueleto" key={j} />)}
          </div>
        ))}
      </div>
    );
  }

  if (!filas.length) {
    return (
      <div className="tabla-marco vacio">
        <Icono nombre="vacio" tam={34} />
        <p>{vacio}</p>
      </div>
    );
  }

  return (
    <div className="tabla-marco">
      <div className="desplazable">
        <table>
          <thead>
            <tr>
              {columnas.map((c) => <th key={c.titulo}>{c.titulo}</th>)}
              {acciones && <th className="th-acciones">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <tr key={fila.id}>
                {columnas.map((c) => <td key={c.titulo} data-label={c.titulo}>{c.valor(fila)}</td>)}
                {acciones && (
                  <td className="celda-acciones"><div className="acciones">{acciones(fila)}</div></td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
