# SoloConnect MVP Blueprint

## Architecture Overview

SoloConnect MVP is a **Progressive Web App (PWA)** built with Next.js, enabling mobile-first experience without app store friction. This approach aligns with the Partner-Lite vision (just share a URL) and allows rapid iteration.

The architecture is a simple **monolithic full-stack app** with local-first data storage and optional cloud sync. No microservices, no complex infrastructure.

## Core Components

### 1. Authentication Layer
Simple email/password auth using NextAuth.js. No OAuth complexity for MVP - users want privacy, not social login.

### 2. Reflection Engine
Daily journaling with guided prompts. Stores entries locally (IndexedDB) with optional cloud backup. Tracks mood, topics, and patterns over time.

### 3. Prompt Library
Curated daily connection prompts and conversation starters. Static JSON content initially, admin-editable later. Categories: connection, conflict, intimacy, appreciation.

### 4. Conversation Prep Tool
Script templates for difficult conversations (money, intimacy, in-laws, etc.). Fill-in-the-blank format with do's/don'ts guidance. Generates shareable summary.

### 5. Partner-Lite Gateway
Standalone web page for partner engagement. No login required. Receives shared prompts via unique URL. One-tap responses stored and synced to initiator.

### 6. Pattern Insights (Basic)
Weekly summary of reflection entries. Topic frequency analysis. Simple pattern detection (e.g., "3 entries mentioned work stress this week").

## Tech Stack Rationale

| Technology | Why |
|------------|-----|
| **Next.js 14** | Full-stack React, PWA support, API routes, fast iteration |
| **SQLite + Prisma** | Simple persistence, local-first capable, no DB server needed |
| **Tailwind CSS** | Rapid UI development, mobile-first utilities |
| **NextAuth.js** | Simple auth, JWT sessions, privacy-friendly |
| **Vercel** | Zero-config deployment, edge functions for Partner-Lite |

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Next.js project setup with PWA config
- [ ] Auth flow (signup, login, session)
- [ ] Database schema (users, entries, prompts)
- [ ] Daily reflection UI with prompt display
- [ ] Basic journal entry CRUD

### Phase 2: Core Features (Week 2)
- [ ] Conversation prep tool with 5 script templates
- [ ] Partner-Lite share flow (generate link, response page)
- [ ] Prompt library with 30 daily prompts
- [ ] Weekly insights summary
- [ ] Mobile-responsive polish and PWA manifest

## Data Model (Simplified)

```
User: id, email, passwordHash, createdAt
Entry: id, userId, prompt, content, mood, topics[], createdAt
SharedPrompt: id, uniqueCode, prompt, partnerResponse, createdAt
ConversationPrep: id, userId, template, customizations, createdAt
```

## Key Decisions

1. **PWA over native**: Faster to build, no app store review, Partner-Lite is naturally web
2. **Local-first**: Privacy by default, works offline, sync is optional
3. **Static content first**: Prompts and scripts are JSON, not CMS - faster MVP
4. **No AI in MVP**: Pattern detection is simple frequency analysis, not LLM calls