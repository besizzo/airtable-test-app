# Airtable-like Grid

A high-performance, realtime collaborative grid application supporting 50k+ rows with inline editing, virtualization, and cross-tab synchronization.

## Features

- **50k+ Row Support**: Smooth scrolling with TanStack Virtual row virtualization
- **Inline Editing**: Click-to-edit text, number, and select cells
- **Realtime Collaboration**: Changes sync across browser tabs via WebSockets
- **Optimistic Updates**: Instant UI feedback with automatic rollback on errors
- **CRM Mock Data**: 21-column schema with contact, company, address, and deal fields

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vite + React 19 + TypeScript |
| UI | Tailwind CSS 4 |
| Table | TanStack Table + TanStack Virtual |
| Data Fetching | TanStack Query |
| BFF | Fastify + TypeScript |
| Database | PostgreSQL 16 |
| Realtime | WebSockets + PostgreSQL LISTEN/NOTIFY |
| Testing | Vitest + React Testing Library |
| Containerization | Docker Compose |

## Quick Start

### Using Docker (Recommended)

```bash
# Start the entire stack
docker compose up --build

# Access the app
open http://localhost
```

**Note**: If port 80 is in use, change `"80:80"` to `"3000:80"` in docker-compose.yml and access at http://localhost:3000

This starts:
- PostgreSQL with 50k seeded CRM rows
- Fastify BFF on port 3001
- React frontend on port 80 (via nginx)

### Local Development

**Prerequisites**: Node.js 22+, pnpm, PostgreSQL 16

```bash
# Install dependencies
pnpm install

# Start PostgreSQL (or use your own instance)
docker compose up postgres -d

# Run database migrations and seed
pnpm --filter airtable-bff seed

# Start both frontend and BFF in dev mode
pnpm dev
```

- Frontend: http://localhost:5173
- BFF: http://localhost:3000

## Project Structure

```
airtable-app/
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/       # UI components
│   │   │   └── DataTable/    # Main table + cell components
│   │   ├── hooks/            # Custom hooks
│   │   │   ├── useTableData.ts      # Data fetching
│   │   │   ├── useUpdateRow.ts      # Mutations with optimistic updates
│   │   │   └── useRealtimeSync.ts   # WebSocket sync
│   │   └── types/            # TypeScript types
│   ├── Dockerfile
│   └── nginx.conf
├── bff/                      # Fastify backend-for-frontend
│   ├── src/
│   │   ├── index.ts          # Server entry point
│   │   ├── routes/rows.ts    # REST API endpoints
│   │   └── websocket.ts      # WebSocket + LISTEN/NOTIFY
│   ├── db/
│   │   ├── schema.sql        # Database schema
│   │   └── seed.ts           # 50k row seeder
│   └── Dockerfile
├── docker-compose.yml
└── prd.json                  # Project requirements
```

## API Endpoints

### REST

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/rows` | Fetch all rows |
| PATCH | `/api/rows/:id` | Update a row (partial) |
| GET | `/health` | Health check |

### WebSocket

Connect to `/ws` for realtime updates. Messages are JSON with format:

```json
{
  "type": "row_change",
  "operation": "INSERT" | "UPDATE" | "DELETE",
  "id": 123,
  "data": { ... }  // Full row data for INSERT/UPDATE
}
```

## Database Schema

The `rows` table contains 21 CRM-style columns:

- **Contact**: first_name, last_name, email, phone
- **Company**: company, job_title, department
- **Address**: address, city, state, country, postal_code
- **CRM**: status, priority, source, deal_value
- **Timestamps**: last_contact_date, created_at, updated_at
- **Other**: notes

Realtime sync uses PostgreSQL LISTEN/NOTIFY via trigger on INSERT/UPDATE/DELETE.

## Scripts

```bash
# Root workspace
pnpm dev              # Run frontend + BFF concurrently
pnpm build            # Build both packages
pnpm lint             # Lint both packages

# Frontend
pnpm --filter airtable-frontend test        # Run tests
pnpm --filter airtable-frontend test:watch  # Watch mode

# BFF
pnpm --filter airtable-bff seed             # Seed 50k rows
```

## Architecture Notes

**Realtime sync**: Uses PostgreSQL LISTEN/NOTIFY instead of polling or Redis. The database trigger broadcasts row changes directly — zero extra infrastructure, sub-100ms latency, and notifications are atomic with transactions. Trade-off: no message persistence if client disconnects (handled via reconnect + refetch).

**Single fetch**: Loads all 50k rows at once with virtualization rather than pagination. Simpler architecture, instant filtering/sorting potential. Trade-off: ~5MB initial payload, ~50-100MB browser memory.

**Optimistic updates**: UI updates instantly on edit, rolls back on server error. Better UX than waiting for round-trip.

## Known Limitations

1. **No Sorting/Filtering**: Display-only grid per requirements. Adding these would require server-side pagination.

2. **Single Fetch**: All 50k rows fetched at once (~5MB payload). Works for this scale but would need pagination/cursor-based fetching for larger datasets.

3. **No Authentication**: Open access to all data. Production would need auth middleware.

4. **Memory Usage**: Keeping 50k rows in browser memory (~50-100MB). Acceptable for modern browsers but could be optimized with windowing state.

5. **WebSocket Reconnection**: Exponential backoff (1s-30s) but no message replay. Missed updates during disconnect require page refresh.

## Testing

22 tests covering:
- Data fetching (useTableData)
- WebSocket message parsing (useRealtimeSync)
- Cell editing behavior (TextCell)
- Optimistic update rollback (useUpdateRow)

```bash
pnpm --filter airtable-frontend test
```

## License

MIT
