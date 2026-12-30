//@src persist/1979_gbguns.js
// ============================================================ the gunboats' weapons (Matt, 22 Dec 2026; persistent galaxy only)
// Fixed to the hull (1973_gunboats.js has the numbers):
//  - Key 1: machine guns or lasers. Every barrel of the kind fires together from its own muzzle, meeting at the hostile ahead of the
//    nose side by side: twins stay twins and quads stay quads all the way in (gbAim, gbLkDraw). Closed, only the ship's front guns fire, at half strength; the Caltrop's and the Thistle's have none closed.
//  - Key 2: missiles, swarm pods, torpedoes, the heavy cannon, in turn; C or right-click fires the pick. All need the ship fully open.
//    Torpedoes are the ship's own tube (P.gbTp), rearmed at a dock for credits, for stations, outposts, works and capital ships.
//  - The heavy cannon: 150 a hit every 8 s out to 1,150 m. It draws 40 energy and carries no rounds. With a hostile station, outpost,
//    works or capital targeted, ahead and in range, it leads that; otherwise it fires straight ahead (Matt, 23 Dec 2026: it "should
//    fire even if I don't have a "valid target""), and hits whatever hostile it meets. Point defense can't stop a shell.
//  - Two point-defense turrets work closed and open, on their own: a hostile missile, swarm or torpedo within 600 m, 2 shots a second
//    each, one in four brings it down.
//  - The server fires for its pilots: guns from their inputs, launchers and cannon from {t:'msl', k}, point defense by itself. Lasers
//    ('gl') and point-defense shots ('gp') reach the other pilots as events of their own, so they leave from the right muzzles.
const GBG={can:{dmg:150,cd:8,rng:1150,e:40},pd:{rng:600,cd:.5,p:.25},near:.9};
const _gga={x:0,y:0,z:0},_ggb={x:0,y:0,z:0};
function gbReady(e){return gbK(e)>=(e.isPlayer&&!CTX?1:GBG.near)}
// the muzzles that fire now for a kind ('m' machine guns, 'l' lasers), and their damage a second; null: none
function gbGuns(e,key,k){const D=GBX.k[key],A=GBM_IDX[key].g[k]||[],dps=k==='m'?D.mg:D.las;if(!A.length||!dps)return null;if(gbReady(e))return{A,dps};
  const s=D.shut;return s&&s.k===k?{A:s.i.map(i=>A[i]),dps:dps*s.f}:null}
function gbShut(e,key,k){const D=GBX.k[key],o=D.shut&&D.shut.k!==k?(k==='m'?' Closed, only its lasers fire.':' Closed, only its machine guns fire.'):'';
  if(gbK(e)>0&&e.gbo)return;ldSay(e,`${k==='m'?'Machine guns':'Lasers'} need battle formation: ${kb('stealth')} opens it.${o}`,true)}
// where the barrels meet: at the hostile nearest the nose line, else 650 m ahead
function gbMeet(e,o){qRot(e.q,0,0,1,_f);const fx=_f.x,fy=_f.y,fz=_f.z;let d=650,bs=1e9;for(const t of W.ents){if(t===e||t.type!=='ship'||!t.alive||!hostAt(e.side,e,t))continue;const dx=t.x-e.x,dy=t.y-e.y,dz=t.z-e.z,l=hyp(dx,dy,dz);if(l>1400||l<60)continue;const c=(dx*fx+dy*fy+dz*fz)/l;if(c<.97)continue;const s=l*(2-c);if(s<bs){bs=s;d=l}}
  o.x=e.x+fx*d;o.y=e.y+fy*d;o.z=e.z+fz*d;return o}
