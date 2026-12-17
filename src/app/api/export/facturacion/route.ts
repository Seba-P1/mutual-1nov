import { NextResponse } from 'next/server';
import writeXlsxFile from 'write-excel-file/node';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcFacturacionComercios, type FacturacionComercioResumen } from '@/lib/rpc/facturacion';

export async function GET(request: Request) {
  await requireCapacidad('facturacion.ver');
  const { searchParams } = new URL(request.url);
  const desde = searchParams.get('desde') || new Date().toISOString().slice(0, 8) + '01';
  const hasta = searchParams.get('hasta') || new Date().toISOString().slice(0, 10);

  const res = await rpcFacturacionComercios({ p_desde: desde, p_hasta: hasta });
  if (!res.ok) {
    return NextResponse.json({ error: res.mensaje }, { status: 400 });
  }

  const columns = [
    { header: 'Comercio', type: String, value: (r: FacturacionComercioResumen) => r.comercio },
    {
      header: 'Entregadas',
      type: Number,
      value: (r: FacturacionComercioResumen) => r.operaciones_entregadas,
    },
    {
      header: 'Financiado ($)',
      type: Number,
      value: (r: FacturacionComercioResumen) => r.financiado_centavos / 100,
    },
    { header: 'Con Factura', type: Number, value: (r: FacturacionComercioResumen) => r.facturas },
    {
      header: 'Facturado ($)',
      type: Number,
      value: (r: FacturacionComercioResumen) => r.facturado_centavos / 100,
    },
    {
      header: 'Sin Factura',
      type: Number,
      value: (r: FacturacionComercioResumen) => r.sin_factura,
    },
    {
      header: 'Diferencia ($)',
      type: Number,
      value: (r: FacturacionComercioResumen) => r.diferencia_centavos / 100,
    },
  ];

  const buffer = await writeXlsxFile(res.dato, { columns }).toBuffer();

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="facturacion-comercios-${desde}_${hasta}.xlsx"`,
    },
  });
}
