'use client';

import { useEffect, useRef, useState } from 'react';

export type ConfirmacionPago =
  | { fase: 'verificando' }
  | { fase: 'aprobado'; orden?: string; monto?: string }
  | { fase: 'no_verificado'; mensaje: string };

const SIN_COMPROBANTE = 'No recibimos un comprobante de pago para verificar.';

// Webpay llega ya confirmado por /api/webpay/commit; Mercado Pago se verifica en el servidor
export function useConfirmacionPago(tokenWs: string | null, paymentId: string | null): ConfirmacionPago {
  const [resultado, setResultado] = useState<ConfirmacionPago>({ fase: 'verificando' });
  const pagoSolicitado = useRef<string | null>(null);

  useEffect(() => {
    if (tokenWs || !paymentId || pagoSolicitado.current === paymentId) return;
    pagoSolicitado.current = paymentId;

    fetch('/api/mercadopago/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId }),
    })
      .then(async (respuesta) => {
        const data = await respuesta.json();
        setResultado(
          respuesta.ok
            ? { fase: 'aprobado', orden: data.orden, monto: String(data.monto) }
            : { fase: 'no_verificado', mensaje: data.error }
        );
      })
      .catch(() => {
        setResultado({ fase: 'no_verificado', mensaje: 'No fue posible verificar el pago. Recarga la página.' });
      });
  }, [tokenWs, paymentId]);

  if (tokenWs) return { fase: 'aprobado' };
  if (!paymentId) return { fase: 'no_verificado', mensaje: SIN_COMPROBANTE };
  return resultado;
}
