import { MercadoPagoConfig, Payment } from 'mercadopago';
import { after, NextResponse } from 'next/server';
import { crearSupabaseServidor } from '@/src/lib/server/supabaseServidor';
import { enviarCorreoConfirmacion } from '@/src/lib/server/correoConfirmacion';

const ESTADOS_SIN_VIGENCIA = ['cancelado', 'rechazado'];

const rechazar = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  try {
    const { paymentId } = await request.json();
    if (typeof paymentId !== 'string' || !/^\d+$/.test(paymentId)) {
      return rechazar(400, 'Identificador de pago no válido.');
    }

    // 1. El estado del pago se consulta a Mercado Pago, no se confía en la URL de retorno
    const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN || '' });
    const pago = await new Payment(client).get({ id: paymentId });

    if (pago.status !== 'approved' || !pago.external_reference) {
      return rechazar(402, 'Mercado Pago no registra este pago como aprobado.');
    }

    // 2. El pedido se obtiene del pago verificado
    const supabase = crearSupabaseServidor();
    const { data: pedido } = await supabase
      .from('pedidos')
      .select('codigo_pedido, estado, total')
      .eq('codigo_pedido', pago.external_reference)
      .single();

    if (!pedido) return rechazar(404, 'Pedido no encontrado.');

    if (Number(pago.transaction_amount) !== Number(pedido.total)) {
      console.error('Monto pagado distinto al pedido:', pedido.codigo_pedido);
      return rechazar(409, 'El monto pagado no coincide con el pedido.');
    }

    if (ESTADOS_SIN_VIGENCIA.includes(pedido.estado)) {
      console.error('Pago aprobado sobre un pedido sin vigencia:', pedido.codigo_pedido);
      return rechazar(409, `Recibimos tu pago, pero el pedido ${pedido.codigo_pedido} ya no está vigente. Contáctanos.`);
    }

    // 3. Confirmar solo si sigue pendiente y enviar el comprobante
    if (pedido.estado === 'pendiente') {
      const { error } = await supabase.rpc('confirmar_pago_pedido', {
        p_codigo_pedido: pedido.codigo_pedido,
      });
      if (error) {
        console.error('Error en RPC confirmar_pago_pedido:', error);
        return rechazar(500, 'No fue posible confirmar el pedido.');
      }
      after(() => enviarCorreoConfirmacion(pedido.codigo_pedido));
    }

    return NextResponse.json({ orden: pedido.codigo_pedido, monto: Number(pedido.total) });
  } catch (error) {
    console.error('Error al verificar pago de Mercado Pago:', error);
    return rechazar(502, 'No fue posible verificar el pago con Mercado Pago.');
  }
}
