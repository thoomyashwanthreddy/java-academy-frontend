"""Local production-build checks. No public service stress test."""
import urllib.request, urllib.error, sys, concurrent.futures, time, statistics, json
from urllib.parse import urlsplit
base=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000').rstrip('/')
u=urlsplit(base)
assert u.scheme=='http' and u.hostname in ('localhost','127.0.0.1','::1') and not u.path and not u.username and not u.query and not u.fragment
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def get(path):
    start=time.perf_counter()
    with opener.open(base+path,timeout=10) as r:return r.status,r.headers,r.read(),(time.perf_counter()-start)*1000
code,h,body,_=get('/')
assert code==200 and b'Java Brew' in body
assert h.get('X-Content-Type-Options')=='nosniff'
assert h.get('X-Frame-Options')=='DENY'
assert h.get('Referrer-Policy')=='no-referrer'
assert "frame-ancestors 'none'" in h.get('Content-Security-Policy','')
assert not h.get('X-Powered-By')
public=json.loads(get('/academy-v6/guest.json')[2])
assert public['release']['version']=='7.1.0' and len(public['NEW_CHALLENGES'])==36
assert get('/academy-v6/runtime.mjs')[0]==200
assert get('/sw.js')[0]==200
print('PASS frontend HTTP security headers, production HTML, public catalog and static runtime.')
paths=['/','/academy-v6/runtime.mjs','/academy-v6/academy.css','/academy-v6/guest.json']
def probe(i):
    try:
        code,_,_,ms=get(paths[i%len(paths)])
        return code,ms
    except Exception:return 0,10000
start=time.perf_counter();count=120
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:results=list(pool.map(probe,range(count)))
elapsed=time.perf_counter()-start
latencies=sorted(ms for _,ms in results);p95=latencies[int(.95*len(latencies))-1];bad=sum(code!=200 for code,_ in results)
print(f'Frontend read load: requests={count} workers=8 failures={bad} p50={statistics.median(latencies):.1f}ms p95={p95:.1f}ms rate={count/elapsed:.1f} req/s')
assert bad==0 and p95<3000
