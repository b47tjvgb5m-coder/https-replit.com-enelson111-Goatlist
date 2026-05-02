# Goatlist - Social Commerce Platform

## Overview

Goatlist is a social commerce platform that combines content creation, product curation, and community engagement with a token-based reward system (REKO). The platform enables creators to curate product collections (Kits), share recommendations, participate in rankings (GoatRanks), and earn rewards for engagement. It's built as a full-stack web application with a React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing - a lightweight alternative to React Router that provides declarative routing with a minimal API surface.

**State Management**: TanStack Query (React Query) for server state management, providing caching, background updates, and optimistic updates. No global client state management library is used, keeping state local to components where possible.

**UI Components**: Radix UI primitives wrapped with custom styling via shadcn/ui components. This provides accessible, unstyled components that are customized with Tailwind CSS.

**Styling**: Tailwind CSS v4 with custom design tokens defined in CSS variables. Uses a design system with consistent spacing, colors, and typography. Two custom fonts are loaded: Space Grotesk for headings (modern, techy feel) and Inter for body text (clean, readable).

**Animation**: Framer Motion for page transitions, component animations, and interactive feedback.

**Form Handling**: React Hook Form with Zod validation via @hookform/resolvers for type-safe form validation.

**Charts**: Recharts for data visualization (earnings charts on profile page).

### Backend Architecture

**Framework**: Express.js server with TypeScript, running on Node.js.

**API Design**: RESTful API with conventional HTTP methods and status codes. Routes are organized by resource type (kits, users, ranks, posts).

**Request Processing**: 
- JSON body parsing with raw body preservation for webhook verification
- URL-encoded form data support
- Request logging middleware that tracks response times and status codes

**Development Mode**: In development, Vite dev server is integrated as middleware, enabling HMR (Hot Module Replacement) through the Express server. Production serves static files from the build output.

**Build Process**: Custom build script using esbuild for server bundling and Vite for client bundling. Server dependencies are selectively bundled (allowlist approach) to reduce cold start times by minimizing file system calls.

### Data Storage

**Database**: PostgreSQL accessed via Neon serverless driver (@neondatabase/serverless), which provides HTTP-based database access suitable for serverless and edge deployments.

**ORM**: Drizzle ORM with the neon-http dialect for type-safe database queries and schema management.

**Schema Organization**: Database schema defined in shared/schema.ts using Drizzle's schema builder. Includes tables for:
- Users (authentication, profiles, REKO balances)
- Kits (product collections)
- Kit Products (individual items in collections)
- GoatRanks (ranking challenges)
- Rank Options (choices within rankings)
- User Votes (voting records)
- Posts (social feed content)
- REKO Transactions (token economy tracking)

**Validation**: Zod schemas generated from Drizzle schemas using drizzle-zod, ensuring type safety from database to API to frontend.

**Migrations**: Drizzle Kit manages schema migrations with a PostgreSQL dialect, storing migration files in the migrations directory.

**Storage Layer**: Abstraction layer (IStorage interface) in server/storage.ts provides a clean API for data operations, making the database implementation swappable and testable.

### Authentication & Sessions

**Authentication Pattern**: The codebase includes placeholder references to user authentication (currentUser in mockData), but the full authentication implementation is not yet complete. The architecture suggests passport.js integration based on package dependencies.

**Session Management**: Express-session with connect-pg-simple for PostgreSQL-backed session storage, ensuring sessions persist across server restarts.

### External Dependencies

**Asset Management**: Custom assets stored in attached_assets directory, including generated images and the Goatlist whitepaper document outlining the platform vision.

**Image Hosting**: Uses Unsplash for placeholder images in seed data. Production would likely use a dedicated image CDN or storage service.

**OpenGraph Integration**: Custom Vite plugin (vite-plugin-meta-images) automatically updates social media meta tags with the correct deployment URL for Replit hosting.

**Replit-Specific Tools**: 
- @replit/vite-plugin-runtime-error-modal for development error overlay
- @replit/vite-plugin-cartographer for code navigation
- @replit/vite-plugin-dev-banner for development mode indicators

**Payment Processing**: Stripe dependency included but not yet implemented in the codebase.

