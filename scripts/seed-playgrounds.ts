import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { playgrounds } from '../db/schema';

async function seedPlaygrounds(count: number): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || databaseUrl.trim() === '') {
    console.error('ERROR: DATABASE_URL non défini');
    process.exit(1);
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool);

  const seeds = Array.from({ length: count }, (_, i) => ({
    name: `Aire de jeux ${i + 1}`,
    address: `${i + 1} rue de la Paix, Paris`,
    latitude: 48.8566 + (Math.random() - 0.5) * 0.1,
    longitude: 2.3522 + (Math.random() - 0.5) * 0.1,
    amenities: JSON.stringify({ swing: true, slide: i % 2 === 0 }),
    avg_rating: 0,
    status: 'APPROVED',
  }));

  await db.insert(playgrounds).values(seeds);
  console.log(`Inserted ${count} playground(s).`);

  await pool.end();
}

const countArg = parseInt(process.argv[2] ?? '10', 10);
const count = isNaN(countArg) || countArg <= 0 ? 10 : countArg;

seedPlaygrounds(count).catch((err) => {
  console.error('seed-playgrounds failed:', err);
  process.exit(1);
});
