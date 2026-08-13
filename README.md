# Campusly

A campus-first social connection platform for students at Indian colleges and institutes. Campusly supports friendship, social discovery, and dating without promising a romantic outcome. The existing AQI project in the parent directory is intentionally untouched.

## Prerequisites

Node.js 22+ and pnpm 10+. Copy `.env.example` to `.env` before running database commands.

```bash
corepack enable
pnpm install
pnpm dev
```

The web app runs at `http://localhost:3000`; the API health check is at `http://localhost:3001/api/v1/health`.

See [docs/development.md](docs/development.md) for the full workflow.
