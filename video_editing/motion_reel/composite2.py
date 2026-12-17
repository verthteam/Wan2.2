import sys, subprocess, numpy as np, cv2, json, os, math
W,H,FPS=1080,1920,30
cfg=json.load(open(sys.argv[1])); src=cfg['src']; ovdir=sys.argv[2]; out=sys.argv[3]; stills=[float(v) for v in sys.argv[4:]]
SPEED=cfg.get('speed',1.1); END=cfg['end']; AX,AY=cfg.get('anchor',[540,780])
clamp=lambda v,a=0,b=1:max(a,min(b,v)); lin=lambda t,a,b:clamp((t-a)/(b-a))
eOut=lambda p:1-(1-p)**3
def eInOut(p): return 4*p*p*p if p<.5 else 1-((-2*p+2)**3)/2
def eBack(p): c1=1.70158;c3=c1+1;return 1+c3*(p-1)**3+c1*(p-1)**2
def zoom(t):
    z=1.0
    for a,b,z0,z1,*mode in cfg['zoom']:
        if a<=t<b:
            m=mode[0] if mode else 'lin'
            p=lin(t,a,b)
            if m=='lin': z=z0+(z1-z0)*p
            elif m=='punch': z=z0+(z1-z0)*eOut(lin(t,a,a+.12))
            elif m=='bounce': z=z0+(z1-z0)*eBack(lin(t,a,a+.3))
            else: z=z0+(z1-z0)*eInOut(p)
            break
    return z
def shake(t):
    dx=dy=0.0
    for s in cfg.get('shakes',[]):
        if s<=t<s+.35:
            k=(1-(t-s)/.35); dx+=math.sin((t-s)*90)*18*k; dy+=math.cos((t-s)*70)*12*k
    return dx,dy
def pip_s(t,p):
    if t<p['tin'] or t>p['tout']: return 0
    return min(eBack(lin(t,p['tin'],p['tin']+.3)), eOut(lin(t,p['tout'],p['tout']-.15)))
def split_p(t):
    for s in cfg.get('split',[]):
        if s['t0']<=t<=s['t1']: return min(eInOut(lin(t,s['t0'],s['t0']+.45)),eInOut(lin(t,s['t1'],s['t1']-.45))),s
    return 0,None
yy,xx=np.mgrid[0:H,0:W]
bg=np.zeros((H,W,3),np.float32); g=(yy/H)[...,None]; bg[:]=np.array([2,26,69])*(1-g)+np.array([5,11,28])*g
def roundmask(w,h,r):
    m=np.ones((h,w),np.float32); Y,X=np.mgrid[0:h,0:w]
    for cx,cy in ((r,r),(w-r-1,r),(r,h-r-1),(w-r-1,h-r-1)):
        sel=((X<r)|(X>w-r-1))&((Y<r)|(Y>h-r-1))
        d=np.sqrt((X-cx)**2+(Y-cy)**2); corner=((X-cx)*(1 if cx>r else -1)>=0)&((Y-cy)*(1 if cy>r else -1)>=0)
        m[sel&corner]=np.clip(r-d[sel&corner]+.5,0,1)
    return m[...,None]
def trans_fx(t):
    for i,tr in enumerate(cfg.get('trans',[])):
        c=tr['t']; ty=tr['type']
        if ty=='whip' and abs(t-c)<0.11: return ('whip',1-abs(t-c)/0.11,-1 if t<c else 1,i)
        if ty=='zoom' and c<=t<c+0.32: return ('zoom',1-(t-c)/0.32,0,i)
        if ty=='glitch' and c-0.07<=t<c+0.12: return ('glitch',1-abs(t-c)/0.12,0,i)
    return None
GR=cfg.get('grade')
if GR:
    _yy,_xx=np.mgrid[0:H,0:W].astype(np.float32); _r2=((_xx-W/2)/(W*0.62))**2+((_yy-H*0.45)/(H*0.6))**2
    VIG=(1-GR.get('vignette',0.25)*np.clip(_r2,0,1.6)**1.3)[...,None].astype(np.float32)
    _x=(np.arange(256,dtype=np.float32)/255)**GR.get('gamma',1.0)
    _c=GR.get('contrast',0.12); _curve=_x+_c*np.sin(2*np.pi*(_x-0.5))*-1/(2*np.pi)*2*np.pi*0.5*(1-np.abs(2*_x-1))
    _curve=np.clip(GR.get('lift',0.025)+_curve*(1-GR.get('lift',0.025)-GR.get('roll',0.03)),0,1)
    CURVE=(_curve*255).astype(np.float32)
