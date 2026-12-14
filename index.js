import 'dotenv/config';
import { buildApp } from './app.js';

const fastify = buildApp();

fastify.listen({ port: Number(process.env.PORT) || 3000 }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server listening on http://localhost:${Number(process.env.PORT) || 3000}`);
});