**Email**: Nodemailer package included for transactional emails (not yet implemented).

**AI Integration**: OpenAI via Replit AI Integrations (no user API key needed). Powers three systems:
1. **Virtual Influencer Chat** — 7 AI persona-driven influencers (food experts, product curators, community host) with conversation memory, welcome messages, and recommendation-aware responses (`server/ai.ts`, `server/seed-influencers.ts`)
2. **GoatRank AI Enrichment** — `POST /api/ranks/enrich` generates per-option insights for any battle using gpt-5
3. **Location Intelligence** — `POST /api/ranks/location-insights` synthesizes location-specific community data into AI-generated summaries

**Rate Limiting**: Express-rate-limit for API protection against abuse.

**File Uploads**: Multer middleware for handling multipart form data and file uploads.

**WebSockets**: WS package for real-time features (likely for live streaming functionality mentioned in the whitepaper).

**Data Export**: XLSX package for spreadsheet generation and data exports.

## Recent Additions

### FEED ME — Hybrid Multi-Source Live Data
- **Renamed** all "I'm Hungry" references → "FEED ME" across `Hungry.tsx`, `Home.tsx`, `WelcomeModal.tsx`, `KeyboardShortcutsModal.tsx`
- **`server/seed-feedme.ts`** — 200+ curated restaurants across 12 cities: Boston, NYC, SF, LA, Chicago, Austin, Miami, Nashville, New Orleans, Seattle, Portland, Denver. 12 cuisine types. Endpoint: `POST /api/seed/feedme` (idempotent).
- **Hybrid architecture** (`server/routes.ts`): Community PowerRank picks + live OpenStreetMap data always merged in parallel. Returns `source: 'community' | 'external' | 'hybrid'` with `communityCount` and `liveCount`.
- **Live OSM multi-source fetch**: Queries `restaurant|cafe|fast_food|food_court` amenity types. Two parallel queries (cuisine-tagged + broad all-venues). Default 10-mile radius. Requires `Accept: */*` and `User-Agent` headers. Up to 80 live results merged below community picks.
- **Proximity filter**: `½mi / 1mi / 3mi / 5mi / 10mi` buttons. Haversine formula calculates `distanceMiles` for every venue (community + live).
- **Reverse geocode**: Nominatim resolves locality name for any worldwide coordinates.
- **Expanded cuisine config**: 12 cuisines with broader OSM tags and richer keyword lists for better matching.
- **Frontend section headers**: Community picks shown first with "Ranked" badge; live OSM results follow with "Also nearby from OpenStreetMap" divider and "Live" badge. Header shows `N Ranked` + `N Live` counts.



### Social Share Button (`client/src/components/ShareButton.tsx`)
- Reusable animated popover with X (Twitter), Facebook, WhatsApp, LinkedIn, Copy Link, and native share (mobile)
- Wired into `FeedCard` (action bar), `KitCard` (footer), and `GoatBattle` (footer next to REKO callout)
- Closes on outside click; copy link shows a checkmark + toast confirmation

### User Feedback Form (`client/src/components/FeedbackModal.tsx`)
- Animated modal with 3 types: Bug Report, Feature Request, General Feedback
- Fields: type selector, subject, description (1000 char), 1–5 star rating, optional email, page auto-detected
- Backend: `feedback` table in PostgreSQL, `POST /api/feedback` (create) + `GET /api/feedback` (list)
- Accessible via the `MessageSquarePlus` icon in the Navbar (desktop); submissions persist to DB with `status: open`

## Completed Features

