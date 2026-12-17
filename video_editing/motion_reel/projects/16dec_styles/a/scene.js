// Reel A: KINETIC BOLD. Slam captions, stamps, flashes, punchy infographics
const DUR=49.45, END0=47.85;
const CUT0=26.32, CUT1=30.05;
function capY(t){return 1450-300*sideness(t)}
function captions(t){
 if(t>47.75)return; const g=capGroup(t); if(!g)return; const idx=CAP.indexOf(g);
 const p=lin(t,g.s,g.s+.14), s=1.45-.45*eBack(p), rot=(idx%2?2.2:-2.2)*Math.PI/180;
 font(104);x.letterSpacing='-1px';
 const words=g.words.map(w=>({...w,u:w.w.toUpperCase()})); const sp=28; let tot=0; words.forEach(w=>{w.tw=tw(w.u);tot+=w.tw}); tot+=sp*(words.length-1);
 let sc=Math.min(1,960/tot);
 x.save();x.translate(W/2,capY(t));x.rotate(rot);x.scale(s*sc,s*sc);x.globalAlpha=clamp(p*3);x.textBaseline='middle';x.lineJoin='round';
 let cx=-tot/2;
 words.forEach(w=>{const active=t>=w.s-.03;
  x.lineWidth=16;x.strokeStyle=NAVY;x.strokeText(w.u,cx,6);
  shadow(0,8,.6);x.fillStyle=w.em?SUN:CREAM;if(!active)x.globalAlpha=.55;x.fillText(w.u,cx,6);noShadow();x.globalAlpha=clamp(p*3);
  if(w.em&&active){const up=eOut(lin(t,w.s,w.s+.18));x.fillStyle=ORANGE;rr(cx,54,w.tw*up,12,6);x.fill()}
  cx+=w.tw+sp});
 x.restore();x.letterSpacing='0px';x.textBaseline='alphabetic';}
// slanted label band at the top
function band(t,t0,t1,lines,opt={}){if(t<t0||t>t1)return;const a=env(t,t0,t1,.18,.18);const sl=(1-eOut(lin(t,t0,t0+.25)))*-W;
 const y0=opt.y||150, rot=(opt.rot||-3)*Math.PI/180;
 x.save();x.translate(W/2+sl*(opt.dir||1),y0);x.rotate(rot);x.globalAlpha=a;
 lines.forEach((L,i)=>{const at=L.at||t0;const lp=eBack(lin(t,at,at+.22));if(lp<=0)return;
  font(L.sz||70);x.letterSpacing='-1px';const w=tw(L.s)+56,h=(L.sz||70)*1.18;const Y=i*(h+12);
  x.save();x.translate(0,Y);x.scale(lp,lp);shadow(20,10,.4);x.fillStyle=L.bg||CREAM;rr(-w/2,0,w,h,14);x.fill();noShadow();
  x.fillStyle=L.fg||NAVY;x.textAlign='center';x.fillText(L.s,0,h*.79);x.restore()});
 x.restore();x.textAlign='left';x.letterSpacing='0px';}
function stamp(t,t0,t1,txt,cx,cy,sz=120,rot=-8){if(t<t0||t>t1)return;const p=lin(t,t0,t0+.16),a=env(t,t0,t1,.05,.2);
 const s=2.2-1.2*eOut(p);x.save();x.translate(cx,cy);x.rotate(rot*Math.PI/180);x.scale(s,s);x.globalAlpha=a*clamp(p*2);
 font(sz);x.letterSpacing='2px';const w=tw(txt)+70,h=sz*1.3;x.lineWidth=12;x.strokeStyle=ORANGE;rr(-w/2,-h/2,w,h,18);x.stroke();
 x.fillStyle='rgba(1,21,57,.85)';rr(-w/2+10,-h/2+10,w-20,h-20,12);x.fill();x.fillStyle=SUN;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,6);
 x.restore();x.textAlign='left';x.textBaseline='alphabetic';x.letterSpacing='0px';}
