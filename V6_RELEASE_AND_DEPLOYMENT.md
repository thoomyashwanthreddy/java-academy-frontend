# Java Academy v6.0.1 — consolidated release candidate and cloud upgrade

## What is delivered

This is the source-code release candidate following the approved v6.0.1 navigation design. It is **not an already deployed or independently certified production release**. Both repositories are inside this archive. The new Next.js home hosts the approved connected client-side views, using a stateful history controller and backend API; existing React components for the detailed IDE, lesson extras, quiz/assessment, portfolio, account, digest, skill tree and mock interview tools remain available through the full engineering workspace at /workspace, with contextual return links. This is an incremental hybrid Next.js architecture, not a rewrite of the approved view into individual React components.

- Java 8, 11, 17, 21, 25 and 27 outlook; 13 original modules, 198 edition topics, 18 Foundations and 84 DSA topics. Edition-specific count means membership, not distinct topics. Java 27 content is an outlook, not confirmation of a standardized release or runtime.
- Dark/light learning, four complete guest lessons, same-page sign-in, browser Back/Forward and contextual restoration, spoken visuals with device voice and captions, search, eight goal tracks, references, LLD, system design and interactive studios.
- 1,017 original practice entries (24 executable with configured Judge0, 993 guided); 84 DSA guided reviews separate; six additional Java 21 coding tasks (V13), each with public and hidden cases. The 30 total coding_problems are not 1,023 automatically graded problems. The six new tasks have a separate practice section and are not inserted into the old 1,017 practice_catalog rows. Monaco is packaged via the existing build script. It has syntax highlighting/basic suggestions, not an IDE-grade Java language server.
- Existing accounts and password hashes, session format, lesson IDs, progress, XP, notes, quiz/coding attempts remain in the original schema. V12 adds verified identity tickets and per-account workspace state, including bookmarks, review checkpoints, project milestones, evidence drafts, preferences. Canonical lesson completions and bookmarks update the existing tables. Old users are grandfathered as verified so they can continue signing in; new email accounts require verification. Optional Google/GitHub OAuth and Resend mail flows are implemented and require credentials. No automatic identity merge by matching an email; use existing email accounts until a verified linking workflow is built.
- Existing community, AI tutor, news/video refresh and runner APIs are retained. New UI reads real feeds, notes and moderation status; evidence is pending/self-reported, not certification. Existing portfolio sharing and detailed account tools remain under /workspace. Backend content endpoint requires auth; protected authored content is not delivered in the guest JSON. A public source repository naturally makes authored source content visible to repository visitors; this access policy is an application UX/API policy, not a paywall or exam security boundary.

## Existing production database checked (read-only)

On December 18, 2026 I queried the connected Neon project icy-math-49079228, branch br-spring-feather-aqej9zqu, database neondb. All applied Flyway migrations 1–11 were successful. Computed Flyway-style line CRC32 values of every packaged V1–V11 match the actual recorded values:

| Migration | Existing checksum |
|---|---:|
| V1 | -960528095 |
| V2 | 71819926 |
| V3 | 1857088724 |
| V4 | -1639916799 |
| V5 | -1760552543 |
| V6 | 87857721 |
| V7 | 1042087497 |
| V8 | -397102681 |
| V9 | -676935503 |
| V10 | -1234923193 |
| V11 | 1167942750 |

The branch contained 198 lessons, 1,017 practice catalog rows, 24 coding problems, zero users and zero progress rows at read time. That does not establish that Render points to this exact branch; check its existing DATABASE_URL host in your private Render dashboard. Local Docker data and any other Neon branch are separate. Do not use these counts as an excuse to reset a database. V12 and V13 are **the only new migrations**. They have not been run against this branch. No production database write, branch creation, deployment, pushed commit, or secret retrieval was performed.

## A. First validate locally (do not overwrite your working projects)

1. Extract the zip to a new folder, for example ~/Downloads/Java-Academy-v6. The extracted folder is Java-Academy.
2. Use Docker Desktop. Start Docker, open Terminal, cd into extracted Java-Academy, then copy the example environment file.

