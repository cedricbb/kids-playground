# README Dev — KidsPlayground

Guide d'onboarding pour les développeurs du projet KidsPlayground.

---

## Interfaces locales

| Service | URL / Port | Description |
|---------|-----------|-------------|
| Supabase REST API | http://127.0.0.1:54321 | Endpoint REST + Auth client Supabase |
| Postgres (Drizzle) | postgresql://localhost:54322/postgres | Connexion directe Drizzle ORM |
| Supabase Studio | http://127.0.0.1:54323 | Interface admin web |
| Inbucket (emails) | http://127.0.0.1:54324 | Intercepteur emails dev (Mailpit) |

---

## Démarrage rapide

### 1. Prérequis

- Node.js ≥ 18
- pnpm ≥ 9 (ou npm ≥ 10)
- Supabase CLI : `npm install -g supabase`
- Expo CLI : `npm install -g expo-cli`

### 2. Variables d'environnement

```bash
cp .env.example .env
```

Démarrer Supabase pour obtenir les clés locales :

```bash
npx supabase start
```

Copier les valeurs `anon key` et `service_role key` dans `.env`.

### 3. Démarrer Supabase CLI

```bash
npx supabase start
```

### 4. Appliquer les migrations

```bash
pnpm db:migrate
# ou
npm run db:migrate
```

### 5. Lancer l'app Expo

```bash
pnpm start
# ou
npm run start
```

---

## Commandes DB disponibles

| Commande | Effet |
|----------|-------|
| `pnpm db:generate` | Génère les fichiers SQL dans `db/migrations/` depuis `db/schema.ts` |
| `pnpm db:migrate` | Applique les migrations pending sur la DB locale |
| `pnpm db:migrate:down --steps 1` | Annule les N dernières migrations |
| `pnpm db:seed:playgrounds` | Insère des aires de jeux de test (dev uniquement) |

> **Attention** : `db:seed:playgrounds` est réservé au développement local. Ne pas exécuter en production.

---

## Troubleshooting

### Conflit de ports (54321–54324)

Si `supabase start` échoue avec une erreur de port occupé :

**macOS / Linux :**
```bash
lsof -i :54321
lsof -i :54322
lsof -i :54323
lsof -i :54324
```

**Windows :**
```powershell
netstat -ano | findstr :54321
netstat -ano | findstr :54322
netstat -ano | findstr :54323
netstat -ano | findstr :54324
```

**Reset :**
```bash
npx supabase stop --no-backup && npx supabase start
```

### Cache Metro corrompu

Si le bundler Metro se comporte de manière inattendue après un changement de `app.config.js` :

```bash
npx expo start --clear
```

### `app.config.js` vs `app.json`

Ce projet utilise `app.config.js` (CommonJS `module.exports`) et non `app.json`. Ce fichier permet la lecture de `process.env` dans les plugins Expo (notamment `react-native-maps`). Ne pas remplacer par `app.json`.

---

## Structure des fichiers backend

```
db/
  schema.ts          — Définitions des 5 tables Drizzle (source de vérité)
  migrate-down.ts    — Script de rollback (--steps N)
  migrations/        — Fichiers SQL générés par drizzle-kit
lib/
  supabase.ts        — Client Supabase typé (lazy init + guard explicite)
scripts/
  seed-playgrounds.ts — Seed dev (aires de jeux de test)
supabase/
  config.toml        — Configuration Supabase CLI (ports, auth, redirects)
drizzle.config.ts    — Configuration Drizzle (pointe sur DATABASE_URL)
.env.example         — Variables d'environnement documentées
```