// founder bottleneck: leads queue into a founder node, then freeze
function bottleneck(t){const t0=16.3,t1=23.35;if(t<t0||t>t1)return;const a=env(t,t0,t1,.25,.25);
 x.save();x.globalAlpha=a;x.translate(0,(1-eOut(lin(t,t0,t0+.3)))*-30);
 shadow(24,10,.45);x.fillStyle='rgba(1,21,57,.94)';rr(60,110,960,300,32);x.fill();noShadow();x.lineWidth=3;x.strokeStyle='rgba(244,114,1,.6)';x.stroke();
 font(26);x.letterSpacing='4px';x.fillStyle=SUN;x.fillText('THE BOTTLENECK',100,160);x.letterSpacing='0px';
 // founder node
 const fx=860,fy=270; x.beginPath();x.arc(fx,fy,72,0,7);x.fillStyle=ORANGE;x.fill();x.save();x.translate(fx,fy-4);icon('user',70,NAVY);x.restore();
 font(24);x.textAlign='center';x.fillStyle=CREAM;x.fillText('FOUNDER',fx,fy+104);x.textAlign='left';
 const cold=eOut(lin(t,22.3,22.8));
 for(let i=0;i<6;i++){const ap=eOut(lin(t,t0+.25+i*.35,t0+.8+i*.35));if(ap<=0)continue;
  const tx=700-i*95, X=120+(tx-120)*ap, Y=270+Math.sin(t*3+i)*4*(1-cold);
  x.beginPath();x.arc(X,Y,30,0,7);x.fillStyle=cold>0?`rgb(${Math.round(253-170*cold)},${Math.round(147+60*cold)},${Math.round(2+250*cold)})`:SUN;x.fill();
  font(18);x.textAlign='center';x.fillStyle=NAVY;x.fillText('LEAD',X,Y+7);x.textAlign='left';}
 // waiting clock label
 const wl=eOut(lin(t,18.75,19.1));if(wl>0&&cold<1){x.globalAlpha=a*wl*(1-cold);font(30);x.fillStyle=INK;x.fillText('waiting for his calendar…',120,370)}
 if(cold>0){x.globalAlpha=a*cold;font(34);x.fillStyle='#9CC9FF';x.fillText('LEADS WENT COLD',120,375);x.save();x.translate(560,370-10);icon('ice',40,'#9CC9FF');x.restore()}
 x.restore();}
