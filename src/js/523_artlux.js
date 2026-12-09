// ============================================================ Planetfall: artifacts as luxuries (user, 27 Nov 2026)
// "Precursor artifacts are purchased wherever sold, but CEOs and faction leaders want them as luxury items. When they have one
// they gain a bonus on their ships, +10% to a random ability, and they have a mark next to their name in space. If they are
// killed it drops in the salvage wreck. A CEO or faction leader flies out and personally picks it up from where it was sold.
// If sold on the Wrack the Dread Pirate buys it."
//   Who collects: sold at a power's station, that power's leader; at a freeport, the CEO of the maker based nearest it (a maker
//   based at that freeport first); at Scrapheart Haven, the Dread Pirate. At your own station it stays in your market.
//   The collector's ship (off-screen) heads there jump by jump, and takes the artifact from that market when it arrives. If it
//   is bought back first, the errand is called off.
//   Each artifact held gives +10% to one ability, rolled when collected (damage, shields, hull, top speed, reactor recharge or
//   turning): a leader's or the Dread Pirate's to every ship of their side, a CEO's to their yacht and its escort. Their name in
//   space gets a ◆ for each.
//   Shot down, the collector's artifacts fall in a salvage crate where the ship died.
//   CEOs fly too: a yacht with an escort from the power their maker is based with (a freeport maker's has none and travels
//   unseen). It goes home after a pickup.
const AL={k:.1,stats:['dmg','sCap','hull','maxSpd','eRegen','turn'],name:{dmg:'damage',sCap:'shields',hull:'hull',maxSpd:'top speed',eRegen:'reactor recharge',turn:'turning'},hop:[60,120],crate:900};
function alS(){S.artL=S.artL||{};return S.artL}
function alKey(kind,id){return kind+':'+id}
function alRec(key){const L=alS();return L[key]=L[key]||{arts:[],jobs:[]}}
function alMark(key){const R=alS()[key];const n=R?R.arts.length:0;return n?' '+'◆'.repeat(Math.min(n,5)):''}
function alBonus(key,stat){const R=alS()[key];if(!R)return 1;let m=1;for(const a of R.arts)if(a.s===stat)m*=1+AL.k;return m}
function alWho(key){const[kind,id]=key.split(':');if(kind==='lead'){const L=leaderOf(id);return L?`${L.title} ${L.name} of ${FAC(id).short}`:FAC(id).short}if(kind==='dp')return dpName();const c=S.corp&&S.corp[id];return`${MAKERS[id]?MAKERS[id].name:id}'s CEO`}
// ---- who comes for an artifact sold here
function alCollector(c){const sid=S.player.sector,R=S.stations[sid];if(!R)return null;const own=R.owner;
  if(FAC_IDS.includes(own))return alKey('lead',own);if(own==='pirate'&&typeof wrHaven==='function'&&wrHaven(R)&&!S.unb)return alKey('dp','dp');
  if(own==='neutral'&&S.corp){let best=null,bd=99;for(const m in MAKERS){if(!S.corp[m]||S.corp[m].dead)continue;const h=mkHomeSid(m),d=h===sid?-1:(HOP[h]&&HOP[h][sid]!=null?HOP[h][sid]:99);if(d<bd){bd=d;best=m}}return best?alKey('ceo',best):null}return null}
{DOCK_ACT.on(["sell"],o=>function(act,arg){if(act!=='sell'||NET.cl)return o.apply(this,arguments);const k=String(arg).split(':')[0];if(!(k.startsWith('a_')&&ART[k.slice(2)]))return o.apply(this,arguments);
  const c=dockCtx(),n0=(c&&c.market&&c.market[k])||0;const r=o.apply(this,arguments);try{const n1=(c&&c.market&&c.market[k])||0;if(n1>n0){const key=alCollector(c);if(key){const R=alRec(key);for(let i=0;i<n1-n0;i++)R.jobs.push({sid:S.player.sector,k});alShip(key);dockErr+=` ${alWho(key)} will come for it in person.`}}}catch(e){console.error(e)}return r},'493_handover');}
