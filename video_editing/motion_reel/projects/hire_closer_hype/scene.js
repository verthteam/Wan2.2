// HYPE: word-pop captions, kinetic top bands, full-screen animations in the black gaps, cut flashes
const DUR=42.95, END0=41.35;
const GAPS=[[4.40,6.27],[15.95,17.42],[19.82,21.32],[35.64,36.90]];
const CUTS=[0.37,11.78,14.15,24.66,27.56,39.07,39.87];
function inGap(t,pad=0){return GAPS.find(g=>t>=g[0]-pad&&t<=g[1]+pad)}
function capY(t){return t<4.45?1610:1520}
// ---------- captions: word-by-word pop ----------
function captions(t){
 if(t>41.3||t<0.9)return; if(inGap(t,-0.02))return; const g=capGroup(t); if(!g)return; const idx=CAP.indexOf(g);
 font(90);x.letterSpacing='-1px';const sp=24;
 const ws=g.words.map(w=>({...w,u:w.w.toUpperCase()}));ws.forEach(w=>w.tw=tw(w.u));let tot=ws.reduce((a,w)=>a+w.tw,0)+sp*(ws.length-1);
 const sc=Math.min(1,980/tot);
 x.save();x.translate(W/2,capY(t));x.rotate((idx%2?1.6:-1.6)*Math.PI/180);x.scale(sc,sc);x.textBaseline='middle';x.lineJoin='round';
 let cx=-tot/2;
 ws.forEach(w=>{const st=Math.max(g.s,w.s-.04);const p=lin(t,st,st+.16);if(p<=0){cx+=w.tw+sp;return}
  const s=.4+.6*eBack(p), active=t>=w.s-.04&&t<w.e+.06;
  x.save();x.translate(cx+w.tw/2,0);x.scale(s,s);
  if(active||w.em){x.fillStyle=active?ORANGE:'rgba(1,21,57,.85)';shadow(16,8,.4);rr(-w.tw/2-16,-58,w.tw+32,112,20);x.fill();noShadow()}
  if(!(active||w.em)){x.lineWidth=16;x.strokeStyle=NAVY;x.strokeText(w.u,-w.tw/2,6)}
  shadow(0,6,.5);x.fillStyle=active?NAVY:(w.em?SUN:CREAM);x.fillText(w.u,-w.tw/2,6);noShadow();
  x.restore();cx+=w.tw+sp});
 x.restore();x.letterSpacing='0px';x.textBaseline='alphabetic';}
// ---------- top-band kinetic pieces ----------
function slab(t,t0,t1,txt,o={}){if(t<t0||t>t1)return;const p=lin(t,t0,t0+.2),a=lin(t,t1,t1-.18);if(a<=0)return;
 const sz=o.sz||76;font(sz);x.letterSpacing='-1px';const w=tw(txt)+64,h=sz*1.25;const fromX=(o.from||-1)*W*1.1;
 x.save();x.translate(o.x||540,o.y||200);x.rotate((o.rot||-3)*Math.PI/180);x.translate(fromX*(1-eOut(p)),0);x.globalAlpha=a;
 // speed streaks while sliding in
 if(p<1){x.fillStyle=o.bg||CREAM;for(let i=0;i<3;i++){x.globalAlpha=a*.35*(1-p);x.fillRect(-w/2-140-i*90,-h/2+18+i*26,110,10)}x.globalAlpha=a}
 shadow(24,12,.45);x.fillStyle=o.bg||CREAM;rr(-w/2,-h/2,w,h,16);x.fill();noShadow();
 x.fillStyle=o.fg||NAVY;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,6);
 if(o.strike){const sp_=eOut(lin(t,o.strike,o.strike+.25));x.fillStyle=ORANGE;x.fillRect(-w/2+20,-4,(w-40)*sp_,12)}
 x.restore();x.textAlign='left';x.textBaseline='alphabetic';x.letterSpacing='0px';}
