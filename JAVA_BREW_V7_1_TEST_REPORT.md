# Java Brew v7.1.0 — verification and remaining risks

## Release scope

P0 functional reliability: explicit verified-email account linking, OAuth callback failure categories, provider/quota-aware tutor, incident-lab execution state and comparison, backward navigation preservation, accurate run/grading distinction, corrected CI loopback and challenge-count assertions, additive learner-data migrations.

P1 learning and UX: 14 original runnable Java examples, six original test-backed challenges (24 example/hidden test cases), practice format filter and standalone coding library link, fourth downloadable capstone (local Java HTTP traffic gate), timed mock-interview self-assessment, first unfinished foundation topic continuation, clearer status and visible keyboard focus. Existing 38 applied masterclasses and 18 foundation/84 DSA/198 edition topics retained. Existing editorial, human approval, feedback and course data remain.

P2 reliability and trust: default security headers, validation and error messages, CI access-control checks, bounded local/CI load gates, provider/browser fixture tests, migration retention checks, deployment/domain and configuration guide. The status screen measures current browser requests; it is not continuous uptime monitoring.

## Observed verification

| Check | Result | Scope |
|---|---|---|
| Next.js release production build | PASS | Built frontend from source |
| TypeScript typecheck | PASS | Frontend |
| JavaScript runtime tests | PASS: 31 groups | Mock DOM and HTTP; not a live browser |
| Local HTTP security headers | PASS | nosniff, DENY, no-referrer, partial CSP, no framework header |
| Local frontend read-load | PASS | 120 requests, 8 workers, 0 errors; p50 10.4 ms, p95 51.5 ms; 417.5 req/s in this environment only |
| Java 21 new lesson source examples | PASS | 14 deterministic examples, tested expected output |
| Java 21 new coding challenge cases | PASS | 6 tasks, 24 cases via Java source launcher |
| Three local capstone tests | PASS | Expense ledger, inventory HTTP API and traffic gate (5 accepted / 7 limited, counters and retry headers) |
| Prior authored V7 challenge cases | PASS | 6 base and 18 expansion solutions; 96 combined cases |
| JDoodle response fixture parser | PASS | 9 assertions; not a live provider call |
| Content and project archive consistency checks | PASS | Public snapshot, Java 27 status/links, topic totals, applied lessons and all four capstone archives |
| Source migration integrity | PASS | V1–V22 unchanged from input archive |
| Full Playwright suite | BLOCKED | Browser executable absent; suite attempted but could not launch Chromium |
| Maven backend build and actual PostgreSQL CI | NOT RUN | Environment lacks Maven, PostgreSQL and Docker; CI must run |
| Production GitHub/Google OAuth, AI, JDoodle, Neon | NOT RUN | Real provider/user/production state not exercised or modified |
| Full pentest, representative sustained backend load | NOT RUN | Added bounded local/CI scripts; this is not a security or capacity certification |

## Correct interpretation

- 1,017 existing practice-bank entries: 993 guided self-review and 24 runner-linked. Separately 36 additional standalone test-backed coding entries; total 60 runner/test-backed entries across the two surfaces, not necessarily 60 distinct algorithmic problems. Guided review work is not falsely marked auto-graded. Actual remote execution depends on configured JDoodle/Judge0 capabilities and quota.
- The six newly added standalone tasks are independently exercised in local Java, not live JDoodle integration. Some preview/version-specific examples and around 64 edition lessons still lack a standalone runnable example. A larger genuinely original, independently verified problem bank is ongoing work.
- The incident lab is a deterministic educational model, not a production simulation with live infrastructure. The new timed mock interview is self-rated, not an employer or AI score.
- The existing editorial workflow retains human publication approval. Automated collection and drafts do not prove accuracy or daily uptime, and the server must be configured correctly. No autonomous publication.
- No external AI, domain, paid service or production change authorized by this package. Provider status indicates configuration, not upstream health or successful authentication.
- Security headers are baseline hardening; CSP does not restrict all script/resource origins. More work remains: independent audit, dependency/SCA and vulnerability remediation, OAuth failure and account recovery cases, abuse tests and browser accessibility review. Free-tier limits, cold starts and provider credit limits still apply.
- Real developer feedback must be gathered; app has private feedback workflow, but no human usability study was performed. No public App Store release or verified store acceptance. Continued testing and editorial stewardship required.

## Gate to call stable

Before production merge, require all backend and frontend CI jobs green, including disposal-db V20→V24 migration, link-ticket replay/access control and read-load checks, browser and capstone tests. On a staging deployment test both OAuth methods and real runner and AI (only when configured). Conduct representative backend performance and sustained availability tests with monitoring, backup/restore and a security review. After deploying, manually test a small number of production flows. This package should be regarded as the consolidated v7.1 candidate until those checks have passed.
