import Link from 'next/link';
import type { ConfirmacionPago } from './useConfirmacionPago';

export function PagoPendienteVerificacion({ confirmacion }: { confirmacion: ConfirmacionPago }) {
  const verificando = confirmacion.fase === 'verificando';

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f3e9] p-4">
      <div className="max-w-md w-full bg-white rounded-[2rem] p-8 text-center shadow-xl border border-stone-200">
        {verificando && (
          <div className="w-10 h-10 mx-auto mb-4 border-4 border-[#314235] border-t-transparent rounded-full animate-spin" />
        )}
        <h1 className="brand-serif text-2xl font-bold text-stone-900 mb-2">
          {verificando ? 'Verificando tu pago...' : 'No pudimos verificar el pago'}
        </h1>
        {confirmacion.fase === 'no_verificado' && (
          <>
            <p className="text-stone-600 text-sm mb-6 leading-relaxed">{confirmacion.mensaje}</p>
            <Link
              href="/mis-compras"
              className="flex items-center justify-center w-full bg-[#314235] hover:bg-[#243127] text-white font-bold py-3.5 px-6 rounded-full transition text-sm"
            >
              Revisar mis compras
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
