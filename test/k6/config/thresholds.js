import { SLO_LATENCIA_MS } from './env.js';

const slo = [`p(95)<${SLO_LATENCIA_MS}`];

// Thresholds comuns aos dois modelos de carga.
// O SLO de 400 ms vale para todas as requisições; os thresholds por endpoint
// (tag `name`) apontam QUAL rota viola o SLO.
export const thresholdsCatalogo = {
  http_req_duration: slo,
  http_req_failed: ['rate<0.01'],
  checks: ['rate>0.95'],

  'http_req_duration{name:GET /products}': slo,
  'http_req_duration{name:GET /search/products}': slo,
  'http_req_duration{name:GET /products/:id}': slo,
  'http_req_duration{name:GET /orders}': slo,
  'http_req_failed{name:GET /orders}': ['rate<0.01'],

  // Métrica customizada (ver utils/metricas.js)
  tempo_busca_produtos: slo,
};

// Thresholds da jornada de compra (modelo fechado), que também passa pelo checkout.
export const thresholdsCompra = {
  ...thresholdsCatalogo,
  'http_req_duration{name:POST /cart/items}': slo,
  'http_req_duration{name:POST /orders}': slo,
  'http_req_failed{name:POST /orders}': ['rate<0.01'],

  // Métricas customizadas (ver utils/metricas.js)
  tempo_checkout: [`p(95)<${SLO_LATENCIA_MS * 2}`], // 2 requisições -> 2x o SLO
  taxa_sucesso_pedidos: ['rate>0.95'],
};
