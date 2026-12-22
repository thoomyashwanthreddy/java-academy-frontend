# Inventory API — Java 21
```bash
java Inventory.java inventory.txt 9091
```
Open http://127.0.0.1:9091. In a second terminal run:
```bash
curl http://127.0.0.1:9091/api/inventory
curl -i -H 'Content-Type: text/plain' -H 'Idempotency-Key: order-1' --data '2' http://127.0.0.1:9091/api/orders
python3 test.py
```
Trace browser → HTTP handler → validation → synchronized reservation → atomic file store → response. Same key and quantity returns 200; first success 201; altered replay or insufficient stock 409. The Python test uses a separate temporary store and port. Inspect the requests in DevTools; explain why replay is checked before availability. Stop with Ctrl+C. Dedicated local demo, one server process per file; no real authentication, TLS, cross-process locks or durable fsync. Do not expose to internet. Extend with a product catalog and transaction-backed persistence.
