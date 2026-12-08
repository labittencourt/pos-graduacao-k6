import { SharedArray } from 'k6/data';

// Data Driven Test: a massa é lida UMA vez no init context e compartilhada
// (somente leitura) entre todos os VUs, sem duplicar o JSON em memória por VU.
// Os caminhos são relativos a este arquivo (test/k6/utils).
export const usuarios = new SharedArray('usuarios', function () {
  return JSON.parse(open('../data/usuarios.json'));
});

export const buscas = new SharedArray('buscas', function () {
  return JSON.parse(open('../data/buscas.json'));
});

export function itemAleatorio(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}
