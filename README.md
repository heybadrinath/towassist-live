# TowAssist Live

A voice-activated towing dispatch AI agent built with React 19 + TypeScript. Features real-time voice interactions powered by Google's Gemini Live API, with separate portals for customers, drivers, and administrators.

**Live Demo:** [https://towassist-live.netlify.app](https://towassist-live.netlify.app)

---

## Features

### Voice-First Experience
- Real-time voice conversations with AI dispatcher
- Natural language processing for tow requests
- GlowOrb visualization for voice activity feedback
- Automatic address validation during conversation

### Customer Portal (`/customer`)
- **Voice Agent**: Speak naturally to request a tow truck
- **Live Chat Fallback**: Text-based alternative when voice isn't available
- **Price Estimator**: Get instant quotes based on distance and vehicle type
- **Ticket History**: View past and current tow requests
- **Driver Tracking**: Real-time location updates for assigned drivers

### Driver Portal (`/driver`)
- **Job Queue**: View and manage incoming tow requests
- **Accept/Decline Jobs**: Quick actions on new assignments
- **Active Job Management**: Track current job progress
- **Navigation Integration**: One-click Google Maps/Waze directions
- **Earnings Dashboard**: View completed jobs and earnings

### Admin Portal (`/admin`)
- **Metrics Dashboard**: Real-time statistics and KPIs
- **Active Tickets Table**: Monitor all ongoing tow requests
- **Driver Fleet Management**: View driver status and assignments
- **System Status**: Health monitoring and alerts

### Landing Page
- Interactive demo showcasing voice capabilities
- Feature highlights with orbital card animation
- Trust badges and testimonials
- Coverage regions map

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Tailwind CSS | Styling (CDN) |
| React Router | Hash-based Routing |
| Gemini Live API | Voice AI |
| Geoapify | Address Validation |
| LocalStorage | Data Persistence |

---

## Local Setup Guide

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **Gemini API Key** (required for voice features)

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/towassist-live.git
cd towassist-live
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Required - Get your key at https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Optional - For address validation (free tier: 3000 req/day)
# Get your key at https://myprojects.geoapify.com/
VITE_GEOAPIFY_API_KEY=your_geoapify_api_key_here
```

### Step 4: Run the Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

### Step 5: Build for Production (Optional)

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

## Project Structure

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

---

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page with interactive demo |
| `/customer` | Customer voice agent portal |
| `/driver` | Driver dispatch console |
| `/admin` | Admin dashboard |

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on http://localhost:3000 |
| `npm run build` | Build for production to `dist/` |
| `npm run preview` | Preview production build locally |

---

## API Keys

### Gemini API (Required)
1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Create a new API key
3. Add to `.env.local` as `GEMINI_API_KEY`

### Geoapify (Optional)
1. Visit [Geoapify](https://myprojects.geoapify.com/)
2. Create a free account
3. Generate an API key (3000 requests/day free)
4. Add to `.env.local` as `VITE_GEOAPIFY_API_KEY`

---

## License

MIT
