import { useCallback, useEffect, useState } from 'react';

// Carga una lista y permite recargarla. Ignora respuestas que ya no interesan.
export function useCarga(funcion, deps = []) {
  const [estado, setEstado] = useState({ datos: [], cargando: true, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    setEstado({ datos: [], cargando: true, error: '' });
    funcion()
      .then((datos) => vigente && setEstado({ datos, cargando: false, error: '' }))
      .catch((e) => vigente && setEstado({ datos: [], cargando: false, error: e.message }));
    return () => {
      vigente = false;
    };
  }, [...deps, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { ...estado, recargar };
}

// Ejecuta una acción y guarda el mensaje de éxito o de error para mostrarlo.
export function useAccion() {
  const [aviso, setAviso] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function ejecutar(accion, exito) {
    setAviso(null);
    setOcupado(true);
    try {
      await accion();
      if (exito) setAviso({ tipo: 'exito', texto: exito });
      return true;
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message });
      return false;
    } finally {
      setOcupado(false);
    }
  }

  const limpiar = useCallback(() => setAviso(null), []);
  return { aviso, ocupado, ejecutar, limpiar };
}
