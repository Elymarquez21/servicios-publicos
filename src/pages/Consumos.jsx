import { useState } from 'react';
import { clientes, consumos, contratados, facturas } from '../api/index.js';
import Aviso from '../components/Aviso.jsx';
import Crud from '../components/Crud.jsx';
import Encabezado from '../components/Encabezado.jsx';
import Icono from '../components/Icono.jsx';
import Selector from '../components/Selector.jsx';
import { useAccion, useCarga } from '../components/hooks.js';
import { Estado } from '../components/Insignia.jsx';
import { numero, periodo } from '../utils.js';

const campos = [
  { nombre: 'periodo', etiqueta: 'Periodo', tipo: 'month' },
  { nombre: 'fecha_lectura', etiqueta: 'Fecha de lectura', tipo: 'date', opcional: true },
  { nombre: 'lectura_anterior', etiqueta: 'Lectura anterior', tipo: 'number', max: 9999999999.99 },
  { nombre: 'lectura_actual', etiqueta: 'Lectura actual', tipo: 'number', max: 9999999999.99 },
];

function Clima({ fila }) {
  const sinDato = fila.temperatura_promedio_c == null && fila.precipitacion_promedio_mm == null;
  if (sinDato) return <span className="tenue">Sin dato</span>;
  return (
    <div className="clima" title="Datos de Open-Meteo">
      {fila.temperatura_promedio_c != null && (
        <span><Icono nombre="temperatura" tam={15} />{numero(fila.temperatura_promedio_c)} °C</span>
      )}
      {fila.precipitacion_promedio_mm != null && (
        <span><Icono nombre="lluvia" tam={15} />{numero(fila.precipitacion_promedio_mm)} mm/día</span>
      )}
    </div>
  );
}

const columnas = [
  { titulo: 'Periodo', valor: (f) => <strong>{periodo(f.periodo)}</strong> },
  { titulo: 'Lecturas', valor: (f) => <span className="lecturas">{numero(f.lectura_anterior)} <i>→</i> {numero(f.lectura_actual)}</span> },
  { titulo: 'Consumo', valor: (f) => <span className="cifra">{numero(f.consumo)}</span> },
  { titulo: 'Clima del periodo', valor: (f) => <Clima fila={f} /> },
  { titulo: 'Estado', valor: (f) => <Estado valor={f.facturado ? 'Facturado' : 'Por facturar'} /> },
];

function ConsumosDeServicio({ servicioId }) {
  const lista = useCarga(() => consumos.porServicio(servicioId), [servicioId]);
  const { aviso, ejecutar } = useAccion();

  async function facturar(fila) {
    if (await ejecutar(() => facturas.crear(fila.id), 'Factura generada')) lista.recargar();
  }

  const api = { ...consumos, crear: (datos) => consumos.crear({ ...datos, servicio_id: servicioId }) };

  return (
    <>
      <Aviso aviso={aviso} />
      <Crud
        nombre="consumo" api={api} lista={lista} campos={campos} columnas={columnas}
        nombreFila={(f) => `el consumo de ${periodo(f.periodo)}`}
        editable={(f) => !f.facturado}
        accionesExtra={(f) => !f.facturado && (
          <button className="btn btn-sm btn-oro" onClick={() => facturar(f)}>
            <Icono nombre="facturas" tam={15} /> Facturar
          </button>
        )}
      />
    </>
  );
}

export default function Consumos() {
  const servicios = useCarga(contratados.listar);
  const listaClientes = useCarga(clientes.listar);
  const [servicioId, setServicioId] = useState('');
  const nombre = (id) => listaClientes.datos.find((c) => c.id === id)?.nombre ?? id;

  return (
    <>
      <Encabezado
        titulo="Consumos"
        subtitulo="Lecturas de cada servicio, con el clima del periodo para explicar las variaciones."
      />
      <Aviso error={servicios.error || listaClientes.error} />
      <Selector
        etiqueta="Servicio" valor={servicioId} onCambio={setServicioId} vacio="Seleccione un servicio…"
        opciones={servicios.datos.map((s) => [s.id, `${nombre(s.cliente_id)} — ${s.tipo} (${s.direccion})`])}
      />
      {servicioId && <ConsumosDeServicio key={servicioId} servicioId={Number(servicioId)} />}
    </>
  );
}
