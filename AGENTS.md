# Hirsipuu project rules

## Product

- Build a Hangman web application using Finnish words.
- Include CI/CD and infrastructure as code.

## Development approach

- Use ATDD: acceptance tests are the executable specification and source of truth for expected behavior.
- Agree on the acceptance test with the user before implementing a feature.
- Write the acceptance test first and confirm it fails, implement the minimum needed to pass it, then refactor while keeping it green.
- Never change an acceptance test merely to make an implementation pass; clarify the expected behavior with the user first.
- Write acceptance tests in business language, focused on user-visible use cases and scenarios; keep API, layer, and infrastructure details in technical documentation rather than Gherkin.
- Use business states and user-visible outcomes in acceptance scenarios; do not use implementation preconditions such as word availability or API fixtures as Given steps.

## Architecture

- Frontend: Next.js with TypeScript. It renders public game state and sends actions only.
- Backend: separate API, application, domain, and infrastructure layers.
- Domain: `HangmanGame`, `Word`, `Guess`, and `GameStatus` own Hangman rules and invariants.
- Application: `StartGame` and `MakeGuess` use cases orchestrate the domain and define `WordProvider` and `GameRepository` ports.
- Infrastructure: implement word-retrieval and persistence adapters.
- Keep the domain independent of HTTP, frontend code, external word APIs, and persistence.
- The backend owns word retrieval and selection. The frontend must not contain word lists, selection logic, or knowledge of the word source.
- Keep the secret word on the backend. API responses must expose only public game state and never the secret word. Public fields currently include `gameId`, `maskedWord`, and `status`; `remainingGuesses` will be added when the guess rules are defined.
- Use the domain terms above consistently in code, tests, and documentation.

## Tooling and delivery

- Use Playwright for browser acceptance tests.
- Follow the practical test pyramid: many fast unit tests for domain and application logic, some integration tests for adapters and API wiring, and very few high-level end-to-end tests. Avoid duplicating behavior across levels. Reference: https://martinfowler.com/articles/practical-test-pyramid.html
- Use GitHub Actions for CI/CD; deployment requires passing CI.
- Use Terraform for infrastructure as code; do not rely on undocumented manual cloud configuration.
- Backend default: TypeScript with NestJS; persistence technology remains to be selected before implementation.
- Keep frameworks and infrastructure interchangeable through ports and adapters, and maintain living documentation so any part can be replaced.
- Committing changes and pushing them to this repository's `origin/main` branch are pre-authorized and do not require further confirmation.

## Current focus

- Implement the guess-a-letter acceptance test and confirm it fails before implementation.
