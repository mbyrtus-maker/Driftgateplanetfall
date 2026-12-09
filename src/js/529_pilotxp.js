// ============================================================ Planetfall: Pilot XP and achievements (user, 27 Nov 2026: "publish pilot xp and achievements")
// From the Pilot XP design doc (https://claude.ai/artifact/NwRqEQzjpsELKbynDonmQY). XP rewards everything a pilot does; it fills
// Pilot levels (XP to the next level: round10(400 + 120 (L-1)^1.45) since 28 Nov 2026); every level banks a Level token, spent on cash (1,000 + 250 L cr
// from the Freeport Compact's treasury), a +1% perk (damage, hull, shields, reactor, afterburner, top speed; up to +10% each) or
// Rating XP (120 + 30 L points). L is capped at 20 for the values. Achievements: 24 one-time goals per callsign, 100 to 2,000 XP.
// Level, XP, tokens, perks, achievements and lifetime counters belong to the callsign (the Legend record on this device) and carry
// into every galaxy; exploration firsts reset each galaxy. Humans only; nothing inside Training (finishing it pays 500 once) or
// from dev tools. The host decides XP; each device keeps its own pilot's record.
// Ledger: cash tokens move credits from the Compact's treasury to the pilot (counted credits); perks and XP are not goods.
const PXC={hour:3600,cap:600,jobFall:1800,killWin:300,killN:10,perkMax:10,
  kill:{small:40,big:80,cap:400,hive:600,rob:60},site:{sys:150,land:200,anom:250,place:100},job:[80,40],stand:30,
  build:{lair:300,depot:600,station:1200,colony:1500,bld:150},claim:300,decl:500,strike:300,train:500,
  perks:[['dmg','Weapon damage'],['hull','Hull strength'],['shield','Shield capacity'],['reactor','Reactor (capacity and recharge)'],['ab','Afterburner (energy drain)'],['spd','Top speed']]};
const PX_BIG=new Set(['heavy','bomber','gunboat']);
const PX_ACH=[
  ['first','First Light','Finish Training',0],['signed','Signed On','Finish your first paid job',0],['blooded','Blooded','Win your first dogfight',0],
  ['rock','Rock Hound','Cut 100 t of ore',0,'ore',100],['haul','Long Haul','Finish a job of 4 or more jumps',0],['surface','Surface Tension','Land on a planet',0],
  ['cart','Cartographer','Enter every system in one galaxy',1,'gsys',0],['anom','Anomalist','Scan 10 anomalies',1,'anom',10],['flag','Flag Bearer','Claim 5 outposts with Control Markers',1,'claim',5],
  ['ace','Ace','25 kills in one galaxy',1,'gkills',25],['prop','Proprietor','Build a Depot',1],['payroll','Payroll','Have 3 crews working at once',1,'crews',3],
  ['smug','Smuggler','Finish 5 black-market runs',1,'bm',5],['rated','Rated','Reach Contractor Rating 6',1,'rating',6],
  ['capk','Capital Killer','Destroy a Destroyer or Carrier',2],['hive','Hive Breaker','Destroy a Brood Hive Ship',2],['founder','Founder','Found a colony',2],
  ['holdout','Holdout','Beat off 3 strikes on your bases',2,'strike',3],['freecap','Free Captain','Finish a galaxy as Unbound',2],['frated','Fully Rated','Reach Contractor Rating 10',2,'rating',10],
  ['victor','Victor','Win a galaxy',2],['power','Power in Your Own Right','Declare as a faction and hold 3 systems',3,'held',3],
  ['triple','Triple Crown','Win galaxies for Halcyon, Varkesh and Ostrova',3,'crowns',3],['legend','Legendary Ace','Reach Legend level 10',3,'leglv',10]];
const PX_TIER=[['Bronze',100],['Silver',400],['Gold',1000],['Legendary',2000]];
// (user, 28 Nov 2026: "XP is a little too easy, I got to level 11 in barely any time") steeper: round10(400 + 120 (L-1)^1.45),
// about 20,000 XP to level 11 (was 7,560) and 79,000 to level 20 (was 25,600). Levels already reached are kept.
function pxNeed(L){return Math.round((400+120*Math.pow(Math.max(0,L-1),1.45))/10)*10}
function pxFresh(){return{xp:0,plv:1,into:0,tok:0,perk:{},ach:{},cnt:{},log:[]}}
function pxClean(o){const p=pxFresh();if(!o||typeof o!=='object')return p;p.xp=Math.max(0,+o.xp||0);p.plv=Math.max(1,o.plv|0||1);p.into=Math.max(0,+o.into||0);p.tok=Math.max(0,o.tok|0);
  for(const[k]of PXC.perks)p.perk[k]=Math.max(0,Math.min(PXC.perkMax,(o.perk&&o.perk[k])|0));p.ach=Object.assign({},o.ach||{});p.cnt=Object.assign({},o.cnt||{});p.log=Array.isArray(o.log)?o.log.slice(-20):[];return p}
