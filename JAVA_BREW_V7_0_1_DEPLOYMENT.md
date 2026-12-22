# Java Brew 7.0.1 — consolidated V7 release
**Date:** December 20, 2026. This is the same V7 product, with an incremented patch identifier to distinguish it from 7.0.0 and invalidate stale frontend assets. Treat it as a release candidate until the GitHub CI and staging checks pass.

## 1. Contents and preservation
The complete archive includes the two separate repositories, root Compose environment, three standalone capstone source projects and ZIP downloads, old docs for historical reference, and this guide. The current app is extended rather than replaced. The 13-module roadmap, six existing Java edition paths, foundation and DSA tracks, visual player, public navigation, account settings, practice bank, learner workspace, portfolio, editorial and community functionality remain. Existing V1–V20 SQL migration bytes match the prior V7 package. New migration V21 creates feedback, checkpoints and curriculum review tables with additive indexes. V22 inserts 18 original problems and 72 tests. Nothing deletes or rewrites existing learner progress. Verify the *deployed* repo's earlier migration checksums too; do not assume it is identical to the previous package.

## 2. Local first, without conflicting ports
Extract the archive into a fresh folder (e.g. ~/Downloads/Java-Brew-v7.0.1/Java-Brew). Adjust SOURCE below to your actual extracted folder. Do not overwrite your existing local folder or its .env. Start Docker Desktop on Mac ARM64. No Ubuntu VM or Judge0 install required to exercise the app; existing JDoodle configuration is optional.

```bash
SOURCE="$HOME/Downloads/Java-Brew-v7.0.1/Java-Brew"
cd "$SOURCE"
test -f compose.yaml
test -f java-academy-backend/src/main/resources/db/migration/V22__v7_expanded_coding_bank.sql
cp -n .env.example .env
docker ps --format 'table {{.Names}}\t{{.Ports}}'
```

Open the root .env and replace matching lines (do not duplicate):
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
Use local demo DB credentials from .env.example. Do not put Neon credentials in Compose. If any of these ports are occupied, choose alternate ports and update matching URLs and CORS. Keep the internal JDBC host postgres:5432. Use an independent local Compose project to avoid reading an older backend on port 8080.

```bash
docker compose -p java-brew-v701-test up -d --build
docker compose -p java-brew-v701-test ps -a
docker compose -p java-brew-v701-test logs --tail=100 backend
curl -fsS http://localhost:8081/actuator/health
docker compose -p java-brew-v701-test exec -T postgres psql -U academy -d academy -c "SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;"
```
Expect frontend and backend running; postgres healthy; health UP; migrations through 22 successful. Allow startup to complete; health from an unrelated container is not proof. If backend is Created/Exited, inspect logs with the same -p flag. If binding fails, inspect docker ps and move the host ports or intentionally stop only the known old project. Never use down -v or delete a volume.

Open http://localhost:3001/#home and:
- /#engineering-hub — clickable engineering journey map.
- /#masterclasses — 38 applied chapters (all 13 modules plus ecosystem).
- /#masterclass/http-idempotency — deeper study.
- /#capstones — three downloadable projects.
- /#capstone/inventory-api — architecture, commands, real source download, self-attested milestones.
- /#practice-new — 30 additional test-backed Java 21 challenges (filter by keyword/difficulty).
- /#lesson/21/rest-idempotency — linked masterclass, reviewed addenda and feedback.
- /#feedback — authenticated private submissions.
- /#review-center — authorized reviewer only.
- /#editorial and /#journal — existing article approvals and public articles.
- /#install — existing PWA instructions.

Test public lesson, browser Back, keyboard and phone layout, existing sign-in, save progress and logout, guest gating for execution and personal data, feedback and capstone checkboxes. Signed-in grading uses shared vendor quota; use few calls with real credentials, not a full test suite. Start capstone on its own port and DB (README in its download). Test spring capstone against disposable database only.

Stop just this local stack without deleting data:
```bash
docker compose -p java-brew-v701-test stop
```

## 3. GitHub: use clean clones to preserve history
Make sure the extracted folder contains the new files, not the earlier v7 archive. Use an empty deploy directory; if it exists choose another. Do not git init in the combined root. Back up production-only changes in each repository. Inspect the diff; resolve any conflicts rather than overwriting custom configuration blindly.

```bash
SOURCE="$HOME/Downloads/Java-Brew-v7.0.1/Java-Brew"
DEPLOY="$HOME/java-brew-v701-deploy"
mkdir -p "$DEPLOY"
cd "$DEPLOY"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git

cd "$DEPLOY/java-academy-backend"
git switch main
git pull --ff-only
git switch -c release/v7.0.1
rsync -av --exclude='.git' --exclude='.env' --exclude='.env.local' --exclude='target' --exclude='__pycache__' "$SOURCE/java-academy-backend/" ./
git status --short
git diff --stat
git diff --name-status origin/main -- src/main/resources/db/migration
ls src/main/resources/db/migration/V2{1,2}*.sql
```
Expected new migration files are V21 and V22 (V20 is also new if you are upgrading directly from V6.3). If an already-applied migration is *modified*, stop; preserve that deployed file and investigate checksum compatibility. Check for .env, tokens, private keys and proprietary code before staging. Do not push a secret.

