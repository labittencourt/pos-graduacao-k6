// Variáveis de ambiente: todas podem ser sobrescritas com `k6 run -e NOME=valor`.
// O operador `||` define um valor padrão para que o teste rode sem nenhuma flag.

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';
export const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || '123456';

// Think time (segundos) sorteado entre o mínimo e o máximo a cada pausa.
export const THINK_TIME_MIN = Number(__ENV.THINK_TIME_MIN || 1);
export const THINK_TIME_MAX = Number(__ENV.THINK_TIME_MAX || 3);

// Modelo fechado: pico de usuários virtuais e duração de cada estágio.
export const VUS = Number(__ENV.VUS || 20);
export const RAMP_UP = __ENV.RAMP_UP || '30s';
export const STEADY = __ENV.STEADY || '1m';
export const RAMP_DOWN = __ENV.RAMP_DOWN || '20s';

// Modelo aberto: iterações por segundo no platô.
export const RATE = Number(__ENV.RATE || 20);
export const PRE_ALLOCATED_VUS = Number(__ENV.PRE_ALLOCATED_VUS || 20);
export const MAX_VUS = Number(__ENV.MAX_VUS || 100);

// SLO definido no enunciado do trabalho: latência média de até 400 ms.
export const SLO_LATENCIA_MS = Number(__ENV.SLO_LATENCIA_MS || 400);
