import { authHook } from '../hooks/auth.hook.js';

export async function apiRoute(fastify) {
  fastify.addHook('onRequest', authHook);

  fastify.get('/products', async (request, reply) => {
    const url = new URL('/api/products', process.env.EXTERNAL_API_URL);

    for (const key of ['page', 'limit', 'search']) {
      if (request.query[key] !== undefined) {
        url.searchParams.set(key, request.query[key]);
      }
    }

    try {
      const response = await fetch(url);

      if (!response.ok) {
        return reply.code(502).send({ error: 'External API error' });
      }

      const data = await response.json();
      return reply.code(200).send(data);
    } catch {
      return reply.code(502).send({ error: 'External API unavailable' });
    }
  });
}