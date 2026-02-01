# SoloConnect

**Relationship growth that works—even when your partner is skeptical.**

SoloConnect is a Progressive Web App (PWA) that helps individuals improve their relationships, even when only one partner is engaged. Built with "solo-value architecture" - it provides meaningful value without requiring partner participation.

## The Problem

The #1 complaint across all relationship apps: "My partner won't use it."

Current apps require both partners to download, create accounts, and engage equally. When one partner is skeptical or resistant, the motivated partner is left frustrated and the app goes unused.

## The Solution

SoloConnect works even when you're the only one trying:

- **Solo Reflection**: Personal journaling with guided prompts—no partner required
- **Conversation Prep**: Scripts for difficult talks (money, intimacy, family)
- **Partner-Lite**: Share a link—partner responds in one tap, no app download needed
- **Anti-Cringe Tone**: Research-backed, friend-delivered—not clinical or cheesy

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your NEXTAUTH_SECRET (generate with: openssl rand -base64 32)

# Initialize database
npx prisma db push

# Run development server
npm run dev
```

Visit `http://localhost:3000`

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite + Prisma
- **Auth**: NextAuth.js (credentials provider)
- **Styling**: Tailwind CSS
- **Testing**: Vitest
- **Deployment**: Vercel-ready

## Project Structure

```
src/
├── app/
│   ├── api/              # API routes (auth, entries, share)
│   ├── auth/             # Login & signup pages
│   ├── dashboard/        # Main dashboard
│   ├── reflect/          # Reflection journaling
│   ├── prepare/          # Conversation prep scripts
│   ├── share/            # Partner-Lite sharing
│   └── settings/         # User settings
├── components/           # Reusable UI components
└── lib/                  # Utilities, prompts, scripts
```

## Key Features

### Solo Reflection
Daily guided prompts across 5 categories:
- Connection
- Appreciation
- Dreams
- Memories
- Growth

### Conversation Prep
Script templates for:
- Talking about spending habits
- Discussing physical intimacy
- Setting boundaries with in-laws
- Redistributing household tasks
- Talking about having kids

### Partner-Lite
Zero-friction partner engagement:
1. Pick a prompt
2. Get a shareable link
3. Partner responds via web (no app/account needed)
4. See their response in your dashboard

## Development

```bash
# Run tests
npm test

# Type checking
npx tsc --noEmit

# Database studio
npm run db:studio

# Build for production
npm run build
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | SQLite connection string |
| `NEXTAUTH_SECRET` | Secret for JWT signing |
| `NEXTAUTH_URL` | Full URL of your app |

## Privacy

- All data stored locally (SQLite)
- No third-party analytics
- No data selling
- Clear data export and deletion options

## Target User

**"The Lonely Initiator"**: Someone who wants to improve their relationship while their partner is disengaged, skeptical, or resistant. Often (but not exclusively) women, 25-45, who have tried other solutions that require partner buy-in.

## License

MIT

---

*Not therapy. Not homework. Just a better way to connect.*
