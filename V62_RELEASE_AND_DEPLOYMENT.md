# Java Brew v6.2.0 — deployment guide
Release candidate • December 19, 2026 • Priority 2: genuine learning loops

## Scope and preservation
This is a consolidated source update based on the v6.1.0 release, not a new repository.
- Existing routes, login providers, learner state, accounts, bookmarks, notes, community, progress and the 13 modules are retained.
- Flyway V1–V14 are byte-identical. V15 updates existing Java 27 lesson/practice rows, publishes edition 27, adds 33 questions to 16 lessons, and introduces a small daily guest execution quota table. It does not delete or replace learner records.
- 198 shared/version-specific Java topics, 1017 practice bank entries (993 guided, 24 runner-backed), plus six separate runner-backed DSA tasks. Foundations and DSA are separate from the 198. Guided work is not automatically graded.
- Guest reading and quiz attempts are public; guest assessment grades are stateless, authenticated assessments persist using existing quiz attempts, XP and missed-question review.
- Java 27 feature release references: [Oracle announcement](https://blogs.oracle.com/java/the-arrival-of-java-27), [migration guide](https://docs.oracle.com/en/java/javase/27/migrate/significant-changes-jdk-27-release.html). Affected features are JEPs 523, 527, 531, 532, 533, 534, 536, 537 and 538. Every feature lesson links its JEP. Preview/incubator experiments are labeled and do not imply support in a runner.

## 1. Extract the complete release
Download the ZIP and extract it into a separate folder on your Mac. The directory inside is named Java-Brew. If an older Java-Brew folder already exists, avoid merging Finder folders. Use the terminal:

```bash
mkdir -p "$HOME/Desktop/java-brew-v62-release"
unzip "$HOME/Downloads/java-brew-complete-v6.2.0.zip" -d "$HOME/Desktop/java-brew-v62-release"
cd "$HOME/Desktop/java-brew-v62-release/Java-Brew"
pwd
ls -la
```

If downloaded elsewhere, adjust the ZIP path only. This folder is a distribution, not a Git clone; run Git commands in the two clones in section 4.

## 2. Run a clean, isolated local test first
Open Docker Desktop. Previous stacks may hold ports 3000, 8080, 5433. Inspect, then stop only existing local academy containers that occupy those ports; this example matches the previously observed project.

```bash
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
docker compose ls
# only if that older stack is actually running:
docker stop java-academy-v1-frontend-1 java-academy-v1-backend-1 java-academy-v1-postgres-1
```

Do not stop unrelated PostgreSQL or remove volumes. Your older learner data stays in its old volume. Using a new compose project creates a separate empty local database.

```bash
cd "$HOME/Desktop/java-brew-v62-release/Java-Brew"
test -f .env || cp .env.example .env
docker compose -p java-brew-v62-test up -d --build
docker compose -p java-brew-v62-test ps -a
docker compose -p java-brew-v62-test logs --tail=150 backend
```

If backend is still starting, wait for `Started AcademyApplication`. For a live log view use `docker compose -p java-brew-v62-test logs -f backend`; Ctrl+C stops log-follow only. Do not use attached `docker compose up backend` and then Ctrl+C, since that stops the backend.

```bash
curl -fsS http://localhost:8080/actuator/health
curl -fsS http://localhost:8080/api/v1/public/runtimes
curl -fsS http://localhost:8080/api/v1/public/knowledge-check/mockito-doubles
docker compose -p java-brew-v62-test exec -T postgres psql -U academy -d academy -c "SELECT installed_rank,version,description,success FROM flyway_schema_history ORDER BY installed_rank;"
open 'http://localhost:3000/#home'
```

Expect actuator `{"status":"UP"}`, six runtime entries (enabled=false until configured), question/options from Knowledge Check, and 15 successful migrations ending at V15. Test:
- Java Brew icon → home; Java 27 → nine feature cards → lesson → visual → previous/next/play.
- Voice on/off, volume, speed, transcript; unavailable voices fall back to captions.
- Guest quiz without an account, then signed-in quiz; confirm account history after sign-in.
- Guest code editor before runner setup reports unavailable. No fake code execution.
- Registered learner can save progress and access account features; guest save shows the existing sign-in modal.
- Old links, search, contextual Back, themes and mobile layout.

If backend fails, obtain `docker compose -p java-brew-v62-test logs --tail=200 backend` and share the first root cause; don't reset the database. A failure in old migration validation should be investigated from actual logs, never by blindly changing or repairing Flyway history.

## 3. Actual isolated Java execution (optional until verified)

The backend integrates with a Judge0-compatible isolated service. The project does not execute user-submitted code in the Spring Boot JVM or mount Docker's control socket. Use a dedicated, secured, separately hosted Judge0 instance; upstream: https://github.com/judge0/judge0. Follow the current upstream deployment/security guidance and select a maintained release. The release does not supply a preconfigured Judge0 server.

**Before exposing the runner publicly:**
- Dedicated worker host/VM (not your academy API or database host), no shared credentials, no user code secrets.
- Require server-to-server auth and allow backend access only. Enforce no outbound network, hard resource limits, sandbox isolation, maximum submissions/queue, and output limits at the worker itself. Validate on a disposable instance using harmless fixtures. A request parameter alone is not a sandbox guarantee.
- Ensure synchronous submissions (`wait=true`) are supported. Existing client requests 2s CPU, 5s wall time, 256000 KB memory, 1024 KB file size, 64 processes/threads and no network. Verify enforcement rather than assuming the provider honors parameters.
- Start Java 21 only. Query the configured runner's own language list, verify the image/compiler version with a controlled program returning `System.getProperty("java.version")`, and use the corresponding numeric language ID. IDs vary; 62 is CI fixture data, not a recommended production Java 21 ID.
- If runner runs on the Mac host, container DNS may use `host.docker.internal`; prefer a privately reachable authenticated address. If Render hosts the API, Render cannot reach localhost on your Mac. Use private network or protected HTTPS.

Check from the backend host using the provider's supported authentication:
```bash
curl -fsS -H "X-Auth-Token: $JUDGE0_TOKEN" "$JUDGE0_URL/languages"
```

Set these server-only variables in root .env (never commit credentials):
```dotenv
JUDGE0_URL=https://YOUR-PRIVATE-OR-PROTECTED-RUNNER
JUDGE0_TOKEN=YOUR_RUNNER_SECRET
JUDGE0_JAVA_LANGUAGE_IDS=21:YOUR_VERIFIED_NUMERIC_ID
GUEST_RUN_ENABLED=false
GUEST_RUN_GLOBAL_LIMIT=100
GUEST_RUN_ADDRESS_LIMIT=5
RUN_DAILY_LIMIT=60
```

After replacing placeholders with verified values:
```bash
docker compose -p java-brew-v62-test up -d --build --force-recreate backend
curl -fsS http://localhost:8080/api/v1/public/runtimes
```

Test as a registered user: print a known string, supply stdin, introduce a compilation error, run a bounded harmless timeout example, then use the six DSA tasks' Run and Submit for grading. Change a correct solution to one returning a wrong answer and verify visible/hidden fixture behavior is not leaked. Only after worker/security review, set GUEST_RUN_ENABLED=true and recreate the backend. Guest caps are atomically enforced in PostgreSQL across replicas, based on the server-observed network address and a global UTC-day budget. Reverse proxies may cause shared address buckets; do not trust arbitrary forwarded headers. Disabling guest execution does not disable registered runs. Costs for a hosted isolated runner are separate from Vercel/Render/Neon; do not promise unlimited free execution.

## 4. Update the two existing GitHub repositories

Use fresh Git clones so there is no repeat of the old "not a git repository" or "nothing to commit" issue. If these paths already exist, choose a new folder name or inspect the existing clone first. The original production repositories must exist and you must be authorized to push.

```bash
SOURCE="$HOME/Desktop/java-brew-v62-release/Java-Brew"
DEPLOY="$HOME/java-brew-v62-deploy"
mkdir -p "$DEPLOY"
cd "$DEPLOY"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git

cd "$DEPLOY/java-academy-backend"
git switch main
git pull --ff-only origin main
git switch -c release/v6.2.0
rsync -av --exclude='.git/' --exclude='.env' --exclude='target/' --exclude='__pycache__/' "$SOURCE/java-academy-backend/" ./
git status --short
git diff --stat
ls src/main/resources/db/migration/V15*
git add -A
git diff --cached --stat
git diff --cached --name-only
git commit -m "Release Java Brew v6.2.0 backend"
git push -u origin release/v6.2.0

cd "$DEPLOY/java-academy-frontend"
git switch main
git pull --ff-only origin main
git switch -c release/v6.2.0
rsync -av --exclude='.git/' --exclude='.env*' --exclude='node_modules/' --exclude='.next/' --exclude='public/monaco/' "$SOURCE/java-academy-frontend/" ./
git status --short
git diff --stat
git add -A
git diff --cached --stat
git diff --cached --name-only
git commit -m "Release Java Brew v6.2.0 frontend"
git push -u origin release/v6.2.0
```

If `git status` is clean before you commit, stop and compare exact versions: backend must include V15 and pom.xml version 6.2.0; frontend package.json and runtime asset query 6.2.0. Do not force-push or create a new repository. Review staged file names for .env, credentials, dumps, generated dependencies and build files; never commit them.

Open GitHub:
- https://github.com/thoomyashwanthreddy/java-academy-backend/compare/main...release/v6.2.0
- https://github.com/thoomyashwanthreddy/java-academy-frontend/compare/main...release/v6.2.0

Create PRs to main. Confirm both CI runs complete. Backend CI uses real disposable PostgreSQL, exercises V15, guest quiz grading and quota, and uses clearly marked mock provider responses. Frontend CI uses TypeScript, production build, route tests and browser tests with explicit fixtures. These were supplied, not executed in this workspace. Resolve any red checks before merging.

## 5. Neon, Render, then Vercel

1. Neon: create a test branch/snapshot or backup according to your account capabilities; verify your existing learner data before touching production. Never run the SQL migration manually on prod. A preview backend connected to a test Neon branch is preferable if available; otherwise finish the local and CI checks first. Existing DB credentials, URL and app schema remain unchanged.
2. Merge backend PR first only when CI and migration checks pass. Render service should remain linked to backend main. Use Render's manual Deploy latest commit if automatic deployment is not enabled. Check service logs, Java app startup and health. Leave guest runs disabled until isolated worker verified. Keep the existing DATABASE*, FRONTEND_ORIGIN, PUBLIC_FRONTEND_URL, PUBLIC_BACKEND_URL, OAuth and email env values unchanged; only add optional runner settings. Render uses the existing public URL.
3. In Neon SQL Editor, choose the same production branch/database as Render; use:
```sql
SELECT installed_rank, version, description, success
FROM flyway_schema_history ORDER BY installed_rank;
SELECT version,title,status FROM java_editions ORDER BY version;
SELECT count(*) AS guest_runs_today
FROM guest_execution_usage WHERE day=(now() AT TIME ZONE 'UTC')::date;
```
Expect V15 success and Java 27 AVAILABLE. The final query counts quota buckets, not people or total runs. For actual global budget use `SELECT used FROM guest_execution_usage WHERE bucket='global' AND day=(now() AT TIME ZONE 'UTC')::date;`.
No manual repair, drop, clean, or password reset is required.
4. Check `https://java-academy-backend.onrender.com/actuator/health` and `/api/v1/public/runtimes` and `/api/v1/public/knowledge-check/mockito-doubles`. Then merge frontend PR. Vercel should deploy main; confirm production environment `NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1` (public API URL only, not a secret). Keep the existing CORS origin `https://java-academy-theta.vercel.app`. Open https://java-academy-theta.vercel.app/#home in a fresh private browser window and test the checklist again.
5. If frontend is broken, roll back the frontend deployment; don't undo database migrations manually. If backend fails after V15, investigate Flyway and app logs; a previous V6.1 backend may refuse validation with newer applied migrations. Prepare a forward fix or recover the test branch first; never restore an old production snapshot over new learner activity without a planned backup and reconciliation.

## 6. Remaining release gates
Actual isolated worker service, production auth/email callback and cross-browser/full end-to-end checks require your environment. Source-level tests are not a production-ready certification. Read the verification report before making the public launch claim. Priority 3 remains the content excellence and editorial automation release.
