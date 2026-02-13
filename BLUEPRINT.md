# SoloConnect Blueprint

## MVP (Ultra Magnus — Complete)

### Architecture
PWA built with Next.js 14, Prisma + SQLite/Turso, NextAuth JWT, Tailwind CSS.
Monolithic full-stack app, local-first data, no microservices.

### MVP Features (Done)
- [x] Auth flow (signup, login, JWT sessions)
- [x] Database schema (User, Entry, SharedPrompt, ConversationPrep)
- [x] Solo reflection with 31 prompts across 5 categories
- [x] Mood tracking (1-5 scale)
- [x] Conversation prep with 5 script templates
- [x] Partner-Lite share flow (nanoid links, 7-day expiry, no-auth response)
- [x] Mobile-responsive UI with Tailwind
- [x] PWA manifest
- [x] 27 passing tests (validation logic)

### MVP Gaps (Known)
- [ ] Settings export/delete are UI stubs
- [ ] Weekly insights is UI-only (no pattern detection)
- [ ] ConversationPrep notes don't persist to DB
- [ ] No service worker (PWA requires connectivity)
- [ ] No rate limiting on auth endpoints

---

## Voice Coach Feature

### Overview
Conversational AI voice coach — users TALK to the app like a knowledgeable friend who guides relationship reflection. Replaces reading/typing with natural voice conversation.

### Tech Stack Additions
| Component | Technology | Cost |
|-----------|-----------|------|
| STT | OpenAI Whisper API | $0.006/min |
| LLM | Anthropic Claude API | ~$0.003/turn |
| TTS | OpenAI TTS API ("nova" voice) | $0.015/1K chars |

### Data Flow
```
User speaks → MediaRecorder → audio blob
  → POST /api/coach/sessions/[id]/turn
    → Whisper (STT) → transcription
    → Claude (conversation) → response text
    → OpenAI TTS → audio buffer
  ← Stream JSON lines to client
User hears coach response
```

---

## Phase I: Audio Recording + Transcription ✅

**Goal:** Record audio on `/coach` page, see it transcribed via Whisper.

### Tasks
- [x] Install `openai` npm package
- [x] Add `OPENAI_API_KEY` to `.env.example` and `.env`
- [x] Create `src/lib/audio-recorder.ts`
  - [x] Cross-browser MediaRecorder wrapper
  - [x] MIME detection: `audio/webm;codecs=opus` (Chrome) vs `audio/mp4` (Safari)
  - [x] `getUserMedia` with echoCancellation + noiseSuppression
  - [x] `start()` and `stop()` → returns Blob
  - [x] Track recording duration
- [x] Create `src/components/coach/RecordButton.tsx`
  - [x] Three states: idle (mic icon), recording (pulsing), processing (spinner)
  - [x] Push-to-talk: hold to record, release to send
  - [x] Handle `getUserMedia` permission denial gracefully
- [x] Create `src/components/coach/AudioWaveform.tsx`
  - [x] Visual feedback during recording (analyser node from Web Audio API)
  - [x] Animated bars that respond to mic input
- [x] Create `src/app/api/coach/transcribe/route.ts`
  - [x] Auth check via `getServerSession()`
  - [x] Accept audio FormData upload
  - [x] Validate file size (max 25MB — Whisper limit)
  - [x] Validate duration (max 120s)
  - [x] Call Whisper API with audio file
  - [x] Return `{ text: "transcription" }`
- [x] Create `src/app/coach/page.tsx`
  - [x] Client component with auth redirect
  - [x] RecordButton + AudioWaveform
  - [x] Display transcribed text after recording
  - [x] Basic layout matching app style
- [x] Create `tests/audio-recorder.test.ts` (15 tests)
- [x] Create `tests/transcribe.test.ts` (13 tests)

### Verification
- [x] `npm run test:run` passes (55 tests)
- [x] `npx tsc --noEmit` clean

---

## Phase II: Claude Conversation Engine ✅

**Goal:** Multi-turn conversation with Claude. Testable with text input (no voice required).

### Tasks — Schema
- [x] Add `VoiceSession` model to `prisma/schema.prisma`
- [x] Add `VoiceMessage` model to `prisma/schema.prisma`
- [x] Add `voiceSessions` relation to User model
- [x] Run `npx prisma db push` to sync schema

### Tasks — System Prompt
- [x] Create `src/lib/coach-prompt.ts` (anti-cringe tone, safety rails, journal context)