function stamp(t,t0,t1,txt,cx,cy,sz=110,rot=-8,col=ORANGE){if(t<t0||t>t1)return;const p=lin(t,t0,t0+.15),a=lin(t,t1,t1-.18);if(a<=0)return;
 const s=2.3-1.3*eOut(p);x.save();x.translate(cx,cy);x.rotate(rot*Math.PI/180);x.scale(s,s);x.globalAlpha=a*clamp(p*2);
 font(sz);x.letterSpacing='2px';const w=tw(txt)+70,h=sz*1.3;shadow(20,10,.5);x.fillStyle=NAVY;rr(-w/2,-h/2,w,h,18);x.fill();noShadow();x.lineWidth=10;x.strokeStyle=col;x.stroke();
 x.fillStyle=col===ORANGE?SUN:col;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,6);x.restore();x.textAlign='left';x.textBaseline='alphabetic';x.letterSpacing='0px';}
function chip(t,t0,t1,o){if(t<t0||t>t1)return;const p=eElastic(lin(t,t0,t0+.45)),a=lin(t,t1,t1-.2);if(a<=0)return;
 font(o.sz||56);const ic=o.icon?(o.sz||56)*1.3:0;const w=tw(o.s)+56+ic,h=(o.sz||56)*1.6;
 x.save();x.translate(o.x,o.y);x.rotate((o.rot||0)*Math.PI/180);x.scale(p,p);x.globalAlpha=a;shadow(20,10,.45);x.fillStyle=o.bg||CREAM;rr(-w/2,-h/2,w,h,h/2);x.fill();noShadow();
 if(o.icon){x.save();x.translate(-w/2+28+ic/2,0);x.beginPath();x.arc(0,0,ic*.42,0,7);x.fillStyle=o.bg===ORANGE?NAVY:ORANGE;x.fill();icon(o.icon,ic*.5,o.bg===ORANGE?ORANGE:NAVY);x.restore()}
 x.fillStyle=o.fg||NAVY;x.textBaseline='middle';x.fillText(o.s,-w/2+28+ic,4);x.restore();x.textBaseline='alphabetic';}
function burst(t,t0,cx,cy,col=SUN,n=10,R=120){const p=lin(t,t0,t0+.45);if(p<=0||p>=1)return;x.save();x.translate(cx,cy);x.strokeStyle=col;x.lineWidth=8;x.lineCap='round';x.globalAlpha=1-p;
 for(let i=0;i<n;i++){const an=i*2*Math.PI/n;const r0=R*.4+R*eOut(p),r1=r0+R*.35*(1-p);x.beginPath();x.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);x.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);x.stroke()}x.restore()}
function donutCard(t){const t0=12.05,t1=15.9;if(t<t0||t>t1)return;const a=env(t,t0,t1,.25,.2),s=eBack(lin(t,t0,t0+.35));
 x.save();x.translate(540,262);x.scale(s*.8,s*.8);x.globalAlpha=a;shadow(28,12,.45);x.fillStyle='rgba(1,21,57,.95)';rr(-470,-190,940,380,36);x.fill();noShadow();x.lineWidth=3;x.strokeStyle='rgba(244,114,1,.6)';x.stroke();
 const p=.6*eInOut(lin(t,12.3,13.5));x.lineCap='round';x.lineWidth=36;x.strokeStyle='rgba(230,229,228,.13)';x.beginPath();x.arc(-290,0,110,0,7);x.stroke();
 if(p>0){const gg=x.createLinearGradient(-400,-110,-180,110);gg.addColorStop(0,SUN);gg.addColorStop(1,ORANGE);x.strokeStyle=gg;x.beginPath();x.arc(-290,0,110,-Math.PI/2,-Math.PI/2+Math.PI*2*p);x.stroke()}
 x.textAlign='center';font(58);x.fillStyle=CREAM;x.fillText(Math.round(p/.6*3)+'M',-290,20);x.textAlign='left';
 font(26);x.letterSpacing='4px';x.fillStyle=SUN;x.fillText('FUN FACT',-120,-100);x.letterSpacing='-2px';
 const n=3*eOut(lin(t,12.11,12.9));font(120);x.fillStyle=SUN;x.fillText('$'+n.toFixed(1)+'M',-125,30);x.letterSpacing='0px';
 const q=eOut(lin(t,13.55,13.9));x.globalAlpha=a*q;font(42);x.fillStyle=CREAM;x.fillText('from clients who',-120,95);const q2=eOut(lin(t,14.41,14.75));x.globalAlpha=a*q2;x.fillStyle=SUN;x.fillText('already paid him',-120,145);
 x.restore();}
