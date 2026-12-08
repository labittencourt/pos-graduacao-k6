import { SLO_LATENCIA_MS } from './env.js';

// SLO do enunciado: latência MÉDIA de até 400 ms e no máximo 1% de erros.
const sloLatencia = [`avg<${SLO_LATENCIA_MS}`];
const sloErros = ['rate<0.01'];

// Thresholds comuns aos dois modelos de carga.
// Os globais avaliam a API como um todo; os por endpoint (tag `name`)
// apontam QUAL rota viola o SLO.
export const thresholdsCatalogo = {
  http_req_duration: sloLatencia,
  http_req_failed: sloErros,
  checks: ['rate>0.95'],

  'http_req_duration{name:GET /products}': sloLatencia,
  'http_req_duration{name:GET /search/products}': sloLatencia,
  'http_req_duration{name:GET /products/:id}': sloLatencia,
  'http_req_duration{name:GET /orders}': sloLatencia,
  'http_req_failed{name:GET /products}': sloErros,
  'http_req_failed{name:GET /search/products}': sloErros,
  'http_req_failed{name:GET /orders}': sloErros,

  // Métrica customizada (ver utils/metricas.js)
  tempo_busca_produtos: sloLatencia,
};

// Thresholds da jornada de compra (modelo fechado), que também passa pelo checkout.
export const thresholdsCompra = {
  ...thresholdsCatalogo,
  'http_req_duration{name:POST /cart/items}': sloLatencia,
  'http_req_duration{name:POST /orders}': sloLatencia,
  'http_req_failed{name:POST /cart/items}': sloErros,
  'http_req_failed{name:POST /orders}': sloErros,

  // Métricas customizadas (ver utils/metricas.js)
  tempo_checkout: [`avg<${SLO_LATENCIA_MS * 2}`], // 2 requisições -> 2x o SLO
  taxa_sucesso_pedidos: ['rate>0.95'],
};
