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

**AI Integration**: OpenAI and Google Generative AI packages included, suggesting planned AI features for content generation or recommendations.

**Rate Limiting**: Express-rate-limit for API protection against abuse.

**File Uploads**: Multer middleware for handling multipart form data and file uploads.

**WebSockets**: WS package for real-time features (likely for live streaming functionality mentioned in the whitepaper).

**Data Export**: XLSX package for spreadsheet generation and data exports.

## Upcoming Features

### "I'm Hungry" - Location-Based Food Recommendations
A crowdsourced food discovery feature where users can find the best places to eat based on:
- **Geographic location** - Virtual creators/influencers recommend local spots (e.g., "Best seafood in Boston")
- **Cuisine category** - Filter by food type (seafood, Italian, BBQ, etc.)
- **Price range** - Budget-friendly to fine dining options
- **Live PowerRanking (LPR)** - Dynamic leaderboard based on community votes using ranked-choice voting
- **User flow**: Submit location + cuisine category → Get crowdsourced ranking from Goatlist community
- **UI element**: "I'm Hungry" icon on homescreen for quick access
- **Purpose**: Wherever you are, get trusted local food recommendations from the community