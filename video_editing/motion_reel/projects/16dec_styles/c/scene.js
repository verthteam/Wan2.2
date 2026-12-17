// Reel C: EDITORIAL SPLIT. Lower-third captions, chapter labels, a split-screen system build, big data
const DUR=52.2, END0=50.6;
const SP0=18.8, SP1=29.35;           // split-screen window (the compositor shrinks the video here)
function splitP(t){if(t<SP0||t>SP1)return 0;return Math.min(eInOut(lin(t,SP0,SP0+.45)),eInOut(lin(t,SP1,SP1-.45)))}
function capY(t){const sp=splitP(t);return (1440-280*sideness(t))*(1-sp)+935*sp}
function captions(t){
 if(t>50.55)return; const g=capGroup(t); if(!g)return;
 const Y=capY(t), X=96, sz=62; font(sz); const gp=eOut(lin(t,g.s,g.s+.2));
 // measure, wrap to max width 880
 let lines=[[]],lw=0; g.words.forEach(w=>{const ww=tw(w.w+' ');if(lw+ww>880&&lines[lines.length-1].length){lines.push([]);lw=0}lines[lines.length-1].push({...w,ww});lw+=ww});
 const lh=sz*1.18, top=Y-(lines.length-1)*lh;
 x.save();x.globalAlpha=gp;
 // orange bar
 x.fillStyle=ORANGE;rr(X-34,top-sz*.82,10,(lines.length)*lh+4,5);x.fill();
 lines.forEach((L,li)=>{let cx=X;L.forEach(w=>{const wp=eOut(lin(t,w.s-.05,w.s+.12));const spoken=t>=w.s-.05;
  x.save();x.beginPath();x.rect(cx-4,top+li*lh-sz,w.ww+8,sz*1.3);x.clip();
  x.translate(0,(1-wp)*sz*.6);shadow(16,4,.55);x.fillStyle=w.em?SUN:CREAM;x.globalAlpha=gp*(spoken?1:.0);x.fillText(w.w,cx,top+li*lh);noShadow();x.restore();cx+=w.ww});});
 x.restore();}
function chapter(t,t0,t1,num,label,y=118){if(t<t0||t>t1)return;const a=env(t,t0,t1,.25,.2);const lp=eOut(lin(t,t0,t0+.5));
 x.save();x.globalAlpha=a;font(26);x.letterSpacing='5px';x.fillStyle=SUN;x.fillText(num,80,y);const nw=tw(num);x.fillStyle=CREAM;x.fillText(label,80+nw+90,y);x.letterSpacing='0px';
 x.fillStyle=ORANGE;x.fillRect(80+nw+20,y-10,50*lp,3);x.restore();}
function panel(X,Y,w,h,a){x.save();x.globalAlpha=a;shadow(30,12,.45);x.fillStyle='rgba(1,21,57,.92)';rr(X,Y,w,h,20);x.fill();noShadow();x.restore()}
function hook(t){const t0=0.2,t1=3.9;if(t<t0||t>t1)return;const a=env(t,t0,t1,.2,.25);
 panel(60,150,960,270,a);x.save();x.globalAlpha=a;
 const n=Math.min(4,Math.max(1,Math.ceil(4*eOut(lin(t,1.95,2.8)))));const big=t<1.95?'':String(n);
 if(t<1.95){const q=eOut(lin(t,0.35,0.7));x.save();x.globalAlpha=a*q;font(84);x.fillStyle=CREAM;x.fillText('Left after…',100,320+(1-q)*20);x.restore()}font(230);x.fillStyle=SUN;x.fillText(big,100,380);font(56);x.fillStyle=CREAM;x.fillText(t>=1.95?'MONTHS':'',260,300);
 font(26);x.letterSpacing='4px';x.fillStyle=INK;x.fillText('FIRST SALES HIRE',100,200);x.letterSpacing='0px';
 for(let i=0;i<4;i++){if(t<1.95)break;const on=i<n;rr(262+i*90,330,74,64,10);x.fillStyle=on?ORANGE:'rgba(230,229,228,.12)';x.fill()}
 const gp=eBack(lin(t,2.2,2.5));if(gp>0){x.save();x.translate(840,285);x.scale(gp,gp);x.beginPath();x.arc(0,0,92,0,7);x.fillStyle='rgba(230,229,228,.08)';x.fill();icon('user',90,INK);x.strokeStyle='#E0461B';x.lineWidth=10;x.beginPath();x.moveTo(-60,60);x.lineTo(60,-60);x.stroke();x.restore()}
 x.restore();}
