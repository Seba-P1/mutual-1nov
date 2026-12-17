import { NextResponse } from 'next/server';
import writeXlsxFile from 'write-excel-file/node';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function GET(request: Request) {
  await requireCapacidad('reportes.ver');
  const { searchParams } = new URL(request.url);
  const formato = searchParams.get('formato') === 'csv' ? 'csv' : 'xlsx';
  const desde = searchParams.get('desde') || new Date().toISOString().slice(0, 8) + '01';
  const hasta = searchParams.get('hasta') || new Date().toISOString().slice(0, 10);

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from('operaciones') as any)
    .select(
      'numero, estado, tipo, origen, precio_lista_centavos, total_a_pagar_centavos, created_at, comercios(nombre_fantasia)',
    )
    .gte('created_at', `${desde}T00:00:00Z`)
    .lte('created_at', `${hasta}T23:59:59Z`)
    .order('created_at', { ascending: false })
    .limit(2000);

  const filas = (
    (data ?? []) as Array<{
      numero: number;
      estado: string;
      tipo: string;
      origen: string;
      precio_lista_centavos: number;
      total_a_pagar_centavos: number | null;
      created_at: string;
      comercios: { nombre_fantasia: string } | null;
    }>
  ).map((o) => ({
    numero: o.numero,
    fecha: o.created_at.slice(0, 10),
    comercio: o.comercios?.nombre_fantasia ?? '',
    tipo: o.tipo,
    origen: o.origen,
    estado: o.estado,
    lista: o.precio_lista_centavos / 100,
    total: (o.total_a_pagar_centavos ?? o.precio_lista_centavos) / 100,
  }));

  if (formato === 'csv') {
    const header = 'Operacion;Fecha;Comercio;Tipo;Origen;Estado;PrecioLista;Total';
    const body = filas.map((f) =>
      [f.numero, f.fecha, `"${f.comercio}"`, f.tipo, f.origen, f.estado, f.lista, f.total].join(
        ';',
      ),
    );
    return new NextResponse(`\uFEFF${[header, ...body].join('\r\n')}`, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="reporte-operaciones-${desde}_${hasta}.csv"`,
      },
    });
  }

  type Fila = (typeof filas)[number];
  const columns = [
    { header: 'Operacion #', type: Number, value: (r: Fila) => r.numero },
    { header: 'Fecha', type: String, value: (r: Fila) => r.fecha },
    { header: 'Comercio', type: String, value: (r: Fila) => r.comercio },
    { header: 'Tipo', type: String, value: (r: Fila) => r.tipo },
    { header: 'Origen', type: String, value: (r: Fila) => r.origen },
    { header: 'Estado', type: String, value: (r: Fila) => r.estado },
    { header: 'Precio Lista ($)', type: Number, value: (r: Fila) => r.lista },
    { header: 'Total a Pagar ($)', type: Number, value: (r: Fila) => r.total },
  ];

  const buffer = await writeXlsxFile(filas, { columns }).toBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="reporte-operaciones-${desde}_${hasta}.xlsx"`,
    },
  });
}
