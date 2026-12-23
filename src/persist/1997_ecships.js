//@src persist/1997_ecships.js
// ============================================================ the economy ships: Salvage ship, Bulk Freighter, Mining barge (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "What vessels are we missing for economy" ... "Bulk Freighter is a great idea. Its 4 drones would be the heaviest drones in game" ...
// "ok approved all econ ships". The agreed numbers are in PLANETFALL_DESIGN.md, "Economy ships in the game".
//  - Three classes, each with a hull for Halcyon, Varkesh, Ostrova and the Freehold line (none for the Unbound or the Brood):
//    salvor (Skua, Pincer, Reliquary, Gleaner), bulkfr (Roc, Stronghold, Megalith, Overland), mbarge (Skimmer, Anvil, Crucible, Sluice).
//  - Sold for credits at the powers' stations, the freeports and a pilot's own Station. Stats are exact at grade 1: no faction trait.
//  - This file: the models put in the game's pack, the classes, prices, gates, guard drones, point defense, and the drawing of the
//    parts that move (salvage arms) or leave the ship (drones on their racks). 2000 on hold what each ship does.
const ECX={bandHaul:['bulkfr'],
  k:{salvor:{name:'Salvage ship',hull:700,shield:350,spd:150,R:35,hold:160,turn:1.35,acc:.75,agile:.62,price:22000,rating:5,gk:1.5,w:['gun'],u:['land','scanner','dronec'],pd:0,big:0,
      names:{halcyon:'Skua',varkesh:'Pincer',ostrova:'Reliquary',freehold:'Gleaner'},mdl:{halcyon:'skua',varkesh:'pincer',ostrova:'reliquary',freehold:'gleaner'},
      desc:'Takes wrecks apart. A salvage laser, two arms and four tractor beams recover everything in a wreck, its core included. 160 t hold, one light gun, 4 guard drones.'},
    bulkfr:{name:'Bulk Freighter',hull:2000,shield:700,spd:100,R:80,hold:1000,turn:.62,acc:.42,agile:.34,price:90000,plv:10,gk:5,w:[],u:['scanner','dronec'],pd:2,big:1,
      names:{halcyon:'Roc',varkesh:'Stronghold',ostrova:'Megalith',freehold:'Overland'},mdl:{halcyon:'roc',varkesh:'stronghold',ostrova:'megalith',freehold:'overland'},
      desc:'1,000 t hold, by far the most of any ship. Slow, no guns: two point-defense turrets and 4 super-heavy guard drones. It can be boarded and taken. It can\'t land.'},
    mbarge:{name:'Mining barge',hull:1700,shield:600,spd:95,R:90,hold:500,turn:.58,acc:.4,agile:.32,price:75000,plv:9,gk:4,w:[],u:['scanner','dronec'],pd:2,big:1,
      names:{halcyon:'Skimmer',varkesh:'Anvil',ostrova:'Crucible',freehold:'Sluice'},mdl:{halcyon:'skimmer',varkesh:'anvil',ostrova:'crucible',freehold:'sluice'},
      desc:'A base for miners. Two landing pads, 4 mining drones, 4 cargo drones that carry ore to a base, a refinery for plate and conduit, 4 heavy guard drones and two point-defense turrets. 500 t hold. It can\'t land.'}},
  pd:{rng:700,cd:.5,p:.6}};
const ECB={join:0,err:0,on:0,ready:false};
function ecErr(e){if(!ECB.err++)console.error(e)}
function ecSpec(cls){return hasOwnK(ECX.k,cls)?ECX.k[cls]:null}
function ecBig(cls){const D=ecSpec(cls);return!!(D&&D.big)}

// ---- the models join the game's pack (as the Queen's do, 924_queenmdl.js): dz_<ship> the whole ship at rest (yards, hangars, wrecks, far
// away), dz_<ship>~b the hull alone, dz_<ship>~<part> each arm piece about its own pivot, dz_<ship>~<g|c|m> its guard, cargo and mining drones
function ecRest(X,q,by){const M=gbIdent(new Float32Array(16)),A=new Float32Array(16);const chain=[];for(let p=q;p;p=by[p.p])chain.unshift(p);
  for(const p of chain)mMul(M,M,ecLocal(p,0,A));return M}
