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

## Staging (Railway Free)

The backend can be deployed to Railway Free using `backend/Dockerfile` and Railway dashboard settings. Railway config-as-code is deprecated, so no `railway.json` is used. Railway Free currently provides $0/month with $5 usage credits and no credit card required.

1. Create a Railway project from the Hirsipuu GitHub repository.
2. Set **Root Directory** to `backend`.
3. Let Railway detect `backend/Dockerfile`.
4. Set **Healthcheck Path** to `/api/health`.
5. Enable GitHub autodeploy if desired.
6. Verify `https://<service>.up.railway.app/api/health`.

Railway Free sleeps after 5–10 minutes idle and wakes on the next request. In-memory games reset when the service sleeps or restarts; persistent staging storage will require a database later.