def grade(fr):
    f=CURVE[fr]                      # filmic S-curve with lifted blacks / rolled highlights (per channel LUT)
    lum=(0.2126*f[...,0]+0.7152*f[...,1]+0.0722*f[...,2])[...,None]/255
    sh=(1-lum)**2; hi=lum**2
    # skin protection: reduce toning where hue is skin-like (r>g>b)
    skin=np.clip(((f[...,0]-f[...,1])/40)*((f[...,1]-f[...,2])/30),0,1)[...,None]
    tone=1-0.6*skin
    f=f+tone*(sh*np.array(GR.get('shadow',[-7,2,9]),np.float32)+hi*np.array(GR.get('high',[8,3,-6]),np.float32))
    g=(0.2126*f[...,0]+0.7152*f[...,1]+0.0722*f[...,2])[...,None]
    f=g+(f-g)*GR.get('sat',0.93)
    f=f*VIG
    gs=GR.get('grain',0)
    if gs: f=f+np.random.default_rng().normal(0,gs,(H//2,W//2,1)).astype(np.float32).repeat(2,0).repeat(2,1)
    return np.clip(f,0,255).astype(np.uint8)
def compose(t,raw):
    z=zoom(t); dx,dy=shake(t)
    fx=trans_fx(t)
    if fx and fx[0]=='whip': dx+=fx[2]*-1*160*fx[1]
    if fx and fx[0]=='zoom': z*=1+0.2*eOut(fx[1])**1
    if abs(z-1)>1e-4 or dx or dy:
        M=np.float32([[z,0,AX-z*AX+dx],[0,z,AY-z*AY+dy]]); fr=cv2.warpAffine(raw,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    else: fr=raw
    if fx and fx[0]=='whip':
        L=int(10+110*fx[1]); k=np.ones((1,L),np.float32)/L; fr=cv2.filter2D(fr,-1,k)
    if fx and fx[0]=='zoom' and fx[1]>0.35:
        acc=fr.astype(np.float32); n=4
        for j in range(1,n):
            zz=1+0.025*j*fx[1]; M=np.float32([[zz,0,AX-zz*AX],[0,zz,AY-zz*AY]]); acc+=cv2.warpAffine(fr,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        fr=(acc/n).astype(np.uint8)
    if fx and fx[0]=='glitch':
        k=fx[1]; o=int(28*k); g=fr.copy(); g[:,:,0]=np.roll(fr[:,:,0],o,1); g[:,:,2]=np.roll(fr[:,:,2],-o,1)
        rng=np.random.default_rng(int(t*1000))
        for _ in range(5):
            y0=int(rng.integers(0,H-80)); h=int(rng.integers(20,90)); g[y0:y0+h]=np.roll(g[y0:y0+h],int(rng.integers(-90,90)*k),1)
        fr=g
    if GR: fr=grade(fr)
    f=fr.astype(np.float32)
    sp,s=split_p(t)
    if sp>0:
        sc=1-(1-s['scale'])*sp; w=int(W*sc); h=int(H*sc); cy=int((H/2)*(1-sp)+s['cy']*sp); cx=W//2
        small=cv2.resize(fr,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)
        # crop to a box of height box_h (centred on the face area)
        bh=int(h*(1-sp)+min(h,s['box_h'])*sp); oy=int((h-bh)*s.get('crop_y',0.42))
        small=small[oy:oy+bh]; m=roundmask(w,bh,int(46*sp)+1)
        f=bg.copy(); y0=cy-bh//2; x0=cx-w//2
        ys0,ys1=max(0,y0),min(H,y0+bh); xs0,xs1=max(0,x0),min(W,x0+w)
        f[ys0:ys1,xs0:xs1]=f[ys0:ys1,xs0:xs1]*(1-m[ys0-y0:ys1-y0,xs0-x0:xs1-x0])+small[ys0-y0:ys1-y0,xs0-x0:xs1-x0]*m[ys0-y0:ys1-y0,xs0-x0:xs1-x0]
    return f
def overlay(f,ov):
    if ov is None: return f
    a=ov[:,:,3:4].astype(np.float32)/255; return f*(1-a)+ov[:,:,2::-1].astype(np.float32)*a
def pips(f,t,raw):
    for p in cfg.get('pips',[]):
        s=pip_s(t,p)
        if s<=0.01: continue
        sx,sy,ss=p['src']; c=raw[max(0,sy-ss//2):sy+ss//2,max(0,sx-ss//2):sx+ss//2]
        d=max(2,int(2*(p['r']-8)*s)); c=cv2.resize(c,(d,d),interpolation=cv2.INTER_AREA).astype(np.float32)
        r=d/2; Y,X=np.mgrid[0:d,0:d]; m=np.clip(r-np.sqrt((X+.5-r)**2+(Y+.5-r)**2),0,1)[...,None]
        y0,x0=p['cy']-d//2,p['cx']-d//2
        if y0>=0 and x0>=0 and y0+d<=H and x0+d<=W: f[y0:y0+d,x0:x0+d]=f[y0:y0+d,x0:x0+d]*(1-m)+c*m
    return f
def fin(f,t):
    f*=eOut(lin(t,0,.25)); return np.clip(f+.5,0,255).astype(np.uint8)
if stills:
    cap=cv2.VideoCapture(src)
    for t in stills:
        cap.set(cv2.CAP_PROP_POS_MSEC,min(t,cfg['src_end']-.05)*1000); ok,fr=cap.read(); raw=cv2.cvtColor(fr,cv2.COLOR_BGR2RGB)
        f=compose(t,raw); f=overlay(f,cv2.imread(os.path.join(ovdir,f"t_{'%g'%t}.png"),cv2.IMREAD_UNCHANGED)); f=pips(f,t,raw)
        cv2.imwrite(os.path.join(out,f"c_{t:05.2f}.jpg"),fin(f,t)[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,85])
    sys.exit()
dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf','scale=out_color_matrix=bt709:in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:in_range=pc:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-c:v','libx264','-crf','16','-preset','slow','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out],stdin=subprocess.PIPE)
SFPS=cfg.get('src_fps',50); N=int(round(END/SPEED*FPS)); sidx=-1; last=None
for i in range(N):
    t=i/FPS*SPEED; want=int(round(t*SFPS))
    while sidx<want:
        b=dec.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        last=np.frombuffer(b,np.uint8).reshape(H,W,3); sidx+=1
    f=compose(t,last); f=overlay(f,cv2.imread(os.path.join(ovdir,f'{i:05d}.png'),cv2.IMREAD_UNCHANGED)); f=pips(f,t,last)
    enc.stdin.write(fin(f,t).tobytes())
dec.stdout.close(); enc.stdin.close(); enc.wait()