```bash
cd ~/Downloads/Java-Academy-v6/Java-Academy
cp .env.example .env
docker compose -p java-academy-v6-test up -d --build
docker compose -p java-academy-v6-test ps
docker compose -p java-academy-v6-test logs -f backend
```

Use that separate project name so the old Compose volume is not reused; stop your old local containers first if localhost ports 3000,8080,5433 are occupied. Do not use docker compose down -v against your old project. The new database initially has no accounts. For a disposable test DB ONLY (not any Neon branch), you may seed a test account:

```bash
docker compose -p java-academy-v6-test exec -T postgres psql -U academy -d academy -v ON_ERROR_STOP=1 < java-academy-backend/scripts/v6_ci_seed.sql
```

Sign in as v6-ci-one@example.test with LocalTestPass123! **Never seed these predictable test accounts in public databases.** Alternatively configure real mail/OAuth for local registration. Existing email accounts remain sign-in compatible.

Open http://localhost:3000 and verify the home, four lessons, protected clicks, real login, progress, Bug Hunter → related topic → Back, search/filter return, DSA animation unmute, notes, account and logout.

```bash
curl -fsS http://localhost:8080/actuator/health
docker compose -p java-academy-v6-test exec postgres psql -U academy -d academy -c "SELECT installed_rank,version,description,success FROM flyway_schema_history ORDER BY installed_rank;"
python3 java-academy-backend/scripts/v6_smoke.py
```

Expected V1–V13 successful; health UP. Backend CI also executes the new live integration smoke against a disposable PostgreSQL service. Run backend Maven verify and frontend npm ci / npm run typecheck / npm run build if installed. From frontend, npm run test:runtime uses the sibling backend content fixture; run it in the extracted combined directory. It is a simulated DOM+HTTP test, not live auth.

### Mandatory upgrade rehearsal

In Neon select your existing project and the actual branch Render uses. From that branch create a temporary staging child (e.g. v6-upgrade-check), subject to plan limits. Copy its **direct** connection details into a temporary local or staging backend environment; do not change your production Render configuration. Use the same migration files and application, and verify Flyway upgrades only V12 and V13. Test accounts and progress in staging only. Keep credentials in environment variables, never logs/files committed to Git. Prefer direct connection for migration; app traffic may use a pooled connection if you configure separate direct Flyway credentials. For this deployment use the existing direct JDBC database URL if it already works.

If you have real learner data, create an export/dump stored privately and retain an upgrade checkpoint. Check the Neon restore window and available storage/branch quotas. A branch is not a permanent external backup. Don't copy or export personal data into the repository.

## B. GitHub update (preserve existing Git history)

Verify the Git repository URLs shown under Render service settings and Vercel project settings. The earlier repo names were:
- https://github.com/thoomyashwanthreddy/java-academy-backend
- https://github.com/thoomyashwanthreddy/java-academy-frontend

If your repos were recreated with different names, replace the URLs below with the actual linked repos. Clone the existing repositories into a new directory. Adjust SOURCE to the real extracted folder. Do NOT create new repos or force push unless you explicitly intend to replace repository history.

```bash
SOURCE="$HOME/Downloads/Java-Academy-v6/Java-Academy"
mkdir -p ~/java-academy-v6-deploy
cd ~/java-academy-v6-deploy
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git
```

If production deploys from main, create release branches. If a different branch is configured, branch from that branch instead.

```bash
cd ~/java-academy-v6-deploy/java-academy-backend
git switch main
git pull --ff-only
git switch -c release/v6.0.1
rsync -av --exclude='.git/' --exclude='.env' --exclude='.env.*' --exclude='target/' --exclude='*.log' "$SOURCE/java-academy-backend/" ./
git diff -- src/main/resources/db/migration
git status --short
```

Confirm migration diff contains **only additions V12 and V13**. The packaged V1–V11 match the observed Neon checksums. If your clone differs, stop, inspect the migration history and ensure the exact already-applied files are used. Never run flyway clean or repair to force through a checksum mismatch. Do not accidentally include credential files, keys or backups.

