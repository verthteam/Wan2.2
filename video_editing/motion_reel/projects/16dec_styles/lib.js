// Shared drawing library for the Verth reels (Kinetic / Sticker / Editorial styles)
const W=1080,H=1920;
const NAVY='#011539',NAVY2='#071028',RAISED='#0B1733',ORANGE='#F47201',SUN='#FD9302',CREAM='#FAF9F6',INK='#E6E5E4',BURNT='#A84E00';
const cv=document.getElementById('c'), x=cv.getContext('2d');
const mark=new Image(); mark.src='mark.png';
let CAP=[], SHOTS=[], CFG={};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lin=(t,a,b)=>clamp((t-a)/(b-a));
const eOut=p=>1-Math.pow(1-p,3);
const eIn=p=>p*p*p;
const eInOut=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const eBack=p=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
const eElastic=p=>p===0?0:p===1?1:Math.pow(2,-10*p)*Math.sin((p*10-0.75)*(2*Math.PI)/3)+1;
function rr(X,Y,w,h,r){x.beginPath();x.roundRect(X,Y,w,h,r)}
function font(sz,wt=800,fam='M'){x.font=`${wt} ${sz}px ${fam==='I'?'IX':'M'}`}
function tw(s){return x.measureText(s).width}
function env(t,t0,t1,fi=.3,fo=.25){return Math.min(eOut(lin(t,t0,t0+fi)),lin(t,t1,t1-fo))}
function within(t,a,b){return t>=a&&t<=b}
// rich text: *x* = highlighted segment
function richW(s,sz,wt=800){font(sz,wt);let w=0;for(const p of s.split('*'))w+=tw(p);return w}
function rich(s,X,Y,sz,col=CREAM,hi=SUN,wt=800){font(sz,wt);let cx=X;s.split('*').forEach((p,i)=>{x.fillStyle=i%2?hi:col;x.fillText(p,cx,Y);cx+=tw(p)})}
function markAt(X,Y,s){if(mark.complete)x.drawImage(mark,X,Y,s,s*529/560)}
function shotAt(t){for(const s of SHOTS)if(t>=s[1]&&t<s[2])return s[0];return 'F'}
// 0 = front (caption on laptop), 1 = side (caption on chest); smoothed across shot changes
function sideness(t){let k=0;for(const s of SHOTS){if(s[0]!=='S')continue;k=Math.max(k,Math.min(eInOut(lin(t,s[1]-.1,s[1]+.1)),eInOut(lin(t,s[2]+.1,s[2]-.1))))}return k}
function flash(t,t0,col='255,255,255',a=.55,d=.16){const p=lin(t,t0,t0+d);if(p<=0||p>=1)return;x.fillStyle=`rgba(${col},${a*(1-p)})`;x.fillRect(0,0,W,H)}
function progressBar(t,dur,col=ORANGE,y=0,h=8){x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,y,W,h);x.fillStyle=col;x.fillRect(0,y,W*clamp(t/dur),h)}
function shadow(b=24,y=10,a=.4){x.shadowColor=`rgba(0,0,0,${a})`;x.shadowBlur=b;x.shadowOffsetY=y}
function noShadow(){x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0}
// generic icons (stroke style), drawn centred at 0,0 with size s
function icon(kind,s,col){x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=s*.11;x.lineCap='round';x.lineJoin='round';const k=s/60;x.scale(k,k);x.lineWidth=6.5;
 switch(kind){
 case'check':x.beginPath();x.moveTo(-18,0);x.lineTo(-5,13);x.lineTo(20,-14);x.stroke();break;
 case'x':x.beginPath();x.moveTo(-15,-15);x.lineTo(15,15);x.moveTo(15,-15);x.lineTo(-15,15);x.stroke();break;
 case'phone':x.beginPath();x.moveTo(-18,-26);x.quadraticCurveTo(-30,-10,-14,10);x.quadraticCurveTo(2,28,22,26);x.lineTo(26,14);x.lineTo(12,6);x.lineTo(4,14);x.quadraticCurveTo(-8,6,-12,-6);x.lineTo(-4,-12);x.lineTo(-10,-28);x.closePath();x.fill();break;
 case'chat':rr(-28,-24,56,38,12);x.stroke();x.beginPath();x.moveTo(-12,14);x.lineTo(-18,28);x.lineTo(2,14);x.stroke();break;
 case'doc':rr(-20,-28,40,56,6);x.stroke();x.beginPath();x.moveTo(-10,-12);x.lineTo(10,-12);x.moveTo(-10,0);x.lineTo(10,0);x.moveTo(-10,12);x.lineTo(4,12);x.stroke();break;
 case'db':x.beginPath();x.ellipse(0,-18,22,8,0,0,7);x.stroke();x.beginPath();x.moveTo(-22,-18);x.lineTo(-22,18);x.ellipse(0,18,22,8,0,Math.PI,0,true);x.lineTo(22,-18);x.stroke();x.beginPath();x.ellipse(0,0,22,8,0,0,Math.PI);x.stroke();break;
 case'cal':rr(-24,-20,48,44,8);x.stroke();x.beginPath();x.moveTo(-24,-6);x.lineTo(24,-6);x.moveTo(-12,-28);x.lineTo(-12,-14);x.moveTo(12,-28);x.lineTo(12,-14);x.stroke();break;
 case'user':x.beginPath();x.arc(0,-10,12,0,7);x.stroke();x.beginPath();x.arc(0,26,22,Math.PI*1.1,Math.PI*1.9);x.stroke();break;
 case'target':x.beginPath();x.arc(0,0,24,0,7);x.stroke();x.beginPath();x.arc(0,0,12,0,7);x.stroke();x.beginPath();x.arc(0,0,3,0,7);x.fill();break;
 case'bookmark':x.beginPath();x.moveTo(-16,-26);x.lineTo(16,-26);x.lineTo(16,26);x.lineTo(0,12);x.lineTo(-16,26);x.closePath();x.stroke();break;
 case'send':x.beginPath();x.moveTo(-24,-4);x.lineTo(26,-22);x.lineTo(10,26);x.lineTo(2,6);x.closePath();x.stroke();x.beginPath();x.moveTo(2,6);x.lineTo(26,-22);x.stroke();break;
 case'shield':x.beginPath();x.moveTo(0,-28);x.lineTo(22,-18);x.lineTo(20,8);x.quadraticCurveTo(14,22,0,28);x.quadraticCurveTo(-14,22,-20,8);x.lineTo(-22,-18);x.closePath();x.stroke();x.beginPath();x.moveTo(-9,0);x.lineTo(-2,7);x.lineTo(10,-6);x.stroke();break;
 case'passport':rr(-20,-28,40,56,6);x.stroke();x.beginPath();x.arc(0,-4,10,0,7);x.stroke();x.beginPath();x.moveTo(-10,-4);x.lineTo(10,-4);x.moveTo(-8,16);x.lineTo(8,16);x.stroke();break;
 case'mute':x.beginPath();x.moveTo(-24,-8);x.lineTo(-12,-8);x.lineTo(2,-20);x.lineTo(2,20);x.lineTo(-12,8);x.lineTo(-24,8);x.closePath();x.stroke();x.beginPath();x.moveTo(12,-10);x.lineTo(28,10);x.moveTo(28,-10);x.lineTo(12,10);x.stroke();break;
 case'comment':rr(-28,-22,56,38,14);x.stroke();x.beginPath();x.moveTo(-10,16);x.lineTo(-16,28);x.lineTo(4,16);x.stroke();x.beginPath();[-12,0,12].forEach(cx=>{x.moveTo(cx+3,-3);x.arc(cx,-3,3,0,7)});x.fill();break;
 case'flame':x.beginPath();x.moveTo(0,-28);x.quadraticCurveTo(22,-4,14,14);x.quadraticCurveTo(8,28,0,28);x.quadraticCurveTo(-18,26,-16,8);x.quadraticCurveTo(-14,-6,0,-28);x.stroke();break;
 case'ice':for(let i=0;i<3;i++){x.save();x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,-26);x.lineTo(0,26);x.moveTo(-6,-20);x.lineTo(0,-14);x.lineTo(6,-20);x.moveTo(-6,20);x.lineTo(0,14);x.lineTo(6,20);x.stroke();x.restore()}break;
 }x.restore()}
