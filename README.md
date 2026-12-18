# Java Academy frontend v6.0.1
Next.js/React app. Root is the approved connected history-aware academy. /workspace retains the detailed previous IDE, tests, portfolio, quizzes and account screens, requiring a verified bearer session (public opt-in portfolio exception).
```bash
npm ci
npm run typecheck
npm run build
npm run dev
```
Set NEXT_PUBLIC_API_BASE_URL to your public backend base ending /api/v1 (no secrets). See V6_RELEASE_AND_DEPLOYMENT.md. The runtime test expects sibling backend content fixture in the complete archive. Browser-native tests and real integration remain deployment gates.
