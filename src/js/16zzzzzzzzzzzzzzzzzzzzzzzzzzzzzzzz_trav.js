//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_trav.js
// ============================================================ wreck traversal, stage A (the user, 7 Dec 2026)
// Contextual moves (no free jump): vault waist-high debris (Space facing a marked edge); climb collapsed decks (a steep slope of wreckage
// up or down a deck); crawl through a crawlspace (forced crouch, slower; a cache waits in there sometimes); drop down a deck hole (one
// way, to the deck below). Seeded per site in wrecks and ruins; a little in boardings (a buckled bulkhead to vault, now and then).
// The AI: guards, scavengers, rivals and your soldiers climb the slopes, crawl the crawlspaces and clamber over debris (slower; the
// art gets each one's state); nobody but a pilot takes a deck hole (it is one way). A deck hole is sometimes a ladder shaft
// (half of them, seeded): the same hole with a ladder up its ledge, so a pilot can climb it both ways (Space at its foot or at the
// top); the AI takes the collapsed deck beside it. UNTUNED: WT.
// Hooks for Fable: the plan's P.vaults [{room,x0,x1,z0,z1,y,h,ax}] (the debris line: its marked edge both sides), climb rooms
// (layout rooms with climb:1, a steep slope from the stair data), deck holes (rooms with drop:{y0,y1,c}; P.drops), crawlspaces (rooms
// with crawl:1, 1.1 m high); IW_ART.travFx(H,ev,info) on 'vault', 'drop', 'crawl' (in), 'climb' (on the slope); each unit's .trav
// ('vault'|'climb'|'crawl'|null) and the pilot's H.trav ('vault'|'climb'|'crawl'|'ladder') for the animations.
// Ladders: P.drops entries with ladder:1 and lad {x,z (the ledge's edge, where the rungs are),up (+1/-1: the ledge's side along z)};
// IW_ART.travFx(H,'ladder',{up,room}); H.lad {x,z0,z1,y0,y1,t0,dur,up} while climbing. Vent grilles: P.vents [{x,z,y,ax,w,room}]
// (each crawlspace's mouth: draw a grille knocked out of its frame).
const WT={force:null,ladP:.5,ladT:1.5,ladR:1.4,climb:{S:.35,L:.8,A:1},drop:{L:.6,A:.75},crawl:{L:.6,A:.8},vault:{S:.35,L:.5,A:.6},bdVault:.3,vaultT:.7,vaultR:1.5,dropHurt:6,crawlSpd:.55};
function wtRng(t,k){return wkRng('trav|'+k+'|'+wkTgtKey(t))}
// ---- the route of a wreck or ruin: a collapsed deck to climb (and beside it, sometimes, a deck hole down), a crawlspace off a room
function wtTravSeq(seq,t,sz){const r=wtRng(t,'seq'),N=seq.length,F=!!WT.force;if(N<3)return;
  if(F||r()<(WT.climb[sz]||0)){const k=2+Math.floor(r()*Math.max(1,N-2)),q=seq[Math.min(k,N-1)],rise=(r()<.5?1:-1)*(typeof BDECK!=='undefined'?BDECK.rise:4.5),wide=Math.min(seq[Math.min(k,N-1)-1].hw,q.hw)>=7,
      c={id:'climb',name:rise>0?'Collapsed deck (up)':'Collapsed deck (down)',use:'store',hw:2.6,len:6,h:3.6,gw:0,stair:rise,climb:1,door:null};
    // a deck hole beside it, the quick way down (only where the decks beside are wide enough for it)
    if(F||r()<(WT.drop[sz]||0)){const lad=WT.force?WT.force==='ladder':r()<WT.ladP;c.lift={drop:1,ladder:lad?1:0,w:3,side:1,name:lad?'Ladder shaft':'Deck hole'};const pv=seq[Math.min(k,N-1)-1];pv.hw=Math.max(pv.hw,7.2);q.hw=Math.max(q.hw,7.2)}
    seq.splice(Math.min(k,N-1),0,c)}
  if(F||r()<(WT.crawl[sz]||0)){const mids=seq.map((q,i)=>i).filter(i=>i>0&&!seq[i].stair&&!seq[i].obj&&!seq[i].par&&seq[i].len>=10);if(mids.length){const i=mids[Math.floor(r()*mids.length)],P=seq[i];
      seq.splice(i+1,0,{id:'crawl',name:'Crawlspace',use:'store',par:P.id,dir:r()<.5?-1:1,at:.5,ww:7,len:Math.min(6,P.len-2),h:1.1,gw:0,crawl:1,door:null})}}
  // debris across a compartment: the rooms that get it (the line is drawn once the strip is laid)
  for(let i=1;i<seq.length;i++){const q=seq[i];if(q.par||q.stair||q.obj||q.crawl)continue;if(F||r()<(WT.vault[sz]||0))q.vault=1}}