// circular PiP ring used by cutaways; the compositor pastes the video inside radius r-8
function pipRing(cx,cy,r,s,col=ORANGE){if(s<=0)return;x.save();x.translate(cx,cy);x.scale(s,s);shadow(30,12,.45);x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=NAVY;x.fill();noShadow();x.lineWidth=9;x.strokeStyle=col;x.stroke();x.restore()}
// end card helper (brand sign-off)
function endCard(t,t0,dur,theme){if(t<t0)return;const a=eInOut(lin(t,t0,t0+.35));x.save();x.globalAlpha=a;
 if(theme==='orange'){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,SUN);g.addColorStop(1,ORANGE);x.fillStyle=g}
 else if(theme==='cream'){x.fillStyle=CREAM}
 else{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#021A45');g.addColorStop(1,'#050B1C');x.fillStyle=g}
 x.fillRect(0,0,W,H);
 const dark=theme!=='navy'; const m=eBack(lin(t,t0+.15,t0+.55));
 x.save();x.translate(540,800);x.scale(m,m);
 if(dark){x.beginPath();x.arc(0,0,190,0,7);x.fillStyle=NAVY;x.fill()}
 markAt(-150,-140,300);x.restore();
 const ta=eOut(lin(t,t0+.35,t0+.7));x.globalAlpha=a*ta;x.textAlign='center';font(92);x.fillStyle=dark?NAVY:CREAM;x.fillText('Become more.',540,1110+(1-ta)*20);
 const ua=eOut(lin(t,t0+.5,t0+.85));x.globalAlpha=a*ua;font(44);x.letterSpacing='8px';x.fillStyle=dark?NAVY:SUN;x.fillText('VERTH.IT',540,1200);x.letterSpacing='0px';
 font(32,600);x.fillStyle=dark?'rgba(1,21,57,.75)':'rgba(230,229,228,.7)';x.fillText('Managed teams for founders',540,1262);x.textAlign='left';x.restore();
 const fo=lin(t,t0+dur-.4,t0+dur);if(fo>0){x.fillStyle=`rgba(0,0,0,${fo})`;x.fillRect(0,0,W,H)}}
function capGroup(t){return CAP.find(g=>t>=g.s&&t<g.e)}
window.setup=async(cfg)=>{CFG=cfg;CAP=cfg.captions;SHOTS=cfg.shots;
 for(const f of ['800 40px M','700 40px M','600 40px M','40px IX'])await document.fonts.load(f);
 await new Promise(r=>mark.complete?r():mark.onload=r);return true};
window.frame=(t)=>{x.clearRect(0,0,W,H);x.save();draw(t);x.restore();return cv.toDataURL('image/png')};
