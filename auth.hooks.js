import {verifyToken} from '../jwt.js'

export async function authHook(request, reply) {
    const authHeader = request.headers.authorization;

    if (typeof authHeader !== 'string'){
        return reply.code(401).send({error: 'Unauthorized'});;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
        return reply.code(401).send({error: 'Unauthorized'});
    }

    const token = parts[1];
    const nowInSeconds = Math.floor(Date.now() / 1000);
    const payload = verifyToken(token, process.env.JWT_SECRET, nowInSeconds);

    if (!payload) {
        return reply.code(401).send({error: 'Invalid or expired token'});
    }

  request.user = payload;
}
