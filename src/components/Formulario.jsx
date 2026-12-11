import { useState } from 'react';

// campos: [{ nombre, etiqueta, tipo?, opciones?: [[valor, texto]], numerico?, opcional?, ancho?, maxLength?, max?, soloNumeros? }]
// Para vaciar o reiniciar el formulario se cambia su "key" desde el componente padre.
function valorInicial(campo, valor) {
  if (valor === null || valor === undefined) return '';
  if (campo.tipo === 'date') return String(valor).slice(0, 10);
  if (campo.tipo === 'month') return String(valor).slice(0, 7);
  return valor;
}

export default function Formulario({ campos, inicial, onEnviar, onCancelar, ocupado, textoEnviar = 'Guardar' }) {
  const [valores, setValores] = useState(() =>
    Object.fromEntries(campos.map((c) => [c.nombre, valorInicial(c, inicial?.[c.nombre])])),
  );

  function enviar(evento) {
    evento.preventDefault();
    const datos = {};
    for (const c of campos) {
      const valor = valores[c.nombre];
      if (valor === '') {
        // Vaciar un campo opcional que tenía valor lo borra.
        if (c.opcional && inicial?.[c.nombre]) datos[c.nombre] = null;
        continue;
      }
      datos[c.nombre] = c.numerico || c.tipo === 'number' ? Number(valor) : valor;
    }
    onEnviar(datos);
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <div className="campos">
        {campos.map((c, i) => {
          const props = {
            name: c.nombre,
            'aria-label': c.etiqueta,
            value: valores[c.nombre],
            required: !c.opcional,
            autoFocus: i === 0,
            ...(c.maxLength && { maxLength: c.maxLength }),
            ...(c.soloNumeros && { inputMode: 'numeric', pattern: '[0-9]*' }),
            onChange: (e) => {
              const valor = c.soloNumeros ? e.target.value.replace(/\D/g, '') : e.target.value;
              setValores({ ...valores, [c.nombre]: valor });
            },
          };
          return (
            <label key={c.nombre} className={c.tipo === 'textarea' || c.ancho ? 'ancho' : undefined}>
              <span>{c.etiqueta}{c.opcional && <em> (opcional)</em>}</span>
              {c.opciones ? (
                <select {...props}>
                  <option value="">Seleccione…</option>
                  {c.opciones.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                </select>
              ) : c.tipo === 'textarea' ? (
                <textarea rows="4" {...props} />
              ) : (
                <input
                  type={c.tipo ?? 'text'}
                  {...(c.tipo === 'number' && { min: 0, max: c.max ?? 9999999999.99, step: '0.01' })}
                  {...props}
                />
              )}
            </label>
          );
        })}
      </div>
      <div className="formulario-pie">
        {onCancelar && <button type="button" className="btn btn-fantasma" onClick={onCancelar}>Cancelar</button>}
        <button className="btn btn-oro" disabled={ocupado}>{ocupado ? 'Guardando…' : textoEnviar}</button>
      </div>
    </form>
  );
}
