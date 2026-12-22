# Java Brew 7.0.0 — consolidated release candidate and deployment
December 20, 2026

## What this release adds
- Engineering Atlas: eight curated engineering lanes, linked lessons and 13 original field guides with acceptance criteria and primary references.
- Six interactive, deterministic incident simulations: retained heap, connection pools, retry amplification, transaction races, rollout gates and cache load.
- Authenticated evidence: reading completion, latest quiz scores, due reviews, distinct attempted/passed coding problems. Real due-question flow. No invented mastery score.
- Six additional original Java 21 problems, each with 2 visible and 2 held-out cases. 1,017 original practice entries remain intact (993 guided, 24 runner-linked); the separate 12 additional Java 21 tasks are runner-linked. 36 runner-linked total, not 1,029 automatically graded tasks. Fix additional challenge route ID, draft restoration, and grading output. Shared runner budget preflight checks all cases; concurrent usage can still exhaust the budget during a submission.
- Editorial: 11 allowlisted official release repositories, private release-note evidence, collection status, draft save, corrections, revision history, optional reviewer-triggered AI suggestions (default disabled; 3/day). Human approval is required. No autonomous curriculum edits. Owner community moderation for pending and reported visible posts.
- Preserve coffee-cup branding, dark/light theme, public learning, authentication, six edition paths, narrated lessons, DSA, system design, interviews, notebook, projects, existing PWA and previously published articles. Mobile-responsive new surfaces. V19/V20 only, original V1–V18 verified byte-identical.
- Updated CI, configurable local host ports, versioned assets and PWA cache. Existing Vercel URL unchanged.

## 1. Validate locally before touching GitHub
Extract the ZIP into `~/Downloads/Java-Brew-v7` (the ZIP contains one `Java-Brew/` folder). Use a **new Docker project**, alternate ports, and the local disposable database. Keep the old project and its volumes.

```sh
cd "$HOME/Downloads/Java-Brew-v7/Java-Brew"
cp -n .env.example .env
docker ps --format 'table {{.Names}}\t{{.Ports}}'
```

Open the new `.env` in your editor and set these values (replace existing entries, do not duplicate):
```dotenv
POSTGRES_HOST_PORT=5434
BACKEND_HOST_PORT=8081
FRONTEND_HOST_PORT=3001
FRONTEND_ORIGIN=http://localhost:3001,http://127.0.0.1:3001
PUBLIC_FRONTEND_URL=http://localhost:3001
PUBLIC_BACKEND_URL=http://localhost:8081
NEXT_PUBLIC_API_BASE_URL=http://localhost:8081/api/v1
CONTENT_BOT_ENABLED=false
EDITORIAL_AI_ENABLED=false
GUEST_RUN_ENABLED=false
```
Use the provided local database credentials; no Neon connection in this Compose test. Pick different free ports if these are occupied; change all matching URL/origin variables. Do not share production JDoodle credentials with test runs unless willing to use the same vendor quota; leave local runner credentials blank for initial startup.

```sh
docker compose -p java-brew-v7-test up -d --build
docker compose -p java-brew-v7-test ps -a
docker compose -p java-brew-v7-test logs --tail=100 backend
curl -fsS http://localhost:8081/actuator/health
docker compose -p java-brew-v7-test exec -T postgres psql -U academy -d academy -c "SELECT installed_rank,version,description,success FROM flyway_schema_history ORDER BY installed_rank;"
```
Wait for backend startup, then repeat health. Check **all three services** are Up, database healthy, migrations 1–20 successful. A health response from another container is not proof; use port 8081. If a service is Created or Exited, read its logs. `postgres` stays on internal port 5432 for the backend, regardless of the host port. Never run `down -v`, Flyway clean/repair, or change migration checksums to bypass validation.

Open:
- http://localhost:3001/#home
- http://localhost:3001/#atlas
- http://localhost:3001/#field-guides
- http://localhost:3001/#incident/retry
- http://localhost:3001/#challenge-preview/idempotent-total
- http://localhost:3001/#insights (sign-in required)
- http://localhost:3001/#revision (sign-in required)
- http://localhost:3001/#journal
- http://localhost:3001/#editorial (configured reviewer only)
- http://localhost:3001/#install

Stop only the new local test: `docker compose -p java-brew-v7-test stop`.

## 2. Push both repositories — keep existing history
Use a fresh clone, not the unpacked folder as your Git working tree. If the directory already exists, choose another empty deployment directory. If either clone or branch command fails, stop and resolve it; do not run subsequent rsync commands from the wrong folder. Confirm that you own the repo and main has v6.3; back up any production-only modifications and retain them. No forced pushes, no `--delete`, no secrets.

```sh
SOURCE="$HOME/Downloads/Java-Brew-v7/Java-Brew"
DEPLOY="$HOME/java-brew-v7-deploy"
test -f "$SOURCE/java-academy-backend/src/main/resources/db/migration/V20__v7_coding_challenges.sql"
test -f "$SOURCE/java-academy-frontend/scripts/v7-content.json"
mkdir -p "$DEPLOY"
cd "$DEPLOY"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git
cd "$DEPLOY/java-academy-backend"
git switch main
git pull --ff-only
git switch -c release/v7.0.0
rsync -av --exclude='.git' --exclude='.env' --exclude='target' --exclude='__pycache__' "$SOURCE/java-academy-backend/" ./
git status --short
git diff --stat
ls src/main/resources/db/migration/V{19,20}*.sql
git add -A
git diff --cached --stat
git commit -m "Release Java Brew 7.0.0 engineering and editorial"
git push -u origin release/v7.0.0

cd "$DEPLOY/java-academy-frontend"
git switch main
git pull --ff-only
git switch -c release/v7.0.0
rsync -av --exclude='.git' --exclude='.env' --exclude='.env.local' --exclude='node_modules' --exclude='.next' --exclude='tsconfig.tsbuildinfo' --exclude='monaco' "$SOURCE/java-academy-frontend/" ./
git status --short
git diff --stat
git add -A
git diff --cached --stat
git commit -m "Release Java Brew 7.0.0 learning experience"
git push -u origin release/v7.0.0
```

