import { pgTable, uuid, varchar, text, integer, boolean, timestamp, jsonb, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

/* ═══════════════════════════════════════════════════════
   1. USERS TABLE
═══════════════════════════════════════════════════════ */
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  avatarUrl: text('avatar_url'),
  bio: text('bio'),
  githubUrl: text('github_url'),
  totalXp: integer('total_xp').default(0).notNull(),
  currentStreak: integer('current_streak').default(0).notNull(),
  role: varchar('role', { length: 20 }).default('user').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/* ═══════════════════════════════════════════════════════
   2. CONTESTS (SCRIMS) TABLE
═══════════════════════════════════════════════════════ */
export const contests = pgTable('contests', {
  id: uuid('id').defaultRandom().primaryKey(),
  creatorId: uuid('creator_id').references(() => users.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 150 }).notNull().unique(),
  category: varchar('category', { length: 50 }).notNull(), // 'webdev', 'uiux', 'js', 'api'
  description: text('description'),
  visibility: varchar('visibility', { length: 20 }).default('public').notNull(), // 'public', 'private'
  status: varchar('status', { length: 20 }).default('upcoming').notNull(), // 'upcoming', 'live', 'ended'
  xpReward: integer('xp_reward').default(300).notNull(),
  startsAt: timestamp('starts_at').notNull(),
  endsAt: timestamp('ends_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/* ═══════════════════════════════════════════════════════
   3. PROJECTS TABLE
═══════════════════════════════════════════════════════ */
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  contestId: uuid('contest_id').references(() => contests.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 150 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 50 }).notNull(), // 'webdev', 'uiux', 'js'
  githubUrl: text('github_url').notNull(),
  liveUrl: text('live_url'),
  thumbnailUrl: text('thumbnail_url'),
  techTags: jsonb('tech_tags').$type<string[]>().default([]).notNull(),
  xpEarned: integer('xp_earned').default(0).notNull(),
  communityClicks: integer('community_clicks').default(0).notNull(),
  communityScore: integer('community_score').default(0).notNull(),
  isDraft: boolean('is_draft').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/* ═══════════════════════════════════════════════════════
   4. PROJECT CLICKS (COMMUNITY UPVOTES)
═══════════════════════════════════════════════════════ */
export const projectClicks = pgTable('project_clicks', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  ipHash: varchar('ip_hash', { length: 64 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/* ═══════════════════════════════════════════════════════
   5. COMMUNITY POLLS & VOTES
═══════════════════════════════════════════════════════ */
export const communityPolls = pgTable('community_polls', {
  id: uuid('id').defaultRandom().primaryKey(),
  contestId: uuid('contest_id').references(() => contests.id, { onDelete: 'cascade' }).notNull(),
  question: text('question').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const pollVotes = pgTable('poll_votes', {
  id: uuid('id').defaultRandom().primaryKey(),
  pollId: uuid('poll_id').references(() => communityPolls.id, { onDelete: 'cascade' }).notNull(),
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/* ═══════════════════════════════════════════════════════
   6. USER BADGES
═══════════════════════════════════════════════════════ */
export const userBadges = pgTable('user_badges', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  badgeKey: varchar('badge_key', { length: 50 }).notNull(),
  unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
});

/* ═══════════════════════════════════════════════════════
   RELATIONS
═══════════════════════════════════════════════════════ */
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  createdContests: many(contests),
  badges: many(userBadges),
  votes: many(pollVotes),
}));

export const contestsRelations = relations(contests, ({ one, many }) => ({
  creator: one(users, {
    fields: [contests.creatorId],
    references: [users.id],
  }),
  projects: many(projects),
  polls: many(communityPolls),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  contest: one(contests, {
    fields: [projects.contestId],
    references: [contests.id],
  }),
  clicks: many(projectClicks),
  pollVotes: many(pollVotes),
}));

export const communityPollsRelations = relations(communityPolls, ({ one, many }) => ({
  contest: one(contests, {
    fields: [communityPolls.contestId],
    references: [contests.id],
  }),
  votes: many(pollVotes),
}));
