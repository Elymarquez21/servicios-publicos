// Patrón Strategy: cada tipo de servicio sabe cómo calcular su valor.
class TarifaPorUnidad {
  #precio;

  constructor(precio) {
    this.#precio = precio;
  }

  get precio() {
    return this.#precio;
  }

  calcular(consumo) {
    return Math.round(consumo * this.#precio * 100) / 100;
  }
}

// Patrón Factory: entrega la estrategia que corresponde al tipo de servicio.
export function crearTarifas(precios) {
  const estrategias = new Map(
    Object.entries(precios).map(([tipo, precio]) => [tipo, new TarifaPorUnidad(precio)]),
  );
  return (tipo) => {
    const tarifa = estrategias.get(tipo);
    if (!tarifa) throw new Error(`No hay tarifa para el servicio ${tipo}`);
    return tarifa;
  };
}
