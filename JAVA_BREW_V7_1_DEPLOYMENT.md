# Java Brew v7.1.0 — consolidated stabilization deployment

**Release candidate, not a production certification.** This package updates the v7.0.1 source and adds Flyway V23/V24 without modifying V1–V22. The hosted service was not changed. Complete both repository CI checks and staging provider tests before merging. Keep the existing GitHub repositories, Render service, and Neon database; the frontend domain may change independently.

## 1. Extract and run locally (same ports)
On your Mac, extract the ZIP into a new folder. For the commands below assume the resulting folder is `~/Downloads/Java-Brew-v7.1.0/Java-Brew`; adjust SOURCE to the actual location. Do not use your production Neon credentials in the local test.

```sh
SOURCE="$HOME/Downloads/Java-Brew-v7.1.0/Java-Brew"
cd "$SOURCE"
ls compose.yaml java-academy-backend/pom.xml java-academy-frontend/package.json
docker compose ls
docker ps --format 'table {{.Names}}\t{{.Ports}}'
```

The old Java Brew containers may still own host ports 5433, 8080 and 3000. Stop those containers (not delete them) only after confirming their names. For example, if the old project was `java-brew-v701-test`:

```sh
docker stop java-brew-v701-test-frontend-1 java-brew-v701-test-backend-1 java-brew-v701-test-postgres-1
```

If names differ, substitute the exact names shown. Do not stop unrelated services or remove volumes. PostgreSQL inside the Compose network continues to be `postgres:5432`; host port is 5433. No port change is necessary.

```sh
cd "$SOURCE"
test -f .env || cp .env.example .env
docker compose -p java-brew-v71-test up -d --build
docker compose -p java-brew-v71-test ps -a
docker compose -p java-brew-v71-test logs --tail=100 backend
curl -fsS http://localhost:8080/actuator/health
docker compose -p java-brew-v71-test exec -T postgres psql -U academy -d academy -c "SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;"
open http://localhost:3000
```

This is a separate test database volume; the old local volume is preserved, not imported. Expect migrations 23 and 24 successful. If backend exits, inspect logs, not just the port. Never run `docker compose down -v` if you need to preserve data. The supplied sample environment has no production secrets. For local real runner/AI, configure your own credentials in the local ignored .env only, not in Git. Keep the existing JDoodle credentials/configuration in production, including its tested Java-version mapping.

## 2. Update GitHub using actual release source

Run the following from a terminal. Use a fresh clone so source and Git working tree don't get confused, as in earlier releases. If this directory already exists use a different directory name.

```sh
SOURCE="$HOME/Downloads/Java-Brew-v7.1.0/Java-Brew"
test -f "$SOURCE/java-academy-backend/pom.xml" && test -f "$SOURCE/java-academy-frontend/package.json"
mkdir -p "$HOME/java-brew-v71-deploy"
cd "$HOME/java-brew-v71-deploy"
git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git

cd "$HOME/java-brew-v71-deploy/java-academy-backend"
git switch main
git pull --ff-only
git switch -c release/v7.1.0
rsync -av --exclude='.git' --include='.env.example' --exclude='.env*' --exclude='target' --exclude='node_modules' --exclude='.next' "$SOURCE/java-academy-backend/" ./
git status --short
git diff --stat
git add -A
git diff --cached --stat
git diff --cached --name-only
```

Inspect the staged names and contents before continuing. No .env (other than .env.example), API keys, database dumps, private keys, credential files or production passwords may be committed. Verify V23 and V24 are staged and all previous migration files remain unchanged. Then:

```sh
git commit -m "Release Java Brew v7.1.0 backend stabilization"
git push -u origin release/v7.1.0

cd "$HOME/java-brew-v71-deploy/java-academy-frontend"
git switch main
git pull --ff-only
git switch -c release/v7.1.0
rsync -av --exclude='.git' --include='.env.example' --exclude='.env*' --exclude='node_modules' --exclude='.next' --exclude='test-results' "$SOURCE/java-academy-frontend/" ./
git status --short
git add -A
git diff --cached --stat
git diff --cached --name-only
```

Review staged files for the same secret exclusions, then:

```sh
git commit -m "Release Java Brew v7.1.0 frontend stabilization"
git push -u origin release/v7.1.0
```

Open the two GitHub pull requests to main. Require both Backend CI and Frontend CI (including capstones) to pass. Do not bypass a failed test. The backend workflow now corrects its mock-provider host, expects the expanded challenge count, fails fast if the application exits, and adds bounded read-only load and access-control checks. The upgrade test starts a disposable V20 database and goes to V24 with retention verification. The frontend builds, runs local HTTP checks and uses a real browser with fixture services. No tests need real provider secrets.

## 3. Deploy without losing data

1. Before production, create a Neon recovery branch/snapshot as permitted by your plan and run the backend against a **disposable staging branch**, using separate configuration. Confirm prior learner data present and migrations successful; beware of email/OAuth/editorial and runner calls using production credentials in staging. Disable scheduled jobs and external provider writes there.
2. After all checks are green, merge backend PR first. Render: keep existing service connected to main, existing DATABASE_URL, DATABASE_USERNAME and DATABASE_PASSWORD, and other configured secrets. Manually deploy latest commit if auto-deploy is disabled. Check logs for successful startup and `curl -fsS https://java-academy-backend.onrender.com/actuator/health`.
3. In the Neon SQL Editor, on the same branch/database Render is using, run:

