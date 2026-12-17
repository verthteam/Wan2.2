// Reel B: STICKER POP. Bouncy tilted sticker captions, doodles, a phone of weekly updates
const DUR=43.45, END0=41.85;
const CUT0=25.9, CUT1=33.15;
function capY(t){const c=eInOut(lin(t,CUT0+.1,CUT0+.4))*(1-eInOut(lin(t,CUT1-.35,CUT1-.05)));return (1460-290*sideness(t))*(1-c)+1560*c}
function captions(t){
 if(t>41.8)return; const g=capGroup(t); if(!g)return; const idx=CAP.indexOf(g);
 const p=lin(t,g.s,g.s+.32), s=eElastic(p)*.9+.1*clamp(p*4), rot=(idx%2?3:-3)*Math.PI/180+Math.sin(t*5)*.006;
 font(66);const sp=18; const ws=g.words.map(w=>({...w,tw:tw(w.w)}));let tot=ws.reduce((a,w)=>a+w.tw,0)+sp*(ws.length-1);
 const padX=40,h=104,Wd=tot+padX*2;
 x.save();x.translate(W/2,capY(t));x.rotate(rot);x.scale(s,s);
 shadow(0,10,.35);x.fillStyle=NAVY;rr(-Wd/2+6,-h/2+8,Wd,h,52);x.fill();noShadow();
 x.fillStyle=CREAM;rr(-Wd/2,-h/2,Wd,h,52);x.fill();x.lineWidth=5;x.strokeStyle=NAVY;x.stroke();
 let cx=-tot/2;x.textBaseline='middle';
 ws.forEach(w=>{const active=t>=w.s&&t<w.e+.08;
  if(active||w.em&&t>=w.s){const ap=eBack(lin(t,w.s,w.s+.15));x.save();x.translate(cx+w.tw/2,0);x.scale(ap,ap);x.fillStyle=active?ORANGE:SUN;rr(-w.tw/2-12,-38,w.tw+24,76,22);x.fill();x.restore()}
  x.fillStyle=NAVY;x.fillText(w.w,cx,4);cx+=w.tw+sp});
 x.restore();x.textBaseline='alphabetic';}
// sticker: rounded card with optional icon, pops in with elastic
function sticker(t,t0,t1,o){if(t<t0||t>t1)return;const p=lin(t,t0,t0+.45),a=Math.min(1,lin(t,t1,t1-.2));const s=eElastic(p)*a;if(s<=0.01)return;
 font(o.sz||64);const txt=o.s, tw_=tw(txt), ic=o.icon?(o.sz||64)*1.25:0;const w=Math.max(tw_,o.kick?200:0)+60+ic,h=(o.sz||64)*(o.kick?2.05:1.55);
 x.save();x.translate(o.x,o.y);x.rotate((o.rot||0)*Math.PI/180+Math.sin((t-t0)*4)*.01);x.scale(s,s);
 shadow(0,12,.35);x.fillStyle=NAVY;rr(-w/2+8,-h/2+10,w,h,h*.32);x.fill();noShadow();
 x.fillStyle=o.bg||CREAM;rr(-w/2,-h/2,w,h,h*.32);x.fill();x.lineWidth=5;x.strokeStyle=NAVY;x.stroke();
 if(o.kick){font(24);x.letterSpacing='4px';x.fillStyle=o.bg===ORANGE?NAVY:BURNT;x.fillText(o.kick,-w/2+30+ic,-h/2+42);x.letterSpacing='0px'}
 if(o.icon){x.save();x.translate(-w/2+30+ic/2,4);x.beginPath();x.arc(0,0,ic*.42,0,7);x.fillStyle=o.bg===ORANGE?NAVY:ORANGE;x.fill();icon(o.icon,ic*.5,o.bg===ORANGE?ORANGE:NAVY);x.restore()}
 font(o.sz||64);x.fillStyle=o.fg||NAVY;x.textBaseline='middle';x.fillText(txt,-w/2+30+ic,o.kick?h*.16:6);x.textBaseline='alphabetic';
 x.restore();}
// hand-drawn doodles
function squiggle(t,t0,t1,X,Y,w,col=ORANGE){if(t<t0||t>t1)return;const p=eOut(lin(t,t0,t0+.4)),a=lin(t,t1,t1-.2);x.save();x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=10;x.lineCap='round';x.beginPath();
 const n=40;for(let i=0;i<=n*p;i++){const u=i/n;const X1=X+w*u,Y1=Y+Math.sin(u*Math.PI*5)*10;i?x.lineTo(X1,Y1):x.moveTo(X1,Y1)}x.stroke();x.restore()}
