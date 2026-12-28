"""Rebuild the local review ledger. Model suggestions never become learner copy."""
import csv
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
from bisaya_variants import prompt_variants

review = Path('review/languages')
edits = json.loads(Path('src/lib/lesson-translations.json').read_text())
fil_edits = json.loads(Path('src/lib/fil-source-translations.json').read_text())
with (review / 'pack-drafts.csv').open(encoding='utf-8-sig') as stream:
    source = list(csv.reader(stream))[1:]
# Keep original review row IDs stable after source corrections. Stale
# automatic suggestions for superseded text must not be displayed.
notice = next(p for p in json.loads(Path('packs/grade11-read-week1.json').read_text())['lessons']['g11-ec-reading']['passages'] if p['id']=='water')
updated = {2964:notice['paras'][1], 2274:next(q['why'] for q in notice['qs'] if q['q']=='What should residents do when the water first comes back?')}
for row, grade, heading in [(1413,8,'Magnitude and intensity'), (1419,10,'The electromagnetic spectrum')]:
    pack = json.loads(Path(f'packs/grade{grade}-sci-week2.json').read_text())
    def paragraphs(node):
        if isinstance(node,dict):
            if node.get('h') == heading:
                yield node['p'][0]
            for child in node.values():
                yield from paragraphs(child)
        elif isinstance(node,list):
            for child in node:
                yield from paragraphs(child)
    updated[row], = paragraphs(pack)
for number, text in updated.items():
    source[number-1][1:4] = [text, '', '']
extras = {}
for file in sorted(Path('packs').glob('*.json')):
    for skill, lesson in json.loads(file.read_text())['lessons'].items():
        if not isinstance(lesson, dict):
            continue
        for passage in lesson.get('passages', []):
            fields = {'title': [passage['title']], 'text': passage.get('lines', passage.get('paras', [])),
                      'question': [q['q'] for q in passage['qs'] if 'q' in q]}
            for field, values in fields.items():
                for value in values:
                    for text in value if isinstance(value,list) else [value]:
                        extras[text] = (skill+'/'+passage['id']+' '+field,
                                        'fil' if lesson.get('lang') == 'fil' or '-fil-' in skill or '-mk-' in skill or 'filipino' in skill else 'en')
for row in source:
    extras.pop(row[1],None)

def safe(cell):
    return "'"+cell if cell.lstrip().startswith(('=', '+', '-', '@')) else cell

def flags(original, translated):
    if not translated:
        return ['missing']
    result = []
    for label, pattern in [('values',r'\d+(?:\.\d+)?'), ('slots',r'\{\w+\}|_{2,}'),
                           ('symbols',r'[÷×±%°₱²³√≈≠≤≥]')]:
        if Counter(re.findall(pattern,original)) != Counter(re.findall(pattern,translated)):
            result.append(label)
    if original.endswith('?') and not translated.endswith('?'):
        result.append('question')
    if re.search(r'\b(\w{3,})(?:\s+\1){2,}\b',translated,re.I):
        result.append('repetition')
    if len(translated) < len(original)*.48 or len(translated) > len(original)*3:
        result.append('length')
    for name in re.findall(r'\b(?:Joy|Mila|PAGASA|Cebu|Ben|Lina|Rico|Tonyo|Bea|Lolo|Lola|burnay)\b',original):
        if name not in translated:
            result.append(name)
    return result

audio_dir = review/'audio'
recordings = set(json.loads((audio_dir/'index.json').read_text())) if (audio_dir/'index.json').exists() else set()
variants = prompt_variants()
def audio_state(text):
    if text in variants:
        states = {audio_state(phrase) for phrase in variants[text]}
        for state in ('No matching clip', 'Missing file', 'Generated, needs listening review'):
            if state in states:
                return state
        return 'Preview only'
    if not text:
        return 'Awaiting text'
    filename = hashlib.sha256(text.encode()).hexdigest()[:16]+'.mp3'
    if text not in recordings:
        candidate = review/'audio-review'/filename
        if candidate.is_file() and candidate.stat().st_size:
            return 'Generated, needs listening review'
        return 'No matching clip'
    path = audio_dir/filename
    return 'Preview only' if path.is_file() and path.stat().st_size else 'Missing file'

machine = {}
if len(sys.argv)>1:
    for line in Path(sys.argv[1]).read_text().splitlines():
        i,answer = json.loads(line)
        if i+1 not in updated:
            machine[i] = answer.splitlines()
total = Counter()
with (review/'translation-audit.csv').open('w',encoding='utf-8-sig',newline='') as f:
    out = csv.writer(f)
    out.writerow(['Row','Skill / field','Source language','Original','Original Filipino draft','Original Cebuano draft',
                  'Draft flags','Second pass','Filipino or English suggestion','Cebuano suggestion','Suggestion flags',
                  'Edited Filipino or English','Edited Cebuano','Status','Edited text flags','Cebuano recording'])
    for i,r in enumerate(source+[[context,text,'','',lang] for text,(context,lang) in extras.items()]):
        ctx,text,fil,ceb = r[:4]
        lang = 'en' if i<len(source) else r[4]
        def check(a,b):
            return ', '.join(label+': '+issue for label,t in [('en' if lang=='fil' else 'fil',a),('ceb',b)] for issue in flags(text,t))
        initial = check(fil,ceb)
        proposal = machine.get(i,[])
        a,b = proposal if len(proposal)==2 else ('','')
        a,b = (fil if a=='=' else a),(ceb if b=='=' else b)
        state = 'Pending' if i not in machine else 'Inspect response' if len(proposal)!=2 else 'Model only'
        edit = (fil_edits if lang=="fil" else edits).get(text,['',''])
        status = 'Edited' if edit[0] else 'Needs language review'
        total[status]+=1
        audio = audio_state(edit[1])
        total[audio]+=1
        if i<len(source) and initial and i+1 not in updated:
            total['Flags in original rows']+=1
        out.writerow([i+1,*map(safe,[ctx,lang,text,fil,ceb,initial,state,a,b,check(a,b) if proposal else '',*edit,status,check(*edit) if edit[0] else '',audio])])
print(len(source),'originals,',len(extras),'additional,',len(machine),'second-pass results',dict(total))
