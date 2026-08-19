import { FastifyRequest, FastifyReply } from 'fastify';

export interface AuthPayload {
  id: string;
  email: string;
  username: string;
  role?: string;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AuthPayload;
    user: AuthPayload;
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    return reply.status(401).send({ error: 'Unauthorized: Invalid or missing token' });
  }
}