function wtTravLay(L,t,sz){const by={};for(const r of L.rooms)by[r.id]=r;
  // the crawlspace's doorway is low (1 m)
  for(const d of L.doors){const B=by[d.b];if(B&&B.crawl){d.top=1;d.w=1.4}}
  // the debris lines: across the room, a third of the way in from its entry (crates out of the way)
  L.vaults=[];wtVaultLines(L)}
function wtVaultLines(L){L.vaults=L.vaults||[];for(const r of L.rooms){if(!r.vault||r.par||r.stair)continue;const z=+(r.z1-(r.z1-r.z0)*.38).toFixed(2);L.vaults.push({room:r.id,x0:r.x0+.25,x1:r.x1-.25,z0:z-.35,z1:z+.35,y:r.y||0,h:1.1,ax:'x'});
    L.crates=(L.crates||[]).filter(c=>!(c[0]>r.x0&&c[0]<r.x1&&Math.abs(c[1]-z)<c[3]/2+1.2));L.props=(L.props||[]).filter(p=>!(p[1]>r.x0&&p[1]<r.x1&&Math.abs(p[2]-z)<1.4))}}
// the vault flag must survive the strip: carried from the seq into the rooms
{const o=bdLayStrip;bdLayStrip=function(L,seed){const out=o.apply(this,arguments);try{if(L&&L.seq)for(const q of L.seq){const r=out.rooms.find(x=>x.id===q.id);if(!r)continue;if(q.vault)r.vault=1;if(q.climb)r.climb=1;if(q.crawl)r.crawl=1}}catch(e){lrErr(e)}return out}}
// after the caches are placed: one waits in the crawlspace (moved there: the same goods, nothing made)
function wtTravAfter(L,t){const cr=L.rooms.find(r=>r.crawl);if(!cr||!L.caches||!L.caches.length)return;
  // nothing in the crawlspace's mouth: a cache in the room it opens off, by its doorway, goes to the room's other side
  {const P=L.rooms.find(r=>r.id===cr.par),D=L.doors.find(d=>d.b===cr.id);if(P&&D){const east=cr.x0>=P.x1-.1,dx=east?P.x1:P.x0;for(const c of L.caches)if(c.room===P.id&&!c.last&&Math.abs(c.z-D.c)<2.6&&Math.abs(c.x-dx)<3.2)c.x=east?P.x0+1.6:P.x1-1.6}}const c=L.caches.find(c=>!c.last);if(!c)return;c.room=cr.id;c.x=(cr.x0+cr.x1)/2;c.z=(cr.z0+cr.z1)/2}
