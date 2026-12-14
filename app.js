import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import { authRoute } from './routes/auth.route.js';
import { apiRoute } from './routes/api.route.js';

export function buildApp() {
  const fastify = Fastify({logger: false});

  fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
  });
  fastify.register(authRoute);
  fastify.register(apiRoute, {prefix: '/api'});

  return fastify;
}