//@src 874_cockpit.js
// ============================================================ the cockpit view, rebuilt (2 Dec 2026)
// The user: "the cockpit interior view rarely gets used because it lacks information" and "Fable can completely rework the
// cockpit view. It wasn't awesome to begin with."
// What V shows now: a full cockpit interior for every hull, in its line's own style (Halcyon, Varkesh, Ostrova, the
// Freehold line, the Unbound), with the flight information in the cockpit instead of floating over the canopy:
//   - a dashboard of five displays: scope (the game's own radar picture), contacts, own ship (shield, hull, reactor, speed,
//     guns and payload, cooldowns, the status chips and the hull's own instruments: drill, hold, depot frames, launch
//     cells, railgun, neighbour report, corvette sockets), target, and navigation with the comms feed;
//   - a row of warning lamps on the coaming, a master caution window and a comms ticker;
//   - a head-up glass on the coaming: speed and reactor tapes, target name, range and closure, the gun and the seeker.
//     The gun sight, lead marker, brackets, lock ring and threat arrows are the game's own, drawn through the canopy only.
// Nothing here is new game state. The text displays mirror the flight HUD's own elements (the contacts list, the target
// panel, the ship readout, the chips and the feed), which every later system already writes to, so the cockpit shows exactly
// what the chase view shows; gauges read the player's ship directly. The chase view and its HUD are untouched.
// Cost: the frame and the dash are painted once into a canvas; the displays are repainted about six times a second into a
// second one; each frame draws those two images, the radar picture and the glass.
// Below 900 x 520, and on touch screens, the cockpit is the canopy frame over a low dash, and the flight HUD stays as it is.
const CKF={
  halcyon:{shape:'curve',m0:'#3b4f5a',m1:'#0a1218',bg:'rgba(3,13,17,.97)',ink:'#dff5f2',dim:'rgba(150,190,196,.85)',pip:'round',gn:48,grot:0,name:'ACCORD AVIONICS'},
  varkesh:{shape:'angle',m0:'#3d2c24',m1:'#0d0908',bg:'rgba(15,8,5,.97)',ink:'#ffe9d6',dim:'rgba(214,168,140,.85)',pip:'square',gn:12,grot:0,name:'DOMINION FIRE CONTROL'},
  ostrova:{shape:'rib',m0:'#2c2248',m1:'#0a0714',bg:'rgba(9,6,20,.97)',ink:'#efe6ff',dim:'rgba(178,160,216,.85)',pip:'diamond',gn:4,grot:0,name:'ARCHIVE LENSWORK'},
  freehold:{shape:'slab',m0:'#42464e',m1:'#111317',bg:'rgba(8,10,13,.97)',ink:'#ece4cf',dim:'rgba(160,166,180,.88)',pip:'square',gn:4,grot:Math.PI/4,name:'FREEHOLD LINE'},
  pirate:{shape:'scrap',m0:'#3b3527',m1:'#0e0c08',bg:'rgba(9,9,6,.97)',ink:'#efe8c8',dim:'rgba(176,168,128,.88)',pip:'round',gn:9,grot:.3,name:'NO WARRANTY'}};
