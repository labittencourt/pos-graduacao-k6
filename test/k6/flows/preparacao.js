import http from 'k6/http';
import { check, fail } from 'k6';
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE_URL } from '../config/env.js';
import { login } from '../requests/auth.js';
import { criarProduto } from '../requests/produtos.js';
import { gerarProduto } from '../utils/geradores.js';

// Usada como função setup() pelos cenários: roda UMA vez antes dos VUs começarem.
// 1. Verifica se a API está no ar;
// 2. Autentica o administrador;
// 3. Cria um produto exclusivo do teste com estoque alto, para que o checkout
//    nunca falhe por falta de estoque (os produtos do seed têm de 20 a 219 unidades).
// O retorno é entregue como parâmetro para a função default de cada VU.
export function preparar() {
  const status = http.get(`${BASE_URL}/status`, { tags: { name: 'GET /status' } });
  if (!check(status, { 'setup: API disponível': (r) => r.status === 200 })) {
    fail(`API indisponível em ${BASE_URL}. Suba a API antes de rodar o teste.`);
  }

  const adminToken = login(ADMIN_EMAIL, ADMIN_PASSWORD);
  if (!adminToken) fail('Não foi possível autenticar o administrador no setup.');

  const res = criarProduto(adminToken, gerarProduto(1));
  if (res.status !== 201) fail(`Falha ao criar produto no setup: ${res.status} ${res.body}`);

  return { adminToken, produtoCheckoutId: res.json('id') };
}
