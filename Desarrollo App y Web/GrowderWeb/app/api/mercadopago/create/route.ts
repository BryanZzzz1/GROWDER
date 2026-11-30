import { MercadoPagoConfig, Preference } from 'mercadopago';
import { NextResponse } from 'next/server';
import { obtenerPedidoCobrable } from '@/src/lib/server/pedidoCobrable';

export async function POST(request: Request) {
  try {
    const { codigoPedido } = await request.json();

    // El monto se recalcula en el servidor
    const cobro = await obtenerPedidoCobrable(codigoPedido);
    if (!cobro.ok) {
      return NextResponse.json({ error: cobro.error }, { status: cobro.status });
    }

    const client = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN || ''
    });

    const preference = new Preference(client);

    let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    if (baseUrl.endsWith('/')) {
      baseUrl = baseUrl.slice(0, -1);
    }

    const response = await preference.create({
      body: {
        // Permite verificar después a qué pedido pertenece cada pago
        external_reference: cobro.codigoPedido,
        items: [
          {
            id: cobro.codigoPedido,
            title: 'Compra en SuMateCL',
            quantity: 1,
            unit_price: cobro.total,
          }
        ],
        back_urls: {
          success: `${baseUrl}/pago/exito?orden=${cobro.codigoPedido}&monto=${cobro.total}`,
          failure: `${baseUrl}/pago/fracaso?motivo=rechazado&orden=${cobro.codigoPedido}`,
          pending: `${baseUrl}/pago/fracaso?motivo=pendiente&orden=${cobro.codigoPedido}`
        },
        auto_return: 'approved',
      }
    });

    return NextResponse.json({ url: response.init_point });

  } catch (error) {
    console.error('Error al crear preferencia MP:', error);
    return NextResponse.json({ error: 'Error al conectar con Mercado Pago' }, { status: 500 });
  }
}
