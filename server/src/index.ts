import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import * as dotenv from 'dotenv';

import { authRoutes } from './routes/auth.js';
import { projectRoutes } from './routes/projects.js';
import { contestRoutes } from './routes/contests.js';
import { pollRoutes } from './routes/polls.js';

dotenv.config();

const fastify = Fastify({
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
