from pathlib import Path
import json,sys,re
r=Path(__file__).resolve().parents[1]
data=json.loads((r/'scripts/v7-plus-content.json').read_text())
guest=json.loads((r/'public/academy-v6/guest.json').read_text())
for k,x in data.items():
    assert x['topic'] in guest['CATALOG'],(k,x['topic'])
    assert x['source'].startswith('https://') and len(x['criteria'])>=2 and len(x['mechanism'])>150
code=(r/'scripts/v7-plus-ui.mjs').read_text().replace('__PLUS_CONTENT__',json.dumps(data,ensure_ascii=False,separators=(',',':')))
p=r/'public/academy-v6/runtime.mjs';s=p.read_text()
start='// BEGIN V7 PLUS\n';end='// END V7 PLUS\n'
if start in s:new=s[:s.index(start)]+start+code+end+s[s.index(end)+len(end):]
else:new=s.replace('function translateLegacy(h)',start+code+end+'\nfunction translateLegacy(h)')
if '--check' in sys.argv:assert s==new,'V7 plus UI out of sync'
else:p.write_text(new)
print('PASS',len(data),'applied masterclasses and synced application routes')
