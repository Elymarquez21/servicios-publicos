import Icono, { TIPO_ICONO } from './Icono.jsx';

// tono: ok | alerta | neutro | rojo
export default function Insignia({ tono = 'neutro', children }) {
  return <span className={`insignia ${tono}`}>{children}</span>;
}

const TONOS = {
  pendiente: 'alerta', pagada: 'ok', abierta: 'alerta', respondida: 'ok',
  Activo: 'ok', Inactivo: 'neutro', Facturado: 'ok', 'Por facturar': 'alerta',
};

const TEXTOS = { pendiente: 'Pendiente', pagada: 'Pagada', abierta: 'Abierta', respondida: 'Respondida' };

export function Estado({ valor }) {
  return <Insignia tono={TONOS[valor] ?? 'neutro'}>{TEXTOS[valor] ?? valor}</Insignia>;
}

export function TipoServicio({ tipo }) {
  return (
    <span className="tipo-servicio">
      <span className="tipo-icono"><Icono nombre={TIPO_ICONO[tipo] ?? 'servicios'} tam={16} /></span>
      {tipo}
    </span>
  );
}