// a part's own matrix at t (0 folded, 1 out), about its pivot, in its parent's frame
const _ecR=new Float32Array(16);
function ecLocal(p,t,o){gbIdent(o);for(const m of p.m||[]){const a=m[m.length-2],b=m[m.length-1],k=gbEase(clamp((t-a)/(b-a),0,1));if(m[0]!=='r')continue;gbAbout(gbRot(_ecR,m[1],(m[2]+(m[3]-m[2])*k)*Math.PI/180),p.v);mMul(o,o,_ecR)}return o}
function ecJoin(buf){const src=new Uint8Array(buf),old=new Uint8Array(MDL.b),out=[];let at=(old.length+3)&~3;const base=at;
  const add=(name,I,M)=>{M.o=at;MDL.i[name]=M;out.push([at,I]);at+=I.length+(I.length&3?4-(I.length&3):0)};
  const cut=(o,k)=>({P:new Int16Array(buf,o,k*9),c:src.subarray(o+k*18,o+k*20),k});
  const raw=(o,k)=>src.subarray(o,o+k*20);
  for(const key in ECM_IDX){const X=ECM_IDX[key],by={};for(const p of X.p)by[p.n]=p;const nm='dz_'+key,ship={k:'ship',s:1,e:X.e,ex:1,g:X.g||[],tp:[],top:X.top};
    if(X.lz)ship.ml=[X.lz];if(!ship.g.length)ship.g=[[0,0,.9]];
    add(nm+'~b',raw(X.o,X.k),{...ship,n:X.k});
    // the whole ship: the hull and every part where it rests
    const L=[[cut(X.o,X.k),null,null]];
    for(const p of X.p){if(p.d){const D=ECM_DR[p.d];L.push([cut(D.o,D.k),p.v,p.s])}else L.push([cut(p.o,p.k),p,'m'])}
    let n=0;for(const l of L)n+=l[0].k;const P=new Int16Array(n*9),C=new Uint8Array(n*2),q16=v=>Math.max(-32767,Math.min(32767,Math.round(v)));let i=0;
    for(const[c,v,s]of L){const m=s==='m'?ecRest(X,v,by):null,N=c.k*3;for(let j=0;j<N;j++){let x=c.P[j*3],y=c.P[j*3+1],z=c.P[j*3+2];
        if(m){x+=v.v[0]*32767;y+=v.v[1]*32767;z+=v.v[2]*32767;const a=m[0]*x+m[4]*y+m[8]*z+m[12]*32767,b=m[1]*x+m[5]*y+m[9]*z+m[13]*32767,d=m[2]*x+m[6]*y+m[10]*z+m[14]*32767;x=a;y=b;z=d}
        else if(v){x=x*s+v[0]*32767;y=y*s+v[1]*32767;z=z*s+v[2]*32767}
        P[i*9+j*3]=q16(x);P[i*9+j*3+1]=q16(y);P[i*9+j*3+2]=q16(z)}
      C.set(c.c.subarray(0,c.k),i);C.set(c.c.subarray(c.k,c.k*2),n+i);i+=c.k}
    const W_=new Uint8Array(n*20);W_.set(new Uint8Array(P.buffer),0);W_.set(C,n*18);add(nm,W_,{...ship,n});
    const seen={};for(const p of X.p){if(p.d){const t=p.n[0];if(seen[t])continue;seen[t]=1;const D=ECM_DR[p.d];add(nm+'~'+t,raw(D.o,D.k),{k:'ship',s:1,e:[[0,0,-.9,.16]],ex:1,g:[[0,0,.95]],ml:[[0,0,.95]],tp:[],top:.5,n:D.k})}
      else add(nm+'~'+p.n,raw(p.o,p.k),{k:'ship',s:1,e:[],ex:1,g:[],tp:[],top:.2,n:p.k})}}
  add('cvp_salvage',raw(ECM_POD.o,ECM_POD.n),{c:ECM_POD.c,h:ECM_POD.h,n:ECM_POD.n,k:'base',s:1,e:[],tp:[],top:ECM_POD.top});
  const u=new Uint8Array(at);u.set(old,0);for(const[o,I]of out)u.set(I,o);MDL.b=u.buffer;for(const k in MESH)if(/salvor|bulkfr|mbarge|salvage/.test(k))delete MESH[k];ECB.ready=true;ECB.bytes=at-base}
(async()=>{try{if(typeof DecompressionStream==='undefined'||typeof atob==='undefined'||typeof document==='undefined'||!document.getElementById('mdlbin'))return;
  const bin=atob(ECM_GZ),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const buf=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  let n=0;const go=()=>{try{if(MDL.ready&&(QMDL.ready||QMDL.err||n>200))ecJoin(buf);else if(n++<1200)setTimeout(go,50)}catch(e){ecErr(e)}};go()}catch(e){ecErr(e)}})();

