/*
 * GROWDER - Prueba de carga del recorrido de compra, solo lectura (k6)
 *
 * ADVERTENCIA DE SEGURIDAD
 * Antes de ejecutarla, comprueba a que entorno y base de datos apunta la aplicacion.
 * Por eso la prueba solo hace GET a paginas publicas: NO escribe datos.
 *
 * Objetivo: medir si la plataforma resiste demanda concurrente y si cumple el RNF de
 * 3 segundos en las operaciones principales (catalogo y detalle de producto).
 *
 * Uso (con Docker, sin instalar k6):
 *   docker run --rm -i -e BASE_URL=https://TU-URL \
 *     -v "$PWD":/work -w /work grafana/k6 run compra-carga.js
 *
 * Variables de entorno:
 *   BASE_URL   URL objetivo (por defecto http://localhost:3000)
 *   ID_PRODUCTO  id de producto de prueba para el detalle (por defecto 1)
 *   VUS_MAX    usuarios virtuales en la meseta (por defecto 50)
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const ID_PRODUCTO = __ENV.ID_PRODUCTO || '1';
const VUS_MAX = parseInt(__ENV.VUS_MAX || '50', 10);

// Metricas propias para el informe
const latenciaCatalogo = new Trend('latencia_catalogo', true);
const latenciaDetalle = new Trend('latencia_detalle', true);
const erroresNegocio = new Rate('errores_negocio');

export const options = {
  // Rampa: sube de a poco, mantiene la meseta y baja. Mas realista que N usuarios fijos.
  stages: [
    { duration: '30s', target: Math.ceil(VUS_MAX * 0.2) }, // calentamiento
    { duration: '1m', target: Math.ceil(VUS_MAX * 0.5) },  // carga media
    { duration: '2m', target: VUS_MAX },                   // carga objetivo (meseta)
    { duration: '1m', target: VUS_MAX },                   // sostener la meseta
    { duration: '30s', target: 0 },                        // bajada
  ],
  thresholds: {
    // RNF del proyecto: operaciones principales por debajo de 3 s (se evalua el p95)
    latencia_catalogo: ['p(95)<3000'],
    latencia_detalle: ['p(95)<3000'],
    http_req_failed: ['rate<0.01'],   // menos de 1% de peticiones fallidas
    errores_negocio: ['rate<0.05'],   // menos de 5% de errores de logica
    http_req_duration: ['p(95)<3000'],
  },
};

// Recorrido de solo lectura: lo que hace un visitante que navega la tienda
function recorridoLectura() {
  group('catalogo', () => {
    const res = http.get(`${BASE_URL}/`, { tags: { name: 'home_catalogo' } });
    latenciaCatalogo.add(res.timings.duration);
    const ok = check(res, { 'catalogo 200': (r) => r.status === 200 });
    erroresNegocio.add(!ok);
  });

  sleep(Math.random() * 2 + 1); // pausa de lectura del usuario

  group('detalle_producto', () => {
    const res = http.get(`${BASE_URL}/product/${ID_PRODUCTO}`, { tags: { name: 'detalle_producto' } });
    latenciaDetalle.add(res.timings.duration);
    const ok = check(res, { 'detalle 200': (r) => r.status === 200 });
    erroresNegocio.add(!ok);
  });

  sleep(Math.random() * 2 + 1);

  group('buscar', () => {
    const res = http.get(`${BASE_URL}/buscar?q=mate`, { tags: { name: 'buscar' } });
    check(res, { 'buscar responde': (r) => r.status === 200 || r.status === 404 });
  });
}

export default function () {
  recorridoLectura();
}

export function handleSummary(data) {
  return {
    'resultados/resumen-carga.json': JSON.stringify(data, null, 2),
    stdout: textoResumen(data),
  };
}

function textoResumen(data) {
  const m = data.metrics;
  const p95cat = m.latencia_catalogo ? m.latencia_catalogo.values['p(95)'] : 0;
  const p95det = m.latencia_detalle ? m.latencia_detalle.values['p(95)'] : 0;
  const fallidas = m.http_req_failed ? (m.http_req_failed.values.rate * 100).toFixed(2) : '0';
  return [
    '',
    '===== RESUMEN GROWDER CARGA =====',
    `VUs max: ${VUS_MAX}`,
    `Catalogo p95: ${p95cat.toFixed(0)} ms (objetivo < 3000)`,
    `Detalle  p95: ${p95det.toFixed(0)} ms (objetivo < 3000)`,
    `Peticiones fallidas: ${fallidas}%`,
    '=================================',
    '',
  ].join('\n');
}
