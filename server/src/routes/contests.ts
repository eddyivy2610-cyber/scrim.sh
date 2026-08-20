import { FastifyInstance } from 'fastify';
import { eq, desc, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { contests, projects, users } from '../db/schema.js';
import { authenticate } from '../middlewares/auth.js';

export async function contestRoutes(fastify: FastifyInstance) {
  // List all contests
  fastify.get('/', async (request, reply) => {
    const allContests = await db.query.contests.findMany({
      orderBy: [desc(contests.startsAt)],
      with: {
        creator: {
          columns: { id: true, name: true, username: true },
        },
      },
    });

    return reply.send({ contests: allContests });
  });

  // Get contest details and dynamic leaderboard standings
  fastify.get('/:slug/standings', async (request, reply) => {
    const { slug } = request.params as { slug: string };

    const contest = await db.query.contests.findFirst({
      where: eq(contests.slug, slug),
      with: {
        projects: {
          where: eq(projects.isDraft, false),
          with: {
            user: {
              columns: { id: true, name: true, username: true, avatarUrl: true },
            },
          },
          orderBy: [desc(sql`${projects.communityScore} + ${projects.xpEarned}`)],
        },
      },
    });

    if (!contest) {
      return reply.status(404).send({ error: 'Contest not found' });
    }

    const entrants = contest.projects.map((proj: any, index: number) => ({
      rank: index + 1,
      project: {
        id: proj.id,
        title: proj.title,
        description: proj.description,
        githubUrl: proj.githubUrl,
        liveUrl: proj.liveUrl,
        techTags: proj.techTags,
        category: proj.category,
        xpEarned: proj.xpEarned,
        communityClicks: proj.communityClicks,
        communityScore: proj.communityScore,
        totalPoints: proj.communityScore + proj.xpEarned,
      },
      user: proj.user,
    }));

    return reply.send({
      contest: {
        id: contest.id,
        title: contest.title,
        slug: contest.slug,
        category: contest.category,
        status: contest.status,
        xpReward: contest.xpReward,
        startsAt: contest.startsAt,
        endsAt: contest.endsAt,
      },
      standings: entrants,
      top3: entrants.slice(0, 3),
      rest: entrants.slice(3),
    });
  });

  // Create contest
  fastify.post('/', { preHandler: [authenticate] }, async (request, reply) => {
    const userId = request.user?.id;
    if (!userId) return reply.status(401).send({ error: 'Unauthorized' });

    const { title, category, description, visibility, xpReward, startsAt, endsAt } = request.body as {
      title?: string;
      category?: string;
      description?: string;
      visibility?: string;
      xpReward?: number;
      startsAt?: string;
      endsAt?: string;
    };

    if (!title || !category || !startsAt || !endsAt) {
      return reply.status(400).send({ error: 'Title, category, startsAt, and endsAt are required.' });
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const [newContest] = await db
      .insert(contests)
      .values({
        creatorId: userId,
        title: title.trim(),
        slug,
        category: category.trim(),
        description: description?.trim() || null,
        visibility: visibility === 'private' ? 'private' : 'public',
        status: 'live',
        xpReward: xpReward || 300,
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
      })
      .returning();

    return reply.status(201).send({
      message: 'Contest created successfully',
      contest: newContest,
    });
  });
}
