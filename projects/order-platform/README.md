# Spring Boot order platform
A standalone Java 21, Spring Boot, PostgreSQL, Flyway and browser UI capstone. No connection to Java Brew learner data.
```bash
docker compose up -d --build
docker compose logs -f app
```
Open http://127.0.0.1:9092 and use the UI or curl:
```bash
curl http://127.0.0.1:9092/actuator/health
curl -i -H 'Content-Type: application/json' -H 'Idempotency-Key: first' -d '{"quantity":20}' http://127.0.0.1:9092/api/orders
docker compose exec postgres psql -U orders -d orders -c 'SELECT * FROM flyway_schema_history;'
```
For integration tests, use a fresh dedicated capstone DB (before using the UI): python3 test.py.
Stop with docker compose down (keeps data). Or start just postgres and run mvn spring-boot:run. Never reuse learner DB credentials. Trace transaction and row lock; race orders; inspect committed rows. Extend with product rows, authentication, an outbox and tracing; include migration and negative tests.
Local demo only: fixed demo credentials, localhost binding, no authentication/TLS, single hot inventory row. Do not publish this unchanged. Docker and Maven integration are CI-gated.
