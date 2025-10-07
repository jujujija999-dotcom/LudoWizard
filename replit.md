# PWA Multiplayer Ludo Game

## Overview

This is a Progressive Web App (PWA) for playing multiplayer Ludo online with friends. The application enables players to create game rooms, share room codes, and play the classic board game in real-time. Built as a full-stack TypeScript application, it features a React frontend with shadcn/ui components and an Express backend with WebSocket support for real-time multiplayer functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type safety and modern component patterns
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing (alternative to React Router)

**UI Component System**
- shadcn/ui component library (Radix UI primitives with Tailwind CSS styling)
- "New York" variant with custom theming for gaming aesthetics
- Tailwind CSS for utility-first styling with custom design tokens
- Custom color palette inspired by traditional Ludo boards (green primary, vibrant player colors: red, green, yellow, blue)
- Support for light and dark modes with HSL-based color system

**State Management**
- TanStack Query (React Query) for server state management and caching
- React Context API for WebSocket connection management and global game state
- Local component state with React hooks for UI interactions

**PWA Features**
- Service worker for offline support and asset caching
- Web app manifest for installable experience on mobile devices
- Touch-optimized interface with minimum 44px touch targets
- Viewport optimized for mobile with user-scalable disabled for app-like feel

**Design System**
- Poppins font for playful, modern gaming aesthetic
- Inter font for monospace UI elements (room codes)
- Custom elevation system with hover/active states
- Component-based architecture with TypeScript for type safety

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for HTTP endpoints and middleware
- WebSocket Server (ws library) for real-time bidirectional communication
- HTTP server created with Node's built-in `http` module

**Game State Management**
- In-memory storage implementation (`MemStorage` class) for game rooms and player data
- Room-based architecture with unique 6-character codes (excluding similar-looking characters)
- Token-based position tracking for each player's game pieces

**Real-time Communication Pattern**
- WebSocket connection at `/ws` endpoint
- Message-based protocol with typed messages for game actions
- Room-based broadcasting to synchronize game state across all players
- Connection state tracking for player disconnection handling

**Game Logic**
- Server-authoritative game state to prevent cheating
- Dice rolling mechanics with admin override capability (for testing/debugging)
- Token movement validation (home exit on 6, position tracking, finish line logic)
- Turn-based gameplay with player rotation

### Data Storage Solutions

**Primary Storage**
- In-memory storage for active game sessions (no persistence required for real-time game)
- Uses TypeScript Maps for efficient key-value lookups:
  - `rooms` Map: roomId → Room object
  - `roomCodes` Map: code → roomId mapping
  - `clients` Map: playerId → WebSocket connection

**Database Configuration (Prepared)**
- Drizzle ORM configured for PostgreSQL via Neon serverless driver
- Schema definition in `shared/schema.ts` using Zod for validation
- Migration support via drizzle-kit (though not actively used for core gameplay)
- Connection via `DATABASE_URL` environment variable

**Data Models**
- **Room**: Contains game state, player list, host info, and room code
- **Player**: Individual player with name, color assignment, tokens, and connection status
- **Token**: Game pieces with position tracking (home/board/finish states)
- **GameState**: Turn management, dice state, and win conditions

### Authentication and Authorization

**Player Identity**
- Client-generated player IDs stored in localStorage for session persistence
- No traditional authentication system (casual multiplayer approach)
- Room-based access control via unique room codes
- Host privileges for game start and room management

**Admin Features**
- Secret admin mode activated via 7-tap gesture on settings icon
- Admin code: "123456" (hardcoded for testing purposes)
- Allows manual dice roll control for testing game logic
- Stored in localStorage as "adminMode" flag

### External Dependencies

**UI Components & Styling**
- @radix-ui/* packages: Accessible component primitives (dialogs, dropdowns, tooltips, etc.)
- Tailwind CSS: Utility-first CSS framework
- class-variance-authority: Type-safe variant management for components
- clsx + tailwind-merge: Conditional class name utilities

**State & Data Management**
- @tanstack/react-query: Server state management and caching
- react-hook-form + @hookform/resolvers: Form state management with validation
- zod: Runtime type validation and schema definition
- drizzle-zod: Integration between Drizzle ORM and Zod schemas

**Database & ORM**
- drizzle-orm: TypeScript ORM for type-safe database queries
- @neondatabase/serverless: Serverless PostgreSQL driver optimized for edge/serverless environments
- drizzle-kit: Database migration and schema management CLI

**Real-time Communication**
- ws: WebSocket server library for Node.js
- Native WebSocket API on client-side for bidirectional communication

**Fonts & Icons**
- Google Fonts: Poppins (primary) and Inter (secondary) font families
- lucide-react: Icon library with tree-shaking support

**Development Tools**
- vite: Build tool and dev server
- tsx: TypeScript execution for development
- esbuild: Fast JavaScript bundler for production builds
- @replit/* packages: Replit-specific development integrations (cartographer, dev banner, error overlay)

**Session Management**
- connect-pg-simple: PostgreSQL session store for Express (configured but may not be actively used)

**Utility Libraries**
- date-fns: Date manipulation and formatting
- nanoid: Secure URL-friendly unique ID generation
- embla-carousel-react: Carousel/slider component functionality
- cmdk: Command menu component (command palette pattern)