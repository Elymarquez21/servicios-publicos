// Lista desplegable de apoyo para elegir un cliente o un servicio antes de ver sus datos.
export default function Selector({ etiqueta, valor, onCambio, opciones, vacio = 'Seleccione…' }) {
  return (
    <div className="tarjeta selector">
      <label>
        {etiqueta}
        <select aria-label={etiqueta} value={valor} onChange={(e) => onCambio(e.target.value)}>
          <option value="">{vacio}</option>
          {opciones.map(([v, texto]) => <option key={v} value={v}>{texto}</option>)}
        </select>
      </label>
    </div>
  );
}
