import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/env.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export function registrar(usuario) {
  const res = http.post(`${BASE_URL}/auth/register`, JSON.stringify(usuario), {
    headers: JSON_HEADERS,
    tags: { name: 'POST /auth/register' },
  });
  check(res, {
    'cadastro: status 201': (r) => r.status === 201,
    'cadastro: retorna id do usuário': (r) => r.status === 201 && r.json('user.id') !== undefined,
  });
  return res;
}

// Faz login e devolve o token JWT, que será reaproveitado nas próximas requisições.
export function login(email, password) {
  const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email, password }), {
    headers: JSON_HEADERS,
    tags: { name: 'POST /auth/login' },
  });
  const ok = check(res, {
    'login: status 200': (r) => r.status === 200,
    'login: retorna token': (r) => r.status === 200 && typeof r.json('token') === 'string',
  });
  return ok ? res.json('token') : null;
}

export function headersAutenticados(token) {
  return { ...JSON_HEADERS, Authorization: `Bearer ${token}` };
}
