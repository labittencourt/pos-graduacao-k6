import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/env.js';
import { headersAutenticados } from './auth.js';
import { tempoBuscaProdutos } from '../utils/metricas.js';

export function listarProdutos({ categoria, precoMin, precoMax }) {
  const url =
    `${BASE_URL}/products?category=${encodeURIComponent(categoria)}` +
    `&minPrice=${precoMin}&maxPrice=${precoMax}&page=1&limit=20`;
  const res = http.get(url, { tags: { name: 'GET /products' } });
  check(res, {
    'listar produtos: status 200': (r) => r.status === 200,
    'listar produtos: retorna lista': (r) => r.status === 200 && Array.isArray(r.json('items')),
  });
  tempoBuscaProdutos.add(res.timings.duration, { endpoint: 'GET /products' });
  return res;
}

export function buscarProdutos({ termo, precoMin, precoMax }) {
  const url =
    `${BASE_URL}/search/products?q=${encodeURIComponent(termo)}` +
    `&minPrice=${precoMin}&maxPrice=${precoMax}&page=1&limit=20`;
  const res = http.get(url, { tags: { name: 'GET /search/products' } });
  check(res, {
    'buscar produtos: status 200': (r) => r.status === 200,
    'buscar produtos: retorna lista': (r) => r.status === 200 && Array.isArray(r.json('items')),
  });
  tempoBuscaProdutos.add(res.timings.duration, { endpoint: 'GET /search/products' });
  return res;
}

export function detalharProduto(id) {
  const res = http.get(`${BASE_URL}/products/${id}`, { tags: { name: 'GET /products/:id' } });
  check(res, {
    'detalhe produto: status 200': (r) => r.status === 200,
    'detalhe produto: id correto': (r) => r.status === 200 && r.json('id') === Number(id),
  });
  return res;
}

export function criarProduto(token, produto) {
  const res = http.post(`${BASE_URL}/products`, JSON.stringify(produto), {
    headers: headersAutenticados(token),
    tags: { name: 'POST /products' },
  });
  check(res, { 'criar produto: status 201': (r) => r.status === 201 });
  return res;
}

export function listarCategorias() {
  const res = http.get(`${BASE_URL}/categories`, { tags: { name: 'GET /categories' } });
  check(res, { 'categorias: status 200': (r) => r.status === 200 });
  return res;
}
