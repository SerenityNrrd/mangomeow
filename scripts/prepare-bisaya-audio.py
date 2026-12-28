"""Generate private listening candidates only. Run with the local MangoMeow voice environment."""
import hashlib
import json
import os
import re
import subprocess
import unicodedata
from pathlib import Path
from bisaya_variants import prompt_variants

os.environ['HF_HUB_OFFLINE'] = '1'
os.environ['HF_HUB_DISABLE_TELEMETRY'] = '1'
import torch
from transformers import AutoTokenizer, VitsModel

root = Path(__file__).resolve().parents[1]
model_dir = Path.home() / 'Library/Application Support/MangoMeow/mms-tts-ceb'
review = root / 'review/languages'
clips = review / 'audio-review'
clips.mkdir(parents=True, exist_ok=True)
published = set(json.loads((review/'audio/index.json').read_text()))
spoken = json.loads((review/'spoken-ceb.json').read_text())
torch.set_num_threads(3)
model = VitsModel.from_pretrained(model_dir,local_files_only=True).eval()
tokenizer = AutoTokenizer.from_pretrained(model_dir,local_files_only=True)

def sentences():
    variants = prompt_variants()
    yield from (text for text in spoken if text in published)
    for filename in ['lesson-translations', 'fil-source-translations']:
        for _, ceb in json.loads((root/f'src/lib/{filename}.json').read_text()).values():
            for phrase in variants.get(ceb, [ceb]):
                if phrase not in published:
                    yield phrase

def speech(text):
    # Only normalize well-defined references. Equations, dates, blanks and
    # unrecognized numbers still require a separately checked spoken script.
    numbers = {'1':'uno', '2':'dos', '3':'tres', '4':'kuwatro', '5':'singko'}
    text = re.sub(r'\b(parapo|Purok|Grado|Signal No\.) ([1-5])\b',
                  lambda m: m[1].replace(' No.', ' numero')+' '+numbers[m[2]],text,flags=re.I)
    text = re.sub(r'\bDr\. ', 'Doktor ', text)
    value = unicodedata.normalize('NFD',text.lower().replace('’',"'"))
    value = ''.join(c for c in value if not unicodedata.combining(c))
    # Never drop a number, blank, equation or unfilled parameter during tokenization.
    if not re.fullmatch(r"""[a-z ,.?!'“”"—…-]+""",value):
        return None
    chunks = []
    while len(value) > 260:
        cut = 0
        for pattern in [r'[.!?] *[”"]? +', r'[,—] +', r' +']:
            cuts = [m.end() for m in re.finditer(pattern,value[:260]) if m.end() >= 70]
            if cuts:
                cut = cuts[-1]
                break
        if not cut:
            return None
        chunks.append(value[:cut].strip())
        value = value[cut:].strip()
    if value:
        chunks.append(value)
    return chunks

@torch.inference_mode()
def render(text):
    name = hashlib.sha256(text.encode()).hexdigest()[:16]
    dest = clips/(name+'.mp3')
    script = spoken.get(text, text)
    receipt = dest.with_suffix('.spoken.txt')
    previous = receipt.read_text() if receipt.exists() else text
    if dest.exists() and previous == script:
        return
    value = []
    for phrase in script.splitlines():
        segment = speech(phrase)
        if not segment:
            value = []
            break
        value.extend(segment)
    if not value:
        print('Needs spoken script:', name, flush=True)
        return
    torch.manual_seed(123)
    hz = model.config.sampling_rate
    parts = []
    for chunk in value:
        if not re.search('[a-z]',chunk):
            print('Needs spoken script:', name, flush=True)
            return
        wave = model(**tokenizer(chunk,return_tensors='pt')).waveform.flatten()
        if not torch.isfinite(wave).all() or wave.abs().max() < .005 or len(wave) < hz/10:
            print('Check synthesis:',name,flush=True)
            return
        if parts:
            parts.append(torch.zeros(hz//4))
        parts.append(wave)
    wave = torch.cat(parts)
    tmp = clips/(name+'.tmp.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(hz),'-ac','1',
                    '-i','-','-b:a','32k',str(tmp)],input=wave.numpy().tobytes(),check=True)
    tmp.rename(dest)
    if script != text:
        receipt.write_text(script)
    else:
        receipt.unlink(missing_ok=True)
    with (clips/'candidates.jsonl').open('a') as stream:
        print(json.dumps([text,dest.name,len(wave)/hz],ensure_ascii=False),file=stream)

for text in dict.fromkeys(sorted(sentences(), key=lambda t: t not in spoken)):
    render(text)
