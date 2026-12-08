import { group } from 'k6';
import exec from 'k6/execution';
import { login } from '../requests/auth.js';
import { buscarProdutos, detalharProduto, listarProdutos } from '../requests/produtos.js';
import { listarPedidos } from '../requests/pedidos.js';
import { buscas, itemAleatorio, usuarios } from '../utils/massa.js';
import { pensar } from '../utils/thinkTime.js';

// Token guardado por VU: cada VU faz login uma vez e reaproveita o token
// nas iterações seguintes (variáveis de módulo são isoladas por VU no k6).
let tokenDoVU = null;

// Jornada de um cliente já cadastrado que navega no catálogo e consulta seus pedidos.
export function jornadaNavegacao() {
  if (!tokenDoVU) {
    // Data Driven: cada VU usa um usuário diferente do arquivo data/usuarios.json.
    const usuario = usuarios[(exec.vu.idInTest - 1) % usuarios.length];
    tokenDoVU = login(usuario.email, usuario.password);
    if (!tokenDoVU) return;
  }

  group('Navegação no catálogo', () => {
    const busca = itemAleatorio(buscas);
    listarProdutos(busca);
    const resultado = buscarProdutos(busca);
    const itens = resultado.status === 200 ? resultado.json('items') : [];
    if (itens.length > 0) detalharProduto(itens[0].id);
  });

  group('Meus pedidos', () => {
    listarPedidos(tokenDoVU);
  });

  pensar(0.5, 1);
}