// full-screen playbook cutaway (voice continues underneath)
function pipScale(t){if(t<CUT0+.3||t>CUT1-.3)return 0;return Math.min(eBack(lin(t,CUT0+.3,CUT0+.6)),eOut(lin(t,CUT1-.3,CUT1-.45)))}
function playbook(t){if(t<CUT0||t>CUT1)return;
 const inP=eInOut(lin(t,CUT0,CUT0+.3)),outP=eInOut(lin(t,CUT1-.28,CUT1));
 // diagonal orange wipe leading a navy panel
 const off=(1-inP)*1.6*W - outP*1.6*W;
 x.save();x.translate(off,0);x.beginPath();x.moveTo(-300,0);x.lineTo(W+300,0);x.lineTo(W+300+0,H);x.lineTo(-300,H);x.closePath();x.clip();
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#021A45');g.addColorStop(1,'#050B1C');x.fillStyle=g;x.fillRect(-300,0,W+600,H);
 x.fillStyle='rgba(230,229,228,.06)';for(let yy=27;yy<H;yy+=54)for(let xx=27;xx<W;xx+=54)x.fillRect(xx,yy,3,3);
 x.fillStyle=ORANGE;x.save();x.translate(-260,0);x.rotate(.12);x.fillRect(0,-200,90,H+400);x.restore();
 // title
 font(28);x.letterSpacing='5px';x.fillStyle=SUN;x.fillText('HOW WE REPLACED HIM',90,250);x.letterSpacing='-2px';font(112);x.fillStyle=CREAM;x.fillText('THE',90,370);x.fillStyle=SUN;x.fillText('PLAYBOOK',90,480);x.letterSpacing='0px';
 // document card with checklist
 const items=[{t:26.49,s:'Same offer'},{t:27.29,s:'Same promise'},{t:28.27,s:'Everything written down'}];
 const cX=90,cY=580,cW=900,cH=700; shadow(40,20,.5);x.fillStyle=CREAM;rr(cX,cY,cW,cH,36);x.fill();noShadow();
 x.fillStyle='rgba(1,21,57,.08)';for(let i=0;i<9;i++)rr(cX+60,cY+90+i*64,cW-120,10,5),x.fill();
 items.forEach((it,i)=>{const p=eBack(lin(t,it.t,it.t+.3));if(p<=0)return;const Y=cY+90+i*190;
  x.save();x.translate(cX+120,Y+60);x.scale(p,p);x.beginPath();x.arc(0,0,48,0,7);x.fillStyle=ORANGE;x.fill();icon('check',58,NAVY);x.restore();
  x.save();x.globalAlpha=clamp(p);x.translate((1-clamp(p))*40,0);font(it.s.length>14?50:62);x.fillStyle=NAVY;x.fillText(it.s,cX+200,Y+82);x.restore();});
 // "to the dot." stamp
 const sp=lin(t,29.55,29.72);if(sp>0){const s=2-eOut(sp);x.save();x.translate(cX+cW-230,cY+cH-70);x.rotate(-.12);x.scale(s,s);x.globalAlpha=clamp(sp*2);
  font(54);x.letterSpacing='3px';x.lineWidth=8;x.strokeStyle=ORANGE;const w=tw('TO THE DOT')+50;rr(-w/2,-50,w,92,14);x.stroke();x.fillStyle=ORANGE;x.textAlign='center';x.fillText('TO THE DOT',0,18);x.restore();x.textAlign='left';x.letterSpacing='0px'}
 pipRing(880,290,130,pipScale(t));
 x.restore();
 // leading orange slash
 x.save();x.translate(off-W*.08,0);x.rotate(.12);x.fillStyle=SUN;x.fillRect(-160,-300,120,H+600);x.restore();}
// founder-off switch + steady revenue
function steady(t){const t0=30.25,t1=38.25;if(t<t0||t>t1)return;const a=env(t,t0,t1,.25,.25);
 x.save();x.globalAlpha=a;x.translate(0,(1-eOut(lin(t,t0,t0+.3)))*-30);
 shadow(24,10,.45);x.fillStyle='rgba(1,21,57,.94)';rr(60,100,960,320,32);x.fill();noShadow();x.lineWidth=3;x.strokeStyle='rgba(244,114,1,.6)';x.stroke();
 // switch
 const off=eInOut(lin(t,30.83,31.15));font(24);x.letterSpacing='3px';x.fillStyle=INK;x.fillText('FOUNDER ON CALLS',100,160);x.letterSpacing='0px';
 rr(100,180,150,74,37);x.fillStyle=off>.5?'rgba(230,229,228,.25)':ORANGE;x.fill();x.beginPath();x.arc(137+76*(1-off),217,30,0,7);x.fillStyle=CREAM;x.fill();
 font(44);x.fillStyle=off>.5?INK:SUN;x.fillText(off>.5?'OFF':'ON',270,234);
 // revenue line chart: flat band
 const cx0=480,cx1=980,cyT=150,cyB=380;font(24);x.letterSpacing='3px';x.fillStyle=INK;x.fillText('SALES',cx0,160);x.letterSpacing='0px';
 const dp=eInOut(lin(t,31.4,34.0));x.strokeStyle='rgba(230,229,228,.15)';x.lineWidth=2;x.beginPath();x.moveTo(cx0,cyB);x.lineTo(cx1,cyB);x.stroke();
 x.fillStyle='rgba(253,147,2,.15)';x.fillRect(cx0,220,(cx1-cx0)*dp,70);
 x.strokeStyle=SUN;x.lineWidth=7;x.lineJoin='round';x.beginPath();const pts=[255,248,262,250,258,252,256,249,260];pts.forEach((v,i)=>{const X=cx0+(cx1-cx0)*i/(pts.length-1);if(i/(pts.length-1)<=dp+1e-6){i?x.lineTo(X,v):x.moveTo(X,v)}});x.stroke();
 const lp=eOut(lin(t,34.05,34.5));if(lp>0){x.globalAlpha=a*lp;font(40);x.fillStyle=CREAM;x.fillText('$150K–250K',cx0,350);font(28,700);x.fillStyle=SUN;x.fillText('same as before',cx0+262,350)}
 x.restore();}