// closers chasing strangers vs buyers inside the CRM
function chase(t){const t0=22.0,t1=30.0;if(t<t0||t>t1)return;const a=env(t,t0,t1,.3,.25);
 x.save();x.globalAlpha=a;x.translate(0,(1-eOut(lin(t,t0,t0+.3)))*-40);shadow(28,12,.45);x.fillStyle='rgba(1,21,57,.95)';rr(40,96,1000,216,30);x.fill();noShadow();x.lineWidth=3;x.strokeStyle='rgba(244,114,1,.6)';x.stroke();
 font(24);x.letterSpacing='4px';x.fillStyle=SUN;x.fillText('WHAT WE SAW',70,134);x.letterSpacing='0px';
 // strangers (right)
 const sp=eOut(lin(t,24.9,25.4));if(sp>0){x.save();x.globalAlpha=a*sp;for(let i=0;i<4;i++){const X=806+i*58,Y=212+(i%2)*40;x.beginPath();x.arc(X,Y,30,0,7);x.fillStyle='rgba(230,229,228,.18)';x.fill();font(36);x.fillStyle=INK;x.textAlign='center';x.fillText('?',X,Y+13)}
  font(26,700);x.fillStyle=INK;x.fillText('random strangers',893,293);x.restore();x.textAlign='left'}
 // closer running right
 const cp=eOut(lin(t,24.05,24.6));if(cp>0){const X=530+110*eInOut(lin(t,24.3,27.0)),Y=212+Math.abs(Math.sin(t*12))*-10;x.save();x.globalAlpha=a*cp;x.translate(X,Y);x.beginPath();x.arc(0,0,42,0,7);x.fillStyle=ORANGE;x.fill();icon('user',48,NAVY);x.restore();
  x.save();x.globalAlpha=a*cp;font(26,700);x.fillStyle=SUN;x.textAlign='center';x.fillText('your closer',X,293);for(let i=0;i<3;i++){x.fillStyle=`rgba(253,147,2,${.5-i*.15})`;x.fillRect(X-82-i*34,Y-8+i*12,32,5)}x.restore();x.textAlign='left'}
 // CRM card with real buyers (left), glows when he says "inside their own CRMs"
 const bp=eBack(lin(t,27.07,27.4));if(bp>0){x.save();x.translate(255,228);x.scale(bp,bp);const gl=eOut(lin(t,28.9,29.3));
  if(gl>0){x.shadowColor=`rgba(253,147,2,${.9*gl})`;x.shadowBlur=36*gl}x.fillStyle=CREAM;rr(-185,-62,370,124,20);x.fill();x.shadowColor='transparent';x.shadowBlur=0;
  if(gl>0){x.lineWidth=6;x.strokeStyle=SUN;x.stroke()}x.save();x.translate(-135,0);icon('db',48,NAVY);x.restore();
  font(34);x.fillStyle=NAVY;x.fillText('YOUR CRM',-90,-6);font(24,700);x.fillStyle=BURNT;x.fillText(gl>0?'real buyers were here':'real buyers inside',-90,30);x.restore()}
 x.restore();}
function order(t){const t0=30.05,t1=35.6;if(t<t0||t>t1)return;const a=env(t,t0,t1,.25,.15);
 x.save();x.globalAlpha=a;font(26);x.letterSpacing='5px';x.fillStyle=SUN;const kp=eOut(lin(t,t0,t0+.3));x.fillText('WHAT WE LEARNED: HIRE',80,92+(1-kp)*14);x.letterSpacing='0px';
 const L=[{t:32.71,s:'Follow-ups',n:'1'},{t:33.53,s:'Client success',n:'2'},{t:34.99,s:'Sales — after',n:'3'}];
 L.forEach((l,i)=>{const p=eBack(lin(t,l.t,l.t+.25));if(p<=0)return;const Y=110+i*62;font(38);const w=tw(l.s)+110;x.save();x.translate(80,Y);x.scale(p,p);
  shadow(14,6,.4);x.fillStyle=i<2?CREAM:'rgba(1,21,57,.92)';rr(0,0,w,54,14);x.fill();noShadow();x.fillStyle=ORANGE;rr(0,0,58,54,14);x.fill();
  font(36);x.fillStyle=NAVY;x.textAlign='center';x.fillText(l.n,29,40);x.textAlign='left';font(38);x.fillStyle=i<2?NAVY:INK;x.fillText(l.s,78,41);x.restore()});
 x.restore();}
