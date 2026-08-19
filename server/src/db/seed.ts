import { db, client } from './index.js';
import { users, contests, projects, communityPolls, userBadges } from './schema.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

async function seed() {
  console.log('🌱 Starting database setup and seeding...');

  // Ensure pgcrypto extension for gen_random_uuid if supported
  try {
    if (typeof client.exec === 'function') {
      await client.exec('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
    }
  } catch (e) {
    // Ignore if extension already exists or disabled
  }

  const tableStatements = [
    `CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) NOT NULL UNIQUE,
      username VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      avatar_url TEXT,
      bio TEXT,
      github_url TEXT,
      total_xp INTEGER NOT NULL DEFAULT 0,
      current_streak INTEGER NOT NULL DEFAULT 0,
      role VARCHAR(20) NOT NULL DEFAULT 'developer',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS contests (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      creator_id UUID REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(150) NOT NULL,
      slug VARCHAR(150) NOT NULL UNIQUE,
      category VARCHAR(50) NOT NULL,
      description TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'upcoming',
      xp_reward INTEGER NOT NULL DEFAULT 300,
      starts_at TIMESTAMP NOT NULL,
      ends_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS projects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      contest_id UUID REFERENCES contests(id) ON DELETE SET NULL,
      title VARCHAR(150) NOT NULL,
      description TEXT,
      category VARCHAR(50) NOT NULL,
      github_url TEXT NOT NULL,
      live_url TEXT,
      thumbnail_url TEXT,
      tech_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      community_clicks INTEGER NOT NULL DEFAULT 0,
      community_score INTEGER NOT NULL DEFAULT 0,
      is_draft BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS project_clicks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      ip_hash VARCHAR(64) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS community_polls (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      contest_id UUID NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
      question TEXT NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS poll_votes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      poll_id UUID NOT NULL REFERENCES community_polls(id) ON DELETE CASCADE,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS user_badges (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_key VARCHAR(50) NOT NULL,
      unlocked_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`
  ];

  for (const stmt of tableStatements) {
    if (typeof client.exec === 'function') {
      await client.exec(stmt);
    } else if (typeof client.query === 'function') {
      await client.query(stmt);
    } else if (typeof client.unsafe === 'function') {
      await client.unsafe(stmt);
    } else {
      await db.execute(stmt as any);
    }
  }

  console.log('✅ Database schema initialized.');

  // Check if demo user exists
  const existingUser = await db.query.users.findFirst();
  if (existingUser) {
    console.log('ℹ️ Database already seeded. Skipping initial record insertion.');
    process.exit(0);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  const userId1 = crypto.randomUUID();
  const userId2 = crypto.randomUUID();
  const userId3 = crypto.randomUUID();

  // 1. Seed Users
  await db.insert(users).values([
    {
      id: userId1,
      name: 'Alex Johnson',
      email: 'alex@example.com',
      username: 'alexj',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/8.x/avataaars/svg?seed=alexj&backgroundColor=6C63FF',
      bio: 'Fullstack developer building real-time apps and competitive UI scrims.',
      githubUrl: 'https://github.com/alexj',
      totalXp: 1450,
      currentStreak: 7,
      role: 'admin',
    },
    {
      id: userId2,
      name: 'Sarah Williams',
      email: 'sarah@example.com',
      username: 'sarahw',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/8.x/avataaars/svg?seed=sarahw&backgroundColor=4C1D95',
      bio: 'Frontend engineer & CSS wizard.',
      githubUrl: 'https://github.com/sarahw',
      totalXp: 980,
      currentStreak: 4,
      role: 'developer',
    },
    {
      id: userId3,
      name: 'Dev User',
      email: 'dev@scrim.sh',
      username: 'devuser',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/8.x/avataaars/svg?seed=devuser&backgroundColor=1C1917',
      bio: 'Local dev test account.',
      githubUrl: 'https://github.com',
      totalXp: 500,
      currentStreak: 3,
      role: 'developer',
    },
  ]);

  console.log('👤 Seeded users.');

  // 2. Seed Contests
  const contestId1 = crypto.randomUUID();
  const contestId2 = crypto.randomUUID();
  const contestId3 = crypto.randomUUID();

  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const prevWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  await db.insert(contests).values([
    {
      id: contestId1,
      creatorId: userId1,
      title: 'UI/UX Glassmorphism Hero Scrim',
      slug: 'glassmorphism-hero-scrim',
      category: 'uiux',
      description: 'Build an ultra-sleek, interactive dark mode Hero section using CSS backdrop-filter and glowing accents.',
      status: 'live',
      xpReward: 500,
      startsAt: prevWeek,
      endsAt: nextWeek,
    },
    {
      id: contestId2,
      creatorId: userId1,
      title: 'Real-time Fastify API Sprint',
      slug: 'fastify-api-sprint',
      category: 'api',
      description: 'Design a RESTful API with validation, JWT authentication, and pagination.',
      status: 'live',
      xpReward: 450,
      startsAt: prevWeek,
      endsAt: nextWeek,
    },
    {
      id: contestId3,
      creatorId: userId2,
      title: 'Vanilla JS Canvas Game Arena',
      slug: 'vanilla-js-canvas-game',
      category: 'js',
      description: 'Create a 60FPS mini arcade game with zero frameworks using HTML5 Canvas.',
      status: 'upcoming',
      xpReward: 600,
      startsAt: nextWeek,
      endsAt: new Date(nextWeek.getTime() + 7 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log('🏆 Seeded contests.');

  // 3. Seed Projects
  const projectId1 = crypto.randomUUID();
  const projectId2 = crypto.randomUUID();
  const projectId3 = crypto.randomUUID();

  await db.insert(projects).values([
    {
      id: projectId1,
      userId: userId1,
      contestId: contestId1,
      title: 'Neon Aurora Hero Studio',
      description: 'Interactive hero component with dynamic CSS aurora mesh gradients, particle effects, and live theme toggling.',
      category: 'uiux',
      githubUrl: 'https://github.com/alexj/neon-aurora-hero',
      liveUrl: 'https://scrim.sh',
      thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
      techTags: ['HTML5', 'CSS3', 'Vanilla JS', 'Canvas'],
      xpEarned: 500,
      communityClicks: 42,
      communityScore: 128,
      isDraft: false,
    },
    {
      id: projectId2,
      userId: userId2,
      contestId: contestId1,
      title: 'Cyberpunk Terminal Portfolio',
      description: 'A terminal-inspired developer portfolio UI with interactive shell commands and CRT monitor glow effects.',
      category: 'webdev',
      githubUrl: 'https://github.com/sarahw/cyberpunk-terminal',
      liveUrl: 'https://scrim.sh',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
      techTags: ['TypeScript', 'Fastify', 'TailwindCSS'],
      xpEarned: 350,
      communityClicks: 28,
      communityScore: 94,
      isDraft: false,
    },
    {
      id: projectId3,
      userId: userId3,
      contestId: contestId2,
      title: 'Fastify Microservice Template',
      description: 'Production-ready Fastify + Drizzle backend starter template with OpenAPI specs and JWT auth.',
      category: 'api',
      githubUrl: 'https://github.com/devuser/fastify-microservice-template',
      liveUrl: 'http://localhost:4000/health',
      thumbnailUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
      techTags: ['Node.js', 'Fastify', 'PostgreSQL', 'Drizzle ORM'],
      xpEarned: 450,
      communityClicks: 19,
      communityScore: 65,
      isDraft: false,
    },
  ]);

  console.log('🚀 Seeded projects.');

  // 4. Seed Polls
  const pollId = crypto.randomUUID();
  await db.insert(communityPolls).values([
    {
      id: pollId,
      contestId: contestId1,
      question: 'Which entry has the cleanest responsive layout?',
      isActive: true,
    },
  ]);

  // 5. Seed Badges
  await db.insert(userBadges).values([
    {
      id: crypto.randomUUID(),
      userId: userId1,
      badgeKey: 'scrim_champ',
    },
    {
      id: crypto.randomUUID(),
      userId: userId1,
      badgeKey: 'first_submission',
    },
    {
      id: crypto.randomUUID(),
      userId: userId2,
      badgeKey: 'first_submission',
    },
  ]);

  console.log('🎉 Seeding completed successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
