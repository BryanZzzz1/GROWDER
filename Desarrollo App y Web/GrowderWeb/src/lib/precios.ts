export const COSTO_ENVIO_FIJO = 2650;

const FACTOR_IVA = 1.19;

// Los precios publicados ya incluyen IVA: solo se desglosa, nunca se suma
export function calcularIvaIncluido(montoBruto: number) {
  return Math.round(montoBruto - montoBruto / FACTOR_IVA);
}

// Tiempo que se reserva el stock de un pedido pendiente antes de cancelarlo automáticamente
export const MINUTOS_RESERVA = 6;
export const TIEMPO_RESERVA_MS = MINUTOS_RESERVA * 60 * 1000;
