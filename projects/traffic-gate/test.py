"""End-to-end test, isolated local source process with a random free port."""
from pathlib import Path
import json, socket, subprocess, time, urllib.request as u, urllib.error
from concurrent.futures import ThreadPoolExecutor
with socket.socket() as s:
    s.bind(('127.0.0.1',0));port=s.getsockname()[1]
base=f'http://127.0.0.1:{port}'
def call(path,body=None):
    req=u.Request(base+path,data=body)
    try:
        with u.urlopen(req,timeout=5) as r:return r.status,r.headers,r.read()
    except urllib.error.HTTPError as e:return e.code,e.headers,e.read()
p=subprocess.Popen(['java',str(Path(__file__).with_name('Gate.java')),str(port),'5'])
try:
    for _ in range(80):
        try:
            assert call('/health')[0]==200
            break
        except OSError:time.sleep(.15)
    else:raise RuntimeError('Gate did not start')
    assert call('/')[0]==200
    assert call('/work',b'')[0]==400 and call('/work',b'x'*257)[0]==400
    with ThreadPoolExecutor(6) as executor:results=list(executor.map(lambda _:call('/work',b'event'),range(12)))
    assert sum(r[0]==200 for r in results)==5
    assert sum(r[0]==429 for r in results)==7
    assert all(int(r[1]['Retry-After'])>0 for r in results if r[0]==429)
    assert json.loads(call('/metrics')[2])=={'accepted':5,'rejected':7,'used':5,'limit':5}
    assert call('/unknown')[0]==404
    print('PASS local HTTP UI, validation, synchronized quota, 12 concurrent requests, retry header, metrics')
finally:
    p.terminate();p.wait(timeout=10)
