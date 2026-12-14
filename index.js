import 'dotenv/config';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import { authRoute } from './routes/auth.route.js';
import { apiRoute } from './routes/api.route.js';

const fastify = Fastify({
    logger: true
});

fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
});

fastify.register(authRoute);

fastify.register(apiRoute, { prefix: '/api' });

fastify.listen({ port: process.env.PORT }, function (err, address) {
    if (err) {
        fastify.log.error(err)
        process.exit(1)
    }
});