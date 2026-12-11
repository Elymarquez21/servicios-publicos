import { createRequire } from 'node:module';
import PDFDocument from 'pdfkit';
import { AppError } from '../utils/errores.js';

// Fuente incluida en el PDF, para que tildes, eñes y símbolos salgan bien.
const require = createRequire(import.meta.url);
const fuente = (archivo) => require.resolve(`dejavu-fonts-ttf/ttf/${archivo}`);

const MARGEN = 50;

export const limpiar = (valor) =>
  String(valor ?? '—')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/ ?[\p{Extended_Pictographic}️‍]/gu, '')
    .replace(/[^\P{Cc}\n]/gu, ' ');

export const fechaHora = (valor) =>
  new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(valor));

export const numero = (valor) =>
  valor === null || valor === undefined
    ? '—'
    : new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(valor);

export const pesos = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(valor);

export const unidad = (tipo) => (tipo === 'Energía' ? 'kWh' : 'm³');

// Patrón Template Method: generar() fija encabezado y paginación;
// cada reporte solo implementa titulo y contenido().
export class ReporteBase {
  doc;

  get titulo() {
    throw new Error('El reporte debe definir su título');
  }

  contenido() {
    throw new Error('El reporte debe definir su contenido');
  }

  generar(correo) {
    this.doc = new PDFDocument({ size: 'A4', margin: MARGEN, bufferPages: true });
    this.doc.registerFont('normal', fuente('DejaVuSans.ttf'));
    this.doc.registerFont('negrita', fuente('DejaVuSans-Bold.ttf'));

    const partes = [];
    const listo = new Promise((resolve, reject) => {
      this.doc.on('data', (parte) => partes.push(parte));
      this.doc.on('end', () => resolve(Buffer.concat(partes)));
      this.doc.on('error', reject);
    });

    try {
      this.doc.font('negrita').fontSize(16).text(limpiar(this.titulo));
      this.doc.font('normal').fontSize(9).fillColor('#555555')
        .text(`Generado el ${fechaHora(Date.now())}`)
        .text(limpiar(`Solicitado por ${correo}`))
        .fillColor('black').moveDown();

      this.contenido();
      this.#paginar();
      this.doc.end();
    } catch (error) {
      // El PDF no se pudo dibujar: se cierra el documento y se responde 500 sin detalles internos.
      console.error('Falló la generación del PDF:', error);
      this.doc.destroy();
      throw new AppError(500, 'No fue posible generar el PDF');
    }
    return listo.catch((error) => {
      console.error('Falló la generación del PDF:', error);
      throw new AppError(500, 'No fue posible generar el PDF');
    });
  }

  get ancho() {
    return this.doc.page.width - 2 * MARGEN;
  }

  // Salta de página si no caben "alto" puntos.
  reservar(alto) {
    if (this.doc.y + alto > this.doc.page.height - MARGEN) {
      this.doc.addPage();
      return true;
    }
    return false;
  }

  subtitulo(texto) {
    this.reservar(70); // evita un título solo al final de la página
    this.doc.moveDown(0.5).font('negrita').fontSize(12)
      .text(limpiar(texto), MARGEN, undefined, { width: this.ancho });
    this.doc.moveDown(0.3);
  }

  parrafo(texto, { negrita = false, tamano = 10 } = {}) {
    this.doc.font(negrita ? 'negrita' : 'normal').fontSize(tamano)
      .text(limpiar(texto), MARGEN, undefined, { width: this.ancho });
  }

  campo(nombre, valor) {
    this.doc.font('negrita').fontSize(10)
      .text(`${nombre}: `, MARGEN, undefined, { continued: true, width: this.ancho })
      .font('normal').text(limpiar(valor));
  }

  sugerenciaIa(texto) {
    this.reservar(60);
    this.doc.moveDown(0.3).fillColor('#7a4b00');
    this.parrafo('SUGERIDO POR IA — requiere revisión humana antes de usarse', {
      negrita: true,
      tamano: 9,
    });
    this.doc.fillColor('black');
    this.parrafo(texto);
  }

  // anchos: proporciones de cada columna. El encabezado se repite en cada página.
  tabla(encabezados, anchos, filas) {
    const total = anchos.reduce((a, b) => a + b, 0);
    const columnas = anchos.map((a) => (a / total) * this.ancho);

    const medir = (celdas, tipoFuente) => {
      this.doc.font(tipoFuente).fontSize(8);
      return Math.max(
        ...celdas.map((c, i) => this.doc.heightOfString(limpiar(c), { width: columnas[i] - 8 })),
      ) + 8;
    };
    const dibujar = (celdas, tipoFuente, alto) => {
      const y = this.doc.y;
      let x = MARGEN;
      this.doc.font(tipoFuente).fontSize(8);
      celdas.forEach((celda, i) => {
        this.doc.rect(x, y, columnas[i], alto).strokeColor('#999999').stroke();
        this.doc.text(limpiar(celda), x + 4, y + 4, { width: columnas[i] - 8 });
        x += columnas[i];
      });
      this.doc.x = MARGEN;
      this.doc.y = y + alto;
    };

    const altoEncabezado = medir(encabezados, 'negrita');
    filas.forEach((fila, indice) => {
      const alto = medir(fila, 'normal');
      const nuevaPagina = this.reservar(alto + (indice === 0 ? altoEncabezado : 0));
      if (indice === 0 || nuevaPagina) dibujar(encabezados, 'negrita', altoEncabezado);
      dibujar(fila, 'normal', alto);
    });
    this.doc.moveDown(0.5);
  }

  #paginar() {
    const { start, count } = this.doc.bufferedPageRange();
    for (let i = 0; i < count; i++) {
      this.doc.switchToPage(start + i);
      // Sin quitar el margen, escribir en el pie crearía una página nueva.
      const margenInferior = this.doc.page.margins.bottom;
      this.doc.page.margins.bottom = 0;
      this.doc.font('normal').fontSize(8).fillColor('#555555').text(
        `Página ${i + 1} de ${count}`,
        MARGEN,
        this.doc.page.height - 35,
        { width: this.ancho, align: 'center', lineBreak: false },
      );
      this.doc.page.margins.bottom = margenInferior;
    }
  }
}
