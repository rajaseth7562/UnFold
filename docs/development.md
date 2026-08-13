# Development

Install Node.js 22+ and pnpm 10+, then run `corepack enable`, `pnpm install`, and `pnpm dev`. Copy `.env.example` to `.env` before starting the API or Prisma commands. Start PostgreSQL locally (or supply a safe development `DATABASE_URL`) before `pnpm db:generate` or `pnpm db:migrate`.

Use `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and `pnpm format:check` before committing. The API accepts its port and web CORS origin from environment variables. Production configuration must supply secrets through its deployment platform rather than committed files.