function notFault(t){const t0=3.97,t1=6.85;if(t<t0||t>t1)return;const a=env(t,t0,t1,.2,.2);
 panel(60,140,960,330,a);x.save();x.globalAlpha=a;font(30);x.letterSpacing='5px';x.fillStyle=SUN;x.fillText('HERE’S WHY',90,195);x.letterSpacing='-2px';
 const p=eOut(lin(t,4.75,5.1));font(96);x.fillStyle=CREAM;x.save();x.beginPath();x.rect(80,210,960,130);x.clip();x.translate(0,(1-eOut(lin(t,4.1,4.4)))*120);x.fillText('It was never',90,310);x.restore();
 x.save();x.beginPath();x.rect(80,320,960,130);x.clip();x.translate(0,(1-p)*120);x.fillText('their ',90,420);x.fillStyle=SUN;x.fillText('fault.',90+tw('their '),420);x.restore();
 const u=eOut(lin(t,5.6,6.0));x.fillStyle=ORANGE;x.fillRect(90+tw('their '),438,tw('fault.')*u,10);x.letterSpacing='0px';x.restore();}
function story(t){const t0=6.94,t1=16.95;if(t<t0||t>t1)return;const a=env(t,t0,t1,.3,.25);
 chapter(t,t0,t1,'01','THE USUAL STORY');
 panel(60,150,960,300,a);x.save();x.globalAlpha=a;
 const steps=[{t:9.6,s:'Hire a rep',ic:'user'},{t:10.88,s:'Hand over leads',ic:'doc'},{t:12.0,s:'Wait',ic:'cal'},{t:13.24,s:'3 months later',ic:'target'}];
 const X0=170,X1=890;x.strokeStyle='rgba(230,229,228,.15)';x.lineWidth=4;x.beginPath();x.moveTo(X0,260);x.lineTo(X1,260);x.stroke();
 let prog=0;steps.forEach((st,i)=>{if(t>=st.t)prog=i/(steps.length-1)});const lp=X0+(X1-X0)*prog;
 x.strokeStyle=ORANGE;x.beginPath();x.moveTo(X0,260);x.lineTo(lp,260);x.stroke();
 steps.forEach((st,i)=>{const X=X0+(X1-X0)*i/(steps.length-1);const p=eBack(lin(t,st.t,st.t+.3));
  x.beginPath();x.arc(X,260,p>0?40*p:14,0,7);x.fillStyle=p>0?ORANGE:'rgba(230,229,228,.2)';x.fill();if(p>0){x.save();x.translate(X,260);icon(st.ic,40*p,NAVY);x.restore()}
  if(p>0){font(st.s.length>12?22:26,700);x.textAlign='center';x.fillStyle=CREAM;x.globalAlpha=a*clamp(p);x.fillText(st.s,X,340);x.globalAlpha=a;x.textAlign='left'}});
 // outcome: flat line + rep gone
 const fp=eOut(lin(t,14.36,14.9));if(fp>0){x.globalAlpha=a*fp;font(30);x.fillStyle=SUN;x.fillText('NUMBER: FLAT',150,410);x.strokeStyle=SUN;x.lineWidth=5;x.beginPath();x.moveTo(420,400);x.lineTo(420+220*fp,400);x.stroke()}
 const gp=eOut(lin(t,16.08,16.4));if(gp>0){x.globalAlpha=a*gp;font(30);x.fillStyle='#FF8A6B';x.fillText('REP: GONE',700,410)}
 x.restore();}
