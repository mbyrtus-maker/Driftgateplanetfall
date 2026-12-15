// ============================================================ Spelunking: welded stowage and sealed vents (Matt, 15 Dec 2026)
// The persistent test copy only. Matt: "You can now make vents crawl spaces extra doors with treasure etc also torchable without
// being a security door. This adds to the 'puzzle' of spelunking." PLANETFALL_DESIGN.md, "Spelunking: welded stowage and sealed
// vents".
// - Welded doors (door kind 'weld'): no lock, no keypad, nothing the alarm or the security console has any say over. F only tells
//   you it is welded shut; the seam cutter (T, right mouse to scan) cuts round its whole frame, or a breaching charge (U) blows it.
// - Sealed stowage: a small side room off a compartment, behind a welded door, with a cache in it. In a wreck "Sealed stowage", in
//   a ruin "Sealed vault", in a Brood hulk a "Sealed pod" behind a membrane. Its cache holds more personal goods than an open one
//   (2 or 3, worth about 40% more), on top of its share of the site's own contents (moved there, nothing made: the personal
//   goods are the 12 Dec 2026 exception, 1133_pgoods.js).
// - Vents: a crawlspace's mouth is a bolted grille (door kind 'vent') until you cut it: the cutter's seam is the grille's own
//   small frame. Crawlspaces are more common (SPK.crawl). The crawlspace's cache is still in it, so a cut grille is a way to it.
// - A rival crew passes a cache it cannot reach: a cache behind a shut welded door or grille is left to you until it is open.
// - The scan tells you what you are looking at ("welded from inside: a sealed space behind it", "vent grille").
const SPK={crawl:{S:.45,L:.85,A:1},stow:{S:[.55],L:[.8,.35],A:[.9,.6,.25]},ww:4.4,len:5,h:3,dw:2.4,at:.72,
  // the vent grille's seam: its frame, inside the 1.4 m by 1 m mouth (along the wall, up from the floor)
  vent:[[-.58,.12],[-.58,.88],[.58,.88],[.58,.12],[-.58,.12]],
  // a stowage cache: how many personal goods, and how much more each is worth than in an open cache
  pgN:[2,3],pgV:1.4,
  names:{wreck:['Sealed stowage','Welded door'],ruin:['Sealed vault','Sealed slab'],brood:['Sealed pod','Membrane']}};
Object.assign(WT.crawl,SPK.crawl);
BRD.torch.heavy.weld=1;
function spkRng(t,k){return wkRng('spk|'+k+'|'+wkTgtKey(t))}
function spkDoor(H,id){return H&&H.Pl&&H.Pl.doors?H.Pl.doors.find(d=>d.gate===id):null}
function spkKind(D){return D&&D.L&&D.L.spk||null}
// ---- the route: sealed stowage off the long compartments (never the way in or the last one; the side away from a crawlspace)
{const o=wtTravSeq;wtTravSeq=function(seq,t,sz){const r0=o.apply(this,arguments);try{spkSeq(seq,t,sz)}catch(e){lrErr(e)}return r0}}
function spkSeq(seq,t,sz){const r=spkRng(t,'seq');for(const q of seq)if(q.crawl){q.door='vent';q.spk='vent'}
  const odds=SPK.stow[sz]||[],main=seq.filter((q,i)=>i>0&&!q.par&&!q.stair&&!q.obj&&!q.crawl&&!q.turn&&q.len>=10);let n=0;for(const p of odds)if(r()<p)n++;
  const pick=main.slice();for(let k=0;k<n&&pick.length;k++){const P=pick.splice(Math.floor(r()*pick.length),1)[0],cr=seq.find(q=>q.crawl&&q.par===P.id),dir=cr?-cr.dir:(r()<.5?-1:1),i=seq.indexOf(P);
    // after the parent and anything already hung off it
    let j=i+1;while(j<seq.length&&seq[j].par===P.id)j++;
    seq.splice(j,0,{id:'stow'+k,name:'Sealed stowage',use:'store',par:P.id,dir,at:SPK.at,ww:SPK.ww,len:Math.min(SPK.len,P.len-4),h:SPK.h,gw:0,door:'weld',dw:SPK.dw,spk:'weld'})}}
