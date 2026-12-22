from pathlib import Path
import json,re,sys
root=Path(__file__).resolve().parents[1]
content=json.loads((root/'scripts/v7-content.json').read_text())
guest=json.loads((root/'public/academy-v6/guest.json').read_text())
catalog=guest['CATALOG']
for lane in content['lanes']:
 assert all(k in catalog for k in lane['lessons']),lane
 assert all(k in content['guides'] for k in lane['guides']),lane
for guide in content['guides'].values():
 assert all(k in catalog for k in guide['lessons']),guide
 assert len(guide['sections'])>=3 and guide['task'] and guide['rubric'] and all(u.startswith('https://') for _,u in guide['sources'])
p=root/'public/academy-v6/runtime.mjs'
s=p.read_text()
new,n=re.subn(r'^const V7_CONTENT=.*;$',lambda _: 'const V7_CONTENT='+json.dumps(content,ensure_ascii=False,separators=(',',':'))+';',s,flags=re.M)
assert n==1
if '--check' in sys.argv: assert new==s,'V7 content out of sync'
else:p.write_text(new)
print(f"PASS {len(content['lanes'])} atlas lanes, {len(content['guides'])} field guides, valid lesson links")
