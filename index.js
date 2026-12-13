import 'dotenv/config';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';

const fastify = Fastify({
    logger: true
});

fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
});

fastify.listen({ port: process.env.PORT }, function (err, address) {
    if (err) {
        fastify.log.error(err)
        process.exit(1)
    }
});