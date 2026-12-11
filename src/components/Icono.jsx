// Iconos de trazo (24×24). Se dibujan en línea para no depender de ninguna librería.
const FORMAS = {
  inicio: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" /></>,
  clientes: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M18 14.3c2 .8 3.5 2.6 3.5 5.7" /></>,
  servicios: <><path d="M9 2v5" /><path d="M15 2v5" /><path d="M6 7h12v4a6 6 0 0 1-12 0V7Z" /><path d="M12 17v5" /></>,
  consumos: <><path d="M4 18a9 9 0 1 1 16 0" /><path d="m12 14 4-5" /><circle cx="12" cy="14" r="1.2" /></>,
  facturas: <><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z" /><path d="M9 8h6" /><path d="M9 12h6" /></>,
  pqrs: <><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8.5 9.5h7" /><path d="M8.5 12.5h4" /></>,
  agua: <path d="M12 3s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11Z" />,
  energia: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  gas: <path d="M12 22c4 0 7-2.8 7-6.6 0-3-1.8-4.8-3.2-6.4-.6 1.4-1.4 2-2.3 2.4C13.8 8 12.6 4.8 10 2c.3 3.4-1.8 5.2-3.4 7.2C5.3 10.8 5 12.5 5 15.4 5 19.2 8 22 12 22Z" />,
  salir: <><path d="M9 4H5v16h4" /><path d="m16 8 4 4-4 4" /><path d="M20 12H9" /></>,
  buscar: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></>,
  mas: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  editar: <><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>,
  borrar: <><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="m6 7 1 13h10l1-13" /><path d="M10 11v6" /><path d="M14 11v6" /></>,
  descargar: <><path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M4 20h16" /></>,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  cerrar: <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  alerta: <><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 10v4" /><path d="M12 17.2v.1" /></>,
  temperatura: <path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z" />,
  lluvia: <><path d="M7 15a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.5 8 3.5 3.5 0 0 1 17.5 15H7Z" /><path d="m9 18-1 2" /><path d="m13 18-1 2" /><path d="m17 18-1 2" /></>,
  flecha: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  vacio: <><path d="m3 13 3-8h12l3 8" /><path d="M3 13v6h18v-6h-5l-1.5 2h-5L8 13H3Z" /></>,
};

export const TIPO_ICONO = { Acueducto: 'agua', Energía: 'energia', Gas: 'gas' };

export default function Icono({ nombre, tam = 18 }) {
  return (
    <svg
      viewBox="0 0 24 24" width={tam} height={tam} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
    >
      {FORMAS[nombre]}
    </svg>
  );
}
