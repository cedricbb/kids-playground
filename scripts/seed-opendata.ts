import fs from 'fs';
import path from 'path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

type DatabaseClient = NodePgDatabase;

type GeoJsonFeature = {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    nom?: string;
    adresse?: string;
    equipements?: string;
    [key: string]: unknown;
  };
};

type GeoJsonFeatureCollection = {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
};

export type SeedResult = {
  inserted: number;
  skipped: number;
  errors: string[];
};

const BATCH_SIZE = 100;

export async function seedOpenData(
  filePath: string,
  db: DatabaseClient
): Promise<SeedResult> {
  const result: SeedResult = { inserted: 0, skipped: 0, errors: [] };

  const raw = fs.readFileSync(filePath, 'utf-8');
  const geojson: GeoJsonFeatureCollection = JSON.parse(raw) as GeoJsonFeatureCollection;

  const valid: Array<{
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    amenities: string[];
  }> = [];

  for (const feature of geojson.features) {
    const coords = feature.geometry?.coordinates;
    if (!coords || coords.length < 2) {
      result.errors.push(`Feature sans coordonnées : ${JSON.stringify(feature.properties)}`);
      continue;
    }

    const lng = coords[0];
    const lat = coords[1];

    if (
      typeof lng !== 'number' ||
      typeof lat !== 'number' ||
      isNaN(lng) ||
      isNaN(lat) ||
      lng < -180 ||
      lng > 180 ||
      lat < -90 ||
      lat > 90
    ) {
      result.errors.push(`Coordonnées invalides : [${lng}, ${lat}]`);
      continue;
    }

    const name = (feature.properties?.nom ?? '').toString().slice(0, 255) || 'Aire sans nom';
    const address = (feature.properties?.adresse ?? 'Paris, France').toString();
    const equipementsRaw = feature.properties?.equipements ?? '';
    const amenities = equipementsRaw
      ? equipementsRaw
          .toString()
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    valid.push({ name, address, latitude: lat, longitude: lng, amenities });
  }

  for (let i = 0; i < valid.length; i += BATCH_SIZE) {
    const batch = valid.slice(i, i + BATCH_SIZE);
    for (const item of batch) {
      try {
        const res = await db.execute(sql`
          INSERT INTO playgrounds (name, address, latitude, longitude, amenities, avg_rating, status)
          VALUES (
            ${item.name},
            ${item.address},
            ${item.latitude},
            ${item.longitude},
            ${JSON.stringify(item.amenities)}::jsonb,
            0,
            'APPROVED'
          )
          ON CONFLICT DO NOTHING
          RETURNING id
        `);
        if (res.rows.length > 0) {
          result.inserted++;
        } else {
          result.skipped++;
        }
      } catch (err) {
        result.errors.push(
          `Erreur insertion "${item.name}" : ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }
  }

  return result;
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('ERROR: DATABASE_URL non défini');
    process.exit(1);
  }

  const filePath = path.resolve(
    process.argv[2] ?? path.join(__dirname, '..', 'data', 'paris-playgrounds.geojson')
  );

  const pool = new Pool({ connectionString: dbUrl });
  const db = drizzle(pool);

  try {
    const result = await seedOpenData(filePath, db);
    console.log(`Seed terminé : ${result.inserted} insérés, ${result.skipped} ignorés`);
    if (result.errors.length > 0) {
      console.warn('Erreurs non bloquantes :');
      result.errors.forEach((e) => console.warn(' -', e));
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('seed-opendata failed:', err);
  process.exit(1);
});
