// Preguntas rápidas del chatbot (basadas en los Términos y Condiciones).
// Cada texto se envía tal cual como mensaje; las respuestas viven en
// supabase/functions/chat-cliente/faqCliente.json
export interface GrupoPreguntasRapidas {
  titulo: string;
  preguntas: string[];
}

export const PREGUNTAS_RAPIDAS: GrupoPreguntasRapidas[] = [
  {
    titulo: 'Compra y pago',
    preguntas: [
      '¿Qué medios de pago aceptan?',
      '¿Los precios incluyen IVA?',
      '¿Cuánto tiempo tengo para pagar mi pedido?',
      '¿Es seguro pagar con mi tarjeta?',
    ],
  },
  {
    titulo: 'Despacho y seguimiento',
    preguntas: [
      '¿Cuánto cuesta y cuánto demora el despacho?',
      '¿Qué significa cada estado de mi pedido?',
    ],
  },
  {
    titulo: 'Devoluciones y reembolsos',
    preguntas: [
      '¿Cómo pido una devolución o reembolso?',
      '¿Cuánto demora el reembolso?',
      'Mi producto llegó dañado o con fallas',
    ],
  },
  {
    titulo: 'Términos, privacidad y contacto',
    preguntas: [
      '¿Dónde veo los Términos y Condiciones?',
      '¿Qué hacen con mis datos?',
      '¿Cómo los contacto?',
    ],
  },
];
