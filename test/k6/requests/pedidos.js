import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/env.js';
import { headersAutenticados } from './auth.js';

export function criarPedido(token) {
  const res = http.post(`${BASE_URL}/orders`, null, {
    headers: headersAutenticados(token),
    tags: { name: 'POST /orders' },
  });
  check(res, {
    'pedido: criado (201)': (r) => r.status === 201,
    'pedido: status PENDING': (r) => r.status === 201 && r.json('status') === 'PENDING',
  });
  return res;
}

export function listarPedidos(token) {
  const res = http.get(`${BASE_URL}/orders`, {
    headers: headersAutenticados(token),
    tags: { name: 'GET /orders' },
  });
  check(res, {
    'listar pedidos: status 200': (r) => r.status === 200,
    'listar pedidos: retorna lista': (r) => r.status === 200 && Array.isArray(r.json('items')),
  });
  return res;
}

export function consultarPedido(token, id) {
  const res = http.get(`${BASE_URL}/orders/${id}`, {
    headers: headersAutenticados(token),
    tags: { name: 'GET /orders/:id' },
  });
  check(res, { 'consultar pedido: status 200': (r) => r.status === 200 });
  return res;
}
