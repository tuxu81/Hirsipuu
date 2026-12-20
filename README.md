# Hirsipuu

A Hangman web application using Finnish words, developed with ATDD and domain-driven design.

Project rules are documented in [AGENTS.md](AGENTS.md).

## Current structure

```text
Hirsipuu/
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── README.md
├── package.json
├── app/
│   ├── app/
│   ├── next.config.ts
│   ├── next-env.d.ts
│   ├── package.json
│   └── tsconfig.json
├── backend/
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── tsconfig.build.json
│   ├── src/
│   │   ├── api/
│   │   ├── application/
│   │   ├── domain/
│   │   └── infrastructure/
│   └── test/
│       ├── unit/
│       ├── integration/
│       │   ├── cors.integration-spec.ts
│       │   └── game-flow.integration-spec.ts
│       ├── jest-integration.json
│       └── jest-unit.json
└── tests/
    └── acceptance/
        ├── guess-letter.feature
        └── start-game.feature
```

## Local development

Requirements: Node.js 22+ and npm.

1. Install dependencies:

   ```bash
   npm install
   npm --prefix backend ci
   npm --prefix app ci
   ```

2. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - Health check: http://localhost:3001/api/health

3. Run backend tests:

   ```bash
   npm test
   ```

4. Run the Playwright browser acceptance tests (starts the development servers if needed):

   ```bash
   npm run test:acceptance
   ```

5. Build both apps:

   ```bash
   npm run build
   ```

The frontend calls the backend using `NEXT_PUBLIC_API_URL`, defaulting to `http://localhost:3001/api` for local development.

Game IDs are random UUID bearer capabilities, not user authentication. Malformed IDs return `400`; unknown valid UUIDs return `404`. Real ownership checks are required if accounts or shared games are introduced.

The backend provides several Finnish words using cryptographic random selection. `TEST_WORD` can force a word only outside production for deterministic tests.

## Planned structure

```text
Hirsipuu/
├── app/                     # Next.js frontend
├── backend/
│   ├── api/                 # HTTP adapters
│   ├── application/         # Use cases and ports
│   ├── domain/              # Hangman rules and model
│   └── infrastructure/      # Word and persistence adapters
├── tests/
│   └── acceptance/          # Acceptance tests
├── .github/
│   └── workflows/           # CI/CD
└── terraform/               # Infrastructure as code
```

## CI

GitHub Actions runs on pushes to `main` and pull requests. The workflow in `.github/workflows/ci.yml` runs backend tests, builds both applications, and runs the Playwright acceptance tests.

## Staging (Railway Free)

The backend can be deployed to Railway Free using `backend/Dockerfile` and Railway dashboard settings. Railway config-as-code is deprecated, so no `railway.json` is used. Railway Free currently provides $0/month with $5 usage credits and no credit card required.

1. Create a Railway project from the Hirsipuu GitHub repository.
2. Set **Root Directory** to `backend`.
3. Let Railway detect `backend/Dockerfile`.
4. Set **Healthcheck Path** to `/api/health`.
5. Enable GitHub autodeploy if desired.
6. Verify `https://<service>.up.railway.app/api/health`.

The backend trusts one reverse proxy in production by default so per-IP throttling works behind Railway. Set `TRUST_PROXY_HOPS` to override the hop count.

Railway Free sleeps after 5–10 minutes idle and wakes on the next request. In-memory games reset when the service sleeps or restarts; persistent staging storage will require a database later.
