# Java Brew v6.2.0 — verification report
December 19, 2026 • release candidate

## Executed in the build environment

| Check | Result |
|---|---|
| V1–V14 Flyway files byte-for-byte compared against v6.1 package | PASS (14 unchanged) |
| UTF-8 authored content generation / allowlist / matching public snapshots | PASS |
| Curriculum verifier | PASS — 13 modules; 198 topics; 1017 practice records; three difficulty levels; 24 runner-backed, 993 guided |
| Java reference examples and coding fixture modes from v5.2 | PASS — 19 examples, 16 fixture modes |
| Six additional DSA reference solution/harnesses | PASS — 24 visible/hidden fixture cases with local source-file launcher |
| Two new Java baseline examples (primitive range and scalar vector) | PASS — expected output |
| JavaScript syntax/runtime route and behavior suite | PASS — 21 test groups, 1,118 compatible lesson routes, 1,017 practice routes, 155 additional destinations; nine Java 27 visual scenes and compact narration, quiz and runner UI with explicit mock responses |
| Next.js production build | PASS |
| TypeScript checking | PASS |

The local Java checks run only trusted, authored reference fixtures. They do not execute arbitrary learner code. Test cases are not included in the deliberately public JSON snapshot. MOCK HTTP/DOM results are not live provider execution.

## Supplied tests not executed here
The execution workspace has no Maven, Docker or PostgreSQL executable, and the installed Chromium wrapper has no browser binary. Consequently the Spring application was not compiled with Maven and the V15 SQL was not applied to a running PostgreSQL instance here. Real browser, database and CI integration verification are required before public deployment. Backend CI includes Maven verify, PostgreSQL integration, authenticated assessment persistence, mocked runner compilation status, and atomic guest quota checks. Frontend CI includes Playwright scenarios for mobile Java 27, navigation, visual player, quizzes and public boundaries. A mock Judge0 response does not prove sandbox isolation.

## Release scope and visible gaps
- 9 Java 27 feature labs, 45 guided exercises reviewed/updated; 4 final / 4 preview / 1 incubator. JEP references are original official links. Some code tabs intentionally use labeled pseudocode or diagnostic plans because JDK 27 preview/incubator flags and runner configuration differ. Two examples are explicitly stable baseline programs.
- 10 newly tailored scene designs (Mockito + nine JDK 27); existing DSA/visual models retained. Not every older topic yet has its own unique animation; captions are browser text-to-speech, not prerecorded professionally narrated courses.
- 33 new meaningful questions across 16 topic IDs; older single-question/generic questions remain. Quiz uses database-backed questions and scoring; no claim every lesson has full-length quiz. Guest grade is unsaved; account score uses existing quiz_attempts and review_queue.
- 30 configured-runner tasks (24 bank + 6 DSA) are distinct from the 993 guided tasks. Existing runner integration requires a privately reachable and hardened Judge0 instance; opt-in guest compute is off by default, and Java 27 execution is not enabled unless a verified per-version worker language mapping exists.
- Monaco includes Java syntax highlighting, bracket pairing, editor indentation and word-based suggestions, not a full JDT language server / IntelliSense or full Java formatter. The prior interactive debugger/studio is conceptual, not an unrestricted live JVM debugger.
- All original user data IDs and history retained by migration design, but an actual upgraded database must be tested before deploying. No production GitHub, Render, Vercel or Neon changes were performed by this delivery.
- Priority 3: deeper 30–50 interview-critical lessons, further topic-specific visuals and quizzes, verified company problem mappings, curated editorial pipeline (existing discovery refresh remains intact), full automated content review/fact checking with human approval. Priority 4 career and retention improvements and final operational launch remain later.