function pxOf(P){if(!P)return null;if(!P.px)P.px=pxFresh();return P.px}
function pxG(P){return P.pxg||(P.pxg={sys:{},land:{},place:{},hr:{},dest:{},kc:{},kills:0,base:{},bld:{},decl:0,dock:null,prevDock:null,fr:0})}
function pxHuman(P){return!!P&&allPilots().includes(P)}
function pxLive(){return!!S&&!S.training&&!NET.cl}
// the pilot on this screen (inside runAs, S.player is a guest's record and CTX names the guest)
function pxLocal(P){return!!P&&P===S.player&&(!CTX||CTX===NET.me)}
function pxKeyOf(P){return pkeyOf(P)}
function pxPerkK(P,k){return((P&&P.px&&P.px.perk[k])||0)/100}
// ---- the one entry point
function xpAdd(P,n,why,bucket){if(!pxLive()||!pxHuman(P))return 0;n=Math.round(n);if(!(n>0))return 0;
  if(bucket){const G=pxG(P),h=G.hr[bucket]||(G.hr[bucket]={t:S.T,got:0});if(S.T-h.t>=PXC.hour){h.t=S.T;h.got=0}n=Math.min(n,PXC.cap-h.got);if(n<=0)return 0;h.got+=n}
  const X=pxOf(P);X.xp+=n;X.into+=n;X.log.push({t:S.T,n,why});if(X.log.length>20)X.log.shift();let up=0;
  while(X.into>=pxNeed(X.plv)){X.into-=pxNeed(X.plv);X.plv++;X.tok++;up++}
  const k=pxKeyOf(P),me=pxLocal(P);
  if(me)pxFloat(`+${n} XP · ${why}`);
  if(up){const msg=`★ Pilot level ${X.plv} · token ready (${X.tok} banked). Spend it on the Pilot page.`;if(me){feed(msg,'good')}else keyFeed(k,msg,'good')}
  pxDirty=1;return n}
function pxCnt(P,key,n){const X=pxOf(P);X.cnt[key]=(X.cnt[key]||0)+(n==null?1:n);pxDirty=1;return X.cnt[key]}
// ---- achievements
function pxAchDef(id){return PX_ACH.find(a=>a[0]===id)}
function pxEarn(P,id){if(!pxLive()||!pxHuman(P))return;const X=pxOf(P);if(X.ach[id])return;const A=pxAchDef(id);if(!A)return;X.ach[id]=S.T||1;const T=PX_TIER[A[3]];
  const msg=`🏆 Achievement: ${A[1]} (${T[0]}) · ${A[2]}.`;if(pxLocal(P)){feed(msg,'good')}else keyFeed(pxKeyOf(P),msg,'good');xpAdd(P,T[1],`achievement: ${A[1]}`)}
function pxProg(P,key){const X=pxOf(P),G=pxG(P),rec=P.name?legPeek(P.name):null;
  switch(key){case'gsys':return Object.keys(G.sys).length;case'gkills':return G.kills;case'rating':return ratingOf(P);
    case'crews':return pxCrews(P);case'held':return P.decl?new Set(myStations(P).map(R=>R.sid)).size:0;
    case'crowns':{if(!pxLocal(P)&&P.pxLeg&&P.pxLeg.wins)return P.pxLeg.wins.length;const w=(rec&&rec.wins)||{};return FAC_IDS.filter(f=>w[f]).length}case'leglv':return!pxLocal(P)&&P.pxLeg?P.pxLeg.lvl:rec?legLevel(rec.pts):0;
    default:return X.cnt[key]||0}}
function pxCrews(P){let n=0;for(const R of myDepots(P))n+=(R.crew||[]).filter(c=>c&&c.job&&c.job!=='idle').length;return n}
function pxAchCheck(P){const X=pxOf(P);for(const A of PX_ACH){if(X.ach[A[0]]||!A[4])continue;const need=A[4]==='gsys'?SECTOR_DEFS.length:A[5];if(pxProg(P,A[4])>=need)pxEarn(P,A[0])}}
// ---- the callsign record: load into the galaxy, keep the best, write back
let pxDirty=0,pxSaveT=0;
function pxRecGet(name){const r=name&&legPeek(name);return r&&r.px?pxClean(r.px):null}
function pxAdopt(P){if(!P||!P.name)return;const R=pxRecGet(P.name),X=P.px?pxClean(P.px):null;P.px=!X?(R||pxFresh()):(R&&R.xp>X.xp?R:X)}
let pxSavedSig='';
function pxPersist(force){if(!S||S.training||!S.player||!S.player.name||!S.player.px)return;if(NET.cl){const X=S.player.px,sig=X.xp+'|'+X.tok+'|'+JSON.stringify(X.perk)+'|'+Object.keys(X.ach).length;if(sig!==pxSavedSig){pxSavedSig=sig;pxDirty=1}}if(!force&&!pxDirty)return;if(!force&&performance.now()-pxSaveT<4000)return;
  pxSaveT=performance.now();pxDirty=0;try{const d=legLoad(),r=legRec(S.player.name,d);if(!r)return;const cur=r.px&&+r.px.xp||0;if(S.player.px.xp>=cur){r.px=pxClean(S.player.px);legSave(d)}}catch(e){console.error(e)}}
{const o=legPack;legPack=function(name){const r=o.apply(this,arguments);try{const p=pxRecGet(name);if(p)r.px=p;const rec=legPeek(name);r.pxWins=rec?FAC_IDS.filter(f=>rec.wins&&rec.wins[f]):[]}catch(e){}return r}}
{const o=legendStart;legendStart=function(P,pk){const r=o.apply(this,arguments);try{if(!S||S.training)return r;const X=pk&&pk.px?pxClean(pk.px):null;P.px=X||pxRecGet(P.name)||pxFresh();P.pxg=null;P.pxLeg={lvl:(pk&&pk.lvl)|0,wins:(pk&&Array.isArray(pk.pxWins))?pk.pxWins.filter(f=>FAC_IDS.includes(f)):null}}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{if(S&&!S.training&&S.player)pxAdopt(S.player)}catch(e){console.error(e)}return r}}
// ---- perks on the ship's stats (the pilot behind a stats call is found through its tune, as the makers' traits do)
{const o=shipStats;shipStats=function(fac,cls,T,U){const B=o.apply(this,arguments);try{if(!S||S.training)return B;const P=U&&typeof U==='object'&&typeof SYS_P!=='undefined'?SYS_P.get(U):null;if(!P||!P.px)return B;
  const k=n=>pxPerkK(P,n);if(k('dmg'))B.dmg*=1+k('dmg');if(k('hull'))B.hull*=1+k('hull');if(k('shield'))B.sCap*=1+k('shield');if(k('reactor')){B.eCap*=1+k('reactor');B.eRegen*=1+k('reactor')}
  if(k('ab'))B.boostK=(B.boostK||1)*(1-k('ab'));if(k('spd'))B.maxSpd*=1+k('spd')}catch(e){}return B}}
