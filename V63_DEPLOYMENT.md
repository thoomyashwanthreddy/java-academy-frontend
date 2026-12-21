# Java Brew v6.3.0 — Priority 3 release candidate

## Scope
Full source for both existing repositories, retaining all features and IDs from 6.2.1.
- Thirty original engineering case studies, tradeoffs and prompts; thirty additional DB-backed questions. Existing 198 topics, 1,017 practice entries, 24 runner-linked bank entries and six additional DSA exercises remain. Not a new bank of auto-graded problems.
- Brew Journal: source metadata collected by the existing allowlisted release scraper; new private draft queue, explicit reviewer publication/rejection/retraction, immutable decision history and optimistic revision guard. No AI key required. Draft body is a review template, not an AI-generated verified article. The editorial inventory flags missing review dates/references; does not fetch/verify every reference, modify lessons, or auto-publish.
- Homepage Journal and Install links; free PWA installation; offline reading pack contains only thirty public article bodies. Service worker now registered on home in production. Offline code execution, auth and synced progress are not supported.
- V17/V18 additive only. V1–V16 original bytes verified. No production accounts, DBs, repositories or DNS touched.

## Local validation (macOS)
Unzip into a new folder, e.g. ~/Downloads/Java-Brew-v63/Java-Brew. Keep all old files and DB volumes. Stop existing local Java Brew containers on ports 3000/8080/5433 before running. Inspect rather than deleting volumes:
```sh
docker compose ls
docker ps --format 'table {{.Names}}\t{{.Ports}}'
# Stop ONLY the previous Java Brew Compose project using its actual compose file/project name.
cd "$HOME/Downloads/Java-Brew-v63/Java-Brew"
cp -n .env.example .env
docker compose -p java-brew-v63-test up -d --build
docker compose -p java-brew-v63-test ps -a
docker compose -p java-brew-v63-test logs --tail=100 backend
curl -fsS http://localhost:8080/actuator/health
docker compose -p java-brew-v63-test exec -T postgres psql -U academy -d academy -c "SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank;"
```
Expect migrations 17 and 18 to succeed. First startup can take time. Never use down -v, clean, repair or manual flyway history changes just to resolve an error. Preserve actual data. If local .env sets JDoodle keys also used in production, local runs consume the same vendor quota; use a separate test key or leave local compute disabled.
- http://localhost:3000/#home
- http://localhost:3000/#lesson/21/collections (new Production case study)
- http://localhost:3000/#journal
- http://localhost:3000/#install
- http://localhost:3000/offline.html
- Validate guest quiz, login, progress, previous navigation and existing JDoodle run with a registered account.
- Test offline only after a production build is served and its service worker has installed; browser developer tools Network Offline; open /offline.html. Not using actual production accounts in tests.
- To stop safely: `docker compose -p java-brew-v63-test stop`.

## Existing GitHub repos
Use a fresh clone of each existing repository into a separate deployment directory. Never git init in the downloaded combined directory; never force-push. Run these after local checks, substituting the actual unpacked SOURCE path. If a branch already exists, inspect before selecting a different branch name. Review all changes, especially migrations and workflow. Keep .env files private.

```sh
SOURCE="$HOME/Downloads/Java-Brew-v63/Java-Brew"
mkdir -p "$HOME/java-brew-v63-deploy"
cd "$HOME/java-brew-v63-deploy"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git

cd "$HOME/java-brew-v63-deploy/java-academy-backend"
git switch main
git pull --ff-only
git switch -c release/v6.3.0
rsync -av --exclude='.git' --exclude='.env' --exclude='target' "$SOURCE/java-academy-backend/" ./
git status --short
git diff --stat
ls src/main/resources/db/migration/V1[678]*.sql
git add -A
git diff --cached --stat
git commit -m "Release Java Brew v6.3.0 editorial and curriculum"
git push -u origin release/v6.3.0

cd "$HOME/java-brew-v63-deploy/java-academy-frontend"
git switch main
git pull --ff-only
git switch -c release/v6.3.0
rsync -av --exclude='.git' --exclude='.env' --exclude='.env.local' --exclude='node_modules' --exclude='.next' --exclude='tsconfig.tsbuildinfo' "$SOURCE/java-academy-frontend/" ./
git status --short
git diff --stat
git add -A
git diff --cached --stat
git commit -m "Release Java Brew v6.3.0 journal and PWA"
git push -u origin release/v6.3.0
```
Open PRs against main in each repo. CI must pass. Before merging backend, use a Neon branch from production (or a backup restore) in a separate staging backend environment; verify V17/V18 upgrade, existing data and account flows. Do not point the test CI at production. Compare previous migration checksums; no edited V1–V16. Merge backend first, deploy Render and confirm the API; then merge frontend and deploy Vercel. If CI fails, do not merge. Rollback needs a compatible app image that understands V17/V18: keep new migration files and disable editorial job if needed; don't delete applied migrations.