// ---- the classes
for(const cls in ECX.k){const D=ECX.k[cls];
  CLASSES[cls]={name:D.name,hull:D.hull/2,shield:D.shield/(172*SHK.k),speed:D.spd/(285*SPEED_K),turn:D.turn,weapon:.42,cargo:D.hold,drill:0,radius:D.R,rack:0,boost:.9,agile:D.agile,acc:D.acc,drones:4,desc:D.desc};
  for(const f in D.names){FACTIONS[f].hulls[cls]=D.names[f];if(FAC_MDL[f])FAC_MDL[f][cls]='dz_'+D.mdl[f]}
  FH.mdl[cls]='dz_'+D.mdl.freehold;PIRATE.hulls[cls]=D.names.freehold;FAC_MDL.pirate[cls]='dz_'+D.mdl.freehold;CZ_CLS.add(cls);
  // the pieces drawn on their own, under the class's name with a ~
  for(const f in D.mdl){const X=ECM_IDX[D.mdl[f]],T=new Set(['b']);for(const p of X.p)T.add(p.d?p.n[0]:p.n);for(const t of T){const k=cls+'~'+t;FAC_MDL[f][k]='dz_'+D.mdl[f]+'~'+t;if(f==='freehold')FAC_MDL.pirate[k]=FAC_MDL[f][k];CZ_CLS.add(k)}}
  HULL_COST[cls]=cls==='salvor'?{plate:26,wire:14,coil:6,lattice:1}:cls==='bulkfr'?{plate:120,wire:46,coil:20,lattice:4,drone:4}:{plate:100,wire:44,coil:24,lattice:4};
  HULL_SLOTS[cls]={w:D.w.slice(),u:D.u.slice()};CLS_POW[cls]=D.big?1.2:.8;PX_BIG.add(cls);
  CK_CLS[cls]={...CK_CLS[cls==='salvor'?'dredger':'bulker']};if(cls==='salvor'){CK_CLS[cls].panels=['drones','vitals','speed','cargo'];CK_CLS[cls].ops='SALVAGE'}
  HULL_PRICE_SET[cls]=D.price/HULL_K;HULL_RATING[cls]=D.rating||1;YARD_IDS.push(cls)}
YARD_CAT.splice(YARD_CAT.findIndex(c=>c[0]==='haulers')+1,0,['heavyind','Salvage, freighters and barges',Object.keys(ECX.k)]);
for(const cls of['bulkfr'])HAUL_FEE[cls]=.01;
{const o=designOf;designOf=function(fac,cls){if(typeof cls==='string'&&cls.includes('~')&&fac==='freehold'){const m=FAC_MDL.freehold[cls];return m?{m}:null}
  const d=o.apply(this,arguments);if(d&&fac==='freehold'&&ecSpec(cls)&&!d.ec){const D=ecSpec(cls),e={m:d.m,name:D.names.freehold,w:D.w.slice(),u:D.u.slice(),txt:'',ec:1};return e}return d}}
// exact at grade 1: no faction trait, design line or brand trait on top; the systems' grades raise them as any hull's
{const o=shipStatsBase;shipStatsBase=function(fac,cls,T){return ecSpec(cls)?o.call(this,null,cls,T):o.apply(this,arguments)}}

// a neutral pilot's ship reads by its kind (hullName had no name for a side without a hull list)
{const o=hullName;hullName=function(side,cls){const n=o.apply(this,arguments),D=n===cls&&ecSpec(cls);return D?D.name:n}}

// ---- who may buy one: Contractor Rating for the Salvage ship, Pilot level for the two big ones (no gate at your own yard, as for any hull)
function ecPlv(P){return(pxOf(P)||{}).plv||1}
function ecGate(P,k){const D=ecSpec(k);return!!D&&!!D.plv&&!(S.unb||S.training)&&!oyYard(P)&&ecPlv(P)<D.plv}
{const o=hullRatingOK;hullRatingOK=function(P,k){if(ecGate(P,k))return false;return o.apply(this,arguments)}}
{const o=hullNeed;hullNeed=function(P,k,long){if(ecGate(P,k))return`Pilot level ${ECX.k[k].plv} (you're level ${ecPlv(P)})${long?': earned by XP from any work':''}`;return o.apply(this,arguments)}}
{const o=yardPrice;yardPrice=function(P,k){if(ecGate(P,k)&&P.cls!==k){const pr=hullOwned(P,k)?0:hullPrice(k)-vchOf(P,k);return`${pr>0?fmt(pr)+' cr':'free'} · needs Pilot level ${ECX.k[k].plv}`}return o.apply(this,arguments)}}
{DOCK_ACT.on(['hull'],o=>function(act,arg){if(act==='hull'&&S&&S.player&&S.player.cls!==arg&&ecGate(S.player,arg)){dockErr=`A ${ECX.k[arg].name} takes Pilot level ${ECX.k[arg].plv} (you're level ${ecPlv(S.player)}).`;return}return o.apply(this,arguments)},'1997_ecships')}
// no Legend start in one
{const o=legValidCls;legValidCls=function(c){return ecSpec(c)?false:o.apply(this,arguments)}}