// split-screen system build (bottom half)
function system(t){if(t<SP0||t>SP1)return;const sp=splitP(t);
 chapter(t,SP0,SP1,'02','THE FIX: A SYSTEM',112);
 x.save();x.globalAlpha=sp;
 const items=[{t:20.22,s:'Scripts',ic:'doc'},{t:20.94,s:'Follow-up rules',ic:'cal'},{t:22.26,s:'CRM',ic:'db'},{t:24.34,s:'Appointment setter',ic:'user'}];
 const top=1020;items.forEach((it,i)=>{const p=eBack(lin(t,it.t,it.t+.3));if(p<=0)return;const col=i%2,row=Math.floor(i/2);const X=90+col*460,Y=top+row*170;
  x.save();x.translate(X+205,Y+70);x.scale(p,p);x.translate(-(X+205),-(Y+70));
  x.fillStyle=RAISED;rr(X,Y,410,140,22);x.fill();x.lineWidth=2;x.strokeStyle='rgba(244,114,1,.5)';x.stroke();
  x.beginPath();x.arc(X+70,Y+70,44,0,7);x.fillStyle=ORANGE;x.fill();x.save();x.translate(X+70,Y+70);icon(it.ic,46,NAVY);x.restore();
  font(it.s.length>12?32:40);x.fillStyle=CREAM;x.fillText(it.s,X+130,Y+82);x.restore()});
 // arrows into the closer
 const cp=eBack(lin(t,25.48,25.8));const cl=lin(t,25.3,25.8);
 if(cl>0){x.strokeStyle=SUN;x.lineWidth=5;x.setLineDash([12,10]);[[295,1330],[755,1330]].forEach(([ax,ay])=>{x.beginPath();x.moveTo(ax,ay);x.lineTo(ax+(540-ax)*cl,ay+(1430-ay)*cl);x.stroke()});x.setLineDash([])}
 if(cp>0){x.save();x.translate(540,1500);x.scale(cp,cp);const g=x.createLinearGradient(-300,0,300,0);g.addColorStop(0,SUN);g.addColorStop(1,ORANGE);x.fillStyle=g;rr(-300,-80,600,160,28);x.fill();
  x.save();x.translate(-200,0);icon('target',64,NAVY);x.restore();font(64);x.fillStyle=NAVY;x.fillText('THE CLOSER',-140,22);x.restore()}
 const bp=eOut(lin(t,27.4,27.9));if(bp>0){x.globalAlpha=sp*bp;font(28);x.letterSpacing='5px';x.fillStyle=SUN;x.textAlign='center';x.fillText('= A CLEAN SYSTEM TO CLOSE IN',540,1650);x.textAlign='left';x.letterSpacing='0px'}
 x.restore();}
function result(t){const t0=29.6,t1=36.4;if(t<t0||t>t1)return;const a=env(t,t0,t1,.3,.25);
 chapter(t,t0,t1,'03','THE RESULT');panel(60,150,960,270,a);x.save();x.globalAlpha=a;
 font(26);x.letterSpacing='4px';x.fillStyle=INK;if(t>=33.75)x.fillText('FIRST CLASS CITIZEN · SALES',100,205);x.letterSpacing='-3px';
 if(t<33.75){const q=eOut(lin(t,31.3,31.8));x.letterSpacing='-1px';font(30);x.fillStyle=INK;x.globalAlpha=a*q;x.fillText('THE SYSTEM WE BUILT FOR',100,270);font(76);x.fillStyle=CREAM;x.fillText('First Class Citizen',100,355);x.globalAlpha=a}
 else{const v=5*eOut(lin(t,33.88,35.0));const ip=eBack(lin(t,33.75,34.0));x.save();x.translate(100,370);x.scale(1,ip);font(150);x.fillStyle=SUN;x.fillText('$'+v.toFixed(1)+'M',0,0);const w=tw('$5.0M');x.fillStyle=CREAM;font(120);x.fillText('+',w+6,-10);x.restore()}x.letterSpacing='0px';
 // mini bars
 for(let i=0;i<6;i++){const h=30+i*22;const p=eOut(lin(t,30.3+i*.12,30.8+i*.12));rr(806+i*36,385-h*p,26,h*p,6);x.fillStyle=i===5?SUN:'rgba(244,114,1,.45)';x.fill()}
 x.restore();}