## Render, Neon, Vercel
Keep existing DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD, OAuth, CORS, mail, JDoodle variables unchanged. For registered-only Java 21 free runner keep CODE_RUNNER_PROVIDER=jdoodle, JDOODLE_JAVA_VERSION_IDS=21:5, RUN_DAILY_LIMIT=5, JDOODLE_DAILY_LIMIT=15, GUEST_RUN_ENABLED=false. Do not put secrets in NEXT_PUBLIC_ variables.
After backend deployment on the correct Neon branch use SQL Editor:
```sql
SELECT installed_rank, version, description, success
FROM flyway_schema_history ORDER BY installed_rank;
SELECT status,count(*) FROM editorial_articles GROUP BY status;
```
Confirm stable user/progress counts before/after migration in staging (allow for ordinary user activity). Never copy production learner details into Git. Vercel retains NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1. Verify the public catalog and health:
```sh
curl -fsS https://java-academy-backend.onrender.com/actuator/health
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/journal
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/runtimes
```
Empty journal array is expected before approval; raw upstream releases are no longer published automatically.

## Activate your editorial agent
1. Sign in to the deployed app as the owner using an existing verified account. In Neon SQL Editor on the right database, find only your account UUID via SELECT id FROM users WHERE email='your-own-registered-email'; do not share output publicly.
2. In Render environment add EDITORIAL_REVIEWER_ID with that UUID. It is an authorization allowlist, not a password. Add CONTENT_BOT_ENABLED=true. Generate a random secret locally with `openssl rand -hex 32`; put the value in Render EDITORIAL_JOB_SECRET and GitHub backend repo Settings → Secrets and variables → Actions → New repository secret EDITORIAL_JOB_SECRET. Never include it in commands shared in chat or repository files. Use a different secret in staging.
3. GitHub backend repo Settings → Secrets and variables → Actions → Variables: create EDITORIAL_API pointing to https://java-academy-backend.onrender.com (no /api/v1). Only after testing and merging the workflow, open Actions → Daily editorial research → Run workflow. Workflow runs at 11:23 UTC daily on default branch when enabled. No workflow permissions to change source files. It triggers the bounded existing scraper, generates metadata-backed drafts and uploads a public-content-only curriculum inventory. Scheduled workflows can delay or stop on inactive public repos; monitor last successful run, re-enable if needed. Failed upstream requests do not produce invented articles.
4. Sign in as reviewer and visit /#editorial directly. Import collected sources if needed, then Refresh queue. Select draft; open primary source; write a meaningful original article (>=100 chars), remove placeholder and confirm publication. Other authenticated users receive 403. Reject unsuitable drafts and retract incorrect articles. Published item is visible at /#journal, no draft contents leak. Template does not generate technical prose; a validated AI provider/draft generation, article version correction workflow and richer source adapters are deferred.
5. For corrections in this version retract the article and supply a replacement through a future curated revision workflow. Audit history preserves previous decisions. Monitor GitHub Actions and Render logs. No continuous uptime guarantee.

## Free app distribution
- iPhone Safari: open deployed website, Share > Add to Home Screen > Open as Web App (when offered) > Add. No paid developer account required. Not an Apple App Store listing. iOS native distribution still requires Apple membership for normal public distribution. Free Apple account allows limited development/testing only.
- Windows Edge/Chrome: use browser-backed install; later register free eligible Microsoft developer account and package via PWABuilder. No store package submitted here.
- Native iOS Capacitor shell and Apple Sign In need proper implementation and device tests. Do not simply submit a website wrapper. 
- Domain: no purchase yet. Explore brandable names (javabrew.dev, javabrew.app, learnjavabrew.com), check actual availability, conflicts and renewal costs first. Add selected domain to Vercel, update DNS from Vercel instructions, set Render FRONTEND_ORIGIN and PUBLIC_FRONTEND_URL and update Google/GitHub OAuth approved origins/callback settings as appropriate before moving users. Keep Vercel address until verified.

## Production gates
Maven verify with real PostgreSQL and mocked external providers, browser Playwright on CI, staging migration, manual real registered JDoodle execution and actual OAuth, mobile Safari and Windows installed PWA, privacy/settings/deletion tests. Do not represent the candidate as final until these pass. Free JDoodle capacity stays limited.
