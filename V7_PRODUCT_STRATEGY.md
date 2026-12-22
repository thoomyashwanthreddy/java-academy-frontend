# Java Brew — product strategy after v7
## Product differentiation
Java Brew should not compete solely on tutorial count. Make it a coherent Java engineering environment: understand, visualize, practice, test, diagnose, build, deliver, keep current. Existing free reference sites, roadmap providers, coding judge platforms and project-learning platforms each do parts of this journey well. Never market an unverified "only platform" claim.

## Suggested experience hierarchy
- Home: choose Foundations / Java edition / DSA / backend paths; one prominent engineering journey.
- Learn: course sidebar, prerequisites, executable example where supported, version evolution, source-linked explanations, knowledge checks, related exercises and production case.
- Practice: distinguish guided, code-reading, runner-graded and incident simulation; runtime availability and quota before submission; resume drafts.
- Career: DSA, low/high-level design, projects, practical debugging, topic-linked interviews with evidence quality.
- Explore and Journal: field guides, JVM diagnostics, engineering atlas, community, reviewed official updates.
- Personal workspace: evidence dashboard, progress, bookmarks, notebook, spaced review; no false mastery score.

## Expansion map
| Domain | What to add to become a serious all-in-one platform |
|---|---|
| Language & JVM | Java 8–27 release diffs, Java 26 alongside LTS tracks, JVM internals, class loading, bytecode inspection, memory visibility, JMM, native calls, JFR/JMC, profiling, GC experiments, virtual threads and concurrency debugging. Every feature record links official docs/JEPs and status. |
| Algorithms | Curated patterns with visual traces; Java-specific tradeoffs; progressively grow the runner bank with independent tests, not duplicated prompts. |
| Build tools | Maven and Gradle lifecycle, multi-module projects, BOM/dependency diagnosis, reproducible builds, Git/PR workflows, IDE setup and testing. |
| Backend | Spring Boot, Spring MVC/WebFlux, Jakarta EE, Quarkus/Micronaut; dependency injection, validation, REST and GraphQL, auth, OAuth/OIDC, messaging, distributed reliability. |
| Persistence | PostgreSQL, SQL execution plans, JDBC, Hibernate/JPA, Redis, transaction isolation, indexes, database migrations, event-driven data and outbox. |
| Delivery | Linux, Docker, Compose, CI/CD, Kubernetes, Terraform fundamentals, AWS/Azure/GCP mapped concepts, observability, release safety, secrets and supply-chain hygiene. |
| Production reliability | Real reproducible Java service labs; traces, logs, metrics; incident timeline, debugging, performance baselines, JMH, resilience, runbooks and postmortems. |
| Other Java tracks | JavaFX desktop apps, Android Java interoperability (with modern Android/Kotlin context), CLI tools, networking, reactive and batch processing. Add only after the core backend pathway is strong. |
| Career | Original interview answers, verified attributed company reports, source links, rubric-driven mock interviews, portfolio of actual projects, project PR review/checkpoints. |
| Accessibility | Mobile-first reading, keyboard access, reduced-motion, transcripts, screen-reader semantics, contrast checks, installable web experience. |
| Freshness | Official-source discovery → duplicate detection → proposed update with cited evidence → editor review → versioned PR and tests → publication → visible change history. Build curriculum updates that preserve IDs and learner data. |

## Prioritize evidence over volume
1. Complete a coherent path (foundations → core → Spring → PostgreSQL → secure API → tested Docker service).
2. Add a capstone repo that learners can build, run, test and deploy themselves; acceptance rubrics and troubleshooting guides.
3. Create a verified code bank with compile checks, public and hidden cases, edge checks, complexity, no misleading counts; use sandbox budgets and queues.
4. Expand visuals by concept (memory, data structures, protocols, SQL plans, system topology), with narration optional and controls accessible.
5. Add learner-owned portfolio evidence, honest assessment and adaptive review.
6. Automate draft and freshness recommendations with official sources, tests and human signoff. Do not silently rewrite existing curriculum.
7. Scale moderation, observability and ops before wider launch or native store distribution.

## Market reference points (not copies)
- dev.java: official structured learning and language/JVM reference.
- roadmap.sh/java: navigable learning paths.
- LeetCode study plans: structured problem practice.
- Hyperskill: project-oriented learning integrated with an IDE.

The opportunity is to connect these learning modes in one Java-specific journey, not to claim that no other offering has any individual feature. The v7 atlas, labs and evidence are a step toward this; deeper original content and exercises, usable capstones, and reliability matter more than marketing feature count.
