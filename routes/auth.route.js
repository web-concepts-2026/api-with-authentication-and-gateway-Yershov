import { signToken } from '../jwt.js';

export async function authRoute(fastify) {
    fastify.post('/auth', async (request, reply) => {
        const {login, password} = request.body || {};

        if (login !== process.env.AUTH_LOGIN || password !== process.env.AUTH_PASSWORD){
            return reply.code(401).send({error: 'Invalid credentials'});
        }

        const iat = Math.floor(Date.now() / 1000);
        const exp = iat + 15 * 60;

        const token = signToken({login, iat, exp}, process.env.JWT_SECRET);

        return reply.code(200).send({token});
    });
}