// where barrel i of a set sends its round or beam: the meeting point, plus its own place in the formation. Barrels within GBL.near of
// each other are one linked set and keep GBL.gap between them; sets further apart close in to GBL.cen of the middle
const GBL={near:16,gap:4,cen:4,wid:9};
SHOT_STY.gbl=[28,1.5];RFX2.mzL.gbl=9;
function gbAim(e,key,A,m){const n=A.length,P=A.map(q=>gbPt(e,key,q,{x:0,y:0,z:0})),g=P.map((_,i)=>i),d=(a,b)=>hyp(a.x-b.x,a.y-b.y,a.z-b.z),mid=L=>{const c={x:0,y:0,z:0};for(const p of L){c.x+=p.x/L.length;c.y+=p.y/L.length;c.z+=p.z/L.length}return c};
  for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(g[i]!==g[j]&&d(P[i],P[j])<GBL.near){const a=g[i],b=g[j];for(let k=0;k<n;k++)if(g[k]===a)g[k]=b}
  qRot(e.q,0,0,1,_f);const fx=_f.x,fy=_f.y,fz=_f.z,all=mid(P),flat=(a,c)=>{const x=a.x-c.x,y=a.y-c.y,z=a.z-c.z,t=x*fx+y*fy+z*fz;return{x:x-fx*t,y:y-fy*t,z:z-fz*t}},len=v=>hyp(v.x,v.y,v.z),S={};
  for(let i=0;i<n;i++){const k=g[i];if(S[k])continue;const L=P.filter((_,j)=>g[j]===k),c=mid(L);let mn=1e9,mx=0;for(const a of L){mx=Math.max(mx,len(flat(a,c)));for(const b of L)if(a!==b)mn=Math.min(mn,Math.max(.5,len(flat(a,b))))}S[k]={c,o:flat(c,all),s:L.length>1?Math.min(GBL.gap/mn,GBL.wid/Math.max(mx,.5)):0}}
  let far=0;for(const k in S)far=Math.max(far,len(S[k].o));const ck=far>GBL.cen?GBL.cen/far:1;
  return P.map((p,i)=>{const G=S[g[i]],o=flat(p,G.c);return{p,x:m.x+G.o.x*ck+o.x*G.s,y:m.y+G.o.y*ck+o.y*G.s,z:m.z+G.o.z*ck+o.z*G.s}})}
{const o=fire;fire=function(e){const key=e&&(e.isPlayer||e.rp||e.npc)?gbOf(e):null;if(!key||!W)return o.apply(this,arguments);const M=gbGuns(e,key,'m');if(!M){gbShut(e,key,'m');return}
  const D=GBX.k[key],n0=W.shots.length,d=e.st.dmg,rof=e.st.rof;e.st.dmg=M.dps/rof*(d/8);try{o.apply(this,arguments)}finally{e.st.dmg=d}
  if(W.shots.length!==n0+1)return;const b=W.shots.pop(),spd=e.st.shotSpd||SHOT_SPD;let A=M.A;delete b.ot;delete b.ox;delete b.oy;delete b.oz;
  // two linked sets (the Huckster's two fours) take turns, every barrel of a set together (Matt, 23 Dec 2026)
  if(D.sets&&A.length>1){e._gbS=(e._gbS||0)^1;const h=A.length/D.sets;A=A.slice(e._gbS*h,(e._gbS+1)*h)}
  e._mf=undefined;for(const q of gbAim(e,key,A,gbMeet(e,_gga))){const p=q.p,dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,l=hyp(dx,dy,dz)||1,c=Object.assign({},b,{x:p.x,y:p.y,z:p.z,vx:e.vx+dx/l*spd,vy:e.vy+dy/l*spd,vz:e.vz+dz/l*spd,dmg:b.dmg/A.length,sty:'gbl'});
    if(D.acid){c.sty='spore';c.col=D.col}W.shots.push(c);if(!MUTE)gbLk('gbM',{x:p.x,y:p.y,z:p.z,dx:dx/l,dy:dy/l,dz:dz/l,c:rgb(c.col),t:W.t,T:.07})}}}
{const o=fireLaser;fireLaser=function(e){const key=e&&(e.isPlayer||e.rp||e.npc)?gbOf(e):null;if(!key||!W)return o.apply(this,arguments);const M=gbGuns(e,key,'l');if(!M){gbShut(e,key,'l');return}
  const n0=W.beams.length,d=e.st.dmg;e.st.dmg=2*M.dps/LASER_ROF*(d/8);try{o.apply(this,arguments)}finally{e.st.dmg=d}
  if(W.beams.length!==n0+1)return;const b=W.beams.pop();if(NET.host)ocShot(b,e);gbBeams(e,key,M.A,b.x,b.y,b.z,b.col);if(NET.host)cvgnEv(['gl',cvgnId(e),r1(b.x),r1(b.y),r1(b.z),b.col])}}