```sql
SELECT installed_rank, version, description, success
FROM flyway_schema_history ORDER BY installed_rank;
SELECT count(*) AS new_coding_problems FROM coding_problems WHERE id LIKE 'v71-%';
SELECT count(*) AS new_test_cases FROM coding_tests WHERE problem_id LIKE 'v71-%';
```

Expected 23/24 successful, new_coding_problems=6, new_test_cases=24. Do not run manual DDL, delete data, or edit Flyway history. Check existing progress and editorial articles. Database migrations are forward-only. Coordinate rollback through a tested compatible application version/recovery branch; do not blindly change production schema or reset it.
4. Merge frontend PR. Check Vercel production deploy uses main and `NEXT_PUBLIC_API_BASE_URL=https://java-academy-backend.onrender.com/api/v1`. Wait for the new deployment to finish. Test in a private browser window to avoid cached assets, then verify existing registered data.

## 4. GitHub sign-in

The old backend deliberately rejected an existing email when a second provider tried to sign into it. This is a plausible cause, not a verified diagnosis of your live account.

- GitHub: Settings > Developer settings > OAuth Apps > your Java Brew app. Authorization callback URL: `https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/github/callback`. Use the GitHub OAuth App client ID and secret in Render `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. Ensure the intended email is verified in GitHub Settings > Emails. GitHub OAuth Apps and GitHub Apps are not interchangeable.
- After v7.1 deployment sign in with Google (the current working method), open Dashboard/account menu > Account settings > Connected sign-in methods > Link github. Complete GitHub authorization in the same tab. The matching verified email and explicit authenticated linking are required; no automatic account merging occurs.
- Sign out and sign in with GitHub; verify the same existing progress, notebook and bookmarks. Test Google afterward. For invalid state/cancellation retry in one fresh tab. For provider errors check Render's sanitized category and OAuth configuration, never share secrets. If GitHub already belongs to another account, stop; resolve with a supervised account recovery policy, not a database identity override.

## 5. AI tutor configuration (optional paid upstream)

The tutor now displays real provider availability, quota, selected provider, errors and clearly labeled non-AI study prompts. It cannot generate actual AI replies without a working server-side upstream.

If you choose to use OpenAI, configure Render:
- OPENAI_API_KEY = your API key (secret)
- OPENAI_BASE_URL = https://api.openai.com/v1
- OPENAI_MODEL = gpt-4.1-mini (or a supported model available in your provider account)
- AI_DAILY_LIMIT = 5 initially (app request limit, not a guaranteed dollar limit)

For an alternative OpenAI-compatible endpoint: AI_ALT_API_KEY, AI_ALT_BASE_URL, AI_ALT_MODEL, AI_ALT_NAME. The alternative must support the chat completions request format. Don't enter credentials into Vercel public variables. An OpenAI API account/billing is independent of ChatGPT Plus; no paid API was enabled by this delivery. Set external budget/usage alerts, and keep credentials empty if you prefer no AI charges. After saving Render environment settings, redeploy, sign in, open Explore > AI Tutor and ask a harmless question. Check provider list, reply, quota, error classification, and Study without AI. Do not use employer or proprietary code.

## 6. Custom domain without disturbing backend

Recommended names to investigate: **javabrew.dev** (brand/developer focus), **learnjavabrew.com** (clear education identity), or **java-brew.vercel.app** / **learn-java-brew.vercel.app** (free alternative if Vercel makes the address available). Availability and registration pricing have not been checked. No domain was purchased. A domain you own normally entails registration/renewal costs.

1. Vercel project > Settings > Domains > Add; choose a free available Vercel alias if offered, or enter a purchased domain you control and follow the displayed DNS instructions. Wait until HTTPS is valid.
2. Set Render `PUBLIC_FRONTEND_URL=https://YOUR-NEW-DOMAIN`, `FRONTEND_ORIGIN=https://YOUR-NEW-DOMAIN,https://java-academy-theta.vercel.app` temporarily, and retain `PUBLIC_BACKEND_URL=https://java-academy-backend.onrender.com`.
3. Leave Vercel public API base and Neon connection unchanged. Update GitHub OAuth application's homepage URL and Google authorized origins/homepage as applicable. OAuth redirect URIs remain on Render:
   - https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/github/callback
   - https://java-academy-backend.onrender.com/api/v1/auth/v6/oauth/google/callback
4. Use the new domain for sign-in from the beginning. Test both providers, email verification/reset, CORS, navigation, PWA installation and code execution. Configure old domain redirect to new only after validation. Sessions in browser storage are origin-specific; learners may need to sign in again, but their server-side data is unchanged. Remove the old CORS origin when no longer needed.

## 7. Release acceptance

Do not announce general availability until all CI, staging and manual gates pass:
- new visitor browse/search; deep links, Back and refreshed navigation; contrast and 390px mobile layout;
- sign-in by Google and GitHub, account linking, existing notes/progress retention; email verification if configured;
- JDoodle Java 21 known-good program, stdin, compile/runtime error, visible and hidden cases, shared quota;
- AI live response if configured, correct fallback without AI, quota and provider error;
- incident labs: run, change input, stale indicator, compare, return via Back; mock interview self-review;
- lesson completion, quiz review, project checkpoint, private feedback, editorial draft/approval, public journal;
- disposable integration load and security checks; real browser tests; check production health after a normal single-user smoke, not bulk traffic.
  
See companion test report: what ran locally, what remains outstanding, and launch gates. Additional independent security review and representative staging load are required before claiming production stability under concurrent users.
