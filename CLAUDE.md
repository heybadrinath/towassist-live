# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TowAssist Live is a voice-activated towing dispatch AI agent built with React 19 + TypeScript. It features separate portals for customers, drivers, and administrators, with an interactive landing page demo.

## Commands

```bash
npm run dev      # Start dev server on http://localhost:3000
npm run build    # Build for production to dist/
npm run preview  # Preview production build
```

## Architecture

**Multi-portal structure** with separate pages for each user type:

```
src/
├── App.tsx                    # Router setup
├── pages/
│   ├── LandingPage.tsx        # Interactive demo, feature showcase
│   ├── CustomerPortal.tsx     # Voice agent, ticket history, pricing
│   ├── DriverPortal.tsx       # Job queue, earnings, navigation
│   └── AdminPortal.tsx        # Metrics dashboard, ticket/driver management
├── context/
│   ├── AppContext.tsx         # Global state (tickets, drivers)
│   └── VoiceAgentContext.tsx  # Gemini Live connection, audio
├── services/
│   ├── geoapify.ts            # Address validation (free API)
│   ├── pricing.ts             # Cost calculation
│   ├── storage.ts             # LocalStorage persistence
│   └── audioHelpers.ts        # PCM encoding/decoding
├── types/                     # TypeScript interfaces
└── constants/                 # System prompts, mock data
```

**State Management**: React Context API with `useApp()` and `useVoiceAgent()` hooks.

**Routing**: Hash-based (`/#/`, `/#/customer`, `/#/driver`, `/#/admin`) via React Router.

## Routes

- `/` - Landing page with interactive demo
- `/customer` - Customer voice agent portal
- `/driver` - Driver dispatch console
- `/admin` - Admin dashboard

## Key Features by Portal

**Customer Portal**: Voice agent with GlowOrb visualization, live chat fallback, price estimator, ticket history, driver tracking.

**Driver Portal**: Job queue with accept/decline, active job management, Google Maps/Waze navigation integration, earnings dashboard.

**Admin Portal**: Metrics cards, active tickets table, driver fleet management, system status.

## Gemini Live API

Voice flow in `VoiceAgentContext.tsx`:
1. Creates AudioContext (16kHz input, 24kHz output)
2. Uses smaller 2048-byte buffers for lower latency
3. Tool functions: `validateAddress` and `submitTowTicket`
4. Optimized system prompt in `constants/systemPrompts.ts` for faster responses

## Address Validation

Uses **Geoapify** (free tier: 3000 req/day) instead of Google Maps. See `src/services/geoapify.ts`.

## Environment Variables

Required in `.env.local`:
```
GEMINI_API_KEY=your_key              # Required - Gemini API
VITE_GEOAPIFY_API_KEY=your_key       # Optional - address validation
```

Get free Geoapify key at: https://myprojects.geoapify.com/

## Styling

Tailwind CSS loaded from CDN in `index.html`. No local config file.