CK_CLS.wraith=CK_CLS.interceptor;
CK_CLS.corvette={w:1.5,top:.17,brow:'bridge',inner:1,mull:0,dash:1.2,panels:['cvmods']};
const CK={M:40,st:null,dy:null,key:'',dyT:-1,L:null,D:null,rows:[],low:null,on:false,topPx:0};
const CKM='500 10.5px "JetBrains Mono",monospace',CKMB='700 11px "JetBrains Mono",monospace',CKH='700 10px "Saira Semi Condensed",sans-serif',CKS='500 10.5px "Saira Semi Condensed",sans-serif',CKN='700 14px "Big Shoulders Display",sans-serif';
const CK_BOX=['drill','cargo','manifest','build','intel','barrage','shell','rail','cvmods'];
function ckLine(P){return S.unb||P.faction==='pirate'?'pirate':CKF[P.faction]?P.faction:'halcyon'}
function ckCol(P){const F=FAC(S.unb?'pirate':P.faction)||FACTIONS.halcyon;return F.col||'#4fd8d0'}
// in the cockpit at all (the frame is drawn), and with the full dashboard (the flight HUD's panels step aside)
function ckOn(){return cam.mode==='cockpit'&&!!W&&!!W.player&&!S.player.docked&&!W.dead&&!W.bridge&&!W.gunseat&&!W.cvBr&&!W.cvSeat}
function ckDashOn(){return ckOn()&&VW>=900&&VH>=520&&!touchUI()}
function ckCss(s,def){if(!s)return def;const m=/var\(--([a-z-]+)\)/.exec(s);if(m)return{ivory:'#ece4cf',dim:'#8c91a5',faint:'#5a647c',amber:'#f0b24a',danger:'#ff5d4f',ok:'#7ad9a7'}[m[1]]||def;return s==='inherit'?def:s}
function ckKind(e){const l=e.classList;return l.contains('bad')?'#ff5d4f':l.contains('warn')?'#f0b24a':l.contains('good')?'#7ad9a7':null}
function ckRR(c,x,y,w,h,r){if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function ckFit(c,s,w){if(c.measureText(s).width<=w)return s;let n=s.length;while(n>1&&c.measureText(s.slice(0,n)+'…').width>w)n--;return s.slice(0,n)+'…'}
function ckWrap(c,s,w,max){const out=[];let line='';const ws=String(s).split(' ');for(let i=0;i<ws.length;i++){const t=line?line+' '+ws[i]:ws[i];if(c.measureText(t).width<=w)line=t;
    else{if(line)out.push(line);line=ws[i];if(out.length>=max){out[max-1]=ckFit(c,out[max-1]+' …',w);return out}}}
  if(line){if(out.length<max)out.push(ckFit(c,line,w));else out[max-1]=ckFit(c,out[max-1]+' …',w)}return out}

// ---- layout, in design units (the screen divided by L.s, so the dash keeps its proportions on any screen)
function ckLay(){const P=S.player,line=ckLine(P),fc=ckCol(P),full=ckDashOn(),key=[VW,VH,DPR,P.cls,line,fc,full].join('|');if(CK.L&&CK.L.key===key)return CK.L;
  const K=CK_CLS[P.cls]||CK_CLS.striker,F=CKF[line],s=full?clamp(Math.min(VH/720,VW/1280),.72,1.8):1,U=VW/s,H=VH/s,dh=full?clamp(H*.31,216,264):Math.min(108,H*.12)*K.dash,top=H-dh,
    A=Math.min(U-150,1520),x0=(U-A)/2,gap=10,un=(A-4*gap)/5.6,py=top+42,ph=dh-42-15,rot=line==='pirate'?[-.012,.01,-.005,.013,-.01]:[0,0,0,0,0];
  const pn=[],ws=[1.08,.92,1.6,1,1];let x=x0;for(let i=0;i<5;i++){pn.push({x,y:py,w:un*ws[i],h:ph,r:rot[i]});x+=un*ws[i]+gap}
  const box=(K.panels||[]).filter(k=>CK_BOX.includes(k)).slice(0,2);
  return CK.L={key,P,K,F,line,fc,full,s,U,H,dh,top,A,x0,xs:x0-30,pn,box,m:CK.M/s,w:Math.max(12,U*.013)*K.w}}
// the top edge of the dash from sill to sill (the canopy opening is everything above it)
function ckProf(c,L){const{U,top,xs}=L,sh=L.F.shape,m=U/2;
  if(!L.full){c.lineTo(U-xs,top);return}
  if(sh==='curve')c.quadraticCurveTo(m,top-26,U-xs,top);
  else if(sh==='angle'){c.lineTo(m-204,top);c.lineTo(m-180,top-13);c.lineTo(m+180,top-13);c.lineTo(m+204,top);c.lineTo(U-xs,top)}
  else if(sh==='rib'){c.quadraticCurveTo(m-150,top+3,m,top-21);c.quadraticCurveTo(m+150,top+3,U-xs,top)}
  else if(sh==='slab'){c.lineTo(m-214,top);c.lineTo(m-214,top-11);c.lineTo(m+214,top-11);c.lineTo(m+214,top);c.lineTo(U-xs,top)}
  else{for(const[a,d]of[[.2,0],[.2,-7],[.34,-7],[.34,-2],[.41,-2],[.41,-14],[.6,-14],[.6,-5],[.71,-5],[.71,-10],[.83,-10],[.83,0]])c.lineTo(U*a,top+d);c.lineTo(U-xs,top)}}
function ckSil(c,L,above){const{U,H,top,xs,m}=L,sy=L.full?top-128:top-40;c.beginPath();
  if(above){c.moveTo(-m,-m);c.lineTo(-m,sy)}else c.moveTo(-m,sy);c.lineTo(xs,top);ckProf(c,L);c.lineTo(U+m,sy);
  if(above)c.lineTo(U+m,-m);else{c.lineTo(U+m,H+m);c.lineTo(-m,H+m)}c.closePath()}
// the game's sight, brackets, markers and threat ring are drawn through the canopy only
function ckClip(c){const L=CK.L;if(!L||!ckOn())return false;const p=W.player;c.save();c.translate(-(p.wy||0)*16,(p.wx||0)*13);c.scale(L.s,L.s);ckSil(c,L,true);c.restore();c.save();c.clip();return true}
function ckBoxPath(c,F,x,y,w,h){c.beginPath();const sh=F.shape;
  if(sh==='angle'){const k=8;c.moveTo(x+k,y);c.lineTo(x+w-k,y);c.lineTo(x+w,y+k);c.lineTo(x+w,y+h-k);c.lineTo(x+w-k,y+h);c.lineTo(x+k,y+h);c.lineTo(x,y+h-k);c.lineTo(x,y+k);c.closePath()}
  else if(sh==='rib'){c.moveTo(x,y+h);c.lineTo(x,y+9);c.quadraticCurveTo(x+w/2,y-9,x+w,y+9);c.lineTo(x+w,y+h);c.closePath()}
  else if(sh==='curve')ckRR(c,x,y,w,h,10);else c.rect(x,y,w,h)}
function ckXf(c,q){if(!q.r)return;c.translate(q.x+q.w/2,q.y+q.h/2);c.rotate(q.r);c.translate(-q.x-q.w/2,-q.y-q.h/2)}

// ---- the painted cockpit: canopy frame, sills, dash, bezels and the head-up glass (painted once per layout)
function ckPaintStatic(L){const M=CK.M,cv=CK.st||(CK.st=document.createElement('canvas')),w=Math.ceil((VW+2*M)*DPR),h=Math.ceil((VH+2*M)*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d'),{U,H,top,F,K,fc,m,xs}=L,shp=F.shape,ww=L.w,mid=U/2;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(DPR*L.s,0,0,DPR*L.s,M*DPR,M*DPR);
  {const g=c.createRadialGradient(mid,H*.42,Math.min(U,H)*.3,mid,H*.42,Math.max(U,H)*.75);g.addColorStop(0,hexA(fc,0));g.addColorStop(1,hexA(fc,.07));c.fillStyle=g;c.fillRect(-m,-m,U+2*m,H+2*m)}
  const metal=c.createLinearGradient(0,0,0,H);metal.addColorStop(0,F.m0);metal.addColorStop(1,F.m1);
  const rivets=pts=>{for(const[x,y]of pts){c.fillStyle='rgba(8,6,5,.9)';c.beginPath();c.arc(x,y,2.4,0,TAU);c.fill();c.fillStyle='rgba(215,190,165,.35)';c.beginPath();c.arc(x-.6,y-.6,1.1,0,TAU);c.fill()}};
  // side struts: an outer pair, then the heavier hulls' inner pairs
  const strut=(sd,tp,bx,sw,a)=>{const X=x=>sd<0?x:U-x,tx=U*tp,mx=bx+(tx-bx)*.23;c.globalAlpha=a;
    if(shp==='angle'||shp==='slab'||shp==='scrap'){const k1=shp==='angle'?[bx+(mx-bx)*.55,H*.74]:[bx+(tx-bx)*.2,H*.72],k2=shp==='angle'?[mx+(tx-mx)*.32,H*.3]:shp==='slab'?[bx+(tx-bx)*.62,H*.28]:[bx+(tx-bx)*.5,H*.36],f=shp==='slab'?1.5:1.25;
      c.beginPath();c.moveTo(X(bx),H+m);c.lineTo(X(k1[0]),k1[1]);c.lineTo(X(k2[0]),k2[1]);c.lineTo(X(tx),-m);c.lineTo(X(tx+sw*f),-m);c.lineTo(X(k2[0]+sw*(f+.05)),k2[1]);c.lineTo(X(k1[0]+sw*f),k1[1]);c.lineTo(X(bx+sw*2.2),H+m);c.closePath();c.fillStyle=metal;c.fill();
      c.beginPath();c.moveTo(X(bx+sw*2.2),H+m);c.lineTo(X(k1[0]+sw*f),k1[1]);c.lineTo(X(k2[0]+sw*(f+.05)),k2[1]);c.lineTo(X(tx+sw*f),-m);c.strokeStyle=hexA(fc,.42);c.lineWidth=1.6;c.stroke();c.globalAlpha=1;
      if(shp==='angle')rivets([[X(k1[0]+sw*.6),k1[1]],[X(k2[0]+sw*.65),k2[1]],[X((k1[0]+k2[0])/2+sw*.62),(k1[1]+k2[1])/2]]);
      else if(shp==='slab'){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.beginPath();c.moveTo(X(k1[0]+sw*.75),k1[1]);c.lineTo(X(k2[0]+sw*.78),k2[1]);c.lineTo(X(tx+sw*.75),-m);c.stroke();
        for(let i=0;i<5;i++){const u=i/4,x=k1[0]+(k2[0]-k1[0])*u+sw*.35,y=k1[1]+(k2[1]-k1[1])*u;rivets([[X(x),y]])}}
      else{c.fillStyle='rgba(122,74,42,.5)';c.beginPath();c.moveTo(X(k2[0]-2),k2[1]-26);c.lineTo(X(k2[0]+sw*1.6),k2[1]-20);c.lineTo(X(k2[0]+sw*1.7),k2[1]+24);c.lineTo(X(k2[0]-3),k2[1]+30);c.closePath();c.fill();rivets([[X(k2[0]+3),k2[1]-20],[X(k2[0]+sw*1.3),k2[1]-15],[X(k2[0]+sw*1.35),k2[1]+19],[X(k2[0]+2),k2[1]+24]]);
        c.strokeStyle='rgba(20,16,10,.9)';c.lineWidth=2;c.beginPath();c.moveTo(X(k1[0]+sw*.4),k1[1]);c.bezierCurveTo(X(k1[0]+sw*2.2),k1[1]-60,X(k2[0]-sw),k2[1]+90,X(k2[0]+sw*.5),k2[1]+30);c.stroke()}
      return}
    const o2=sw*1.3,m2=sw*1.7,b2=sw*2.4;
    if(shp==='rib'){for(let i=0;i<3;i++){const o=i/3;c.beginPath();c.moveTo(X(bx+b2*o),H+m);c.quadraticCurveTo(X(mx+m2*o),H*.46,X(tx+o2*o),-m);c.strokeStyle=metal;c.lineWidth=sw*.85;c.stroke()}
      for(let i=0;i<2;i++){const o=(i+.5)/3;c.beginPath();c.moveTo(X(bx+b2*o),H+m);c.quadraticCurveTo(X(mx+m2*o),H*.46,X(tx+o2*o),-m);c.strokeStyle=hexA(fc,.36);c.lineWidth=1.3;c.stroke()}c.globalAlpha=1;return}
    c.beginPath();c.moveTo(X(bx),H+m);c.quadraticCurveTo(X(mx),H*.46,X(tx),-m);c.lineTo(X(tx+o2),-m);c.quadraticCurveTo(X(mx+m2),H*.46,X(bx+b2),H+m);c.closePath();c.fillStyle=metal;c.fill();
    c.beginPath();c.moveTo(X(bx+b2),H+m);c.quadraticCurveTo(X(mx+m2),H*.46,X(tx+o2),-m);c.strokeStyle=hexA(fc,.38);c.lineWidth=1.5;c.stroke();
    c.beginPath();c.moveTo(X(bx+b2*.5),H+m);c.quadraticCurveTo(X(mx+m2*.5),H*.46,X(tx+o2*.5),-m);c.strokeStyle='rgba(255,255,255,.06)';c.lineWidth=1;c.stroke();c.globalAlpha=1};
  if(K.bubble){const cyB=H*.62,rx=U*.66,ry=H*.78;c.strokeStyle=hexA(fc,.22);c.lineWidth=2.2;c.beginPath();c.ellipse(mid,cyB,rx,ry,0,Math.PI*1.04,Math.PI*1.96);c.stroke();
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=7;c.beginPath();c.ellipse(mid,cyB,rx*.97,ry*.97,0,Math.PI*1.12,Math.PI*1.3);c.stroke();
    for(const sd of[-1,1]){c.strokeStyle=hexA(fc,.14);c.lineWidth=1.4;c.beginPath();c.moveTo(mid+sd*U*.47,H+20);c.quadraticCurveTo(mid+sd*U*.43,H*.35,mid+sd*U*.2,-10);c.stroke()}}
  for(const sd of[-1,1]){strut(sd,K.top,-30,ww,1);for(let i=1;i<=K.inner;i++)strut(sd,K.top+.07*i,U*.05*i,ww*.55,.94)}
  // a soft streak of light across the glass
  {const g=c.createLinearGradient(U*.62,0,U*.8,H*.3);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.03)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(U*.64,0);c.lineTo(U*.72,0);c.lineTo(U*.84,H*.4);c.lineTo(U*.78,H*.4);c.closePath();c.fill()}
  // canopy bow
  const xa=U*(K.top-.01),xb=U*(1-K.top+.01),bt=K.brow==='bubble'?0:K.brow==='thin'?ww:K.brow==='visor'?ww*1.8:K.brow==='console'?ww*2.5:K.brow==='bridge'?ww*2.2:ww*2.9,flat=shp==='angle'||shp==='slab'||shp==='scrap'||K.brow==='armored'||K.brow==='bridge';
  if(K.brow==='visor'||K.brow==='bridge'){const g=c.createLinearGradient(0,0,0,H*.16);g.addColorStop(0,'rgba(10,14,22,.42)');g.addColorStop(1,'rgba(10,14,22,0)');c.fillStyle=g;c.fillRect(xa,0,xb-xa,H*.16)}
  if(bt>0){const by=flat?bt+H*.02:H*.045/2+bt*.55;c.beginPath();
    if(shp==='angle'||shp==='slab'||shp==='scrap'){const k=shp==='slab'?U*.02:U*.06;c.moveTo(xa,-m);c.lineTo(xa+k,by);c.lineTo(xb-k,by);c.lineTo(xb,-m);c.closePath()}
    else if(flat){c.moveTo(xa,-m);c.quadraticCurveTo(xa+U*.03,by,xa+U*.09,by);c.lineTo(xb-U*.09,by);c.quadraticCurveTo(xb-U*.03,by,xb,-m);c.closePath()}
    else{c.moveTo(xa,-m);c.quadraticCurveTo(mid,H*.045+bt,xb,-m);c.closePath()}
    c.fillStyle=metal;c.fill();c.strokeStyle=hexA(fc,.34);c.lineWidth=1.3;c.stroke();
    if(K.brow==='armored'||K.brow==='bridge'){c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=2;c.beginPath();c.moveTo(U*.42,by-bt*.45);c.lineTo(U*.58,by-bt*.45);c.stroke();c.strokeStyle=hexA(fc,.25);c.lineWidth=1;c.beginPath();c.moveTo(U*.42,by-bt*.45+2);c.lineTo(U*.58,by-bt*.45+2);c.stroke()}
    if(K.brow==='bridge')for(let i=0;i<14;i++){c.fillStyle=hexA(fc,i%5===0?.6:.2);c.fillRect(U*.3+i*U*.03,by-bt*.3,U*.012,2.5)}
    if(K.brow==='console'){c.font='600 9px "JetBrains Mono",monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=hexA(fc,.75);c.fillText(K.ops||'',mid,by-bt*.5);
      if(K.lamps)for(const lx of[xa+U*.07,xb-U*.07]){const g=c.createRadialGradient(lx,by,0,lx,by,U*.06);g.addColorStop(0,'rgba(255,240,210,.14)');g.addColorStop(1,'rgba(255,240,210,0)');c.fillStyle=g;c.fillRect(lx-U*.06,by-U*.06,U*.12,U*.12);c.fillStyle='rgba(255,236,200,.8)';c.beginPath();c.arc(lx,by-2,2.6,0,TAU);c.fill()}}
    if(shp==='angle'||shp==='slab')rivets([[xa+U*.08,by-4],[xb-U*.08,by-4],[U*.35,by-4],[U*.65,by-4]]);
    if(shp==='rib')for(let i=0;i<9;i++){c.fillStyle=hexA(fc,i%3===0?.5:.16);c.fillRect(U*.36+i*U*.035,by-bt*.35,2,4)}
    if(shp==='scrap'){c.fillStyle='rgba(122,74,42,.45)';c.fillRect(U*.52,by-bt*.8,U*.07,bt*.55);rivets([[U*.525,by-bt*.7],[U*.585,by-bt*.7],[U*.4,by-5],[U*.66,by-5]])}}
  else{c.beginPath();c.moveTo(xa,-6);c.quadraticCurveTo(mid,H*.03,xb,-6);c.strokeStyle=hexA(fc,.3);c.lineWidth=1;c.stroke()}
  // the head-up glass and its posts (the full cockpit only)
  if(L.full){const cy=H/2,gw=250,y0=cy-142,y1=cy+102;c.save();
    c.strokeStyle='rgba(6,8,10,.92)';c.lineWidth=shp==='angle'?5:3.5;for(const sd of[-1,1]){c.beginPath();c.moveTo(mid+sd*gw*.82,y1);c.lineTo(mid+sd*gw*.9,top+6);c.stroke()}
    c.strokeStyle=hexA(fc,.2);c.lineWidth=1;for(const sd of[-1,1]){c.beginPath();c.moveTo(mid+sd*gw*.82+1.5,y1);c.lineTo(mid+sd*gw*.9+1.5,top+6);c.stroke()}
    if(shp==='scrap'){c.translate(mid,cy);c.rotate(-.018);c.translate(-mid,-cy)}
    c.beginPath();
    if(shp==='curve')ckRR(c,mid-gw,y0,gw*2,y1-y0,46);
    else if(shp==='angle'){const k=30;c.moveTo(mid-gw+k,y0);c.lineTo(mid+gw-k,y0);c.lineTo(mid+gw,y0+k);c.lineTo(mid+gw-14,y1);c.lineTo(mid-gw+14,y1);c.lineTo(mid-gw,y0+k);c.closePath()}
    else if(shp==='rib'){c.moveTo(mid-gw,y1);c.lineTo(mid-gw,y0+34);c.quadraticCurveTo(mid-gw*.5,y0-4,mid,y0-22);c.quadraticCurveTo(mid+gw*.5,y0-4,mid+gw,y0+34);c.lineTo(mid+gw,y1);c.closePath()}
    else c.rect(mid-gw,y0,gw*2,y1-y0);
    {const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,hexA(fc,.05));g.addColorStop(.5,hexA(fc,.012));g.addColorStop(1,hexA(fc,.04));c.fillStyle=g;c.fill()}
    c.strokeStyle=hexA(fc,.3);c.lineWidth=1.2;c.stroke();
    if(shp==='slab'||shp==='angle'){c.strokeStyle=hexA(fc,.6);c.lineWidth=2.5;for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const px=mid+sx*gw,pyy=sy<0?y0:y1;if(shp==='angle')continue;c.beginPath();c.moveTo(px,pyy-sy*18);c.lineTo(px,pyy);c.lineTo(px-sx*18,pyy);c.stroke()}}
    if(shp==='angle'){c.fillStyle='rgba(8,6,5,.95)';for(const sd of[-1,1]){c.fillRect(mid+sd*gw*.82-9,y1-5,18,10)}rivets([[mid-gw*.82,y1],[mid+gw*.82,y1]])}
    if(shp==='rib'){c.fillStyle=hexA(fc,.7);c.beginPath();c.moveTo(mid,y0-30);c.lineTo(mid+5,y0-22);c.lineTo(mid,y0-14);c.lineTo(mid-5,y0-22);c.closePath();c.fill()}
    if(shp==='scrap'){c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;c.beginPath();c.moveTo(mid+gw-70,y0);c.lineTo(mid+gw-52,y0+26);c.lineTo(mid+gw-66,y0+40);c.lineTo(mid+gw-40,y0+72);c.stroke();c.fillStyle='rgba(190,180,150,.4)';c.save();c.translate(mid-gw+8,y1-14);c.rotate(-.5);c.fillRect(-16,-6,34,12);c.restore()}
    c.restore()}
  // sills and the dash
  ckSil(c,L,false);{const g=c.createLinearGradient(0,top-128,0,H);g.addColorStop(0,F.m0);g.addColorStop(.3,F.m0);g.addColorStop(1,F.m1);c.fillStyle=g;c.fill()}
  c.save();ckSil(c,L,false);c.clip();
  {const g=c.createLinearGradient(0,top-30,0,top+46);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(-m,top-30,U+2*m,76);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(-m,top+46,U+2*m,H);}
  if(L.full){
    if(shp==='angle'){for(let x=xs;x<U-xs;x+=14){c.fillStyle='rgba(240,178,74,.5)';c.beginPath();c.moveTo(x,top+6);c.lineTo(x+7,top+1);c.lineTo(x+12,top+1);c.lineTo(x+5,top+6);c.fill()}rivets([[L.x0-14,top+22],[U-L.x0+14,top+22],[L.x0-14,H-12],[U-L.x0+14,H-12]])}
    if(shp==='rib')for(let i=0;i<40;i++){const u=i/39,x=L.x0+L.A*u;c.fillStyle=hexA(fc,.1+.22*((Math.sin(i*1.7)+1)/2));c.fillRect(x,H-6,1.5,3+((i*7)%4))}
    if(shp==='slab'){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-m,top+34,U+2*m,2);c.fillStyle='rgba(255,255,255,.05)';c.fillRect(-m,top+36,U+2*m,1);for(let x=L.x0;x<=U-L.x0;x+=L.A/16)rivets([[x,top+35]])}
    if(shp==='scrap'){const tint=['rgba(79,216,208,.07)','rgba(255,122,61,.08)','rgba(184,147,255,.07)','rgba(122,74,42,.2)','rgba(255,255,255,.04)'];for(let i=0;i<5;i++){const q=L.pn[i];c.fillStyle=tint[(i*3)%5];c.fillRect(q.x-7,top-16,q.w+12,H);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1.5;c.strokeRect(q.x-7,top-16,q.w+12,H)}
      c.strokeStyle='rgba(20,16,10,.95)';c.lineWidth=2.4;c.beginPath();c.moveTo(L.pn[1].x+30,H+4);c.bezierCurveTo(L.pn[1].x+90,H-34,L.pn[2].x-30,H-2,L.pn[2].x+40,H-16);c.stroke()}
    // switch rows on the sills
    for(const sd of[-1,1])for(let i=0;i<6;i++){const u=(i+1)/8,x=sd<0?xs*(1-u)-m*u*.2:U-xs*(1-u)+m*u*.2,y=top-128*u+26+i*5;c.fillStyle=i%3===0?hexA(fc,.75):'rgba(255,255,255,.12)';c.fillRect(x-2.5,y,5,2.5);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x-3.5,y+5,7,6)}}
  c.restore();
  // the lit edge of the coaming
  c.beginPath();c.moveTo(-m,L.full?top-128:top-40);c.lineTo(xs,top);ckProf(c,L);c.lineTo(U+m,L.full?top-128:top-40);c.strokeStyle=hexA(fc,.55);c.lineWidth=1.5;c.stroke();
  if(!L.full)return;
  // projector housing, emblem, maker's plate
  {const ey=top-(shp==='curve'?4:shp==='rib'?9:shp==='scrap'?6:5);c.fillStyle='rgba(6,8,10,.95)';c.beginPath();c.moveTo(mid-34,ey+12);c.lineTo(mid-24,ey-7);c.lineTo(mid+24,ey-7);c.lineTo(mid+34,ey+12);c.closePath();c.fill();c.strokeStyle=hexA(fc,.4);c.lineWidth=1;c.stroke();
    const g=c.createRadialGradient(mid,ey-6,0,mid,ey-6,26);g.addColorStop(0,hexA(fc,.45));g.addColorStop(1,hexA(fc,0));c.fillStyle=g;c.fillRect(mid-26,ey-32,52,36);
    c.strokeStyle=fc;c.fillStyle=fc;c.lineWidth=1.4;c.globalAlpha=.85;const ex=mid,eyy=ey+3;
    if(L.line==='halcyon'){c.beginPath();c.arc(ex,eyy,5,0,TAU);c.stroke();c.beginPath();c.arc(ex,eyy,1.6,0,TAU);c.fill()}
    else if(L.line==='varkesh'){c.beginPath();c.moveTo(ex-7,eyy-4);c.lineTo(ex,eyy+5);c.lineTo(ex+7,eyy-4);c.lineTo(ex,eyy);c.closePath();c.fill()}
    else if(L.line==='ostrova'){c.beginPath();c.moveTo(ex,eyy-6);c.lineTo(ex+8,eyy);c.lineTo(ex,eyy+6);c.lineTo(ex-8,eyy);c.closePath();c.stroke();c.beginPath();c.arc(ex,eyy,2,0,TAU);c.fill()}
    else if(L.line==='freehold'){c.fillRect(ex-8,eyy-4,16,2.5);c.fillRect(ex-8,eyy+1.5,16,2.5)}
    else{c.beginPath();c.moveTo(ex-7,eyy-5);c.lineTo(ex+7,eyy+5);c.moveTo(ex+7,eyy-5);c.lineTo(ex-7,eyy+5);c.stroke()}
    c.globalAlpha=1}
  // bezels, with the screens' glow on the dash around them
  for(let i=0;i<5;i++){const q=L.pn[i];c.save();ckXf(c,q);
    const g=c.createRadialGradient(q.x+q.w/2,q.y+q.h/2,q.h*.3,q.x+q.w/2,q.y+q.h/2,q.w*.75);g.addColorStop(0,hexA(fc,.13));g.addColorStop(1,hexA(fc,0));c.fillStyle=g;c.fillRect(q.x-30,q.y-30,q.w+60,q.h+60);
    ckBoxPath(c,F,q.x-4,q.y-4,q.w+8,q.h+8);c.fillStyle='rgba(4,5,7,.96)';c.fill();c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;c.stroke();
    ckBoxPath(c,F,q.x,q.y,q.w,q.h);c.fillStyle=F.bg;c.fill();c.strokeStyle=hexA(fc,.5);c.lineWidth=1.2;c.stroke();
    if(shp==='slab'){c.strokeStyle=hexA(fc,.85);c.lineWidth=2.4;for(const[sx,sy]of[[0,0],[1,0],[1,1],[0,1]]){const px=q.x+sx*q.w,pyy=q.y+sy*q.h,dx=sx?-1:1,dy=sy?-1:1;c.beginPath();c.moveTo(px,pyy+dy*12);c.lineTo(px,pyy);c.lineTo(px+dx*12,pyy);c.stroke()}}
    if(shp==='angle')rivets([[q.x-1,q.y+q.h/2],[q.x+q.w+1,q.y+q.h/2]]);
    if(shp==='scrap')rivets([[q.x-1,q.y-1],[q.x+q.w+1,q.y+1],[q.x+q.w,q.y+q.h+1],[q.x+1,q.y+q.h]]);
    c.restore()}
  c.font='500 8.5px "JetBrains Mono",monospace';c.textAlign='right';c.textBaseline='middle';c.fillStyle='rgba(150,155,170,.5)';
  c.fillText(F.name+' · '+String((FAC(S.unb?'pirate':L.P.faction)||FACTIONS.halcyon).hulls[L.P.cls]||CLASSES[L.P.cls].name).toUpperCase()+' · '+CLASSES[L.P.cls].name.toUpperCase(),L.x0+L.A,H-6)}

