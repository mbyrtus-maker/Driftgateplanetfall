// ============================================================ STEP 8b: colony wars on foot (8 Dec 2026; Opus)
// The user's answers, 8 Dec 2026: "One fight per drop zone"; beside you "Your side's companies there"; "Objectives shift the
// numbers"; "Both" sides; drawn in "The colony's own streets". Design: PLANETFALL_DESIGN.md "Walk around step 8b". UNTUNED: MCW.
//   IN        a ground war, set down at a drop zone as a side's pilot: F lands troops and supplies as before; with nothing aboard, F
//             takes you in on foot.
//   FIGHT     the boarding engine's combat on that colony's own district plan (the zones dealt round the districts): your side's
//             companies at the zone beside you (B.A), the other side's holding the district (B.G). Their counts are the zone's.
//   OBJECTIVES artillery post, shield generator, supply drop, the wounded, a mounted gun: each shifts the war's real numbers; the
//             district's key building takes the zone once the district is clear.
//   OUT       back to the lander; the zone's counts become what is left. Down: carried out if your companies are left, else taken.
const MCW={on:true,art:.25,shield:.5,gun:1,wounded:.5,obj:3,cover:[5,9],kinds:['art','shield','supply','wounded','gun']};
const MCW_T={art:{name:'Artillery post',sub:'F: spike the guns',done:'The guns are spiked'},shield:{name:'Shield generator',sub:'F: set the charges',done:'The shield generator is down'},supply:{name:'Supply drop',sub:'F: take it for your side',done:'Their supplies are yours'},wounded:{name:'The wounded',sub:'F: get them out',done:'The wounded are on their way out'},gun:{name:'Mounted gun',sub:'F: take the gun',done:'The gun is yours: it turns on them'}};
function cwarZoneDist(c,zi){const D=cwDists(c);return D[zi%D.length]}
function cwarSides(W2,side){return side==='a'?{me:'a',them:'d',mine:W2.att,theirs:W2.def}:{me:'d',them:'a',mine:W2.def,theirs:W2.att}}
// ---- going in from the drop zone
function cwarAt(){const p=W&&W.player,P=S.player,sid=W&&W.sid;if(!p||!PLANETS[sid]||P.docked||W.dead||!pfIn(p))return null;const c=coOf(sid),w=pwOf(sid),W2=w&&w.war;if(!c||!W2||W2.ph!=='ground')return null;
  let zi=-1,bd=1e9;W2.z.forEach((z,i)=>{const d=hyp(z.x-p.x,z.z-p.z);if(d<bd){bd=d;zi=i}});if(zi<0||bd>PW.deployR)return null;return{c,w,W2,zi,side:pwMine(sid)}}
{const o=pwKey;pwKey=function(){try{const A=MCW.on&&!NET.cl&&cwarAt();if(A&&A.side){const P=S.player,p=W.player,loaded=(P.troops||0)>0||(P.cargo.food||0)>0||(P.cargo.med||0)>0;
      if(!loaded){if(!p.landed&&pfAgl(p)>80){flash('Set down at the drop zone to go in on foot.',true);return true}const m=cwarEnter(A.c,A.zi,A.side);if(m)flash(m,true);return true}}}catch(e){lrErr(e)}
  const r=o.apply(this,arguments);try{const A=cwarAt();if(A&&A.side&&r)flash('Troops and supplies landed. F again to go in on foot beside them.')}catch(e){}return r}}
