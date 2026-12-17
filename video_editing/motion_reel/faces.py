import cv2, sys, json, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS)
casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
out=[]; i=0; prev=None
while True:
    ok, f = cap.read()
    if not ok: break
    if i % 5 == 0:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); small = cv2.resize(g, (540,960))
        fs = casc.detectMultiScale(small, 1.1, 6, minSize=(80,80))
        d = float(np.mean(np.abs(small.astype(int)-prev))) if prev is not None else 0
        prev = small.astype(int)
        box = max(fs, key=lambda r:r[2]*r[3]).tolist() if len(fs) else None
        if box: box=[v*2 for v in box]
        out.append(dict(t=round(i/fps,2), face=box, diff=round(d,1)))
    i+=1
json.dump(out, open(sys.argv[2],"w"))
for o in out:
    if int(o['t']*10)%10==0 or o['diff']>8: print(o)