// ---- spending tokens
// cash (user, 27 Nov 2026: "Tokens should start at 5k with a max of 10k"): 5,000 cr at level 2 (the first token), +250 a level, 10,000 cr from level 22
function pxTokVal(P,what){const L=Math.min(20,pxOf(P).plv);return what==='cash'?Math.min(10000,4500+250*pxOf(P).plv):what==='rate'?120+30*L:1}
function pxSpend(P,arg){const X=pxOf(P);if(!(X.tok>0))return'No tokens banked: each Pilot level grants one.';const[what,tr]=String(arg).split(':');
  if(what==='cash'){const n=pxTokVal(P,'cash'),T=S.econ.treasury.neutral||0;if(T<n)return`The Freeport Compact's treasury can't pay ${fmt(n)} cr right now.`;const got=payKey(pxKeyOf(P),'neutral',n);if(!(got>0))return'The Compact could not pay.';X.tok--;pxDirty=1;return`✓ Token spent: ${fmt(got)} cr from the Freeport Compact.`}
  if(what==='rate'){if(ratingOf(P)>=10)return'You are at Contractor Rating 10 already.';const n=pxTokVal(P,'rate');X.tok--;rpAdd(P,n,'a Level token');pxDirty=1;return`✓ Token spent: ${n} points toward your Contractor Rating.`}
  if(what==='perk'){const D=PXC.perks.find(p=>p[0]===tr);if(!D)return'Pick a perk track.';if((X.perk[tr]||0)>=PXC.perkMax)return`${D[1]} is at +${PXC.perkMax}% already.`;X.tok--;X.perk[tr]=(X.perk[tr]||0)+1;pxDirty=1;
    if(P===S.player&&W&&W.player)refreshPlayerStats();return`✓ Token spent: ${D[1]} +${X.perk[tr]}%.`}
  return'Pick what to spend the token on.'}
{DOCK_ACT.on(["pxtok"],o=>function(act,arg){if(act!=='pxtok')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}dockErr=pxSpend(S.player,arg)},'493_handover');}
// ---- XP sources
// exploring (every pilot, checked each second), docking places, landings, buildings, declaring, Rating
function pxTick(){if(!pxLive())return;for(const P of allPilots()){if(!P)continue;if(!P.px){if(P.name)pxAdopt(P);else P.px=pxFresh()}const G=pxG(P),sid=P.sector;
    if(!G.init){G.init=1;if(sid){G.sys[sid]=1;G.place[sid]=1}}
    if(sid&&DEF[sid]&&!G.sys[sid]){const first=!Object.keys(G.sys).length;G.sys[sid]=1;if(!first)xpAdd(P,PXC.site.sys,`new system: ${DEF[sid].name}`)}
    if(P.docked){const key=P.sector+':'+P.docked+(P.docked==='col'?':'+P.colId:'');if(G.dock!==key){G.prevDock=G.dock;G.dock=key}
      const R=S.stations[sid],place=sid==='wr'?'Scrapheart Haven':FREEPORTS.some(F=>F.sid===sid)&&P.docked==='station'?R&&R.name:R&&R.rum&&P.docked==='station'?R.name+' hidden market':null;
      if(place&&!G.place[sid]){G.place[sid]=1;xpAdd(P,PXC.site.place,`first dock: ${place}`)}}
    // bases and buildings
    for(const L of lairsOf(P))if(!G.base['l'+L.id]){G.base['l'+L.id]=1;xpAdd(P,PXC.build.lair,'Lair built')}
    for(const R of myDepots(P)){if(!G.base['d'+R.sid]){G.base['d'+R.sid]=1;xpAdd(P,PXC.build.depot,'Depot built');pxEarn(P,'prop')}if(R.pst&&!G.base['s'+R.sid]){G.base['s'+R.sid]=1;xpAdd(P,PXC.build.station,'Station built')}
      const n=(R.bld||[]).length+Object.values(devOf(R)).reduce((a,b)=>a+(+b||0),0),was=G.bld[R.sid];if(was==null)G.bld[R.sid]=n;else if(n>was){xpAdd(P,PXC.build.bld*(n-was),'building finished');G.bld[R.sid]=n}}
    for(const c of(S.cols||[]))if(c.owner==='player'&&(c.pid||'me')===pxKeyOf(P)&&!G.base['c'+c.id]){G.base['c'+c.id]=1;if(S.T-(c.t0||0)<60){xpAdd(P,PXC.build.colony,'colony founded');pxEarn(P,'founder')}}
    if(P.decl&&!G.decl){G.decl=1;xpAdd(P,PXC.decl,'faction declared')}
    pxAchCheck(P)}
  // guests: landings and ore cut, read from the guest's ship in the host's world
  for(const k in(S.pilots||{})){if(isMe(k))continue;const P=S.pilots[k],e=MP.rp&&MP.rp[k];if(!P||!P.px||!e||!e.alive)continue;const G=pxG(P);
    try{if(!P.docked&&typeof pfIn==='function'&&pfIn(e)&&pfSurf(P.sector)&&(e.landed||e.y-PF.Y<60)&&!G.land[P.sector]){G.land[P.sector]=1;xpAdd(P,PXC.site.land,`first landing: ${(PLANETS[P.sector]||{}).name||DEF[P.sector].name}`);pxCnt(P,'land');pxEarn(P,'surface')}}catch(er){}
    let m=0;for(const r of RAWS)m+=P.cargo[r]||0;if(e.mining&&G.ore0!=null&&m>G.ore0)pxMine(P,m-G.ore0,P.mtool==='mlaser'?3:2);G.ore0=m}
  // a landing on a planet's surface (the pilot flying here)
  try{const p=W&&W.player,P=S.player;if(p&&!P.docked&&typeof pfIn==='function'&&pfIn(p)&&typeof pfSurf==='function'&&pfSurf(W.sid)&&(p.landed||p.y-PF.Y<60)){const G=pxG(P);if(!G.land[W.sid]){G.land[W.sid]=1;xpAdd(P,PXC.site.land,`first landing: ${(PLANETS[W.sid]||{}).name||DEF[W.sid].name}`);pxCnt(P,'land');pxEarn(P,'surface')}}}catch(e){}
  pxPersist()}
{let acc=0;HUD_H.on(null,h=>function(){const r=h.apply(this,arguments);try{const t=performance.now();if(t-acc>1000){acc=t;pxTick()}pxHud()}catch(e){console.error(e)}return r},'493_handover');}
// anomalies
{const o=anomOpen;anomOpen=function(sid,A,k){const r=o.apply(this,arguments);try{const P=xPilotOfKey(k)||S.player;if(xpAdd(P,PXC.site.anom,'anomaly scanned'))pxCnt(P,'anom')}catch(e){}return r}}
// jobs: a paid job (80 + 40 a jump, less to the same destination within 30 min), and standing work (30 a point)
function pxJumps(P){const G=pxG(P),a=String(G.prevDock||'').split(':')[0],b=P.sector;return a&&b&&HOP[a]&&HOP[a][b]!=null?HOP[a][b]:0}
function pxJob(P,what,jumps){if(!pxLive()||!pxHuman(P))return;const G=pxG(P),sid=P.sector,L=(G.dest[sid]=(G.dest[sid]||[]).filter(t=>S.T-t<PXC.jobFall));const f=L.length===0?1:L.length===1?.75:.5;L.push(S.T);
  const j=jumps==null?pxJumps(P):jumps;xpAdd(P,(PXC.job[0]+PXC.job[1]*j)*f,what||'job done');pxCnt(P,'jobs');pxEarn(P,'signed');if(j>=4)pxEarn(P,'haul')}
{const o=standWork;standWork=function(P,f,n,what){const r=o.apply(this,arguments);try{if(n>0&&!pxInKill&&pxHuman(P)){pxJob(P,what?`job: ${what}`:'job done');xpAdd(P,PXC.stand*n,'standing work')}}catch(e){}return r}}
function pxDeliv(o){return function(P){const r=o.apply(this,arguments);try{if(String(r).startsWith('✓'))pxJob(P,'delivery')}catch(e){}return r}}
mfjDeliver=pxDeliv(mfjDeliver);oreqDeliver=pxDeliv(oreqDeliver);rsjDeliver=pxDeliv(rsjDeliver);
{const o=ujDone;ujDone=function(P){const r=o.apply(this,arguments);try{pxJob(P,'Unbound job')}catch(e){}return r}}
{const o=pjxDone;pjxDone=function(j){const r=o.apply(this,arguments);try{pxJob(S.player,'planet job')}catch(e){}return r}}
{const o=openDock;openDock=function(){const P=S&&S.player,had=P&&P.run;const r=o.apply(this,arguments);try{if(had&&!P.run&&!NET.cl){pxJob(P,'black-market run');if(pxCnt(P,'bm')>=5)pxEarn(P,'smug')}}catch(e){}return r}}
// combat: kills of ships hostile to you (shared kills half each), capitals, the Brood's Hive Ships; Unbound raids
let pxInKill=0;
{const o=payKill;payKill=function(e,src,at){let r;pxInKill++;try{r=o.apply(this,arguments)}finally{pxInKill--}try{if(!pxLive())return r;const D=e.dmg||{},kp=at&&at.gk?at.gk:at&&at.src&&at.src.rp,killer=kp||(src==='player'?'me':null);let tot=0;for(const k in D)if(k!=='_ai')tot+=D[k];
  const ks=new Set();for(const k in D)if(k!=='_ai'&&tot>0&&D[k]/tot>=.05)ks.add(k);if(killer)ks.add(killer);
  for(const k of ks){const P=xPilotOfKey(k);if(!pxHuman(P))continue;const unb=!!S.unb||P.faction==='pirate';if(!unb&&!pilotHostile(P,e.side))continue;
    const tk=e.tok,cap=e.role==='frigate'&&tk,hive=cap&&e.side==='brood'&&tk.cls==='carrier';let n,what;
    if(hive){n=PXC.kill.hive;what='Hive Ship destroyed';pxEarn(P,'hive')}else if(cap){n=PXC.kill.cap;what='capital ship destroyed';if(tk.cls==='carrier'||tk.cls==='frigate')pxEarn(P,'capk')}
    else if(unb&&(e.role==='trader'||e.role==='hauler')){n=PXC.kill.rob;what='trader robbed'}else{n=PX_BIG.has(e.cls)?PXC.kill.big:PXC.kill.small;what=`${CLASSES[e.cls]?CLASSES[e.cls].name:'ship'} destroyed`}
    if(!cap){const G=pxG(P),L=(G.kc[e.cls]=(G.kc[e.cls]||[]).filter(t=>S.T-t<PXC.killWin));L.push(S.T);if(L.length>PXC.killN)n/=2}
    if(k!==killer)n/=2;xpAdd(P,n,what);if(k===killer){pxG(P).kills++;pxCnt(P,'kills');pxEarn(P,'blooded')}}}catch(er){console.error(er)}return r}}