// ---- what the displays show: the flight HUD's own elements, read as they stand
function ckScrape(){const D={},tx=e=>e?e.textContent.replace(/\s+/g,' ').trim():'',vis=e=>e&&!e.hidden?tx(e):'';
  D.sec=tx($('hSec'));D.sub=tx($('hSub'));D.clock=vis($('hClock'));D.bcn=vis($('hBcn'));D.news=vis($('hNews'));
  D.chips=[...$('hChips').children].map(e=>[tx(e),ckKind(e)]);D.ship=[...$('hML').children].map(e=>[tx(e),ckKind(e)]);
  D.name=tx($('hShip'));{const x=$('hPx'),l=x&&x.querySelector('.pxl');D.px=l?tx(l):''}
  D.fa=tx($('hFA'));D.mslL=tx($('hMslL'));D.msl=tx($('hMsl')).split(' · ');{const w=$('hWpn');D.wpn=tx(w);D.wpnC=ckCss(w.style.color,'#f0b24a')}
  D.cds=[...$('hCds').children].map(e=>{const u=e.querySelectorAll('u'),b=e.querySelector('i b');return{l:(e.firstChild&&e.firstChild.nodeType===3?e.firstChild.textContent:'').trim(),v:u.length>1?tx(u[0]):'',s:u.length?tx(u[u.length-1]):'',f:b?parseFloat(b.style.width)/100||0:1,r:e.classList.contains('rdy')}});
  {const C=$('contacts'),h=C.querySelector('.ctt'),k=C.querySelector('.ctk');D.cth=h&&h.querySelector('b')?tx(h.querySelector('b')):'';D.ctk=k?tx(k).split(' · ')[0]:'';
    D.ct=[...C.querySelectorAll('.ct')].map(b=>{const i=b.querySelector('i'),sp=b.querySelector('span'),em=b.querySelector('em'),u=em&&em.querySelector('u');
      return{id:b.dataset.cid,op:b.dataset.op,col:i&&i.style.background||'#888',n:tx(sp),tag:u?tx(u):'',tc:u?(u.classList.contains('b')?'#ff5d4f':u.classList.contains('t')?'#ff3df0':u.classList.contains('g')?'#7ad9a7':'#f0b24a'):'',d:em&&em.lastChild&&em.lastChild.nodeType===3?em.lastChild.textContent.trim():u?'':tx(em),h:b.classList.contains('h'),sel:b.classList.contains('sel')}})}
  {const tp=$('hTgt').querySelector('.tp');D.tgt=[];if(tp)for(const el of tp.children){const cl=el.classList;
      if(cl.contains('tn'))D.tgt.push({k:'tn',t:tx(el),col:ckCss(el.style.color,'#ece4cf')});
      else if(cl.contains('row')){const b=el.querySelector('b');D.tgt.push({k:'row',l:el.firstChild?el.firstChild.textContent.trim():'',v:tx(b),col:ckCss(b&&b.style.color,'#ece4cf')})}
      else if(cl.contains('mini')){const i=el.querySelector('i');D.tgt.push({k:'bar',f:i?clamp(parseFloat(i.style.width)/100||0,0,1):0,col:ckCss(i&&i.style.background,'#ece4cf')})}
      else{let cur='',col=ckCss(el.style.color,null);const fl=()=>{const t=cur.replace(/\s+/g,' ').trim();if(t)D.tgt.push({k:'ts',t,col});cur=''};
        for(const n of el.childNodes){if(n.nodeName==='BR'){fl();continue}if(!col&&n.style&&n.style.color)col=ckCss(n.style.color,null);cur+=n.textContent}fl()}}}
  D.feed=[...$('cEv').children].map(e=>({t:tx(e.querySelector('span')),a:tx(e.querySelector('em')),col:ckKind(e),news:e.classList.contains('news')}));
  {const o=$('hOrd');D.ops=[];if(o&&!o.hidden&&tx(o))D.ops.push(tx(o));for(const b of $('cOps').children){const o=[],w=document.createTreeWalker(b,4);while(w.nextNode()){const v=w.currentNode.nodeValue.trim();if(v)o.push(v)}if(o.length)D.ops.push(o.join(' · '))}}
  {const st=$('hStory');D.story='';if(st&&!st.hidden){const n=st.querySelector('.stt-n'),s2=st.querySelector('.stt-s:not(.ok)');D.story=(n?tx(n):'')+(s2?' · '+tx(s2):'')}}
  return D}

