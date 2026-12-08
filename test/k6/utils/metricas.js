import { Counter, Rate, Trend } from 'k6/metrics';

// Métricas customizadas, exibidas no resumo final junto das métricas nativas.

// Tempo total da etapa de checkout (adicionar ao carrinho + criar pedido), em ms.
export const tempoCheckout = new Trend('tempo_checkout', true);

// Latência apenas das buscas/listagens de catálogo (/products e /search/products).
export const tempoBuscaProdutos = new Trend('tempo_busca_produtos', true);

// Quantidade de pedidos criados com sucesso.
export const pedidosCriados = new Counter('pedidos_criados');

// Proporção de tentativas de criação de pedido que tiveram sucesso.
export const taxaSucessoPedidos = new Rate('taxa_sucesso_pedidos');

// Quantidade de usuários cadastrados dinamicamente durante o teste.
export const usuariosCadastrados = new Counter('usuarios_cadastrados');