function question(t){const t0=39.3,t1=45.45;if(t<t0||t>t1)return;const a=env(t,t0,t1,.25,.2);
 x.save();x.globalAlpha=a;
 band(t,t0,t1,[{s:'HOW MANY DEALS',sz:64},{s:'CLOSED WITHOUT YOU?',sz:64,bg:ORANGE,at:41.4}],{y:130,rot:-2});
 x.restore();}
function cta(t){const t0=45.5,t1=47.8;if(t<t0||t>t1)return;const a=env(t,t0,t1,.2,.2);
 x.save();x.globalAlpha=a;const s=eBack(lin(t,t0,t0+.3));x.translate(540,250);x.scale(s,s);
 shadow(30,14,.5);x.fillStyle=CREAM;rr(-420,-100,840,200,100);x.fill();noShadow();
 x.save();x.translate(-320,0);x.beginPath();x.arc(0,0,64,0,7);x.fillStyle=ORANGE;x.fill();icon('comment',64,NAVY);x.restore();
 const msg='My number is…';const n=Math.floor(msg.length*lin(t,45.9,46.6));font(56);x.fillStyle=NAVY;x.fillText(msg.slice(0,n),-230,20);
 if(Math.floor(t*4)%2===0){x.fillStyle=ORANGE;x.fillRect(-226+tw(msg.slice(0,n)),-24,5,56)}
 x.restore();
 band(t,46.48,t1,[{s:'I READ ALL OF THEM',sz:46,bg:NAVY,fg:SUN}],{y:400,rot:2});}
function draw(t){
 progressBar(t,DUR);
 // hook
 band(t,0.15,4.35,[{s:'EVERY WEEK OFF',sz:76},{s:'=',sz:60,bg:'rgba(0,0,0,0)',fg:SUN,at:3.6}],{y:150,rot:-3});
 stamp(t,4.41,7.6,'SALES STOP',540,300,118,-7);
 band(t,8.37,11.6,[{s:"I'VE SEEN THIS",sz:66},{s:'PLAYBOOK BEFORE',sz:66,bg:ORANGE,at:10.27}],{y:140,rot:3,dir:-1});
 band(t,11.77,16.2,[{s:'CASE STUDY',sz:40,bg:ORANGE},{s:'HIGH-TICKET',sz:66,at:14.05},{s:'WEALTH MANAGEMENT',sz:56,bg:NAVY,fg:CREAM,at:14.59}],{y:110,rot:-2});
 bottleneck(t);
 band(t,23.41,26.3,[{s:'SO WE BUILT A TEAM',sz:62},{s:'THAT CLOSES IN HIS VOICE',sz:56,bg:ORANGE,at:24.99}],{y:140,rot:-3});
 steady(t);
 stamp(t,37.37,38.25,'DID NOT DROP',540,470,80,6);
 question(t); cta(t);
 playbook(t);
 captions(t);
 [4.41,22.85,26.32,30.05,37.37].forEach(f=>flash(t,f,'253,147,2',.45,.14));
 endCard(t,END0,DUR-END0,'orange');
}
