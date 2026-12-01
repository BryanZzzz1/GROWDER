import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Términos y Condiciones | SuMateCL',
  description: 'Términos y condiciones de uso y compra de SuMateCL.',
};

const CORREO = 'growderinc@gmail.com';

const secciones: { titulo: string; contenido: React.ReactNode }[] = [
  {
    titulo: '1. Información general',
    contenido: (
      <>
        <p>
          Estos Términos y Condiciones regulan el uso del sitio web, la aplicación móvil y el asistente virtual de
          SuMateCL (la «Tienda»), y las compras que realices en ellos. Al registrarte o comprar, declaras haberlos
          leído y aceptado.
        </p>
        <p>
          <strong>Proyecto académico:</strong> SuMateCL es un proyecto académico desarrollado por el equipo GROWDER
          (Duoc UC, Portafolio de Título). Los pagos funcionan en modo de prueba, por lo que no se realizan cobros ni
          ventas reales, y estos términos tienen fines demostrativos.
        </p>
        <p>
          Responsable: equipo GROWDER, desarrollado para SuMateCL (proyecto académico, Chile). Contacto:{' '}
          <a href={`mailto:${CORREO}`}>{CORREO}</a>.
        </p>
      </>
    ),
  },
  {
    titulo: '2. Registro de usuario',
    contenido: (
      <p>
        Para comprar debes crear una cuenta con datos verdaderos y actualizados. Eres responsable de mantener tu
        contraseña en reserva y de lo que se haga con tu cuenta.
      </p>
    ),
  },
  {
    titulo: '3. Productos y precios',
    contenido: (
      <p>
        Los precios están en pesos chilenos (CLP) e incluyen IVA. Las fotos y descripciones son referenciales. La
        disponibilidad depende del stock de la Tienda, que puede cambiar sin previo aviso.
      </p>
    ),
  },
  {
    titulo: '4. Proceso de compra',
    contenido: (
      <p>
        Al iniciar el pago, las unidades de tu pedido quedan reservadas por un tiempo limitado. Si no completas el
        pago en ese plazo, la reserva se libera. La compra se confirma cuando el pago es aprobado, y recibirás el
        estado de tu pedido en la sección «Mis compras».
      </p>
    ),
  },
  {
    titulo: '5. Medios de pago',
    contenido: (
      <p>
        Puedes pagar con <strong>Webpay Plus</strong> y <strong>Mercado Pago</strong>. Los datos de tu tarjeta son
        procesados de forma segura por el medio de pago, y la Tienda no los almacena.
      </p>
    ),
  },
  {
    titulo: '6. Despacho y entrega',
    contenido: (
      <p>
        Los pedidos se despachan a la dirección indicada al comprar. Los plazos y costos de despacho se informan al
        momento de la compra, según la dirección de entrega. Tu pedido pasa por los estados Recibido, En preparación,
        Despachado y Entregado.
      </p>
    ),
  },
  {
    titulo: '7. Cambios, devoluciones y reembolsos',
    contenido: (
      <>
        <ul>
          <li>
            Si el producto llega con fallas o hay algún problema con tu pedido, puedes pedir la{' '}
            <strong>devolución del producto o la devolución del dinero</strong>.
          </li>
          <li>
            El reembolso se realiza en un plazo máximo de <strong>15 días hábiles</strong>, a la misma cuenta o medio
            de pago con el que se hizo la compra.
          </li>
          <li>
            Para solicitarlo, escríbenos a <a href={`mailto:${CORREO}`}>{CORREO}</a> con tu número de pedido y el
            motivo.
          </li>
        </ul>
        <p>Estas condiciones no limitan los derechos que la ley chilena te otorga como consumidor.</p>
      </>
    ),
  },
  {
    titulo: '8. Asistente virtual',
    contenido: (
      <p>
        Nuestro asistente virtual te ayuda con consultas sobre productos, precios, despachos y el uso del sitio. Sus
        respuestas son de orientación:{' '}
        <strong>los precios, el stock y las condiciones válidos son los que se muestran en la Tienda al momento de comprar.</strong>{' '}
        Por favor, no compartas en el chat contraseñas ni datos de tu tarjeta.
      </p>
    ),
  },
  {
    titulo: '9. Privacidad',
    contenido: (
      <p>
        Usamos tus datos (nombre, correo, dirección e historial de compras) solo para gestionar tu cuenta, procesar
        tus pedidos y atenderte. No vendemos tus datos. Puedes solicitar verlos, corregirlos o eliminarlos escribiendo
        a <a href={`mailto:${CORREO}`}>{CORREO}</a>.
      </p>
    ),
  },
  {
    titulo: '10. Propiedad intelectual',
    contenido: (
      <p>
        El diseño, los textos, las imágenes y el logotipo de la Tienda son de sus titulares y no pueden usarse sin
        autorización.
      </p>
    ),
  },
  {
    titulo: '11. Modificaciones',
    contenido: (
      <p>
        Podemos actualizar estos términos. La versión vigente es la publicada en la Tienda, con su fecha de
        actualización.
      </p>
    ),
  },
  {
    titulo: '12. Ley aplicable y contacto',
    contenido: (
      <p>
        Estos términos se rigen por las leyes de Chile. Para consultas o reclamos, escríbenos a{' '}
        <a href={`mailto:${CORREO}`}>{CORREO}</a>.
      </p>
    ),
  },
];

export default function TerminosPage() {
  return (
    <div className="site-shell min-h-screen flex flex-col bg-[#f8f3e9]">
      <header className="border-b border-[#8C7762]/20 bg-white/95 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logocircular.png"
              alt="SuMate Logo"
              className="h-11 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <span className="brand-serif font-bold tracking-tight text-lg text-[#1A1A1A]">SuMateCL</span>
          </Link>
          <Link href="/" className="text-xs font-semibold text-[#314235] hover:text-[#8C7762] transition">
            ← Volver a la tienda
          </Link>
        </div>
      </header>

      <main className="flex-1 px-5 sm:px-8 py-10">
        <article className="max-w-3xl mx-auto bg-white rounded-[2rem] border border-stone-200 shadow-sm p-7 sm:p-10">
          <h1 className="brand-serif text-3xl sm:text-4xl font-bold text-stone-900">Términos y Condiciones</h1>
          <p className="mt-2 text-sm italic text-stone-500">Última actualización: 1 de diciembre de 2026</p>

          <div className="mt-8 space-y-8">
            {secciones.map((s) => (
              <section key={s.titulo}>
                <h2 className="brand-serif text-xl font-bold text-[#314235] mb-2">{s.titulo}</h2>
                <div className="space-y-3 text-sm leading-7 text-stone-700 [&_a]:font-semibold [&_a]:text-[#314235] [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.contenido}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>

      <footer className="w-full border-t border-stone-800/10 py-6 text-center text-xs text-stone-500">
        SuMateCL • GROWDER
      </footer>
    </div>
  );
}