// ---- the laid strip: the doors' words, clear floor in front of each, and the caches behind them
{const o=wkLay;wkLay=function(t,M){const L=o.apply(this,arguments);try{spkLay(L,t)}catch(e){lrErr(e)}return L}}
function spkLay(L,t){const by={};for(const r of L.rooms)by[r.id]=r;const ruin=!!(t&&t.ru),brood=!!L.brood,N=brood?SPK.names.brood:ruin?SPK.names.ruin:SPK.names.wreck;
  for(const d of L.doors){const B=by[d.b];if(!B)continue;
    if(B.crawl){if(brood||!d.gate){delete d.gate;delete d.kind;delete d.stn;continue}d.spk='vent';d.kind='vent';d.sname='Vent grille';d.ssub='bolted shut · T: seam cutter, right mouse to scan';d.ly=1.4}
    else if(/^stow\d/.test(B.id)&&d.gate){d.spk='weld';B.name=N[0];B.stow=1;d.la=N[0];if(brood){d.sname=N[1];continue}d.kind='weld';d.sname=N[1];d.ssub='welded shut, no lock · T: seam cutter, right mouse to scan'}}
  // in front of a stowage door or a vent grille: no crates, and no cache in its way (moved to the room's other side)
  for(const d of L.doors){const B=by[d.b],A=by[d.a];if(!B||!(B.stow||B.crawl&&d.gate)||!A)continue;const east=B.x0>=A.x1-.1,wx=east?A.x1:A.x0;
    L.crates=(L.crates||[]).filter(c=>!(Math.abs(c[0]-wx)<c[2]/2+2.4&&Math.abs(c[1]-d.c)<c[3]/2+2));
    for(const c of L.caches||[])if(c.room===A.id&&!c.last&&Math.abs(c.z-d.c)<2.8&&Math.abs(c.x-wx)<3.2)c.x=east?A.x0+1.6:A.x1-1.6;
    if(B.stow)L.caches.push({i:L.caches.length,room:B.id,x:+((B.x0+B.x1)/2+(east?.6:-.6)).toFixed(2),z:+((B.z0+B.z1)/2).toFixed(2),stow:1})}}
// ---- what a door is: the gate kinds, the seam, the words at F
{const o=sctLine;sctLine=function(H,id){return spkKind(spkDoor(H,id))==='vent'?SPK.vent:o.apply(this,arguments)}}
function spkNoLock(H,id){const g=H&&H.gates&&H.gates[id],k=bdGK(H,id);return!!(g&&!g.open&&(k==='weld'||k==='vent'))}
for(const DF of[BD_SHIP.def,BD_WRK.def]){const o=DF.use;DF.use=function(H,s){if(s&&s.gate&&spkNoLock(H,s.gate)){bdSnd('doorNo');bdSay(H.bd,bdGK(H,s.gate)==='vent'?'A bolted vent grille: no lock. The seam cutter (T) cuts it out: right mouse to scan':'Welded shut, and no lock to hack. The seam cutter (T) cuts it open: right mouse to scan');return true}return o.apply(this,arguments)}}
{const o=bdShipUse;bdShipUse=function(H,s){if(s&&s.gate&&spkNoLock(H,s.gate)){bdSnd('doorNo');bdSay(H.bd,'Welded shut, and no lock to hack. The seam cutter (T) cuts it open: right mouse to scan');return true}return o.apply(this,arguments)}}
{const o=bdHackStart;bdHackStart=function(H,what){if(spkNoLock(H,what))return;return o.apply(this,arguments)}}
// the scan says what it found
{const o=sctTick;sctTick=function(H){const B=H&&H.bd,c0=B&&B.cut,r=o.apply(this,arguments);try{if(B&&B.cut&&B.cut!==c0&&B.cut.sc){const k=spkKind(B.cut.D);
      if(k==='weld')bdSay(B,B.cut.d>0?'Welded from inside, your cut so far marked: hold fire on the bright seam':'Welded from inside: a sealed space behind it. Hold fire on the bright seam');
      else if(k==='vent')bdSay(B,B.cut.d>0?'Vent grille, your cut so far marked: hold fire on the bright seam':'A vent grille, bolted: its frame is marked. Hold fire on the bright seam')}}catch(e){lrErr(e)}return r}}
