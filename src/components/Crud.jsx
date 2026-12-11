import { useState } from 'react';
import Aviso from './Aviso.jsx';
import Formulario from './Formulario.jsx';
import Icono from './Icono.jsx';
import Modal from './Modal.jsx';
import Tabla from './Tabla.jsx';
import { useAccion } from './hooks.js';

const textoDeFila = (fila) =>
  Object.values(fila).filter((v) => typeof v === 'string' || typeof v === 'number').join(' ').toLowerCase();

// Listar, crear, editar y eliminar. Lo reutilizan clientes, servicios, consumos y PQRS.
// El formulario se abre en una ventana: así la tabla siempre queda a la vista.
export default function Crud({
  nombre, etiquetaNuevo = `Nuevo ${nombre}`, api, lista, columnas, campos, camposEdicion = campos, inicial,
  editable = () => true, accionesExtra, aviso: avisoExterno, nombreFila = (f) => `${nombre} ${f.id}`,
}) {
  const [modal, setModal] = useState(null); // { fila: registro | null }
  const [porBorrar, setPorBorrar] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const { aviso, ocupado, ejecutar, limpiar } = useAccion();

  const texto = busqueda.trim().toLowerCase();
  const filas = texto ? lista.datos.filter((f) => textoDeFila(f).includes(texto)) : lista.datos;
  const cerrarModal = () => setModal(null);

  function abrir(fila = null) {
    limpiar();
    setModal({ fila });
  }

  async function guardar(datos) {
    const { fila } = modal;
    const ok = await ejecutar(
      () => (fila ? api.editar(fila.id, datos) : api.crear(datos)),
      fila ? 'Cambios guardados' : 'Registro creado',
    );
    if (!ok) return;
    cerrarModal();
    lista.recargar();
  }

  async function eliminar() {
    const fila = porBorrar;
    setPorBorrar(null);
    if (await ejecutar(() => api.eliminar(fila.id), 'Registro eliminado')) lista.recargar();
  }

  const errorEnModal = modal && aviso?.tipo === 'error' ? aviso : null;

  return (
    <>
      <div className="barra-herramientas">
        <label className="buscador">
          <Icono nombre="buscar" />
          <input
            type="search" placeholder="Buscar…" aria-label="Buscar" value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>
        <span className="contador">{filas.length} {filas.length === 1 ? 'registro' : 'registros'}</span>
        <button className="btn btn-oro" onClick={() => abrir()}>
          <Icono nombre="mas" /> {etiquetaNuevo}
        </button>
      </div>

      <Aviso aviso={modal ? null : (avisoExterno ?? aviso)} error={lista.error} />

      <Tabla
        columnas={columnas}
        filas={filas}
        cargando={lista.cargando}
        vacio={texto ? 'Ningún registro coincide con la búsqueda' : 'Aún no hay registros'}
        acciones={(fila) => (
          <>
            {editable(fila) && (
              <button className="btn btn-icono" title="Editar" aria-label="Editar" onClick={() => abrir(fila)}>
                <Icono nombre="editar" />
              </button>
            )}
            {editable(fila) && (
              <button
                className="btn btn-icono btn-peligro" title="Eliminar" aria-label="Eliminar"
                disabled={ocupado} onClick={() => setPorBorrar(fila)}
              >
                <Icono nombre="borrar" />
              </button>
            )}
            {accionesExtra?.(fila)}
          </>
        )}
      />

      {modal && (
        <Modal titulo={modal.fila ? `Editar ${nombre} ${modal.fila.id}` : etiquetaNuevo} onCerrar={cerrarModal}>
          <Aviso aviso={errorEnModal} />
          <Formulario
            key={modal.fila?.id ?? 'nuevo'}
            campos={modal.fila ? camposEdicion : campos}
            inicial={modal.fila ?? inicial}
            onEnviar={guardar}
            onCancelar={cerrarModal}
            ocupado={ocupado}
          />
        </Modal>
      )}

      {porBorrar && (
        <Modal
          titulo="Confirmar eliminación"
          onCerrar={() => setPorBorrar(null)}
          pie={(
            <>
              <button className="btn btn-fantasma" onClick={() => setPorBorrar(null)}>Cancelar</button>
              <button className="btn btn-rojo" onClick={eliminar}>Sí, eliminar</button>
            </>
          )}
        >
          <p className="confirmacion">
            ¿Seguro que desea eliminar <strong>{nombreFila(porBorrar)}</strong>? Esta acción no se puede deshacer.
          </p>
        </Modal>
      )}
    </>
  );
}