function arrow(t,t0,t1,x0,y0,x1,y1,bend,col=ORANGE){if(t<t0||t>t1)return;const p=eOut(lin(t,t0,t0+.45)),a=lin(t,t1,t1-.2);x.save();x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=9;x.lineCap='round';x.lineJoin='round';
 const cx=(x0+x1)/2+bend,cy=(y0+y1)/2;x.beginPath();let px,py,qx,qy;for(let i=0;i<=40*p;i++){const u=i/40;const X=(1-u)*(1-u)*x0+2*(1-u)*u*cx+u*u*x1,Y=(1-u)*(1-u)*y0+2*(1-u)*u*cy+u*u*y1;i?x.lineTo(X,Y):x.moveTo(X,Y);qx=px;qy=py;px=X;py=Y}x.stroke();
 if(p>.95){const ang=Math.atan2(py-qy,px-qx);x.beginPath();x.moveTo(px,py);x.lineTo(px-28*Math.cos(ang-.5),py-28*Math.sin(ang-.5));x.moveTo(px,py);x.lineTo(px-28*Math.cos(ang+.5),py-28*Math.sin(ang+.5));x.stroke()}x.restore()}
function sparkle(t,t0,cx,cy,col=SUN){const p=lin(t,t0,t0+.5);if(p<=0||p>=1)return;x.save();x.translate(cx,cy);x.strokeStyle=col;x.lineWidth=7;x.lineCap='round';x.globalAlpha=1-p;
 for(let i=0;i<8;i++){const ang=i*Math.PI/4;const r0=30+90*eOut(p),r1=r0+30*(1-p);x.beginPath();x.moveTo(Math.cos(ang)*r0,Math.sin(ang)*r0);x.lineTo(Math.cos(ang)*r1,Math.sin(ang)*r1);x.stroke()}x.restore()}
// doubt meter gauge
function meter(t){const t0=17.3,t1=21.75;if(t<t0||t>t1)return;const a=env(t,t0,t1,.3,.2);const s=eElastic(lin(t,t0,t0+.5));
 x.save();x.translate(540,280);x.scale(s,s);x.globalAlpha=a;shadow(0,12,.35);x.fillStyle=NAVY;rr(-330,-150,670,290,40);x.fill();noShadow();x.fillStyle=CREAM;rr(-336,-158,670,290,40);x.fill();x.lineWidth=5;x.strokeStyle=NAVY;x.stroke();
 font(26);x.letterSpacing='4px';x.fillStyle=BURNT;x.fillText('DOUBT METER',-290,-108);x.letterSpacing='0px';
 const v=.15+.55*eInOut(lin(t,17.8,18.6))+.25*eInOut(lin(t,19.4,20.4));
 x.lineCap='round';x.lineWidth=34;x.strokeStyle='rgba(1,21,57,.1)';x.beginPath();x.arc(-120,90,150,Math.PI,2*Math.PI);x.stroke();
 const g=x.createLinearGradient(-270,0,30,0);g.addColorStop(0,SUN);g.addColorStop(1,'#E0461B');x.strokeStyle=g;x.beginPath();x.arc(-120,90,150,Math.PI,Math.PI+Math.PI*v);x.stroke();
 const ang=Math.PI+Math.PI*v+Math.sin(t*20)*.02*v;x.strokeStyle=NAVY;x.lineWidth=10;x.beginPath();x.moveTo(-120,90);x.lineTo(-120+Math.cos(ang)*120,90+Math.sin(ang)*120);x.stroke();x.beginPath();x.arc(-120,90,16,0,7);x.fillStyle=NAVY;x.fill();
 const rp=eBack(lin(t,20.07,20.4));if(rp>0){x.save();x.translate(170,20);x.scale(rp,rp);font(30);x.fillStyle=NAVY;x.textAlign='center';x.fillText('REFUND',0,-20);x.fillText('REQUESTS',0,18);font(84);x.fillStyle='#E0461B';x.fillText('↑',0,100);x.restore();x.textAlign='left'}
 x.restore();}