// ---- boardings: now and then a buckled bulkhead across a compartment (random layouts only)
{const o=bdLayRandom;bdLayRandom=function(M){const L=o.apply(this,arguments);try{const r=cvBrRng((L.seed||1)*13+5);if(r()<WT.bdVault){const C=L.rooms.filter(q=>!q.par&&!q.stair&&!q.turn&&!q.lift&&q.id!=='bay'&&L.obj.room!==q.id&&q.id!==L.rooms[0].id&&(q.z1-q.z0)>=12&&!q.craft);if(C.length){C[Math.floor(r()*C.length)].vault=1;wtVaultLines(L)}}}catch(e){lrErr(e)}return L}}
// ---- the plan: the debris (cover for shots and a stand-in to see; not solid for paths), the deck hole's floors
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{wtPlan(P,P.lay)}catch(e){lrErr(e)}return P}}
function wtPlan(P,L){if(!L)return;const b=LRM.body;P.vaults=(L.vaults||[]).map(v=>Object.assign({},v));
  for(const v of P.vaults){(P.cover=P.cover||[]).push({x:(v.x0+v.x1)/2,z:(v.z0+v.z1)/2,hw:(v.x1-v.x0)/2,hd:(v.z1-v.z0)/2,h:v.h,y:v.y});if(!(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.travArt))(P.cv=P.cv||[]).push([(v.x0+v.x1)/2,(v.z0+v.z1)/2,v.x1-v.x0,v.z1-v.z0,v.h,v.y])}
  P.drops=[];for(const r of L.rooms){if(!r.drop)continue;const d=r.drop,hi=Math.max(d.y0,d.y1),lo=Math.min(d.y0,d.y1),D=L.doors.find(x=>(x.b===r.id||x.a===r.id)&&(L.rooms.find(o=>o.id===(x.a===r.id?x.b:x.a))||{}).y===hi);
    // the ledge by the high deck's door, then the hole: the floor of the deck below
    const nearHi=D&&L.rooms.find(o=>o.id===(D.a===r.id?D.b:D.a)),hiAtZ1=nearHi&&nearHi.z0>=r.z1-1.2,lz0=hiAtZ1?r.z1-1.6:r.z0,lz1=hiAtZ1?r.z1:r.z0+1.6;
    P.zone(r.id,r.x0+b,r.x1-b,lz0+(hiAtZ1?0:b),lz1-(hiAtZ1?b:0),hi);P.zone(r.id,r.x0+b,r.x1-b,(hiAtZ1?r.z0+b:lz1),(hiAtZ1?lz0:r.z1-b),lo);const q={room:r.id,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,hi,lo,lz0,lz1};if(d.ladder){q.ladder=1;q.lad={x:d.c,z:hiAtZ1?lz0:lz1,up:hiAtZ1?1:-1}}P.drops.push(q)}
  P.crawls=L.rooms.filter(r=>r.crawl).map(r=>r.id);
  // the crawlspace's mouth: a vent grille (knocked out) for the art
  P.vents=(P.doors||[]).filter(D=>D.L&&P.crawls.includes(D.L.b)).map(D=>({x:D.x,z:D.z,y:D.y||0,ax:D.ax,w:D.w,room:D.L.b}));P.climbs=L.rooms.filter(r=>r.climb).map(r=>r.id)}
// the AI never takes a deck hole (one way)
// the AI paths over the debris (it clambers, slower): the debris's cover is no wall to the nav grid
{const o=bdNav;bdNav=function(H){const N=o.apply(this,arguments);try{const Vs=H.Pl.vaults;if(Vs&&Vs.length&&!N.wtVlt){N.wtVlt=1;const r=BD_NAV.r;for(const v of Vs)for(let j=0;j<N.nz;j++)for(let i=0;i<N.nx;i++){const x=N.x0+i*N.c,z=N.z0+j*N.c;if(x<v.x0+r||x>v.x1-r||z<v.z0-r-.4||z>v.z1+r+.4)continue;if(lrFloorAt(H.Pl,x,z,v.y)){N.raw[j*N.nx+i]=1;N.ok[j*N.nx+i]=1}}}}catch(e){lrErr(e)}return N}}
{const o=bdNav;bdNav=function(H){const N=o.apply(this,arguments);try{const Ds=H.Pl.drops;if(Ds&&Ds.length&&!N.wtDrop){N.wtDrop=1;N.ok=N.ok.slice();for(const f of Ds)for(let j=0;j<N.nz;j++)for(let i=0;i<N.nx;i++){const x=N.x0+i*N.c,z=N.z0+j*N.c;if(x>f.x0-.3&&x<f.x1+.3&&z>f.z0-.3&&z<f.z1+.3)N.ok[j*N.nx+i]=0}}}catch(e){lrErr(e)}return N}}
// ---- the pilot: blocked by the debris, over it with Space; down a deck hole by walking off the ledge
function wtInVault(Pl,x,z,y){for(const v of Pl.vaults||[])if(x>v.x0-.3&&x<v.x1+.3&&z>v.z0-.3&&z<v.z1+.3&&Math.abs((y||0)-v.y)<.6)return v;return null}
// (the debris blocks the pilot's own steps only: the reach checks and paths treat it as passable, since Space gets you over)
{const o=lrTry;lrTry=function(H,x,z){if(H&&(H.vlt||H.lad))return false;if(H&&H.Pl&&H.Pl.vaults&&H.Pl.vaults.length&&wtInVault(H.Pl,x,z,H.y)&&!wtInVault(H.Pl,H.x,H.z,H.y))return false;const r=o.apply(this,arguments);if(r||!H||!H.Pl||!H.Pl.drops||!H.Pl.drops.length)return r;try{for(const d of H.Pl.drops){if(x<d.x0||x>d.x1||z<d.z0||z>d.z1)continue;if(Math.abs((H.y||0)-d.hi)>.6)continue;const f=lrFloorAt(H.Pl,x,z,d.lo);if(!f||Math.abs(f.y-d.lo)>.05)continue;
      // off the edge: down to the deck below
      H.x=x;H.z=z;H.y=d.lo;H.room=f.room;if(H.bd){H.bd.hurt=W.t;H.bd.lastHurt=W.t;try{bdHurtMe(H,WT.dropHurt)}catch(e){}H.bd.shoveT=W.t;H.bd.shoveK=.5;H.bd.shoveDir=H.yaw}bdSnd('door',.5);wtFx(H,'drop',{room:d.room});return true}}catch(e){lrErr(e)}return r}}
function wtFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.travFx)IW_ART.travFx(H,ev,info)}catch(e){lrErr(e)}}
function wtVaultNear(H){const fx=Math.sin(H.yaw),fz=Math.cos(H.yaw);let best=null,bd=WT.vaultR;for(const v of H.Pl.vaults||[]){if(Math.abs((H.y||0)-v.y)>.6)continue;const cz=(v.z0+v.z1)/2;if(H.x<v.x0||H.x>v.x1)continue;const d=Math.abs(H.z-cz)-(v.z1-v.z0)/2;if(d>bd)continue;
    const toward=Math.sign(cz-H.z);if(fz*toward<.35)continue;best=v;bd=d}return best}
function wtVault(H){const v=wtVaultNear(H);if(!v)return false;const cz=(v.z0+v.z1)/2,sd=Math.sign(cz-H.z)||1,tz=cz+sd*((v.z1-v.z0)/2+.7);if(!lrFloorAt(H.Pl,H.x,tz,H.y))return false;H.vlt={x0:H.x,z0:H.z,x1:H.x,z1:tz,y:H.y,t0:W.t,dur:WT.vaultT,h:v.h};H.trav='vault';bdSnd('swapIn',.4);wtFx(H,'vault',{v});return true}
// ---- a ladder shaft: a deck hole with a ladder up its ledge. Space at its foot (facing the ledge) climbs up; Space on the ledge
// (facing the hole) climbs down. Walking off the ledge still drops you (a jolt). The AI takes the collapsed deck beside it instead.
function wtLadderNear(H){const fz=Math.cos(H.yaw);for(const d of H.Pl.drops||[]){if(!d.lad||H.x<d.x0+.3||H.x>d.x1-.3)continue;const L=d.lad,dz=H.z-L.z;if(Math.abs(dz)>WT.ladR)continue;
    // the ledge side is +up along z from the edge
    if(Math.abs((H.y||0)-d.lo)<.6&&Math.sign(dz)===-L.up&&fz*L.up>.35)return{d,up:true};
    if(Math.abs((H.y||0)-d.hi)<.6&&Math.sign(dz)===L.up&&fz*-L.up>.35)return{d,up:false}}return null}
function wtLadder(H){const n=wtLadderNear(H);if(!n)return false;const d=n.d,L=d.lad,x=clamp(H.x,d.x0+.6,d.x1-.6);
  H.lad=n.up?{x,z0:L.z-L.up*.45,z1:L.z+L.up*.9,y0:d.lo,y1:d.hi,t0:W.t,dur:WT.ladT,up:1}:{x,z0:L.z+L.up*.9,z1:L.z-L.up*.6,y0:d.hi,y1:d.lo,t0:W.t,dur:WT.ladT*.8,up:0};
  H.x=x;H.trav='ladder';bdSnd('swapIn',.3);wtFx(H,'ladder',{up:n.up,room:d.room});return true}
function wtLadTick(H){const V=H.lad;if(!V)return;const u=clamp((W.t-V.t0)/V.dur,0,1);
  // up: climb the rungs at the edge, then step onto the ledge; down: step off the ledge, then down the rungs
  if(V.up){const a=clamp(u/.8,0,1);H.y=V.y0+(V.y1-V.y0)*a;H.z=u<.8?V.z0:V.z0+(V.z1-V.z0)*(u-.8)/.2}else{const a=clamp((u-.2)/.8,0,1);H.z=u<.2?V.z0+(V.z1-V.z0)*u/.2*.5:V.z0+(V.z1-V.z0)*(.5+.5*a);H.y=V.y0+(V.y1-V.y0)*a}
  H.x=V.x;if(u>=1){H.y=V.y1;H.z=V.z1;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;H.lad=null;H.trav=null}}