function cta(t){const t0=38.1,t1=41.3;if(t<t0||t>t1)return;const a=env(t,t0,t1,.2,.2);
 const bo=1-eOut(lin(t,40.2,40.38));
 const pa=eBack(lin(t,38.59,38.85))*bo,pd=eBack(lin(t,39.35,39.6))*bo;const pulseA=t>38.59&&t<39.35?1+.05*Math.sin(t*20):1,pulseD=t>39.35?1+.05*Math.sin(t*20):1;
 x.save();x.globalAlpha=a;
 if(pa>0){x.save();x.translate(300,215);x.rotate(-.06);x.scale(.85*pa*pulseA,.85*pa*pulseA);shadow(20,10,.45);x.fillStyle=ORANGE;rr(-210,-80,420,160,80);x.fill();noShadow();x.save();x.translate(-120,0);icon('check',70,NAVY);x.restore();font(66);x.fillStyle=NAVY;x.fillText('AGREE',-70,24);x.restore()}
 if(pd>0){x.save();x.translate(780,215);x.rotate(.06);x.scale(.85*pd*pulseD,.85*pd*pulseD);shadow(20,10,.45);x.fillStyle=CREAM;rr(-250,-80,500,160,80);x.fill();noShadow();x.save();x.translate(-160,0);icon('x',60,NAVY);x.restore();font(66);x.fillStyle=NAVY;x.fillText('DISAGREE',-110,24);x.restore()}
 const cp=eBack(lin(t,40.3,40.6));if(cp>0){x.save();x.translate(540,220);x.scale(cp,cp);shadow(20,10,.45);x.fillStyle='rgba(1,21,57,.95)';rr(-380,-62,760,124,62);x.fill();noShadow();x.lineWidth=4;x.strokeStyle=ORANGE;x.stroke();x.save();x.translate(-305,0);icon('comment',56,SUN);x.restore();font(48);x.fillStyle=CREAM;x.fillText('Tell me in the comments',-250,17);x.restore()}
 x.restore();}