```bash
git add -A
git diff --cached --stat
git commit -m "Release Java Brew 7.0.1 backend"
git push -u origin release/v7.0.1

cd "$DEPLOY/java-academy-frontend"
git switch main
git pull --ff-only
git switch -c release/v7.0.1
rsync -av --exclude='.git' --exclude='.env' --exclude='.env.local' --exclude='node_modules' --exclude='.next' --exclude='target' --exclude='__pycache__' --exclude='*.tsbuildinfo' --exclude='monaco' "$SOURCE/java-academy-frontend/" ./
git status --short
git diff --stat
ls public/projects
git add -A
git diff --cached --stat
git commit -m "Release Java Brew 7.0.1 frontend"
git push -u origin release/v7.0.1
```
Review both PRs:
- https://github.com/thoomyashwanthreddy/java-academy-backend/compare/main...release/v7.0.1
- https://github.com/thoomyashwanthreddy/java-academy-frontend/compare/main...release/v7.0.1

Wait for **Backend CI** (Maven, disposable PostgreSQL, old and new API smoke, V20→V22 migration retention) and **Frontend CI** (TypeScript, runtime regression, Next build, browser tests, capstone tests). If any fails, do not merge; share exact failing step and logs with secrets redacted. A local frontend build alone does not prove a safe deployment.

## 4. Neon → Render → Vercel
Before merge or Render deployment:
- Neon project icy-math-49079228, verify the branch and database actually used by your production Render service. The previously connected branch was br-spring-feather-aqej9zqu; do not assume current production uses it.
- Create a recovery point/backup or staging branch if permitted by your plan. Verify restoration procedure independently. Do not paste connection strings or passwords.
- Read-only SQL in Neon SQL Editor:
```sql
SELECT current_database(), current_schema();
SELECT installed_rank, version, description, success
FROM flyway_schema_history ORDER BY installed_rank;
SELECT count(*) AS learners FROM users;
SELECT count(*) AS progress_rows FROM lesson_progress;
SELECT count(*) AS notes FROM lesson_notes;
```
Capture counts before/after; activity may change while live. No manual migration SQL, repair, clean, delete, or database replacement. Render Flyway runs migrations automatically. Test first on a separate staging connection if available; never allow local fixtures or smoke scripts to point to production.

Merge backend PR first after green CI. In Render open java-academy-backend → deploy main (auto-deploy or Manual Deploy latest commit). Keep existing DB credentials, Google/GitHub OAuth, mail, AI, JDoodle and editorial settings unchanged. Default resource settings are conservative: DB_POOL_MAX=5, DB_POOL_MIN=1, HTTP_MAX_THREADS=50, HTTP_ACCEPT_COUNT=50, HTTP_MAX_CONNECTIONS=200. Tune against actual capacity and metrics. Do not increase vendor daily limit without checking plan. Wait for successful migrations/Tomcat then:
```bash
curl -fsS https://java-academy-backend.onrender.com/actuator/health
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/lesson-updates/rest-idempotency
```
The second returns [] until reviewed updates exist.
In Neon:
```sql
SELECT version,description,success FROM flyway_schema_history WHERE version IN ('20','21','22') ORDER BY installed_rank;
SELECT count(*) FROM coding_problems WHERE id LIKE 'v7x-%';
SELECT count(*) FROM coding_tests WHERE problem_id LIKE 'v7x-%';
SELECT count(*) FROM curriculum_source_mapping;
```
Expected: successful versions 20,21,22; 18 added problems, 72 tests, 31 source mappings (assuming all retained canonical lessons present).

Then merge frontend PR; Vercel deploys the main branch. Preserve NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1 (public API base only; never expose credentials). Preserve backend FRONTEND_ORIGIN=https://java-academy-theta.vercel.app and corresponding public frontend/backend URLs. Validate deployed commit and footer 7.0.1, refresh or reopen the PWA if needed. Test at https://java-academy-theta.vercel.app/#engineering-hub. 
If backend deployment fails, inspect migration/connection logs and restore the prior **application artifact** only if compatible with new additive schema; database recovery may require reconciliation of post-backup learner writes. Never erase learner data to fix startup.

## 5. Daily curriculum and editorial workflow
Existing GitHub Actions Daily editorial research uses repository variable EDITORIAL_API (backend HTTPS root, no /api/v1) and repository secret EDITORIAL_JOB_SECRET (same as Render, never reveal), along with backend CONTENT_BOT_ENABLED=true. EDITORIAL_REVIEWER_ID remains your existing registered owner's UUID. Schedule remains the previous daily cron. The daily job inventories curriculum and collects allowlisted release sources using the authenticated internal endpoint. Existing article candidates remain private; now mapped lesson-update candidates are also deduplicated in V21. It does not edit canonical lesson text or publish without human approval. Feed timestamps/links/evidence are reviewed, not assumed correct. 
In production log in as reviewer → /#editorial → Curriculum & feedback review. Click Collect lesson candidates or use the daily workflow. Read source → draft original applicability notes (minimum 100 characters) → Save → Approve and publish. The public lesson's Check updates button retrieves approved text with source/revision. Corrections/retractions have saved revision history. A retry/repeated collection should not create duplicate candidates. Verify human-authored notes, exact JDK version, link and reproduction before publication. New source/topic mappings can be added through a future migration reviewed in Git.
At /#feedback learners submit private feedback after sign-in; reviewer sees queue, can mark Reviewed/Planned/Resolved and reply. Learner can delete own feedback and export via account. Do not put personal data into free-text submissions; do not advertise any reviews before real developers submit them.

## 6. Launch readiness
The PWA remains the no-extra-store-cost route: users can install from supported browsers on Windows and iOS via Add to Home Screen; it is not an App Store listing. No store account or paid service purchase is included. Keep public learning free and registered personalization. For broader public launch, first show green CI, verify all authentication providers, private access, quotas, actual live runner output, feedback flow, accessibility on real phones and production logs. Use a dedicated domain only after confirming name/trademark/domain availability and charges. Keep the site early access until monitored stability and independent learner feedback support broader claims.