// ---- the displays (about six times a second)
function ckPaintDyn(L,p,t){const cv=CK.dy||(CK.dy=document.createElement('canvas')),w=Math.ceil(VW*DPR),h=Math.ceil(L.dh*L.s*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d'),{F,fc,top,P,U}=L,D=CK.D=ckScrape(),st=p.st,blink=Math.floor(t*3)%2===0;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(DPR*L.s,0,0,DPR*L.s,0,-top*L.s*DPR);c.textBaseline='middle';
  const T=(s,x,y,col,al,font)=>{if(font)c.font=font;c.textAlign=al||'left';c.fillStyle=col||F.ink;c.fillText(s,x,y)};
  const bar=(x,y,ww,f,col,hh)=>{hh=hh||4;c.fillStyle='rgba(255,255,255,.09)';c.fillRect(x,y,ww,hh);c.fillStyle=col;
    if(F.shape==='angle'){const n=Math.max(4,Math.round(ww/7)),on=Math.round(clamp(f,0,1)*n);for(let i=0;i<on;i++)c.fillRect(x+i*ww/n,y,ww/n-1.5,hh)}else c.fillRect(x,y,ww*clamp(f,0,1),hh);
    if(F.shape==='slab'){c.fillStyle='rgba(0,0,0,.6)';for(let i=1;i<4;i++)c.fillRect(x+ww*i/4,y,1,hh)}};
  const pip=(x,y,on,col,r)=>{r=r||3.2;c.fillStyle=on?col:'rgba(255,255,255,.1)';c.beginPath();if(F.pip==='square')c.rect(x-r,y-r,r*2,r*2);else if(F.pip==='diamond'){c.moveTo(x,y-r*1.2);c.lineTo(x+r,y);c.lineTo(x,y+r*1.2);c.lineTo(x-r,y)}else c.arc(x,y,r,0,TAU);c.fill()};
  const head=(q,s,r,rc)=>{const y=q.y+(F.shape==='rib'?15:11);c.font=CKH;T(s,q.x+10,y,hexA(fc,.95));if(r){c.font=CKH;T(ckFit(c,r,q.w-30-c.measureText(s).width),q.x+q.w-10,y,rc||F.dim,'right')}
    c.fillStyle=hexA(fc,.28);c.fillRect(q.x+8,y+8,q.w-16,1);return y+18};
  const open=q=>{c.save();ckXf(c,q);ckBoxPath(c,F,q.x,q.y,q.w,q.h);c.clip()};
  const shut=q=>{const g=c.createLinearGradient(q.x,q.y,q.x+q.w*.6,q.y+q.h);g.addColorStop(0,'rgba(255,255,255,.05)');g.addColorStop(.35,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(q.x,q.y,q.w,q.h);
    if(F.shape==='scrap'){c.fillStyle='rgba(0,0,0,.16)';for(let y=q.y;y<q.y+q.h;y+=3)c.fillRect(q.x,y,q.w,1)}c.restore()};
  // -- warning lamps, master caution, comms ticker (the coaming)
  {const ly=top+11,lh=19,inc=W.missiles.some(m=>m.tgt===p),hold=invMass(P.cargo)/(st.cargo||1);let lw=0;for(const e of W.ents)if(e.npc&&e.alive&&e.ai.tgt===p&&(e.ai.lock||0)>lw)lw=e.ai.lock;
    const storm=S.sectors[W.sid].storm>S.T,jam=gateLocked(p),agl=typeof pfIn==='function'&&PLANETS[W.sid]&&pfIn(p)?pfAgl(p):null,heat=S.unb?Math.max(...FAC_IDS.map(f=>(P.heat||{})[f]||0)):0;
    const R='#ff5d4f',A='#f0b24a',lamps=[['MISSILE',inc,R,1],['LOCK',!inc&&lw>.3,A,1],['SHIELD',p.shield<=.5&&!(p.stealth&&p.cls!=='wraith')?1:p.shield<st.sCap*.3&&!(p.stealth&&p.cls!=='wraith'),p.shield<=.5?R:A,p.shield<=.5],['HULL',p.hull<st.hull*.6,p.hull<st.hull*.35?R:A,p.hull<st.hull*.35],
      ['REACTOR',p.energy<st.eCap*.2,A,0],['JAM',jam,'#b7c6ff',jamDark(p)],['STORM',storm,A,0],['HOLD',hold>=.98,A,0],['TERRAIN',agl!=null&&pfSurf(W.sid)&&!pfGas(W.sid)&&agl<150&&!p.landed,R,agl!=null&&agl<60]];
    if(S.unb)lamps.push(['HEAT',heat>=50,heat>=75?R:A,heat>=75]);
    const a=L.pn[0].x,b=L.pn[1].x+L.pn[1].w,n=lamps.length,lwid=(b-a-(n-1)*4)/n;c.font='700 8.5px "Saira Semi Condensed",sans-serif';
    lamps.forEach(([lb,on,col,bl],i)=>{const x=a+i*(lwid+4),lit=!!on&&(!bl||blink);c.beginPath();if(F.shape==='curve')ckRR(c,x,ly,lwid,lh,5);else if(F.shape==='rib'){c.moveTo(x,ly+lh);c.lineTo(x,ly+4);c.quadraticCurveTo(x+lwid/2,ly-3,x+lwid,ly+4);c.lineTo(x+lwid,ly+lh);c.closePath()}else c.rect(x,ly,lwid,lh);
      if(lit){c.shadowColor=col;c.shadowBlur=10;c.fillStyle=col;c.fill();c.shadowBlur=0}else{c.fillStyle='rgba(0,0,0,.6)';c.fill();c.strokeStyle=on?col:'rgba(255,255,255,.1)';c.lineWidth=1;c.stroke()}
      T(lb,x+lwid/2,ly+lh/2+.5,lit?'#120806':on?col:'rgba(255,255,255,.34)','center')});
    // master caution: the centre-screen warnings the chase view writes under the sight; advisory lamps when all is well
    const q=L.pn[2],cw=CK.low;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(q.x,ly-2,q.w,lh+4);c.strokeStyle=hexA(fc,.3);c.lineWidth=1;c.strokeRect(q.x,ly-2,q.w,lh+4);
    if(cw&&cw[0]){c.font='700 11.5px "Saira Semi Condensed",sans-serif';if(!cw[3]||blink)T(ckFit(c,cw[0],q.w-12),q.x+q.w/2,ly+(cw[2]?5:lh/2),cw[1],'center');if(cw[2]){c.font='500 9px "Saira Semi Condensed",sans-serif';T(ckFit(c,cw[2],q.w-12),q.x+q.w/2,ly+16,'rgba(236,228,207,.85)','center')}}
    else{const adv=[['SEEKER LOCK',W.lock.locked,'#7ad9a7'],['BOOST',p.boosting,'#ffd27a'],['AUTOPILOT',apOn,'#7ad9a7'],[p.landed?'LANDED':'STEALTH',!!(p.stealth||p.landed),'#7ad9a7'],['ASSIST',!!P.fa,hexA(fc,1)]],aw=(q.w-8)/adv.length;c.font='700 8.5px "Saira Semi Condensed",sans-serif';
      adv.forEach(([lb,on,col],i)=>{const x=q.x+4+i*aw;if(on){c.fillStyle=hexA(col.startsWith('#')?col:'#7ad9a7',.16);c.fillRect(x+1,ly+1,aw-2,lh-2)}T(lb,x+aw/2,ly+lh/2+.5,on?col:'rgba(255,255,255,.32)','center')})}
    // comms ticker
    const x1=L.pn[3].x,x2=L.pn[4].x+L.pn[4].w;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x1,ly-2,x2-x1,lh+4);c.strokeStyle=hexA(fc,.3);c.strokeRect(x1,ly-2,x2-x1,lh+4);c.font=CKH;T('COMMS',x1+8,ly+lh/2+.5,hexA(fc,.95));
    const f0=D.feed[0],msg=D.ops.length?D.ops[0]:f0?f0.t:'',mc=D.ops.length?'#f0b24a':f0&&f0.col||F.ink;c.font=CKS;if(f0&&!D.ops.length&&f0.a)T(f0.a,x2-8,ly+lh/2+.5,F.dim,'right',CKM);c.font=CKS;T(ckFit(c,msg,x2-x1-58-(f0&&f0.a?30:0)),x1+50,ly+lh/2+.5,mc)}
  // -- scope: the radar picture is drawn live (ckDraw); here its frame and captions
  {const q=L.pn[0];open(q);const y=head(q,CLASSES[P.cls].radar?'LONG-RANGE SCOPE':'SCOPE',(3.6*SPACE).toFixed(1)+' KM');c.font=CKS;
    if(jamDark(p)){T('NO SIGNAL',q.x+q.w/2,q.y+q.h*.5,'#b7c6ff','center',CKN)}
    T(ckFit(c,D.ctk.toUpperCase(),q.w-20),q.x+q.w/2,q.y+q.h-10,F.dim,'center',CKS);shut(q)}
  // -- contacts
  {const q=L.pn[1];open(q);let y=head(q,'CONTACTS',D.cth?D.cth.toUpperCase():'CLEAR',D.cth?'#ff5d4f':'#7ad9a7');CK.rows=[];const rh=15,max=Math.floor((q.y+q.h-6-y+rh/2)/rh);
    if(!D.ct.length)T('NO CONTACTS',q.x+q.w/2,q.y+q.h/2,F.dim,'center',CKS);
    D.ct.slice(0,max).forEach((r,i)=>{const yy=y+i*rh;if(r.sel){c.fillStyle='rgba(255,61,240,.16)';c.fillRect(q.x+3,yy-rh/2,q.w-6,rh)}pip(q.x+12,yy,true,r.col,3);
      c.font=CKM;const rt=r.d,rw=c.measureText(rt).width;T(rt,q.x+q.w-8,yy,F.dim,'right');let tw=0;if(r.tag){c.font='700 8.5px "Saira Semi Condensed",sans-serif';const tg=r.tag.toUpperCase().slice(0,7);tw=c.measureText(tg).width+6;T(tg,q.x+q.w-12-rw,yy,r.tc,'right')}
      c.font=CKS;T(ckFit(c,r.n,q.w-34-rw-tw),q.x+20,yy,r.h?'#ffb3aa':F.ink);if(r.id)CK.rows.push([q.x,yy-rh/2,q.w,rh,r.id])});shut(q)}
  // -- own ship
  {const q=L.pn[2];open(q);const y0=head(q,D.name.toUpperCase(),D.px.toUpperCase()),gx=q.x+44,gy=y0+34,gr=30,sf=clamp(p.shield/(st.sCap||1),0,1),hf=clamp(p.hull/st.hull,0,1),ef=clamp(p.energy/(st.eCap||1),0,1),sp=hyp(p.vx,p.vy,p.vz),capS=st.maxSpd*1.95*(CLASSES[P.cls].boost||1);
    const sC=p.shield<=.5?(blink?'#ff5d4f':'rgba(255,93,79,.4)'):sf<.3?'#f0b24a':'#6fb7ff',hC=hf<.35?(blink?'#ff5d4f':'rgba(255,93,79,.5)'):hf<.6?'#f0b24a':'#ece4cf';
    // the gauge: the shield round the hull, in the line's own shape, with a wedge toward whoever last hit you
    const per=(r,f,col,lw)=>{const n=F.gn,pts=[];for(let i=0;i<=n;i++){const a=-Math.PI/2+F.grot+TAU*i/n,rr=F.shape==='scrap'?r*(1+.06*Math.sin(i*2.7)):r;pts.push([gx+Math.cos(a)*rr,gy+Math.sin(a)*rr])}
      const path=k=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);const e=k*n;for(let i=1;i<=n;i++){if(i<=e)c.lineTo(pts[i][0],pts[i][1]);else{const u=e-(i-1);if(u>0)c.lineTo(pts[i-1][0]+(pts[i][0]-pts[i-1][0])*u,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*u);break}}};
      c.lineWidth=lw;if(F.shape==='angle')c.setLineDash([TAU*r/12-3,3]);path(1);c.strokeStyle='rgba(255,255,255,.09)';c.stroke();if(f>0){path(f);c.strokeStyle=col;c.stroke()}c.setLineDash([])};
    per(gr,sf,sC,3.5);per(gr*.66,hf,hC,3.5);
    c.fillStyle=hexA(fc,.8);c.beginPath();c.moveTo(gx,gy-9);c.lineTo(gx+6,gy+7);c.lineTo(gx,gy+3.5);c.lineTo(gx-6,gy+7);c.closePath();c.fill();
    qRot(p.q,1,0,0,_r);qRot(p.q,0,0,1,_f);for(const hd of(W.hitDirs||[])){const age=W.t-hd.t;if(age>1.3)continue;const a=Math.atan2(-(hd.x*_r.x+hd.y*_r.y+hd.z*_r.z),hd.x*_f.x+hd.y*_f.y+hd.z*_f.z)-Math.PI/2;c.strokeStyle=`rgba(255,70,55,${.9*(1-age/1.3)})`;c.lineWidth=5;c.beginPath();c.arc(gx,gy,gr+6,a-.3,a+.3);c.stroke()}
    const vx=q.x+88,vw=q.w*.5-96;[['SHD',Math.round(p.shield),sf,sC],['HUL',Math.round(p.hull),hf,hC],['RCT',Math.round(p.energy),ef,ef<.2?'#ff5d4f':'#f0b24a'],['SPD',Math.round(sp),sp/capS,p.boosting?'#ffd27a':fc]].forEach(([lb,v,f,col],i)=>{const yy=y0+7+i*18;
      c.font='600 9px "JetBrains Mono",monospace';T(lb,vx,yy,F.dim);c.font=CKMB;T(String(v),vx+vw,yy,col,'right');bar(vx,yy+7,vw,f,col,3)});
    // guns, payload and cooldowns
    const bx=q.x+q.w*.5+6,bw=q.w*.5-16,nb=L.box.length,bh=58,boxY=q.y+q.h-bh-7,lim=nb?boxY-6:q.y+q.h-8;let y=y0+6;
    c.font='600 9px "JetBrains Mono",monospace';T('GUN',bx,y,F.dim);c.font=CKMB;T(ckFit(c,D.wpn,bw-30),bx+bw,y,D.wpnC,'right');y+=15;
    {const cap=pRack(P);if(cap>0&&y<lim){const n=Math.min(cap,16),ps=Math.min(9,(bw-78)/n);for(let i=0;i<n;i++)pip(bx+4+i*ps,y,i<Math.round(P.rack*n/cap),'#f0b24a',Math.min(3,ps*.4));const LK=W.lock;c.font='700 9px "Saira Semi Condensed",sans-serif';T(LK.locked?'SEEKER LOCK':LK.p>0?'LOCKING '+Math.round(LK.p*100)+'%':'',bx+bw,y,LK.locked?'#7ad9a7':'#f0b24a','right');y+=14}}
    const lines=D.cds.map(d=>[d.l.toUpperCase()+(d.v?' '+d.v:''),d.s.toUpperCase(),d.f,d.r]);
    {const first=D.msl[0]||'';if(first&&!D.cds.some(d=>d.l.slice(0,3).toLowerCase()===D.mslL.slice(0,3).toLowerCase()))lines.unshift([(D.mslL+' '+first).toUpperCase(),'',null,true]);for(const sg of D.msl.slice(1))if(!/^swarm/i.test(sg)||!D.cds.some(d=>/^swarm/i.test(d.l)))lines.push([sg.toUpperCase(),'',null,true])}
    for(const[l,s2,f,r]of lines){if(y>lim)break;c.font='600 9px "JetBrains Mono",monospace';const sw2=s2?c.measureText(s2).width+6:0;T(ckFit(c,l,bw-sw2-(f!=null?30:0)),bx,y,F.ink);if(s2)T(s2,bx+bw,y,r?'#7ad9a7':'#f0b24a','right');if(f!=null)bar(bx+bw-sw2-26,y-1.5,22,f,r?'#7ad9a7':'#f0b24a',3);y+=13}
    // status chips (hold, mining, stealth, autopilot, course, handling)
    {const cl=nb>1?boxY-6:q.y+q.h-8;let yy=y0+78;c.font=CKS;for(const[tx2,col]of D.ship){if(yy>cl)break;const ls=ckWrap(c,tx2,q.w*.5-18,yy+12>cl?1:2);for(const l of ls){if(yy>cl)break;T(l,q.x+10,yy,col||F.ink);yy+=12}yy+=2}}
    // the hull's own instruments
    L.box.forEach((kd,i)=>{const x=nb>1?q.x+8+i*(q.w/2-4):bx-4,sw=nb>1?q.w/2-12:bw+8,sy=boxY,shh=bh,ty=sy;c.fillStyle='rgba(255,255,255,.035)';c.strokeStyle=hexA(fc,.3);c.lineWidth=1;c.beginPath();c.rect(x,sy,sw,shh);c.fill();c.stroke();
      c.font='600 10px "JetBrains Mono",monospace';const lab=(s,xx,yy,col,al)=>{c.textAlign=al||'left';c.fillStyle=col||F.dim;c.fillText(s,xx,yy)},b4=(xx,yy,w2,f,col)=>bar(xx,yy,w2,f,col,4);
      try{ckBox(c,kd,{lab,bar:b4,pip,x,sw,ty,sy,shh,P,p,fc,t})}catch(e){}})
    shut(q)}
  // -- target
  {const q=L.pn[3];open(q);const it=D.tgt,tn=it.find(i=>i.k==='tn');let y=head(q,'TARGET',tn?'':'NONE');const x=q.x+10,ww=q.w-20,end=q.y+q.h-7;
    if(!tn){T('NO TARGET',q.x+q.w/2,q.y+q.h/2-6,F.dim,'center',CKN);c.font=CKS;T(`${kb('tgtH')} NEAREST HOSTILE`.toUpperCase(),q.x+q.w/2,q.y+q.h/2+12,F.dim,'center')}
    else{c.font=CKN;for(const l of ckWrap(c,tn.t.toUpperCase(),ww,2)){T(l,x,y+2,tn.col);y+=16}y+=1;
      let rowsH=0;for(let i=0;i<it.length;i++)if(it[i].k==='row')rowsH+=it[i+1]&&it[i+1].k==='bar'?19:13;
      if(CLASSES[P.cls].radar&&W.tgt&&W.tgt.kind==='ship'&&validTgt(W.tgt)){const Ld=W.tgt.ref.load||{},ls=[['torpedo','TRP'],['missile','MSL'],['swarm','SWM'],['drone','DRN']].filter(([k])=>Ld[k]).map(([k,n])=>n+' '+Ld[k]);if(ls.length)it.push({k:'ts',t:'Scan: '+ls.join(' · '),col:fc})}
      let bud=end-y-rowsH;const rows=[];c.font=CKS;
      for(let i=0;i<it.length;i++){const e=it[i];if(e.k==='ts'){const n=Math.min(Math.floor(bud/12),rows.length?2:3);if(n<1)continue;const ls=ckWrap(c,e.t,ww,n);bud-=ls.length*12+1;rows.push({ls,col:e.col})}else if(e.k==='row')rows.push({e,b:it[i+1]&&it[i+1].k==='bar'?it[i+1]:null})}
      for(const r of rows){if(r.ls){c.font=CKS;for(const l of r.ls){T(l,x,y,r.col||F.dim);y+=12}y+=1}else{c.font='600 9px "JetBrains Mono",monospace';T(r.e.l.toUpperCase(),x,y,F.dim);c.font=CKMB;T(ckFit(c,r.e.v,ww-60),x+ww,y,r.e.col,'right');y+=r.b?8:13;if(r.b){bar(x,y,ww,r.b.f,r.b.col,3);y+=11}}}}
    shut(q)}
  // -- navigation and comms
  {const q=L.pn[4];open(q);let y=head(q,'NAV · COMMS',D.clock.replace(/[^\d: a-z]/gi,'').trim().toUpperCase());const x=q.x+10,ww=q.w-20,end=q.y+q.h-7;
    c.font=CKN;T(ckFit(c,D.sec.toUpperCase(),ww),x,y+2,fc);y+=16;c.font=CKS;for(const l of ckWrap(c,D.sub,ww,2)){T(l,x,y,F.dim);y+=12}y+=2;
    if(S.unb){const UP=unbP(),Lk=lockOf();T(ckFit(c,`${UNB_RANKS[unbRank(UP.inf)][0].toUpperCase()} · INFAMY ${fmt(Math.round(UP.inf))}${p.jamMode?' · JAM MODE':''}${P.cls==='plunderer'?` · JAM TORPS ${UP.jt==null?jtCap():UP.jt}/${jtCap()}`:''}`,ww),x,y,'#d8cd98');y+=12;
      if(Lk){T(ckFit(c,`LOCKDOWN ${fmtT(S.T-Lk.t0)} · ${FACTIONS[Lk.f].short.toUpperCase()}`,ww),x,y,'#ff5d4f');y+=12}
      T(ckFit(c,(UP.xpdrOut||0)>S.T?'TRANSPONDER BURNED '+fmtT(UP.xpdrOut-S.T):UP.xpdr?'FALSE COLOURS: '+(FAC_IDS.filter(f=>unbCover(f)).map(f=>FACTIONS[f].short.toUpperCase()).join(' ')||'NONE COOL'):'FALSE COLOURS OFF',ww),x,y,(UP.xpdrOut||0)>S.T?'#ff8a7e':UP.xpdr?'#7ad9a7':F.dim);y+=13;
      for(const f of FAC_IDS){const v=UP.heat[f],b=heatBand(v);bar(x,y-2,56,v/100,b>=3?'#ff5d4f':b>=2?'#ff9a4a':b>=1?'#f0b24a':sideCol(f),4);c.font=CKS;T(`${FACTIONS[f].short} ${Math.round(v)} ${HEAT_BANDS[b][0]}`,x+62,y,sideCol(f));y+=12}y+=2}
    for(const[tx2,col]of D.chips.slice(0,S.unb?1:3)){if(y>end-40)break;c.font=CKS;c.fillStyle=col||hexA(fc,.9);c.fillRect(x,y-4,2,8);T(ckFit(c,tx2,ww-8),x+7,y,col||F.ink);y+=12}
    if(D.bcn&&y<end-40){c.font=CKS;T(ckFit(c,D.bcn,ww),x,y,F.dim);y+=12}
    if(D.story&&y<end-52){c.font=CKS;T(ckFit(c,D.story,ww),x,y,'#f0c850');y+=12}
    y+=3;c.fillStyle=hexA(fc,.22);c.fillRect(x,y-5,ww,1);y+=4;
    const msgs=D.ops.map(o=>({t:o,col:'#f0b24a',a:''})).concat(D.feed);if(D.news)msgs.push({t:D.news,col:null,a:'',news:1});
    for(const f of msgs){if(y>end)break;c.font=CKS;const ls=ckWrap(c,f.t,ww-8,y+12>end?1:2);c.fillStyle=f.col||'rgba(255,255,255,.25)';c.fillRect(x,y-5,1.5,ls.length*12-2);for(const l of ls){if(y>end)break;T(l,x+7,y,f.news?F.dim:F.ink);y+=12}y+=2}
    shut(q)}}

