# AGENTS.md - SoloConnect

## Build & Run

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with NEXTAUTH_SECRET (openssl rand -base64 32)

# Initialize database
npx prisma db push

# Development server
npm run dev
# Visit http://localhost:3000
```

## Test

```bash
# Run all tests (watch mode)
npm test

# Single run
npm run test:run

# Type check
npx tsc --noEmit
```

## Database

```bash
# Push schema changes to SQLite
npx prisma db push

# Open Prisma Studio (DB browser)
npm run db:studio

# Turso init (production)
npx ts-node scripts/init-turso.ts
```

## Build

```bash
# Production build
npm run build

# Start production server
npm run start
```

## Project Structure

- `src/app/` — Next.js App Router pages and API routes
- `src/components/` — Reusable React components
- `src/lib/` — Database client, prompts data, conversation scripts
- `prisma/` — Schema definition
- `tests/` — Vitest test files
- `scripts/` — Turso initialization

## Key Patterns

- API routes use `getServerSession()` for auth checks
- Prisma client singleton with Turso fallback in `src/lib/db.ts`
- Static content (prompts, scripts) stored as TypeScript arrays
- Partner-Lite uses nanoid for URL-safe share codes
- Mood stored as integer 1-5, topics as JSON string
