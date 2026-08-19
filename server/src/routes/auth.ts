import { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import { eq, or } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { authenticate } from '../middlewares/auth.js';

export async function authRoutes(fastify: FastifyInstance) {
  // Check username availability
  fastify.get('/check-username', async (request, reply) => {
    const { username } = request.query as { username?: string };
    if (!username || username.trim().length < 3) {
      return reply.status(400).send({ available: false, error: 'Username must be at least 3 characters' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const existing = await db.query.users.findFirst({
      where: eq(users.username, cleanUsername),
    });

    return reply.send({ available: !existing, username: cleanUsername });
  });

  // Sign up (Name, Email, Username, Password)
  fastify.post('/signup', async (request, reply) => {
    const { name, email, username, password } = request.body as {
      name?: string;
      email?: string;
      username?: string;
      password?: string;
    };

    if (!name || !email || !username || !password) {
      return reply.status(400).send({ error: 'All fields (name, email, username, password) are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase();

    // Check duplicate
    const existing = await db.query.users.findFirst({
      where: or(eq(users.email, cleanEmail), eq(users.username, cleanUsername)),
    });

    if (existing) {
      return reply.status(409).send({ error: 'An account with that email or username already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const [newUser] = await db
      .insert(users)
      .values({
        name: name.trim(),
        email: cleanEmail,
        username: cleanUsername,
        passwordHash,
        avatarUrl: `https://api.dicebear.com/8.x/avataaars/svg?seed=${cleanUsername}&backgroundColor=6C63FF`,
        totalXp: 0,
        currentStreak: 1,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        username: users.username,
        avatarUrl: users.avatarUrl,
        totalXp: users.totalXp,
        currentStreak: users.currentStreak,
        role: users.role,
      });

    const token = fastify.jwt.sign({
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      role: newUser.role,
    });

    return reply.status(201).send({
      message: 'Account created successfully',
      token,
      user: newUser,
    });
  });

  // Log In
  fastify.post('/login', async (request, reply) => {
    const { login, password } = request.body as { login?: string; password?: string };

    if (!login || !password) {
      return reply.status(400).send({ error: 'Username/email and password are required.' });
    }

    const cleanLogin = login.trim().toLowerCase();
    const user = await db.query.users.findFirst({
      where: or(eq(users.email, cleanLogin), eq(users.username, cleanLogin)),
    });

    if (!user) {
      return reply.status(401).send({ error: 'Invalid username or password.' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return reply.status(401).send({ error: 'Invalid username or password.' });
    }

    const token = fastify.jwt.sign({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    return reply.send({
      message: 'Logged in successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        avatarUrl: user.avatarUrl,
        totalXp: user.totalXp,
        currentStreak: user.currentStreak,
        bio: user.bio,
        githubUrl: user.githubUrl,
      },
    });
  });

  // Current session user
  fastify.get('/me', { preHandler: [authenticate] }, async (request, reply) => {
    const userId = request.user?.id;
    if (!userId) return reply.status(401).send({ error: 'Unauthorized' });

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      with: {
        projects: true,
        badges: true,
      },
    });

    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }

    return reply.send({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        githubUrl: user.githubUrl,
        totalXp: user.totalXp,
        currentStreak: user.currentStreak,
        badges: user.badges,
        projectsCount: user.projects.length,
      },
    });
  });
}