// mining: tonnes cut by laser (3) or charges (2), up to 600 an hour
function pxMine(P,t,per){if(!(t>0)||!pxHuman(P))return;const G=pxG(P);G.fr+=t*per;const n=Math.floor(G.fr);if(n>=1){G.fr-=n;xpAdd(P,n,'ore cut','mine')}pxCnt(P,'ore',t)}
{const o=blCollect;blCollect=function(e,P){const m0=invMass(P.cargo);const r=o.apply(this,arguments);try{if(pxLive()&&pxLocal(P))pxMine(P,invMass(P.cargo)-m0,2)}catch(er){}return r}}
{const o=mlCut;mlCut=function(e,P){const m0=invMass(P.cargo);const r=o.apply(this,arguments);try{if(pxLive()&&pxLocal(P))pxMine(P,invMass(P.cargo)-m0,3)}catch(er){}return r}}
// trade: 1 XP per 50 cr of profit over what you paid (an even share of the hold's cost per unit), up to 600 an hour; hidden-market sales likewise
function pxBasis(P){return P.pxCost||(P.pxCost={})}
{DOCK_ACT.on(null,o=>function(act,arg){const P=S&&S.player;if(!pxLive()||!P||!['buy','sell','fence','launder'].includes(act))return o.apply(this,arguments);
  const k=String(arg).split(':')[0],n0=P.cargo[k]||0,cr0=P.credits;const r=o.apply(this,arguments);
  try{const dn=(P.cargo[k]||0)-n0,dc=P.credits-cr0,B=pxBasis(P),b=B[k]||(B[k]={n:0,cr:0});
    if(act==='buy'&&dn>0&&dc<0){b.n+=dn;b.cr+=-dc}
    else if(dn<0&&dc>0){const sold=-dn,unit=b.n>0?b.cr/b.n:0,use=Math.min(sold,b.n);b.n-=use;b.cr-=unit*use;const profit=dc-unit*use;if(profit>0)xpAdd(P,Math.floor(profit/50),act==='sell'?'sale at a profit':'hidden-market sale',act==='sell'?'trade':'hook')}}catch(e){console.error(e)}return r},'493_handover');}
