import exec from 'k6/execution';

// Geração dinâmica de dados que não podem se repetir.
// A combinação timestamp + id global do VU + número da iteração no cenário
// é única dentro de uma execução, e o timestamp a torna única entre execuções.
function sufixoUnico() {
  const vu = exec.vu.idInTest;
  const iteracao = exec.vu.iterationInScenario;
  const aleatorio = Math.random().toString(36).substring(2, 8);
  return `${Date.now()}${vu}${iteracao}${aleatorio}`;
}

export function gerarUsuario() {
  const sufixo = sufixoUnico();
  return {
    name: `Cliente k6 ${sufixo}`,
    email: `cliente.k6.${sufixo}@teste.local`,
    password: `Senha@${sufixo.substring(0, 6)}`,
  };
}

export function gerarProduto(categoryId) {
  const sufixo = sufixoUnico();
  return {
    name: `Produto k6 ${sufixo}`,
    description: `Produto criado dinamicamente pelo teste de performance (${sufixo})`,
    categoryId,
    price: Number((Math.random() * 1000 + 10).toFixed(2)),
    stock: 1000000,
  };
}

export function numeroEntre(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