### Tasks — API Routes
- [x] Install `@anthropic-ai/sdk` npm package
- [x] Add `ANTHROPIC_API_KEY` to `.env.example` and `.env`
- [x] Create `src/app/api/coach/sessions/route.ts` (POST create, GET list)
- [x] Create `src/app/api/coach/sessions/[sessionId]/route.ts` (GET detail)
- [x] Create `src/app/api/coach/sessions/[sessionId]/turn/route.ts` (POST text turn)
- [x] Create `src/app/api/coach/sessions/[sessionId]/end/route.ts` (POST end + title gen)

### Tasks — UI Components
- [x] Create `src/components/coach/MessageBubble.tsx`
- [x] Create `src/components/coach/CoachStatus.tsx`
- [x] Update `src/app/coach/page.tsx` (text input, message history, session management)

### Tasks — Tests
- [x] Create `tests/coach-prompt.test.ts` (13 tests)
- [x] Create `tests/coach-sessions.test.ts` (13 tests)
- [x] Create `tests/coach-turn.test.ts` (13 tests)

### Verification
- [x] `npm run test:run` passes (94 tests)
- [x] `npx tsc --noEmit` clean

---

## Phase III: Full Voice Loop + Navigation ✅

**Goal:** Complete speak → hear loop. Coach appears in navigation.

### Tasks — Voice Turn Upgrade
- [x] Upgrade `turn/route.ts` (audio FormData + text JSON, Whisper→Claude→TTS chain, streaming JSON lines)
- [x] Create `src/app/api/coach/audio/[messageId]/route.ts` (TTS, LRU cache, auth)

### Tasks — Client Voice Integration
- [x] Create `src/lib/voice-client.ts` (API wrapper, streaming JSON parser)
- [x] Create `src/components/coach/VoiceCoach.tsx` (state machine, audio playback, text fallback)
- [x] Update `src/app/coach/page.tsx` (VoiceCoach integration, session resume)

### Tasks — Navigation Extraction
- [x] Create `src/components/BottomNav.tsx` (5 tabs, active highlighting)
- [x] Update dashboard, prepare, settings, share, coach pages with `<BottomNav />`

### Tasks — Tests
- [x] Create `tests/voice-client.test.ts` (8 tests)

### Verification
- [x] `npm run test:run` passes (102 tests)
- [x] `npx tsc --noEmit` clean

---

## Phase IV: Polish, Cost Controls, Session History ✅

**Goal:** Production-ready with guardrails and session browsing.

### Tasks — Cost Controls
- [x] Create `src/lib/coach-cost.ts` (limits, cost estimation, turn/daily checks, stale cleanup)
- [x] Update `sessions/route.ts` (daily limit enforcement, stale session cleanup)
- [x] Update `turn/route.ts` (turn limit, warning at 15, auto-end at 20)

### Tasks — Session History
- [x] Create `src/components/coach/SessionList.tsx`
- [x] Create `src/components/coach/SessionDetail.tsx`
- [x] Create `src/components/coach/SessionEnd.tsx`
- [x] Create `src/app/coach/history/page.tsx`
- [x] Create `src/app/coach/history/[sessionId]/page.tsx`

### Tasks — Dashboard Integration
- [x] Create `src/app/api/coach/usage/route.ts`

### Tasks — Tests
- [x] Create `tests/coach-cost.test.ts` (21 tests)

### Verification
- [x] `npm run test:run` — 123 tests pass (10 test files)
- [x] `npx tsc --noEmit` clean

---

## Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| STT approach | Record-then-upload (not real-time streaming) | iOS PWA breaks Web Speech API SpeechRecognition; MediaRecorder works everywhere |
| STT provider | OpenAI Whisper | $0.006/min, REST API, handles webm + mp4, best accuracy/cost |
| LLM provider | Anthropic Claude | User preference, conversation API, streaming support |
| TTS provider | OpenAI TTS | $0.015/1K chars, "nova" voice matches warm tone, single vendor with Whisper |
| Architecture | All in Next.js API routes | No need for separate FastAPI — just proxying to external APIs |
| Audio storage | Transcriptions only (no audio files) | Reduces cost/complexity, value is in content not recordings |
| Conversation state | Server-side (DB) with client hydration | Survives page refresh, resumable sessions |
| Navigation | Extract shared BottomNav component | Current 5-page duplication is maintenance burden, adding 6th page forces extraction |
| Coach model | claude-sonnet-4-5-20250929 | Cost efficiency for conversational turns, good quality for coaching |
| Voice not VAPI | Direct APIs | VAPI costs $0.30/min vs our ~$0.008/turn, too abstracted, privacy concerns |
