import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Mantenimiento } from '../Tipos/mantenimientos';

// ── Constantes de diseño ─────────────────────────────────────────────────────
// Página carta horizontal: 279.4 x 215.9 mm
const PW = 279.4;
const PH = 215.9;

// Márgenes: superior/inferior 25mm, laterales 15mm
const ML = 15;
const MR = 15;
const MT = 25;
const MB = 25;

const ANCHO = PW - ML - MR; // 249.4mm

// Colores
const NEGRO:         [number, number, number] = [30,  30,  30];
const AMARILLO:      [number, number, number] = [255, 193,  0];
const GRIS_CABECERA: [number, number, number] = [50,  50,  50];
const BLANCO:        [number, number, number] = [255, 255, 255];
const GRIS_FILA:     [number, number, number] = [245, 245, 245];

// Altura fija del bloque inferior R-472 (leyenda + firmas) — NUNCA cambia
const H_LEYENDA = 32;  // recuadro leyenda
const H_FIRMAS  = 24;  // recuadro firmas
const H_INFERIOR = H_LEYENDA + H_FIRMAS; // 56mm fijos al fondo

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatearFecha(fecha: string): string {
  if (!fecha) return '';
  const p = fecha.split('-');
  if (p.length !== 3) return fecha;
  return `${p[2]}/${p[1]}/${p[0]}`;
}

function trabajosTexto(d: Mantenimiento['detalles'][0]): string {
  const t: string[] = [];
  if (d.trabajoLg) t.push('LG');
  if (d.trabajoCp) t.push('CP');
  if (d.trabajoMc) t.push('MC');
  if (d.trabajoAs) t.push('AS');
  if (d.trabajoDs) t.push('DS');
  if (d.trabajoEd) t.push('ED');
  let txt = t.join(', ');
  if (d.trabajoObservacion) txt += `\n(${d.trabajoObservacion})`;
  return txt || '-';
}

function nombreArchivo(codigo: string, m: Mantenimiento): string {
  return `${codigo}_MNT-${m.anio}-${String(m.numeroCorrelativo).padStart(3, '0')}.pdf`;
}

async function cargarImagenBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = url;
  });
}

// ── Cabecera institucional ────────────────────────────────────────────────────

