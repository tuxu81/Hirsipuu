# Continuation handoff

Read `AGENTS.md` first; it is the authoritative project ruleset. This file records the current state so a new session can resume without reconstructing the history.

## Repository

- GitHub: https://github.com/tuxu81/Hirsipuu (public repository)
- SSH: `git@github.com:tuxu81/Hirsipuu.git`
- Branch: `main`; latest commit is `c0313a3` (`Add linting and security checks to CI`).
- Committing and pushing to `origin/main` are pre-authorized. Pushing short-lived feature branches and opening pull requests is also pre-authorized.
- At the refresh: no development servers are running, and local ports 3000 and 3001 are free.

## Product and development rules

- Build a Finnish Hangman web application.
- Use ATDD: acceptance tests in `tests/acceptance/` are the executable specification and source of truth. Agree scenarios with the user before implementation and walk through each feature file for explicit approval.
- Keep Gherkin in business language; keep API, layer, and infrastructure details in technical documentation.
- Use trunk-based development with small direct commits to `main`, short-lived `feature/` branches with pull requests, and local `spike/` branches for experiments. Avoid long-lived branches.
- Use lightweight DDD: `HangmanGame` is the aggregate/entity, `Word` is a validated value object, and `GameStatus` represents business states. Application use cases orchestrate; infrastructure provides adapters.
- The backend owns Finnish word retrieval, selection, and the secret word. The frontend only renders public state and sends actions.
- Follow the practical test pyramid: many unit tests, some integration tests, and very few high-level end-to-end tests.
- Security decisions are cataloged in `tests/security-requirements.md`, with business scenarios in `tests/acceptance/security.feature`.

## Implemented

- Next.js frontend in `app/` and NestJS backend in `backend/`.
- Root `npm run dev` starts the frontend on port 3000 and the backend on port 3001.
- Acceptance features cover starting a game, guessing letters, remaining guesses, game over, frontend game progress, playing again, rejecting post-game guesses, independent games, and security scenarios.
- API endpoints:
  - `POST /api/games` returns `201`.
  - `POST /api/games/:gameId/guesses` with `{ "letter": "A" }` returns `200`.
  - `GET /api/health` returns health status.
- Public game responses expose only `gameId`, `maskedWord`, `status`, and `remainingGuesses`; the secret word is not exposed.
- The backend word provider contains multiple Finnish words and uses `crypto.randomInt` for selection. `TEST_WORD` can override selection only outside production for deterministic tests.
- Integration tests use a fixed `KISSA` provider; Playwright starts the app with `TEST_WORD=KISSA`.
- UI acceptance tests in `tests/acceptance/ui-experience.spec.ts` stub the backend at the HTTP level with a test double of the public contract, so they need no backend code, word lists, or configuration. The real-backend end-to-end tests in `game-progress.spec.ts` drive the on-screen keyboard and verify frontend-backend wiring. Acceptance features also cover the hangman drawing, on-screen keyboard guesses, guessed letters, and word reveal at game over.
- The in-memory game repository has a 24-hour TTL and a 1000-game cap.
- The domain enforces six incorrect guesses, gives no penalty for repeated letters, wins when the final hidden letter is revealed, and loses on the sixth incorrect guess.
- The domain rejects guesses after game over with `GameOverError`; the API maps this to HTTP `409 Conflict` and leaves the game state unchanged.
- The frontend displays remaining guesses and business-language status messages: `Game in progress`, `You won!`, and `You lost!`. After winning or losing, it hides the on-screen keyboard and keeps `New game` available.
- The frontend has a full hangman UI: an SVG gallows drawing with six parts that progress with each incorrect guess, an on-screen keyboard (A-Z plus Å, Ä, Ö) that replaces the text input, and a guessed-letters list tracked from the player's own actions. Players can also type letters directly on the physical keyboard (case-insensitive; browser shortcuts and key repeats are ignored; typing after game over does nothing). The word is revealed in `maskedWord` once the game is over (domain rule `HangmanGame.visibleWord`).
- Game ID path parameters are validated as UUIDs; malformed IDs return `400`, and unknown valid UUIDs return `404`.
- Request validation rejects unknown body fields with `forbidNonWhitelisted`.
- Security controls implemented: strict DTO validation, global throttling of 30 requests/minute/IP, narrow CORS, Helmet, `Cache-Control: no-store`, and structured JSON logs without bodies, headers, IPs, URLs, or secrets.
- Production trusts one reverse proxy by default for per-IP throttling; `TRUST_PROXY_HOPS` can override the hop count.
- Frontend responses include CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Content-Type-Options`.
- API responses enable COEP `require-corp` and CORP `same-origin` through Helmet.
- Backend development tooling uses NestJS CLI 12, Jest 30, ts-jest 29.4, and Jest types 30. npm overrides use `glob` 15 and `minimatch` 11.
- ESLint runs for backend and frontend through root `npm run lint`.
- GitHub Actions CI runs lint, `npm audit --audit-level=high` for all packages, backend tests, the production build, and Playwright acceptance tests. A security job runs Gitleaks on every run and Dependency Review on pull requests. Actions are pinned to full commit SHAs and target Node.js 24.
- Backend, frontend, and root dependency audits report zero vulnerabilities. Gitleaks reported no secrets in tracked files or git history.
- `backend/Dockerfile` production start uses `node dist/main.js`. Docker is unavailable locally, so the image was not built locally.

## Accepted risks and remaining gaps

- The bearer-capability model is accepted for the current single-player game. Real authentication and ownership are required before introducing accounts or shared games.
- Persistence is in memory only and resets on restart or sleep. Storage and throttling bounds are per-process.
- Shared-game play across multiple windows is not implemented; each window currently starts an independent game.
- Terraform and actual Railway deployment are not implemented; the CI workflow is not yet connected to deployment.
- The frontend CSP is compatible with Next.js rather than nonce-strict.
- Security output is technical guidance, not legal advice or a compliance certification.

## Next steps

1. Agree the next priority with the user.
2. Possible later work: persistent storage, shared-game synchronization if desired, Terraform, and Railway Free staging using `backend/Dockerfile`, Root Directory `backend`, and Healthcheck Path `/api/health`.

## Useful commands

```bash
npm install
npm --prefix backend ci
npm --prefix app ci
npm run dev
npm run lint
npm test
npm run test:acceptance
npm run build
npm audit --audit-level=high
npm --prefix backend audit --audit-level=high
npm --prefix app audit --audit-level=high
```

Current verification: lint passes, 35 backend tests pass (30 unit and 5 integration), ten Playwright acceptance tests pass (eight contract-stubbed UI tests and two real-backend end-to-end tests), the full production build passes, and all dependency audits report zero vulnerabilities.
