import cv2, sys, numpy as np, json
cap=cv2.VideoCapture(sys.argv[1]); fps=cap.get(5); prev=None; top=[]; full=[]
while True:
    ok,f=cap.read()
    if not ok: break
    g=cv2.cvtColor(cv2.resize(f,(270,480)),cv2.COLOR_BGR2GRAY).astype(np.int16)
    if prev is not None:
        d=np.abs(g-prev); top.append(d[40:150].mean()); full.append(d.mean())
    else: top.append(0); full.append(0)
    prev=g
top=np.array(top); full=np.array(full)
def peaks(x,thr,gap):
    out=[];last=-99
    for i in range(1,len(x)-1):
        if x[i]>thr and x[i]>=x[i-1] and x[i]>=x[i+1] and (i-last)/fps>gap: out.append(round(i/fps,2)); last=i
    return out
cuts=peaks(full,12,0.4)
# graphic onsets: top-band change that starts from calm
ons=[];last=-99
for i in range(3,len(top)):
    if top[i]>3.0 and top[i-3:i].mean()<1.2 and (i-last)/fps>0.6: ons.append(round(i/fps,2)); last=i
json.dump(dict(cuts=cuts,ons=ons),open(sys.argv[2],'w'))
print('cuts',cuts); print('graphic onsets',ons)