### GoatRanks Location Layer
- **`client/src/data/battles.ts`** — 54 global + 22 location-tagged battles for Boston, Cape Cod, NYC, Austin, SF, Nashville, New Orleans, Miami, Chicago, LA. Exports `battles`, `BATTLE_CATEGORIES`, `totalVotes`, `KNOWN_LOCATIONS`, `getBattlesForLocation`.
- **`client/src/lib/useUserLocation.ts`** — Browser geolocation hook with Nominatim reverse geocoding, known-location snapping (within 3° lat/lng), 24h localStorage TTL cache.
- **GoatRanks tab in Home.tsx** — Location strip (amber banner showing local battle count + link), "Detect location" prompt button, "Near Me" toggle in LPR modal with manual location picker showing all KNOWN_LOCATIONS.
- **LPR Modal** — Global / Near Me toggle, live location status row with city pill, "change" link opening location picker, "view all →" link to SEO location page.
- **`client/src/pages/RanksLocation.tsx`** — SEO pages at `/ranks/:locationSlug` with dark hero, stats, AI Intelligence button (calls `/api/ranks/location-insights`), category filter, and battle cards.
- **Location badges** in LPR leaderboard rows showing `MapPin + city name` on location-specific battles.

### Virtual Influencer AI Chat System
- **7 AI personas** seeded: Mia Coastal, Marco Fuego, Yuki Umami, Sofia Harvest (food experts), Rex Drop, Zara Luxe (product curators), Goat Host (community host).
- **Full conversation system**: `POST /api/conversations` (starts chat + welcome message), `POST /api/conversations/:id/messages` (sends message + AI response with recommendation logic).
- **Chat UI** at `/chat` — influencer selection cards with type badges (ChefHat/Package/Users icons), recent conversations list, full message thread view with typing indicator.
- **Recommendation assistant**: Food experts automatically detect recommendation queries and pull community venue data to generate location-aware suggestions.
- **Schema**: `virtualInfluencers`, `conversations`, `messages`, `influencerContent` tables in PostgreSQL.
- **AI service** (`server/ai.ts`): `generateInfluencerResponse`, `generateWelcomeMessage`, `generateRecommendationResponse`, `enrichGoatRankOptions`, `generateLocationInsights` — all using gpt-5 via Replit AI Integrations.
- **Seed endpoint**: `POST /api/seed/influencers` (idempotent, skips existing handles).

### "I'm Hungry" - Location-Based Food Recommendations
A crowdsourced food discovery feature where users can find the best places to eat based on:
- **Geographic location** - Virtual creators/influencers recommend local spots (e.g., "Best seafood in Boston")
- **Cuisine category** - Filter by food type (seafood, Italian, BBQ, etc.)
- **Price range** - Budget-friendly to fine dining options
- **Live PowerRanking (LPR)** - Dynamic leaderboard based on community votes using ranked-choice voting
- **User flow**: Submit location + cuisine category → Get crowdsourced ranking from Goatlist community
- **UI element**: "I'm Hungry" icon on homescreen for quick access
- **Purpose**: Wherever you are, get trusted local food recommendations from the community

### 50 Diverse Virtual Influencers + 250 Posts (`server/seed-influencers-v2.ts`)
- **50 new influencer personas** across 13 niches: fitness (7), finance (5), travel (5), tech (5), home (4), parenting (3), entertainment (4), sustainability (3), gaming (3), business (5), pets (2), wellness (5), food (1).
- **250 rich posts** seeded with `category` and `tags[]` metadata — each post has 4–6 descriptive tags for interest matching.
- Seed endpoint: `POST /api/seed/influencers-v2` (idempotent).
- Schema additions: `category text` and `tags text[]` columns added to `posts` table via `db:push`.

### Personalized Feed Algorithm (`server/storage.ts → getPersonalizedFeed`)
- **Endpoint**: `GET /api/feed/personalized?userId=&limit=`
- **Scoring factors** (five signals):
  1. **Recency** (35%) — 7-day half-life exponential decay
  2. **Interest match** (32%) — post tags + category vs user's kit/vote history; spreads via post-ID hash for new users
  3. **Engagement** (18%) — log-scale normalized, diminishing returns above ~100 interactions
  4. **Utility bonus** (+10%) — tips, guides, how-tos, checklists
  5. **Base floor** (+5%) — ensures all posts have a minimum chance
- **Diversity caps**: max 2 posts per creator, max 6 posts per category in any feed page
- **Anti-addiction design**: no infinite scroll bait — recency decay and diversity caps promote balanced exploration
- **Frontend**: Home.tsx uses `usePersonalizedFeed` hook; FeedCard displays color-coded category badges next to author name (13 categories, each with distinct light/dark mode colors)