// ---- the collectors' ships
function alShip(key){const[kind,id]=key.split(':');if(kind==='lead'){const L=leaderOf(id);return L&&L.ship}if(kind==='dp'){const D=dpOf();return D&&D.ship}const R=alRec(key);if(!R.ship){const h=mkHomeSid(id);R.ship={sid:h,home:h,alive:true,live:0,move:S.T+rnd(30,90),back:0}}return R.ship}
function alHop(from,to){if(from===to)return to;let b=from,bd=(HOP[from]||{})[to]??99;for(const n of NEIGH[from]||[]){const d=(HOP[n]||{})[to];if(d!=null&&d<bd){bd=d;b=n}}return b}
function alTick(){if(NET.cl||!S||S.training)return;for(const key in alS()){const R=alS()[key],Sh=alShip(key);if(!Sh||!Sh.alive)continue;
  // drop errands whose artifact has been bought back
  R.jobs=R.jobs.filter(j=>{const St=S.stations[j.sid],m=St&&mkStock(St);return m&&(m[j.k]||0)>0});
  const j=R.jobs[0];
  if(j&&Sh.sid===j.sid&&!Sh.live){const St=S.stations[j.sid],m=mkStock(St);inv.take(m,j.k,1);const s=pick(AL.stats);R.arts.push({k:j.k,s});R.jobs.shift();
    const msg=`◆ ${alWho(key)} collected a ${ITEMS[j.k].name} at ${St.name}: +10% ${AL.name[s]} for ${key.startsWith('ceo')?'their yacht':'their ships'}.`;allFeed(msg,'news');try{chron(msg)}catch(e){}
    if(key.startsWith('ceo'))Sh.goHome=1;continue}
  if(Sh.live)continue;
  const to=j?j.sid:(key.startsWith('ceo')&&Sh.goHome?Sh.home:null);if(!to)continue;if(to===Sh.sid&&!j){Sh.goHome=0;continue}
  if(S.T>=Sh.move){Sh.sid=alHop(Sh.sid,to);Sh.move=S.T+rnd(AL.hop[0],AL.hop[1])}
  if(key.startsWith('ceo')){const w=WORLDS[Sh.sid];if(w&&!(typeof STRAT_SIM==='function'&&STRAT_SIM()))alCeoSpawn(key,w)}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{alTick()}catch(e){console.error(e)}return r},'493_handover');}