// ---- a hull's own instrument, in a box on the own-ship display
function ckBox(c,kd,Hh){const{lab,bar,pip,x,sw,ty,sy,shh,P,p,fc,t}=Hh,holdF=invMass(P.cargo)/(p.st.cargo||1);
  if(kd==='barrage'||kd==='shell'||kd==='rail'){sigPanel(kd,Hh);return}
  if(kd==='drill'){const nl=CLASSES[P.cls].lasers||1,a=p.mining;lab('DRILL',x+9,ty+shh*.2);for(let i=0;i<nl;i++)pip(x+sw-12-i*12,ty+shh*.2,!!a&&(Math.floor(t*8)+i)%3!==0,a?ITEMS[mainOre(a)||'fe'].col:fc);
    lab(a?(ITEMS[mainOre(a)||'fe'].name+' '+oreTotal(a)+' t').toUpperCase():(W.tgt&&W.tgt.kind==='ast'?'ROCK TARGETED':'NO ROCK'),x+9,ty+shh*.5,a?'#ece4cf':null);lab('HOLD',x+9,sy+shh*.8);bar(x+44,sy+shh*.8-2,sw-53,holdF,holdF>.9?'#ff5d4f':'#7ad9a7')}
  else if(kd==='cargo'){lab('HOLD',x+9,ty+shh*.2);lab(Math.round(invMass(P.cargo))+'/'+Math.round(p.st.cargo)+' t',x+sw-9,ty+shh*.2,'#ece4cf','right');bar(x+9,sy+shh*.4,sw-18,holdF,holdF>.9?'#ff5d4f':'#7ad9a7');
    const ks=Object.keys(P.cargo).sort((a,b)=>P.cargo[b]*mass(b)-P.cargo[a]*mass(a)).slice(0,1);lab(ks.length?(ITEMS[ks[0]].name+' ×'+P.cargo[ks[0]]).slice(0,22).toUpperCase():'EMPTY',x+9,sy+shh*.76)}
  else if(kd==='manifest'){lab('MANIFEST',x+9,ty+shh*.18);const ks=Object.keys(P.cargo).sort((a,b)=>P.cargo[b]*mass(b)-P.cargo[a]*mass(a)).slice(0,3);c.font='500 9px "JetBrains Mono",monospace';
    ks.forEach((k,i)=>{lab(ITEMS[k].name.slice(0,14).toUpperCase(),x+9,ty+shh*(.42+i*.2),'rgba(236,228,207,.85)');lab(String(P.cargo[k]),x+sw-9,ty+shh*(.42+i*.2),'rgba(236,228,207,.85)','right')});if(!ks.length)lab('NO CARGO',x+9,ty+shh*.55)}
  else if(kd==='build'){const fr=P.cargo.frame||0,B=W.pbuild;lab('DEPOT FRAMES',x+9,ty+shh*.2);lab(fr+'/'+DEPOT_COST.frame,x+sw-9,ty+shh*.2,fr>=DEPOT_COST.frame?'#7ad9a7':'#ff8a4f','right');
    if(B){lab('BUILDING '+Math.round(B.prog*100)+'%',x+9,ty+shh*.5,'#ece4cf');bar(x+9,sy+shh*.74,sw-18,B.prog,fc)}else lab(S.stations[W.sid]?'SECTOR HAS A STATION':(kb('op')+' TO BUILD HERE').toUpperCase(),x+9,ty+shh*.55)}
  else if(kd==='intel'){lab('NEIGHBOUR REPORT',x+9,ty+9,hexA(fc,.9));c.font='500 9px "JetBrains Mono",monospace';const ns=(NEIGH[W.sid]||[]).slice(0,4),rh=(shh-16)/Math.max(1,ns.length);
    ns.forEach((n,i)=>{const fr=(S.frigates||[]).filter(k=>k.sector===n&&hostile('player',k.side)),so=S.events.filter(e=>e.type==='offensive'&&e.sector===n&&e.stage!=='done'&&hostile('player',e.att)),br=fr.some(k=>k.side==='brood');
      const y=ty+15+rh*i+rh/2,txt=br?'LEVIATHAN':fr.length?`CAPITAL${fr.length>1?' ×'+fr.length:''}`:so.length?`STRIKE ×${so.reduce((a,e)=>a+e.n,0)}`:'CLEAR',col=fr.length?'#ff5d4f':so.length?'#f0b24a':'#7ad9a7';
      lab(DEF[n].name.toUpperCase().slice(0,Math.max(4,Math.floor((sw-18)/5.6)-txt.length-1)),x+9,y,'rgba(236,228,207,.85)');lab(txt,x+sw-9,y,col,'right')})}
  else if(kd==='cvmods'){const Kt=cvKit(null,S.unb?'pirate':P.faction)||cvFit(P.cvm),nm=['SPINE','PORT','STBD'];lab('SOCKETS',x+9,ty+9,hexA(fc,.9));lab(P.cvHold?'HOLD FIRE':'GUNS FREE',x+sw-9,ty+9,P.cvHold?'#ff5d4f':'#7ad9a7','right');c.font='500 9px "JetBrains Mono",monospace';
    for(let i=0;i<3;i++){const k=Kt[i],y=ty+24+i*12;lab(nm[i],x+9,y);lab(k?String(cvMod(k)[1]).toUpperCase().slice(0,20):'EMPTY',x+sw-9,y,k?'#ece4cf':null,'right')}}}