// the door under your sight: as the cutter's own, but a low doorway (a vent) is only its own height
sctAimDoor=function(H){const e=bdEye(H),d=bdAim(H);let best=null,far=null;
  for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(!g||g.open)continue;const ns=D.ax==='n'||D.ax==='s',sd=ns?(Math.sign(e[2]-D.z)||1):(Math.sign(e[0]-D.x)||1),f=ns?D.z+sd*.12:D.x+sd*.12,den=ns?d[2]:d[0];
    if(Math.abs(den)<1e-4)continue;const u=(f-(ns?e[2]:e[0]))/den;if(u<=0)continue;const a=ns?e[0]+d[0]*u-D.x:e[2]+d[2]*u-D.z,v=e[1]+d[1]*u-(D.y||0),hw=(D.w||2)/2,top=spkKind(D)==='vent'?((D.top||1)-(D.y||0)):2.7;
    if(Math.abs(a)>hw+.25||v<-.2||v>top+.2)continue;if(best&&u>=best.u)continue;
    const ac=clamp(a,-hw+.15,hw-.15),vc=clamp(v,Math.min(.3,top/2),Math.min(2.4,top-.15)),p=ns?[D.x+ac,(D.y||0)+vc,f]:[f,(D.y||0)+vc,D.z+ac];if(!bdLOS(H,e,p))continue;
    if(u>SC.range+1){if(!far||u<far.u)far={D,u};continue}best={D,u,sd}}
  return best||(far?{far:1,u:far.u}:null)};
// the scan's sweep stays inside a vent's mouth
{const o=sctLive;sctLive=function(H,rel,t){const B=H&&H.bd,S=B&&B.scn,D=S&&spkDoor(H,S.id);if(spkKind(D)!=='vent')return o.apply(this,arguments);const y0=D.y||0,t0=D.top;D.top=y0+2.2;try{return spkVentScan(H,rel,t,D,S,t0-y0)}finally{D.top=t0}}}
function spkVentScan(H,rel,t,D,S,top){const g=H.gates&&H.gates[S.id];if(!g||g.open)return;const cube=htUnit('cube'),k=clamp((t-S.t0)/SC.scanT,0,1),ns=D.ax==='n'||D.ax==='s',sg=S.sd||1,w=(D.w||1.4)-.1,y0=D.y||0,v=.05+k*(top-.1),
    at=(u,vv,su,sv,col,em)=>{const off=sg*.16;if(ns)rel(D.x+u,y0+vv,D.z+off,H.q,su,sv,.012);else rel(D.x+off,y0+vv,D.z+u,H.q,.012,sv,su);drawMesh(cube,MM,col,em)};
  at(0,v,w,.03,[.5,.85,1],[.45,.8,1]);for(let i=1;i<=3;i++){const vv=v-i*.08;if(vv<.04)break;const f=(1-i/4)*.6;at(0,vv,w,.01,[.3,.7,1],[.2*f,.55*f,f])}}
// ---- the shut doors drawn. A vent's grille sits in its own low mouth (no full-height slab). A door in a side wall (east or west:
// every side room's, the stowage's among them) had its slab drawn across the doorway's axis, a thin fin standing out of the wall
// (bdShipLive sizes every slab for a north or south wall): those are drawn here the right way round. A welded door's slab has its
// weld beads round the frame. The seam's marks as a door's.
for(const DF of[BD_SHIP.def,BD_WRK.def]){const o=DF.live;if(typeof o!=='function')continue;DF.live=function(H,rel,t){const P=H&&H.Pl;if(!P||!P.doors||!H.gates)return o.apply(this,arguments);
  const all=P.doors,V=all.filter(D=>D.gate&&H.gates[D.gate]&&!H.gates[D.gate].open&&(spkKind(D)==='vent'||!(D.ax==='n'||D.ax==='s')));if(!V.length)return o.apply(this,arguments);P.doors=all.filter(D=>!V.includes(D));let r;try{r=o.apply(this,arguments)}finally{P.doors=all}
  try{spkDoorLive(H,rel,t,V)}catch(e){lrErr(e)}return r}}