function quote(t){const t0=36.88,t1=41.9;if(t<t0||t>t1)return;const a=env(t,t0,t1,.3,.25);x.save();x.globalAlpha=a;
 panel(60,140,960,300,a);font(200);x.fillStyle=ORANGE;x.fillText('“',80,330);
 const l1=eOut(lin(t,36.9,37.3)),l2=eOut(lin(t,38.1,38.5));font(64);x.letterSpacing='-1px';
 x.save();x.beginPath();x.rect(200,170,800,90);x.clip();x.translate(0,(1-l1)*90);x.fillStyle=CREAM;x.fillText('People perform inside',210,240);x.restore();
 x.save();x.beginPath();x.rect(200,260,800,100);x.clip();x.translate(0,(1-l2)*100);x.fillStyle=SUN;x.fillText('good structures.',210,330);x.restore();x.letterSpacing='0px';
 const bl=eOut(lin(t,40.08,40.5));if(bl>0){font(24);x.letterSpacing='4px';x.fillStyle=INK;x.globalAlpha=a*bl;x.fillText('— THE BOTTOM LINE',210,400);x.letterSpacing='0px'}
 x.restore();}
function cta(t){const t0=42.27,t1=49.45;if(t<t0||t>t1)return;const a=env(t,t0,t1,.3,.25);
 chapter(t,t0,t1,'04','HIRING YOUR FIRST REP?');panel(60,150,960,290,a);x.save();x.globalAlpha=a;
 font(56);x.fillStyle=CREAM;x.fillText('Message me before you hire.',100,240);
 font(30,700);x.fillStyle=INK;x.fillText('3 things they need to look at first:',100,300);
 for(let i=0;i<3;i++){const p=eBack(lin(t,46.41+i*.25,46.71+i*.25));if(p<=0)continue;x.save();x.translate(170+i*260,375);x.scale(p,p);rr(-75,-40,220,80,18);x.fillStyle=i===0?ORANGE:RAISED;x.fill();x.lineWidth=2;x.strokeStyle='rgba(244,114,1,.6)';x.stroke();font(44);x.fillStyle=i===0?NAVY:SUN;x.fillText(String(i+1),-50,16);x.fillStyle=i===0?'rgba(1,21,57,.35)':'rgba(230,229,228,.25)';rr(0,-14,110,12,6);x.fill();rr(0,6,80,12,6);x.fill();x.restore()}
 x.restore();}
function follow(t){const t0=49.5,t1=50.65;if(t<t0||t>t1)return;const p=eBack(lin(t,t0,t0+.3));x.save();x.translate(540,280);x.scale(p,p);
 shadow(30,10,.4);x.fillStyle=ORANGE;rr(-280,-70,560,140,70);x.fill();noShadow();markAt(-240,-34,72);font(56);x.fillStyle=NAVY;x.fillText('Follow Verth',-150,20);x.restore();}
function draw(t){
 hook(t); notFault(t); story(t); system(t); result(t); quote(t); cta(t); follow(t);
 captions(t);
 // thin editorial frame lines
 x.fillStyle='rgba(244,114,1,.9)';x.fillRect(0,0,W*clamp(t/DUR),6);
 [SP0,SP1-.45,29.6,36.88].forEach(f=>flash(t,f,'255,255,255',.25,.12));
 endCard(t,END0,DUR-END0,'navy');
}
