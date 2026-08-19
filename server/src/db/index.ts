import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';
import * as schema from './schema.js';
import * as dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const connectionString = process.env.DATABASE_URL?.trim();

let dbInstance: any;
let clientInstance: any;

if (connectionString && (connectionString.startsWith('postgres://') || connectionString.startsWith('postgresql://'))) {
  console.log('🔌 Connecting to PostgreSQL database...');
  clientInstance = postgres(connectionString, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  dbInstance = drizzlePg(clientInstance, { schema });
} else {
  console.log('⚡ Using embedded PGlite local database (server/.data/pglite)');
  const dbDir = path.resolve(process.cwd(), '.data/pglite');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  clientInstance = new PGlite(dbDir);
  dbInstance = drizzlePglite(clientInstance, { schema });
}

export const client = clientInstance;
export const db = dbInstance;
