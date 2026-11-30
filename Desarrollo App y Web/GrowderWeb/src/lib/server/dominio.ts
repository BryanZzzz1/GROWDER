// URL pública real de la petición (necesaria detrás de Vercel o Ngrok)
export function obtenerDominioReal(request: Request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'http';
  return `${proto}://${host}`;
}
