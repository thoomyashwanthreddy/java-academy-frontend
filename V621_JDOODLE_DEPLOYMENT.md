# Java Brew v6.2.1 — JDoodle execution engine

This complete release is an additive update of v6.2.0. It keeps the existing frontend/backend repos and all prior Flyway SQL byte-for-byte and adds V16 to track the shared JDoodle budget. No new VM, local Java runner, Docker privilege, or third-party credential in the frontend is needed. Judge0 stays the default unless selected otherwise. No automatic provider fallback or automatic repeated submissions.

## 1. Local Docker test (macOS Apple Silicon)

Extract the zip into a NEW folder, e.g. ~/Desktop/Java-Brew-v621/Java-Brew.
Keep your existing ~/Desktop/Java-Brew 2 folder and its .env.
From old project:

    cd "$HOME/Desktop/Java-Brew 2"
    docker compose -p java-brew-v62-test ps -a
    docker compose -p java-brew-v62-test stop

If you used a different Compose project name, substitute that same name in every command. This preserves the named volume. Do not use down -v, volume rm, or prune. The original academy-postgres on port 5432 may remain running; the new stack binds 5433, 8080, 3000.

From the new project:

    cd "$HOME/Desktop/Java-Brew-v621/Java-Brew"
    cp "$HOME/Desktop/Java-Brew 2/.env" .env
    chmod 600 .env
    nano .env

If no old .env exists, use cp .env.example .env and configure the local database password matching the existing volume. Edit existing entries (avoid duplicates):

    CODE_RUNNER_PROVIDER=jdoodle
    JDOODLE_CLIENT_ID=YOUR_CLIENT_ID
    JDOODLE_CLIENT_SECRET=YOUR_CLIENT_SECRET
    JDOODLE_JAVA_VERSION_IDS=21:5
    JDOODLE_DAILY_LIMIT=15
    RUN_DAILY_LIMIT=5
    GUEST_RUN_ENABLED=false

Do not share, print, or commit .env. Verify your PostgreSQL password and prior authentication/AI settings are unchanged. Keep GUEST_RUN_ENABLED=false until signed-in functionality works. A request uses one credit; grading a challenge can use multiple. Lower the limit if you have used more than five outside Java Brew today. Local and cloud databases do not share the app's reservation counter; avoid running both against the same key simultaneously.

    docker compose -p java-brew-v62-test up -d --build
    docker compose -p java-brew-v62-test ps -a
    docker compose -p java-brew-v62-test logs --tail=120 backend
    curl -fsS http://localhost:8080/actuator/health
    curl -fsS http://localhost:8080/api/v1/public/runtimes | python3 -m json.tool

Expected Java 21: enabled=true, guestEnabled=false, provider=jdoodle, sharedRemaining=15 if unused. Other editions are intentionally not marked enabled until verified.
Inspect local migrations:

    docker compose -p java-brew-v62-test exec -T postgres psql -U academy -d academy -c "SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank;"

Open http://localhost:3000/#detail/playground. Sign in with an existing or a test account, select Java 21, and run Main.java:

    public class Main {
      public static void main(String[] args) {
        System.out.println("Hello, Java Brew!");
        System.out.println(Runtime.version().feature());
      }
    }

Then run one malformed Java program and one runtime exception. Verify output, diagnostic status, the absence of false success, and shared budget decrement. A 200 from JDoodle is only considered success if the provider confirms both isCompiled=true and isExecutionSuccess=true, no provider error, and a bounded string output. Missing success flags are unverified, never accepted for grading.
Run a small coding challenge and inspect test feedback only if enough credits remain. Do not use all the free credits repeatedly.
When done with local testing, stop the local stack with the same Compose project name if using the same JDoodle account in Render.

## 2. Update your separate GitHub repositories

Use fresh clones, not the extracted folder that has no .git metadata. Adjust SOURCE if you extracted elsewhere.

    SOURCE="$HOME/Desktop/Java-Brew-v621/Java-Brew"
    mkdir -p "$HOME/java-brew-v621-deploy"
    cd "$HOME/java-brew-v621-deploy"
    git clone https://github.com/thoomyashwanthreddy/java-academy-backend.git
    git clone https://github.com/thoomyashwanthreddy/java-academy-frontend.git

Backend:

    cd "$HOME/java-brew-v621-deploy/java-academy-backend"
    git switch main
    git pull --ff-only
    git switch -c release/v6.2.1
    rsync -av --exclude='.git/' --include='.env.example' --exclude='.env' --exclude='.env.*' --exclude='target/' --exclude='node_modules/' --exclude='.next/' "$SOURCE/java-academy-backend/" ./
    git status --short
    git diff --stat
    git diff -- src/main/resources/db/migration

