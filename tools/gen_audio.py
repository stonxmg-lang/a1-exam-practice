"""Generate site audio with Kokoro (offline neural TTS).
usage: python3 tools/gen_audio.py MODEL.onnx VOICES.bin [--voice bf_emma] [--only-missing] [--test]
Needs: pip install kokoro-onnx; ffmpeg. Reads audio_list.json made by tools/audio_list.js"""
import json, os, subprocess, sys, soundfile as sf
from kokoro_onnx import Kokoro
model, voices = sys.argv[1], sys.argv[2]
voice = 'bf_emma'
if '--voice' in sys.argv: voice = sys.argv[sys.argv.index('--voice') + 1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
k = Kokoro(model, voices)
SAY = {'USA': 'U S A', 'ID card': 'I D card', 'Kyrgyz': 'Kyrgyz', 'Azerbaijani': 'Azerbaijani'}
def speak(text, path, v, speed=0.9):
    t = SAY.get(text, text)
    lang = 'en-gb' if v.startswith('b') else 'en-us'
    samples, sr = k.create(t, voice=v, speed=speed, lang=lang)
    tmp = path + '.wav'
    sf.write(tmp, samples, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '56k', path], check=True)
    os.remove(tmp)
if '--test' in sys.argv:
    for v in ['bf_emma', 'bf_isabella', 'af_heart', 'am_michael', 'bm_george']:
        speak('Hello! My name is Sara. I am from Spain. She has got two brothers.', os.path.join(root, 'audio/test', v + '.mp3'), v)
        print('test', v)
    sys.exit()
items = json.load(open(os.path.join(root, 'audio_list.json')))
n = 0
for f, text in items.items():
    p = os.path.join(root, f)
    if '--only-missing' in sys.argv and os.path.exists(p): continue
    speak(text, p, voice); n += 1
print('generated', n, 'files with voice', voice)
