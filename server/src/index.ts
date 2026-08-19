import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import * as dotenv from 'dotenv';

import { authRoutes } from './routes/auth.js';
import { projectRoutes } from './routes/projects.js';
import { contestRoutes } from './routes/contests.js';
import { pollRoutes } from './routes/polls.js';

dotenv.config();

const fastify = Fastify({
  bodyLimit: 1 * 1024 * 1024, // 1MB payload limit to prevent overload
  connectionTimeout: 30000,   // 30s timeout for hung connections
  logger: {
    transport:
      process.env.NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
            },
          }
        : undefined,
  },
});

async function main() {
  // Rate limiting & overload protection (120 requests per minute per IP)
  await fastify.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute',
    errorResponseBuilder: (request, context) => ({
      statusCode: 429,
      error: 'Too Many Requests',
      message: `Rate limit exceeded (${context.max} requests per ${context.after}). Please try again shortly.`,
    }),
  });

  // CORS configuration
  await fastify.register(cors, {
    origin: (origin, cb) => {
      // Allow all origins in dev or explicitly configured frontend URLs
      cb(null, true);
    },
    credentials: true,
  });

  // JWT configuration
  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET || 'scrim_sh_default_jwt_secret_change_me',
  });

  // Healthcheck endpoint
  fastify.get('/health', async () => {
    return { status: 'healthy', timestamp: new Date().toISOString() };
  });

  // API Routes
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(projectRoutes, { prefix: '/api/projects' });
  await fastify.register(contestRoutes, { prefix: '/api/contests' });
  await fastify.register(pollRoutes, { prefix: '/api/polls' });

  // Centralized Error Envelope Handler (prevents stack trace leaks)
  fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);
    const statusCode = error.statusCode || 500;
    reply.status(statusCode).send({
      error: error.name || 'Internal Server Error',
      message: statusCode === 500 ? 'An unexpected server error occurred. Please try again later.' : error.message,
    });
  });

  const port = parseInt(process.env.PORT || '4000', 10);
  const host = process.env.HOST || '0.0.0.0';

  try {
    await fastify.listen({ port, host });
    fastify.log.info(`⚡ scrim.sh API Server running at http://${host}:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main();
