import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/env.js';
import { headersAutenticados } from './auth.js';

export function adicionarItem(token, productId, quantity) {
  const res = http.post(`${BASE_URL}/cart/items`, JSON.stringify({ productId, quantity }), {
    headers: headersAutenticados(token),
    tags: { name: 'POST /cart/items' },
  });
  check(res, {
    'carrinho: item adicionado (201)': (r) => r.status === 201,
    'carrinho: contém o produto': (r) =>
      r.status === 201 && r.json('items').some((i) => i.productId === productId),
  });
  return res;
}

export function consultarCarrinho(token) {
  const res = http.get(`${BASE_URL}/cart`, {
    headers: headersAutenticados(token),
    tags: { name: 'GET /cart' },
  });
  check(res, { 'carrinho: consulta 200': (r) => r.status === 200 });
  return res;
}
