import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../app.js';
import { signToken } from '../jwt.js';

describe('GET /api/products gateway', () => {
  let app;
  let validToken;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.EXTERNAL_API_URL = 'https://fake-api.test';

    app = buildApp();
    const now = Math.floor(Date.now() / 1000);
    validToken = signToken(
      { login: 'admin', iat: now, exp: now + 900 },
      process.env.JWT_SECRET
    );
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 401 without token and does not call fetch', async (t) => {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
      throw new Error('fetch should not be called');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/products?page=1&limit=3',
    });

    assert.equal(response.statusCode, 401);
    assert.equal(fetchMock.mock.callCount(), 0);
  });

  it('proxies request with query params and returns data from external API', async (t) => {
    const fakeData = {
      data: [{ id: 1, name: 'Test Laptop' }],
      pagination: { page: 2, limit: 3, total: 1, totalPages: 1 },
    };

    const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({
      ok: true,
      json: async () => fakeData,
    }));

    const response = await app.inject({
      method: 'GET',
      url: '/api/products?page=2&limit=3&search=laptop',
      headers: {
        authorization: `Bearer ${validToken}`,
      },
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), fakeData);
    assert.equal(fetchMock.mock.callCount(), 1);

    const calledUrl = String(fetchMock.mock.calls[0].arguments[0]);
    assert.equal(
      calledUrl,
      'https://fake-api.test/api/products?page=2&limit=3&search=laptop'
    );
  });

  it('returns 502 when external API responds with an error', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => ({
      ok: false,
      status: 500,
    }));

    const response = await app.inject({
      method: 'GET',
      url: '/api/products',
      headers: {
        authorization: `Bearer ${validToken}`,
      },
    });

    assert.equal(response.statusCode, 502);
    assert.ok(response.json().error);
  });

  it('returns 502 when external API is unavailable', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => {
      throw new Error('Network error');
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/products',
      headers: {
        authorization: `Bearer ${validToken}`,
      },
    });

    assert.equal(response.statusCode, 502);
    assert.ok(response.json().error);
  });
});