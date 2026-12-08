// MODELO ABERTO: a carga é definida pela taxa de chegada (iterações por segundo),
// independentemente de quanto a API demora para responder. Se a API ficar lenta,
// o k6 aloca mais VUs (até MAX_VUS) para manter o throughput configurado.
import { MAX_VUS, PRE_ALLOCATED_VUS, RAMP_DOWN, RAMP_UP, RATE, STEADY } from '../config/env.js';
import { thresholdsCatalogo } from '../config/thresholds.js';
import { preparar } from '../flows/preparacao.js';
import { jornadaNavegacao } from '../flows/jornadaNavegacao.js';

export const options = {
  scenarios: {
    navegacao_catalogo: {
      executor: 'ramping-arrival-rate',
      startRate: 0,
      timeUnit: '1s', // RATE iterações por segundo
      preAllocatedVUs: PRE_ALLOCATED_VUS,
      maxVUs: MAX_VUS,
      stages: [
        { duration: RAMP_UP, target: RATE }, // ramp-up do throughput
        { duration: STEADY, target: RATE }, // throughput constante
        { duration: RAMP_DOWN, target: 0 }, // ramp-down do throughput
      ],
    },
  },
  thresholds: thresholdsCatalogo,
};

export function setup() {
  return preparar();
}

export default function () {
  jornadaNavegacao();
}
