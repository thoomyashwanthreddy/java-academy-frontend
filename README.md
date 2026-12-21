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