```bash
git add -A
git diff --cached --stat
git commit -m "Release Java Academy v6.0.1 backend"
git push -u origin release/v6.0.1
```

Frontend:

```bash
cd ~/java-academy-v6-deploy/java-academy-frontend
git switch main
git pull --ff-only
git switch -c release/v6.0.1
rsync -av --exclude='.git/' --exclude='.env' --exclude='.env.*' --exclude='node_modules/' --exclude='.next/' --exclude='public/monaco/' --exclude='*.log' "$SOURCE/java-academy-frontend/" ./
git status --short
git add -A
git diff --cached --stat
git commit -m "Release Java Academy v6.0.1 frontend"
git push -u origin release/v6.0.1
```

Review the pull requests on GitHub; wait for the backend and frontend Actions checks to pass. **Do not merge to the public production branch until local and staging upgrade tests pass.** In Render and Vercel, temporarily turn off automatic production deploys if necessary so the backend can be deployed first. Vercel preview environment may use a staging API rather than your live backend. Never set a preview origin wildcard in backend CORS.

## C. Neon production — Flyway updates it automatically

Keep the current production project and branch. You do not manually execute V12/V13 in the Neon SQL editor. After the verified backend is deployed using the current production connection, Flyway applies V12/V13 automatically and validates V1–V11.

Before deployment, open Neon SQL Editor, select the target database and run READ-ONLY:

```sql
SELECT installed_rank,version,description,checksum,success
FROM flyway_schema_history ORDER BY installed_rank;
SELECT count(*) FROM users;
SELECT count(*) FROM lesson_progress;
SELECT count(*) FROM practice_catalog;
SELECT count(*) FROM coding_problems;
```

After backend starts, run:

```sql
SELECT installed_rank,version,description,checksum,success
FROM flyway_schema_history ORDER BY installed_rank;
SELECT to_regclass('public.academy_workspace_state'),
       to_regclass('public.academy_identity'),
       to_regclass('public.academy_auth_ticket');
SELECT count(*) FROM coding_problems;
SELECT count(*) FROM coding_tests WHERE problem_id LIKE 'v6-%';
SELECT count(*) FROM practice_catalog;
SELECT count(*) FROM users;
SELECT count(*) FROM lesson_progress;
```

Expected V12 and V13 successful; new tables present; coding_problems 30, 24 new coding_tests rows, practice_catalog still 1,017, preexisting user/progress records remain. Users and progress counts may naturally increase with activity. Do not drop tables, reset the database, change branch defaults or restore snapshots automatically. If schema upgrade fails, stop deployments and investigate actual error; transactional Flyway migrations are intended to prevent partially applied migrations, but verify state rather than assume.

## D. Render backend production deploy

