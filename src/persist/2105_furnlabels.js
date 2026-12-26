// ============================================================ Desk and table labels on the furniture (Matt, 26 Dec 2026; persistent galaxy only)
// Matt, in the office of his Station: "Put company not on a banner but on the screen, for the command table put it on the side of
// the table. not on a floating banner." and, of the company sign on the wall: "Goes off the screen". Of the command centre's Map table: "Move from overhead banner to label on the
// side", and of its wall map: "Half the screen is displayed on the wall without a background."
//  - A use point at a desk (the Company desk, a colony's Administrator's desk, a hotel's desk) loses its floating pane and name:
//    the desk's own monitor shows them, as the consoles' screens have since 9 Dec 2026 (892_walklook.js, wlScrDraw).
//  - A use point at a map table (the Command table, the command centre's Map table) has its name on a dark band round the
//    table's side, five times round so it reads from any side; gold while you stand at it.
//  - These are drawn on the overlay, so a face with a person or furniture between it and your eye leaves its writing out.
//  - The command centre's wall map: the whole display has the map's dark ground and a border, and the system's name fits it.
//  - The company sign: the name shrinks (then takes two lines) to fit, and the base's line is two lines, so nothing is cut.
// Graphics only, your own screen. See PLANETFALL_DESIGN.md, "Desk and table labels on the furniture".
const FLB={desk:{w:1.02,h:.5,cy:1.24,cz:-.279,tilt:.12,px:[480,236]},tab:{n:10,y0:.33,y1:.67,out:.02,px:[256,140],rep:5}};
function flbPt(q,lx,ly,lz){const c=Math.cos(q.yaw||0),s=Math.sin(q.yaw||0);return[q.x+lx*c+lz*s,(q.y||0)+ly,q.z-lx*s+lz*c]}
function flbProp(P,s,k){return(P.props||[]).find(q=>q.k===k&&Math.abs(q.x-s.a[0])<.06&&Math.abs(q.z-s.a[1])<.06&&Math.abs((q.y||0)-(s.y||0))<.6)||null}
// is the line from the eye e to the point p cut by a box standing at q (half sizes hx, hz; from y0 to y1 over its floor)?
function flbHit(e,p,q,lx,lz,hx,hz,y0,y1){const c=Math.cos(q.yaw||0),s=Math.sin(q.yaw||0),L=v=>{const dx=v[0]-q.x,dz=v[2]-q.z;return[dx*c-dz*s-lx,v[1]-(q.y||0),dx*s+dz*c-lz]},a=L(e),b=L(p),lo=[-hx,y0,-hz],hi=[hx,y1,hz];let t0=0,t1=.985;
  for(let i=0;i<3;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-6){if(a[i]<lo[i]||a[i]>hi[i])return false;continue}let u=(lo[i]-a[i])/d,v=(hi[i]-a[i])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}return true}
function flbHidden(H,p,own){const o=lrEye(H,{}),e=[o.x,o.y,o.z],near=q=>Math.abs((q.y||0)-H.y)<1.5;
  for(const n of[...(H.Pl.npc||[]),...(H.guests||[])]){if(n._x===undefined||Math.abs(n._y-H.y)>1.5)continue;if(flbHit(e,p,{x:n._x,y:n._y,z:n._z},0,0,.26,.26,0,n.sit||(n.fig&&n.fig.sit)?1.3:1.8))return true}
  for(const q of H.Pl.props||[]){if(q===own||!near(q))continue;const S=IW_SOL[q.k];if(!S||!S[0])continue;if(q.k==='desk'){if(flbHit(e,p,q,0,0,1.1,.5,0,.8)||flbHit(e,p,q,0,1.12,.26,.2,.4,1.12)||flbHit(e,p,q,0,-.32,.57,.06,.93,1.55))return true;continue}
    const len=q.a&&(q.a.len||q.a.w);if(flbHit(e,p,q,0,0,len?len/2:S[0],S[1],0,(q.a&&q.a.h)||IW_SOLH[q.k]||1))return true}
  return false}
