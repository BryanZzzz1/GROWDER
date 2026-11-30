# Prueba de carga GROWDER (k6)

Mide si la plataforma resiste demanda concurrente y si cumple el RNF de 3 segundos en las
operaciones principales (catalogo y detalle de producto).

## Advertencia de entorno

Antes de ejecutarla, comprueba a que entorno y base de datos apunta la aplicacion. Usa de
preferencia un entorno de QA.

La prueba solo hace GET a paginas publicas. No escribe datos, pero consume cuota de lectura de
Supabase: usarla con moderacion.

## Requisitos

No hay que instalar k6: se corre con Docker (ya disponible en el equipo).

## Como ejecutar

50 usuarios en la meseta:

```
docker run --rm -i -e BASE_URL=https://TU-URL \
  -v "$PWD":/work -w /work grafana/k6 run compra-carga.js
```

Contra la app corriendo en el host (Windows), usar `http://host.docker.internal:3000`.

## Variables

| Variable | Por defecto | Descripcion |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | URL objetivo |
| `ID_PRODUCTO` | `1` | id de un producto de prueba |
| `VUS_MAX` | `50` | usuarios virtuales en la meseta |

## Que mide

- `latencia_catalogo` y `latencia_detalle`: tiempo de respuesta (se evalua el p95 < 3000 ms).
- `http_req_failed`: porcentaje de peticiones fallidas (umbral < 1%).
- `errores_negocio`: errores de logica de la aplicacion (umbral < 5%).

El resumen se guarda en `k6/resultados/resumen-carga.json`.
