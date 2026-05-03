# Goatlist - Social Commerce Platform

## Overview
Goatlist is a social commerce platform designed to merge content creation, product curation, and community engagement. It features a token-based reward system (REKO) to incentivize creators who build product collections (Kits), share recommendations, and participate in rankings (GoatRanks). The platform aims to provide a full-stack web application experience, fostering a vibrant community around curated product recommendations.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, using Vite.
- **Routing**: Wouter for client-side routing.
- **State Management**: TanStack Query (React Query) for server state management.
- **UI Components**: Radix UI primitives with custom styling via shadcn/ui and Tailwind CSS.
- **Styling**: Tailwind CSS v4 with custom design tokens and a consistent design system. Uses Space Grotesk and Inter fonts.
- **Animation**: Framer Motion for UI animations.
- **Form Handling**: React Hook Form with Zod validation.
- **Charts**: Recharts for data visualization.
- **Key Features**:
    - **GoatKits**: Full product curation and purchase system with dedicated browse and detail pages. Includes Stripe checkout integration and REKO rewards for purchases.
    - **MyGoatlist (home feed)**: The primary personalized feed tab on the home page (formerly labeled "GoatNow"). Shows trending posts, kit recommendations, and GoatRanks battles.
    - **MyGoatlist Creator Studio**: A dashboard for creators to manage kits, wishlists, and view analytics (REKO earned, affiliate revenue, views, purchases). Accessible at `/lists`.
    - **FEED ME**: A hybrid multi-source live data feature for location-based food recommendations, combining community PowerRank picks with live OpenStreetMap data.
    - **Social Share Button**: Reusable component for sharing content across various platforms.
    - **User Feedback Form**: Modal for submitting bug reports, feature requests, or general feedback.
    - **GoatNow**: A dedicated content discovery page (`/goatnow`) with 12 category thumbnails (Movies & TV, Books, Music, Podcasts, Travel, Food, Gaming, Fashion, Tech, Fitness, Sports, Finance). Clicking a category reveals an infinite-scroll feed of Tribe recommendation posts. Accessible from the bottom nav (TV icon) and via `G then N` keyboard shortcut.
    - **GoatRanks Location Layer**: Integrates user location to provide relevant rankings, with SEO pages for specific locations and AI-powered insights.
    - **Virtual Influencer AI Chat System**: Features 7 AI personas for interactive chat, providing recommendations and engaging with users.
    - **Influencer Drops**: Live countdown strip on `/chat` showing each influencer's upcoming scheduled drop (Kit, Rank Battle, Q&A). Auto-updates every second. Clicking navigates straight into that influencer's chat.
    - **Ask the GOAT**: "Ask" button on every influencer card opens a 280-char Q&A bottom sheet. On submit, creates a new conversation with the question pre-sent to the AI and navigates to the live chat response.
    - **REKO Wager on Ranks**: Wager chips (10/25/50/100 REKO) appear on every GoatBattle card before voting. After voting, a 1.6s resolution animation reveals win (2× payout) or loss, reflected in the REKO footer counter.
    - **Challenge-Based GoatRanks**: "Challenge of the Week" featured battle card appears at the top of the GoatRanks tab, attributed to a virtual influencer via the `influencerChallenge` prop on `GoatBattle`.
    - **Kit Co-Sign Flow**: Co-Signs section on every KitDetail page. Users write a 280-char vouch, persisted to localStorage per kit. Co-sign feed shows author avatars, timestamps, and Co-Signed badge. Earns +5 REKO.
    - **Tribe Leaderboard per Influencer**: Expandable "Top Fans" section on every influencer card in `/chat`. Shows top 5 superfans with gold/silver/bronze medals, point totals, and a points breakdown label.
    - **Virtual Influencer Profile Pages**: Dedicated profile page at `/creator/:handle` for every virtual influencer. Shows gradient hero with avatar/name/type badge, bio, expertise tags, stats (Tribe, Chats, REKO Given, Kits), and three tabs — Kits (featured product collections), GoatRanks (hosted battles), and Tribe (leaderboard). Sticky CTA bar with Chat and Ask buttons. Avatar + name on `/chat` influencer cards are clickable links to the profile. GoatBattle challenge attribution badge also links to the influencer's profile.
    - **Personalized Feed Algorithm**: Delivers a tailored content feed based on recency, user interest, engagement, and content utility, with diversity caps to prevent information overload.

### Backend
- **Framework**: Express.js with TypeScript on Node.js.
- **API Design**: RESTful API.
- **Development**: Vite dev server integrated as middleware for HMR.
- **Build Process**: Custom build script using esbuild for server and Vite for client.

### Data Storage
- **Database**: PostgreSQL via Neon serverless driver.
- **ORM**: Drizzle ORM with neon-http dialect for type-safe queries.
- **Schema**: Organized using Drizzle's schema builder, including tables for users, kits, ranks, posts, REKO transactions, virtual influencers, and conversations.
- **Validation**: Zod schemas generated from Drizzle for type safety.
- **Migrations**: Drizzle Kit for schema migrations.
- **Storage Layer**: Abstracted data operations via an `IStorage` interface.

### Authentication & Sessions
- **Authentication**: Placeholder for user authentication, with architecture suggesting Passport.js integration.
- **Session Management**: Express-session with `connect-pg-simple` for PostgreSQL-backed session storage.

### AI Integration
- Uses Replit AI Integrations (OpenAI, gpt-5) for:
    - **Virtual Influencer Chat**: 7 AI persona-driven influencers with conversation memory and recommendation logic.
    - **GoatRank AI Enrichment**: Generates per-option insights for rankings.
    - **Location Intelligence**: Synthesizes location-specific community data into AI-generated summaries.

## External Dependencies
- **Asset Management**: Custom assets in `attached_assets` directory.
- **Image Hosting**: Unsplash (for seed data, production to use CDN).
- **OpenGraph Integration**: `vite-plugin-meta-images` for social media meta tags.
- **Replit-Specific Tools**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`.
- **Payment Processing**: Stripe (dependency included).
- **Email**: Nodemailer (dependency included).
- **Rate Limiting**: Express-rate-limit.
- **File Uploads**: Multer.
- **WebSockets**: WS package (for real-time features).
- **Data Export**: XLSX package.
- **Geocoding**: Nominatim for reverse geocoding.