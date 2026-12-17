import numpy as np, subprocess, sys, json
SR=48000; SPEED=1.1
r=sys.argv[1]; D=sys.argv[2]; ST=sys.argv[3]; music,mstart=sys.argv[4],float(sys.argv[5]); outv=sys.argv[6]
W=json.load(open(f'{D}/{r}/words.json')); EV=json.load(open(f'{D}/{r}/events.json'))
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{D}/src/{r}.mp4'],capture_output=True,text=True).stdout)
last=W[-1]['e']; TRIM=min(dur,last+2.1); END=TRIM/SPEED; N=int(round(END*SR))
def load(p,af=None,ss=None,t=None):
    cmd=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss is not None else [])+(['-t',str(t)] if t else [])+['-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac','2','-ar',str(SR),'-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
def norm(x,db): return x/(np.abs(x).max()+1e-9)*10**(db/20)
K=f'{ST}/interface-sounds/Audio/'; O=f'{ST}/oga/'; SW=O+'swishes/swishes/'
A={'swish':norm(load(SW+'swish-7.wav'),-6),'swish2':norm(load(SW+'swish-9.wav'),-6),'whoosh':norm(load(O+'whoosh2_0.wav',ss=0.75,t=1.05),-6),
   'pop':norm(load(K+'pluck_001.ogg'),-6),'pop2':norm(load(K+'drop_001.ogg'),-6),'chime':norm(load(K+'glass_004.ogg'),-6),'confirm':norm(load(K+'confirmation_002.ogg'),-6)}
sfx=np.zeros((N,2))
def put(a,ts,g,pan=0,off=0):
    x=A[a]; i=int(round((ts/SPEED+off)*SR))
    if i<0: x=x[-i:]; i=0
    if i>=N: return
    x=x[:N-i]*10**(g/20); l=np.cos((pan+1)*np.pi/4)*1.414; rr=np.sin((pan+1)*np.pi/4)*1.414
    sfx[i:i+len(x),0]+=x[:,0]*l; sfx[i:i+len(x),1]+=x[:,1]*rr
cuts=EV['cuts']; ons=[t for t in EV['ons'] if t<last]
# first talking-head entry after an archival intro: a proper whoosh
intro=[c for c in cuts if 5<c<10][:1]
for c in intro: put('whoosh',c,-16,off=-0.5)
k=0
for t in ons:
    if any(abs(t-c)<0.25 for c in intro): continue
    if k%2==0: put('swish',t,-19,pan=(.15 if k%4 else -.15))
    else: put('pop',t,-19); put('swish2',t,-25)
    k+=1
endt=last+0.25; put('whoosh',endt,-19,off=-0.5); put('chime',endt+0.15,-15); put('confirm',endt+0.2,-22)
# voice: trimmed, 1.1x, cleaned
vchain=f'atrim=0:{TRIM},atempo={SPEED},highpass=f=80,afftdn=nf=-28,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=0.1:ratio=3:attack=5:release=80:makeup=1.5'
v=load(f'{D}/src/{r}.mp4',af=vchain); vv=np.zeros((N,2)); vv[:min(N,len(v))]=v[:N]
mus=load(music,af='equalizer=f=2500:t=q:w=1.2:g=-3,highpass=f=40',ss=mstart,t=END+0.5)[:N]
mm=np.zeros((N,2)); mm[:len(mus)]=mus; f=np.ones(N); fi=int(0.6*SR); f[:fi]=np.linspace(0,1,fi); fo=int(1.0*SR); f[-fo:]=np.linspace(1,0,fo); mm*=f[:,None]
env=np.abs(vv).mean(1); hop=480; e=np.array([env[i:i+hop].mean() for i in range(0,N,hop)])
sp=np.clip((20*np.log10(e+1e-9)+50)/20,0,1); sm=np.zeros_like(sp); z=0
for i,s in enumerate(sp): z=s if s>z else z*0.93+s*0.07; sm[i]=z
duck=np.repeat(sm,hop)[:N]; rms=lambda x: np.sqrt(np.mean(x**2)+1e-12); vr=rms(vv[np.abs(vv).sum(1)>1e-4])
mm*=(vr*10**(-17/20))/rms(mm[:int((END-1.5)*SR)]); mm*=(1-0.45*duck)[:,None]
e0=int(last/SPEED*SR); g=np.ones(N); g[e0:]=np.linspace(1,1.7,N-e0); mm*=g[:,None]
sfx*=vr/0.109
mix=vv+mm+sfx; mix=(mix/max(1,np.abs(mix).max()/0.95)).astype(np.float32)
open(f'{D}/{r}/mix.f32','wb').write(mix.tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',f'{D}/{r}/mix.f32','-c:a','pcm_s24le',f'{D}/{r}/mix.wav'],check=True)
# measure, then set gain for -14 LUFS
o=subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/{r}/mix.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
I=float([l for l in o.splitlines() if l.strip().startswith('I:')][-1].split()[1]); gain=-14-I
fo=max(0,END-0.4)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/src/{r}.mp4','-i',f'{D}/{r}/mix.wav','-map','0:v','-map','1:a',
  '-vf',f'trim=0:{TRIM},setpts=(PTS-STARTPTS)/{SPEED},fps=30,fade=t=out:st={fo:.2f}:d=0.4',
  '-af',f'volume={gain:.2f}dB,alimiter=limit=0.75:attack=3:release=60:level=false,afade=t=out:st={fo:.2f}:d=0.4',
  '-c:v','libx264','-crf','16','-preset','slow','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart',outv],check=True)
o=subprocess.run(['ffmpeg','-hide_banner','-i',outv,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print(r,'trim',round(TRIM,2),'->',round(END,2),'s |',' '.join(l.strip() for l in o.splitlines() if l.strip().startswith(('I:','Peak:'))))
