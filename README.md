# Java Brew — frontend 6.1.0
React / Next.js, public connected learning interface and existing full learner workspace. Repository name remains java-academy-frontend.

Read [V61_RELEASE_AND_DEPLOYMENT.md](V61_RELEASE_AND_DEPLOYMENT.md) and [V61_TEST_REPORT.md](V61_TEST_REPORT.md).
```sh
npm ci
npm run typecheck
npm run test:runtime
npm run build
```
Run local stack from the combined project's Compose file; Vercel uses NEXT_PUBLIC_API_BASE_URL. Browser tests are `npm run test:e2e`.
