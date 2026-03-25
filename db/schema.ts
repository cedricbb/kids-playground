import {
  pgTable,
  uuid,
  text,
  integer,
  smallint,
  real,
  doublePrecision,
  jsonb,
  timestamp,
  check,
  unique,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  display_name: text('display_name').notNull(),
  avatar_url: text('avatar_url'),
  xp: integer('xp').notNull().default(0),
  status: text('status').notNull().default('active'),
  role: text('role').notNull().default('user'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const playgrounds = pgTable(
  'playgrounds',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    amenities: jsonb('amenities').notNull().default({}),
    avg_rating: real('avg_rating').notNull().default(0),
    status: text('status').notNull().default('PENDING'),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('playgrounds_location_gist')
      .using('gist', sql`ll_to_earth(${table.latitude}, ${table.longitude})`),
  ]
);

export const ratings = pgTable(
  'ratings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    playground_id: uuid('playground_id')
      .notNull()
      .references(() => playgrounds.id, { onDelete: 'cascade' }),
    cleanliness: smallint('cleanliness').notNull(),
    safety: smallint('safety').notNull(),
    equipment: smallint('equipment').notNull(),
    comment: text('comment'),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('ratings_user_playground_unique').on(table.user_id, table.playground_id),
    check('cleanliness_range', sql`${table.cleanliness} BETWEEN 1 AND 5`),
    check('safety_range', sql`${table.safety} BETWEEN 1 AND 5`),
    check('equipment_range', sql`${table.equipment} BETWEEN 1 AND 5`),
  ]
);

export const photos = pgTable('photos', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  playground_id: uuid('playground_id')
    .notNull()
    .references(() => playgrounds.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  caption: text('caption'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const badges = pgTable('badges', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  label: text('label').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  condition: jsonb('condition').notNull().default({}),
});
