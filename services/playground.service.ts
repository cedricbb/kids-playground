import { sql } from 'drizzle-orm';
import type { Db } from '../db/client';

export type PlaygroundMarker = {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  avgRating: number;
  photoUrl?: string;
};

export type PlaygroundDetail = PlaygroundMarker & {
  address: string;
  amenities: string[];
  photos: string[];
  ratingsCount: number;
};

async function getDb(): Promise<Db> {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error('DB_UNAVAILABLE');
  const { default: db } = await import('../db/client');
  return db;
}

export async function getNearby(
  lat: number,
  lng: number,
  radiusKm: number
): Promise<PlaygroundMarker[]> {
  const db = await getDb();
  const radiusMeters = radiusKm * 1000;

  const rows = await db.execute(sql`
    SELECT
      p.id,
      p.latitude,
      p.longitude,
      p.name,
      COALESCE(p.avg_rating, 0.0) AS "avgRating",
      (SELECT ph.url FROM photos ph WHERE ph.playground_id = p.id LIMIT 1) AS "photoUrl"
    FROM playgrounds p
    WHERE earth_box(ll_to_earth(${lat}, ${lng}), ${radiusMeters}) @> ll_to_earth(p.latitude, p.longitude)
      AND earth_distance(ll_to_earth(${lat}, ${lng}), ll_to_earth(p.latitude, p.longitude)) <= ${radiusMeters}
    ORDER BY earth_distance(ll_to_earth(${lat}, ${lng}), ll_to_earth(p.latitude, p.longitude)) ASC
  `);

  return (rows.rows as Array<Record<string, unknown>>).map((row) => ({
    id: row['id'] as string,
    latitude: Number(row['latitude']),
    longitude: Number(row['longitude']),
    name: row['name'] as string,
    avgRating: Number(row['avgRating']),
    photoUrl: (row['photoUrl'] as string | null) ?? undefined,
  }));
}

export async function getById(id: string): Promise<PlaygroundDetail> {
  const db = await getDb();

  const rows = await db.execute(sql`
    SELECT
      p.id,
      p.latitude,
      p.longitude,
      p.name,
      p.address,
      p.amenities,
      COALESCE(p.avg_rating, 0.0) AS "avgRating",
      COUNT(r.id)::int AS "ratingsCount"
    FROM playgrounds p
    LEFT JOIN ratings r ON r.playground_id = p.id
    WHERE p.id = ${id}
    GROUP BY p.id
  `);

  if (rows.rows.length === 0) {
    throw new Error('NOT_FOUND');
  }

  const photoRows = await db.execute(sql`
    SELECT url FROM photos WHERE playground_id = ${id} ORDER BY created_at ASC
  `);

  const row = rows.rows[0] as Record<string, unknown>;
  const rawAmenities = row['amenities'];
  let amenities: string[] = [];
  if (Array.isArray(rawAmenities)) {
    amenities = rawAmenities as string[];
  } else if (rawAmenities && typeof rawAmenities === 'object') {
    amenities = Object.keys(rawAmenities as Record<string, unknown>).filter(
      (k) => (rawAmenities as Record<string, unknown>)[k] === true
    );
  }

  return {
    id: row['id'] as string,
    latitude: Number(row['latitude']),
    longitude: Number(row['longitude']),
    name: row['name'] as string,
    address: row['address'] as string,
    avgRating: Number(row['avgRating']),
    amenities,
    photos: (photoRows.rows as Array<Record<string, unknown>>).map((r) => r['url'] as string),
    ratingsCount: Number(row['ratingsCount']),
  };
}