// ---------- full-screen gap animations ----------
function gapFrame(t,g0,g1,drawFn,theme){
 if(t<g0-.18||t>g1+.2)return;
 const inP=eInOut(lin(t,g0-.18,g0+.08)), outP=eInOut(lin(t,g1-.08,g1+.2));
 // diagonal shutter in, slide-up out
 x.save();x.beginPath();const k=inP*1.25;x.moveTo(-200,H);x.lineTo(-200+ (W+600)*k,H);x.lineTo(-200+(W+600)*k-500,0);x.lineTo(-200,0);x.closePath();
 x.translate(0,-H*outP);x.clip();
 if(theme==='orange'){const gg=x.createLinearGradient(0,0,W,H);gg.addColorStop(0,SUN);gg.addColorStop(1,ORANGE);x.fillStyle=gg}else{const gg=x.createLinearGradient(0,0,0,H);gg.addColorStop(0,'#021A45');gg.addColorStop(1,'#050B1C');x.fillStyle=gg}
 x.fillRect(0,0,W,H);x.fillStyle=theme==='orange'?'rgba(1,21,57,.10)':'rgba(230,229,228,.06)';for(let yy=27;yy<H;yy+=54)for(let xx=27;xx<W;xx+=54)x.fillRect(xx,yy,3,3);
 const lt=t-g0; const SC={gap1:1.08,gap2:1.1,gap3:1.08,gap4:1.2}[drawFn.name]||1, DY={gap2:170,gap4:20}[drawFn.name]||0; x.save();x.translate(540,960);x.scale(SC,SC);x.translate(-540,-960+DY); drawFn(lt,g1-g0); x.restore();
 x.restore();
 // leading edge stripe
 if(inP<1&&inP>0){x.save();x.fillStyle=theme==='orange'?NAVY:SUN;const ex=-200+(W+600)*inP*1.25;x.beginPath();x.moveTo(ex,H);x.lineTo(ex+40,H);x.lineTo(ex-460,0);x.lineTo(ex-500,0);x.closePath();x.fill();x.restore()}
}
function gap1(lt,d){ // THE $5M LESSON
 x.textAlign='center';font(30);x.letterSpacing='8px';x.fillStyle=NAVY;x.globalAlpha=eOut(lin(lt,.05,.3));x.fillText('THE',540,700);x.globalAlpha=1;
 const v=5000000*eOut(lin(lt,.1,1.1));const s='$'+Math.round(v).toLocaleString('en-US');x.letterSpacing='-6px';font(150);x.fillStyle=NAVY;
 const sc=1+.08*Math.sin(Math.PI*lin(lt,1.05,1.3));x.save();x.translate(540,900);x.scale(sc,sc);x.fillText(s,0,0);x.restore();
 x.letterSpacing='4px';const lp=eBack(lin(lt,.5,.8));x.save();x.translate(540,1060);x.scale(lp,lp);x.fillStyle=NAVY;rr(-230,-70,460,120,60);x.fill();font(70);x.fillStyle=SUN;x.fillText('LESSON',0,18);x.restore();
 x.letterSpacing='0px';x.textAlign='left';
}
function gap2(lt,d){ // $5M bar splits: $3M from past clients
 x.textAlign='left';font(30);x.letterSpacing='6px';x.fillStyle=SUN;x.fillText('WHERE THE $5M CAME FROM',90,620);x.letterSpacing='0px';
 const bx=90,bw=900,by=700,bh=170;const sp=eInOut(lin(lt,.25,.8));
 x.fillStyle='rgba(230,229,228,.15)';rr(bx,by,bw,bh,26);x.fill();
 const g=x.createLinearGradient(bx,0,bx+bw*.6,0);g.addColorStop(0,SUN);g.addColorStop(1,ORANGE);x.fillStyle=g;rr(bx,by,bw*.6*sp+(1-sp)*bw*eOut(lin(lt,0,.25)),bh,26);x.fill();
 if(sp>.3){x.globalAlpha=clamp((sp-.3)/.4);font(80);x.fillStyle=NAVY;x.fillText('$3M',bx+40,by+112);font(56);x.fillStyle=CREAM;x.fillText('$2M',bx+bw*.6+40,by+104);x.globalAlpha=1}
 const lp=eOut(lin(lt,.7,1.0));x.globalAlpha=lp;font(64);x.fillStyle=CREAM;x.fillText('came from clients',bx,by+300);x.fillStyle=SUN;x.fillText('who already paid.',bx,by+380);
 font(30,700);x.fillStyle=INK;x.fillText('60% of everything closed',bx,by+450);x.globalAlpha=1;}
function gap3(lt,d){ // existing clients vs new leads
 const L=eBack(lin(lt,.1,.4)),R=eBack(lin(lt,.25,.55)),win=eOut(lin(lt,.75,1.0));
 x.save();x.translate(290,900);x.rotate(-.05);x.scale(L*(1-.12*win),L*(1-.12*win));x.globalAlpha=1-.45*win;x.fillStyle='rgba(1,21,57,.25)';rr(-220,-300,440,600,34);x.fill();x.fillStyle=CREAM;rr(-230,-310,440,600,34);x.fill();
 x.save();x.translate(0,-160);x.beginPath();x.arc(0,0,70,0,7);x.fillStyle='rgba(1,21,57,.12)';x.fill();font(80);x.fillStyle=NAVY;x.textAlign='center';x.fillText('?',0,28);x.restore();
 font(50);x.fillStyle=NAVY;x.textAlign='center';x.fillText('NEW',0,0);x.fillText('LEADS',0,58);font(30,700);x.fillStyle='rgba(1,21,57,.6)';x.fillText('strangers',0,130);x.fillText('cold, no trust',0,175);x.restore();
 x.save();x.translate(790,880);x.rotate(.05);x.scale(R*(1+.1*win),R*(1+.1*win));x.fillStyle=NAVY;rr(-220,-300,440,600,34);x.fill();x.lineWidth=8;x.strokeStyle=SUN;x.stroke();
 x.save();x.translate(0,-160);x.beginPath();x.arc(0,0,70,0,7);x.fillStyle=ORANGE;x.fill();icon('shield',80,NAVY);x.restore();
 font(50);x.fillStyle=CREAM;x.textAlign='center';x.fillText('EXISTING',0,0);x.fillText('CLIENTS',0,58);font(30,700);x.fillStyle=SUN;x.fillText('already paid',0,130);x.fillText('already trust you',0,175);x.restore();
 const vs=eBack(lin(lt,.4,.6));x.save();x.translate(540,890);x.scale(vs*(1-win),vs*(1-win));x.beginPath();x.arc(0,0,64,0,7);x.fillStyle=SUN;x.fill();font(50);x.fillStyle=NAVY;x.textAlign='center';x.fillText('VS',0,18);x.restore();
 if(win>0){x.save();x.translate(790,540);x.scale(eBack(win),eBack(win));x.fillStyle=SUN;x.beginPath();x.moveTo(-70,40);x.lineTo(-80,-30);x.lineTo(-35,5);x.lineTo(0,-50);x.lineTo(35,5);x.lineTo(80,-30);x.lineTo(70,40);x.closePath();x.fill();x.restore();burst(lt,0.78,790,880,SUN,12,300)}
 x.textAlign='left';}
