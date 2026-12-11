import { useState } from 'react';
import { clientes, facturas, reportes } from '../api/index.js';
import Aviso from '../components/Aviso.jsx';
import Encabezado from '../components/Encabezado.jsx';
import Icono from '../components/Icono.jsx';
import Selector from '../components/Selector.jsx';
import Tabla from '../components/Tabla.jsx';
import { useAccion, useCarga } from '../components/hooks.js';
import { Estado, TipoServicio } from '../components/Insignia.jsx';
import { fecha, numero, periodo, pesos } from '../utils.js';

const columnas = [
  { titulo: 'Servicio', valor: (f) => <TipoServicio tipo={f.tipo} /> },
  {
    titulo: 'Periodo',
    valor: (f) => <div className="doble"><strong className="nowrap">{periodo(f.periodo)}</strong><small>Factura #{f.id}</small></div>,
  },
  { titulo: 'Consumo', valor: (f) => numero(f.consumo) },
  { titulo: 'Valor', valor: (f) => <span className="cifra">{pesos(f.valor)}</span> },
  { titulo: 'Vence', valor: (f) => <span className="nowrap">{fecha(f.fecha_vencimiento)}</span> },
  { titulo: 'Estado', valor: (f) => <Estado valor={f.estado} /> },
];

const suma = (lista) => lista.reduce((total, f) => total + Number(f.valor), 0);

// Las facturas son de solo lectura: se generan desde un consumo y solo cambian al pagarse.
function FacturasDeCliente({ clienteId }) {
  const lista = useCarga(() => facturas.porCliente(clienteId), [clienteId]);
  const { aviso, ocupado, ejecutar } = useAccion();

  async function pagar(fila) {
    if (await ejecutar(() => facturas.pagar(fila.id), 'Factura marcada como pagada')) lista.recargar();
  }

  const pendientes = lista.datos.filter((f) => f.estado === 'pendiente');
  const pagadas = lista.datos.filter((f) => f.estado === 'pagada');

  return (
    <>
      <div className="estadisticas">
        <div className="tarjeta estadistica destacada">
          <span className="etiqueta">Por pagar</span>
          <span className="valor">{lista.cargando ? '—' : pesos(suma(pendientes))}</span>
          <small>{pendientes.length} {pendientes.length === 1 ? 'factura pendiente' : 'facturas pendientes'}</small>
        </div>
        <div className="tarjeta estadistica">
          <span className="etiqueta">Pagado</span>
          <span className="valor">{lista.cargando ? '—' : pesos(suma(pagadas))}</span>
          <small>{pagadas.length} {pagadas.length === 1 ? 'factura pagada' : 'facturas pagadas'}</small>
        </div>
        <div className="tarjeta estadistica acciones-tarjeta">
          <span className="etiqueta">Historial</span>
          <button
            className="btn btn-fantasma" disabled={ocupado}
            onClick={() => ejecutar(() => reportes.consumos(clienteId), 'Reporte descargado')}
          >
            <Icono nombre="descargar" /> Historial de consumos (PDF)
          </button>
          <small>Incluye el análisis con IA</small>
        </div>
      </div>

      <Aviso aviso={aviso} error={lista.error} />
      <Tabla
        columnas={columnas} filas={lista.datos} cargando={lista.cargando}
        vacio="Este cliente aún no tiene facturas. Genérelas desde la sección Consumos."
        acciones={(f) => (
          <>
            {f.estado === 'pendiente' && (
              <button className="btn btn-sm btn-oro" disabled={ocupado} onClick={() => pagar(f)}>
                <Icono nombre="check" tam={15} /> Marcar pagada
              </button>
            )}
            <button
              className="btn btn-sm btn-fantasma" disabled={ocupado}
              onClick={() => ejecutar(() => reportes.factura(f.id), 'Factura descargada')}
            >
              <Icono nombre="descargar" tam={15} /> PDF
            </button>
          </>
        )}
      />
    </>
  );
}

export default function Facturas() {
  const listaClientes = useCarga(clientes.listar);
  const [clienteId, setClienteId] = useState('');

  return (
    <>
      <Encabezado titulo="Facturas" subtitulo="Consulte lo que debe cada cliente, registre pagos y descargue los PDF." />
      <Aviso error={listaClientes.error} />
      <Selector
        etiqueta="Cliente" valor={clienteId} onCambio={setClienteId} vacio="Seleccione un cliente…"
        opciones={listaClientes.datos.map((c) => [c.id, c.nombre])}
      />
      {clienteId && <FacturasDeCliente key={clienteId} clienteId={Number(clienteId)} />}
    </>
  );
}