function wtTick(H){const B=H.bd;if(!B||!H.Pl)return;const Pl=H.Pl,t=W.t;
  wtLadTick(H);
  // the vault itself: up and over, then on your feet
  if(H.vlt){const V=H.vlt,u=clamp((t-V.t0)/V.dur,0,1);H.x=V.x0+(V.x1-V.x0)*u;H.z=V.z0+(V.z1-V.z0)*u;H.y=V.y+Math.sin(Math.PI*u)*(V.h*.55);if(u>=1){H.y=V.y;H.vlt=null;H.trav=null}}
  // a crawlspace: down on your hands and knees (crouched, slow) while you are in it
  const room=bdRoomAt(H,H.x,H.z),inCrawl=(Pl.crawls||[]).includes(room);H.keys=H.keys||{};if(inCrawl){if(!H.wtCr){H.wtCr=1;wtFx(H,'crawl',{room})}H.keys.KeyC=true;H.trav='crawl'}else if(H.wtCr){H.wtCr=0;H.keys.KeyC=false;if(H.trav==='crawl')H.trav=null}
  if(!H.vlt&&!H.lad&&H.trav!=='crawl')H.trav=(Pl.climbs||[]).includes(room)?'climb':null;
  // everyone else: their state for the art, and slower over debris, in a crawlspace, on a slope
  for(const u of B.foes.concat(B.allies)){if(!u||u.dead)continue;const r=bdRoomAt(H,u.x,u.z);u.trav=wtInVault(Pl,u.x,u.z,u.y)?'vault':(Pl.crawls||[]).includes(r)?'crawl':(Pl.climbs||[]).includes(r)?'climb':null;if(u.trav==='crawl')u.crouch=1;if(u.n)u.n.trav=u.trav}}
{const o=bdTick;bdTick=function(H){const r=o.apply(this,arguments);try{if(H&&H.bd)wtTick(H)}catch(e){lrErr(e)}return r}}
// slower over debris, crawling and on a slope (the AI's walk)
{const o=bdWalk;bdWalk=function(H,u,x,z,spd,dt,thru){const k=u&&u.trav==='crawl'?WT.crawlSpd:u&&(u.trav==='vault'||u.trav==='climb')?.7:1;return o.call(this,H,u,x,z,spd*k,dt,thru)}}
// Space, facing marked debris close by: over it
for(const ST of[BD_SHIP,BD_WRK]){const d=ST.def,o=d.onKey;d.onKey=function(H,c){if(c==='Space'&&H.bd&&!H.bd.down&&!H.vlt&&!H.lad&&H.Pl&&!(H.brc&&H.brc.s!=='done')){if(H.Pl.vaults&&H.Pl.vaults.length&&wtVault(H))return;if(H.Pl.drops&&H.Pl.drops.length&&wtLadder(H))return}return o.apply(this,arguments)}}
// the prompt, and the deck-hole ledge
for(const ST of[BD_SHIP,BD_WRK]){const d=ST.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{if(H.panel)return r;let m='';const ln=!H.vlt&&!H.lad&&wtLadderNear(H);if(!H.vlt&&!H.lad&&wtVaultNear(H))m='SPACE · vault over';else if(ln)m=ln.up?'SPACE · climb the ladder':'SPACE · climb down the ladder';else if(H.lad)m='Climbing';else if(H.trav==='crawl')m='Crawling';else{for(const dd of H.Pl.drops||[])if(H.x>dd.x0&&H.x<dd.x1&&H.z>dd.z0&&H.z<dd.z1&&Math.abs((H.y||0)-dd.hi)<.6){m=dd.lad?'A ladder shaft: SPACE at the ladder to climb down, or walk off the edge to drop':'A deck hole: walk off the edge to drop (one way)';break}}
      if(m){c.textAlign='center';c.font=`600 13px ${SF}`;c.fillStyle='#f0d28c';c.fillText(m,VW/2,VH*.62)}}catch(e){}return r}}
