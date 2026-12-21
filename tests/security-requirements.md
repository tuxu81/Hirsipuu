# Security requirements catalog

This catalog maps security decisions to acceptance scenarios and technical tests. It is technical guidance, not legal advice or a compliance certification.

## Business acceptance scenarios

- `tests/acceptance/security.feature` covers invalid guesses, unexpected data, invalid game identifiers, rate limiting, and untrusted origins.
- Existing feature files also cover hidden words, correct and incorrect guesses, remaining guesses, game over, post-game blocking, and independent games.

## Control mapping

| Decision | Acceptance coverage | Technical coverage |
| --- | --- | --- |
| The secret word stays hidden | `start-game.feature`, `guess-letter.feature` | `start-game.spec.ts`, `make-guess.spec.ts`, `game-flow.integration-spec.ts`, `logging.middleware.spec.ts` |
| Invalid or missing input is rejected | `security.feature`: invalid guess | `game-flow.integration-spec.ts`, `guess-letter.dto.spec.ts` |
| Unknown request fields are rejected | `security.feature`: unexpected data | `game-flow.integration-spec.ts` |
| Game IDs are validated UUIDs | `security.feature`: invalid identifier | `game-id-validation.integration-spec.ts` |
| Post-game guesses are rejected | `reject-post-game-guesses.feature`, `play-again.feature` | `post-game-guesses.integration-spec.ts`, `game-rules.spec.ts` |
| CORS is restricted to the frontend origin | `security.feature`: untrusted origin | `cors.integration-spec.ts` |
| Rate limiting is applied per client IP | `security.feature`: too many requests | `proxy-throttling.integration-spec.ts` |
| Security headers are present | No business scenario | `game-flow.integration-spec.ts`, `game-progress.spec.ts` |
| Logs exclude sensitive data | No business scenario | `logging.middleware.spec.ts` |
| Game storage is bounded | No business scenario | `in-memory-game-repository.spec.ts` |
| Word selection is backend-only and random | No business scenario | `finnish-word-provider.spec.ts` |
| Dependencies have no known vulnerabilities | No business scenario | Backend/frontend `npm audit` and Gitleaks scan |

## Accepted risks and limits

- The bearer-capability model is accepted for the current single-player game. Real authentication and ownership are required before introducing accounts or shared games.
- Storage and throttling bounds are per-process. Revisit them if scaling beyond one instance.
- The frontend CSP is compatible with Next.js rather than nonce-strict. A stricter nonce-based policy can be considered later.
- `TEST_WORD` can override word selection only outside production for deterministic tests.

## Local verification

```bash
npm test
npm run test:acceptance
npm --prefix backend audit
```

Expected current results: 32 backend tests, two Playwright acceptance tests, and zero backend audit vulnerabilities. Gitleaks reported no secrets in tracked files or git history. GitHub Actions CI is also green.
