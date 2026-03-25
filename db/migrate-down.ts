import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

async function migrateDown(steps: number): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || databaseUrl.trim() === '') {
    console.error('ERROR: DATABASE_URL non défini');
    process.exit(1);
  }
  if (steps <= 0) {
    console.error('ERROR: --steps doit être un entier ≥ 1');
    process.exit(1);
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool);

  console.log(`Rolling back ${steps} migration(s)...`);

  // drizzle-kit does not expose a programmatic rollback API; we delegate to drizzle-kit CLI.
  // This script is a wrapper that validates arguments and delegates to drizzle-kit.
  const { execSync } = await import('child_process');
  execSync(`npx drizzle-kit migrate --steps ${steps}`, { stdio: 'inherit' });

  await pool.end();
}

const stepsArg = process.argv.indexOf('--steps');
const stepsValue = stepsArg !== -1 ? parseInt(process.argv[stepsArg + 1], 10) : NaN;

if (isNaN(stepsValue) || stepsValue <= 0) {
  console.error('Usage: tsx db/migrate-down.ts --steps <N>  (N ≥ 1)');
  process.exit(1);
}

migrateDown(stepsValue).catch((err) => {
  console.error('migrate-down failed:', err);
  process.exit(1);
});
