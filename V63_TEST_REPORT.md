# Java Brew v6.3.0 — release verification (December 20, 2026)

## Executed in this workspace
| Check | Evidence / outcome |
|---|---|
| Previous migrations | PASS — byte-by-byte match of all sixteen V1–V16 files from v6.2.1 |
| Content authoring | PASS — deterministic 30-topic original case study and 30 question generation check |
| Public catalog | PASS — frontend and backend public snapshots match, allowlisted fields, no hidden tests or personal data |
| Curriculum | PASS — 13 modules, 198 edition topics, 1,017 practice entries (993 guided / 24 runner-linked) |
| JDK 27 retained checks | PASS — 9 feature status/scene/source checks, 45 guided IDs retained, two Java baseline executions |
| Reference examples | PASS — 19 runnable lessons, 16 coding fixture modes, 6 additional DSA reference solutions/24 cases |
| JDoodle response | PASS — 9 fixture assertions, no external provider called |
| Editorial pure policy | PASS — 11 source-file Java assertions against trust, reviewer, secret and transitions |
| Runtime UI/navigation | PASS — 23 mocked DOM/HTTP groups; original routes, auth boundaries, JDoodle budget, install, case study and escaped article |
| TypeScript | PASS |
| Next.js production build | PASS — normal build with local dependency files; initial symlinked dependency build failed due to Turbopack root restriction, corrected using local hardlinked dependency copy |
| Curriculum review inventory | PASS — 198 topics inventoried; 198 have at least one unresolved review candidate |

## CI tests supplied, not executed here
Maven is unavailable; no Docker or PostgreSQL executables, and Chromium wrapper points to a missing binary. Consequently Spring controller wiring, V17/V18 live migration, actual persisted quiz outcomes, editor authentication and state transitions through HTTP, testing on a real browser and PWA installation/offline behavior have NOT been verified. Backend CI adds pure JUnit and disposable PostgreSQL smoke covering reviewer/unauthorized access, source collection deduplication, draft confidentiality, placeholder rejection, publish/revision/retract. Frontend existing CI runs Playwright. No actual JDoodle calls, no production load tests, no Neon/GitHub/Render/Vercel mutations. User's previous v6.2.1 deployment is the baseline, not proof of this release.

## Retained gaps
- Java version-specific coverage and source citations require ongoing human review. New additions deepen 30 topics but are not individually compile-tested application demos. 198 topics still have one or more editorial inventory findings.
- Editorial collects trusted GitHub release metadata, creates private template drafts, provides manual edit/approve/reject/retract, and invents no articles. No autonomous technical writing, automatic lesson changes, semantic source review, verified company attribution, full editorial revision editor or YouTube expansion. GitHub schedule must be configured; scheduler is best effort.
- Bank count unchanged; 993 guided exercises are not auto-graded. 24 bank runner-linked and six additional DSA challenges are not a thousand runnable tasks. Existing quota and provider boundaries retained, not upgraded to unlimited capacity.
- No native app store package, Apple Sign In, passkeys, actual iOS/Windows test or store publication. Free installable PWA groundwork and static reading pack only. PWA cache must be tested on physical devices; account data and code execution require online connectivity.
- Career studio, richer curriculum/diagrams, community moderation, full OAuth account deletion/reauth, secure native token storage, accessibility, analytics, reliability monitoring, large-scale runner, and production operational gates remain release milestones. Existing features retained; not all have been audited end-to-end.
