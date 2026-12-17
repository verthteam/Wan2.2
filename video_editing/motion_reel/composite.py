import sys, subprocess, numpy as np, cv2, math, os
W,H,FPS=1080,1920,30; SRC_END=52.86; END=54.6
SPEED=float(os.environ.get('SPEED','1'))
src, ovdir, out = sys.argv[1], sys.argv[2], sys.argv[3]; stills = [float(v) for v in sys.argv[4:]]
clamp=lambda v,a=0,b=1:max(a,min(b,v)); lin=lambda t,a,b:clamp((t-a)/(b-a))
eOut=lambda p:1-(1-p)**3
def eInOut(p): return 4*p*p*p if p<.5 else 1-((-2*p+2)**3)/2
def eBack(p): c1=1.70158;c3=c1+1;return 1+c3*(p-1)**3+c1*(p-1)**2
# zoom plan: (t0,t1,z0,z1) linear ramps; punches applied with short ease
SEG=[(0,6.15,1.0,1.06),(6.15,6.45,1.06,1.0),(6.45,13.16,1.0,1.02),(13.16,15.0,1.09,1.09),(15.0,15.3,1.09,1.0),(15.3,22.9,1.0,1.05),
     (22.9,23.6,1.05,1.0),(23.6,25.44,1.0,1.0),(25.44,26.1,1.1,1.1),(26.1,32.3,1.0,1.05),(32.3,39.6,1.0,1.0),(39.6,43.0,1.1,1.1),
     (43.0,43.6,1.0,1.0),(43.6,46.2,1.08,1.08),(46.2,99,1.0,1.06)]
PUNCH={13.16:1.02,25.44:1.0,39.6:1.0,43.6:1.0}  # punch-in starts: ease from previous zoom over .12s
def zoom(t):
    for (a,b,z0,z1) in SEG:
        if a<=t<b:
            if b-a<=0.71 and z0!=z1: z=z0+(z1-z0)*eInOut(lin(t,a,b))
            else: z=z0+(z1-z0)*lin(t,a,min(b,SRC_END))
            if a in PUNCH: z=PUNCH[a]+(z-PUNCH[a])*eOut(lin(t,a,a+.12))
            return z
    return 1.0
AX,AY=540,780
def pipScale(t):
    if t<32.55 or t>39.55: return 0
    return min(eBack(lin(t,32.55,32.9)), eOut(lin(t,39.55,39.38)))
def cutTop(t):
    if t<32.25 or t>39.75: return None
    return H*(1-eInOut(lin(t,32.25,32.63)))-H*eInOut(lin(t,39.45,39.75))
dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf','scale=out_color_matrix=bt709:in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
if not stills:
    enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:in_range=pc:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
        '-c:v','libx264','-crf','16','-preset','slow','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out],stdin=subprocess.PIPE)
N=int(round(END/SPEED*FPS)); last=None; SFPS=50; sidx=-1; yy,xx=np.mgrid[-132:132,-132:132]
mask_base=np.clip(132-np.sqrt((xx+.5)**2+(yy+.5)**2),0,1)
want={int(round(s/SPEED*FPS)) for s in stills}
for i in range(N):
    t=i/FPS*SPEED
    want_s=int(round(t*SFPS))
    while sidx<want_s:
        buf=dec.stdout.read(W*H*3)
        if len(buf)<W*H*3: break
        last=np.frombuffer(buf,np.uint8).reshape(H,W,3); sidx+=1
    if stills and i not in want:
        if i>max(want): break
        continue
    raw=last; z=zoom(t)
    frame=raw if abs(z-1)<1e-4 else cv2.warpAffine(raw,np.float32([[z,0,AX-z*AX],[0,z,AY-z*AY]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    f=frame.astype(np.float32)
    ovp=os.path.join(ovdir,f'{i:05d}.png') if not stills else os.path.join(ovdir,f't_{stills[sorted(want).index(i)] if False else 0}.png')
    if stills:
        cand=[s for s in stills if int(round(s/SPEED*FPS))==i][0]; ovp=os.path.join(ovdir,f"t_{('%g'%cand)}.png")
    ov=cv2.imread(ovp,cv2.IMREAD_UNCHANGED)
    if ov is not None:
        a=ov[:,:,3:4].astype(np.float32)/255; f=f*(1-a)+ov[:,:,2::-1].astype(np.float32)*a
    ps=pipScale(t); top=cutTop(t)
    if ps>0.01 and top is not None:
        c=raw[AY-330:AY+330,520-330:520+330]; d=max(2,int(264*ps)); c=cv2.resize(c,(d,d),interpolation=cv2.INTER_AREA).astype(np.float32)
        r=d/2; y_,x_=np.mgrid[0:d,0:d]; m=np.clip(r-np.sqrt((x_+.5-r)**2+(y_+.5-r)**2),0,1)[...,None]
        cx,cy=860,int(330+top); y0,x0=cy-d//2,cx-d//2
        if 0<=y0 and y0+d<=H: f[y0:y0+d,x0:x0+d]=f[y0:y0+d,x0:x0+d]*(1-m)+c*m
    # open fade
    f*=eOut(lin(t,0,.3))
    o=np.clip(f+.5,0,255).astype(np.uint8)
    if stills: cv2.imwrite(os.path.join(out,f"c_{t:05.2f}.jpg"),o[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,88])
    else: enc.stdin.write(o.tobytes())
dec.stdout.close()
if not stills: enc.stdin.close(); enc.wait()