// ---- the head-up glass: speed and reactor tapes, the target line, the gun and the seeker (every frame)
function ckGlass(c,L,p,t){const P=L.P,fc=L.fc,D=CK.D||{},cx=L.U/2,cy=L.H/2,st=p.st,sp=hyp(p.vx,p.vy,p.vz),capS=st.maxSpd*1.95*(CLASSES[P.cls].boost||1),ef=clamp(p.energy/(st.eCap||1),0,1),ink=hexA(fc,.9),dim=hexA(fc,.5);
  c.save();if(L.line==='pirate'){c.translate(cx,cy);c.rotate(-.018);c.translate(-cx,-cy);if(Math.random()<.04)c.globalAlpha=.55}
  c.textBaseline='middle';c.lineWidth=1.2;const x=cx-214,y0=cy-62,y1=cy+62;
  // speed tape
  c.strokeStyle=dim;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y1);for(let i=0;i<=8;i++){const y=y1-(y1-y0)*i/8;c.moveTo(x,y);c.lineTo(x-(i%4===0?8:4),y)}c.stroke();
  {const f=clamp(sp/capS,0,1),y=y1-(y1-y0)*f;c.fillStyle=p.boosting?'#ffd27a':ink;c.fillRect(x+2,y,3,y1-y);c.beginPath();c.moveTo(x-10,y);c.lineTo(x-17,y-5);c.lineTo(x-17,y+5);c.closePath();c.fill();
    c.font='700 15px "JetBrains Mono",monospace';c.textAlign='right';c.fillText(String(Math.round(sp)),x-21,y);c.font='600 8.5px "JetBrains Mono",monospace';c.fillStyle=dim;c.fillText('M/S',x-21,y+12)}
  c.font='600 9px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle=p.thrusting?ink:dim;c.fillText(p.boosting?'BOOST':p.thrusting?'THRUST':'COAST',x-34,y1+13);c.fillStyle=dim;c.fillText(P.fa?'ASSIST':'DRIFT',x-34,y0-12);
  // reactor tape (the afterburner and the lasers drink from it)
  {const xe=x+16;c.strokeStyle=dim;c.strokeRect(xe,y0,5,y1-y0);c.fillStyle=ef<.2?'#ff5d4f':p.boosting?'#ffd27a':'rgba(240,178,74,.85)';c.fillRect(xe+1,y1-(y1-y0)*ef,3,(y1-y0)*ef);c.fillStyle=dim;c.fillText('RCT '+Math.round(p.energy),xe+10,y1-4)}
  // target line
  if(W.tgt&&validTgt(W.tgt)&&W.tgt.ref.x!==undefined){const T=W.tgt.ref,dx=T.x-p.x,dy=T.y-p.y,dz=T.z-p.z,d=hyp(dx,dy,dz)||1,cl=-(((T.vx||0)-p.vx)*dx+((T.vy||0)-p.vy)*dy+((T.vz||0)-p.vz)*dz)/d,tn=(D.tgt||[]).find(i=>i.k==='tn');
    c.font='700 11px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle=tn?tn.col:ink;c.fillText(ckFit(c,(tn?tn.t:'TARGET').toUpperCase(),190),cx-236,cy-122);
    c.font='600 10px "JetBrains Mono",monospace';c.fillStyle=ink;c.fillText(`RNG ${d>=1000?(d/1000).toFixed(2)+' KM':Math.round(d)+' M'}  ${cl>=0?'CLOSING':'OPENING'} ${Math.abs(Math.round(cl))}`,cx-236,cy-108)}
  // gun and seeker
  {c.textAlign='right';c.font='700 11px "JetBrains Mono",monospace';c.fillStyle=D.wpnC||ink;c.fillText(ckFit(c,D.wpn||'',200),cx+236,cy-122);c.font='600 10px "JetBrains Mono",monospace';c.fillStyle=ink;
    const LK=W.lock;c.fillText(`${(D.mslL||'').toUpperCase()} ${(D.msl||[''])[0]}${LK.locked?' · LOCK':LK.p>0?' · '+Math.round(LK.p*100)+'%':''}`,cx+236,cy-108)}
  // bombsight: a ranging ladder for torpedo runs
  if(L.K.sight){const R=118;c.strokeStyle=hexA(fc,.35);c.lineWidth=1;for(const s of[-1,1]){c.beginPath();c.moveTo(cx+s*R,cy-R*.6);c.lineTo(cx+s*R,cy+R*.6);c.stroke();for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(cx+s*R,cy+i*R*.2);c.lineTo(cx+s*(R-(i%3===0?10:5)),cy+i*R*.2);c.stroke()}}
    const T=W.lock.ref;if(T){const d=d3(T,p);c.font='600 10px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle=d<TORP_RANGE?'#7ad9a7':'#f0b24a';c.fillText((d/1000).toFixed(1)+' KM',cx+R+8,cy+3)}}
  c.restore()}

