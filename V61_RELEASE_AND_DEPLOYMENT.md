# Java Brew v6.1.0 — Complete release and deployment guide
December 18, 2026 · Release candidate pending live CI and staging acceptance

## 1. What changed

- Java Brew brand, original coffee-cup logo, original coffee hero, dark/light modes.
- Public home, Java Foundations (18 articles), five released edition tracks (8, 11, 17, 21, 25), shared 13-module curriculum, DSA (84 topics), diagrams/narration, career, reference and search pages. Ordinary lessons are tagless. Java 27 has an outlook, not an active course.
- Public learning catalog shipped with frontend (independent of backend cold starts), and identical backend `GET /api/v1/public/learning-content` snapshot. No user data or grader harnesses in this public artifact.
- 189 distinct released-track edition topics; reused across compatible editions. 972 released-track entries (948 guided; 24 runner-linked), plus six additional Java 21 coding tasks. The old 198-topic/1,017-entry private source and all database records are preserved. The 9 Java 27-only topics and 45 Java 27-specific bank entries aren't advertised in released counts. Runner-linked isn't a claim that execution is configured.
- Filtered practice, public hints/reference answers and guest playground. Output preview is explicitly precomputed, not a compiler. Configured authenticated runner and AI calls remain available, using existing contracts; v6.2 will improve the runner, quotas, Monaco UX, auto-grading and scored quizzes.
- Contextual sign-in for saved progress, milestones, private dashboard, draft sync, notes, AI, execution, and submissions. Sign-in returns to the chosen page; actions must be retried explicitly. Cancel preserves reading state. OAuth, email verification, password reset and account settings are carried forward.
- Global search with keyboard shortcut, back/forward, contextual reading history, estimated reading time, focus mode, and previous/next. Local unsaved drafts; explicit account sync for up to eight challenge drafts (8,000 characters each).
- Sourced reading room; actual feed only when available; no fake articles/posts. Moderated community only. About, FAQ, Contact, Privacy, Terms and Status. No invented last-review dates.
- New Flyway V14 only; Java 27 publication status changes to PLANNED. No drop, truncate, user deletion or historical migration edits. Fixed AuthV6Controller's nested Email record shadowing Jakarta @Email.

## 2. Local test using a separate database

Extract the ZIP to Desktop, e.g. `~/Desktop/Java-Brew`. Keep the old project directory unchanged until release validation.

```sh
cd "$HOME/Desktop/Java-Brew"
cp .env.example .env
docker compose -p java-brew-v61-test up -d --build
docker compose -p java-brew-v61-test ps -a
docker compose -p java-brew-v61-test logs --tail=150 backend
curl -fsS http://localhost:8080/actuator/health
```

Existing local app must be stopped before using the same ports. The test project name creates a separate named database volume. Postgres container port 5432 is mapped to host 5433; do not replace the container JDBC host postgres with localhost. Go to http://localhost:3000. Health must return UP. To stop disposable stack without deleting database: `docker compose -p java-brew-v61-test down`.

```sh
docker compose -p java-brew-v61-test exec postgres psql -U academy -d academy -c "SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;"
docker compose -p java-brew-v61-test exec postgres psql -U academy -d academy -c "SELECT version,status FROM java_editions ORDER BY version;"
```

Expect V1 through V14 success (V14: java brew publication status); Java 27 PLANNED; 8/11/17/21/25 AVAILABLE.

To test existing local data, use the existing Compose project/volume after backing it up, **not** the disposable test project. Never run down -v. Do not switch JDBC database or reset Flyway while debugging.

## 3. Push to your two existing GitHub repositories

Use fresh clones to avoid the previous issue where VS Code edited the downloaded folder but the terminal committed a different clone. Retain repository names and preserve Git history. If your Desktop folder has a different name, adjust SOURCE.

First turn off automatic production deploys temporarily (Render and Vercel) so you can review/check both PRs before releasing.

```sh
SOURCE="$HOME/Desktop/Java-Brew"
ls "$SOURCE/java-academy-backend/src/main/resources/db/migration"
ls "$SOURCE/java-academy-frontend/public/academy-v6"
mkdir -p "$HOME/java-brew-v61-deploy"
cd "$HOME/java-brew-v61-deploy"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git
```

If these clone directories already exist, use a different empty working directory rather than deleting them. For backend:

```sh
cd "$HOME/java-brew-v61-deploy/java-academy-backend"
git switch main
git pull --ff-only
git switch -c release/v6.1.0
pwd
rsync -avn --exclude='.git' --exclude='.env' --exclude='.env.*' --exclude='target/' --exclude='*.log' --exclude='__pycache__/' "$SOURCE/java-academy-backend/" ./
# Only after verifying the dry run:
rsync -av --exclude='.git' --exclude='.env' --exclude='.env.*' --exclude='target/' --exclude='*.log' --exclude='__pycache__/' "$SOURCE/java-academy-backend/" ./
git status
git diff --stat
git diff -- src/main/resources/db/migration
ls src/main/resources/db/migration/V14*
```

Inspect diff carefully. V1–V13 in this ZIP exactly match the previous v6.0.1 archive; if your production repository has local fixes not in that archive, keep them. In particular, if an already-applied V1–V13 migration differs, keep the deployed file, not the ZIP copy. This is critical to Flyway checksum validation. Review custom configs, do not replace existing secrets. New untracked files do not appear in unstaged git diff until added; git status does show them.
```sh
git add -A
git diff --cached --stat
git diff --cached -- src/main/resources/db/migration
git commit -m "Release Java Brew v6.1 public experience and trust"
git push -u origin release/v6.1.0
```

If you see "nothing to commit", stop and check pwd, ls and git status. Do not use an empty commit to hide a missing file copy. Open a PR from release/v6.1.0 into main in GitHub. Check that the new V14 and PublicLearningController are shown. Wait for Backend CI / verify; do not merge if red.

For frontend:

```sh
cd "$HOME/java-brew-v61-deploy/java-academy-frontend"
git switch main
git pull --ff-only
git switch -c release/v6.1.0
pwd
rsync -avn --exclude='.git' --exclude='.env' --exclude='.env.*' --exclude='node_modules/' --exclude='.next/' --exclude='public/monaco/' --exclude='*.log' --exclude='*.tsbuildinfo' "$SOURCE/java-academy-frontend/" ./
rsync -av --exclude='.git' --exclude='.env' --exclude='.env.*' --exclude='node_modules/' --exclude='.next/' --exclude='public/monaco/' --exclude='*.log' --exclude='*.tsbuildinfo' "$SOURCE/java-academy-frontend/" ./
git status
git diff --stat
git add -A
git diff --cached --stat
git commit -m "Release Java Brew v6.1 frontend"
git push -u origin release/v6.1.0
```

Open PR into main; CI must pass. The frontend commit should have guest.json, runtime.mjs, academy.css, brand/manifest and test changes. Never commit .env files or provider secrets. GitHub Actions will run Maven + PostgreSQL smoke on backend; TypeScript, runtime tests, build and browser fixture E2E on frontend.

## 4. Neon — retain existing data

Use your existing project icy-math-49079228 (organization org-bitter-bird-88084036, branch br-spring-feather-aqej9zqu only if this is still your production branch; verify Render points to it). In Neon Console, create a backup/restore point or private staging branch from the production branch, as supported by your plan. Treat branches containing learner data as private. Prefer a separate staging Render service against that branch to validate migrations before production.

In Neon SQL Editor, select the **same branch/database as Render**. Run read-only queries:

```sql
SELECT installed_rank, version, description, success
FROM public.flyway_schema_history ORDER BY installed_rank;

SELECT version, status FROM public.java_editions ORDER BY version;
SELECT count(*) AS learners FROM public.users;
SELECT count(*) AS progress_rows FROM public.lesson_progress;
SELECT count(*) AS stored_practice_rows FROM public.practice_catalog;
SELECT count(*) AS released_practice_rows FROM public.practice_catalog WHERE min_version <= 25;
SELECT count(*) AS workspace_state_rows FROM public.academy_workspace_state;
```

Before v6.1, V1–V13 should be successful if your deployment is v6.0.1. If V12–V13 were not deployed yet, resolve that on staging first. Expect stored practice 1,017 and released 972; no user/progress loss. After Render deployment, Flyway applies V14 automatically. Java 27 becomes PLANNED. Verify success on V14 and compare learner counts; active users may add rows during the deployment. No manual migration execution, baseline, repair, deletion or password reset is needed.

## 5. Render — backend first

