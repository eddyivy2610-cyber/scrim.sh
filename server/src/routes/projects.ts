import { FastifyInstance } from 'fastify';
import { eq, desc, and, sql } from 'drizzle-orm';
import crypto from 'crypto';
import { db } from '../db/index.js';
import { projects, contests, users, projectClicks } from '../db/schema.js';
import { authenticate } from '../middlewares/auth.js';

export async function projectRoutes(fastify: FastifyInstance) {
  // List all projects with filters & sorting
  fastify.get('/', async (request, reply) => {
    const { category, type, search, sort } = request.query as {
      category?: string;
      type?: string; // 'all', 'contest', 'personal', 'draft'
      search?: string;
      sort?: string; // 'xp-desc', 'score-desc', 'newest', 'title'
    };

    const allProjects = await db.query.projects.findMany({
      where: (proj: any, { and, eq, ilike, or, isNull, isNotNull }: any) => {
        const conditions: any[] = [];
        if (category && category !== 'all') {
          conditions.push(eq(proj.category, category));
        }
        if (type && type !== 'all') {
          if (type === 'contest') conditions.push(isNotNull(proj.contestId));
          else if (type === 'personal') conditions.push(and(isNull(proj.contestId), eq(proj.isDraft, false)));
          else if (type === 'draft') conditions.push(eq(proj.isDraft, true));
        }
        if (search) {
          conditions.push(
            or(
              ilike(proj.title, `%${search}%`),
              ilike(proj.description, `%${search}%`)
            )
          );
        }
        return conditions.length ? and(...conditions) : undefined;
      },
      with: {
        user: {
          columns: { id: true, name: true, username: true, avatarUrl: true },
        },
        contest: {
          columns: { id: true, title: true, slug: true, xpReward: true },
        },
      },
      orderBy: [desc(projects.createdAt)],
    });

    return reply.send({ projects: allProjects });
  });

  // Get project by ID (for in-app Live Preview & modal inspector)
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const project = await db.query.projects.findFirst({
      where: eq(projects.id, id),
      with: {
        user: {
          columns: { id: true, name: true, username: true, avatarUrl: true, githubUrl: true },
        },
        contest: true,
      },
    });

    if (!project) {
      return reply.status(404).send({ error: 'Project not found' });
    }

    return reply.send({ project });
  });

  // Create / Upload a project
  fastify.post('/', { preHandler: [authenticate] }, async (request, reply) => {
    const userId = request.user?.id;
    if (!userId) return reply.status(401).send({ error: 'Unauthorized' });

    const {
      title,
      description,
      category,
      githubUrl,
      liveUrl,
      contestId,
      techTags,
      isDraft,
    } = request.body as {
      title?: string;
      description?: string;
      category?: string;
      githubUrl?: string;
      liveUrl?: string;
      contestId?: string;
      techTags?: string[];
      isDraft?: boolean;
    };

    if (!title || !githubUrl) {
      return reply.status(400).send({ error: 'Project title and GitHub URL are required.' });
    }

    let xpEarned = 0;
    let verifiedContestId: string | null = null;

    // XP Rule: XP is earned only if entered in a verified contest
    if (contestId && contestId !== 'none') {
      const contest = await db.query.contests.findFirst({
        where: eq(contests.id, contestId),
      });

      if (contest) {
        verifiedContestId = contest.id;
        xpEarned = isDraft ? 0 : contest.xpReward;
      }
    }

    const [newProject] = await db
      .insert(projects)
      .values({
        userId,
        contestId: verifiedContestId,
        title: title.trim(),
        description: description?.trim() || null,
        category: category || 'webdev',
        githubUrl: githubUrl.trim(),
        liveUrl: liveUrl?.trim() || null,
        techTags: Array.isArray(techTags) ? techTags : [],
        xpEarned,
        communityClicks: 0,
        communityScore: 0,
        isDraft: Boolean(isDraft),
      })
      .returning();

    // If contest entrant, increment user's total XP
    if (xpEarned > 0) {
      await db
        .update(users)
        .set({
          totalXp: sql`${users.totalXp} + ${xpEarned}`,
        })
        .where(eq(users.id, userId));
    }

    return reply.status(201).send({
      message: 'Project created successfully',
      project: newProject,
    });
  });

  // Upvote / Community Click Event
  fastify.post('/:id/upvote', async (request, reply) => {
    const { id } = request.params as { id: string };
    const ip = request.ip || '127.0.0.1';
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex');

    const project = await db.query.projects.findFirst({
      where: eq(projects.id, id),
    });

    if (!project) {
      return reply.status(404).send({ error: 'Project not found' });
    }

    // Record click event
    await db.insert(projectClicks).values({
      projectId: project.id,
      ipHash,
    });

    // Increment click and update community score
    const newClicks = project.communityClicks + 1;
    const newScore = newClicks; // 1 click = 1 pt

    const [updated] = await db
      .update(projects)
      .set({
        communityClicks: newClicks,
        communityScore: newScore,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, project.id))
      .returning();

    return reply.send({
      message: 'Upvoted successfully',
      communityClicks: updated.communityClicks,
      communityScore: updated.communityScore,
    });
  });
}
