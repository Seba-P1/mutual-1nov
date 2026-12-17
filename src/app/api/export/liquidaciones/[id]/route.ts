import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import writeXlsxFile from 'write-excel-file/node';

import { requireCapacidad } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireCapacidad('liquidaciones.ver');
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const formato = searchParams.get('formato') ?? 'xlsx';

  const supabase = await crearClienteServidor();
  const [liqRes, linRes, cuotasRes] = await Promise.all([
    supabase
      .from('liquidaciones')
      .select(
        'id, mes, estado, total_esperado_centavos, total_depositado_centavos, empresas(nombre)',
      )
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('liquidacion_lineas')
      .select(
        'afiliado_id, esperado_centavos, depositado_centavos, diferencia_centavos, motivo, afiliados(apellido, nombre, dni, cuil, nro_afiliado)',
      )
      .eq('liquidacion_id', id),
    supabase
      .from('cuotas')
      .select(
        'afiliado_id, mes_liquidacion, monto_centavos, operaciones(tipo), cuota_social_reparto(base_centavos)',
      )
      .eq('liquidacion_id', id)
      .neq('estado', 'anulada'),
  ]);

  const liq = liqRes.data as {
    id: string;
    mes: string;
    estado: string;
    total_esperado_centavos: number;
    total_depositado_centavos: number;
    empresas: { nombre: string } | null;
  } | null;

  if (!liq) {
    return NextResponse.json({ error: 'Liquidación no encontrada.' }, { status: 404 });
  }

  // Group breakdown per affiliate from cuotas
  const desglose = new Map<
    string,
    { cuotaInaes: number; prestaciones: number; ordenes: number; arrastre: number }
  >();
  for (const c of (cuotasRes.data ?? []) as Array<{
    afiliado_id: string;
    mes_liquidacion: string;
    monto_centavos: number;
    operaciones: { tipo: string } | null;
    cuota_social_reparto: { base_centavos: number } | null;
  }>) {
    const entry = desglose.get(c.afiliado_id) ?? {
      cuotaInaes: 0,
      prestaciones: 0,
      ordenes: 0,
      arrastre: 0,
    };
    if (c.mes_liquidacion < liq.mes) {
      entry.arrastre += c.monto_centavos;
    } else if (c.operaciones?.tipo === 'cuota_social') {
      const base = c.cuota_social_reparto?.base_centavos ?? c.monto_centavos;
      entry.cuotaInaes += base;
      entry.prestaciones += Math.max(0, c.monto_centavos - base);
    } else {
      entry.ordenes += c.monto_centavos;
    }
    desglose.set(c.afiliado_id, entry);
  }

  const filas = (
    (linRes.data ?? []) as Array<{
      afiliado_id: string;
      esperado_centavos: number;
      depositado_centavos: number;
      diferencia_centavos: number;
      motivo: string | null;
      afiliados: {
        apellido: string;
        nombre: string;
        dni: string;
        cuil: string | null;
        nro_afiliado: string | null;
      } | null;
    }>
  )
    .map((l) => {
      const d = desglose.get(l.afiliado_id) ?? {
        cuotaInaes: 0,
        prestaciones: 0,
        ordenes: 0,
        arrastre: 0,
      };
      return {
        nro_afiliado: l.afiliados?.nro_afiliado ?? '',
        apellido: l.afiliados?.apellido ?? '',
        nombre: l.afiliados?.nombre ?? '',
        dni: l.afiliados?.dni ?? '',
        cuil: l.afiliados?.cuil ?? '',
        cuotaInaes: d.cuotaInaes,
        prestaciones: d.prestaciones,
        ordenes: d.ordenes,
        arrastre: d.arrastre,
        esperado: l.esperado_centavos,
        depositado: l.depositado_centavos,
        diferencia: l.diferencia_centavos,
        motivo: l.motivo ?? '',
      };
    })
    .sort((a, b) => a.apellido.localeCompare(b.apellido));

  const nombreBase = `liquidacion-${(liq.empresas?.nombre ?? 'empresa').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${liq.mes.slice(0, 7)}`;

  if (formato === 'csv') {
    const header = [
      'NroAfiliado',
      'Apellido',
      'Nombre',
      'DNI',
      'CUIL',
      'CuotaINAES',
      'Prestaciones',
      'OrdenesCompra',
      'Arrastre',
      'Esperado',
      'Depositado',
      'Diferencia',
      'Motivo',
    ].join(';');
    const body = filas.map((f) =>
      [
        f.nro_afiliado,
        `"${f.apellido}"`,
        `"${f.nombre}"`,
        f.dni,
        f.cuil,
        (f.cuotaInaes / 100).toFixed(2),
        (f.prestaciones / 100).toFixed(2),
        (f.ordenes / 100).toFixed(2),
        (f.arrastre / 100).toFixed(2),
        (f.esperado / 100).toFixed(2),
        (f.depositado / 100).toFixed(2),
        (f.diferencia / 100).toFixed(2),
        `"${f.motivo.replace(/"/g, '""')}"`,
      ].join(';'),
    );
    const csv = `\uFEFF${[header, ...body].join('\r\n')}`;
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${nombreBase}.csv"`,
      },
    });
  }

  if (formato === 'pdf') {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
    let page = pdf.addPage([842, 595]);
    let y = 550;

    page.drawText(
      `Mutual Unidad 1° de Noviembre — Liquidación ${liq.empresas?.nombre ?? ''} (${liq.mes.slice(0, 7)})`,
      { x: 40, y, size: 13, font: fontBold },
    );
    y -= 18;
    page.drawText(
      `Estado: ${liq.estado} | Esperado: ${pesos(liq.total_esperado_centavos)} | Depositado: ${pesos(liq.total_depositado_centavos)}`,
      { x: 40, y, size: 10, font },
    );
    y -= 24;

    for (const f of filas) {
      if (y < 50) {
        page = pdf.addPage([842, 595]);
        y = 550;
      }
      const line = `${f.nro_afiliado || '-'} | ${f.apellido}, ${f.nombre} (${f.dni}) | Esperado ${pesos(f.esperado)} | Depositado ${pesos(f.depositado)} | Dif ${pesos(f.diferencia)}`;
      page.drawText(line, { x: 40, y, size: 9, font });
      y -= 14;
    }

    const bytes = await pdf.save();
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${nombreBase}.pdf"`,
      },
    });
  }

  type Fila = (typeof filas)[number];
  const columns = [
    { header: 'N.° Afiliado', type: String, value: (r: Fila) => r.nro_afiliado },
    { header: 'Apellido', type: String, value: (r: Fila) => r.apellido },
    { header: 'Nombre', type: String, value: (r: Fila) => r.nombre },
    { header: 'DNI', type: String, value: (r: Fila) => r.dni },
    { header: 'CUIL', type: String, value: (r: Fila) => r.cuil },
    { header: 'Cuota (INAES)', type: Number, value: (r: Fila) => r.cuotaInaes / 100 },
    { header: 'Prestaciones', type: Number, value: (r: Fila) => r.prestaciones / 100 },
    { header: 'Órdenes de Compra', type: Number, value: (r: Fila) => r.ordenes / 100 },
    { header: 'Arrastre', type: Number, value: (r: Fila) => r.arrastre / 100 },
    { header: 'Esperado ($)', type: Number, value: (r: Fila) => r.esperado / 100 },
    { header: 'Depositado ($)', type: Number, value: (r: Fila) => r.depositado / 100 },
    { header: 'Diferencia ($)', type: Number, value: (r: Fila) => r.diferencia / 100 },
    { header: 'Motivo', type: String, value: (r: Fila) => r.motivo },
  ];

  const buffer = await writeXlsxFile(filas, { columns }).toBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${nombreBase}.xlsx"`,
    },
  });
}
