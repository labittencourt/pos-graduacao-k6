import { sleep } from 'k6';
import { THINK_TIME_MAX, THINK_TIME_MIN } from '../config/env.js';

// Think time: simula o tempo que um usuário real leva lendo a tela antes da
// próxima ação. O valor é sorteado para evitar que todos os VUs fiquem sincronizados.
export function pensar(min = THINK_TIME_MIN, max = THINK_TIME_MAX) {
  sleep(min + Math.random() * (max - min));
}
