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
│   ├── src/
│   │   ├── api/
│   │   ├── application/
│   │   ├── domain/
│   │   └── infrastructure/
│   └── test/
│       ├── unit/
│       ├── jest-e2e.json
│       ├── jest-unit.json
│       ├── cors.e2e-spec.ts
│       ├── guess-letter.e2e-spec.ts
│       ├── security-headers.e2e-spec.ts
│       └── start-game.e2e-spec.ts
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