Create PRs:
- https://github.com/thoomyashwanthreddy/java-academy-backend/compare/main...release/v7.0.0
- https://github.com/thoomyashwanthreddy/java-academy-frontend/compare/main...release/v7.0.0

Both CI workflows must pass before merging. The backend CI executes Maven + disposable PostgreSQL, including V7 auth/evidence/editorial/moderation checks; provider doubles are not live services. Frontend CI builds and exercises real Chromium with mocked HTTP where appropriate. If a PR shows zero changes, check `pwd`, source file paths, `git status`, `git log --oneline -3`, and branch before moving forward.

## 3. Neon preservation and Render deploy
Before upgrading production, create a Neon branch from the current production branch (within your plan's limits) or take a verified backup. Use a separate disposable/staging backend to validate the upgrade on that branch, with editorial scheduler, email and vendor execution disabled. Do not connect CI to production. Existing articles and learner accounts must remain. Do not paste passwords or URLs containing credentials in GitHub, logs, or chat.

In Neon SQL Editor on the correct branch, take a count-only baseline and repeat after deployment:
```sql
SELECT installed_rank,version,description,success FROM flyway_schema_history ORDER BY installed_rank;
SELECT count(*) AS learners FROM users;
SELECT count(*) AS progress_rows FROM lesson_progress;
SELECT status,count(*) FROM editorial_articles GROUP BY status;
SELECT count(*) AS v7_coding_problems FROM coding_problems WHERE id LIKE 'v7-%';
```
After upgrade expect V19 and V20 successful; 6 V7 coding problems. Verify the existing published article is visible and accounts can still sign in. Normal concurrent user/editor activity can affect counts.

Merge backend PR first and deploy the backend main commit on Render. Retain existing working env variables: DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD, FRONTEND_ORIGIN, PUBLIC_FRONTEND_URL, PUBLIC_BACKEND_URL, OAuth, mail, EDITORIAL_REVIEWER_ID, EDITORIAL_JOB_SECRET and JDoodle. **No Neon env reset or data deletion.** Make sure build references 7.0.0. Existing backend URL:
```sh
curl -fsS https://java-academy-backend.onrender.com/actuator/health
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/runtimes
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/journal
```
Use a browser to check frontend/API availability; Render free cold starts can delay responses. Keep 21:5 if that is your proven JDoodle version mapping; only add mappings individually after verifying actual JDK version. Suggested conservative free configuration:
```dotenv
CODE_RUNNER_PROVIDER=jdoodle
JDOODLE_JAVA_VERSION_IDS=21:5
JDOODLE_DAILY_LIMIT=15
RUN_DAILY_LIMIT=5
GUEST_RUN_ENABLED=false
EDITORIAL_AI_ENABLED=false
EDITORIAL_AI_PROVIDER=primary
```
Your existing vendor account limits govern; these are app caps, not a guarantee of available vendor capacity. A full new grading request consumes 4 of the execution credits. Ensure keys remain on Render only. No extra paid API or background AI enabled.

## 4. Vercel
After the backend deploy and migration checks succeed, merge frontend PR. Vercel production branch remains main. Existing `NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1` is public URL configuration, not a secret. Rebuild/redeploy if it changed. Public address remains https://java-academy-theta.vercel.app/#home. Verify version and new features using a fresh/private window; refresh stale assets as needed. Test both OAuth methods, verified email signup, password reset, logout, protection of private routes, existing progress, quiz, due review, one JDoodle run, and editorial approval. This is the final acceptance gate.

## 5. Editorial operation
Keep working GitHub variable EDITORIAL_API set to backend base URL and repository secret EDITORIAL_JOB_SECRET equal to backend value. Backend CONTENT_BOT_ENABLED=true for collection; existing schedule and manual dispatch continue. For the GitHub workflow, scheduled runs produce an inventory artifact, then invoke the secured backend refresh route, which collects official release metadata and inserts review candidates (deduplicated). In the site's reviewer workspace, view source evidence, check source, save draft, publish, correct, retract. Check status and last-success; open workflow log on failure. The automated inventory identifies review gaps; it does not edit topics or validate every external link. Optional suggestion uses a configured OpenAI-compatible server-side provider only on explicit reviewer action; may incur charges, so keep disabled unless you decide otherwise. Community moderation is in the same owner workspace. Never publish credentials, private notes, or unverified material.

## 6. Publication
Web and PWA: install using browser or iPhone Safari Share > Add to Home Screen. Offline pack only contains selected public reading, not full learning, execution or profile sync. No Windows/iOS Store app submitted, signed or approved in this package. No store fee, domain purchase, or paid provider authorized. Native app stores require additional packaging, review, policies and possibly enrollment/fees; use installable web app as free-first distribution. Dedicated domain can be connected later (requires registration/DNS and updated OAuth URLs, origins, verification links).

## 7. Release gates and rollback
This is a consolidated candidate, not a guarantee of production readiness. See test report. Test the staging migration, retain backup and last stable image/commit, keep V19/V20 on production once applied. If a new feature fails, disable it or revert application code **only with forward-compatible migration files**; do not remove already-applied migration scripts or overwrite production DB. If Render free resources or JDoodle quota become insufficient, show a truthful unavailable state; no unsandboxed fallback.
