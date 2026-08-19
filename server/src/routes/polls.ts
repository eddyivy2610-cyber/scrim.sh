import { FastifyInstance } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { communityPolls, pollVotes, projects } from '../db/schema.js';
import { authenticate } from '../middlewares/auth.js';

export async function pollRoutes(fastify: FastifyInstance) {
  // Get active community choice polls
  fastify.get('/active', async (request, reply) => {
    const activePolls = await db.query.communityPolls.findMany({
      where: eq(communityPolls.isActive, true),
      with: {
        contest: true,
        votes: {
          with: {
            project: {
              columns: { id: true, title: true },
            },
          },
        },
      },
    });

    return reply.send({ polls: activePolls });
  });

  // Cast vote on a poll option
  fastify.post('/:id/vote', { preHandler: [authenticate] }, async (request, reply) => {
    const userId = request.user?.id;
    if (!userId) return reply.status(401).send({ error: 'Unauthorized' });

    const { id: pollId } = request.params as { id: string };
    const { projectId } = request.body as { projectId?: string };

    if (!projectId) {
      return reply.status(400).send({ error: 'projectId is required.' });
    }

    // Check if user already voted in this poll
    const existingVote = await db.query.pollVotes.findFirst({
      where: and(eq(pollVotes.pollId, pollId), eq(pollVotes.userId, userId)),
    });

    if (existingVote) {
      return reply.status(409).send({ error: 'You have already voted in this poll.' });
    }

    const [newVote] = await db
      .insert(pollVotes)
      .values({
        pollId,
        projectId,
        userId,
      })
      .returning();

    return reply.status(201).send({
      message: 'Vote recorded successfully',
      vote: newVote,
    });
  });
}