Use the existing Render backend service (previous URL https://java-academy-backend.onrender.com), Docker runtime, correct GitHub repo and production branch. Do not create another service unless you deliberately want staging. Keep existing working database credentials and SSL configuration. The recommended direct JDBC format is jdbc:postgresql://<NEON_DIRECT_HOST>/neondb?sslmode=require. Do not paste passwords into the URL if using separate DATABASE_USERNAME and DATABASE_PASSWORD. Never paste a postgres:// URI into DATABASE_URL without converting to JDBC. The password comes from Neon connection details in your own dashboard, not ChatGPT.

### Required Render environment
| Key | Value |
|---|---|
| DATABASE_URL | existing working JDBC URL with SSL |
| DATABASE_USERNAME | existing Neon role (check exact spelling) |
| DATABASE_PASSWORD | existing private password |
| FRONTEND_ORIGIN | https://java-academy-theta.vercel.app |
| PUBLIC_FRONTEND_URL | https://java-academy-theta.vercel.app |
| PUBLIC_BACKEND_URL | https://java-academy-backend.onrender.com |

Do not change working SERVER_PORT unless needed; default reads Render PORT if set, otherwise 8080. Configure HTTP health check path /actuator/health. No secrets on Vercel. For optional sign-up and sign-in:
| Key | Purpose |
|---|---|
| RESEND_API_KEY | Resend API credential, server only |
| VERIFICATION_FROM | approved Resend sender, e.g. Java Academy <learning@your-verified-domain> |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | Google OAuth web client |
| GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET | GitHub OAuth app |
| OPENAI_API_KEY, OPENAI_MODEL | optional AI provider |
| AI_ALT_API_KEY, AI_ALT_BASE_URL, AI_ALT_MODEL, AI_ALT_NAME | optional alternative |
| JUDGE0_URL, JUDGE0_TOKEN, JUDGE0_JAVA_LANGUAGE_IDS | private isolated code execution instance |
| CONTENT_BOT_ENABLED, YOUTUBE_API_KEY | scheduled news/video discovery (optional and subject to quotas) |

Do not configure fake secrets. If mail is not configured, new email registration/password reset are deliberately disabled; existing verified/grandfathered email users can still log in. OAuth providers appear disabled until configured. To let new users sign up, configure and test at least one method. Use a verified sender domain for public email delivery, not a test-only sender; domain or mail provider costs may apply.

### OAuth provider setup
- Google Cloud console: configure OAuth consent screen and Web application OAuth client. Add authorized redirect URI https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/google/callback. Set public audience/publishing/verification requirements as applicable. Use exact redirect URI for the actual backend.
- GitHub: Settings → Developer settings → OAuth Apps → New OAuth App, homepage https://java-academy-theta.vercel.app and authorization callback https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/github/callback. Copy client ID/secret to Render only. For local or staging use separate credentials and exact callback/URLs.
- Existing accounts with the same provider email are intentionally not automatically linked. Continue to use existing email/password. A verified recovery email can reset a password. Test browser OAuth cookies, callback, exchange, replay rejection, signup verification and reset end-to-end.
- Provider endpoints referenced in source use official HTTPS endpoints. No secrets are bundled in the frontend. Actual external credential flows have not been exercised in this workspace.

### Runner and AI
Judge0 must be a separately isolated service. No untrusted Java is executed inside the Spring Boot API or the database. Configure only tested language IDs for installed Java versions. Run/grade reports an honest error when runner is unavailable. Free Vercel/Render/Neon hosting does not imply free secure runner/AI/email usage. Do not expose an unauthenticated Judge0 endpoint or host Docker socket. Apply resource and network isolation, request quotas, monitoring and abuse testing. This archive includes the adapter and test cases, not a running isolated cluster. Existing AI usage limits remain in effect; use consent and never enter confidential employer/client code.

Deploy backend after GitHub CI succeeds and staging verification passes. Merge backend PR to the production branch, then Render service → Manual Deploy → Deploy latest commit (or allow configured auto-deploy). Monitor build and startup logs: Docker compiles/tests Maven, Flyway applies V12/V13, application starts. Confirm:
```bash
curl -fsS https://java-academy-backend.onrender.com/actuator/health
curl -fsS https://java-academy-backend.onrender.com/api/v1/auth/v6/providers
curl -i https://java-academy-backend.onrender.com/api/v1/academy/v6/content
```
Health should be UP, providers reflects configuration, third returns 401 as an unauthenticated request. Check Neon queries above before frontend deploy.

## E. Vercel frontend production

Merge frontend PR only after backend is healthy. Existing Vercel project → Settings → Git: ensure existing repo and production branch. Framework preset Next.js, root directory repo root if separate frontend repo. Environment Variables for Production:

```
NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1
```

This public prefix is expected: the value is only a public API URL, not a secret. Never put DB password, mail, OAuth secret, Judge0 token or AI API key in a NEXT_PUBLIC variable. Environment settings apply to new builds. Use Deployments → Redeploy (or automatic production deploy on merge). Verify the new deployment is promoted to the existing https://java-academy-theta.vercel.app/ production domain. No new domain purchase is required to keep using your current platform URL.

## F. Public smoke checklist before showcasing

1. Incognito: homepage immediately accessible, four samples fully accessible, external official resource links public. Other course/practice/career links immediately open sign-in. Protected content endpoint sends 401 without session.
2. Sign in existing user. Complete and bookmark a topic. Reload and confirm persisted progress. Two different accounts cannot see each other's notes, saved topics or project work. Sign out, test browser Back and cannot reopen protected content.
3. Bug Hunter → check answer → Review related topic → Back; answer and scroll restored. Practice filter/pagination, notes, and visual step restore. Browser Forward works. Direct lesson links navigate to a sensible parent if no visit history. Try narrow screen and keyboard only.
4. Audio: unmute, choose voice, change speed/volume, navigate away while playing; no overlapping speech, captions still work, audio stays paused on Back.
5. If configured: register with a brand-new email, verify link and login; check expired/used tickets, reset password and revoked sessions; test Google, GitHub, existing-email conflicts, opted-out account flow.
6. If configured: run and grade existing challenge and v6-rolling; intentional compiler error, wrong result, infinite loop timeout, empty test, hidden test behavior. Confirm isolation and quota. Test tutor provider, no-key fallback, moderation pending state and data export.
7. User/profile/account security settings, public opt-in portfolio, community feed and weekly digest from the full workspace. Confirm current route returned when reopening main academy.
8. View Render logs, Neon migration entries, Vercel deployment logs and check responsive layout. Disable or remove test accounts from staging only when done.

## Rollback strategy

If frontend issues occur, use Vercel prior production deployment rollback; do not roll back the DB to remove additive tables. If backend startup fails, use last known compatible backend commit only after assessing whether its registration and other behavior is appropriate against the upgraded schema; rollback code may have incompatible auth defaults (new email_verified default false), so treat auth as maintenance until fixed. Preserve the database and migration history, consult logs and fix forward with another migration. Do not restore an old database snapshot without accounting for newly written user data and coordinating downtime. No forced git push; revert commits or promote prior verified deployment. Keep staging and DB export private.

## Test evidence and honest gaps

PASS: final Next.js TypeScript/production build; runtime smoke groups with mock HTTP and DOM for guest+protected learning, exact navigation return, 1,118 edition lesson and 1,017 existing challenge renders, extra pages, API completion/bookmarks and logout. Baseline design tested 47 modeled groups and 2,307 route targets. PASS: six new Java 21 reference solutions, 24 cases through Java source launcher (not Judge0 integration). PASS: actual Neon read-only 11 migration checksums match. The actual backend Maven executable, local PostgreSQL, Docker and Chromium are unavailable in this workspace: backend compilation, V12/V13 upgrade execution, API CI, actual OAuth/mail, Judge0, native-browser accessibility/mobile and real narration remain unverified. The CI and staging gates are required; do not label this production-ready before they pass. The main view is a React-mounted legacy-compatible JS rendering layer, not all-React component refactoring. The old advanced React workspace is included for existing functionality and not every legacy screen has the new history restoration semantics. The supplementary Python and JS/TS tracks are starter curricula, not runnable complete courses. Systems simulations are pedagogical estimates; portfolio verification remains a pending evidence workflow without reviewer console; moderation uses existing SQL/admin process; company reports require verified links and human review. Full bank automatic grading, rich per-topic custom traces, Java language-server completions, provider account linking, secure cookie/BFF session architecture, production integration/security load testing and content editorial audits remain future work. No claim all previously proposed features are complete to production standard.

Sources for platform-specific setup:
- Render Docker: https://render.com/docs/docker
- Render health checks: https://render.com/docs/health-checks
- Render environment variables: https://render.com/docs/configure-environment-variables
- Vercel environments: https://vercel.com/docs/deployments/environments
- Vercel env vars: https://vercel.com/docs/environment-variables/managing-environment-variables
- Neon branching: https://neon.com/branching
- Google OAuth: https://developers.google.com/identity/protocols/oauth2/web-server
- GitHub OAuth app: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app