// F (the act key) at a drop zone does the drop zone's job (9 Dec 2026, Matt: "it just has me land on merchant pads when I hit
// 'f'"): the zone was only on the mine key (E), while every prompt says F. Set down (or low and slow) at a zone of a ground war you
// fight in, F lands your troops and supplies, or with nothing aboard takes you in on foot. Anywhere else F is unchanged.
// and on foot (or in a hotel room) the act key never reaches the ship (no docking a ship you are not in)
{const o=actPress;actPress=function(){if(LR||HT)return;try{if(running&&W&&!LR&&!NET.cl&&MCW.on&&!S.player.docked&&!W.docking&&!W.bridge&&!W.gunseat){const p=W.player,A=p&&cwarAt();
    if(A&&A.side&&(p.landed||(pfAgl(p)<=80&&hyp(p.vx,p.vy,p.vz)<=LAND_SPD))&&pwKey())return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function cwarEnter(c,zi,side){const P=S.player,w=pwOf(c.sid),W2=w&&w.war;if(!W2||W2.ph!=='ground')return'There is no fighting here.';if(LR||HT)return'';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The fighting is the host\'s for now.';
  const z=W2.z[zi],X=cwarSides(W2,side),A=z[X.me]||0,G=z[X.them]||0;if(G<=0&&z.own===X.me)return'This zone is already yours: no one left to fight here.';
  const dist=cwarZoneDist(c,zi),own=FAC_IDS.includes(X.theirs)?X.theirs:X.theirs==='player'?S.player.faction:'pirate';
  const mis={real:1,noBay:1,cw:{cid:c.id,sid:c.sid,zi,side,dist,A0:A,G0:G,done:{}},kind:'depot',lvl:0,owner:FAC_IDS.includes(own)||own==='pirate'?own:'pirate',name:`${c.name} · drop zone ${zi+1}`,tier:Math.min(2,c.stage),A,G:Math.max(.25,G),seed:prHash('cw'+galSeed()+c.id+zi)||1,
    alive:H=>{const p=W&&W.player,w2=pwOf(c.sid);return!!(p&&W.sid===c.sid&&pfIn(p)&&w2&&w2.war===W2)},done:o=>cwarDone(o,mis)};
  const fr=cwFrame(c,dist,P);let m='x';try{m=iwEnter(BD_SHIP,{dk:'col',O:fr.O,q:fr.q,sid:c.sid,x:{mis,c,cid:c.id,dist},hello:`Drop zone ${zi+1}, ${c.name}: ${fmt1(A)} of your side's companies here, ${fmt1(G)} of theirs. Take the objectives, clear the district, and the zone is yours. Your lander is behind you.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The landing zone is too hot.';return''}
function fmt1(n){return(Math.round(n*10)/10).toString()}
// ---- the battlefield: the colony's own district plan, made ready for the fight
{const o=bdShipPlan;bdShipPlan=function(H){const M=H.mis;if(!M||!M.cw)return o.apply(this,arguments);return cwarPlan(H)}}
function cwarPlan(H){const M=H.mis,Y=M.cw,c=coById(Y.cid),fake={c,cid:c.id,dist:Y.dist,sid:c.sid,role:'guest',Pl:null};let P=cwPlan(fake);
  // what the colony's plan keeps on the walk (the pad, the frame, the sky's traffic) the battle keeps too
  for(const k of Object.keys(fake))if(!['c','cid','dist','sid','role','Pl','mis','bd','st','x','z','y','yaw','pitch','room','panel','keys'].includes(k)&&H[k]===undefined)H[k]=fake[k];
  P.npc=[];P.st=[];P.kiosks=[];P.gspots=[];const R=P.rooms,ids=Object.keys(R),sp=P.spawn||[0,0,0,0],at=(x,z)=>ids.find(id=>{const r=R[id];return x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1})||ids[0];
  // the route: from the landing (the spawn) out through the doors, nearest first
  const start=at(sp[0],sp[1]),ord=[start],adj={};for(const d of P.doors){const a=d.A&&d.A.id||d.a,b=d.B&&d.B.id||d.b;(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)}for(let i=0;i<ord.length;i++)for(const n of adj[ord[i]]||[])if(R[n]&&!ord.includes(n))ord.push(n);for(const id of ids)if(!ord.includes(id))ord.push(id);
  const rng=prRng(M.seed),y=id=>R[id].y||0,cx=id=>(R[id].x0+R[id].x1)/2,cz=id=>(R[id].z0+R[id].z1)/2;
  P.ord=ord;P.main=ord.slice();P.names={};for(const id of ids)P.names[id]=R[id].name||id;P.gk={};P.gw={};P.foes=[];P.posts={};P.keyRoom=null;
  const last=ord.slice().reverse().find(id=>/hall|admin|exch|lobby|term/.test(id))||ord[ord.length-1],key={x:cx(last),z:cz(last),p:[cx(last),cz(last)+1.2,0],name:/hall|admin/.test(last)?'The colony hall':'The spaceport office',sub:'take it for your side once the district is clear',room:last};
  const L={rooms:ord.map(id=>({id,name:P.names[id],x0:R[id].x0,x1:R[id].x1,z0:R[id].z0,z1:R[id].z1,y:y(id),h:R[id].h||4})),doors:[],crates:[],robots:[],posts:{},seed:M.seed,obj:key,retreat:[sp[0],sp[1]+1,sp[0],sp[1]+2,'Your lander'],keyRoom:null};P.lay=L;M.lay=L;
  // cover: barricades in the streets and rooms beyond the landing
  for(const id of ord.slice(1)){const r=R[id],n=MCW.cover[0]+Math.floor(rng()*(MCW.cover[1]-MCW.cover[0]+1))*(r.sky?1:.5);for(let i=0;i<n;i++){const x=r.x0+2+rng()*(r.x1-r.x0-4),z=r.z0+2+rng()*(r.z1-r.z0-4);if(P.doors.some(d=>Math.hypot(d.x-x,d.z-z)<3))continue;if(Math.hypot(x-sp[0],z-sp[1])<5)continue;try{bdCrate(P,x,z,1.6+rng()*1.4,.8+rng()*.6,1.1,y(id))}catch(e){}}}
  // stations: the way back, the objectives, the key building
  P.stn('retreat',sp[0],sp[1]+1,y(start),sp[0],sp[1]+2,'Your lander','fall back to your ship',{retreat:1,ly:2.6});
  const kinds=MCW.kinds.slice().sort(()=>rng()-.5).slice(0,MCW.obj),rooms=ord.slice(1).filter(id=>id!==last);
  kinds.forEach((k,i)=>{const id=rooms.length?rooms[Math.floor((i+.5)/kinds.length*rooms.length)]:last,r=R[id],x=r.x0+2+rng()*(r.x1-r.x0-4),z=r.z0+2+rng()*(r.z1-r.z0-4),T=MCW_T[k];try{P.prop('console',x,z+.9,y(id),0,{c:[.9,.6,.2]})}catch(e){}P.stn('cw_'+k,x,z,y(id),x,z+.9,T.name,T.sub,{cwObj:k,ly:2.3})});
  P.stn('helm',key.x,key.z,y(last),key.p[0],key.p[1],key.name,key.sub,{helm:1,ly:2.3});try{P.prop('console',key.p[0],key.p[1],y(last),0,{c:[.4,.8,1]})}catch(e){}
  return P}
// the sky and the light of the colony over the battle
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{const H=LR;if(H&&H.site===BD_SHIP&&H.mis&&H.mis.cw&&H.c&&W&&pfSurf(W.sid)&&cam.y<PF.Y/2){useMesh();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);cwDrawWorld(H);useMesh()}}catch(e){lrErr(e);try{useMesh()}catch(e2){}}return r}}
{const d=BD_SHIP.def,o=d.light;d.light=function(H,fl){if(H&&H.mis&&H.mis.cw&&CW_SITE.def.light)return CW_SITE.def.light(H,fl);if(o)return o.apply(this,arguments)}}
// ---- the objectives
function cwarObj(H,k){const M=H.mis,Y=M.cw,B=H.bd,T=MCW_T[k];if(Y.done[k]){bdSay(B,T.done);return}const c=coById(Y.cid),w=pwOf(c.sid),W2=w.war,X=cwarSides(W2,Y.side);Y.done[k]=1;bdSnd('hackOk');let line=T.done;
  const kill=n=>{const live=B.foes.filter(f=>!f.dead&&f.k!=='robot');const m=Math.min(live.length,Math.round(n*BRD.co.size));for(let i=0;i<m;i++){const f=live[i];f.dead=true;f.deadT=W.t;f.hp=0;if(f.n)f.n.fall=0}B.G=bdGarG(B);return m};
  if(k==='art'){const n=kill(Math.max(.25,(B.G||0)*MCW.art));line+=`: ${n} of theirs fall under their own guns`}
  else if(k==='gun'){const n=kill(MCW.gun);line+=`: ${n} of theirs cut down`}
  else if(k==='shield'){W2.fort=Math.max(0,(W2.fort||0)*(1-MCW.shield));Y.shield=1;line+=': their fortification is halved'}
  else if(k==='supply'){const from=X.them==='a'?W2.as:c.store,to=X.them==='a'?c.store:W2.as;let n=0;for(const g of['food','med']){const q=Math.floor((from[g]||0)*.5);if(q>0){inv.add(to,g,inv.take(from,g,q));n+=q}}line+=n?`: ${n} t of their food and medicine is yours`:': it was empty'}
  else if(k==='wounded'){const lost=Math.max(0,(Y.A0||0)-(B.A||0)),back=lost*MCW.wounded;if(back>0){B.A+=back;Y.back=(Y.back||0)+back}line+=back>0?`: ${fmt1(back)} of your side's companies will fight again`:': nobody of yours was down'}
  bdSay(B,line);try{stEv(S.player,'cwobj')}catch(e){}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;if(M&&M.cw&&s&&!H.mirror){if(s.cwObj){cwarObj(H,s.cwObj);return true}
    if(s.helm){const left=H.bd.foes.filter(f=>!f.dead&&f.k!=='robot').length;if(left){bdSay(H.bd,`${left} of theirs still hold the district: clear it first`);return true}M.cwTaken=1;bdSnd('hackOk');bdEnd(H,'win');return true}}return o.apply(this,arguments)}}
// ---- out: the zone's counts are what is left
function cwarDone(o,M){const P=S.player,Y=M.cw,c=coById(Y.cid),w=c&&pwOf(c.sid),W2=w&&w.war;if(!W2){feed('The fighting there is over.','info');return}const z=W2.z[Y.zi],X=cwarSides(W2,Y.side);
  const mine=Math.max(0,o.A||0),theirs=Math.max(0,o.G||0),lostM=Math.max(0,Y.A0-mine),lostT=Math.max(0,Y.G0-theirs);z[X.me]=mine;z[X.them]=theirs;
  if(M.cwTaken||theirs<=0&&mine>0)z.own=X.me;
  const down=o.res==='down';feed(`${M.cwTaken?'✓ Drop zone '+(Y.zi+1)+' taken for '+pwSideName(X.mine)+'.':down?'✕ You went down at drop zone '+(Y.zi+1)+'.':'You fell back from drop zone '+(Y.zi+1)+'.'} Your side lost ${fmt1(lostM)} compan${lostM===1?'y':'ies'}, theirs ${fmt1(lostT)}. ${fmt1(mine)} of yours and ${fmt1(theirs)} of theirs hold there now.`,M.cwTaken?'good':down?'bad':'info');
  try{if(M.cwTaken)stEv(P,'cwar')}catch(e){}
  if(down&&mine<=0){const holder=X.them==='d'?c.owner:null;if(holder&&holder!=='player'&&typeof cellStart==='function'){try{cellStart(P,c,M)}catch(e){lrErr(e)}}else feed('You wake aboard your ship.','warn')}}
// ---- the storyline: Act VI (colonies)
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===6);if(a&&!a.steps.some(s=>s[0]==='vi_cwar'))a.steps.push(['vi_cwar','Fight at a drop zone on foot and take it for your side',900,P=>stCt(P,'cwar')>=1])})();
// ---- the playtest menu: a ground war at Halcyon's colony, you fighting for the attacker
// set down on the ground the way a real landing does (p.landed={pfg:1,...}): a bare p.landed=true read as an asteroid landing, so the
// ship 'lost its rock', lifted off in hover and flew on unpiloted while you were on foot until it hit a hill (Matt, 9 Dec 2026: hull breached).
// The jump also cuts the take-off from the colony's pad short: its animation held the ship at the merchant pads, 900 m from the zone.
function ptCwar(at){const c=ptColony();if(!c)return null;const P=S.player;P.sworn=null;const w=pwOf(c.sid);w.war=null;w.cool=0;const W2=pwStart(c,'varkesh','ground');W2.ph='ground';W2.z.forEach(z=>{z.a=3;z.d=2;z.own='d'});P.pwm={sid:c.sid,side:'varkesh'};
  try{const F=bdFoot();if(!s6Armed()){F.own.w.carbine=1;F.wpn='carbine'}}catch(e){}if(P.docked)undock();const z=W2.z[0],put=()=>{const p=W.player;if(!p||LR)return;W.coAnim=null;W.coPadI=0;W.coPadC=null;p.x=z.x;p.z=z.z;p.vx=p.vy=p.vz=0;p.wx=p.wy=p.wz=0;p.pfHover=false;p._hv=null;apOn=false;qRot(p.q,0,0,1,_f);p.landed={pfg:1,aid:-1,t:W.t,x:z.x,z:z.z,yaw:Math.atan2(_f.x,_f.z)};pfGroundPlace(p,p.landed);p.shield=0;p.masked=true};put();setTimeout(put,300);setTimeout(put,800);P.troops=0;P.cargo.food=0;P.cargo.med=0;
  if(at==='walk')return c;const m=cwarEnter(c,0,'a');if(m)return m;try{if(!LR.bd)LR.site.def.tick(LR)}catch(e){lrErr(e)}if(at)return at(LR,c)||'';return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['cw_zone','Colony war','At a drop zone in a ground war (for the attacker)','F with nothing aboard takes you in on foot',()=>{const c=ptCwar('walk');return c&&typeof c==='object'?'':c||'No colony.'}],
  ['cw_fight','Colony war','On foot at a drop zone: your side\'s companies beside you','objectives in the streets; clear the district and take the key building',()=>ptCwar()||''],
  ['cw_obj','Colony war','At an objective (the enemy away)','F: spike the guns, set the charges, take the supplies, get the wounded out, take the gun',()=>ptCwar((H)=>{for(const f of H.bd.foes){f.off=true;f.x+=300}const s=H.st.find(s=>s.cwObj);if(!s)return'No objective.';H.x=s.x;H.z=s.z;H.y=s.y||0;H.room=s.room;ptFace(H,s.a[0],s.a[1]);return''})||'']);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['vi_cwar','cw_fight'])}
{const d=BD_SHIP.def,o=d.title;d.title=function(H){if(H&&H.mis&&H.mis.cw)return`${H.mis.name} · ground war`;return o.apply(this,arguments)}}
