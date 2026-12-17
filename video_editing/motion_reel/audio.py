import numpy as np, subprocess, sys, wave
SR=48000; END=54.6; N=int(END*SR); rng=np.random.default_rng(7)
def tt(d): return np.arange(int(d*SR))/SR
def mtof(m): return 440*2**((m-69)/12)
def adsr(n,a,r,sus=1.0):
    e=np.ones(n)*sus; ai=min(n,int(a*SR)); e[:ai]=np.linspace(0,1,ai)*sus if ai else e[:ai]; ri=min(n,int(r*SR)); e[n-ri:]*=np.linspace(1,0,ri); return e
def put(buf,sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i<0: sig=sig[-i:]; i=0
    if i>=len(buf): return
    s=sig[:len(buf)-i]*g; l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    buf[i:i+len(s),0]+=s*l*1.414; buf[i:i+len(s),1]+=s*r*1.414
def onepole_lp(x,fc):
    # fc may be array
    fc=np.broadcast_to(fc,x.shape); a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); z=0.0
    for i in range(len(x)): z=(1-a[i])*x[i]+a[i]*z; y[i]=z
    return y
# ---------------- MUSIC ----------------
BPM=96; beat=60/BPM; bar=4*beat
prog=[[53,57,60,64],[48,55,60,64],[45,52,55,60],[43,50,55,59]]  # Fmaj7, C(add), Am7, G
roots=[41,36,45,43]
mus=np.zeros((N,2))
def pad_note(m,d):
    t=tt(d); f=mtof(m); s=np.zeros_like(t)
    for det in (-0.08,0,0.07):
        ff=f*2**(det/12)
        for h in range(1,14):
            if ff*h>5000: break
            s+=np.sin(2*np.pi*ff*h*t+rng.random()*6.28)*(1/h)*np.exp(-h/4.5)
    return s*adsr(len(t),0.9,1.2)*(1+0.08*np.sin(2*np.pi*0.3*t))
def pluck(m,d=0.6):
    t=tt(d); f=mtof(m); return (np.sin(2*np.pi*f*t)+0.35*np.sin(4*np.pi*f*t)+0.1*np.sin(6*np.pi*f*t))*np.exp(-t/0.16)*adsr(len(t),0.004,0.05)
def kick():
    t=tt(0.35); f=45+90*np.exp(-t/0.04); ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*np.exp(-t/0.12)
def hat():
    t=tt(0.06); n=rng.standard_normal(len(t)); n=n-onepole_lp(n,6000); return n*np.exp(-t/0.015)
def sub(m,d):
    t=tt(d); return np.sin(2*np.pi*mtof(m)*t)*adsr(len(t),0.02,0.25)
nbars=int(np.ceil(END/bar))+1
for b in range(nbars):
    t0=b*bar; c=(b//2)%4
    if b%2==0:
        for m in prog[c]: put(mus,pad_note(m,2*bar+1.2),t0,pan=rng.uniform(-.4,.4),g=0.05)
    for k in range(8):
        tn=t0+k*beat/2; m=prog[c][[0,2,1,3,2,0,3,1][k]]+12
        put(mus,pluck(m),tn,pan=(-.35 if k%2 else .35),g=0.10*(0.8 if k%2 else 1))
    drums = 6.5<=t0<52.5
    for k in range(4):
        tb=t0+k*beat
        put(mus,sub(roots[c],beat*0.9),tb,g=0.22)
        if drums and k in (0,2): put(mus,kick(),tb,g=0.42)
        if drums: put(mus,hat(),tb+beat/2,pan=.2,g=0.12)
        if drums and k in (1,3): put(mus,hat()*0.6,tb+beat*0.75,pan=-.2,g=0.08)
# final chord ring at end card
for m in [53,57,60,64,69]: put(mus,pad_note(m,2.4),52.45,g=0.05)
mus=np.stack([onepole_lp(mus[:,0],7000),onepole_lp(mus[:,1],7000)],1)
fade=np.ones(N); fi=int(1.2*SR); fade[:fi]=np.linspace(0,1,fi); fo=int(0.8*SR); fade[-fo:]=np.linspace(1,0,fo); mus*=fade[:,None]
# ---------------- SFX ----------------
sfx=np.zeros((N,2))
def whoosh(d=0.45,lo=300,hi=4500,g=1.0):
    t=tt(d); n=rng.standard_normal(len(t)); p=t/d; fc=lo+(hi-lo)*np.sin(np.pi*p)**2
    y=onepole_lp(n,fc); y=y-onepole_lp(y,lo*0.6); env=np.sin(np.pi*p)**1.5; return y*env*g
def pop(f0=900,f1=480,d=0.09):
    t=tt(d); f=f1+(f0-f1)*np.exp(-t/0.02); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.03)
