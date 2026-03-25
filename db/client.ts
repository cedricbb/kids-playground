import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const pool = new Pool({ connectionString: process.env.EXPO_PUBLIC_DATABASE_URL || process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

export default db;
export type Db = typeof db;
