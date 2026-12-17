# Java Academy V5.2 — Run, upgrade and publish safely

Prepared for Yashwanth Reddy Thoom · December 17, 2026

## 1. What you are receiving

This is the complete consolidated source release candidate, not a patch-only bundle or design mockup. Use the two repository folders independently. It was based on the V4 source from our prior delivery, not a fresh checkout of the current remote repository heads. Review the Git diff before merging to retain any custom work you have added yourself.

```
Java-Academy/
  README.md
  .env.example
  compose.yaml
  docs/
    V5_2_RUN_AND_GIT_GUIDE.md
    V5_2_TEST_REPORT.md
    ... existing documentation and reference examples
  java-academy-backend/
    pom.xml
    Dockerfile
    .github/workflows/ci.yml
    content/
    scripts/
    src/main/java/com/academy/
      auth/ curriculum/ learning/ experience/ studio/ discovery/ common/
    src/main/resources/db/migration/
      V1__...sql through V10__...sql  (exactly unchanged)
      V11__v52_curriculum_practice.sql
    src/test/
  java-academy-frontend/
    package.json + package-lock.json
    Dockerfile
    next.config.ts
    src/app/
    src/components/
    src/lib/
    public/art/
    tests/
    .github/workflows/ci.yml
```

No database dump, real API keys, node_modules, .git directories or generated build directories are shipped. Generated Monaco assets are recreated by npm lifecycle scripts. Current backend artifact version is 5.2.0 and the Dockerfile matches it. The root Compose project intentionally retains the prior name and volume key; changing those can make an existing database appear empty.

### Feature totals

| Section | Count |
|---|---:|
| Modules | 13 |
| Topics retained from V4 | 111 |
| New reference topics | 87 |
| Topic records across all editions | 198 |
| Java editions | 6 |
| Challenges (all-editions filter) | 1,017 |
| Beginner / intermediate / advanced | 403 / 407 / 207 |
| Runner-backed coding problems | 24 (16 retained + 8 new) |
| Guided self-review/reference exercises | 993 |
| New runnable Java examples verified with Java 21 | 19 |
| System design cases / project guides / mock formats | 6 / 6 / 7 |