If previously applied Flyway files show changes, STOP and compare with the deployed version (do not modify Flyway checksums or repair blindly). New V16 should be present. Then:

    git add .
    git diff --cached --stat
    git diff --cached --name-only
    git commit -m "Java Brew v6.2.1: add managed JDoodle runner"
    git push -u origin release/v6.2.1

Frontend:

    cd "$HOME/java-brew-v621-deploy/java-academy-frontend"
    git switch main
    git pull --ff-only
    git switch -c release/v6.2.1
    rsync -av --exclude='.git/' --include='.env.example' --exclude='.env' --exclude='.env.*' --exclude='target/' --exclude='node_modules/' --exclude='.next/' "$SOURCE/java-academy-frontend/" ./
    git status --short
    git diff --stat
    git add .
    git diff --cached --name-only
    git commit -m "Java Brew v6.2.1: provider and shared quota UX"
    git push -u origin release/v6.2.1

Never push credentials. Review staged files before committing. Open PRs to main on both repositories and wait for CI. Merge backend first. If CI fails, stop and resolve the log instead of bypassing checks. This release could not be built with Maven in the authoring environment.

## 3. Render / Neon / Vercel

When backend CI is green and the backend PR has merged, open Render → java-academy-backend → Environment. Add the six configuration variables above with your actual private credentials, and keep existing DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD, FRONTEND_ORIGIN, OAuth and mail configuration intact. Save and deploy the latest main commit. Check logs for successful V16 and application startup.

    curl -fsS https://java-academy-backend.onrender.com/actuator/health
    curl -fsS https://java-academy-backend.onrender.com/api/v1/public/runtimes | python3 -m json.tool

In Neon SQL Editor select the same database and branch as Render; this is read-only verification:

    SELECT version, description, success
    FROM flyway_schema_history
    WHERE version IN ('14','15','16')
    ORDER BY installed_rank;

    SELECT provider,credit_day,used FROM runner_provider_usage ORDER BY credit_day DESC;

No manual migration or database reset. V16 only adds a table. Back up before any release and allow Flyway to apply the migration.

Merge the frontend PR after successful backend validation. Vercel should redeploy the production branch if configured for automatic deployments. No new Vercel variables. Retain the existing NEXT_PUBLIC_API_BASE_URL pointing at https://java-academy-backend.onrender.com/api/v1. Never put JDoodle credentials in NEXT_PUBLIC_ variables.

Sign in at https://java-academy-theta.vercel.app/#detail/playground and repeat the Java 21 test. Use a registered account; leave guest compute disabled. To enable guests later, use GUEST_RUN_ENABLED=true, GUEST_RUN_GLOBAL_LIMIT=3, GUEST_RUN_ADDRESS_LIMIT=1 and preserve the shared app budget. Monitor your free plan in JDoodle's account dashboard.

## 4. Runtime availability and operational limitations

JDoodle documents Java version indexes 8:0, 11:3, 17:4, 21:5; activate additional mappings only after independently testing each real compiler. Java 25/27 are not mapped to another version. Courses remain available. Version index 6 is Java 26 at the time of this release; not one of the Java Brew editions. Verify exact versions against https://www.jdoodle.com/docs/api/languages.

The free plan's 20-credit allowance resets at 23:55 UTC per https://www.jdoodle.com/docs/api/credits. The local reservation counter follows that boundary. It counts outbound attempts conservatively (no refunds or retries), caps at 15 by default, and is shared by all user and guest executions against the same database. It cannot account for manual API requests, separate environments, or other consumers of the same key. JDoodle still enforces its own quota; a provider 429 is returned gracefully. The displayed shared budget is not the vendor's balance. Per-user limits remain UTC-day based as in v6.2.0.

The v6.2.1 backend uses a normal Java HTTP client with a transparent JavaBrew user agent, not the cURL client used in your manual test. If it returns 403 / Cloudflare 1010, contact JDoodle to authorize legitimate server-side traffic. Do not bypass provider access restrictions. Do not change the provider URL to an arbitrary host.

The existing REST service is synchronous. A multiple-test submission can exhaust the budget partway through or exceed the browser request timeout; no attempt/XP is awarded for an interrupted grade. Actual provider error flags for failed programs and all end-to-end workflows still require live validation from your account. The quota indicator is configuration and app-budget information, not a live provider health probe. No automatic fallback, vendor balance reconciliation, multi-file or interactive debugger is included. No guarantee all Java 21 language/library features are exposed. Keep credentials only on the backend and never enter proprietary code or secrets into the playground.

Rollback: change CODE_RUNNER_PROVIDER=judge0 and restore verified Judge0 settings, or clear JDoodle credentials and redeploy to disable execution. If rolling back to a previous app build while V16 is applied, use a compatible build that knows V16; do not delete applied migrations or the quota table. No learner data is removed.
