import { COSTO_ENVIO_FIJO } from '@/src/lib/precios';
import { crearSupabaseServidor } from './supabaseServidor';

type ResultadoCobro =
  | { ok: true; codigoPedido: string; total: number }
  | { ok: false; status: number; error: string };

interface ItemPedido {
  id?: string | number;
  idproducto?: string | number;
  nombre?: string;
  precio?: number | string;
  cantidad?: number | string;
}

const rechazar = (status: number, error: string): ResultadoCobro => ({ ok: false, status, error });

// El monto a cobrar sale de los precios de la BD, nunca de lo que envía el navegador
export async function obtenerPedidoCobrable(codigoPedido: unknown): Promise<ResultadoCobro> {
  if (typeof codigoPedido !== 'string' || !codigoPedido.trim()) {
    return rechazar(400, 'Código de pedido requerido.');
  }

  const supabase = crearSupabaseServidor();

  const { data: pedido, error: errorPedido } = await supabase
    .from('pedidos')
    .select('codigo_pedido, estado, items, subtotal, costo_envio, total')
    .eq('codigo_pedido', codigoPedido)
    .single();

  if (errorPedido || !pedido) return rechazar(404, 'Pedido no encontrado.');
  if (pedido.estado !== 'pendiente') return rechazar(409, 'El pedido ya no está pendiente de pago.');

  const items: ItemPedido[] = Array.isArray(pedido.items) ? pedido.items : [];
  if (items.length === 0) return rechazar(409, 'El pedido no tiene productos.');

  const lineas = items.map((item) => ({
    idproducto: Number(item.idproducto ?? item.id),
    nombre: item.nombre || 'Producto',
    precio: Number(item.precio),
    cantidad: Number(item.cantidad),
  }));

  const hayLineaInvalida = lineas.some(
    (l) => !Number.isInteger(l.idproducto) || !Number.isInteger(l.cantidad) || l.cantidad <= 0
  );
  if (hayLineaInvalida) return rechazar(409, 'El pedido contiene productos o cantidades no válidas.');

  const { data: productos, error: errorProductos } = await supabase
    .from('producto')
    .select('idproducto, precio, activo')
    .in('idproducto', lineas.map((l) => l.idproducto));

  if (errorProductos || !productos) return rechazar(500, 'No fue posible validar los precios.');

  let subtotal = 0;
  for (const linea of lineas) {
    const producto = productos.find((p) => Number(p.idproducto) === linea.idproducto);
    if (!producto || producto.activo !== true) {
      return rechazar(409, `"${linea.nombre}" ya no está disponible. Quítalo del carrito.`);
    }
    if (Number(producto.precio) !== linea.precio) {
      return rechazar(409, `El precio de "${linea.nombre}" cambió. Quítalo del carrito y vuelve a agregarlo.`);
    }
    subtotal += Number(producto.precio) * linea.cantidad;
  }

  const total = subtotal + COSTO_ENVIO_FIJO;

  // El registro guardado debe coincidir con lo que se va a cobrar
  if (
    Number(pedido.subtotal) !== subtotal ||
    Number(pedido.costo_envio) !== COSTO_ENVIO_FIJO ||
    Number(pedido.total) !== total
  ) {
    return rechazar(409, 'El total del pedido no coincide. Vuelve a generar la compra.');
  }

  return { ok: true, codigoPedido: pedido.codigo_pedido, total };
}
