// MODELO FECHADO: a carga é definida pela quantidade de usuários virtuais (VUs).
// Cada VU só inicia a próxima iteração depois de terminar a anterior; se a API
// ficar lenta, a vazão cai naturalmente (o "sistema" controla o ritmo).
import { RAMP_DOWN, RAMP_UP, STEADY, VUS } from '../config/env.js';
import { thresholdsCompra } from '../config/thresholds.js';
import { preparar } from '../flows/preparacao.js';
import { jornadaCompra } from '../flows/jornadaCompra.js';

export const options = {
  scenarios: {
    jornada_compra: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: RAMP_UP, target: VUS }, // ramp-up: 0 -> VUS
        { duration: STEADY, target: VUS }, // platô: carga sustentada
        { duration: RAMP_DOWN, target: 0 }, // ramp-down: VUS -> 0
      ],
      gracefulRampDown: '20s', // uma jornada completa leva ~12 s
    },
  },
  thresholds: thresholdsCompra,
};

export function setup() {
  return preparar();
}

export default function (dadosSetup) {
  jornadaCompra(dadosSetup);
}