// ---- the guard drones: the hull's own size, hull, shield and damage (super-heavy on the freighter), over the class's light drone
function ecDrone(d){const M=d.mom,D=M&&ecSpec(M.cls);if(!D||d.cls!=='drone'||!d.st||d._ecd===M.cls)return;d._ecd=M.cls;const X=ecIdx(M),q=X&&X.p.find(p=>p.n==='g0');
  // the drone's own faction trait comes off, so every line's guards match; a Drone controller's grade stays on
  const A=shipStats(d.fac,'drone',1),B=shipStats(null,'drone',1);d.st={...d.st,hull:d.st.hull*D.gk*B.hull/A.hull,sCap:d.st.sCap*D.gk*B.sCap/A.sCap,dmg:d.st.dmg*D.gk*B.dmg/A.dmg,radius:q?q.s*D.R:9};if(!NET.cl){d.hull=d.st.hull;d.shield=d.st.sCap}}
{WORLD_H.on(null,o=>function(dt){try{if(W&&W.ents)for(const e of W.ents)if(e.role==='drone'&&e.mom&&e.mom!==e)ecDrone(e)}catch(err){ecErr(err)}const r=o.apply(this,arguments);try{if(W&&W.ents&&!NET.cl)ecPd(dt)}catch(err){ecErr(err)}return r},'1997_ecships')}

// ---- point defense: two heads, each brings down a missile or torpedo coming in
function ecPd(dt){for(const e of W.ents){if(!e.alive||e.type!=='ship')continue;const D=ecSpec(e.cls);if(!D||!D.pd||e.stealth||e.inJump||jamDark(e)||(e.isPlayer&&(S.player.docked||W.dead)))continue;
    const C=e._ecPc||(e._ecPc=[0,ECX.pd.cd/2]);C[0]-=dt;C[1]-=dt;if(!W.missiles.length||C[0]>0&&C[1]>0)continue;
    const L=[];for(const m of W.missiles){if(!m||m.harp||m.jt||m.src===e||!(hostile(e.side,m.side)||m.tgt===e))continue;const d=d3(m,e)-e.st.radius;if(d<=ECX.pd.rng)L.push([d,m])}if(!L.length)continue;L.sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<2;i++){if(C[i]>0)continue;const m=L[Math.min(i,L.length-1)][1];if(!W.missiles.includes(m))continue;C[i]=ECX.pd.cd;const hit=Math.random()<ECX.pd.p,j=hit?0:14,x=m.x+rnd(-j,j),y=m.y+rnd(-j,j),z=m.z+rnd(-j,j);
      ecPdFx(e,i,x,y,z);cvgnEv(['ep',cvgnId(e),i,r1(x),r1(y),r1(z),S.T]);if(hit)killTorp(m,e.side)}}}
const _ecv={x:0,y:0,z:0};
// a point of the hull, in the world
function ecPt(e,p,o){const s=e.st.radius*1.25;qRot(e.q,p[0]*s,p[1]*s,p[2]*s,o);o.x+=e.x;o.y+=e.y;o.z+=e.z;return o}
function ecPdFx(e,i,x,y,z){const X=ecIdx(e),p=X&&X.pd&&X.pd[i];if(!p||MUTE)return;ecPt(e,p,_ecv);const dx=x-_ecv.x,dy=y-_ecv.y,dz=z-_ecv.z,l=hyp(dx,dy,dz)||1;
  cvgnBeam('pdg',e,_ecv.x+dx/l*5,_ecv.y+dy/l*5,_ecv.z+dz/l*5,x,y,z,'#ffe7a8');cvgnFlash('pdg',_ecv.x+dx/l*5,_ecv.y+dy/l*5,_ecv.z+dz/l*5,dx/l,dy/l,dz/l,'#ffe7a8');cvgnSnd('pdg',cvgnVol(e,false))}
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&NET.cl&&m&&m.sid===w.sid&&m.ev)inW(w,()=>{const me='p_'+NET.me;for(const v of m.ev){if(v[0]!=='ep')continue;const e=v[1]===me?w.player:w.pup&&w.pup[v[1]];if(e&&(m.T||0)-v[6]<2)ecPdFx(e,v[2],v[3],v[4],v[5])}})}catch(err){ecErr(err)}return r}}

