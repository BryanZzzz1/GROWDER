type DatoCliente = 'PRODUCT' | 'EMAIL' | 'PASSWORD' | 'EMPTY_EMAIL' | 'EMPTY_PASSWORD' |
  'SESSION_EMAIL' | 'SESSION_PASSWORD' | 'ORDER_CODE';

export function exigirDatoCliente(dato: DatoCliente) {
  const variable = `GROWDER_QA_${dato}`;
  const valor = process.env[variable];
  if (!valor?.trim()) {
    throw new Error(`Configura ${variable} con un dato del entorno QA.`);
  }
  return valor;
}
