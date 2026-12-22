# Java Brew 7.1.0 — stabilization release candidate

**Start here:** [JAVA_BREW_V7_1_DEPLOYMENT.md](JAVA_BREW_V7_1_DEPLOYMENT.md), [JAVA_BREW_V7_1_TEST_REPORT.md](JAVA_BREW_V7_1_TEST_REPORT.md). V23 and V24 are additive; V1–V22 are unchanged. Complete CI and staging before deploying. No production changes are included. Previous notes below are historical.

# Java Brew — frontend 6.2.0
React / Next.js, public connected learning interface and existing full learner workspace. Repository name remains java-academy-frontend.

Read [V61_RELEASE_AND_DEPLOYMENT.md](V61_RELEASE_AND_DEPLOYMENT.md) and [V61_TEST_REPORT.md](V61_TEST_REPORT.md).
```sh
npm ci
npm run typecheck
npm run test:runtime
npm run build
```
Run local stack from the combined project's Compose file; Vercel uses NEXT_PUBLIC_API_BASE_URL. Browser tests are `npm run test:e2e`.

## v6.2 release
See [the v6.2 deployment guide](V62_RELEASE_AND_DEPLOYMENT.md) and [verification report](V62_TEST_REPORT.md). Historical release directions are not current.

## v6.2.1 managed execution
JDoodle is supported alongside Judge0. See V621_JDOODLE_DEPLOYMENT.md (root: docs/V621_JDOODLE_DEPLOYMENT.md) for setup and the test report for validation gates.

## Java Brew 7.0.0
See [deployment](V7_DEPLOYMENT.md), [verification](V7_TEST_REPORT.md), [product strategy](V7_PRODUCT_STRATEGY.md). V19/V20 additive; verify CI and stage before production.
