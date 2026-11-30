export function MensajeErrorCampo({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
      {mensaje}
    </p>
  );
}