// war: an outpost claimed with a Control Marker; a raid on your base beaten off
{const o=fbClaim;fbClaim=function(o2,f,by){const r=o.apply(this,arguments);try{const P=xPilotOfKey(by==='me'?'me':by);if(xpAdd(P,PXC.claim,'outpost claimed'))pxCnt(P,'claim')}catch(e){}return r}}
{const o=raidWipe;raidWipe=function(r){try{const R=r&&r.dep&&S.stations[r.dep];if(R&&R.owner==='player'&&pxLive()){const P=xPilotOfKey(R.pid||'me');if(xpAdd(P,PXC.strike,'strike on your base beaten off'))pxCnt(P,'strike')}}catch(e){}return o.apply(this,arguments)}}
// the galaxy's end: Victor, Free Captain
{const o=legAward;legAward=function(side){try{if(S&&!S.training&&!NET.cl)for(const P of allPilots()){if(!P)continue;const k=P.pid||'me';if(S.unb)pxEarn(P,'freecap');else if(FAC_IDS.includes(side)&&legEarned(k,side))pxEarn(P,'victor')}}catch(e){console.error(e)}const r=o.apply(this,arguments);pxPersist(true);return r}}
// Training: finishing a course pays 500 XP once per callsign, straight into the record (nothing inside Training earns XP)
function pxTrainDone(){const T=S&&S.training;if(!T||T.pxDone||!T.plan||!T.plan.length||trCur())return;T.pxDone=1;const nm=(S.player&&S.player.name)||cleanCall(($('mpName')||{}).value||'');if(!nm)return;
  try{const d=legLoad(),r=legRec(nm,d);if(!r)return;const X=pxClean(r.px);if(X.cnt.trained)return;X.cnt.trained=1;const add=PXC.train+(X.ach.first?0:PX_TIER[0][1]);X.ach.first=X.ach.first||1;X.xp+=add;X.into+=add;
    X.log.push({t:0,n:add,why:'Training finished, and First Light'});while(X.into>=pxNeed(X.plv)){X.into-=pxNeed(X.plv);X.plv++;X.tok++}r.px=X;legSave(d);feed(`★ Training finished: +${add} XP for ${nm}, Pilot level ${X.plv}. Achievement: First Light.`,'good');flash(`+${add} XP · Training finished`)}catch(e){console.error(e)}}
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.training)pxTrainDone()}catch(e){}return r},'493_handover');}
// ---- the HUD: a bar under the ship's name, floating gains; click it for the Pilot page
function pxHudEl(){let el=$('hPx');if(el)return el;const s=$('hShip');if(!s)return null;el=document.createElement('div');el.id='hPx';el.title='Pilot XP: click for the Pilot page';
  el.innerHTML='<div class="pxl"><span class="pxt"></span><span class="pxk"></span></div><div class="pxb"><i></i></div><div class="pxf"></div>';s.insertAdjacentElement('afterend',el);el.addEventListener('click',e=>{e.stopPropagation();pxOpen()});return el}
