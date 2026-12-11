import { useState } from 'react';
import { clientes, pqrs, reportes } from '../api/index.js';
import Aviso from '../components/Aviso.jsx';
import Crud from '../components/Crud.jsx';
import Encabezado from '../components/Encabezado.jsx';
import Formulario from '../components/Formulario.jsx';
import Icono from '../components/Icono.jsx';
import Modal from '../components/Modal.jsx';
import { useAccion, useCarga } from '../components/hooks.js';
import Insignia, { Estado } from '../components/Insignia.jsx';
import { fecha } from '../utils.js';

const comunes = [
  { nombre: 'tipo', etiqueta: 'Tipo', opciones: ['Petición', 'Queja', 'Reclamo', 'Sugerencia'].map((t) => [t, t]) },
  { nombre: 'asunto', etiqueta: 'Asunto', maxLength: 150 },
  { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', maxLength: 2000 },
];

const camposRespuesta = [{ nombre: 'respuesta', etiqueta: 'Respuesta revisada', tipo: 'textarea', maxLength: 4000 }];

export default function Pqrs() {
  const lista = useCarga(pqrs.listar);
  const listaClientes = useCarga(clientes.listar);
  const [respondiendo, setRespondiendo] = useState(null);
  const { aviso, ocupado, ejecutar, limpiar } = useAccion();
  const nombre = (id) => listaClientes.datos.find((c) => c.id === id)?.nombre ?? id;

  const campos = [
    { nombre: 'cliente_id', etiqueta: 'Cliente', numerico: true, opciones: listaClientes.datos.map((c) => [c.id, c.nombre]) },
    ...comunes,
  ];
  const columnas = [
    { titulo: 'N.º', valor: (f) => <span className="tenue">#{f.id}</span> },
    {
      titulo: 'Solicitud',
      valor: (f) => (
        <div className="doble ancho-texto">
          <span><Insignia tono="rojo">{f.tipo}</Insignia> <strong>{f.asunto}</strong></span>
          <small className="recorte">{f.descripcion}</small>
        </div>
      ),
    },
    {
      titulo: 'Cliente',
      valor: (f) => <div className="doble"><span>{nombre(f.cliente_id)}</span><small>{fecha(f.creada_en)}</small></div>,
    },
    { titulo: 'Estado', valor: (f) => <Estado valor={f.estado} /> },
    { titulo: 'Respuesta', valor: (f) => (f.respuesta ? <small className="recorte ancho-texto">{f.respuesta}</small> : <span className="tenue">—</span>) },
  ];

  async function responder({ respuesta }) {
    const ok = await ejecutar(() => pqrs.responder(respondiendo.id, respuesta), 'Respuesta registrada');
    if (!ok) return;
    setRespondiendo(null);
    lista.recargar();
  }

  return (
    <>
      <Encabezado
        titulo="PQRS"
        subtitulo="Peticiones, quejas, reclamos y sugerencias de los clientes."
        acciones={(
          <button
            className="btn btn-fantasma" disabled={ocupado}
            onClick={() => ejecutar(() => reportes.pqrs(), 'Reporte descargado')}
          >
            <Icono nombre="descargar" /> Reporte con borradores de IA (PDF)
          </button>
        )}
      />
      <Aviso aviso={respondiendo ? null : aviso} />
      <Crud
        nombre="PQRS" etiquetaNuevo="Nueva PQRS" api={pqrs} lista={lista} columnas={columnas}
        campos={campos} camposEdicion={comunes}
        nombreFila={(f) => `la PQRS ${f.id}`}
        editable={(f) => f.estado === 'abierta'}
        accionesExtra={(f) => f.estado === 'abierta' && (
          <button className="btn btn-sm btn-oro" onClick={() => { limpiar(); setRespondiendo(f); }}>
            <Icono nombre="pqrs" tam={15} /> Responder
          </button>
        )}
      />

      {respondiendo && (
        <Modal titulo={`Responder PQRS #${respondiendo.id}`} onCerrar={() => setRespondiendo(null)}>
          <blockquote className="cita">
            <strong>{respondiendo.asunto}</strong>
            <p>{respondiendo.descripcion}</p>
          </blockquote>
          <Aviso aviso={aviso?.tipo === 'error' ? aviso : null} />
          <Formulario
            key={respondiendo.id}
            campos={camposRespuesta}
            onEnviar={responder}
            onCancelar={() => setRespondiendo(null)}
            ocupado={ocupado}
            textoEnviar="Enviar respuesta"
          />
        </Modal>
      )}
    </>
  );
}
