"""Run ONLY against a clean, dedicated capstone database, never the Academy database."""
from concurrent.futures import ThreadPoolExecutor
import json, urllib.request as u, urllib.error, time
base='http://127.0.0.1:9092'
def call(path='/api/inventory',key=None,n=None):
    r=u.Request(base+path,data=json.dumps({'quantity':n}).encode() if key is not None else None,headers={'Idempotency-Key':key,'Content-Type':'application/json'} if key is not None else {})
    try:
        with u.urlopen(r,timeout=10) as rsp:return rsp.status,rsp.read().decode()
    except urllib.error.HTTPError as e:return e.code,e.read().decode()
for _ in range(60):
    try:call();break
    except OSError:time.sleep(2)
assert json.loads(call()[1])=={'available':100,'orders':0},'Use a fresh disposable capstone DB'
assert call('/')[0]==200
assert call('/actuator/health')[0]==200
assert call('/api/orders','first',20)[0]==201
assert call('/api/orders','first',20)[0]==200
assert call('/api/orders','first',21)[0]==409
assert call('/api/orders','invalid',0)[0]==400
with ThreadPoolExecutor(8) as pool: results=list(pool.map(lambda i:call('/api/orders',f'order-{i}',20)[0],range(8)))
assert results.count(201)==4 and results.count(409)==4
assert json.loads(call()[1])=={'available':0,'orders':5}
print('PASS real PostgreSQL reservation transaction, constraint, replay, contention and health')
