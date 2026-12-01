<div align="center">

![GROWDER — E-commerce y gestión integral de inventario para SuMateCL](assets/banner.svg)

<img src="assets/logo.png" alt="Logo de GROWDER" width="140" />

# GROWDER

**Plataforma de comercio electrónico y gestión integral de inventario para SuMateCL**

Proyecto de título (Capstone, asignatura APT122) · Aplicación web + aplicación móvil

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Ionic](https://img.shields.io/badge/Ionic-8-3880FF?logo=ionic&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)
![Playwright](https://img.shields.io/badge/QA-Playwright-2EAD33?logo=playwright&logoColor=white)

</div>

---

## Tabla de contenidos

1. [Resumen](#1-resumen)
2. [Contexto y problema](#2-contexto-y-problema)
3. [Objetivos](#3-objetivos)
4. [Alcance funcional](#4-alcance-funcional)
5. [Arquitectura y tecnologías](#5-arquitectura-y-tecnologías)
6. [Estructura del repositorio](#6-estructura-del-repositorio)
7. [Metodología y fases del proyecto](#7-metodología-y-fases-del-proyecto)
8. [Aseguramiento de la calidad](#8-aseguramiento-de-la-calidad)
9. [Instalación y ejecución](#9-instalación-y-ejecución)
10. [Documentación complementaria](#10-documentación-complementaria)
11. [Equipo](#11-equipo)
12. [Referencias](#12-referencias)

---

## 1. Resumen

GROWDER es un sistema de información que digitaliza la operación comercial de **SuMateCL**, un emprendimiento chileno de mates y accesorios artesanales. La solución integra una **tienda en línea** (sitio web), un **panel de administración** para el control de inventario, pedidos, clientes y envíos, y una **aplicación móvil** para la experiencia de compra del cliente. Incorpora además un **asistente conversacional (chatbot)** basado en modelos de lenguaje, acotado a una base de preguntas frecuentes verificada, y pasarelas de pago locales (**Webpay/Transbank** y **Mercado Pago**).

## 2. Contexto y problema

Los emprendimientos de menor escala suelen gestionar catálogo, stock, ventas y despachos mediante herramientas dispersas (mensajería, planillas, registros manuales). Esto produce quiebres de stock no detectados, errores en el seguimiento de pedidos, baja trazabilidad de los pagos y una atención al cliente dependiente de la disponibilidad del dueño del negocio.

GROWDER aborda este problema centralizando el catálogo, el inventario, el flujo de compra y el seguimiento de pedidos en una única plataforma con control de acceso por roles.

## 3. Objetivos

**Objetivo general.** Diseñar, desarrollar y validar una plataforma web y móvil que permita a SuMateCL vender en línea y gestionar su inventario de forma integrada, segura y trazable.

**Objetivos específicos.**

1. Implementar un catálogo de productos con precios (IVA incluido), disponibilidad y control de stock en tiempo real.
2. Habilitar un flujo de compra completo: carrito, datos de envío, pago en línea y confirmación por correo electrónico.
3. Proveer un panel administrativo con roles diferenciados (por ejemplo, un rol Editor limitado a productos e inventario).
4. Ofrecer seguimiento de pedidos al cliente mediante un código único (`SM-XXXXXX`).
5. Incorporar un chatbot de atención que responda solo con información verificada y proteja la privacidad de los clientes.
6. Verificar la calidad del sistema mediante pruebas automatizadas funcionales, de seguridad y de carga.

## 4. Alcance funcional

| Módulo | Descripción |
| :--- | :--- |
| **Tienda web** | Catálogo, búsqueda, detalle de producto, reseñas, carrito y checkout. |
| **Cuenta de cliente** | Registro, inicio de sesión, recuperación de contraseña, historial de compras (*Mis compras*). |
| **Pagos** | Integración con Webpay (Transbank) y Mercado Pago; confirmación y notificación por correo. |
| **Envíos** | Tarifa fija a Chile continental, selección de región y comuna, seguimiento por pedido. |
| **Panel de administración** | Gestión de productos, inventario, clientes, envíos y configuración del chatbot, con acceso por rol. |
| **Chatbot** | Asistente de atención con respuestas basadas en una fuente única de preguntas frecuentes y rechazo explícito de consultas fuera de alcance. |
| **App móvil** | Aplicación Ionic/Capacitor (Android) con tienda, carro, favoritos, historial, notificaciones y ayuda. |

## 5. Arquitectura y tecnologías

```text
 ┌──────────────────┐      ┌──────────────────────┐
 │  App móvil       │      │  Sitio web + Admin   │
 │  Ionic · Angular │      │  Next.js · React     │
 └────────┬─────────┘      └──────────┬───────────┘
          │                           │  Rutas API (/api)
          │                           ├── Chatbot (AI SDK)
          │                           ├── Pagos (Transbank · Mercado Pago)
          │                           └── Correo (Nodemailer / SMTP)
          ▼                           ▼
        ┌─────────────────────────────────────┐
        │   Supabase: Auth · PostgreSQL · API │
        └─────────────────────────────────────┘
```

| Capa | Tecnologías |
| :--- | :--- |
| Frontend web | Next.js 16, React 19, TypeScript, Tailwind CSS 4, lucide-react |
| Aplicación móvil | Ionic 8, Angular 18, Capacitor 6 (Android) |
| Backend y datos | Supabase (autenticación, PostgreSQL), rutas API de Next.js |
| Pagos | Transbank SDK (Webpay), Mercado Pago |
| Inteligencia artificial | Vercel AI SDK con proveedores de Google y OpenAI |
| Correo | Nodemailer (SMTP) |
| Calidad | Playwright, Allure, k6 |

## 6. Estructura del repositorio

```text
GROWDER/
├── assets/                     Banner y logo de este README
├── Desarrollo App y Web/
│   ├── GrowderWeb/             Sitio web y panel de administración (Next.js)
│   │   ├── app/                Rutas y páginas (tienda, checkout, admin, api)
│   │   ├── src/lib/            Lógica compartida (chatbot, precios, Supabase, roles)
│   │   └── docs/               Manual de uso y documentación del chatbot
│   └── IonicApp-Growder/       Aplicación móvil (Ionic + Angular + Capacitor)
├── GrowderWeb-QA/              Suite de pruebas automatizadas (Playwright, k6)
├── FASE 1/ · FASE 2/ · FASE 3/ Entregables académicos de cada fase
└── README.md
```

## 7. Metodología y fases del proyecto

El proyecto se desarrolló en tres fases, cada una con informe, presentación y evaluación:

| Fase | Foco | Entregables |
| :--- | :--- | :--- |
| **Fase 1** | Visión del proyecto, planificación y Carta Gantt | Informe, visión del proyecto, presentación final, evidencias grupales e individuales |
| **Fase 2** | Avance del desarrollo y registro de cambios | Informe de avance, presentación, autoevaluación y evaluación formativa |
| **Fase 3** | Cierre, validación y reflexión | Informe final, presentación, diario de reflexión y autoevaluación |

## 8. Aseguramiento de la calidad

La suite de [`GrowderWeb-QA`](GrowderWeb-QA/README.md) emplea el patrón *Page Object Model* con pasos en estilo Gherkin sobre Chromium. Su diseño se apoya en los siguientes marcos de referencia:

- **ISO/IEC 25010:2023** — priorización de adecuación funcional y seguridad.
- **ISTQB CTFL** — priorización por riesgo, particiones de equivalencia y transiciones de estado.
- **OWASP Top 10:2025** — trazabilidad de los casos de sesión (A07) y control de acceso (A01).

Los casos de cliente y administración están trazados en la matriz *Flujos Automatizados GROWDER.xlsx*. Las pruebas de carga del flujo de compra se encuentran en [`GrowderWeb-QA/k6`](GrowderWeb-QA/k6/README.md). Todas las ejecuciones se bloquean si apuntan al entorno de producción y exigen un entorno aislado (`GROWDER_QA_ISOLATED=1`).

## 9. Instalación y ejecución

### Requisitos

- Node.js 20 o superior y npm
- Un proyecto de Supabase (idealmente uno de desarrollo, separado del de producción)
- Credenciales de los servicios externos que se quiera probar (Mercado Pago, SMTP, AI Gateway)

### Sitio web y panel de administración

```bash
cd "Desarrollo App y Web/GrowderWeb"
npm install
```

Crea un archivo `.env.local` con las siguientes variables:

| Variable | Uso |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Conexión pública a Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Operaciones de servidor (nunca exponer al cliente) |
| `NEXT_PUBLIC_BASE_URL` | URL base del sitio |
| `MP_ACCESS_TOKEN` | Mercado Pago |
| `SMTP_USER` · `SMTP_PASS` | Envío de correos |
| `AI_GATEWAY_API_KEY` | Chatbot |

```bash
npm run dev      # desarrollo en http://localhost:3000
npm run build    # compilación de producción
npm run start    # servir la compilación
npm run lint     # análisis estático
```

### Aplicación móvil

```bash
cd "Desarrollo App y Web/IonicApp-Growder"
npm install
npm start                 # servidor de desarrollo (ng serve)
npx cap sync android      # sincronizar con el proyecto Android
```

### Pruebas automatizadas

```bash
cd GrowderWeb-QA
npm ci
npx playwright install chromium
npm run test:cliente
```

Las variables necesarias para las pruebas se describen en el [README de QA](GrowderWeb-QA/README.md).

## 10. Documentación complementaria

- [Manual de uso de la web (PDF)](<Desarrollo App y Web/GrowderWeb/docs/manual-de-uso/Manual_de_Uso_SuMateCL_Web.pdf>)
- [Preguntas que responde el chatbot](<Desarrollo App y Web/GrowderWeb/docs/chatbot-cliente-preguntas.md>)
- [README de QA](GrowderWeb-QA/README.md) y [pruebas de carga k6](GrowderWeb-QA/k6/README.md)
- Informes y presentaciones de cada fase en las carpetas `FASE 1`, `FASE 2` y `FASE 3`

## 11. Equipo

| Integrante | Rol |
| :--- | :--- |
| Ignacio Manríquez | Líder técnico / Arquitecto |
| Byran Silva | Backend Developer Senior |
| Matias Medina | Frontend Developer Senior |
| Matias Rios | QA / Tester |

**Institución:** _completar_ · **Carrera:** _completar_ · **Docente guía:** _completar_ · **Año:** 2026

## 12. Referencias

- ISO/IEC 25010:2023. *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model.*
- ISTQB. *Certified Tester Foundation Level (CTFL) Syllabus.*
- OWASP Foundation. *OWASP Top 10:2025.*
- Documentación oficial de [Next.js](https://nextjs.org/docs), [Ionic](https://ionicframework.com/docs), [Supabase](https://supabase.com/docs) y [Playwright](https://playwright.dev/docs/intro).

---

<div align="center">
</div>


Hecho con 🧉 para SuMateCL

</div>