// ---- which of the four hulls a ship is drawn as, and its index entry
function ecLineOf(e){try{const f=meshFac(e);if(typeof f==='string'){if(f.startsWith('cz:'))return f.split(':')[1];if(f.startsWith('fhc:')||f==='freehold'||f==='pirate')return'freehold';const F=fmFac(f);if(ecSpec(e.cls).mdl[F])return F}}catch(x){}return'halcyon'}
function ecIdx(e){const D=e&&ecSpec(e.cls);return D?ECM_IDX[D.mdl[ecLineOf(e)]]:null}

// ---- drawing: the hull alone in the world pass, then its arms at their place and the drones still on their racks. Past 3 km, whole.
function ecPartly(e){return!!(ECB.on&&ECB.ready&&e&&e.type==='ship'&&e.alive&&W.ents.includes(e)&&hyp(e.x-cam.x,e.y-cam.y,e.z-cam.z)<3000)}
{const o=draw3D;draw3D=function(){ECB.on=1;try{return o.apply(this,arguments)}finally{ECB.on=0}}}
{const o=shipMesh;shipMesh=function(fac,cls,e){if(ECB.on&&ECB.ready&&e){if(ecSpec(cls)&&ecPartly(e))return o.call(this,fac,cls+'~b');
    if(cls==='drone'&&e.mom&&e.mom!==e&&ecSpec(e.mom.cls))return o.call(this,meshFac(e.mom),e.mom.cls+'~g')}return o.apply(this,arguments)}}
// how many of each kind of drone are out (guards by their mother; the barge's own by what 2009_mbarge.js says)
function ecOut(e,t){if(t==='g'){let n=0;for(const d of W.ents)if(d.role==='drone'&&d.alive&&d.mom===e)n++;return Math.max(n,4-ecBayN(e))}return e.ecOut&&e.ecOut[t]||0}
function ecBayN(e){const P=e.isPlayer?S.player:e.rp?S.pilots&&S.pilots[e.rp]:null;return P?Math.max((P.bay&&P.bay.drone)||0,0):4}
const _ecB=new Float32Array(16),_ecL=new Float32Array(16),_ecS=new Float32Array(16),ecMats={};
function ecDraw(e){const X=ecIdx(e);if(!X)return;const s=e.st.radius*1.25;if(!inView(e.x,e.y,e.z,s*2.4))return;const fac=meshFac(e),em=W.t-e.lastHit<.08?[.35,.25,.15]:ZERO3,by={},n={};mModel(_ecB,e.x,e.y,e.z,e.q,s,s,s);
  for(const p of X.p){if(p.d){const t=p.n[0],i=+p.n.slice(1);if(n[t]==null)n[t]=ecOut(e,t);if(i<n[t])continue;const m=shipMesh(fac,e.cls+'~'+t);if(!m||!m.hull)continue;
      gbIdent(_ecS);_ecS[0]=_ecS[5]=_ecS[10]=p.s;_ecS[12]=p.v[0];_ecS[13]=p.v[1];_ecS[14]=p.v[2];mMul(MM,_ecB,_ecS);drawMesh(m.hull,MM,ONE3,em);continue}
    const A=ecMats[p.n]||(ecMats[p.n]=new Float32Array(16));ecLocal(p,e.ecA||0,A);if(p.p&&p.p!=='hull')mMul(A,ecMats[p.p],A);by[p.n]=A;
    const m=shipMesh(fac,e.cls+'~'+p.n);if(!m||!m.hull)continue;gbIdent(_ecS);_ecS[12]=p.v[0];_ecS[13]=p.v[1];_ecS[14]=p.v[2];mMul(_ecL,A,_ecS);mMul(MM,_ecB,_ecL);drawMesh(m.hull,MM,ONE3,em)}}
{const o=drawBerthed;drawBerthed=function(){try{if(ECB.on&&W&&ECB.ready&&G){const hp=cam.mode==='cockpit'||S.player.docked||W.dead;let n=0;
    for(const e of W.ents)if(e.type==='ship'&&e.alive&&ecSpec(e.cls)&&!(e.isPlayer&&hp)&&ecPartly(e)){if(!n++)useMesh();ecDraw(e)}if(n)useMesh()}}catch(err){ecErr(err)}return o.apply(this,arguments)}}