def tick(): t=tt(0.02); return np.sin(2*np.pi*2400*t)*np.exp(-t/0.004)
def thump(): t=tt(0.25); f=55+60*np.exp(-t/0.03); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.07)
def riser(d=0.7):
    t=tt(d); p=t/d; n=rng.standard_normal(len(t)); y=onepole_lp(n,300+5000*p**2); y=y-onepole_lp(y,200)
    tone=np.sin(2*np.pi*np.cumsum(200+600*p**2)/SR)*0.25; return (y+tone)*p**2
def click(): t=tt(0.025); n=rng.standard_normal(len(t)); n=n-onepole_lp(n,2500); return n*np.exp(-t/0.005)
def blip(): return np.concatenate([np.sin(2*np.pi*660*tt(0.06))*np.exp(-tt(0.06)/0.03), np.sin(2*np.pi*990*tt(0.14))*np.exp(-tt(0.14)/0.05)])
def bell(f,d=2.2):
    t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(d*dk)) for r,a,dk in [(1,1,.45),(2.76,.4,.2),(5.4,.2,.1),(2,.25,.3)])
W=lambda t,g=0.16,d=0.45,pan=0: put(sfx,whoosh(d),t-d*0.45,pan,g)
for t in (0.12,6.6,14.85,22.7,39.75,42.76,46.1,49.76): W(t)
W(3.76,0.09,0.3)
for t in (13.16,25.44,43.6): put(sfx,thump(),t,g=0.35); W(t,0.07,0.25)
put(sfx,thump(),39.65,g=0.3)
for k in range(10): put(sfx,tick(),15.42+k*0.118,pan=.15,g=0.10)
put(sfx,pop(),16.6,g=0.22); put(sfx,pop(1100,600),17.35,g=0.2); put(sfx,pop(1300,700),18.9,g=0.16)
put(sfx,whoosh(0.35,600,6000),25.44,-.3,0.12)  # strike
put(sfx,pop(),29.88,g=0.14)
put(sfx,riser(0.7),31.55,g=0.12); put(sfx,whoosh(0.55,200,5000),32.0,0,0.24)
for t,p in ((32.94,-.1),(34.40,0),(37.24,.1)): put(sfx,pop(),t,p,0.24); put(sfx,tick(),t+0.05,p,0.06)
put(sfx,pop(700,400,.12),32.7,.3,0.14)  # pip appear
put(sfx,whoosh(0.5,250,5000),39.3,0,0.2)
for k in range(9): put(sfx,click(),46.66+k*0.072+rng.uniform(-.01,.01),.1,0.14)
put(sfx,blip(),47.45,g=0.16); put(sfx,pop(),48.0,g=0.12)
for k in range(10): put(sfx,tick(),50.6+k*0.13,0,0.07)
W(52.45,0.2,0.6)
put(sfx,bell(mtof(84))*0.6+np.pad(bell(mtof(88))*0.45,(int(0.09*SR),0))[:int(2.2*SR)],52.78,0,0.16)
# ---------------- VOICE + MIX ----------------
v=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
voice=np.frombuffer(v,np.float32).reshape(-1,2).astype(np.float64); vv=np.zeros((N,2)); vv[:min(N,len(voice))]=voice[:N]
# fade voice to end card
vf=np.ones(N); a=int(52.55*SR); b=int(52.9*SR); vf[a:b]=np.linspace(1,0,b-a); vf[b:]=0; vv*=vf[:,None]
# duck: envelope of voice
env=np.abs(vv).mean(1); hop=480; e=np.array([env[i:i+hop].mean() for i in range(0,N,hop)])
sp=np.clip((20*np.log10(e+1e-9)+50)/20,0,1)  # 0 silence..1 speech
sm=np.zeros_like(sp); z=0
for i,s in enumerate(sp): z = s if s>z else z*0.93+s*0.07; sm[i]=z
duck=np.repeat(sm,hop)[:N]
rms=lambda x: np.sqrt(np.mean(x**2)+1e-12)
vr=rms(vv[vv.any(1)]); mus*= (vr*10**(-17/20))/rms(mus)
mus*= (1-0.45*duck)[:,None]
sfx*= (vr*10**(-14/20))/max(rms(sfx[np.abs(sfx).sum(1)>1e-4]),1e-9)
mix=vv+mus+sfx
np.save(sys.argv[2]+'_stems.npy',np.stack([vv,mus,sfx]).astype(np.float32))
out=(mix/ max(1,np.abs(mix).max()/0.95)).astype(np.float32)
open(sys.argv[2],'wb').write(out.tobytes())
print('ok', rms(vv), rms(mus), np.abs(mix).max())