Once checks pass and staging is validated, merge backend PR, deploy latest main on existing Render service. Use existing Docker deployment type and repository. Keep the working Neon credentials. Environment settings (verify names; don't publish values):

| Variable | Value/purpose |
|---|---|
| DATABASE_URL | existing jdbc:postgresql://YOUR_NEON_HOST/YOUR_DB?sslmode=require |
| DATABASE_USERNAME | exact Neon role |
| DATABASE_PASSWORD | existing Neon role password (secret) |
| FRONTEND_ORIGIN | https://java-academy-theta.vercel.app |
| PUBLIC_FRONTEND_URL | https://java-academy-theta.vercel.app |
| PUBLIC_BACKEND_URL | https://java-academy-backend.onrender.com |
| GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET | existing OAuth web client |
| GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET | existing GitHub OAuth app |
| RESEND_API_KEY / VERIFICATION_FROM | existing verified sender |
| JUDGE0_URL / JUDGE0_TOKEN / JUDGE0_JAVA_LANGUAGE_IDS | optional, configured isolated runner only |
| OPENAI_API_KEY / AI_ALT_API_KEY | optional server-side; configured providers and quota |
| CONTENT_BOT_ENABLED | keep existing choice; limited vetted feed refresh, not the future editorial agent |

OAuth provider callback URLs must exactly match:
- Google: https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/google/callback
- GitHub: https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/github/callback

Brand changes do not require changing URLs or OAuth client credentials. Optionally update provider app display names after confirming settings. Do not change authorized redirects to the Vercel homepage.

Monitor Render build logs and startup. On success:
```sh
curl -fsS https://java-academy-backend.onrender.com/actuator/health
curl -fsS https://java-academy-backend.onrender.com/api/v1/auth/v6/providers
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/practice-bank/stats
curl -fsS https://java-academy-backend.onrender.com/api/v1/lessons/collections?edition=21
curl -fsS https://java-academy-backend.onrender.com/api/v1/public/learning-content -o /tmp/java-brew-public.json
curl -s -o /dev/null -w "%{http_code}\n" https://java-academy-backend.onrender.com/api/v1/academy/v6/state
```
Expected UP, provider flags matching actual config, bank totals 972/24, public lesson and snapshot HTTP 200, private state 401. Providers true checks only settings presence, not successful OAuth or verified email delivery. Retry after a cold start if needed.

## 6. Vercel — frontend after backend health and migration

Merge the frontend PR only once backend checks are green. Deploy from existing production branch main. Verify production environment variable:
```
NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1
```
This is intentionally public configuration; never put passwords, OAuth secrets or AI keys into NEXT_PUBLIC_* variables. Trigger a fresh production build (not a static file copy). Leave existing Vercel domain unchanged. Visit https://java-academy-theta.vercel.app/#home. Verify Java Brew brand. If old UI persists, verify the deployed Git commit hash, then hard refresh; if needed, unregister old service worker in browser DevTools for that origin only.

## 7. Release acceptance (staging, then production smoke)

- Guest in incognito: open course/lesson, DSA visual, career and search, chapter links, practice, hint, solution, external articles. No auth popup on normal reading. No public lesson badges; private actions show locks.
- Bug Hunter → review related topic → explicit Back must restore the studio choice. Search → topic → Back restores query.
- Guest Playground shows expected output, never claims code ran. Run prompts contextual login. Java 27 shows outlook. No blank homepage sections.
- Test genuine Google and GitHub accounts, verified email sign-up/sign-in/reset, expired/invalid OAuth callback, cancel, logout, profile update. Sign-in on a bookmark/complete action must return to that lesson, with save action requiring retry.
- Existing account: compare prior progress, bookmarks and settings. Complete a lesson, bookmark, sync a challenge draft, reload. Second account must not see first user's notes/drafts/completion. Test community moderation and verified users.
- Runner only when configured and independently security-reviewed: compile/execute original example and grade challenge case, bounded run/time/output; test quotas and user isolation. Never run arbitrary code in the backend JVM or mount a Docker socket.
- Mobile widths, keyboard/focus, narration mute/volume, screenshots, browser console/network, CORS and cold-start recovery; confirm private support/contact and policy content.

## 8. Failure handling / rollback

Keep the currently deployed SHA for each service and a database backup before release. If CI fails, stop and fix; do not bypass checks. If backend fails, inspect Render logs and Neon Flyway history (don't edit old SQL or use repair merely to hide checksum differences). If frontend is broken but backend works, roll back frontend to previous healthy deployment. For backend rollback after V14 applied, **do not deploy an old artifact missing V14**: Flyway can reject missing applied migrations. Prefer a forward fix or rebuild the previous compatible backend with the unchanged V14 migration retained, validate against staging before deploy. Do not restore over live learner activity without a planned recovery. Do not delete databases, disable validation, or set ddl-auto=create/update.

## 9. Further roadmap

v6.2 isolated code runner and true scored quizzes; v6.3 advanced content validation and diagrams; v6.4 daily editorial agent (source discovery, evidence/copyright checks, drafts, human review, tests and PR publication); v6.5 community/career/retention; v7 broader production readiness, legal/privacy review, monitoring, performance and accessibility.

See V61_TEST_REPORT.md for actual completed verification and explicitly outstanding launch checks.
