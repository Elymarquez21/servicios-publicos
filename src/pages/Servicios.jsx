import { clientes, contratados } from '../api/index.js';
import Crud from '../components/Crud.jsx';
import Encabezado from '../components/Encabezado.jsx';
import { useCarga } from '../components/hooks.js';
import { Estado, TipoServicio } from '../components/Insignia.jsx';
import { fecha } from '../utils.js';

const TIPOS = ['Acueducto', 'Energía', 'Gas'].map((t) => [t, t]);
const comunes = [
  { nombre: 'tipo', etiqueta: 'Tipo', opciones: TIPOS },
  { nombre: 'direccion', etiqueta: 'Dirección del servicio', maxLength: 200 },
];

export default function Servicios() {
  const lista = useCarga(contratados.listar);
  const listaClientes = useCarga(clientes.listar);
  const nombre = (id) => listaClientes.datos.find((c) => c.id === id)?.nombre ?? id;

  const campos = [
    { nombre: 'cliente_id', etiqueta: 'Cliente', numerico: true, opciones: listaClientes.datos.map((c) => [c.id, c.nombre]) },
    ...comunes,
    { nombre: 'fecha_inicio', etiqueta: 'Fecha de inicio', tipo: 'date', opcional: true },
  ];
  const camposEdicion = [
    ...comunes,
    { nombre: 'fecha_inicio', etiqueta: 'Fecha de inicio', tipo: 'date' },
    { nombre: 'estado', etiqueta: 'Estado', numerico: true, opciones: [[1, 'Activo'], [0, 'Inactivo']] },
  ];
  const columnas = [
    { titulo: 'Cliente', valor: (f) => <strong>{nombre(f.cliente_id)}</strong> },
    { titulo: 'Servicio', valor: (f) => <TipoServicio tipo={f.tipo} /> },
    { titulo: 'Dirección', valor: (f) => f.direccion },
    { titulo: 'Inicio', valor: (f) => fecha(f.fecha_inicio) },
    { titulo: 'Estado', valor: (f) => <Estado valor={f.estado === 1 ? 'Activo' : 'Inactivo'} /> },
  ];

  return (
    <>
      <Encabezado titulo="Servicios" subtitulo="Acueducto, energía y gas contratados por cada cliente." />
      <Crud
        nombre="servicio" api={contratados} lista={lista} columnas={columnas}
        campos={campos} camposEdicion={camposEdicion}
        nombreFila={(f) => `${f.tipo} de ${nombre(f.cliente_id)}`}
      />
    </>
  );
}
