from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import io,sys
root=Path(__file__).resolve().parents[1]
for directory in sorted((root/'projects').iterdir()):
    if not directory.is_dir(): continue
    buffer=io.BytesIO()
    with ZipFile(buffer,'w',compression=ZIP_DEFLATED) as z:
        for p in sorted(directory.rglob('*')):
            if p.is_file() and not any(x in ('target','__pycache__','.git') for x in p.relative_to(directory).parts):
                info=ZipInfo(str(Path(directory.name)/p.relative_to(directory)),(2026,12,20,0,0,0))
                info.compress_type=ZIP_DEFLATED
                z.writestr(info,p.read_bytes())
    target=root/'public/projects'/f'{directory.name}.zip'
    if '--check' in sys.argv: assert target.read_bytes()==buffer.getvalue(),target
    else:target.write_bytes(buffer.getvalue())
print('PASS 4 standalone capstone archives')
