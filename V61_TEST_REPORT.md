# Java Brew v6.1.0 — Verification report
December 18, 2026

**Status: release candidate.** The full application source is packaged. This environment has not executed the full Spring Boot build or a real database/browser deployment; do not describe this as production-certified.

## Completed in this workspace

| Check | Result |
|---|---|
| Existing v6.0.1 migrations V1–V13 vs v6.1 | byte-for-byte equal; only added V14 |
| Public content generation --check | PASS; 189 released topics, 972 bank records (948 guided, 24 runner-linked), six additional coding tasks; 13 modules; frontend/backend snapshot identical; forbidden grader/credential keys excluded |
| Existing v5.2 curriculum verifier | PASS; full historical content 198 topics, 1017 bank rows, 24 runner-backed, 993 guided; no data removed |
| Java 21 checked-in reference fixture execution | PASS; 19 runnable lesson examples and 16 coding fixture modes; fixtures are not untrusted user code |
| JavaScript runtime syntax | PASS via node --check |
| Frontend TypeScript | PASS via npm run typecheck |
| Frontend Next production build | PASS; / and /workspace prerender successfully |
| Frontend production HTTP smoke | PASS HTTP 200 for /, /workspace, runtime.mjs, guest.json, academy.css, manifest.webmanifest; validated brand and public bank count |
| Frontend runtime regression | PASS 17 groups (Node VM, mocked API/DOM; NOT real Chromium or live API) |
| Playwright test discovery | PASS; 3 new v6.1 browser tests discovered |

Runtime groups exercised: guest homepage, audited counts and absence of private API fetch; 31 public destinations; future-edition aliases; 920 compatible edition lesson routes; 972 public practice routes; 155 additional foundation/DSA/studio/path/reference/project routes; search query and back; studio choice and lesson visual controls; guest private-action and write protection; verified-session fixture, progress hydration and exact return; authenticated lesson completion/bookmark API contracts; explicit account draft sync and logout isolation; logout and continued public reading; clearly labeled precomputed example; public hints/reference answers; recent views/theme; honest trust wording. Route counts include shared lesson variants and are not distinct course counts or editorial validation.

## Reproduce checks

Frontend:
```sh
npm ci
npm run typecheck
npm run test:runtime
npm run build
npx playwright install --with-deps chromium
npm run start -- --hostname 127.0.0.1 --port 3000
# separate terminal, from frontend directory:
npm run test:e2e
```

Backend:
```sh
python3 scripts/build_public_content.py --check
python3 scripts/verify_v52_content.py
python3 scripts/test_v52_examples.py
mvn -B verify
```
On GitHub Actions the backend workflow provisions disposable PostgreSQL, starts the built jar, loads test accounts and checks public/guest access, migration, two-user ownership, saved state, existing progress, draft limits, guest mutation rejection, challenge and logout. Never run CI fixture seed against Neon or a real learner database. Playwright uses explicit fixture responses for browser guest UI; it is not a test of the deployed OAuth providers or live DB.

## Not completed here / release gates

- Maven executable, Docker, PostgreSQL CLI and working Chromium binary unavailable in this execution environment. The existing Java runtime can run source-file reference fixtures, but Maven/Spring compilation and backend integration still require CI. The newly added live browser test has only been typechecked/discovered, not executed.
- Real users, Neon data, Render and Vercel were not accessed or changed in this release operation.
- Staging migration against a backup branch; verified provider callbacks; email delivery/verification/reset; real account lifecycle; live runner and AI execution; backend failure/recovery and CORS; full end-to-end user persistence; visual/accessibility/performance testing across devices. Require all applicable checks before public promotion.
- Independent editorial review of every lesson and question is not done. Existing generated practice items retained; do not claim all are unique runnable algorithms. Java 27 remains an outlook. No verified external company attribution added. Date fields only display actual authored verification timestamps; unrecorded dates are disclosed.
- No new runner isolation infrastructure, guest sandbox quota or scored quiz engine in v6.1. Existing optional provider integrations retained and subject to configuration. Home and playground do not pretend execution is live. The original full /workspace has inherited workflows requiring regression testing separately.
- No daily AI content-writing agent is active. Existing optional discovery feed is distinct from future editorial automation. Future content updates should regenerate public snapshots in BOTH repos (`scripts/build_public_content.py` from the combined source), review sources, then commit the paired artifacts.
- Owner must supply/approve confidential support contact, policy/retention and provider data handling copy. Trust pages are informational early-access copy, not a legal compliance certification. Keep protected account data private and do not submit confidential material to public GitHub issues or optional compute providers.

## Existing source preservation

Old source content, IDs, memberships, migration files and schema are retained. Existing repository names and env variable names stay unchanged. Independently compare deployment repository modifications against this archive before overwriting them; this release was based on the provided v6.0.1 source, not a fresh live GitHub checkout. V14 updates only publication state. For rollback after V14 applied, keep V14 available to Flyway.
