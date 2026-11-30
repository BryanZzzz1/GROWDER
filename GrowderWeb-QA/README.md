# GROWDER Web QA

La [matriz de trazabilidad](Flujos%20Automatizados%20GROWDER.xlsx) describe los diez casos cliente, su prioridad y sus dependencias. La suite usa POM y pasos Gherkin en Chromium de escritorio.

La cobertura prioriza adecuación funcional y seguridad (ISO/IEC 25010:2023). ISTQB CTFL orienta la priorización por riesgo, las particiones de equivalencia y las transiciones de estado. Los casos de sesión y acceso en la interfaz se trazan a OWASP Top 10:2025 A07 y A01, respectivamente.

## Control de entorno

Todas las pruebas, de cliente y de administración, exigen `BASE_URL` y `GROWDER_QA_ISOLATED=1`, y se detienen si la dirección es la de producción. El control no comprueba qué base de datos usa la aplicación: declara el aislamiento solo después de verificarlo.

## Ejecutar el módulo de cliente

Desde `GrowderWeb-QA`, instala con `npm ci` y `npx playwright install chromium`. Configura estas variables en tu entorno o en las variables protegidas de GitLab:

| Variables | Datos esperados |
|---|---|
| `BASE_URL`, `GROWDER_QA_ISOLATED=1` | URL explícita de una app conectada a Supabase de QA. `localhost` también requiere comprobar qué base utiliza la app. |
| `GROWDER_QA_PRODUCT` | Nombre exacto y único de un producto visible con stock. |
| `GROWDER_QA_EMAIL`, `GROWDER_QA_PASSWORD` | Cuenta sintética de cliente con el producto de prueba ya cargado en el carrito, un pedido pagado que lo incluya y sin pedidos pendientes de auto-cancelación. |
| `GROWDER_QA_EMPTY_EMAIL`, `GROWDER_QA_EMPTY_PASSWORD` | Cuenta sintética distinta y sin pedidos. |
| `GROWDER_QA_SESSION_EMAIL`, `GROWDER_QA_SESSION_PASSWORD` | Tercera cuenta sintética, reservada para el caso de cierre de sesión. |
| `GROWDER_QA_ORDER_CODE` | Código del pedido pagado de la primera cuenta. |
| `GROWDER_QA_ADMIN_EMAIL`, `GROWDER_QA_ADMIN_PASSWORD` | Cuenta de administrador para los casos de `tests/admin`. |
| `WORKERS` | Número opcional de workers de Playwright. |

Ejecuta `npm run test:cliente`. Para ejecutar solo recuperación, usa `npm run test:cliente -- --grep TC-AUTH-003`; solo requiere la URL explícita y el indicador de aislamiento. Este caso simula la respuesta de Supabase Auth y comprueba la confirmación visual, sin enviar correo. El checkout se detiene antes de iniciar el pago.

El reporte HTML se guarda en `playwright-report/` y los resultados de Allure en `allure-results/`. `npm run allure:generate` genera el reporte estático en `allure-report/` (requiere Java). Los casos cliente adjuntan capturas de sus verificaciones principales y un video por ejecución. Usa datos sintéticos y limita el acceso a los artefactos de CI: las evidencias pueden mostrar datos de cuenta y pedidos.