// full-screen phone cutaway: weekly client updates
function pipScale(t){if(t<CUT0+.35||t>CUT1-.35)return 0;return Math.min(eBack(lin(t,CUT0+.35,CUT0+.65)),eOut(lin(t,CUT1-.35,CUT1-.5)))}
function phone(t){if(t<CUT0||t>CUT1)return;
 const inP=eOut(lin(t,CUT0,CUT0+.35)),outP=eIn(lin(t,CUT1-.3,CUT1));
 const r=Math.hypot(W,H)*(inP-outP*0)*(1-outP);
 x.save();x.beginPath();x.arc(540,1000,Math.max(1,r),0,7);x.clip();
 x.fillStyle=CREAM;x.fillRect(0,0,W,H);x.fillStyle='rgba(244,114,1,.12)';for(let yy=27;yy<H;yy+=54)for(let xx=27;xx<W;xx+=54){x.beginPath();x.arc(xx,yy,3,0,7);x.fill()}
 // headline
 const hp=eElastic(lin(t,CUT0+.25,CUT0+.75));x.save();x.translate(90,250);x.rotate(-.04);x.scale(hp,hp);font(30);x.letterSpacing='5px';x.fillStyle=BURNT;x.fillText('WHAT EVERY CLIENT GOT',0,0);x.letterSpacing='0px';font(92);x.fillStyle=NAVY;x.fillText('No silence.',0,100);x.restore();
 // phone
 const pp=eBack(lin(t,CUT0+.2,CUT0+.65));const PX=190,PY=420,PW=700,PH=1000;
 x.save();x.translate(PX+PW/2,PY+PH/2);x.rotate(.03);x.scale(pp,pp);x.translate(-(PX+PW/2),-(PY+PH/2));
 shadow(50,30,.35);x.fillStyle=NAVY;rr(PX,PY,PW,PH,80);x.fill();noShadow();x.fillStyle='#F1EEE8';rr(PX+22,PY+22,PW-44,PH-44,62);x.fill();
 x.fillStyle=NAVY;rr(PX+PW/2-90,PY+40,180,34,17);x.fill();
 // chat header
 x.fillStyle='#fff';rr(PX+22,PY+90,PW-44,120,0);x.fill();x.beginPath();x.arc(PX+100,PY+150,38,0,7);x.fillStyle=NAVY;x.fill();markAt(PX+76,PY+128,48);
 font(34);x.fillStyle=NAVY;x.fillText('Your case manager',PX+160,PY+144);font(24,600);x.fillStyle='#2E9E5B';x.fillText('● online',PX+160,PY+180);
 const msgs=[{t:26.3,s:['What happens next →','Your file moves to review.']},{t:28.14,s:['When →','Your update lands every Monday.']},{t:28.86,s:['Who to call →','Me, directly.']},{t:30.12,s:['Weekly update','No change yet. All on track.']}];
 let y=PY+260;msgs.forEach((m,i)=>{const mp=eBack(lin(t,m.t,m.t+.28));if(mp<=0)return;const bw=PW-150,bh=132;x.save();x.translate(PX+60,y);x.scale(mp,mp);
  x.fillStyle=i===3?ORANGE:'#fff';shadow(14,6,.12);rr(0,0,bw,bh,30);x.fill();noShadow();font(36);x.fillStyle=NAVY;x.fillText(m.s[0],32,56);font(29,600);x.fillStyle=i===3?NAVY:'rgba(1,21,57,.7)';x.fillText(m.s[1],32,102);x.restore();y+=bh+20});
 // "even when nothing moved" badge
 const bp=eElastic(lin(t,31.7,32.2));if(bp>0){x.save();x.translate(PX+PW/2+60,PY+PH-90);x.rotate(.06);x.scale(bp,bp);x.fillStyle=NAVY;rr(-300,-56,600,112,56);x.fill();font(38);x.fillStyle=SUN;x.textAlign='center';x.fillText('even when nothing moved',0,14);x.restore();x.textAlign='left'}
 x.restore();
 pipRing(900,330,120,pipScale(t));
 x.restore();}
function draw(t){
 progressBar(t,DUR,ORANGE,0,10);
 // hook stickers
 sticker(t,1.13,7.6,{s:'1,000 clients',sz:76,x:420,y:230,rot:-6,icon:'user'});
 sticker(t,4.5,7.6,{s:'<2% refunds',sz:84,x:640,y:420,rot:5,bg:ORANGE,icon:'shield'});
 sparkle(t,5.16,900,380); squiggle(t,5.3,7.6,420,520,420,NAVY);
 sticker(t,8.15,10.4,{s:'the habit behind it',sz:60,x:540,y:230,rot:-3,kick:'HERE’S'});
 arrow(t,8.6,10.4,860,300,760,520,120,ORANGE);
 sticker(t,10.6,16.95,{s:'Citizenship firm',sz:64,x:480,y:220,rot:-4,icon:'passport',kick:'CLIENT'});
 sticker(t,13.71,16.95,{s:'life-changing decisions',sz:46,x:600,y:400,rot:4,bg:ORANGE});
 meter(t);
 sticker(t,23.19,25.85,{s:'Never let silence happen',sz:54,x:540,y:250,rot:-3,icon:'mute'});
 sparkle(t,24.0,880,200);
 sticker(t,33.3,37.1,{s:'Looked after = no refunds',sz:50,x:540,y:230,rot:3,icon:'shield',kick:'THE RULE'});
 sticker(t,37.26,41.8,{s:'Save this',sz:72,x:380,y:220,rot:-6,bg:ORANGE,icon:'bookmark'});
 sticker(t,37.96,41.8,{s:'Send it to your CS team',sz:52,x:580,y:410,rot:4,icon:'send'});
 arrow(t,38.3,41.8,960,500,900,700,-80,ORANGE);
 phone(t);
 captions(t);
 [CUT0,CUT1-.05].forEach(f=>flash(t,f,'253,147,2',.35,.14));
 endCard(t,END0,DUR-END0,'cream');
}
