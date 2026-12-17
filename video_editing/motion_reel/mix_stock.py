import numpy as np, subprocess, sys, os
SR=48000; SPEED=1.1; END=54.6/SPEED; N=int(round(END*SR)); ST=sys.argv[2]; src=sys.argv[1]; out=sys.argv[3]
def load(p,af=None,ss=None,t=None):
    cmd=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss is not None else [])+(['-t',str(t)] if t else [])+['-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac','2','-ar',str(SR),'-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
K=f'{ST}/interface-sounds/Audio/'; I=f'{ST}/impact-sounds/Audio/'; O=f'{ST}/oga/'; SW=O+'swishes/swishes/'; KB=O+'unicae_games_keyboard_soundpack_1_0/Single Keys/'
def norm(x,db): p=np.abs(x).max()+1e-9; return x/p*10**(db/20)
A={'swish':norm(load(SW+'swish-7.wav'),-6),'swish2':norm(load(SW+'swish-9.wav'),-6),'swishS':norm(load(SW+'swish-3.wav'),-6),'strike':norm(load(SW+'swish-12.wav'),-6),
   'whoosh':norm(load(O+'whoosh2_0.wav',ss=0.75,t=1.05),-6),'whoosh2':norm(load(O+'whoosh2_0.wav',ss=1.8,t=1.05),-6),'riser':norm(load(O+'whoosh2_0.wav',ss=0.75,t=0.6),-6),
   'thump':norm(load(I+'impactSoft_medium_001.ogg'),-6),'tick':norm(load(K+'tick_001.ogg'),-6),'tick2':norm(load(K+'tick_002.ogg'),-6),'tick4':norm(load(K+'tick_004.ogg'),-6),
   'pluck':norm(load(K+'pluck_001.ogg'),-6),'pluck2':norm(load(K+'pluck_002.ogg'),-6),'drop':norm(load(K+'drop_001.ogg'),-6),'drop2':norm(load(K+'drop_002.ogg'),-6),
   'glass2':norm(load(K+'glass_002.ogg'),-6),'glass5':norm(load(K+'glass_005.ogg'),-6),'select1':norm(load(K+'select_001.ogg'),-6),'send':norm(load(K+'select_003.ogg'),-6),
   'chime':norm(load(K+'glass_004.ogg'),-6),'confirm':norm(load(K+'confirmation_002.ogg'),-6)}
keys=[norm(load(KB+f'keypress-{i:03d}.wav'),-6) for i in (1,4,7,10,13,16,19,22,25)]
sfx=np.zeros((N,2))
def put(a,t_src,g_db=0,pan=0,offset=0.0):
    x=A[a] if isinstance(a,str) else a; t=t_src/SPEED+offset; i=int(round(t*SR))
    if i<0: x=x[-i:]; i=0
    if i>=N: return
    x=x[:N-i]*10**(g_db/20); l=np.cos((pan+1)*np.pi/4)*1.414; r=np.sin((pan+1)*np.pi/4)*1.414
    sfx[i:i+len(x),0]+=x[:,0]*l; sfx[i:i+len(x),1]+=x[:,1]*r
# card entries: soft air whoosh peaking at the card + crisp swish
for t in (0.12,6.6,14.85,22.7,39.75,42.76,46.1,49.76): put('whoosh',t,-20,offset=-0.5); put('swish',t,-17)
put('swish2',3.76,-20)
for t in (13.16,25.44,39.65,43.6): put('thump',t,-11); put('swishS',t,-21)
for k in range(10): put('tick',15.42+k*0.118,-24,pan=.15)
put('pluck',16.6,-16); put('drop',17.35,-15); put('glass2',18.9,-18)
put('strike',25.5,-19,pan=-.3); put('select1',29.88,-18)
put('riser',31.55,-19); put('whoosh2',32.25,-15,offset=-0.5); put('drop2',32.7,-17,pan=.3)
for t,p in ((32.94,-.1),(34.40,0),(37.24,.1)): put('pluck2',t,-14,p); put('glass5',t+.04,-22,p)
put('whoosh',39.45,-17,offset=-0.5)
for k,kk in enumerate(keys): put(kk,46.66+k*0.072,-15,pan=.1)
put('send',47.45,-16); put('pluck',48.0,-18)
for k in range(10): put('tick2',50.6+k*0.13,-25)
put('whoosh2',52.45,-16,offset=-0.5); put('chime',52.8,-14); put('confirm',52.85,-20)
# voice 1.1x, pitch preserved
v=load(src,af=f'atempo={SPEED}'); vv=np.zeros((N,2)); vv[:min(N,len(v))]=v[:N]
a=int(52.55/SPEED*SR); b=int(52.9/SPEED*SR); vf=np.ones(N); vf[a:b]=np.linspace(1,0,b-a); vf[b:]=0; vv*=vf[:,None]
# stock music bed: Chill lofi inspired (omfgdude, CC0), from 12 s, gentle presence dip so the voice sits on top
mus=load(ST+'/oga/ChillLofi.ogg',af='equalizer=f=2500:t=q:w=1.2:g=-3,highpass=f=40',ss=12,t=END+0.5)[:N]
mm=np.zeros((N,2)); mm[:len(mus)]=mus; fade=np.ones(N); fi=int(1.0*SR); fade[:fi]=np.linspace(0,1,fi); fo=int(1.0*SR); fade[-fo:]=np.linspace(1,0,fo); mm*=fade[:,None]
env=np.abs(vv).mean(1); hop=480; e=np.array([env[i:i+hop].mean() for i in range(0,N,hop)])
sp=np.clip((20*np.log10(e+1e-9)+50)/20,0,1); sm=np.zeros_like(sp); z=0
for i,s in enumerate(sp): z = s if s>z else z*0.93+s*0.07; sm[i]=z
duck=np.repeat(sm,hop)[:N]
rms=lambda x: np.sqrt(np.mean(x**2)+1e-12); vr=rms(vv[np.abs(vv).sum(1)>1e-4])
mm*=(vr*10**(-17/20))/rms(mm[:int((END-2)*SR)]); mm*=(1-0.45*duck)[:,None]
# lift music under end card
endg=np.ones(N); e0=int(52.5/SPEED*SR); endg[e0:]=np.linspace(1,1.8,N-e0); mm*=endg[:,None]
sfx*=(vr/0.109)  # keep effects relative to voice level
mix=vv+mm+sfx
open(out,'wb').write((mix/max(1,np.abs(mix).max()/0.95)).astype(np.float32).tobytes())
for n,x in (('voice',vv),('music',mm),('sfx',sfx)): print(n, round(20*np.log10(rms(x)+1e-12),1))