// a leader or the Dread Pirate on an errand keeps to it: their own wander waits while one is pending
{const o=leaderShipTick;leaderShipTick=function(){for(const f of FAC_IDS){const R=alS()[alKey('lead',f)],L=leaderOf(f);if(R&&R.jobs.length&&L&&L.ship&&L.ship.move<=S.T+5)L.ship.move=S.T+999}return o.apply(this,arguments)}}
{const o=dpTick;dpTick=function(){const R=alS()[alKey('dp','dp')],D=dpOf();if(R&&R.jobs.length&&D&&D.ship&&D.ship.move<=S.T+5)D.ship.move=S.T+999;return o.apply(this,arguments)}}
// a CEO's yacht: a freighter with an escort from its maker's home power
function alCeoEnt(key){for(const sid in WORLDS)for(const e of WORLDS[sid].ents)if(e.alKey===key&&e.alMain&&e.alive)return e;return null}
function alCeoSpawn(key,w){const id=key.split(':')[1],R=alRec(key),Sh=R.ship,home=MAKERS[id].home;if(Sh.live&&alCeoEnt(key))return;if(!FAC_IDS.includes(home)){Sh.live=0;return}let g=null;
  inW(w,()=>{try{xNoAce=true;g=aceWing({id:'CEO'+id,side:home,name:alWho(key),nick:'CEO',cls:'freighter'});if(g){for(const e of g.members){e.alKey=key;e.tier=4;for(const s of AL.stats)if(e.st[s])e.st[s]*=alBonus(key,s)}const e=g.members[0];e.alMain=1;e.pname=`${alWho(key)}${alMark(key)}`}}finally{xNoAce=false}});
  if(g){Sh.live=1;if(w===LW&&R.arts.length)feed(`◆ ${alWho(key)} is in this system with an escort, carrying ${R.arts.length} artifact${R.arts.length>1?'s':''}.`,'info')}}
{const o=alTick;alTick=function(){for(const key in alS()){if(!key.startsWith('ceo'))continue;const Sh=alS()[key].ship;if(Sh&&Sh.live&&!alCeoEnt(key))Sh.live=0;if(Sh&&!Sh.alive&&S.T>=(Sh.back||0)){Sh.alive=true;Sh.sid=Sh.home}}return o.apply(this,arguments)}}
// ---- the bonus on their ships, and the mark on their names
{const o=shipStats;shipStats=function(fac,cls,T,U){const st=o.apply(this,arguments);try{if(!S||!S.artL||!st)return st;const key=FAC_IDS.includes(fac)?alKey('lead',fac):fac==='pirate'&&!S.unb?alKey('dp','dp'):null;if(!key||!alS()[key]||!alS()[key].arts.length)return st;
  const c=Object.assign({},st);for(const s of AL.stats)if(typeof c[s]==='number')c[s]*=alBonus(key,s);return c}catch(e){return st}}}
{const o=leaderBoost;leaderBoost=function(e,f){const r=o.apply(this,arguments);try{e.pname+=alMark(alKey('lead',f))}catch(er){}return r}}
{const o=dpMark;dpMark=function(e){const r=o.apply(this,arguments);try{if(!e.tok)e.pname+=alMark(alKey('dp','dp'))}catch(er){}return r}}
// ---- shot down: the artifacts fall in a salvage crate
function alDrop(key,e){const R=alS()[key];if(!R||!R.arts.length||!W)return;const inv={};for(const a of R.arts)inv[a.k]=(inv[a.k]||0)+1;R.arts=[];
  const sec=S.sectors[W.sid];sec.crates=sec.crates||[];sec.crates.push({id:S.nextId++,x:Math.round(e.x),y:Math.round(e.y),z:Math.round(e.z),inv,until:S.T+AL.crate});
  allFeed(`◆ ${alWho(key)}'s precursor artifacts spilled into the wreck in ${DEF[W.sid].name}.`,'news')}
{const o=killShip;killShip=function(e,src,at){try{if(e&&e.alive&&!NET.cl){if(e.leaderOf)alDrop(alKey('lead',e.leaderOf),e);else if(e.dreadOf&&!S.unb)alDrop(alKey('dp','dp'),e);else if(e.alKey&&e.alMain){alDrop(e.alKey,e);const Sh=alRec(e.alKey).ship;if(Sh){Sh.alive=false;Sh.live=0;Sh.back=S.T+900;Sh.sid=Sh.home;Sh.goHome=0}}}}catch(er){console.error(er)}return o.apply(this,arguments)}}
// ---- the Allegiance tab's leaders list shows who holds artifacts
{const o=allegianceHtml;allegianceHtml=function(P){let h=o.apply(this,arguments);try{const L=Object.keys(alS()).filter(k=>alS()[k].arts.length||alS()[k].jobs.length);if(L.length)h+=`<div class="h3" style="margin-top:16px">Precursor artifacts held</div><div class="tblw"><table class="t"><tbody>${L.map(k=>{const R=alS()[k];return`<tr><td>${esc(alWho(k))}${alMark(k)}</td><td>${R.arts.map(a=>`${esc(ITEMS[a.k].name)} (+10% ${AL.name[a.s]})`).join(', ')||'none yet'}${R.jobs.length?` · on the way to collect ${R.jobs.length}`:''}</td></tr>`}).join('')}</tbody></table></div>`}catch(e){console.error(e)}return h}}