let pxSeenLog=null,pxPanelSig='';
function pxHud(){const el=pxHudEl();if(!el)return;const P=S&&S.player;if(!P||S.training||!P.px){el.hidden=true;return}el.hidden=false;const X=P.px,need=pxNeed(X.plv);
  if(NET.cl){const L=X.log||[],last=L[L.length-1],key=last?last.t+'|'+last.n+'|'+last.why:'';if(pxSeenLog==null)pxSeenLog=key;else if(key!==pxSeenLog){let i=L.findIndex(l=>l.t+'|'+l.n+'|'+l.why===pxSeenLog);for(const l of L.slice(i+1))pxFloat(`+${l.n} XP · ${l.why}`);pxSeenLog=key}
    pxPersist()}
  {const sig=X.xp+'|'+X.tok+'|'+JSON.stringify(X.perk);if($('pxPanel')&&sig!==pxPanelSig){pxPanelSig=sig;pxPanelDraw()}else pxPanelSig=sig}
  el.querySelector('.pxt').textContent=`Pilot ${X.plv} · ${fmt(Math.floor(X.into))} / ${fmt(need)} XP`;el.querySelector('.pxk').textContent=X.tok?` ★ ${X.tok} token${X.tok>1?'s':''}`:'';el.querySelector('.pxb i').style.width=Math.min(100,X.into/need*100)+'%'}