function spkDoorLive(H,rel,t,V){const B=H.bd,cube=htUnit('cube');for(const D of V){const ns=D.ax==='n'||D.ax==='s',y=D.y||0,g=H.gates[D.gate],k=spkKind(D),vent=k==='vent',
    mk=(u,v,sx,sy,d,col,em)=>{if(ns)rel(D.x+u,y+v,D.z,H.q,sx,sy,d);else rel(D.x,y+v,D.z+u,H.q,d,sy,sx);drawMesh(cube,MM,col,em)};
    if(vent){const w=(D.w||1.4)-.04,h=Math.min(1,(D.top||1)-y)-.04;
      // the grille: a dark plate, bars and its rim, bolted at the corners
      mk(0,h/2+.02,w,h,.05,[.07,.075,.09]);for(let i=0;i<7;i++)mk(-w/2+.12+i*(w-.24)/6,h/2+.02,.05,h-.1,.09,[.34,.36,.4]);for(const v of[.06,h-.02])mk(0,v,w,.06,.1,[.34,.36,.4]);
      for(const u of[-1,1])for(const v of[.12,h-.08])mk(u*(w/2-.06),v,.06,.06,.12,[.6,.6,.62])}
    else if(k==='weld'){const w=D.w||2.4;mk(0,1.35,w,2.7,.22,[.3,.3,.33]);
      // weld beads down both jambs and along the head, scorched round them
      for(const s of[-1,1]){mk(s*(w/2-.04),1.3,.1,2.5,.26,[.16,.13,.11]);mk(s*(w/2-.04),1.3,.045,2.46,.29,[.62,.42,.2],[.08,.04,.01])}mk(0,2.62,w-.1,.1,.26,[.16,.13,.11]);mk(0,2.62,w-.14,.045,.29,[.62,.42,.2],[.08,.04,.01]);
      mk(0,.06,w-.1,.08,.26,[.16,.13,.11])}
    else{const c=g.sealed?[.5,.12,.1]:[.36,.3,.16];mk(0,1.35,D.w,2.7,.22,c);mk(0,1.5,D.w*.5,.16,.26,g.sealed?[1,.25,.2]:[1,.7,.2],[.3,.1,.05])}
    if(B&&B.cut&&B.cut.id===D.gate){const c=B.cut,off=c.sd*(vent?.07:.125),at=(u,v,sx,sy,col,em)=>{if(c.ns)rel(D.x+u,y+v,D.z+off,H.q,sx,sy,.02);else rel(D.x+off,y+v,D.z+u,H.q,.02,sy,sx);drawMesh(cube,MM,col,em)};
      for(let i=1;i<c.P.length;i++){const a=c.P[i-1],b=c.P[i],hz=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),L0=c.L[i-1],L1=c.L[i],k2=clamp((c.d-L0)/(L1-L0),0,1);
        for(let j=0;j<8;j++){const u0=(j+.25)/8,u1=(j+.75)/8;if(u1<=k2)continue;const m=(Math.max(u0,k2)+u1)/2,ln=(u1-Math.max(u0,k2))*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.035,hz?.035:ln,[1,.85,.25],[.5,.4,.1])}
        if(k2>0){const m=k2/2,ln=k2*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.06,hz?.06:ln,[1,.5,.15],[1,.45,.1])}}
      {const p=bdCutAt(c,c.d),f=c.on?1+.5*Math.sin(t*40):.5;at(p[0],p[1],.1*f,.1*f,[1,1,.8],[1,.9,.6]);if(c.on)for(let j=0;j<5;j++){const a=(t*13+j*1.7)%1,an=j*2.4+t*3;at(p[0]+Math.cos(an)*a*.35,p[1]-a*.5+Math.sin(an)*a*.15,.025,.025,[1,.8,.4],[1,.7,.3])}}}}}
// on the pilot's own screen of a server-run walk the cut is rebuilt from the server's word, which knows only the lock's square and
// the whole frame: a vent's is its own
{const o=srvCutIn;srvCutIn=function(H,a){const r=o.apply(this,arguments);try{const c=H.bd&&H.bd.cut;if(c&&spkKind(c.D)==='vent'&&c.P!==SPK.vent){const P=SPK.vent,L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    c.P=P;c.L=L;c.len=L[L.length-1];c.t=c.d/c.len*BRD.torchT}}catch(e){lrErr(e)}return r}}
// the crawlspace art: a grille that is still bolted is drawn above, not hanging by a corner; when it is cut it falls out
if(typeof tvPost==='function'){const o=tvPost;tvPost=function(H,rel,t){const P=H&&H.Pl;if(!P||!P.vents||!P.vents.length||!H.gates)return o.apply(this,arguments);
  const X=H._tva||(IW_ART.travFx(H,'',null),H._tva),all=P.vents,keep=[];for(const v of all){const D=P.doors.find(d=>spkKind(d)==='vent'&&d.L&&d.L.b===v.room),g=D&&H.gates[D.gate];if(!g){keep.push(v);continue}
    if(!g.open){X.spkS=X.spkS||{};X.spkS[v.room]=1;continue}if(X.spkS&&X.spkS[v.room]&&X.pop[v.room]==null)X.pop[v.room]=t;keep.push(v)}
  P.vents=keep;try{return o.apply(this,arguments)}finally{P.vents=all}}}