// ---- every frame: the painted cockpit, the displays, the radar picture, the glass
function ckDraw(c,p,t){const L=ckLay(),M=CK.M,ox=-(p.wy||0)*16,oy=(p.wx||0)*13;CK.topPx=L.top*L.s;
  if(CK.key!==L.key||!CK.st){CK.key=L.key;ckPaintStatic(L);CK.dyT=-1}
  c.save();c.translate(ox,oy);c.drawImage(CK.st,-M,-M,VW+2*M,VH+2*M);
  if(!L.full){c.restore();c.textBaseline='alphabetic';c.font='600 11px "Saira Semi Condensed",sans-serif';return}
  const now=performance.now();if(now-CK.dyT>160||CK.dyT<0){CK.dyT=now;try{ckPaintDyn(L,p,t)}catch(e){frameErr('cockpit displays',e)}}
  if(CK.dy&&CK.dy.width)c.drawImage(CK.dy,0,L.top*L.s,VW,L.dh*L.s);
  c.scale(L.s,L.s);
  // the scope: the flight HUD's radar picture, as it was drawn this frame
  if(!jamDark(p)){const q=L.pn[0],hd=L.F.shape==='rib'?34:29,aw=q.w-12,ah=Math.min(q.h-hd-20,aw*416/680),w2=ah*680/416;c.save();ckXf(c,q);try{c.drawImage(rcv,0,122,680,416,q.x+q.w/2-w2/2,q.y+hd+(q.h-hd-20-ah)/2,w2,ah)}catch(e){}
    if(CLASSES[L.P.cls].radar){const rx=q.x+q.w/2,ry=q.y+hd+(q.h-hd-20)/2,a=(t*1.4)%TAU;c.strokeStyle=hexA(L.fc,.5);c.lineWidth=1.2;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(a)*w2*.48,ry+Math.sin(a)*ah*.46);c.stroke()}c.restore()}
  try{ckGlass(c,L,p,t)}catch(e){frameErr('cockpit glass',e)}
  c.restore();c.textBaseline='alphabetic';c.textAlign='left';c.font='600 11px "Saira Semi Condensed",sans-serif'}

