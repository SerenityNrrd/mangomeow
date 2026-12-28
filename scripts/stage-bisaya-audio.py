"""Assemble a private listening build without altering released audio."""
from pathlib import Path
from bisaya_variants import prompt_variants
import json,hashlib,shutil
root=Path(__file__).resolve().parents[1]
original=root/'media/ceb-preview'
out=root/'review/languages/listening-build'
out.mkdir(exist_ok=True)
review=out.parent/'audio-review'
manifest=json.loads((original/'index.json').read_text())
spoken=json.loads((out.parent/'spoken-ceb.json').read_text())
texts=set(manifest)
for filename in ['lesson-translations','fil-source-translations']:
    texts.update(t for _,t in json.loads((root/f'src/lib/{filename}.json').read_text()).values())
for phrases in prompt_variants().values():
    texts.update(phrases)
for text in sorted(texts):
    candidate=review/(hashlib.sha256(text.encode()).hexdigest()[:16]+'.mp3')
    receipt=candidate.with_suffix('.spoken.txt')
    if candidate.exists() and (receipt.read_text() if receipt.exists() else text)==spoken.get(text,text):
        source=candidate
    elif text in manifest:
        source=original/(manifest[text]+'.mp3')
    else:
        continue
    key=hashlib.sha256(source.read_bytes()).hexdigest()[:20]
    dest=out/(key+'.mp3')
    if not dest.exists(): shutil.copyfile(source,dest)
    manifest[text]=key
(out/'index.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(len(manifest),'phrases,',len(set(manifest.values())),'unique files')
