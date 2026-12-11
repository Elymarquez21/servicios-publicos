import Icono from './Icono.jsx';

export default function Aviso({ aviso, error }) {
  const dato = error ? { tipo: 'error', texto: error } : aviso;
  if (!dato) return null;
  return (
    <p className={`aviso ${dato.tipo}`} role={dato.tipo === 'error' ? 'alert' : 'status'}>
      <Icono nombre={dato.tipo === 'error' ? 'alerta' : 'check'} />
      <span>{dato.texto}</span>
    </p>
  );
}
