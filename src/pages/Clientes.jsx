import { clientes } from '../api/index.js';
import Crud from '../components/Crud.jsx';
import Encabezado from '../components/Encabezado.jsx';
import { useCarga } from '../components/hooks.js';
import { inicial } from '../utils.js';

const campos = [
  { nombre: 'documento', etiqueta: 'Documento', maxLength: 20, soloNumeros: true },
  { nombre: 'nombre', etiqueta: 'Nombre', maxLength: 120 },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', maxLength: 150 },
  { nombre: 'telefono', etiqueta: 'Teléfono', opcional: true, maxLength: 20, soloNumeros: true },
  { nombre: 'direccion', etiqueta: 'Dirección', maxLength: 200 },
  { nombre: 'ciudad', etiqueta: 'Ciudad', maxLength: 80 },
];

const columnas = [
  {
    titulo: 'Cliente',
    valor: (f) => (
      <div className="persona">
        <span className="avatar">{inicial(f.nombre)}</span>
        <div><strong>{f.nombre}</strong><small>Doc. {f.documento}</small></div>
      </div>
    ),
  },
  {
    titulo: 'Contacto',
    valor: (f) => <div className="doble"><span>{f.correo}</span><small>{f.telefono || 'Sin teléfono'}</small></div>,
  },
  {
    titulo: 'Ubicación',
    valor: (f) => <div className="doble"><span>{f.ciudad}</span><small>{f.direccion}</small></div>,
  },
];

export default function Clientes() {
  const lista = useCarga(clientes.listar);
  return (
    <>
      <Encabezado titulo="Clientes" subtitulo="Las personas y hogares que reciben los servicios." />
      <Crud
        nombre="cliente" api={clientes} lista={lista} campos={campos} columnas={columnas}
        nombreFila={(f) => f.nombre}
      />
    </>
  );
}
