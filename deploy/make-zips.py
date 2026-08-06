"""Split dist/ into two <10MB zips (lightbox photos apart) for hPanel upload."""
import zipfile
import os
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'

z1 = zipfile.ZipFile(root / 'deploy-part1.zip', 'w', zipfile.ZIP_DEFLATED)
z2 = zipfile.ZipFile(root / 'deploy-part2.zip', 'w', zipfile.ZIP_DEFLATED)
for p in dist.rglob('*'):
    if not p.is_file():
        continue
    rel = p.relative_to(dist).as_posix()
    (z2 if rel.startswith('assets/sphere/l') else z1).write(p, rel)
z1.close()
z2.close()

for n in ['deploy-part1.zip', 'deploy-part2.zip']:
    print(n, round(os.path.getsize(root / n) / 1024 / 1024, 2), 'MB')