function pxFloat(t){if(CTX&&CTX!==NET.me)return;const el=pxHudEl();if(!el)return;const f=el.querySelector('.pxf'),s=document.createElement('span');s.textContent=t;f.appendChild(s);setTimeout(()=>s.remove(),2600);while(f.children.length>3)f.firstChild.remove()}
{const st=document.createElement('style');st.textContent=`#hPx{margin:2px 0 6px;cursor:pointer;pointer-events:auto;max-width:300px}#hPx .pxl{font:600 9px/1.3 var(--mono,monospace);letter-spacing:.06em;color:var(--dim,#9aa8c0);white-space:nowrap}#hPx .pxk{color:var(--gold,#f0c850)}
#hPx .pxb{height:3px;background:rgba(255,255,255,.12);border-radius:2px;overflow:hidden;margin-top:2px}#hPx .pxb i{display:block;height:100%;background:var(--gold,#f0c850)}#hPx .pxf{position:relative;height:0}
#hPx .pxf span{position:absolute;left:0;top:0;white-space:nowrap;font:600 9px/1 var(--mono,monospace);color:#7fe0a0;animation:pxup 2.6s ease-out forwards}@keyframes pxup{0%{opacity:0;transform:translateY(0)}10%{opacity:1}100%{opacity:0;transform:translateY(-22px)}}
#pxPanel{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(4,8,16,.6)}#pxPanel>div{width:min(860px,94vw);max-height:88vh;overflow:auto;background:var(--panel,#0b1322);border:1px solid var(--line,#24324a);border-radius:10px;padding:18px 22px}
.pxach{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}.pxach>div{border:1px solid var(--line,#24324a);border-radius:6px;padding:7px 9px;font-size:12px}.pxach .ok{border-color:var(--gold,#f0c850)}.pxach .bar{height:3px;background:rgba(255,255,255,.1);margin-top:5px}.pxach .bar i{display:block;height:100%;background:var(--gold,#f0c850)}`;document.head.appendChild(st)}
// ---- the Pilot page (dock tab, and a panel in flight)
function pxHtml(P){const X=pxOf(P),need=pxNeed(X.plv),L=Math.min(20,X.plv),cr=pxTokVal(P,'cash'),rt=pxTokVal(P,'rate'),T=S.econ.treasury.neutral||0,can=X.tok>0;
  let h=`<div style="display:flex;gap:28px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px"><div><div class="note" style="margin:0">Pilot level</div><div style="font-size:30px;font-weight:600">${X.plv}</div></div>
    <div style="flex:1;min-width:220px"><div class="note" style="margin:0 0 4px">${fmt(Math.floor(X.into))} / ${fmt(need)} XP to level ${X.plv+1} · ${fmt(Math.floor(X.xp))} XP in all, with the callsign ${esc(P.name||'')}</div><div style="height:6px;background:rgba(255,255,255,.1);border-radius:3px;overflow:hidden"><i style="display:block;height:100%;width:${Math.min(100,X.into/need*100)}%;background:var(--gold,#f0c850)"></i></div></div>
    <div><div class="note" style="margin:0">Tokens banked</div><div style="font-size:30px;font-weight:600;color:var(--gold,#f0c850)">${X.tok}</div></div></div>`;
  h+=`<div class="h3">Spend a token</div><p class="note" style="margin:0 0 8px">Each Pilot level grants one token. Cash grows 250 cr a level from 5,000 to 10,000; Rating XP grows to level 20.</p><div class="tblw"><table class="t"><tbody>
    <tr><td><b>Cash</b><br><span class="note" style="margin:0">From the Freeport Compact's treasury (${fmt(Math.floor(T))} cr there now)</span></td><td class="r">${fmt(cr)} cr</td><td class="r"><button class="btn sm" data-act="pxtok" data-arg="cash" ${can&&T>=cr?'':'disabled'}>Take</button></td></tr>
    <tr><td><b>Rating XP</b><br><span class="note" style="margin:0">Toward your Contractor Rating (now ${ratingOf(P)})</span></td><td class="r">${rt} points</td><td class="r"><button class="btn sm" data-act="pxtok" data-arg="rate" ${can&&ratingOf(P)<10?'':'disabled'}>Take</button></td></tr></tbody></table></div>`;
  h+=`<div class="h3" style="margin-top:16px">Perk tracks · +1% a token, up to +${PXC.perkMax}% each, on every hull</div><div class="tblw"><table class="t"><tbody>${PXC.perks.map(([k,nm])=>{const v=X.perk[k]||0;return`<tr><td>${esc(nm)}</td><td class="r">+${v}%</td><td style="width:40%"><div style="height:4px;background:rgba(255,255,255,.1)"><i style="display:block;height:100%;width:${v*10}%;background:var(--gold,#f0c850)"></i></div></td><td class="r"><button class="btn sm" data-act="pxtok" data-arg="perk:${k}" ${can&&v<PXC.perkMax?'':'disabled'}>+1%</button></td></tr>`}).join('')}</tbody></table></div>`;
  const got=PX_ACH.filter(a=>X.ach[a[0]]).length;
  h+=`<div class="h3" style="margin-top:16px">Achievements · ${got} / ${PX_ACH.length}</div><div class="pxach">${PX_ACH.map(A=>{const ok=!!X.ach[A[0]],T2=PX_TIER[A[3]];let bar='';if(!ok&&A[4]){const need2=A[4]==='gsys'?SECTOR_DEFS.length:A[5],v=Math.min(need2,pxProg(P,A[4]));bar=`<div class="note" style="margin:3px 0 0">${fmt(Math.floor(v))} / ${fmt(need2)}</div><div class="bar"><i style="width:${v/need2*100}%"></i></div>`}
    return`<div class="${ok?'ok':''}"><b style="${ok?'color:var(--gold,#f0c850)':''}">${ok?'🏆 ':''}${esc(A[1])}</b> <span class="note" style="margin:0">${T2[0]} · ${fmt(T2[1])} XP</span><br><span class="note" style="margin:0">${esc(A[2])}</span>${bar}</div>`}).join('')}</div>`;
  h+=`<div class="h3" style="margin-top:16px">Recent XP</div>${X.log.length?`<div class="tblw"><table class="t"><tbody>${X.log.slice().reverse().map(l=>`<tr><td>${esc(l.why)}</td><td class="r" style="color:#7fe0a0">+${fmt(l.n)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Nothing yet: explore, take jobs, fight, mine, trade and build.</div>'}`;
  return h}
{const g=DOCK_TOP.findIndex(x=>x[0]==='company');DOCK_TOP.splice(g<0?DOCK_TOP.length:g+1,0,['pilot','Pilot',['pilot']])}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(S&&!S.training&&P&&P.px&&!tabs.some(t=>t[0]==='pilot'))tabs.push(['pilot',P.px.tok?`Pilot ★${P.px.tok}`:'Pilot'])}catch(e){}return r}}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='pilot'&&S&&S.player&&S.player.px){const B=$('dBody');if(B)B.innerHTML=pxHtml(S.player)}}catch(e){console.error(e)}return r},'493_handover');}
function pxOpen(){if(!S||S.training||!S.player||!S.player.px)return;if(S.player.docked){dockTab='pilot';renderDock();return}let el=$('pxPanel');if(!el){el=document.createElement('div');el.id='pxPanel';document.body.appendChild(el);
    el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-px="close"]')){el.remove();return}const b=e.target.closest('[data-act="pxtok"]');if(b&&!b.disabled){dockErr='';dockAction('pxtok',b.dataset.arg);pxPanelDraw()}})}pxPanelDraw()}
function pxPanelDraw(){const el=$('pxPanel');if(!el)return;el.innerHTML=`<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div class="h2" style="margin:0">Pilot</div><button class="btn sm" data-px="close">Close</button></div>${dockErr&&/token|treasury|Rating|perk|\+\d+%/i.test(dockErr)?`<p class="note" style="margin:0 0 8px">${esc(dockErr)}</p>`:''}${pxHtml(S.player)}</div>`}
{const o=exitSector;exitSector=function(){const el=$('pxPanel');if(el)el.remove();return o.apply(this,arguments)}}
// save the record when the page closes, and with the galaxy's own save
addEventListener('beforeunload',()=>{try{pxPersist(true)}catch(e){}});
{const o=save;save=function(){const r=o.apply(this,arguments);try{pxPersist(true)}catch(e){}return r}}

try{CO_REMOTE.add('pxtok')}catch(e){}
// ---- (user, 27 Nov 2026: "Pilot level should be displayed in the upper left, levels and achievements earned should be
// displayed at the center of the screen excitedly!") a level badge at the top of the upper-left HUD, and a centre-screen
// celebration for each level and achievement, one after another (host, single player and guests alike)
function pxBadge(){let el=$('hPxLv');if(el)return el;const T=$('hTL'),s=$('hSec');if(!T||!s)return null;el=document.createElement('div');el.id='hPxLv';el.title='Pilot level: click for the Pilot page';
  el.addEventListener('click',e=>{e.stopPropagation();pxOpen()});T.insertBefore(el,s);return el}
const PXCQ=[];let pxCBusy=0;
function pxCelebrate(o){if(CTX&&CTX!==NET.me)return;PXCQ.push(o);if(!pxCBusy)pxCNext()}
function pxCNext(){const o=PXCQ.shift();if(!o){pxCBusy=0;return}pxCBusy=1;let el=$('pxCele');if(!el){el=document.createElement('div');el.id='pxCele';document.body.appendChild(el)}
  const sparks=Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;--d:${(i%3)*.08}s"></i>`).join('');
  el.className=o.kind;el.innerHTML=o.kind==='lvl'?`<div class="pxcw">${sparks}<div class="k1">Pilot level up!</div><div class="k2">${o.lv}</div><div class="k3">★ Level token ready · ${o.tok} banked</div><div class="k4">Spend it on the Pilot page: cash, Rating or a +1% perk</div></div>`
    :`<div class="pxcw">${sparks}<div class="k1">🏆 Achievement unlocked!</div><div class="k2a">${esc(o.name)}</div><div class="k3"><span class="tier t${o.tier}">${esc(PX_TIER[o.tier][0])}</span> +${fmt(PX_TIER[o.tier][1])} XP</div><div class="k4">${esc(o.desc)}</div></div>`;
  el.hidden=false;void el.offsetWidth;el.classList.add('on');try{SFX.ping&&SFX.ping();setTimeout(()=>{try{SFX.ping&&SFX.ping()}catch(e){}},160)}catch(e){}
  setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{el.hidden=true;pxCNext()},450)},o.kind==='lvl'?3400:3800)}
{const st=document.createElement('style');st.textContent=`#hPxLv{display:inline-flex;flex-direction:column;align-items:flex-start;gap:3px;background:none!important;border:0!important;padding:0!important}#hPxLv>span{display:inline-flex;align-items:center;gap:6px;padding:2px 9px 2px 7px;border-radius:999px;font:700 11px/1.5 var(--mono,monospace);letter-spacing:.08em;color:#f0c850;cursor:pointer;pointer-events:auto}#hPxLv b{font-size:14px}#hPxLv .pl{border:1px solid rgba(240,200,80,.55);background:rgba(240,200,80,.1)}#hPxLv .cr{border:1px solid rgba(127,200,255,.45);background:rgba(127,200,255,.08);color:#9fd4ff}#hPxLvX{display:inline-flex;align-items:center;gap:6px;margin:0 0 4px;padding:2px 9px 2px 7px;border:1px solid rgba(240,200,80,.55);border-radius:999px;background:rgba(240,200,80,.1);font:700 11px/1.5 var(--mono,monospace);letter-spacing:.08em;color:#f0c850;cursor:pointer;pointer-events:auto}
#hPxLv b{font-size:14px}#hPxLv .tk{color:#ffe9a6;animation:pxpulse 1.4s ease-in-out infinite}@keyframes pxpulse{50%{opacity:.45}}
#pxCele{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:70;pointer-events:none;text-align:center}#pxCele .pxcw{position:relative;padding:22px 46px 20px;border-radius:16px;background:rgba(8,12,24,.82);border:2px solid #f0c850;box-shadow:0 0 40px rgba(240,200,80,.45),inset 0 0 30px rgba(240,200,80,.12);transform:scale(.4);opacity:0;transition:transform .45s cubic-bezier(.2,1.6,.4,1),opacity .3s}
#pxCele.on .pxcw{transform:scale(1);opacity:1}#pxCele .k1{font:800 15px/1 var(--mono,monospace);letter-spacing:.22em;text-transform:uppercase;color:#ffe9a6}#pxCele .k2{font:900 92px/1 var(--mono,monospace);color:#f0c850;text-shadow:0 0 24px rgba(240,200,80,.8);margin:8px 0 4px;animation:pxbeat .9s ease-in-out infinite}
#pxCele .k2a{font:900 38px/1.15 var(--mono,monospace);color:#f0c850;text-shadow:0 0 18px rgba(240,200,80,.7);margin:12px 0 8px;animation:pxbeat .9s ease-in-out infinite}@keyframes pxbeat{50%{transform:scale(1.07)}}
#pxCele .k3{font:700 15px/1.4 var(--mono,monospace);color:#fff}#pxCele .k4{font:500 12px/1.4 var(--mono,monospace);color:#b8c4dc;margin-top:4px}#pxCele .tier{padding:1px 8px;border-radius:4px;margin-right:6px}#pxCele .t0{background:#8a5a2b}#pxCele .t1{background:#7d8796}#pxCele .t2{background:#b8901c}#pxCele .t3{background:#7a3fc0}
#pxCele i{position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:50%;background:#ffe9a6;opacity:0}#pxCele.on i{animation:pxspark 1.2s ease-out var(--d) 2}@keyframes pxspark{0%{opacity:1;transform:rotate(var(--a)) translateY(0)}100%{opacity:0;transform:rotate(var(--a)) translateY(-190px)}}`;document.head.appendChild(st)}
// hook the moments: the host's own pilot directly, a guest from what the host's record brings
{const o=xpAdd;xpAdd=function(P){const X=P&&P.px,lv0=X?X.plv:0;const r=o.apply(this,arguments);try{if(P&&P.px&&P.px.plv>lv0&&pxLocal(P))for(let L=lv0+1;L<=P.px.plv;L++)pxCelebrate({kind:'lvl',lv:L,tok:P.px.tok})}catch(e){}return r}}
{const o=pxEarn;pxEarn=function(P,id){const had=P&&P.px&&P.px.ach[id];const r=o.apply(this,arguments);try{const A=pxAchDef(id);if(!had&&P&&P.px&&P.px.ach[id]&&pxLocal(P)&&A)PXCQ.unshift({kind:'ach',name:A[1],desc:A[2],tier:A[3]}),pxCBusy||pxCNext()}catch(e){}return r}}
let pxGSeen=null;
{const o=pxHud;pxHud=function(){const r=o.apply(this,arguments);try{const B=pxBadge(),P=S&&S.player;if(!B)return r;if(!P||S.training||!P.px){B.hidden=true;return r}B.hidden=false;const X=P.px;
  B.innerHTML=`<span class="pl">★ PILOT LVL <b>${X.plv}</b>${X.tok?` <span class="tk">· ${X.tok} token${X.tok>1?'s':''}</span>`:''}</span><span class="cr">RATING <b>${ratingOf(P)}</b></span>`;
  if(NET.cl){const sig={lv:X.plv,ach:Object.keys(X.ach)};if(pxGSeen){for(let L=pxGSeen.lv+1;L<=sig.lv;L++)pxCelebrate({kind:'lvl',lv:L,tok:X.tok});for(const id of sig.ach)if(!pxGSeen.ach.includes(id)){const A=pxAchDef(id);if(A)pxCelebrate({kind:'ach',name:A[1],desc:A[2],tier:A[3]})}}pxGSeen=sig}}catch(e){console.error(e)}return r}}
