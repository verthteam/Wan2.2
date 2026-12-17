import numpy as np, subprocess, sys, json
SR=48000
cfg=json.load(open(sys.argv[1])); ST=cfg['stock']; SPEED=cfg.get('speed',1.1); END=cfg['end']/SPEED; N=int(round(END*SR)); out=sys.argv[2]
def load(p,af=None,ss=None,t=None):
    cmd=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss is not None else [])+(['-t',str(t)] if t else [])+['-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac','2','-ar',str(SR),'-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
def norm(x,db): return x/(np.abs(x).max()+1e-9)*10**(db/20)
K=f'{ST}/interface-sounds/Audio/'; I=f'{ST}/impact-sounds/Audio/'; O=f'{ST}/oga/'; SW=O+'swishes/swishes/'; KB=O+'unicae_games_keyboard_soundpack_1_0/Single Keys/'
LIB={'swish':(SW+'swish-7.wav',),'swish2':(SW+'swish-9.wav',),'swishS':(SW+'swish-3.wav',),'strike':(SW+'swish-12.wav',),
 'whoosh':(O+'whoosh2_0.wav',0.75,1.05),'whoosh2':(O+'whoosh2_0.wav',1.8,1.05),'riser':(O+'whoosh2_0.wav',0.75,0.6),
 'thump':(I+'impactSoft_medium_001.ogg',),'thumpH':(I+'impactSoft_heavy_002.ogg',),'punch':(I+'impactPunch_medium_001.ogg',),
 'tick':(K+'tick_001.ogg',),'tick2':(K+'tick_002.ogg',),'tick4':(K+'tick_004.ogg',),'pluck':(K+'pluck_001.ogg',),'pluck2':(K+'pluck_002.ogg',),
 'drop':(K+'drop_001.ogg',),'drop2':(K+'drop_002.ogg',),'drop4':(K+'drop_004.ogg',),'glass2':(K+'glass_002.ogg',),'glass5':(K+'glass_005.ogg',),'glass1':(K+'glass_001.ogg',),
 'select1':(K+'select_001.ogg',),'select3':(K+'select_003.ogg',),'switch':(K+'switch_002.ogg',),'chime':(K+'glass_004.ogg',),'confirm':(K+'confirmation_002.ogg',),
 'confirm1':(K+'confirmation_001.ogg',),'confirm3':(K+'confirmation_003.ogg',),'maximize':(K+'maximize_003.ogg',),'bong':(K+'bong_001.ogg',),'glitch':(K+'glitch_002.ogg',),'glitch2':(K+'glitch_004.ogg',)}
cache={}
def get(n):
    if n not in cache:
        L=LIB[n]; cache[n]=norm(load(L[0],ss=L[1] if len(L)>1 else None,t=L[2] if len(L)>2 else None),-6)
    return cache[n]
keys=[norm(load(KB+f'keypress-{i:03d}.wav'),-6) for i in (1,4,7,10,13,16,19,22,25,28,31)]
sfx=np.zeros((N,2))
def put(x,ts,g,pan=0,off=0):
    i=int(round((ts/SPEED+off)*SR))
    if i<0: x=x[-i:]; i=0
    if i>=N: return
    x=x[:N-i]*10**(g/20); l=np.cos((pan+1)*np.pi/4)*1.414; r=np.sin((pan+1)*np.pi/4)*1.414
    sfx[i:i+len(x),0]+=x[:,0]*l; sfx[i:i+len(x),1]+=x[:,1]*r
for ev in cfg['events']:
    t,n,g=ev[0],ev[1],ev[2]; pan=ev[3] if len(ev)>3 else 0
    if n=='typing':
        for k in range(int(ev[4])): put(keys[k%len(keys)],t+k*ev[5],g,pan)
    elif n in('whoosh','whoosh2'): put(get(n),t,g,pan,off=-0.5)
    else: put(get(n),t,g,pan)
vchain=f"atrim=0:{cfg['src_end']},atempo={SPEED},highpass=f=80,afftdn=nf=-28,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=0.1:ratio=3:attack=5:release=80:makeup=1.5"
v=load(cfg['src'],af=vchain); vv=np.zeros((N,2)); vv[:min(N,len(v))]=v[:N]
lw=cfg['last_word']/SPEED; a=int((lw+.3)*SR); b=int((lw+.6)*SR); vf=np.ones(N); vf[a:b]=np.linspace(1,0,b-a); vf[b:]=0; vv*=vf[:,None]
mus=load(cfg['music'],af='equalizer=f=2500:t=q:w=1.2:g=-3,highpass=f=40',ss=cfg['music_start'],t=END+0.5)[:N]
mm=np.zeros((N,2)); mm[:len(mus)]=mus; f=np.ones(N); fi=int(0.4*SR); f[:fi]=np.linspace(0,1,fi); fo=int(1.0*SR); f[-fo:]=np.linspace(1,0,fo); mm*=f[:,None]
env=np.abs(vv).mean(1); hop=480; e=np.array([env[i:i+hop].mean() for i in range(0,N,hop)])
sp=np.clip((20*np.log10(e+1e-9)+50)/20,0,1); sm=np.zeros_like(sp); z=0
for i,s in enumerate(sp): z=s if s>z else z*0.93+s*0.07; sm[i]=z
duck=np.repeat(sm,hop)[:N]; rms=lambda x: np.sqrt(np.mean(x**2)+1e-12); vr=rms(vv[np.abs(vv).sum(1)>1e-4])
mm*=(vr*10**(cfg.get('music_db',-16)/20))/rms(mm[:int((END-1.5)*SR)]); mm*=(1-0.45*duck)[:,None]
e0=int((lw+.3)*SR); g=np.ones(N); g[e0:]=np.linspace(1,1.9,N-e0); mm*=g[:,None]
sfx*=vr/0.109
mix=vv+mm+sfx; mix=(mix/max(1,np.abs(mix).max()/0.95)).astype(np.float32)
open(out+'.f32','wb').write(mix.tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',out+'.f32','-c:a','pcm_s24le',out],check=True)
for n,x in (('voice',vv),('music',mm),('sfx',sfx)): print(n,round(20*np.log10(rms(x)+1e-12),1))