// ---- the linked guns' own look: a thin beam a barrel, drawn here because the game's single beam (7 m wide) would swallow a twin
function gbLk(k,v){const L=W[k]||(W[k]=[]);if(L.length>=80)L.shift();L.push(v)}
function gbBeams(e,key,A,x,y,z,col){if(MUTE)return;const c=rgb(col);for(const q of gbAim(e,key,A,{x,y,z}))gbLk('gbB',{e,ox:q.p.x-e.x,oy:q.p.y-e.y,oz:q.p.z-e.z,x:q.x,y:q.y,z:q.z,c,t:W.t,T:.12})}
function gbLkDraw(){if(!W||!G)return;const B=W.gbB,M=W.gbM,t=W.t;if(!(B&&B.length||M&&M.length))return;for(const L of[B,M])if(L)for(let i=L.length-1;i>=0;i--)if(!(t-L[i].t>=0&&t-L[i].t<L[i].T))L.splice(i,1);
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(false);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);const WH=[1,1,1];
  // the beam leaves the muzzle where the ship is now, so it never trails behind a fast one
  for(const b of B||[]){const e=b.e;if(!e.alive||e.isPlayer&&(S.player.docked||W.dead))continue;const a=1-(t-b.t)/b.T*.75,ox=e.x+b.ox,oy=e.y+b.oy,oz=e.z+b.oz;
    capsule(ox,oy,oz,b.x,b.y,b.z,2,b.c,.3*a);capsule(ox,oy,oz,b.x,b.y,b.z,.95,b.c,.9*a);capsule(ox,oy,oz,b.x,b.y,b.z,.32,WH,.95*a);
    sprite(ox,oy,oz,3.2,b.c,.9*a);sprite(ox,oy,oz,1.3,WH,.8*a);sprite(b.x,b.y,b.z,4.5,b.c,.8*a);sprite(b.x,b.y,b.z,1.6,WH,.9*a)}
  for(const f of M||[]){const a=1-(t-f.t)/f.T,L=4+7*a;sprite(f.x,f.y,f.z,3.6,mixC(f.c,WH,.5),a);capsule(f.x,f.y,f.z,f.x+f.dx*L,f.y+f.dy*L,f.z+f.dz*L,1.3*a,[1,.72,.36],.85*a);capsule(f.x,f.y,f.z,f.x+f.dx*L*.6,f.y+f.dy*L*.6,f.z+f.dz*L*.6,.5*a,WH,.9*a)}
  flushBB();G.disable(G.BLEND);G.depthMask(true)}
{const o=draw3D;draw3D=function(){const r=o.apply(this,arguments);try{gbLkDraw()}catch(e){gbErr(e)}return r}}

// ---- key 2: missiles, swarm pods, torpedoes, the heavy cannon
function gbD(P){return P?gbSpec(P.cls):null}
function gbTpLeft(P){const D=gbD(P);if(!D)return 0;if(P.gbTp==null||P.gbTpC!==P.cls){P.gbTp=D.torp;P.gbTpC=P.cls}return P.gbTp=clamp(P.gbTp,0,D.torp)}
{const o=mslOpts;mslOpts=function(P){const D=gbD(P);if(!D)return o.apply(this,arguments);const L=['rack'];if(D.pods)L.push('swarm');if(D.torp)L.push('gbtorp');if(D.cannon)L.push('gbcan');return L}}
{const o=mslName;mslName=function(P,k){if(k==='gbtorp')return'Torpedoes';if(k==='gbcan')return gbD(P)&&gbD(P).acid?'Heavy acid cannon':'Heavy cannon';return o.apply(this,arguments)}}
{const o=mslCycle;mslCycle=function(){const P=S&&S.player,D=gbD(P);if(!D)return o.apply(this,arguments);if(!running)return;const L=mslOpts(P),k=L[(L.indexOf(mslSel(P))+1)%L.length];P.msel=k;
  const n=k==='gbtorp'?`${gbTpLeft(P)}/${D.torp}`:k==='gbcan'?`one shot every ${GBG.can.cd} s`:k==='swarm'?`${P.swarm||0}/${D.pods}`:`${P.rack||0}/${D.msl}`;flash(`${mslName(P,k)} selected (${n}): ${kb('msl')} or right-click fires. ${kb('las')} cycles.`)}}
