"""Recreate a saved source tree without a Git server or account."""
import json
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
index = json.loads((root / 'history/snapshots.json').read_text(encoding='utf-8'))
if len(sys.argv) != 3:
    print('Usage: python3 history/restore.py REVISION NEW_DIRECTORY')
    for key, entries in index.items():
        print(key, len(entries), 'files')
    sys.exit(0 if len(sys.argv) == 1 else 2)
matches = [key for key in index if key.startswith(sys.argv[1])]
if len(matches) != 1:
    sys.exit('Give a unique revision prefix.')
rev = matches[0]
out = Path(sys.argv[2]).resolve()
if out.exists():
    sys.exit('Choose a new directory. No files have been changed.')
for name, src in index[rev].items():
    source, target = (root/src).resolve(), (out/name).resolve()
    if root not in source.parents or out not in target.parents:
        sys.exit('Invalid path.')
    target.parent.mkdir(exist_ok=True, parents=True)
    shutil.copyfile(source, target)
print('Restored',rev,'to',out)
