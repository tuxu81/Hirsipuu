# Hirsipuu project rules

## Product

- Build a Hangman web application using Finnish words.
- Include CI/CD and infrastructure as code.

## Development approach

- Use ATDD: acceptance tests are the executable specification and source of truth for expected behavior.
- Agree on the acceptance test with the user before implementing a feature.
- Walk through each feature file with the user and get explicit approval before writing implementation code.
- Write the acceptance test first and confirm it fails, implement the minimum needed to pass it, then refactor while keeping it green.
- Never change an acceptance test merely to make an implementation pass; clarify the expected behavior with the user first.
- Write acceptance tests in business language, focused on user-visible use cases and scenarios; keep API, layer, and infrastructure details in technical documentation rather than Gherkin.
- Use business states and user-visible outcomes in acceptance scenarios; do not use implementation preconditions such as word availability or API fixtures as Given steps.

## Branching strategy

- Use trunk-based development: `main` is always the source of truth and must remain green and deployable.
- Commit small, well-tested changes directly to `main` when they do not need isolation or review.
- Use short-lived `feature/<description>` branches for user-visible features or changes that need isolation or review. Open a pull request, require green CI, and merge after review.
- Use local `spike/<description>` branches for time-boxed experiments. Discard them or promote the useful result into a feature branch; do not merge a spike merely because it works.
- Rebase feature branches on `main` before merging and delete them after merging.
- Avoid long-lived `develop`, `release`, or feature branches.

## Architecture

- Frontend: Next.js with TypeScript. It renders public game state and sends actions only.
- Backend: separate API, application, domain, and infrastructure layers.
- Domain: `HangmanGame`, `Word`, `Guess`, and `GameStatus` own Hangman rules and invariants.
- Application: `StartGame` and `MakeGuess` use cases orchestrate the domain and define `WordProvider` and `GameRepository` ports.
- Infrastructure: implement word-retrieval and persistence adapters.
- Keep the domain independent of HTTP, frontend code, external word APIs, and persistence.
- The backend owns word retrieval and selection. The frontend must not contain word lists, selection logic, or knowledge of the word source. Select words with `crypto.randomInt`; `TEST_WORD` may override selection only when `NODE_ENV` is not production for deterministic tests.
- Keep the secret word on the backend. API responses must expose only public game state and never the secret word. Public fields currently include `gameId`, `maskedWord`, `status`, and `remainingGuesses`.
- Guesses on games with `WON` or `LOST` status must return HTTP `409 Conflict` and leave the game state unchanged.
- Use the domain terms above consistently in code, tests, and documentation.

## DDD guidance

- Use a rich domain model and ubiquitous language; business rules belong in domain objects, not application services.
- `Word` is a value object valid by construction; `HangmanGame` is the aggregate root/entity enforcing game rules.
- Application services coordinate use cases without business logic; repositories abstract persistence for the game aggregate.
- Match architectural investment to complexity: core game rules get a rich model and unit tests; infrastructure remains replaceable.
- References: [What is DDD](https://www.arhohuttunen.com/domain-driven-design/), [Entities and value objects](https://www.arhohuttunen.com/domain-driven-design-entities-value-objects/), [Aggregates](https://www.arhohuttunen.com/domain-driven-design-aggregates/), [Repositories and application services](https://www.arhohuttunen.com/domain-driven-design-repositories-application-services/), and [Matching architecture](https://www.arhohuttunen.com/domain-driven-design-matching-architecture/).

## Security

- Validate request DTOs with class-validator and a global ValidationPipe; invalid, missing, or unknown input must return 400, not 500.
- Apply global throttling of 30 requests per minute per IP.
- Configure CORS with an explicit frontend origin from `FRONTEND_ORIGIN` (default `http://localhost:3000`); do not use wildcard origins.
- Use Helmet for security headers and set `Cache-Control: no-store` on API responses. Enable COEP `require-corp` and keep CORP `same-origin`.
- Set frontend security headers including CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Content-Type-Options`; keep CSP compatible with Next.js and derive the API origin from `NEXT_PUBLIC_API_URL`.
- Bound in-memory game storage with a 24-hour TTL and a 1000-game cap, evicting expired or oldest entries.
- Never expose or log the secret word; keep security logs PII-free.
- Treat random game IDs as bearer capabilities, not authorization. Validate `gameId` path parameters as UUIDs; malformed IDs must return `400`, and unknown valid UUIDs must return `404`. The capability model is accepted for the current single-player game; real ownership checks are required before introducing accounts or shared games.
- Emit structured JSON request logs with timestamp, level, method, statusCode, and duration; never log request bodies or headers.
- Reassess GDPR and relevant EU requirements if personal data, accounts, analytics, or software distribution are introduced.

## Tooling and delivery

- Use Playwright for browser acceptance tests; run them with `npm run test:acceptance`.
- Follow the practical test pyramid: many fast unit tests for domain and application logic, some integration tests for adapters and API wiring, and very few high-level end-to-end tests. Avoid duplicating behavior across levels. Reference: https://martinfowler.com/articles/practical-test-pyramid.html
- Use GitHub Actions for CI/CD; `.github/workflows/ci.yml` runs backend tests, the production build, and Playwright acceptance tests on pushes to `main` and pull requests; deployment requires passing CI. Pin actions to full commit SHAs.
- Use Terraform for infrastructure as code; do not rely on undocumented manual cloud configuration.
- Backend default: TypeScript with NestJS; persistence technology remains to be selected before implementation.
- Keep frameworks and infrastructure interchangeable through ports and adapters, and maintain living documentation so any part can be replaced.
- Committing changes and pushing them to this repository's `origin/main` branch are pre-authorized and do not require further confirmation. Pushing short-lived feature branches and opening their pull requests is also pre-authorized.

## Deployment

- Initial staging target: Railway Free. Use `backend/Dockerfile` and Railway dashboard settings; Railway config-as-code is deprecated.
- Staging healthcheck: `/api/health`.
- In production, trust one reverse proxy by default for per-IP throttling; set `TRUST_PROXY_HOPS` to override.
- In-memory games reset on sleep/restart; persistent staging storage requires a database later.
- Local full-stack development uses `npm run dev`: Next.js on port 3000 and NestJS on port 3001.

## Current focus

- Continue from `HANDOFF.md` after a pause or context compaction.
- Agree the next priority with the user and walk through and approve any new feature file before implementation.
