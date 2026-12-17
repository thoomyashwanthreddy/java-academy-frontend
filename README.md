# V5.2 release candidate

Use the consolidated V5.2 run/upgrade guide distributed with the archive. Existing notes below are historical V4 context. Migration V11 and new practice bank/roadmap APIs are V5.2. Full live validation is required before public deployment.

# Java Academy Frontend v4
React 19 + Next.js, TypeScript, Monaco. Public coffee-themed homepage and registered learning workspace, dark-first/light theme and local static artwork.

```bash
npm ci
npm run typecheck
npm run dev
```
Open `http://localhost:3000`; default API base `http://localhost:8080/api/v1`. Set `NEXT_PUBLIC_API_BASE_URL` before build for other deployment endpoints and set the backend exact `FRONTEND_ORIGIN`. Monaco local assets are copied automatically before development or build. Use `npm run build`, `npx playwright install chromium` and `npm run test:e2e` with a disposable live backend. For full stack setup and upgrade details, consult `../docs/V4_RUN_GUIDE.md` in the consolidated distribution. AI and execution are disabled unless backend providers are configured. Challenge Monaco completions are lightweight lexical suggestions, not server-side Java language intelligence.
