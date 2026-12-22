from pathlib import Path
from tempfile import TemporaryDirectory
from concurrent.futures import ThreadPoolExecutor
import urllib.request as u, urllib.error, subprocess, time, socket, json
with TemporaryDirectory() as d:
    with socket.socket() as s:
        s.bind(('127.0.0.1',0)); port=s.getsockname()[1]
    base=f'http://127.0.0.1:{port}'
    def call(path='/api/inventory',key=None,n=None):
        req=u.Request(base+path,data=str(n).encode() if key is not None else None,headers={'Idempotency-Key':key,'Content-Type':'text/plain'} if key is not None else {})
        try:
            with u.urlopen(req,timeout=3) as r: return r.status,r.read().decode()
        except urllib.error.HTTPError as e:return e.code,e.read().decode()
    p=None
    def start():
        proc=subprocess.Popen(['java',str(Path(__file__).with_name('Inventory.java')),d+'/data.txt',str(port)],stdout=subprocess.DEVNULL)
        for _ in range(80):
            try:call();return proc
            except OSError:time.sleep(.15)
        proc.terminate();raise RuntimeError('Server did not start')
    try:
        p=start()
        assert call('/')[0]==200 and json.loads(call()[1])['available']==10
        assert call('/api/orders','A',2)[0]==201
        assert call('/api/orders','A',2)[0]==200
        assert call('/api/orders','A',3)[0]==409
        assert call('/api/orders','bad key',1)[0]==400
        with ThreadPoolExecutor(8) as pool: status=list(pool.map(lambda i:call('/api/orders',f'B{i}',2)[0],range(8)))
        assert status.count(201)==4 and status.count(409)==4
        assert json.loads(call()[1])=={'available':0,'orders':5}
        p.terminate();p.wait(timeout=5);p=start()
        assert json.loads(call()[1])=={'available':0,'orders':5}
        assert call('/api/orders','A',2)[0]==200
        print('PASS HTTP UI, validation, retry, competing reservations, persistence')
    finally:
        if p is not None:p.terminate();p.wait(timeout=5)
