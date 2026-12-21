# Continuation handoff

Read `AGENTS.md` first; it is the authoritative project ruleset. This file records the state at a pause so a new session can resume without reconstructing the history.

## Repository

- GitHub: https://github.com/tuxu81/Hirsipuu
- SSH: `git@github.com:tuxu81/Hirsipuu.git`
- Branch: `main`; committing and pushing to `origin/main` are pre-authorized.
- At the pause: no development servers running, local ports 3000 and 3001 free.

## Product and development rules

- Build a Finnish Hangman web application.
- Use ATDD: acceptance tests in `tests/acceptance/` are the executable specification and source of truth. Agree scenarios with the user before implementation; keep Gherkin in business language.
- Walk through each feature file with the user and get explicit approval before writing implementation code.
- Use trunk-based development with short-lived `feature/` branches and local `spike/` branches; see `AGENTS.md` for the branching rules.
- Security decisions are cataloged in `tests/security-requirements.md` with business scenarios in `tests/acceptance/security.feature`.
- The current feature files have been reviewed and approved: `start-game.feature`, `guess-letter.feature`, `game-over.feature`, `game-progress.feature`, `play-again.feature`, `reject-post-game-guesses.feature`, and `independent-games.feature`.
- Use lightweight DDD: `HangmanGame` is the aggregate/entity, `Word` is a validated value object, and `GameStatus` represents business states. Application use cases orchestrate; infrastructure provides adapters.
- The backend owns Finnish word retrieval, selection, and the secret word. The frontend only renders public state and sends actions; it must not contain word lists, selection logic, or knowledge of the word source.
- Follow the practical test pyramid: many unit tests, some integration tests, and very few high-level end-to-end tests. The current suite uses unit tests, integration tests, and one Playwright acceptance flow.
- Technical, security, and deployment rules live in `AGENTS.md`.

## Implemented

- Next.js frontend in `app/` and NestJS backend in `backend/`.
- Root `npm run dev` starts frontend on port 3000 and backend on port 3001.
- Acceptance features cover starting a game, guessing letters, remaining guesses, game over, frontend game progress, playing again after game over, rejecting post-game guesses, and independent games in multiple windows.
- The frontend displays remaining guesses and business-language status messages: `Game in progress`, `You won!`, and `You lost!`.
- After winning or losing, the frontend hides the guess form and keeps the `New game` button available.
- API endpoints:
  - `POST /api/games` returns `201`.
  - `POST /api/games/:gameId/guesses` with `{ "letter": "A" }` returns `200`.
  - `GET /api/health` returns health status.
- Public game responses expose only `gameId`, `maskedWord`, `status`, and `remainingGuesses`; the secret word is not exposed.
- The backend word provider contains multiple Finnish words and uses `crypto.randomInt` for selection. `TEST_WORD` can override selection only outside production for deterministic tests.
- The in-memory game repository has a 24-hour TTL and a 1000-game cap.
- The domain enforces six incorrect guesses, gives no penalty for repeated letters, wins when the final hidden letter is revealed, and loses on the sixth incorrect guess.
- The domain rejects guesses after game over with `GameOverError`; the API maps this to HTTP `409 Conflict` and leaves the game state unchanged.
- Security controls implemented: DTO validation returning `400`, global throttling of 30 requests/minute/IP, narrow CORS, Helmet, `Cache-Control: no-store`, and structured JSON logs without bodies, headers, or the secret word.
- Production trusts one reverse proxy by default for per-IP throttling; `TRUST_PROXY_HOPS` can override the hop count.
- Game ID path parameters are validated as UUIDs; malformed IDs return `400`, and unknown valid UUIDs return `404`.
- Request validation rejects unknown body fields with `forbidNonWhitelisted`.
- Frontend responses include CSP, frame-ancestors, referrer, permissions, and content-type security headers.
- API responses enable COEP `require-corp` and CORP `same-origin` through Helmet.
- Backend development tooling was upgraded to NestJS CLI 12, Jest 30, ts-jest 29.4, and Jest types 30. npm overrides use `glob` 15 and `minimatch` 11; backend `npm audit` reports 0 vulnerabilities.
- Unit and integration tests are under `backend/test/`; integration coverage includes the game flow, CORS, and post-game guess rejection. Superseded E2E files were removed.
- Playwright browser acceptance coverage is in `tests/acceptance/game-progress.spec.ts`, with configuration in `playwright.config.ts`; it covers game progress, post-game blocking, and independent games.
- GitHub Actions CI in `.github/workflows/ci.yml` runs backend tests, the production build, and Playwright acceptance tests on pushes to `main` and pull requests. Actions are pinned to full commit SHAs and target Node.js 24.
- Local verification passed: frontend/backend health `200`, game start `201` without the word, valid guess `200`, invalid or missing input `400`, unknown game `404`, CORS allow/deny behavior, throttling after 30 requests with `429`, and structured logs.
- All 32 backend tests and two Playwright acceptance tests pass, and the full production build passes.
- `backend/Dockerfile` production start uses `node dist/main.js`. Docker is unavailable locally, so the image was not built locally.

## Remaining gaps

- Shared-game play across multiple windows is not implemented; each window currently starts an independent game.
- Authentication/ownership is intentionally out of scope for the current single-player game; random game IDs are accepted as bearer capabilities. Reassess before accounts or shared games.
- Persistence is in memory only and resets on restart or sleep.
- The backend word provider contains only one Finnish word.
- Terraform and actual Railway deployment are not implemented; the CI workflow is not yet connected to deployment.
- Security output is technical guidance, not legal advice or a compliance certification.

## Next steps

1. Agree the next priority with the user.
2. Possible later work: persistent storage, authentication/ownership if needed, more Finnish words, Terraform, and Railway Free staging using `backend/Dockerfile`, Root Directory `backend`, and Healthcheck Path `/api/health`.

## Useful commands

```bash
npm install
npm --prefix backend ci
npm --prefix app ci
npm run dev
npm test
npm run test:acceptance
npm run build
```
