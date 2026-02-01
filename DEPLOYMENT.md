# Deployment Guide

## Vercel (Recommended)

SoloConnect is optimized for Vercel deployment.

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repo

3. **Configure Environment Variables**
   In Vercel dashboard, add:
   ```
   DATABASE_URL=file:./prod.db
   NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
   NEXTAUTH_URL=https://your-domain.vercel.app
   ```

4. **Deploy**
   - Vercel will automatically build and deploy
   - Prisma migrations run via `postinstall` script

### Production Database

For production, consider upgrading from SQLite to:

**Option 1: Turso (SQLite at the edge)**
```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Create database
turso db create soloconnect

# Get connection URL
turso db show soloconnect --url
```

Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

**Option 2: PlanetScale (MySQL)**
```prisma
datasource db {
  provider     = "mysql"
  url          = env("DATABASE_URL")
  relationMode = "prisma"
}
```

## Self-Hosted (Docker)

### Dockerfile

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
CMD ["node", "server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=file:./data/prod.db
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - NEXTAUTH_URL=http://localhost:3000
    volumes:
      - ./data:/app/data
```

### Run

```bash
docker-compose up -d
```

## Post-Deployment Checklist

- [ ] Verify signup/login works
- [ ] Test reflection entry creation
- [ ] Test Partner-Lite link generation
- [ ] Test Partner-Lite response (incognito)
- [ ] Check mobile responsiveness
- [ ] Verify PWA install prompt appears

## Monitoring

### Error Tracking (Optional)

Add Sentry:
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

### Analytics (Optional)

For privacy-respecting analytics, consider:
- Plausible
- Fathom
- Umami (self-hosted)

## Scaling Considerations

For high traffic:

1. **Database**: Migrate to PostgreSQL or PlanetScale
2. **Sessions**: Switch to database sessions instead of JWT
3. **Caching**: Add Redis for session store
4. **CDN**: Vercel Edge or Cloudflare for static assets

## Security Checklist

- [ ] NEXTAUTH_SECRET is unique and secure
- [ ] HTTPS enabled (automatic on Vercel)
- [ ] Database not publicly accessible
- [ ] No secrets in client-side code
- [ ] Rate limiting on auth endpoints (consider adding)