function gbCan(){const p=W&&W.player;if(!p||!running||S.player.docked||W.dead||W.docking)return false;if(jamDark(p)){flash('Jammed: launchers dark.',true);return false}
  if(p.landed||(p.boot&&W.t<p.boot)){flash(p.landed?'Systems are powered down. Lift off first (F).':'Systems rebooting…',true);return false}
  if(!gbReady(p)){flash(p.gbo?'Still opening.':`The launchers need battle formation: ${kb('stealth')} opens it.`,true);return false}return true}
{const o=fireMissile;fireMissile=function(){const P=S&&S.player;if(!gbD(P))return o.apply(this,arguments);if(!gbCan())return;const k=mslSel(P);if(k==='gbtorp')return gbTorp();if(k==='gbcan')return gbCannon();return o.apply(this,arguments)}}
{const o=fireSwarm;fireSwarm=function(){if(gbD(S&&S.player)&&!gbCan())return;return o.apply(this,arguments)}}
// the lock keeps working when only the rack is empty
{const o=updateLock;updateLock=function(){const P=S.player,D=gbD(P);if(!D||P.rack>0||!(gbTpLeft(P)>0||(P.swarm||0)>0))return o.apply(this,arguments);const r=P.rack;P.rack=1;try{return o.apply(this,arguments)}finally{P.rack=r}}}
function gbTorp(){const P=S.player,p=W.player,L=W.lock;if(!(gbTpLeft(P)>0)){flash('Out of torpedoes: dock to rearm.',true);return}
  if(!L.locked||!L.ref){flash(lockable(W.tgt)?'No lock yet. Keep the target inside the lock ring.':'Target a hostile station, outpost, works or capital ship first.',true);return}
  if(!btBig(L.ref)){flash(`Torpedoes are for stations, outposts, works and capital ships. ${kb('las')} cycles to missiles for ships.`,true);return}
  if(W.mslCd>0)return;W.mslCd=1.2;P.gbTp--;if(NET.cl){netSend({t:'msl',tg:netTid(L.ref),k:'gbt'});SFX.missile(1,true)}else launchMissile(p,L.ref,P.tiers.weapon,'torpedo',0,true);flash(`Torpedo away. ${P.gbTp} left.`)}
// the big hostile the cannon leads: the target if it is one, ahead and in reach; else null, and the shell goes straight ahead
function gbCanAt(e,T){if(!T||!btBig(T))return null;const R=T.type==='ship'?T.st.radius:T.type==='works'?60:180,d=d3(e,T);if(d-R>GBG.can.rng)return null;
  qRot(e.q,0,0,1,_f);return((T.x-e.x)*_f.x+(T.y-e.y)*_f.y+(T.z-e.z)*_f.z)/(d||1)<.86?null:T}
function gbCannon(){const p=W.player,T=gbCanAt(p,lockable(W.tgt));if(p.gbHcd>0){flash(`Heavy cannon reloading: ${Math.ceil(p.gbHcd)} s.`);return}
  if(p.energy<GBG.can.e){flash(`The cannon needs ${GBG.can.e} energy.`,true);return}p.gbHcd=GBG.can.cd;p.energy-=GBG.can.e;if(NET.cl)netSend({t:'msl',tg:netTid(T),k:'gbh'});else gbShell(p,T)}