function dibujarCabecera(
  doc: jsPDF,
  titulo1: string,
  codigo: string,
  logoB64: string
): number {
  const y     = MT;
  const logoW = 52;
  const logoH = 26;
  const codW  = 50;
  const codX  = PW - MR - codW;
  const fH    = logoH / 4; // altura de cada fila de la tabla de código

  // Borde exterior del encabezado completo
  doc.setDrawColor(...NEGRO);
  doc.setLineWidth(0.2);
  doc.rect(ML, y, ANCHO, logoH);

  // Recuadro logo
  doc.rect(ML, y, logoW, logoH);
  if (logoB64) {
    // Mantener proporción original del logo — centrado dentro del recuadro
    const logoImgW = 38;  // ancho fijo más pequeño para respetar proporción
    const logoImgH = 20;  // alto proporcional
    const logoImgX = ML + (logoW - logoImgW) / 2;
    const logoImgY = y + (logoH - logoImgH) / 2;
    doc.addImage(logoB64, 'PNG', logoImgX, logoImgY, logoImgW, logoImgH);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...NEGRO);
    doc.text('Aduana Nacional', ML + logoW / 2, y + logoH / 2, { align: 'center' });
  }

  // Título central
  const titX = ML + logoW + 2;
  const titW = codX - titX - 2;
  doc.setTextColor(...NEGRO);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('REGISTRO', titX + titW / 2, y + 10, { align: 'center' });
  doc.setFontSize(13);
  doc.text(titulo1, titX + titW / 2, y + 19, { align: 'center' });

  // Tabla de código (esquina derecha)
  // Fila 1 — "Código" amarillo
  doc.setFillColor(...AMARILLO);
  doc.rect(codX, y, codW, fH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NEGRO);
  doc.text('Codigo', codX + codW / 2, y + fH * 0.72, { align: 'center' });

  // Fila 2 — valor del código
  doc.setFillColor(...BLANCO);
  doc.rect(codX, y + fH, codW, fH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(codigo, codX + codW / 2, y + fH * 1.75, { align: 'center' });

  // Fila 3 — "Versión" | "N° de página" amarillo
  const mitad = codW / 2;
  doc.setFillColor(...AMARILLO);
  doc.rect(codX, y + fH * 2, codW, fH, 'FD');
  doc.line(codX + mitad, y + fH * 2, codX + mitad, y + fH * 3);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('Version', codX + mitad / 2, y + fH * 2 + fH * 0.65, { align: 'center' });
  doc.text('N de', codX + mitad + mitad / 2, y + fH * 2 + fH * 0.42, { align: 'center' });
  doc.text('pagina', codX + mitad + mitad / 2, y + fH * 2 + fH * 0.88, { align: 'center' });

  // Fila 4 — "3" | "1 de 1"
  doc.setFillColor(...BLANCO);
  doc.rect(codX, y + fH * 3, codW, fH, 'FD');
  doc.line(codX + mitad, y + fH * 3, codX + mitad, y + fH * 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('3', codX + mitad / 2, y + fH * 3 + fH * 0.72, { align: 'center' });
  doc.text('1 de 1', codX + mitad + mitad / 2, y + fH * 3 + fH * 0.72, { align: 'center' });

  return y + logoH;
}

// ── Banda DATOS ───────────────────────────────────────────────────────────────

function dibujarBandaDatos(doc: jsPDF, y: number): number {
  const h = 7;
  doc.setFillColor(...NEGRO);
  doc.rect(ML, y, ANCHO, h, 'F');
  doc.setDrawColor(...NEGRO);
  doc.setLineWidth(0.1);
  doc.rect(ML, y, ANCHO, h);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...BLANCO);
  doc.text('DATOS', ML + ANCHO / 2, y + 5, { align: 'center' });
  doc.setTextColor(...NEGRO);  // resetear para lo que sigue
  return y + h;
}

// ── Filas LUGAR y ÁREA ORGANIZACIONAL ─────────────────────────────────────────

