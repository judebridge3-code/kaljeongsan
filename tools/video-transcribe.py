import sys, wave, numpy as np, sherpa_onnx, json, glob, os
wav, kind, mdir, lang = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
w = wave.open(wav); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
# cut into ~12 s pieces at the quietest point near each boundary
def cuts(x, sr, target=12.0, search=2.5):
    pts=[0]; n=len(x); win=int(0.2*sr)
    while pts[-1] + int((target+search)*sr) < n:
        c = pts[-1] + int(target*sr)
        lo, hi = c-int(search*sr), c+int(search*sr)
        best, bi = 1e9, c
        for i in range(lo, hi, int(0.05*sr)):
            e = float(np.sqrt(np.mean(x[i:i+win]**2)))
            if e < best: best, bi = e, i+win//2
        pts.append(bi)
    pts.append(n); return pts
p = cuts(x, sr)
def f(pat):
    g = glob.glob(os.path.join(mdir, '**', pat), recursive=True); return g[0] if g else None
if kind == 'whisper':
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f('*encoder.int8.onnx'), decoder=f('*decoder.int8.onnx'), tokens=f('*tokens.txt'), language=lang, task='transcribe', num_threads=2)
else:
    rec = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=f('model.int8.onnx'), tokens=f('tokens.txt'), language=lang, use_itn=True, num_threads=2)
out=[]
for a,b in zip(p[:-1], p[1:]):
    s = rec.create_stream(); s.accept_waveform(sr, x[a:b]); rec.decode_stream(s)
    out.append((round(a/sr,1), round(b/sr,1), s.result.text.strip()))
    print(f'[{a/sr:6.1f}-{b/sr:6.1f}] {s.result.text.strip()}', flush=True)
