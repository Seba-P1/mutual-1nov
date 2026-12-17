import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import writeXlsxFile from 'write-excel-file/node';

import { pesos } from '@/lib/formato';
import { rpcEmpresaLiquidacionDetalle } from '@/lib/rpc/empresas';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const formato = searchParams.get('formato') === 'pdf' ? 'pdf' : 'xlsx';

  const res = await rpcEmpresaLiquidacionDetalle({ p_liquidacion: id });
  if (!res.ok) {
    return NextResponse.json({ error: res.mensaje }, { status: 403 });
  }

  const detalle = res.dato;

  if (formato === 'xlsx') {
    type Linea = (typeof detalle.lineas)[number];
    const columns = [
      { header: 'N.° Afiliado', type: String, value: (r: Linea) => r.nro_afiliado ?? '' },
      { header: 'Apellido', type: String, value: (r: Linea) => r.apellido },
      { header: 'Nombre', type: String, value: (r: Linea) => r.nombre },
      { header: 'DNI', type: String, value: (r: Linea) => r.dni },
      { header: 'CUIL', type: String, value: (r: Linea) => r.cuil ?? '' },
      {
        header: 'Cuota (INAES)',
        type: Number,
        value: (r: Linea) => r.cuota_social_cuota_centavos / 100,
      },
      {
        header: 'Prestaciones',
        type: Number,
        value: (r: Linea) => r.cuota_social_prestaciones_centavos / 100,
      },
      {
        header: 'Ordenes de Compra',
        type: Number,
        value: (r: Linea) => r.ordenes_compra_centavos / 100,
      },
      {
        header: 'Arrastre',
        type: Number,
        value: (r: Linea) => r.arrastre_centavos / 100,
      },
      {
        header: 'Total ($)',
        type: Number,
        value: (r: Linea) => r.total_centavos / 100,
      },
    ];

    const buffer = await writeXlsxFile(detalle.lineas, { columns }).toBuffer();

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="planilla-${detalle.mes.slice(0, 7)}.xlsx"`,
      },
    });
  }

  // PDF generation using pdf-lib server-side
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page = pdf.addPage([842, 595]);
  let y = 550;
  page.drawText(`Mutual Unidad 1 de Noviembre - Planilla ${detalle.mes.slice(0, 7)}`, {
    x: 40,
    y,
    size: 14,
    font: fontBold,
  });
  y -= 20;
  page.drawText(
    `Estado: ${detalle.estado} | Total esperado: ${pesos(detalle.total_esperado_centavos)}`,
    {
      x: 40,
      y,
      size: 10,
      font,
    },
  );
  y -= 24;

  for (const linea of detalle.lineas) {
    if (y < 50) {
      page = pdf.addPage([842, 595]);
      y = 550;
    }
    const fila = `${linea.nro_afiliado ?? '-'} | ${linea.apellido}, ${linea.nombre} | DNI ${linea.dni} | Cuota ${pesos(linea.cuota_social_cuota_centavos)} | Prest ${pesos(linea.cuota_social_prestaciones_centavos)} | Ordenes ${pesos(linea.ordenes_compra_centavos)} | Total ${pesos(linea.total_centavos)}`;
    page.drawText(fila, { x: 40, y, size: 9, font });
    y -= 15;
  }

  const pdfBytes = await pdf.save();
  return new NextResponse(new Uint8Array(pdfBytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="planilla-${detalle.mes.slice(0, 7)}.pdf"`,
    },
  });
}
