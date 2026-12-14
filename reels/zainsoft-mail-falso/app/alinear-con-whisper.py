"""Alinea el guion (texto exacto) con los tiempos por palabra de whisper.
Uso (desde app/): python -I alinear-con-whisper.py ../trabajo/voz16.json ../audio/texto-para-elevenlabs.txt
Salida: src/reel/palabras.json (mismo formato que alinear-palabras.mjs: text, startMs, endMs, frase).
whisper escribe distinto algunas palabras (0 por «cero», 2. por «Dos:», X y Z por «xyz»): se emparejan por
secuencia y las que no coinciden toman el tiempo de las vecinas.
"""
import difflib
import json
import re
import sys
import unicodedata

wjson, texto = sys.argv[1], sys.argv[2]
W = [w for s in json.load(open(wjson, encoding='utf-8'))['segments'] for w in s['words']]
EQUIV = {'0': 'cero', '1': 'uno', '2': 'dos', '3': 'tres', 'mirad': 'mira', 'entra': 'entra'}


def norm(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = re.sub(r'[^a-z0-9]', '', t)
    return EQUIV.get(t, t)


txt = open(texto, encoding='utf-8').read()
frases = [f.strip() for f in re.split(r'(?<=[.?!:…])\s+', txt) if f.strip()]
S = [(p, fi) for fi, f in enumerate(frases) for p in f.split()]
a = [norm(p) for p, _ in S]
b = [norm(w['word']) for w in W]
tiempos = [None] * len(S)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1):
            tiempos[i1 + k] = (W[j1 + k]['start'], W[j1 + k]['end'])
    elif tag == 'replace':  # p. ej. «xyz.» contra «X y Z.»: repartir el tramo de whisper entre las palabras del guion
        t0, t1 = W[j1]['start'], W[j2 - 1]['end']
        n = i2 - i1
        for k in range(n):
            tiempos[i1 + k] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
# las que quedaron sin tiempo: entre la anterior y la siguiente
for i, t in enumerate(tiempos):
    if t is None:
        prev = tiempos[i - 1][1] if i and tiempos[i - 1] else 0
        nxt = next((x[0] for x in tiempos[i + 1:] if x), prev + 0.2)
        tiempos[i] = (prev, max(prev + 0.05, nxt))
out = []
for i, ((p, fi), (s, e)) in enumerate(zip(S, tiempos)):
    out.append({'text': (' ' if i else '') + p, 'startMs': round(s * 1000), 'endMs': round(e * 1000), 'frase': fi})
json.dump(out, open('src/reel/palabras.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(out), 'palabras')
print(' '.join(f"{w['text'].strip()}@{w['startMs'] / 1000:.2f}" for w in out))