The Java edition filter describes feature availability and minimum language version, not the full compatibility matrix for every framework. Canonical example runtimes are shown explicitly. Java 27 is a released non-LTS edition (Oracle Java SE specifications: https://docs.oracle.com/javase/specs/); feature cards identify final, preview or incubator status, with OpenJDK JEP links. Configure an actual matching JDK 27 runner if you want Java 27 code execution. Preview features also require the matching preview compilation/run options in the sandbox; the app does not assume they are enabled.

A topic can belong to multiple editions, and learner progress stays linked to the original lesson UUID. Do not count duplicate edition memberships as new learning content. The bank's all-editions count is 1,017; earlier edition filters intentionally show fewer records.

## 2. Back up first — important for your existing learners

Do not drop the schema, delete a Docker volume, or edit old migration scripts. Make a local backup of any uncommitted code (not secrets), and back up the live database before starting the new backend. Check the database used by your actual running backend, not simply the default Postgres instance you see in pgAdmin.

### If using the original root Docker Compose deployment

Run from the OLD deployment's root directory (where compose.yaml lives):

```bash
docker compose ps
docker compose exec -T postgres pg_dump -U academy -d academy -Fc > academy-before-v52.dump
ls -lh academy-before-v52.dump
docker compose exec -T postgres psql -U academy -d academy -c 'SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;'
docker volume ls
```

Make sure the dump file is nonempty and preserve it somewhere secure. The database contains personal data; **do not commit it to public GitHub**. Record the existing Compose project name/volume and the database name/user. If your live Compose uses a different database or project, substitute that exact configuration. Stop old frontend/backend before starting the upgrade; leave the database volume in place.

### If using your locally installed Postgres (you previously used port 5432)

In a macOS Terminal, use the actual database/user from your old backend. The commands below assume database and user both named academy; change them if different.

```bash
pg_dump -h localhost -p 5432 -U academy -d academy -F c -f academy-before-v52.dump
pg_restore --list academy-before-v52.dump | head
psql -h localhost -p 5432 -U academy -d academy
```

In psql, or in pgAdmin Query Tool connected to the correct database:

```sql
SELECT current_database(), current_schema(), current_user;
SELECT to_regclass('public.flyway_schema_history');
SELECT installed_rank, version, description, success
FROM public.flyway_schema_history ORDER BY installed_rank;
SELECT count(*) FROM users;
SELECT count(*) FROM lessons;
SELECT count(*) FROM lesson_progress;
```

If the history table does not exist, you may have a Hibernate-created schema, may be querying the wrong database/schema, or have an older manually managed schema. **Stop before upgrading.** Do not enable automatic baseline-on-migrate or use ddl-auto=update to silence the problem. Compare schema and migrations with the actual old app, restore a copy into a disposable DB, and establish a correct migration baseline. This release cannot safely infer it from three table names.

For an existing Flyway-managed V4 database, V1–V10 must have succeeded. V1–V10 in this release are byte-for-byte identical to the prior V4 delivery; V11 is additive. If your repo has divergent historical migrations or checksum failures, investigate instead of running Flyway repair automatically. For staging use a restored backup, not the live database.

## 3. Run from this archive without touching GitHub (recommended first)

Extract the ZIP. Open Terminal and enter the extracted parent directory, for example:

```bash
cd ~/Downloads/Java-Academy
ls
```

### Option A — Docker (recommended)

Requirements: Docker Desktop, Docker Compose v2, adequate disk and memory. Close old app processes on ports 3000 and 8080. This Compose file uses PostgreSQL 17 in Docker, published to host port 5433 so a native instance on 5432 does not conflict.

For a **new** install:

```bash
cp .env.example .env
```

For an existing deployment, copy the old root .env file instead, and preserve the correct Compose name and volume. Do not overwrite the live password with the example. If you want to test against an isolated NEW database rather than reusing the old volume, use a unique project name, an alternate Postgres host port or stop the old Postgres service as needed, and verify that no live database is selected.

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

Press Ctrl+C to stop following logs (does not stop the service). Wait for Flyway to report V11 success and for the application to start. Then:

```bash
curl -fsS http://localhost:8080/actuator/health
curl -fsS http://localhost:8080/api/v1/public/practice-bank/stats
open http://localhost:3000
```

If the backend build fails, inspect `docker compose logs backend` and the reported Maven error, and do not alter prior migrations. The health URL should return UP when the backend starts and database is reachable. The stats response should contain 1017 and 24. Login with your existing account if you upgraded a V4 database, otherwise register a new local account.

Stop application services without deleting data:

```bash
docker compose stop
```

### Option B — run with native PostgreSQL / Maven / Node

Use Java **JDK** 21+, Maven 3.9+, Node.js 22+, npm and a PostgreSQL instance with the correct existing user/database and a backup. User code runtime editions are independent of the backend Java version.

Terminal 1:

```bash
cd ~/Downloads/Java-Academy/java-academy-backend
java -version
mvn -version
export DATABASE_URL=jdbc:postgresql://localhost:5432/academy
export DATABASE_USERNAME=academy
read -s DATABASE_PASSWORD; export DATABASE_PASSWORD; echo
export FRONTEND_ORIGIN=http://localhost:3000,http://127.0.0.1:3000
mvn -B verify
mvn spring-boot:run
```

Enter your actual database password when prompted. If PostgreSQL uses 5433 instead, change DATABASE_URL. Do not paste actual passwords or API keys into committed files.

Terminal 2:

```bash
cd ~/Downloads/Java-Academy/java-academy-frontend
node -v
npm ci
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1 in .env.local
npm run dev
```

Open localhost:3000. For optimized production-mode frontend: `npm run build && npm run start`. Development reload requires browser refresh after changing environment values; the production frontend embeds NEXT_PUBLIC_API_BASE_URL at build time.

### Registration / CORS

In DevTools Network, verify the POST goes to http://localhost:8080/api/v1/auth/register and its OPTIONS request is allowed. The default backend allows localhost:3000 and 127.0.0.1:3000, not arbitrary origins. Ensure no other frontend server is unintentionally using port 3001, and both services are running. If you use a different port or hostname, set the precise FRONTEND_ORIGIN and rebuild/restart as appropriate. Do not disable CORS or use wildcard origins to bypass a configuration error.

## 4. Verify the migration and data

After startup on the correct database:

```sql
SELECT installed_rank,version,description,success
FROM flyway_schema_history ORDER BY installed_rank;

SELECT count(*) AS modules FROM modules;
SELECT count(*) AS topics FROM lesson_catalog_metadata;
SELECT version,count(*) AS lessons FROM edition_lessons_v52 GROUP BY version ORDER BY version;
SELECT count(*) AS challenges,
       count(coding_id) AS runner_backed,
       count(*)-count(coding_id) AS guided
FROM practice_catalog;
SELECT difficulty,count(*) FROM practice_catalog GROUP BY difficulty ORDER BY difficulty;
SELECT l.slug,count(DISTINCT p.difficulty) AS levels
FROM practice_catalog p JOIN lessons l ON l.id=p.lesson_id
GROUP BY l.slug HAVING count(DISTINCT p.difficulty) <> 3;
```

Expected: Flyway V11 success, 13 modules, 198 topic metadata rows, Java 27 with 198 compatible topics, 1,017 challenges, 24 runner-backed, 993 guided, and zero rows for the final query. Existing users, completed lessons, notes, XP, quiz attempts and coding attempts should remain. The compatible-edition view excludes topics introduced after a chosen edition without deleting historical data. Compare your pre-upgrade learner counts with the post-upgrade counts.

Test existing accounts and saved notes before merging or deploying publicly.

## 5. Preserve two GitHub repositories — safe replacement workflow

Your remote repositories:

- Backend: https://github.com/thoomyashwanthreddy/java-academy-backend
- Frontend: https://github.com/thoomyashwanthreddy/java-academy-frontend

Use fresh Git clones so you do not overwrite local uncommitted work. Review the current remote branches first with `git remote show origin`. The examples assume `main`; substitute your actual default branch if it is `master` or another branch. Ensure your GitHub credentials permit pushing.

Set the extracted source path:

```bash
export RELEASE="$HOME/Downloads/Java-Academy"
test -f "$RELEASE/java-academy-backend/pom.xml"
test -f "$RELEASE/java-academy-frontend/package.json"
mkdir -p "$HOME/academy-v52-upgrade"
cd "$HOME/academy-v52-upgrade"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git
```

### Backend replacement branch

```bash
cd "$HOME/academy-v52-upgrade/java-academy-backend"
git status --short
git branch -a
git switch main
git pull --ff-only origin main
git tag backup-before-v52-backend
git switch -c release/v5.2
```

Preview exactly what will change:

```bash
rsync -avhn --delete \
  --exclude='.git' --exclude='.env' --exclude='.env.*' \
  --exclude='target/' --exclude='*.dump' --exclude='*.log' \
  "$RELEASE/java-academy-backend/" ./
```

Check that the source and destination paths are correct and that you want to remove files shown as deleted. If you customized files after the V4 delivery, save them and merge the corresponding differences instead of blindly replacing them. When satisfied, execute the same command without `n` (dry-run):

```bash
rsync -avh --delete \
  --exclude='.git' --exclude='.env' --exclude='.env.*' \
  --exclude='target/' --exclude='*.dump' --exclude='*.log' \
  "$RELEASE/java-academy-backend/" ./
# The example environment file is safe to copy; real .env remains excluded.
test ! -f "$RELEASE/java-academy-backend/.env.example" || cp "$RELEASE/java-academy-backend/.env.example" .env.example
git status --short
git diff --stat
git diff -- src/main/resources/db/migration/
```

The migration diff must show the addition of V11 only if your remote is exactly V4; investigate any changed V1–V10 migration. If the remote is older than V4, it may legitimately add missing V4 migrations, but never modify a migration already applied in your database. Run the verification with a disposable PostgreSQL database before merging:

```bash
python3 scripts/verify_v52_content.py
python3 scripts/test_v52_examples.py
mvn -B verify
git add -A
git diff --cached --stat
git diff --cached --check
# Review for secrets and unintended deletions before committing.
git commit -m "Release Java Academy V5.2 curriculum and practice catalog"
git push -u origin release/v5.2
```

### Frontend replacement branch

```bash
cd "$HOME/academy-v52-upgrade/java-academy-frontend"
git switch main
git pull --ff-only origin main
git tag backup-before-v52-frontend
git switch -c release/v5.2

rsync -avhn --delete \
  --exclude='.git' --exclude='.env' --exclude='.env.*' \
  --exclude='node_modules/' --exclude='.next/' --exclude='out/' \
  --exclude='*.log' --exclude='*.tsbuildinfo' \
  "$RELEASE/java-academy-frontend/" ./
```

Review the dry-run, then:

```bash
rsync -avh --delete \
  --exclude='.git' --exclude='.env' --exclude='.env.*' \
  --exclude='node_modules/' --exclude='.next/' --exclude='out/' \
  --exclude='*.log' --exclude='*.tsbuildinfo' \
  "$RELEASE/java-academy-frontend/" ./
cp "$RELEASE/java-academy-frontend/.env.example" .env.example
npm ci
npm run typecheck
npm run build
git status --short
git diff --stat
git add -A
git diff --cached --stat
git diff --cached --check
git commit -m "Release Java Academy V5.2 learning and career experience"
git push -u origin release/v5.2
```

Open GitHub pull requests from each release/v5.2 branch into main. Review Actions CI; do not override red checks. Merge only after both repositories and a staging database are tested together. Ideally use a coordinated release tag on each repository after both PRs pass.

The original Git history is retained. **Do not delete repositories, use git push --force, or replace the .git folder.** Your local backup tags point to the pre-upgrade commits; optionally push them using `git push origin backup-before-v52-backend` in the backend repo and the corresponding frontend tag if you want a remote reference.

No GitHub push, edit or PR was performed on your behalf.

### Local Docker deployment after using two clones

Compose needs sibling directories. Keep the supplied root compose.yaml and .env.example in the parent directory that contains the two clones:

```bash
cd "$HOME/academy-v52-upgrade"
cp "$RELEASE/compose.yaml" ./compose.yaml
cp "$RELEASE/.env.example" ./.env.example
# Use the live existing .env only if upgrading its matching database, else use a test environment.
docker compose up -d --build
```

If you already have a V4 root deployment, preserving its volume/project and actual .env is safer. Do not run two Compose stacks with the same ports or same project name simultaneously.

## 6. Test functionality

The backend API smoke scripts require a disposable PostgreSQL database and running app. They register testing accounts and may persist test data: **do not run on your real user database**.

```bash
cd java-academy-backend
python3 scripts/verify_v52_content.py
python3 scripts/test_v52_examples.py
mvn -B verify
# with API running against a disposable database:
python3 scripts/v52_smoke.py
python3 scripts/v4_smoke.py
python3 scripts/smoke_test.py
```

Existing provider/discovery mocks and scripts are retained. CI config launches a test database, mock services and the API before running API tests. For frontend E2E, start the disposable backend, start frontend separately, then:

```bash
cd java-academy-frontend
npm ci
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The current E2E script targets the V5.2 navigation. The older V3/V4 test specs remain as historical reference; their UI selectors no longer all match.

Manual acceptance: browse Java 27 and other editions, navigate Home → Courses → topic → Practice, open each difficulty and self-review, search across modules, use browser Back, reveal official linked evolution, take a quiz, save a note, update settings, log out/in, verify progress remains, use the new career roadmaps and system design cases, and test community moderation and public/private portfolios. Check mobile and reduced-motion settings.

## 7. Optional integrations

All are opt-in. Add values to the root .env before Compose rebuild/restart, or export them in the native backend shell. Do not commit credentials. Follow provider setup documentation.

### AI tutor
Configure a primary OpenAI-compatible provider using OPENAI_API_KEY, OPENAI_BASE_URL and OPENAI_MODEL; or alternate compatible provider AI_ALT_API_KEY, AI_ALT_MODEL, AI_ALT_BASE_URL and AI_ALT_NAME. Existing AI usage limits remain. AI feature is disabled when no provider is configured. Code and selected context leave the app only on explicit use of the configured provider; avoid submitting secrets.

### Isolated runner — separate trusted infrastructure, not bundled
Configure a self-hosted, isolated Judge0 instance using its official deployment instructions at https://github.com/judge0/judge0. This archive connects to the Judge0 API but does not include a working Judge0 installation or JDK 27 image. Do not mount a Docker socket into the backend and do not execute user code using Java ProcessBuilder on the main machine.

Set JUDGE0_URL to the reachable runner base URL (without a trailing /submissions). Set JUDGE0_TOKEN if needed; configure JUDGE0_JAVA_LANGUAGE_IDS with verified language IDs for each installed runtime, e.g. version:id pairs. Obtain IDs by querying the actual trusted runner's /languages endpoint, rather than using guessed IDs or sending learner source to untrusted services. Only configure versions that are actually available. The previous JUDGE0_JAVA_LANGUAGE_ID fallback maps Java 21 only. If the backend runs in Docker and Judge0 is on your Mac, use the correct Docker-reachable host or trusted network address, not container localhost.

The editor displays an unavailable runner state when there is no mapped runtime. Each existing coding challenge pins its tested/declared minimum runner version. Java 27 curriculum browsing is independent of runner availability. For preview or incubator features, a compatible runtime alone does not guarantee preview flags/module configuration; this release does not enable them automatically.

The backend requests bounded CPU, wall time, memory, process limits and a network-disabled execution. These must be independently enforced by the runner. The existing fixture-based grading is suitable for personal learning and low-trust practice, not adversarial high-stakes evaluation. A public repository contains reference answers and fixture source; private assessment would require protected content and stronger test isolation.

### Java Pulse and video candidates
Set CONTENT_BOT_ENABLED=true to enable the existing scheduled refresh (default daily). Optional YOUTUBE_API_KEY enables candidate video metadata retrieval. Only moderator-approved and embeddable candidates should be shown; the existing curator SQL and moderation docs describe the workflow. There is no automatic unreviewed lesson publisher or autonomous source-code updater. Configure monitored scheduled operation and editorial approval for cloud deployment.

## 8. Known gaps / go-live gates

1. Full Maven compilation, actual PostgreSQL Flyway migration, Docker startup, real runner, AI providers and Playwright browser E2E were **not executed in this workspace**. Run these tests with the provided CI/local instructions before calling it stable in production.
2. Of the 1,017 practice entries, 993 are original guided reference and self-reviewed tasks, including derived variations, not independent automated coding problems. Expand real test-backed problems, validate every prompt and solution, use editorial workflows and diversify tests. The eight new coding fixtures passed host Java 21 reference checks, not an isolated Judge0 deployment test.
3. The 87 added topics contain original concise explanations, visuals, use cases, interview checkpoints and guided challenge coverage; 19 include extra runnable Java examples validated on Java 21. Other reference topics still need deeper editorial examples, version-specific behavior, stronger distractors and more independent quizzes. Some V4 canonical Java 21 code examples are retained in historical editions and explicitly labeled.
4. Java 27 learning content is present; no actual Java 27 runtime/test was available here. Verify exact JEP status and version support before enabling a runner. The backend itself remains Java 21+.
5. External company preparation and topic-related LeetCode links are curated by relevance; company-specific reported history is not ingested/verified. Avoid asserting that an employer asked a question without a primary or licensed verifiable report.
6. Mock formats include targeted two-minute technical question pools and behavioral reflection; not seven fully different high-fidelity assessment engines. Project checklists are persisted in the existing lab system, but starter GitHub repos and automated deploy assessment are not yet bundled.
7. Monaco provides syntax highlighting, completion hints and basic indentation; full Java Language Server diagnostics, multi-file project workspace, real JVM debugger and adversarial execution isolation are future work.
8. Public hosting requires managed secrets, TLS, production CORS, durable backups and restore drill, rate-limit/load and accessibility tests, monitoring/alerting, dependency/security review, and strong standalone runner isolation. Add moderation UI, abuse prevention, content revision review, email verification/reset and reliable session protections as needed before public launch.

See the verification report for what actually ran. Keep V5.2 on a release branch until these gates pass; treat "production ready" as an acceptance outcome, not a label.