function gap4(lt,d){ // hire in this order
 x.textAlign='center';font(30);x.letterSpacing='6px';x.fillStyle=NAVY;x.fillText('HIRE IN THIS ORDER',540,560);x.letterSpacing='0px';
 const L=['Follow-ups','Client success','Sales'];L.forEach((s,i)=>{const p=eBack(lin(lt,.12+i*.2,.42+i*.2));if(p<=0)return;const Y=680+i*190;x.save();x.translate(540,Y);x.scale(p,p);x.rotate((i%2?1.5:-1.5)*Math.PI/180);
  shadow(20,10,.3);x.fillStyle=i<2?NAVY:CREAM;rr(-400,-75,800,150,30);x.fill();noShadow();x.fillStyle=i<2?SUN:ORANGE;rr(-400,-75,150,150,30);x.fill();font(90);x.fillStyle=NAVY;x.fillText(String(i+1),-325,32);
  font(64);x.fillStyle=i<2?CREAM:NAVY;x.textAlign='left';x.fillText(s,-210,22);x.textAlign='center';x.restore()});

 x.textAlign='left';}
function draw(t){
 progressBar(t,DUR,ORANGE,0,10);
 // hook
 stamp(t,1.07,3.35,'BEFORE YOU HIRE',540,250,86,-6);
 slab(t,2.27,3.38,'A NEW SALES CLOSER',{y:400,sz:62,bg:ORANGE,rot:3,from:1});
 chip(t,3.41,4.5,{s:'Watch this',sz:70,x:540,y:300,rot:-4,bg:ORANGE,icon:'target'});
 // $5M for one founder
 slab(t,7.3,10.8,'$5M CLOSED',{y:220,sz:96,bg:ORANGE,rot:-4});burst(t,7.35,840,220,SUN,12,160);
 chip(t,9.0,10.8,{s:'for one founder',sz:44,x:320,y:345,rot:-3,icon:'user'});
 chip(t,9.85,10.8,{s:'just like you',sz:42,x:800,y:345,rot:3,bg:ORANGE});
 chip(t,10.95,12.05,{s:'Fun fact',sz:70,x:540,y:280,rot:-5,bg:ORANGE,icon:'flame'});
 donutCard(t);
 slab(t,17.9,19.85,'NOT NEW LEADS',{y:230,sz:84,rot:-3,strike:18.5});
 slab(t,19.03,19.85,'EXISTING CLIENTS',{y:380,sz:84,bg:ORANGE,rot:3,from:1});burst(t,19.1,900,380,SUN,12,150);
 chase(t); order(t); cta(t);
 captions(t);
 gapFrame(t,GAPS[0][0],GAPS[0][1],gap1,'orange');
 gapFrame(t,GAPS[1][0],GAPS[1][1],gap2,'navy');
 gapFrame(t,GAPS[2][0],GAPS[2][1],gap3,'orange');
 gapFrame(t,GAPS[3][0],GAPS[3][1],gap4,'orange');
 // cut flashes (the compositor adds whip / zoom / glitch on the picture)
 CUTS.forEach((c,i)=>flash(t,c,i%2?'253,147,2':'255,255,255',.5,.12));
 // opening: cover the black head of the clip
 if(t<0.42){x.fillStyle=NAVY;x.fillRect(0,0,W,H);const p=eBack(lin(t,0,.3));x.save();x.translate(540,960);x.scale(p,p);markAt(-120,-113,240);x.restore()}
 endCard(t,END0,DUR-END0,'orange');
}