// wrecks: everyone on the floor under them (the decks), as aboard a ship
{const d=BD_WRK.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(typeof bdDeckTick==='function'&&H.bd)bdDeckTick(H,dt,!!H.mirror)}catch(e){lrErr(e)}return r}}
// ---- the playtest menu: a large wreck at each move
if(typeof PT_J!=='undefined'){const wt=(what,lab,f)=>PT_J.push(['t_'+what,'Ruins and wrecks','Traversal: '+lab,'a large wreck, standing at it',()=>{WT.force=what==='ladder'?'ladder':what==='drop'?'hole':'all';let m;try{m=ptWreck(1,false)}finally{WT.force=null}if(m)return m;const H=LR;if(!H||!H.Pl)return'No wreck.';for(const k in H.gates||{})H.gates[k].open=true;H.Pl._nav=null;return f(H)||''}]);
  wt('vault','vault the debris (Space)',H=>{const v=(H.Pl.vaults||[])[0];if(!v)return'This wreck has no debris line.';H.x=(v.x0+v.x1)/2;H.z=v.z1+1.2;H.y=v.y;H.room=v.room;ptFace(H,H.x,v.z0-2)});
  wt('climb','climb a collapsed deck',H=>{const r=H.Pl.lay.rooms.find(q=>q.climb);if(!r)return'This wreck has no collapsed deck.';const D=H.Pl.doors.find(d=>d.B&&d.B.id===r.id&&d.A&&!d.A.par),A=D&&D.A,sd=D&&Math.sign(D.z-(A.z0+A.z1)/2)||-1;H.x=D?D.x:(r.x0+r.x1)/2;H.z=D?D.z-sd*1.2:r.z1+1.2;H.y=A?(A.y||0):bdFY0(H,H.x,H.z);H.room=A?A.id:bdRoomAt(H,H.x,H.z);H.trDir=sd;ptFace(H,H.x,H.z+sd*6)});
  wt('crawl','crawl into a crawlspace',H=>{const r=H.Pl.lay.rooms.find(q=>q.crawl);if(!r)return'This wreck has no crawlspace.';const P=H.Pl.rooms[r.par],sd=r.x0>P.x1-.1?1:-1,x=sd>0?P.x1-1.4:P.x0+1.4,z=(r.z0+r.z1)/2;H.x=x;H.z=z;H.y=P.y||0;H.room=r.par;ptFace(H,x+sd*4,z)});
  wt('drop','drop down a deck hole',H=>{const d=(H.Pl.drops||[]).find(d=>!d.ladder);if(!d)return'This wreck has no deck hole.';H.x=(d.x0+d.x1)/2;H.z=(d.lz0+d.lz1)/2;H.y=d.hi;H.room=d.room;ptFace(H,H.x,(d.lz0+d.lz1)/2<(d.z0+d.z1)/2?d.z1:d.z0)})
  wt('ladder','climb a ladder shaft (Space at its foot)',H=>{const d=(H.Pl.drops||[]).find(d=>d.ladder);if(!d)return'This wreck has no ladder shaft.';const L=d.lad;H.x=L.x;H.z=L.z-L.up*.8;H.y=d.lo;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);H.room=f?f.room:d.room;ptFace(H,H.x,L.z+L.up*3)})}
// the geometry audit's stand-in blocks (iwAutoSolid, 'a') never go on a collapsed deck or in its doorways: the slope's art reaches
// into them (a step under the doorway), and the blocks shut the way. For Fable: the slope's mesh should keep clear of its doorways.
{const o=iwAutoSolid;iwAutoSolid=function(H){const n=o.apply(this,arguments);try{const L=H.Pl&&H.Pl.lay;if(L&&L.rooms){const C=L.rooms.filter(r=>r.climb),V=H.Pl.vaults||[];if(C.length||V.length){const k0=H.Pl.sol.length;H.Pl.sol=H.Pl.sol.filter(q=>!(q[5]==='a'&&(C.some(r=>q[0]>r.x0-.8&&q[0]<r.x1+.8&&q[1]>r.z0-1.2&&q[1]<r.z1+1.2)||V.some(v=>q[0]>v.x0-.3&&q[0]<v.x1+.3&&q[1]>v.z0-.6&&q[1]<v.z1+.6))));if(H.Pl.sol.length!==k0)H.Pl._nav=null}}}catch(e){lrErr(e)}return n}}
