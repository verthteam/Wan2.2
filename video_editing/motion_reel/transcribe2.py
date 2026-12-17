import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
wav, out, model = sys.argv[1], sys.argv[2], sys.argv[3]
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, info = m.transcribe(a, word_timestamps=True, language="en", beam_size=5, condition_on_previous_text=False,
    initial_prompt="Hi everyone. Today, I'm talking about sales, clients, and founders. Let's get into it.", vad_filter=True, vad_parameters=dict(min_silence_duration_ms=300))
words=[]
for s in segs:
    for x in s.words: words.append(dict(w=x.word.strip(), s=round(x.start,3), e=round(x.end,3), p=round(x.probability,2)))
json.dump(words, open(out,"w"), indent=0)
print(' '.join(f"{i}:{x['w']}@{x['s']:.2f}" for i,x in enumerate(words)))
