# Java Traffic Gate

A runnable local service demonstrating bounded concurrency, rate limits, HTTP 429, Retry-After and metrics.

## Run
Install JDK 21 and Python 3 (tests only). From this folder:
```bash
java Gate.java 9093 5
```
Open http://127.0.0.1:9093/. Send requests to exhaust the shared five-per-minute budget, then inspect metrics. Stop with Ctrl+C. Run tests separately with `python3 test.py`, which starts an isolated process.

## Architecture
Browser → HTTP handler → bounded worker executor → synchronized shared fixed-window budget → HTTP result → metrics.

- Invalid sizes never consume the budget. Accepted work returns 200; exhausted budget returns 429 with a relative Retry-After.
- This is a single-process lab, not a production rate limiter. A distributed service needs shared atomic counters, authentication, trusted client identifiers, a reverse proxy with request deadlines/body limits, a saturation policy, persistent telemetry, and load testing.
- Fixed window boundaries permit bursts. Compare sliding-window and token-bucket approaches.

## Milestones
1. Run the UI and tests. Record 5 accepted, 7 limited across 12 test requests.
2. Explain why the counter must be updated atomically.
3. Add a per-client budget with a bounded, expiring key store (don't trust arbitrary forwarded IP headers).
4. Add a token bucket using a controllable clock and test refill boundaries.
5. Document metrics, overload handling, and operational limits. Never expose the reference server publicly.
