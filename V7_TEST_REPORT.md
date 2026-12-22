# Java Brew 7.0.0 — verification report
December 20, 2026

## Executed here
| Check | Result |
|---|---|
| Frontend TypeScript typecheck | PASS |
| Next.js optimized production build | PASS |
| Runtime JavaScript syntax | PASS |
| Runtime HTTP/DOM fixture suite | 28 groups PASS, including 1,017 practice routes, released-version lessons, atlas, guides, incident simulations, navigation/back, quiz/auth mock contracts, draft and grading routing, moderation and logout |
| Java reference solutions for 6 new problems | 24/24 visible and held-out authored cases compiled/executed successfully with JDK source launcher |
| Java source syntax parse | 46 files parsed (not Maven dependency resolution or Java type checking) |
| Public content snapshot | PASS, 198 versioned lesson topics, 13 modules, 1,017 existing entries, 12 additional tasks |
| Existing V6.3 production depth consistency | PASS, 30 case studies and corresponding additive questions |
| Existing V5.2 catalog integrity | PASS, 111 retained + 87 added topics; 993 guided + 24 runner-linked entries |
| V7 field-guide sync | PASS, 8 lanes, 13 guides; guide/lesson references match catalog |
| Migration preservation | PASS, all 18 existing SQL files identical to the local v6.3 baseline |
| New migration contents | V19 additive release notes/index; V20 additive six problem IDs with 24 tests; actual PostgreSQL migration not run in this environment |

## Added CI gates, not verified locally
- Maven verify and actual PostgreSQL API integration on disposable database, including V19/V20, evidence access, private editorial queue, saving/correcting drafts, moderation and stale decisions.
- Playwright real Chromium smoke, new atlas, incident and challenge page tests. The local environment lacked a functioning Chromium browser installation.
- Existing provider doubles do not prove real OAuth/mail or JDoodle success. No live cloud account, real JDoodle quota or paid AI calls accessed here.
- Real upgrade of existing Neon production records is untested. Use a staging branch/backup, and compare counts plus an existing learner account and article before deploying.

## Known limitations
- The 993 guided activities are intentionally self-review, not auto-graded. 36 runner-linked tasks total, with real execution requiring provider and verified runtime mappings. Do not claim support for all six JDK execution environments. Shared quota preflight is not a reservation and concurrent calls can exhaust it; avoid running arbitrary code on application infrastructure.
- The additional Java 21 problems use trusted harnesses and held-out tests, but are not designed to prevent every adversarial cheating strategy. Do not use grades as high-stakes credentials.
- Field guides and incident labs introduce applied engineering, but models are simplified arithmetic/decision exercises, not actual monitored production deployments. Full multi-file project sandbox, interactive step debugger, semantic language server and load testing require more engineering.
- Native iOS/Windows store submission, independent external accessibility/security audit, performance/load testing, complete editorial review of old content, comprehensive company-specific question verification, and broad production testing remain outstanding. PWA is the immediate installable experience.
- No guarantee of free hosting uptime, no autonomous publishing, no autonomous source-code/curriculum rewrites, no paid tool usage. Daily source collection can fail due to upstream limits; partial/failure states are visible.
- Existing Java editions and Java 27 feature references carried forward. Ongoing release status and preview-feature verification are editorial responsibilities.
- Full release candidate, not a production certification. Deploy only after both CI workflows and documented staging acceptance checks pass.