// the table's side: face i of n, its writing a slice of one strip that runs round the table
function flbBand(P,s,q){const T=FLB.tab,st=TAU/T.n,r=y=>.9+.1*y/.9+T.out,W=T.px[0],ppr=W/st,th0=Math.atan2(s.z-q.z,s.x-q.x)+(q.yaw||0);
  for(let i=0;i<T.n;i++){const aL=(i+1)*st,aR=i*st,pt=(a,y)=>flbPt(q,Math.cos(a)*r(y),y,Math.sin(a)*r(y)),mid=flbPt(q,Math.cos(aR+st/2)*(r(.5)+.02),(T.y0+T.y1)/2,Math.sin(aR+st/2)*(r(.5)+.02));
    P.screens.push({a:pt(aL,T.y1),b:pt(aR,T.y1),c:pt(aL,T.y0),w:W,h:T.px[1],room:s.room,_fl:s.id,fn:(c,w,h,H,SF)=>{const on=lrNear()===s,col=on?'#ffd27a':s.shut?'rgba(170,176,190,.85)':s.hcs||'#bfe9ff';c.fillStyle='#0b1118';c.fillRect(0,0,w,h);c.fillStyle=col;c.globalAlpha=.6;c.fillRect(0,5,w,4);c.fillRect(0,h-9,w,4);c.globalAlpha=1;
      if(flbHidden(H,mid,q))return;const span=TAU/T.rep*ppr,t=(s.label||s.name).toUpperCase();
      c.textAlign='center';c.textBaseline='middle';flbFit(c,t,700,80,30,span-70,SF);c.fillStyle=col;
      for(let k=0;k<T.rep;k++){let d=aL-th0+k*TAU/T.rep;d=Math.atan2(Math.sin(d),Math.cos(d));const x=d*ppr;if(x>-span/2&&x<W+span/2)c.fillText(t,x,h*.53)}
      c.textBaseline='alphabetic'}})}}
{const o=iwBuild;iwBuild=function(P){try{if(P&&P.st){P.screens=(P.screens||[]).filter(x=>!x._fl);
    for(const s of P.st){if(s._flb){s.nolabel=s._flb[0];s.ovHide=s._flb[1];s._flb=null}
      if(!WKLOOK.on||s.kiosk||s.id==='bed'||s.nolabel||s.ovHide||!s.a)continue;const dk=flbProp(P,s,'desk'),tb=dk?null:flbProp(P,s,'maptable');if(!dk&&!tb)continue;
      // someone standing there to talk to keeps the green ring instead (892)
      if((P.npc||[]).some(n=>!n.path&&n.x!==undefined&&Math.abs((n.y||0)-(s.y||0))<1.2&&Math.min(hyp(n.x-s.a[0],n.z-s.a[1]),hyp(n.x-s.x,n.z-s.z))<1.6))continue;
      s._flb=[s.nolabel,s.ovHide];s.nolabel=1;s.ovHide=1;if(tb){flbBand(P,s,tb);continue}
      const D=FLB.desk,ct=Math.cos(D.tilt),st=Math.sin(D.tilt),W=(x,y)=>flbPt(dk,x,D.cy+y*ct,D.cz-y*st),mid=W(0,.05),draw=wlScrDraw(s);
      P.screens.push({a:W(-D.w/2,D.h/2),b:W(D.w/2,D.h/2),c:W(-D.w/2,-D.h/2),w:D.px[0],h:D.px[1],room:s.room,_fl:s.id,fn:(c,w,h,H,SF)=>{if(!flbHidden(H,mid,dk))draw(c,w,h,H,SF)}})}}}catch(e){lrErr(e)}
  return o.apply(this,arguments)}}
