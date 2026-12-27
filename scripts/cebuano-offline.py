"""Local CC BY-NC 4.0 facebook/mms-tts-ceb audition. No network or release edits."""
import argparse
import os
import re
import unicodedata
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
import soundfile
import torch
from transformers import AutoTokenizer, VitsModel

root = Path.home() / "Library/Application Support/MangoMeow"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("text", help="One Cebuano sentence with numbers written as words")
parser.add_argument("output", type=Path, help="New WAV file")
parser.add_argument("--model", type=Path, default=root / "mms-tts-ceb")
args = parser.parse_args()
sentence = unicodedata.normalize("NFD", args.text.strip().lower().replace("’", "'"))
sentence = "".join(c for c in sentence if not unicodedata.combining(c))
if not re.fullmatch(r"""[a-z ,.?!'“”"—…-]{1,260}""",sentence) or not re.search("[a-z]",sentence):
    parser.error("Use a short sentence and spell out symbols, digits and abbreviations.")
if args.output.suffix.lower() != ".wav" or args.output.exists():
    parser.error("Choose an unused .wav filename.")
torch.set_num_threads(3)
model = VitsModel.from_pretrained(args.model,local_files_only=True).eval()
tokenizer = AutoTokenizer.from_pretrained(args.model,local_files_only=True)
torch.manual_seed(123)
with torch.inference_mode():
    audio = model(**tokenizer(sentence,return_tensors="pt")).waveform.flatten()
if not torch.isfinite(audio).all() or audio.abs().max() < .005:
    raise ValueError("No usable audio")
with args.output.open("xb") as file:
    soundfile.write(file,audio.numpy(),model.config.sampling_rate,format="WAV")
print(f"{len(audio)/model.config.sampling_rate:.2f}s at {model.config.sampling_rate} Hz")