function gbShell(e,T){const key=gbOf(e),D=GBX.k[key],h=GBM_IDX[key].g.h[0];gbPt(e,key,h,_ggb);const f={x:_ggb.x,y:_ggb.y,z:_ggb.z,vx:0,vy:0,vz:0},lp=!T?(qRot(e.q,0,0,1,_f),{x:e.x+_f.x*GBG.can.rng,y:e.y+_f.y*GBG.can.rng,z:e.z+_f.z*GBG.can.rng}):T.type==='ship'?leadPoint(f,T,BATT.spd):T,dx=lp.x-f.x,dy=lp.y-f.y,dz=lp.z-f.z,l=hyp(dx,dy,dz)||1;
  const b={x:f.x,y:f.y,z:f.z,vx:dx/l*BATT.spd,vy:dy/l*BATT.spd,vz:dz/l*BATT.spd,dmg:GBG.can.dmg*(e.st.dmg/8),side:e.side,src:e,ttl:(GBG.can.rng+350)/BATT.spd,col:D.acid?D.col:e.isPlayer?FAC(S.player.faction).col:sideCol(e.side),sty:'capital',cap:true,mg:1,tur:1};
  W.shots.push(b);cvgnTagShot(e,9,'mbc',b,false);return b}
{const o=hMissile;hMissile=function(pid,m){const P=S.pilots[pid],D=gbD(P),e=MP.rp[pid];if(!D){if(m&&(m.k==='gbt'||m.k==='gbh'))return;return o.apply(this,arguments)}if(!e||!m||!gbReady(e)||e.landed)return;
  if(m.k==='gbt'||m.k==='gbh'){inW(worldOf(e),()=>{const T=m.tg?resolveTgt(String(m.tg)):null;
      if(m.k==='gbt'){if(!T||T===e||!btBig(T)||!(gbTpLeft(P)>0))return;P.gbTp--;runAs(pid,()=>launchMissile(e,T,P.tiers.weapon,'torpedo',0,true))}
      else{if(!D.cannon||e.gbHcd>.4)return;e.gbHcd=GBG.can.cd;e.energy=Math.max(0,e.energy-GBG.can.e);gbShell(e,T===e?null:gbCanAt(e,T))}});return}
  return o.apply(this,arguments)}}
// rearming at a dock, for credits, as every payload
{const o=rearmQuote;rearmQuote=function(P){const q=o.apply(this,arguments),D=gbD(P);if(D&&D.torp){const n=D.torp-gbTpLeft(P);q.gtp=n;q.n+=n;q.cr.gtp=n*LOAD.torpCr;q.tot+=q.cr.gtp}return q}}
{const o=rearmDo;rearmDo=function(c,P){const D=gbD(P);if(!D)return o.apply(this,arguments);const need=D.torp-gbTpLeft(P);let mine='';
  if(need>0){const k=Math.min(need,Math.floor((P.credits||0)/LOAD.torpCr));if(k>0){const cr=k*LOAD.torpCr;transfer('player',(c&&c.wallet)||'neutral',cr);P.gbTp+=k;mine=`${k} torpedo${k>1?'es':''} for ${fmt(cr)} cr`}}
  const r=o.apply(this,arguments);if(!mine)return r;return String(r).startsWith('✓')?r.replace(/^✓ Rearmed: /,`✓ Rearmed: ${mine}, `):`✓ Rearmed: ${mine}.`}}
{const o=refreshPlayerStats;refreshPlayerStats=function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(gbD(P))gbTpLeft(P);else if(P&&P.gbTp!=null){delete P.gbTp;delete P.gbTpC}}catch(e){}return r}}
// the HUD's cooldown row: the form, every launcher with the pick marked, the cannon's reload
{const o=cdsHtml;cdsHtml=function(){const h=o.apply(this,arguments);try{const P=S&&S.player,D=gbD(P),p=W&&W.player;if(!D||!p)return h;const k=mslSel(P),SEL='outline:1px solid var(--amber,#f0b85a);outline-offset:1px',mk=(s,on)=>on?s.replace('<span class="cd','<span style="'+SEL+'" class="cd').replace('">','">▸ '):s;
    let out=h.replace(/<span class="cd[^"]*">(Missiles|Swarm) [\s\S]*?<\/u><\/span>/g,(m,l)=>mk(m,(l==='Missiles'&&k==='rack')||(l==='Swarm'&&k==='swarm')));
    let t='';if(D.torp)t+=mk(cdItem('Torps',`${gbTpLeft(P)}/${D.torp}`,1,0),k==='gbtorp');if(D.cannon){const l=Math.max(0,p.gbHcd||0);t+=mk(cdItem('Cannon',null,1-l/GBG.can.cd,l),k==='gbcan')}
    const j=out.indexOf('Flares'),at=j>=0?out.lastIndexOf('<span',j):out.length,g=gbK(p),f=`<span class="cd${g>=1?' rdy':''}">${kb('stealth')} <u>${g>=1?'battle formation':g>0?(p.gbo?'opening':'closing'):'cruise'}</u><i><b style="width:${Math.round(g*100)}%"></b></i></span>`;
    return f+out.slice(0,at)+t+out.slice(at)}catch(e){gbErr(e);return h}}}

