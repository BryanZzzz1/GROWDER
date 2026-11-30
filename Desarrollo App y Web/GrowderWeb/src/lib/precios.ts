export const COSTO_ENVIO_FIJO = 2650;

const FACTOR_IVA = 1.19;

// Los precios publicados ya incluyen IVA: solo se desglosa, nunca se suma
export function calcularIvaIncluido(montoBruto: number) {
  return Math.round(montoBruto - montoBruto / FACTOR_IVA);
}
