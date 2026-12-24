import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts } from 'pdf-lib';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

const TITULOS_DOC: Record<string, string> = {
  autorizacion_compra: 'AUTORIZACION DE COMPRA',
  mutuo_asociado: 'MUTUO Y AUTORIZACION DE DESCUENTO',
  debito_empresa: 'AUTORIZACION DE DEBITO A LA EMPRESA EMPLEADORA',
};

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireCapacidad('operaciones.ver_todas');
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const docFiltro = searchParams.get('doc')?.trim() || null;
  const supabase = await crearClienteServidor();

  let docsQuery = supabase
    .from('operacion_documentos')
    .select('codigo, contenido')
    .eq('operacion_id', id)
    .eq('estado', 'generado');

  if (docFiltro) {
    docsQuery = docsQuery.eq('codigo', docFiltro);
  }

  const [opRes, docsRes] = await Promise.all([
    supabase.from('operaciones').select('numero').eq('id', id).maybeSingle(),
    docsQuery.order('codigo'),
  ]);

  const docs = (docsRes.data ?? []) as Array<{ codigo: string; contenido: string }>;
  if (docs.length === 0) {
    return NextResponse.json(
      { error: 'No hay documentos generados para esta operación.' },
      { status: 404 },
    );
  }

  const numeroOp = (opRes.data as { numero?: number } | null)?.numero ?? id.slice(0, 8);
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  for (const doc of docs) {
    let page = pdf.addPage([595, 842]); // A4
    let y = 795;

    page.drawText(TITULOS_DOC[doc.codigo] ?? doc.codigo.toUpperCase(), {
      x: 45,
      y,
      size: 13,
      font: fontBold,
    });
    y -= 18;
    page.drawText(`Operacion #${numeroOp}`, { x: 45, y, size: 9, font });
    y -= 24;

    const parrafos = doc.contenido.replace(/\r/g, '').split('\n');
    for (const p of parrafos) {
      const palabras = p.trim().split(/\s+/);
      let linea = '';
      for (const pal of palabras) {
        const candidata = linea ? `${linea} ${pal}` : pal;
        if (candidata.length > 88) {
          if (y < 55) {
            page = pdf.addPage([595, 842]);
            y = 795;
          }
          page.drawText(linea, { x: 45, y, size: 10, font });
          y -= 15;
          linea = pal;
        } else {
          linea = candidata;
        }
      }
      if (linea) {
        if (y < 55) {
          page = pdf.addPage([595, 842]);
          y = 795;
        }
        page.drawText(linea, { x: 45, y, size: 10, font });
        y -= 15;
      } else {
        y -= 8;
      }
    }
  }

  const bytes = await pdf.save();
  const sufijo = docFiltro ? `-${docFiltro}` : '';
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="op-${numeroOp}${sufijo}.pdf"`,
    },
  });
}
