import { group } from 'k6';
import { login, registrar } from '../requests/auth.js';
import { buscarProdutos, detalharProduto, listarProdutos } from '../requests/produtos.js';
import { adicionarItem } from '../requests/carrinho.js';
import { consultarPedido, criarPedido, listarPedidos } from '../requests/pedidos.js';
import { gerarUsuario, numeroEntre } from '../utils/geradores.js';
import { buscas, itemAleatorio } from '../utils/massa.js';
import { pedidosCriados, taxaSucessoPedidos, tempoCheckout, usuariosCadastrados } from '../utils/metricas.js';
import { pensar } from '../utils/thinkTime.js';

// Jornada completa de um novo cliente: cadastro -> login -> catálogo -> carrinho -> pedido.
export function jornadaCompra(dadosSetup) {
  let token = null;

  group('01. Cadastro e login', () => {
    const usuario = gerarUsuario(); // dados únicos a cada iteração
    const cadastro = registrar(usuario);
    if (cadastro.status === 201) usuariosCadastrados.add(1);
    token = login(usuario.email, usuario.password); // token reaproveitado nas etapas seguintes
  });
  if (!token) return;
  pensar();

  let produtoEscolhido = null;
  group('02. Navegação no catálogo', () => {
    const busca = itemAleatorio(buscas); // massa do arquivo data/buscas.json
    listarProdutos(busca);
    pensar();

    const resultado = buscarProdutos(busca);
    const itens = resultado.status === 200 ? resultado.json('items') : [];
    if (itens.length > 0) {
      // Reaproveita o id retornado pela busca para abrir o detalhe do produto.
      produtoEscolhido = itens[numeroEntre(0, itens.length - 1)].id;
      pensar();
      detalharProduto(produtoEscolhido);
    }
  });
  pensar();

  let pedidoId = null;
  group('03. Checkout', () => {
    const inicio = Date.now();
    // Produto criado no setup() com estoque alto, recebido via parâmetro.
    adicionarItem(token, dadosSetup.produtoCheckoutId, numeroEntre(1, 3));
    const pedido = criarPedido(token);
    tempoCheckout.add(Date.now() - inicio);

    const sucesso = pedido.status === 201;
    taxaSucessoPedidos.add(sucesso);
    if (sucesso) {
      pedidosCriados.add(1);
      pedidoId = pedido.json('id');
    }
  });
  pensar();

  group('04. Acompanhamento do pedido', () => {
    listarPedidos(token);
    if (pedidoId) consultarPedido(token, pedidoId); // id vindo da resposta do POST /orders
  });
  pensar();
}