function dibujarDatosEncabezado(doc: jsPDF, y: number, lugar: string, areaOrg: string): number {
  const h = 7;

  // Fila LUGAR — fondo blanco, borde negro, texto negro
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(30, 30, 30);
  doc.setLineWidth(0.1);
  doc.rect(ML, y, ANCHO, h, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  doc.text('LUGAR:', ML + 2, y + 5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 30, 30);
  doc.text(lugar, ML + 42, y + 5);

  // Fila AREAS ORGANIZACIONAL — fondo blanco explícito, borde negro, texto negro
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(30, 30, 30);
  doc.setLineWidth(0.1);
  doc.rect(ML, y + h, ANCHO, h, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  doc.text('AREAS ORGANIZACIONAL:', ML + 2, y + h + 5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 30, 30);
  doc.text(areaOrg, ML + 60, y + h + 5);

  return y + h * 2;
}

// ── Firmas ────────────────────────────────────────────────────────────────────

function dibujarFirmas(doc: jsPDF, y: number): void {
  doc.setDrawColor(...NEGRO);
  doc.setLineWidth(0.1);
  doc.setFillColor(...BLANCO);
  doc.rect(ML, y, ANCHO, H_FIRMAS, 'FD');
  doc.line(ML + ANCHO / 2, y, ML + ANCHO / 2, y + H_FIRMAS);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NEGRO);

  // Texto pegado al fondo — deja espacio libre arriba para la firma física
  doc.text('Sello y Firma', ML + ANCHO / 4, y + H_FIRMAS - 7, { align: 'center' });
  doc.text('Personal de Soporte / Operador de Sistemas', ML + ANCHO / 4, y + H_FIRMAS - 3, { align: 'center' });
  doc.text('Sello y Firma', ML + ANCHO * 3 / 4, y + H_FIRMAS - 7, { align: 'center' });
  doc.text('Jefe Inmediato Superior', ML + ANCHO * 3 / 4, y + H_FIRMAS - 3, { align: 'center' });
}

// ── R-472: Registro de Mantenimiento Preventivo ──────────────────────────────

export async function generarR472(mantenimiento: Mantenimiento): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });

  let logoB64 = '';
  try { logoB64 = await cargarImagenBase64('/logo_aduana.png'); } catch { /* fallback */ }

  // 1. Cabecera
  let y = dibujarCabecera(doc, 'MANTENIMIENTO PREVENTIVO', 'R-472', logoB64);

  // 2. Banda DATOS
  y = dibujarBandaDatos(doc, y);

  // 3. LUGAR y ÁREAS ORGANIZACIONAL
  y = dibujarDatosEncabezado(doc, y, mantenimiento.lugar, mantenimiento.areaOrganizacional);

  // 4. Tabla de activos — siempre 5 filas
  const filasBase = mantenimiento.detalles.map(d => [
    String(d.numeroFila),
    formatearFecha(d.fecha),
    d.tipoActivo,
    d.codigoActivo,
    d.responsableActivo ?? '-',
    trabajosTexto(d),
    d.estadoEquipo,
    '',
  ]);
  const filas: string[][] = [...filasBase];
  while (filas.length < 5) {
    filas.push([String(filas.length + 1), '', '', '', '', '', '', '']);
  }

  // Calcular altura disponible para la tabla:
  // PH - y_actual - H_INFERIOR - MB = espacio para tabla
  // La tabla tiene 1 fila de cabecera + 5 filas de datos
  // Cabecera ~10mm, cada fila de datos = espacio restante / 5
  const espacioTabla = PH - y - H_INFERIOR - MB - 1;
  const altoCabecera = 10;
  const altoFila = Math.max(9, (espacioTabla - altoCabecera) / 5);

  autoTable(doc, {
    startY: y,
    margin: { left: ML, right: MR },
    head: [[
      'N', 'FECHA', 'TIPO DE\nEQUIPO', 'CODIGO DE\nACTIVO',
      'RESPONSABLE DEL\nACTIVO', 'TRABAJO\nREALIZADO',
      'ESTADO DEL\nEQUIPO', 'SELLO Y FIRMA',
    ]],
    body: filas,
    styles: {
      fontSize: 8.5,
      cellPadding: { top: 2, bottom: 2, left: 2, right: 2 },
      textColor: NEGRO,
      lineColor: NEGRO,
      lineWidth: 0.1,
      overflow: 'linebreak',
      minCellHeight: altoFila,
    },
    headStyles: {
      fillColor: GRIS_CABECERA,
      textColor: BLANCO,
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 8.5,
      minCellHeight: altoCabecera,
    },
    alternateRowStyles: { fillColor: GRIS_FILA },
    bodyStyles: { halign: 'center', valign: 'middle' },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 26 },
      2: { cellWidth: 25 },
      3: { cellWidth: 30 },
      4: { cellWidth: 46, halign: 'left' },
      5: { cellWidth: 48, halign: 'left' },
      6: { cellWidth: 26 },
      7: { cellWidth: 38 },
    },
  });

  // 5. Leyenda — posición calculada exactamente después de la tabla
  const tablaFY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  // Si la tabla terminó antes del espacio calculado, la leyenda va justo después
  // Si sobrepasó (caso extremo), va igual después
  const yLeyenda = tablaFY;

  doc.setDrawColor(...NEGRO);
  doc.setLineWidth(0.1);
  doc.setFillColor(...BLANCO);
  doc.rect(ML, yLeyenda, ANCHO, H_LEYENDA, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...NEGRO);
  doc.text('TRABAJO REALIZADO:', ML + 3, yLeyenda + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const leyItems = [
    '1.  Limpieza general (LG).',
    '2.  Cambio de pasta (CP).',
    '3.  Mantenimiento correctivo (especificar).',
    '4.  Actualizacion o instalacion de software (AS).',
    '5.  Desinstalacion de programas y dispositivos innecesarios (DS).',
    '6.  Espacio en disco (ED).',
  ];
  leyItems.forEach((item, i) => {
    doc.text(item, ML + 3, yLeyenda + 12 + i * 3.2);
  });

  // 6. Firmas
  dibujarFirmas(doc, yLeyenda + H_LEYENDA);

  doc.save(nombreArchivo('R-472', mantenimiento));
}