// the band itself, in the room's mesh, so a face with its writing left out is still a plain dark band
{const o=iwProps;iwProps=function(g,gl,P){const r=o.apply(this,arguments);try{const T=FLB.tab,h=T.y1-T.y0;for(const s of P.st||[]){if(!s._flb)continue;const q=flbProp(P,s,'maptable');if(!q)continue;g.set(q.x,(q.y||0)+(T.y0+T.y1)/2,q.z,cvRy(q.yaw||0)).cyl(.9+.1*T.y0/.9+T.out-.006,.9+.1*T.y1/.9+T.out-.006,h,T.n,[.03,.045,.065]);g.T=null}}catch(e){lrErr(e)}return r}}
// ---- the company sign on the office wall: everything fits inside its border
function flbFit(c,t,wt,fs,min,w,SF){c.font=`${wt} ${fs}px ${SF}`;const m=c.measureText(t).width;if(m>w)fs=Math.max(min,Math.floor(fs*w/m));c.font=`${wt} ${fs}px ${SF}`;return{fs,ok:c.measureText(t).width<=w}}
function flbSplit(t){const W=t.split(/\s+/);if(W.length<2)return[t];let b=1,bd=1e9;for(let i=1;i<W.length;i++){const d=Math.max(W.slice(0,i).join(' ').length,W.slice(i).join(' ').length);if(d<bd){bd=d;b=i}}return[W.slice(0,b).join(' '),W.slice(b).join(' ')]}
drLogoScreen=function(c,w,h,R,SF){const col=R.owner==='player'?coCol(R.pid||'me'):sideCol(R.owner);c.fillStyle='#0a0d16';c.fillRect(0,0,w,h);c.strokeStyle=col;c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);let li=0,nm=R.name;try{const O=baseOwnerP(R);if(O&&O.co){li=O.co.logo|0}const N=S.brandOf&&S.brandOf[R.pid||'me'],B=N!=null&&S.brands&&S.brands[N];if(B&&B.name)nm=B.name;if(B&&B.logo!=null)li=B.logo|0}catch(e){}
  try{const L=CO_LOGO[li]||CO_LOGO[0];c.save();c.translate(h/2+10,h/2);c.scale(h*.36,h*.36);c.fillStyle=col;c.fill(new Path2D(L.d));c.restore()}catch(e){}
  const x=h+26,W=w-x-22,t=String(nm).toUpperCase();let N=[t],f=flbFit(c,t,700,38,24,W,SF);
  if(!f.ok){N=flbSplit(t);f={fs:Math.min(...N.map(q=>flbFit(c,q,700,32,10,W,SF).fs))}}
  const L=[...N.map(q=>[q,700,f.fs,'#ece4cf']),...[R.pst?'Station · level '+staLvl(R):'Depot · level '+depLvl(R),DEF[R.sid].name].map(q=>[q,500,flbFit(c,q,500,22,10,W,SF).fs,'#9fb4cf'])],H=L.reduce((a,q)=>a+q[2]*1.28,0);
  c.textAlign='left';c.textBaseline='middle';let y=h/2-H/2;for(const q of L){c.font=`${q[1]} ${q[2]}px ${SF}`;c.fillStyle=q[3];y+=q[2]*.64;c.fillText(q[0],x,y);y+=q[2]*.64}c.textBaseline='alphabetic'};
// ---- the command centre's wall map: the list beside the map stood on the bare wall
drMapScreen=function(c,w,h,H,R,SF){if(W.t-H.mapT>.5||W.t<H.mapT){H.mapT=W.t;try{lrMapDraw(H)}catch(e){lrErr(e)}}c.fillStyle='#04070d';c.fillRect(0,0,w,h);if(H.mapCv)c.drawImage(H.mapCv,0,0,h,h);
  c.strokeStyle='rgba(111,183,255,.35)';c.lineWidth=2;c.beginPath();c.moveTo(h,14);c.lineTo(h,h-14);c.stroke();c.lineWidth=4;c.strokeStyle='rgba(111,183,255,.55)';c.strokeRect(2,2,w-4,h-4);
  const I=H.mapInfo||{},x=h+18,wd=w-x-18,tx=(t,X,y,wt,fs,col,m)=>{flbFit(c,t,wt,fs,10,m||wd,SF);c.fillStyle=col;c.fillText(t,X,y)};c.textAlign='left';
  tx(DEF[H.sel].name.toUpperCase(),x,50,700,40,'#ece4cf');tx(H.sel===R.sid?'this system':'one jump away',x,84,500,24,'#9fb4cf');
  tx(I.live?'● LIVE':'● TRACKED',x,124,500,24,I.live?'#7fe3a0':'#f0b24a',140);tx(`${I.n||0} ships`,x+150,124,500,24,'#cfd6e4',wd-150);tx(`${I.th||0} threats`,x,156,500,24,I.th?'#ff8f6b':'#8c93a3');
  tx('NEIGHBOURS · AT THE MAP TABLE',x,206,600,20,'#9fb4cf');
  (NEIGH[R.sid]||[]).slice(0,9).forEach((s,i)=>{const y=242+i*34,on=H.sel===s,col=on?'#f0b24a':'#cfd6e4';tx((on?'▸ ':'')+DEF[s].name,x,y,500,24,col,wd-44);c.textAlign='right';tx(String(iwTrafficLine(s).n),w-18,y,500,24,col,40);c.textAlign='left'})};