// ---- point defense
function gbPdTick(dt){for(const e of W.ents){if(!e.alive||e.type!=='ship'||!(e.isPlayer||e.rp||e.npc)||!GB_CLS[e.cls])continue;if(e.landed||e.stealth||e.inJump||jamDark(e)||(e.isPlayer&&(S.player.docked||W.dead)))continue;
    const C=e._gbPc||(e._gbPc=[0,.25]);C[0]-=dt;C[1]-=dt;if(C[0]>0&&C[1]>0||!W.missiles.length)continue;
    const L=[];for(const m of W.missiles){if(!m||m.harp||m.jt||m.src===e||!(hostile(e.side,m.side)||m.tgt===e))continue;const d=d3(m,e);if(d<=GBG.pd.rng)L.push([d,m])}if(!L.length)continue;L.sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<2;i++){if(C[i]>0)continue;const q=L[Math.min(i,L.length-1)],m=q&&q[1];if(!m||!W.missiles.includes(m))continue;C[i]=GBG.pd.cd;const hit=Math.random()<GBG.pd.p,j=hit?0:14;
      const x=m.x+rnd(-j,j),y=m.y+rnd(-j,j),z=m.z+rnd(-j,j);gbPdFx(e,i,x,y,z);cvgnEv(['gp',cvgnId(e),i,r1(x),r1(y),r1(z),S.T]);if(hit){W._gbPdN=(W._gbPdN||0)+1;killTorp(m,e.side)}}}}
function gbPdFx(e,i,x,y,z){const key=gbOf(e);if(!key)return;const p=GBM_IDX[key].parts.find(q=>q.n===(i?'pdB':'pdT'));if(!p)return;gbPt(e,key,[p.n,p.v[0],p.v[1],p.v[2]],_ggb);const dx=x-_ggb.x,dy=y-_ggb.y,dz=z-_ggb.z,l=hyp(dx,dy,dz)||1;
  (e._gbPd=e._gbPd||[null,null])[i]={x:dx/l,y:dy/l,z:dz/l,t:W.t};if(MUTE)return;cvgnBeam('pdg',e,_ggb.x+dx/l*4,_ggb.y+dy/l*4,_ggb.z+dz/l*4,x,y,z,'#ffe7a8');cvgnFlash('pdg',_ggb.x+dx/l*4,_ggb.y+dy/l*4,_ggb.z+dz/l*4,dx/l,dy/l,dz/l,'#ffe7a8');cvgnSnd('pdg',cvgnVol(e,false))}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&!NET.cl)gbPdTick(dt)}catch(err){gbErr(err)}return r},'1979_gbguns')}
// ---- the server's events on a pilot's screen
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&NET.cl&&m&&m.sid===w.sid&&m.ev)inW(w,()=>{const me='p_'+NET.me;for(const v of m.ev){if(v[0]!=='gl'&&v[0]!=='gp')continue;const e=v[1]===me?w.player:w.pup&&w.pup[v[1]];if(!e)continue;
      if(v[0]==='gp'){if((m.T||0)-v[6]<2)gbPdFx(e,v[2],v[3],v[4],v[5]);continue}
      const key=gbOf(e);if(e===w.player||!key)continue;const D=GBX.k[key],A=GBM_IDX[key].g.l;gbBeams(e,key,gbK(e)>=.85?A:D.shut&&D.shut.k==='l'?D.shut.i.map(i=>A[i]):A,v[2],v[3],v[4],v[5]);if(w.t-(e.sndT||0)>.45){e.sndT=w.t;SFX.laserNpc(vAt(e))}}})}catch(err){gbErr(err)}return r}}
