# GrowderWeb · SuMateCL

Tienda online chilena de mates artesanales, bombillas, termos y accesorios materos, con panel de administración, módulo de bodega y asistente virtual con IA.

**Demo en producción:** https://sumatecl.vercel.app

## Características

**Tienda (cliente)**
- Catálogo con portada dinámica, búsqueda con filtros y vista de detalle con galería de fotos.
- Carrito híbrido: invitado en `localStorage` y, con sesión iniciada, sincronizado en Supabase.
- Checkout con datos de envío (regiones y comunas de Chile) y reserva temporal de stock.
- Pagos con **Webpay Plus** (Transbank) y **Mercado Pago**.
- Correo de confirmación de pago (Nodemailer).
- **Mis Compras:** historial, seguimiento por estados en tiempo real (Supabase Realtime), cancelación y "Volver a comprar".
- Cuenta de usuario, registro e inicio de sesión, recuperación de contraseña.
- Chatbot de atención al cliente (consulta de stock, precios, envíos y estado de pedidos propios).

**Panel de administración (`/admin`)**
- Inventario, creación y edición de productos (fotos comprimidas a WebP en el navegador).
- Gestión de pedidos, envíos y fichas de cliente; botón directo a WhatsApp.
- Gestión de roles (RBAC) y configuración del chatbot (directrices y documentos de conocimiento).

**Bodega (`/bodega`)**
- Monitor de stock físico, actualización de estados de pedidos y registro de incidencias de calidad.
- Seguimiento de pedidos por código `SM-XXXXXX`.

> `/admin` y `/bodega` están pensados para escritorio (pantalla ≥ 1024 px).

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Estilos | Tailwind CSS 4 |
| Base de datos y auth | Supabase (PostgreSQL, Auth, Realtime, RPC) |
| Pagos | `transbank-sdk` (Webpay Plus), `mercadopago` |
| IA | Vercel AI SDK + Vercel AI Gateway |
| Correo | Nodemailer (SMTP) |
| Despliegue | Vercel |

## Roles

| `rol_id` | Rol | Acceso |
| --- | --- | --- |
| 1 | Administrador | Todo el backoffice y bodega, gestión de roles |
| 2 | Editor | Productos e inventario en `/admin` |
| 3 | Cliente | Solo la tienda |

## Requisitos

- Node.js 20 o superior
- Un proyecto de Supabase
- Cuentas de Transbank, Mercado Pago y SMTP (para probar pagos y correos)

## Instalación

```bash
git clone https://github.com/BryanZzzz1/prueba1.git
cd prueba1
npm install
```

Crea un archivo `.env.local` en la raíz:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # solo servidor, nunca exponer al navegador

# Sitio
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Mercado Pago
MP_ACCESS_TOKEN=

# Correo (SMTP)
SMTP_USER=
SMTP_PASS=

# Chatbot (Vercel AI Gateway)
AI_GATEWAY_API_KEY=
```

Inicia el entorno de desarrollo:

```bash
npm run dev
```

Abre http://localhost:3000.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación de producción |
| `npm run lint` | Revisión con ESLint |

## Estructura

```
app/
├── page.tsx                 Portada y catálogo
├── buscar/                  Búsqueda con filtros
├── product/                 Detalle de producto
├── datoscarro/              Estado y drawer del carrito
├── confirmacion-pago/       Checkout (datos de envío y pasarela)
├── pago/                    Retorno de pasarelas (éxito / fracaso)
├── mis-compras/             Historial y seguimiento del cliente
├── cuenta/ login/ registro/ Cuenta y autenticación
├── admin/                   Panel de administración
├── bodega/                  Inventario, pedidos y seguimiento de bodega
├── components/              Componentes compartidos (incluye ChatFlotante)
└── api/
    ├── chat/                Chatbot (cliente y backoffice)
    ├── webpay/              create y commit
    ├── mercadopago/         create y confirm
    ├── reserva/             iniciar, completar y liberar stock
    ├── email/               confirmación de pago
    └── registro/            validación de disponibilidad
src/lib/                     Supabase, precios, helpers de servidor y FAQ del chatbot
supabase/                    Scripts SQL
docs/                        Documentación adicional
```

## Flujo de compra

1. El cliente agrega productos al carrito e inicia sesión.
2. En `/confirmacion-pago` completa el envío y elige Webpay Plus o Mercado Pago. Se crea el pedido en estado `pendiente` y se reserva el stock.
3. La pasarela devuelve a `/pago/exito` o `/pago/fracaso`. El monto se recalcula y verifica en el servidor.
4. Un pago aprobado pasa el pedido a `pagado`, vacía el carrito y envía el correo de confirmación.
5. Bodega lo avanza: `preparando` → `en transporte` → `en despacho` → `recibido`.

Estados adicionales: `problema stock`, `entrega fallida`, `cancelado` y `rechazado`. Un pedido `pendiente` por más de 5 minutos se cancela solo y libera el stock.

## Chatbot

- El bot de **cliente** responde sobre productos, envíos, pagos y pedidos propios. Nunca entrega datos de pedidos de otras personas.
- Las preguntas frecuentes y los mensajes fijos se editan en [`src/lib/chatbot/faqCliente.json`](src/lib/chatbot/faqCliente.json). La lista legible está en [`docs/chatbot-cliente-preguntas.md`](docs/chatbot-cliente-preguntas.md).
- El asistente **interno** solo se activa para Administrador o Editor verificados dentro de `/admin` o `/bodega`, y puede ejecutar acciones con confirmación previa.

## Base de datos

El proyecto usa tablas como `producto`, `imagenes`, `carrito`, `pedidos` y `usuario`, y funciones RPC como `cancelar_pedido` y `confirmar_pago_pedido`. Los scripts SQL disponibles están en [`supabase/`](supabase). El detalle del modelo está en [`analisis_completo_growderweb.md`](analisis_completo_growderweb.md).

## Despliegue

El proyecto se despliega en Vercel. Configura en el proyecto las mismas variables de entorno de `.env.local`, con `NEXT_PUBLIC_BASE_URL` apuntando al dominio de producción (sin barra final). Las variables `NEXT_PUBLIC_*` requieren un nuevo despliegue para actualizarse.

## Seguridad

- No subas `.env.local` ni claves al repositorio.
- `SUPABASE_SERVICE_ROLE_KEY` solo debe usarse en rutas de servidor.
- Revisa las políticas RLS de Supabase, en especial las de `pedidos`, antes de operar en producción.

## Documentación

- [Informe completo de arquitectura](analisis_completo_growderweb.md)
- [Preguntas del chatbot de cliente](docs/chatbot-cliente-preguntas.md)