// ── R-473: Registro de Precintos de Seguridad ────────────────────────────────

export async function generarR473(mantenimiento: Mantenimiento): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });

  let logoB64 = '';
  try { logoB64 = await cargarImagenBase64('/logo_aduana.png'); } catch { /* fallback */ }

  // 1. Cabecera
  let y = dibujarCabecera(doc, 'PRECINTOS DE SEGURIDAD', 'R-473', logoB64);

  // 2. Banda DATOS
  y = dibujarBandaDatos(doc, y);

  // 3. LUGAR y ÁREAS ORGANIZACIONAL
  y = dibujarDatosEncabezado(doc, y, mantenimiento.lugar, mantenimiento.areaOrganizacional);

  // 4. Tabla — siempre 10 filas
  const conPrecinto = mantenimiento.detalles.filter(d => d.precintoNumero || d.precintoTipo);
  const filas: string[][] = [];

  for (let i = 0; i < 10; i++) {
    const d = conPrecinto[i];
    if (d) {
      const pmMarca = d.precintoTipo === 'PM' ? '[X]' : '[ ]';
      const paMarca = d.precintoTipo === 'PA' ? '[X]' : '[ ]';
      const justif  = `N/S/M/V ${d.precintoJustificacion ? '[X]' : '[ ]'}`;
      filas.push([
        String(i + 1),
        formatearFecha(d.fecha),
        mantenimiento.areaOrganizacional,
        d.codigoActivo,
        d.responsableActivo ?? '-',
        `PM ${pmMarca}  PA ${paMarca}`,
        justif,
        d.precintoNumero ?? '',
      ]);
    } else {
      filas.push([String(i + 1), '', '', '', '', 'PM [ ]  PA [ ]', 'N/S/M/V [ ]', '']);
    }
  }

  autoTable(doc, {
    startY: y,
    margin: { left: ML, right: MR },
    head: [[
      'N', 'FECHA', 'AREA\nORGANIZACIONAL',
      'CODIGO DE\nACTIVO FIJO', 'RESPONSABLE\nDEL EQUIPO',
      'TIPO DE PRECINTO', 'JUSTIFICACION', 'N DE PRECINTO',
    ]],
    body: filas,
    styles: {
      fontSize: 8,
      cellPadding: { top: 2.5, bottom: 2.5, left: 2, right: 2 },
      textColor: NEGRO,
      lineColor: NEGRO,
      lineWidth: 0.1,
      minCellHeight: 8.5,
    },
    headStyles: {
      fillColor: GRIS_CABECERA,
      textColor: BLANCO,
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 8,
    },
    bodyStyles: { halign: 'center', valign: 'middle' },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 24 },
      2: { cellWidth: 36 },
      3: { cellWidth: 30 },
      4: { cellWidth: 42, halign: 'left' },
      5: { cellWidth: 32 },
      6: { cellWidth: 46 },
      7: { cellWidth: 29 },
    },
  });

  const tablaFY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  // 5. Firmas
  const firmasY = tablaFY + 2;
  dibujarFirmas(doc, firmasY);

  // 6. Leyenda al pie (fuera del recuadro)
  const leyY = firmasY + H_FIRMAS + 3;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...NEGRO);
  doc.text(
    'PM: Precinto Metalico.  PA: Precinto Adhesivo.  N: Nuevo.  S: Soporte Tecnico.  M: Mantenimiento.  V: Valoracion Tecnica.',
    ML, leyY
  );

  doc.save(nombreArchivo('R-473', mantenimiento));
}