// ---- the flight HUD's floating panels step aside for the dashboard; the prompts sit above the coaming
(()=>{const st=document.createElement('style');st.textContent='#hud.ckd #hBL,#hud.ckd #hBR,#hud.ckd #contacts,#hud.ckd #hML,#hud.ckd #hStory,#hud.ckd #hSec,#hud.ckd #hSub,#hud.ckd #hClock,#hud.ckd #hBcn,#hud.ckd #hChips,#hud.ckd #hNews,#hud.ckd #hFeedL{display:none!important}'+
  '#hud.ckd #hPrompt{bottom:calc(var(--ckh,230px) + 44px)}#hud.ckd #hKeysNow{bottom:calc(var(--ckh,230px) + 16px)}';document.head.appendChild(st)})();
function ckHudClass(){const h=$('hud');if(!h)return;const on=ckDashOn();if(CK.on!==on){CK.on=on;h.classList.toggle('ckd',on);CK.dyT=-1}if(on){const L=ckLay(),v=Math.round(L.dh*L.s)+'px';if(CK.cssH!==v){CK.cssH=v;h.style.setProperty('--ckh',v)}}}
{HUD_H.on(null,o=>function(){try{ckHudClass()}catch(e){}return o.apply(this,arguments)},'874_cockpit');}
// with the cursor free (Esc), a click on a row of the contacts display targets it, as the contacts list does
addEventListener('mousedown',ev=>{try{if(!CK.on||!CK.L||!running||!W||!mouse.free||ev.button!==0)return;const L=CK.L,x=ev.clientX/L.s,y=ev.clientY/L.s;
  for(const r of CK.rows)if(x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]){const b=$('contacts').querySelector(`[data-cid="${r[4]}"]`);if(b){ev.preventDefault();ev.stopPropagation();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));CK.dyT=-1}return}}catch(e){}},true);
