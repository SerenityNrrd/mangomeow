"""Compare unique source entries against a Git release after running audit-translations.py."""
import csv
import json
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
review = root / 'review/languages'
base = sys.argv[1] if len(sys.argv) > 1 else 'origin/main'
revision = subprocess.check_output(['git', 'rev-parse', '--verify', '--end-of-options',
                                    base + '^{commit}'], cwd=root, text=True).strip()


def translations(commit=None):
    entries = {}
    for lang, name in [('en', 'lesson-translations'), ('fil', 'fil-source-translations')]:
        path = f'src/lib/{name}.json'
        data = (subprocess.check_output(['git', 'show', f'{commit}:{path}'], cwd=root)
                if commit else (root / path).read_bytes())
        for source, pair in json.loads(data).items():
            if len(pair) == 2 and all(isinstance(v, str) and v.strip() for v in pair):
                entries[lang, source] = pair
    return entries


with (review / 'translation-audit.csv').open(encoding='utf-8-sig', newline='') as stream:
    rows = list(csv.DictReader(stream))
sources = {(r['Source language'], r['Original']): r for r in rows}
if not sources or len(sources) != len(rows):
    sys.exit('Empty audit or duplicate language and source keys. Check audit before counting.')
before = translations(revision)
now = translations()
lost = (sources.keys() & before.keys()) - now.keys()
if lost:
    sys.exit(f'Previously translated rows missing: {[sources[k]["Row"] for k in lost]}')
for key, row in sources.items():
    if now.get(key, ['', '']) != [row['Edited Filipino or English'], row['Edited Cebuano']]:
        sys.exit('Stale ledger. Run audit-translations.py before generating progress.')
for name, keys in [('remaining', sources.keys() - now.keys()),
                   ('added', (sources.keys() & now.keys()) - before.keys()),
                   ('missing-audio', {k for k, r in sources.items() if r['Cebuano recording'] == 'No matching clip'})]:
    with (review / f'{name}.csv').open('w', encoding='utf-8-sig', newline='') as out:
        writer = csv.DictWriter(out, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(r for k, r in sources.items() if k in keys)
    print(name, len(keys))
print('Total', len(rows), 'translated at', revision[:8], len(sources.keys() & before.keys()),
      'translated locally', len(sources.keys() & now.keys()), 'removed', len(lost))
