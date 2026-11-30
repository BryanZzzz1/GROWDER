import { NextResponse } from 'next/server';
import { WebpayPlus, Options, IntegrationApiKeys, Environment, IntegrationCommerceCodes } from 'transbank-sdk';
import { obtenerPedidoCobrable } from '@/src/lib/server/pedidoCobrable';
import { obtenerDominioReal } from '@/src/lib/server/dominio';

export async function POST(request: Request) {
  try {
    const { codigoPedido } = await request.json();

    // 1. El monto se recalcula en el servidor
    const cobro = await obtenerPedidoCobrable(codigoPedido);
    if (!cobro.ok) {
      return NextResponse.json({ error: cobro.error }, { status: cobro.status });
    }

    // 2. Configurar Transbank en modo INTEGRACIÓN (Pruebas)
    const tx = new WebpayPlus.Transaction(
      new Options(
        IntegrationCommerceCodes.WEBPAY_PLUS,
        IntegrationApiKeys.WEBPAY,
        Environment.Integration
      )
    );

    // 3. Crear la transacción en Webpay
    const response = await tx.create(
      cobro.codigoPedido,
      `sesion-${Date.now()}`,
      cobro.total,
      `${obtenerDominioReal(request)}/api/webpay/commit`
    );

    // 4. Devolver el token y la URL al frontend
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error al crear transacción Webpay:', error);
    return NextResponse.json({ error: 'No fue posible iniciar el pago con Webpay.' }, { status: 500 });
  }
}