// ---- zero-g on the galaxy server: afloat, the pilot's eye is above the deck on their own screen, but the server (which never floats
// the run's body: 796_zerog.js floats only the walk on its own screen) took it from the deck, so a cut or a shot aimed from afloat
// missed there ("Off the seam" at a welded door in a zero-g compartment). The leader's input now carries how high they float.
{const o=netSend;netSend=function(m){try{if(m&&m.t==='bdu'&&LR&&LR.mirror){const Z=LR.zg;m.zh=Z&&Z.f?bdcR(Z.h||0,100):0}}catch(e){}return o.apply(this,arguments)}}
{const o=srvInput;srvInput=function(R,m){const r=o.apply(this,arguments);try{const H=R&&R.H;if(H&&m&&typeof m.zh==='number')H.srvZh=clamp(m.zh,0,4)}catch(e){lrErr(e)}return r}}
{const o=bdEye;bdEye=function(H){const e=o.apply(this,arguments);if(H&&H.srvZh&&!H.mirror&&!(H.zg&&H.zg.f))e[1]+=H.srvZh;return e}}
// ---- a rival crew leaves a cache it cannot reach (behind a shut welded door or grille) until it is open
function spkShut(H,room){for(const D of H.Pl.doors){if(!D.L||D.L.b!==room||!spkKind(D))continue;const g=D.gate&&H.gates[D.gate];return!!(g&&!g.open)}return false}
{const o=wkRivTick;wkRivTick=function(H,dt){const M=H&&H.mis,C=M&&M.lay&&M.lay.caches;if(!C||!H.Pl||!H.gates)return o.apply(this,arguments);const hid=[];
  for(const c of C)if(c.drop==null&&spkShut(H,c.room)){c.drop=-1;hid.push(c)}try{return o.apply(this,arguments)}finally{for(const c of hid)delete c.drop}}}
// ---- a stowage cache: more personal goods, worth more (made from nothing: the 12 Dec 2026 exception)
{const o=pgCacheAll;pgCacheAll=function(M,ci){const out=o.apply(this,arguments);try{const C=M&&M.lay&&M.lay.caches[ci];if(C&&C.stow){const key=wkTgtKey(M.tgt),r=wkRng('pgstow|'+key+'|'+ci),n=SPK.pgN[0]+(r()<.5?1:0)-out.length;
    for(const e of out)e.v=Math.round(e.v*SPK.pgV/10)*10;
    for(let i=0;i<n;i++){const j=out.length,part=r()<PGD.partP,L=part?PG_PT:PG_TR,k=L[(r()*L.length)|0],sh=pgShape('pgs|'+key+'|'+ci+'|'+j),v=Math.round(PG_IT[k][1]*(.7+.6*r())*(1+.15*(sh[0]*sh[1]-1))*SPK.pgV/10)*10;out.push({id:key+'~'+ci+'~'+j,k,w:sh[0],h:sh[1],v})}}}catch(e){lrErr(e)}return out}}
// the cache's name in its panel
{const DF=BD_WRK.def,o=DF.plan;DF.plan=function(H){const P=o.apply(this,arguments);try{for(const c of H.mis.lay.caches){if(!c.stow)continue;const s=(P.st||[]).find(q=>q.id==='wkc'+c.i);if(s){s.name='Stowage cache';s.sub='sealed until you cut in: F to search'}}}catch(e){lrErr(e)}return P}}
// ---- the playtest menu: a large wreck with sealed stowage and a bolted vent
if(typeof PT_J!=='undefined')PT_J.push(['t_spelunk','Ruins and wrecks','Spelunking: welded stowage and a vent grille','a large wreck, standing by a welded door',()=>{const s0=SPK.stow.A.slice(),c0=WT.force;SPK.stow.A=[1,1];WT.force='all';let m;try{m=ptWreck(1,false)}finally{SPK.stow.A=s0;WT.force=c0}if(m)return m;
  const H=LR;if(!H||!H.Pl)return'No wreck.';const D=H.Pl.doors.find(d=>spkKind(d)==='weld');if(!D)return'This wreck has no stowage.';for(const k in H.gates)if(!spkKind(spkDoor(H,k)))H.gates[k].open=true;H.Pl._nav=null;
  const A=D.A,sd=D.ax==='n'||D.ax==='s'?0:(D.x<=(A.x0+A.x1)/2?1:-1);H.x=D.x+sd*5;H.z=D.z;H.y=A.y||0;H.room=A.id;ptFace(H,D.x,D.z);return''}]);
// ---- the storyline: the wreck-boarding step says how to get into what is sealed
{const o=A2_HOW.iii_board;A2_HOW.iii_board=P=>{const r=o(P);try{r[0]+=' Welded doors (no lock) and bolted vent grilles hide sealed stowage and crawlspaces with richer caches: T draws the seam cutter, right mouse scans, hold fire on the seams.'}catch(e){}return r}}
