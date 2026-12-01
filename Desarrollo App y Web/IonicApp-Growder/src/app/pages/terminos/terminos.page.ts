import { Component } from '@angular/core';

interface SeccionTerminos {
  titulo: string;
  parrafos?: string[];
  lista?: string[];
  pasos?: string[];
  nota?: string;
}

@Component({
  selector: 'app-terminos',
  templateUrl: './terminos.page.html',
  styleUrls: ['./terminos.page.scss'],
})
export class TerminosPage {
  readonly actualizacion = '1 de diciembre de 2026';

  readonly resumen: { icono: string; titulo: string; texto: string }[] = [
  {
    "icono": "flask-outline",
    "titulo": "Proyecto académico",
    "texto": "Pagos de prueba: no hay cobros reales."
  },
  {
    "icono": "pricetag-outline",
    "titulo": "Precios con IVA",
    "texto": "Todos en pesos chilenos (CLP)."
  },
  {
    "icono": "refresh-outline",
    "titulo": "Reembolso en 15 días hábiles",
    "texto": "Al mismo medio de pago de la compra."
  },
  {
    "icono": "mail-outline",
    "titulo": "Contacto",
    "texto": "growderinc@gmail.com"
  }
];

  // Texto estático propio (sin datos del usuario), por eso se muestra con [innerHTML]
  readonly secciones: SeccionTerminos[] = [
  {
    "titulo": "Información general",
    "parrafos": [
      "Estos Términos y Condiciones regulan el uso del sitio web, la aplicación móvil y el asistente virtual de SuMateCL (la «Tienda»), y las compras que realices en ellos. Al registrarte o comprar, declaras haberlos leído y aceptado.",
      "<strong>Proyecto académico:</strong> SuMateCL es un proyecto académico desarrollado por el equipo GROWDER (Duoc UC, Portafolio de Título). Los pagos funcionan en modo de prueba, por lo que no se realizan cobros ni ventas reales, y estos términos tienen fines demostrativos.",
      "<strong>Responsable:</strong> equipo GROWDER, desarrollado para SuMateCL (proyecto académico, Chile). Contacto: <a href=\"mailto:growderinc@gmail.com\">growderinc@gmail.com</a>."
    ]
  },
  {
    "titulo": "Registro de usuario",
    "parrafos": [
      "Para comprar debes crear una cuenta con datos verdaderos y actualizados. Eres responsable de mantener tu contraseña en reserva y de lo que se haga con tu cuenta."
    ]
  },
  {
    "titulo": "Productos y precios",
    "parrafos": [
      "Los precios están en pesos chilenos (CLP) e <strong>incluyen IVA</strong>. Las fotos y descripciones son referenciales. La disponibilidad depende del stock de la Tienda, que puede cambiar sin previo aviso."
    ]
  },
  {
    "titulo": "Proceso de compra",
    "parrafos": [
      "Al iniciar el pago, las unidades de tu pedido quedan reservadas por un tiempo limitado. Si no completas el pago en ese plazo, la reserva se libera.",
      "La compra se confirma cuando el pago es aprobado, y recibirás el estado de tu pedido en la sección «Mis compras»."
    ]
  },
  {
    "titulo": "Medios de pago",
    "parrafos": [
      "Puedes pagar con <strong>Webpay Plus</strong> y <strong>Mercado Pago</strong>. Los datos de tu tarjeta son procesados de forma segura por el medio de pago, y la Tienda no los almacena."
    ]
  },
  {
    "titulo": "Despacho y entrega",
    "parrafos": [
      "Los pedidos se despachan a la dirección indicada al comprar. Los plazos y costos de despacho se informan al momento de la compra, según la dirección de entrega."
    ],
    "pasos": [
      "Recibido",
      "En preparación",
      "Despachado",
      "Entregado"
    ]
  },
  {
    "titulo": "Cambios, devoluciones y reembolsos",
    "lista": [
      "Si el producto llega con fallas o hay algún problema con tu pedido, puedes pedir la <strong>devolución del producto o la devolución del dinero</strong>.",
      "El reembolso se realiza en un plazo máximo de <strong>15 días hábiles</strong>, a la misma cuenta o medio de pago con el que se hizo la compra.",
      "Para solicitarlo, escríbenos a <a href=\"mailto:growderinc@gmail.com\">growderinc@gmail.com</a> con tu número de pedido y el motivo."
    ],
    "nota": "Estas condiciones no limitan los derechos que la ley chilena te otorga como consumidor."
  },
  {
    "titulo": "Asistente virtual",
    "parrafos": [
      "Nuestro asistente virtual te ayuda con consultas sobre productos, precios, despachos y el uso del sitio. Sus respuestas son de orientación: <strong>los precios, el stock y las condiciones válidos son los que se muestran en la Tienda al momento de comprar.</strong>"
    ],
    "nota": "Por favor, no compartas en el chat contraseñas ni datos de tu tarjeta."
  },
  {
    "titulo": "Privacidad",
    "parrafos": [
      "Usamos tus datos (nombre, correo, dirección e historial de compras) solo para gestionar tu cuenta, procesar tus pedidos y atenderte. <strong>No vendemos tus datos.</strong>",
      "Puedes solicitar verlos, corregirlos o eliminarlos escribiendo a <a href=\"mailto:growderinc@gmail.com\">growderinc@gmail.com</a>."
    ]
  },
  {
    "titulo": "Propiedad intelectual",
    "parrafos": [
      "El diseño, los textos, las imágenes y el logotipo de la Tienda son de sus titulares y no pueden usarse sin autorización."
    ]
  },
  {
    "titulo": "Modificaciones",
    "parrafos": [
      "Podemos actualizar estos términos. La versión vigente es la publicada en la Tienda, con su fecha de actualización."
    ]
  },
  {
    "titulo": "Ley aplicable y contacto",
    "parrafos": [
      "Estos términos se rigen por las leyes de Chile. Para consultas o reclamos, escríbenos a <a href=\"mailto:growderinc@gmail.com\">growderinc@gmail.com</a>."
    ]
  }
];
}
