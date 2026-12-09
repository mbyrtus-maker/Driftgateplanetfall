//@src 547_story.js
// ============================================================ Planetfall: the Pilot storyline, "The Silent Gates" (28 Nov 2026), phase 1
// From the Pilot XP design doc (https://claude.ai/artifact/NwRqEQzjpsELKbynDonmQY, "Main storyline"). Seven acts, each opened by
// reaching a Pilot level (2, 5, 6, 8, 11, 13, 15), each a checklist: ready steps (a hull class owned in any hangar, cash on hand,
// ticked once reached) and story steps that complete whenever the pilot does that thing in normal play, in any order, already
// done counting at once. Each step pays Pilot XP; each act's first story step pays from the Compact's treasury (Varga's
// money: credits move, nothing is made) about a third of the act's kits and fees. Acts V to VII follow the side the pilot
// chose at Act V: their own faction (founder or member), a power, the Unbound, or the Compact.
// State: the callsign's record keeps what's done (P.px.story: {done:{id:T}, acts:{n:T}, stay}), so a new galaxy picks the story
// up where the last one left it, with a recap from Varga; this galaxy's events are counted in P.stg.ev (tags from hooks below).
// The host decides, as for XP. Phase 2 (not here yet): gates going dark (Act I's wait-it-out), timed gold Story jobs on the board,
// and the Silent Gate itself (Act VII's finale and the Gatewarden title).
const STY={tick:2,payK:1/3};
function stOf(P){const X=pxOf(P);const s=X.story||(X.story={done:{},acts:{},stay:0});s.done=s.done||{};s.acts=s.acts||{};return s}
function stG(P){return P.stg||(P.stg={ev:{},T0:S.T,recap:0})}
function stEv(P,tag,n){if(!P||!pxLive()||!pxHuman(P))return;const E=stG(P).ev;E[tag]=(E[tag]||0)+(n==null?1:n)}
function stCt(P,tag){return(stG(P).ev[tag]||0)}
function stOwns(P,L){L=[].concat(L);return L.includes(P.cls)||(P.ships||[]).some(r=>r&&L.includes(r.cls))}
function stSide(P){if(P.decl||P.fmem)return'faction';if(P.sworn==='pirate')return'unbound';if(FAC_IDS.includes(P.sworn))return'power';return'compact'}
function stChosen(P){return!!(P.decl||P.fmem||P.sworn||stOf(P).stay)}
const SCOUTS=['scout','scout2','vesper'],LMINERS=['skiff','prospector'],HAULS=['courier','freighter','bulker','gannet'],FIGHT=['striker','heavy'];
function stMyCols(P){return(S.cols||[]).filter(c=>c.owner==='player'&&(P.decl||P.fmem))}
function stSvd(P,gas){return(P.svd||[]).filter(x=>PLANETS[x.sid]&&(PLANETS[x.sid].kind==='gas')===gas).length}
function stRig(P){const k=pkeyOf(P);return(S.rigs||[]).some(R=>R&&R.owner==='player'&&(R.pid||'me')===k)}
// a step: id, text, xp, check(P) -> true, or [have, need] for a counted step; pay: credits from the Compact (an act's first step)
const ACTS=[
 {n:1,lv:2,name:'Dark gate',who:'Ines Varga',brief:'Varga runs work for the Freeport Compact. "The gates are failing, contractor. When one goes dark, the Compact needs pilots who keep flying. Let\'s see if you\'re one."',
  ready:[['Own a Scout',P=>stOwns(P,SCOUTS)],['Have 2,000 cr',P=>P.credits>=2000,2000]],
  steps:[['i_job','Fly a freight run for Varga: finish any delivery or freight job',600,P=>stCt(P,'cnt:jobs')>=1||!!pxOf(P).ach.signed,700],
    ['i_dist','Answer a distress call: fly to a system where one is out',600,P=>stCt(P,'distress')>=1],
    ['i_scout','Fly a Scout through two systems you haven\'t charted',700,P=>[stCt(P,'scoutsys'),2]],
    ['i_intel','Buy a power\'s intel at a station and read it on the map',500,P=>stCt(P,'ok:intelfor')+stCt(P,'ok:buyfb')>=1]],
  done:'"You keep flying when the lights go out. Good. Come and see me when you\'ve some hours under you: there\'s an archivist who wants a word."'},
 {n:2,lv:5,name:'The record',who:'Dr. Halden Oyelaran',brief:'Oyelaran, an archivist on a Lab world: "The builders left no manuals, only ruins. Every dig is a page. Bring me pages."',
  ready:[['Own a Scout',P=>stOwns(P,SCOUTS)],['Own a light miner (Light or Medium Miner)',P=>stOwns(P,LMINERS.concat(['dredger']))],['Have 2,500 cr',P=>P.credits>=2500,2500]],
  steps:[['ii_land','Pass a planetary gate and land on a world',600,P=>Object.keys(pxG(P).land||{}).length>=1,800],
    ['ii_survey','Survey a world from low in a Scout (under 300 m over its deposits)',700,P=>stSvd(P,false)>=1],
    ['ii_dig','Find a ruin and dig it through the core cut',1200,P=>stCt(P,'core')>=1],
    ['ii_art','Sell an artifact, and watch who comes for it',800,P=>stCt(P,'artsold')>=1],
    ['ii_upg','Buy a maker\'s system in Ship → Upgrades, weighing its pluses and minuses',500,P=>stCt(P,'ok:shxup')>=1]],
  done:'"A page with the core intact. The builders wrote in rock and pressure. The deepest pages are under the clouds of the gas giants."'},
 {n:3,lv:6,name:'Deep bands',who:'Dr. Halden Oyelaran',brief:'"The gas giants hold the builders\' wrecks, deep in the bands. You\'ll need a rig to pay for the dives, and a strong hull for the pressure."',
  ready:[['Own a hauler (Light Hauler, Hauler or Heavy Hauler)',P=>stOwns(P,HAULS)],['Own a Heavy Miner, or a light miner if you\'ll risk the pressure',P=>stOwns(P,LMINERS.concat(['dredger']))],['Have 4,500 cr',P=>P.credits>=4500,4500]],
  steps:[['iii_probe','Dive a gas giant in a Scout and launch a probe in a band',700,P=>stSvd(P,true)>=1,1500],
    ['iii_rig','Set down a rig of your own',1000,P=>stRig(P)||stCt(P,'ok:prig')>=1],
    ['iii_haul','Haul a rig\'s first load out',700,P=>stCt(P,'rigout')>=1],
    ['iii_gas','Finish a gas job for a power (Prospect, Rig Build or Gas Delivery)',800,P=>stCt(P,'ok:gjdo')>=1],
    ['iii_wreck','Find a wreck in a gas giant\'s band and cut it',1200,P=>stCt(P,'wreck')>=1]],
  done:'"You\'ve paid for your own dives. Time you had people working for you, contractor. Varga can set you up."'},
 {n:4,lv:8,name:'A company of your own',who:'Ines Varga',brief:'"A company of your own: a treasury, a Lair, a Depot, crews. The Compact holds the deposit, 100,000 cr, and you keep it as the company\'s money."',
  ready:[['Own a hauler',P=>stOwns(P,HAULS)],['Save 100,000 cr for the company deposit (plus about 4,000 for kits)',P=>P.credits>=104000||!!(P.co&&P.co.fund),104000]],
  steps:[['iv_co','Set up your company (Company tab)',800,P=>!!(P.co&&P.co.fund),1300],
    ['iv_lair','Build a Lair',600,P=>stCt(P,'lair')>=1||(typeof myLairs==='function'&&myLairs(P).length>0)],
    ['iv_depot','Build a Depot and watch its free miners launch',1000,P=>myDepots(P).some(R=>!R.pst)||myDepots(P).length>0],
    ['iv_tabs','Visit every Company screen (Overview, Holdings, Jobs, Products, Identity)',400,P=>{const n=['overview','holdings','jobs','products','identity'].filter(k=>stCt(P,'tab:'+k)>0).length;return[n,5]}],
    ['iv_post','Post a job from the Depot',500,P=>stCt(P,'ok:pjpost')+stCt(P,'act:pjpost')>=1],
    ['iv_crew','Hire a crew',700,P=>myDepots(P).some(R=>(R.crew||[]).length>0)]],
  done:'"A company. Now the powers will notice you, and they\'ll each want something."'},
 {n:5,lv:11,name:'Offers',who:'the three powers\' envoys',brief:'Each power\'s envoy asks a job of you; Vane\'s runner offers a Tankard run; Varga explains what it takes to stand alone: a Station of your own. Then you choose.',
  ready:[['Own a combat hull (Medium or Heavy Fighter)',P=>stOwns(P,FIGHT)],['Have 6,500 cr',P=>P.credits>=6500,6500]],
  steps:[['v_env','Do a job for each of the three powers',900,P=>[FAC_IDS.filter(f=>stCt(P,'work:'+f)>0).length,3],2200],
    ['v_tank','Run a Tankard rumour for the Unbound (at The Wrack)',600,P=>stCt(P,'tankard')>=1],
    ['v_claim','Claim an outpost with a Control Marker',600,P=>stCt(P,'cnt:claim')>=1],
    ['v_sta','Grow a Depot into a Station',1500,P=>myStations(P).length>0],
    ['v_choose','Choose: declare your own faction, join one, fly for a power, join the Unbound, or stay with the Compact',1000,P=>stChosen(P)],
    ['v_decl','Your faction: give its ships a brand trait, then answer a leader\'s proposal or demand',800,P=>stSide(P)!=='faction'||(P.fmem&&!P.decl)?(stChosen(P)?'na':false):(!!fhTrait(P)&&stCt(P,'prop')>=1)]],
  done:'"You\'ve chosen your side. The worlds are next."'},
 {n:6,lv:13,name:'Colonies',who:'Ines Varga',brief:'"Worlds are where sides are won. Found them, feed them, hold them."',
  ready:[['Own a Heavy Hauler (for supply runs and kits)',P=>stOwns(P,['bulker'])],['Have 3,500 cr',P=>P.credits>=3500,3500]],
  steps:[['vi_col','Your faction: found a colony from orbit (others: supply your side\'s colony)',1500,P=>stSide(P)==='faction'?stMyCols(P).length>0||stCt(P,'colony')>=1:stCt(P,'colsupply')>=1,1200],
    ['vi_needs','Keep a colony\'s needs stocked (food and plate in its store)',800,P=>stSide(P)==='faction'?stMyCols(P).some(c=>(c.store.food||0)>0&&(c.store.plate||0)>0):stCt(P,'colsupply')>=3],
    ['vi_route','Your faction: set a supply route (others: land at three colonies)',700,P=>stSide(P)==='faction'?stMyCols(P).some(c=>c.route&&c.route.src):Object.keys(pxG(P).land||{}).length>=3],
    ['vi_role','Your faction: pick a colony\'s world role at City (others: help win a fight at a planetary gate)',900,P=>stSide(P)==='faction'?stMyCols(P).some(c=>c.role):stCt(P,'pwhit')>=1],
    ['vi_siege','Hold a colony through a siege (or see one through for your side)',1500,P=>stCt(P,'siegeheld')>=1],
    ['vi_lode','Your faction: fly a Freehold hull, convert a Bomber to the Lodestar, and break a station\'s shield with its beam',1200,P=>stSide(P)!=='faction'?'na':stCt(P,'lbshield')>=1]],
  done:'"Worlds held. Oyelaran has found something in an Archivist\'s log. He thinks it\'s the Vault."'},
 {n:7,lv:15,name:'The Vault and the Silent Gate',who:'Dr. Halden Oyelaran',brief:'"An Archivist\'s log points to the Vault. Cut it with a Heavy Miner, and mind Vane: he wants it too. Then you\'ll need a capital ship for what comes after."',
  ready:[['Own a Heavy Miner',P=>stOwns(P,['dredger'])],['Have 12,000 cr',P=>P.credits>=12000,12000]],
  steps:[['vii_log','Decode an Archivist\'s log (a Freeport Compact station or a Lab world)',800,P=>stCt(P,'ok:rudecode')+stCt(P,'act:rudecode')>=1,4000],
    ['vii_vault','Find the Vault and cut it with a Heavy Miner',2000,P=>stCt(P,'vault')>=1],
    ['vii_cap','Command a capital ship: build or buy one at a Station yard (or crew your side\'s from its bridge)',1500,P=>(S.frigates||[]).some(t=>fMine(t)&&pkeyOf(P)===(curPid()||'me'))||stCt(P,'bridge')>=1]],
  next:'Phase 2 brings the Silent Gate: take a fleet into deep space, clear the Bloom at a sealed gate and hold it while it wakes.',
  done:'"The Vault is open, and you have a ship big enough for the deep. The sealed gate waits."'}];
// (user, 28 Nov 2026) "The other acts shouldn't show up until the current act is completed": an act opens when you reach its
// Pilot level AND the act before it is complete, so only one act is ever open and unfinished
function stActs(P){const X=pxOf(P),St=stOf(P),L=[];for(const A of ACTS){if(X.plv<A.lv)break;L.push(A);if(!St.acts[A.n])break}return L}
function stStepVal(P,s){try{const v=s[3](P);if(v==='na')return{ok:true,na:true};return Array.isArray(v)?{ok:v[0]>=v[1],have:Math.min(v[0],v[1]),need:v[1]}:{ok:!!v}}catch(e){return{ok:false}}}
function stActDone(P,A){const D=stOf(P).done;return A.steps.every(s=>D[s[0]])}
// pay a pilot from the Compact (inside its own context, so 'player' is that pilot)
function stPay(P,n){if(!(n>0))return 0;const k=pkeyOf(P);let got=0;runAs(isMe(k)?null:k,()=>{got=transfer('neutral','player',n)});return got}
// (user, 28 Nov 2026) "The steps should be in a separate box not in the news feed": story messages show in the story box on
// the HUD (553_sttrack), not in the Recent feed; a guest's box shows them through its own copy of the story state
function stSay(P,msg,kind){if(typeof sttNote==='function'){if(pxLocal(P))sttNote(msg,kind);else{const k=pkeyOf(P);if(!isMe(k))netMsg(k,'stnote',msg)}return}keyFeed(pkeyOf(P),msg,kind||'good')}
// story XP: half the written values (user, 28 Nov 2026: "XP is a little too easy")
STY.xpK=.5;function stXp(n){return Math.round(n*STY.xpK/10)*10}
function stTick(){if(!pxLive())return;for(const P of allPilots()){if(!P||!pxHuman(P)||!P.px)continue;const St=stOf(P),G=stG(P),X=pxOf(P);
    // answering a distress call: being in a system where one is out (not your own)
    for(const d of S.distress||[]){if(S.T-d.T2>90)continue;const sid=String(d.key).split(':')[0];if(sid===P.sector&&!String(d.key).endsWith(':pilot:'+pkeyOf(P))&&!G.dsAt){G.dsAt=1;stEv(P,'distress')}}
    if(P.docked==='bridge')stEv(P,'bridge',0.0001);
    if(!G.recap&&Object.keys(St.acts).length){G.recap=1;const last=ACTS.filter(A=>St.acts[A.n]).pop();if(last)stSay(P,`✦ Varga: "Welcome back. Last time you finished Act ${roman(last.n)}, ${last.name}. The story picks up where you left it."`,'info')}
    for(const A of stActs(P)){if(!G['op'+A.n]){G['op'+A.n]=1;if(!St.acts[A.n]&&!St['seen'+A.n]){St['seen'+A.n]=1;stSay(P,`★ Story · Act ${roman(A.n)}: ${A.name} opens. ${A.who}: ${A.brief.replace(/^[^"]*"/,'"')}`,'info');if(pxLocal(P))pxCelebrate({kind:'story',k1:`Story · Act ${roman(A.n)}`,k2:A.name,k4:'Your checklist is on the Pilot page'})}}
      if(St.acts[A.n])continue;let first=true;
      for(const s of A.steps){if(St.done[s[0]]){first=false;continue}const v=stStepVal(P,s);if(!v.ok)continue;St.done[s[0]]=S.T;if(v.na){St.na=St.na||{};St.na[s[0]]=1;continue}
        xpAdd(P,stXp(s[2]),`story: ${s[1].split(':')[0].split('(')[0].trim()}`);let paid=0;if(s[4])paid=stPay(P,s[4]);
        stSay(P,`✓ Story · Act ${roman(A.n)}: ${s[1]}${paid?` · Varga pays ${fmt(paid)} cr`:''}.`,'good');pxDirty=1}
      if(stActDone(P,A)){St.acts[A.n]=S.T;xpAdd(P,stXp(500+150*A.n),`story: Act ${roman(A.n)} complete`);stSay(P,`★ Act ${roman(A.n)} complete: ${A.name}. ${A.done}`,'good');if(pxLocal(P))pxCelebrate({kind:'story',k1:`Act ${roman(A.n)} complete`,k2:A.name,k4:A.next||'The next act opens with your next Pilot levels'});pxDirty=1}}}}
function roman(n){return['','I','II','III','IV','V','VI','VII'][n]||String(n)}
// ---- hooks: the events the story counts
{const o=pxCnt;pxCnt=function(P,key,n){const r=o.apply(this,arguments);try{stEv(P,'cnt:'+key,n==null?1:n)}catch(e){}return r}}
{const o=xpAdd;xpAdd=function(P,n,why){const r=o.apply(this,arguments);try{const w=String(why||'');if(P){if(/^new system/.test(w)&&SCOUTS.includes(P.cls))stEv(P,'scoutsys');if(/^Lair built/.test(w))stEv(P,'lair');if(/^colony founded/.test(w))stEv(P,'colony')}}catch(e){}return r}}
{const o=standWork;standWork=function(P,f,n,what){const r=o.apply(this,arguments);try{if(FAC_IDS.includes(f)&&n>0)stEv(P,'work:'+f)}catch(e){}return r}}
{const o=ujDone;ujDone=function(P){const r=o.apply(this,arguments);try{stEv(P,'tankard')}catch(e){}return r}}
{const o=standAdd;standAdd=function(f,n,why,P){const r=o.apply(this,arguments);try{if(why==='you supplied its colony'){P=P||S.player;if(stSide(P)!=='faction'&&(P.sworn===f||stSide(P)==='compact'))stEv(P,'colsupply')}}catch(e){}return r}}
{const o=ruRecover;ruRecover=function(p,P,s){const m0=s&&s.loot?invMass(s.loot):0;const r=o.apply(this,arguments);try{if(s&&P&&invMass(s.loot||{})<m0){stEv(P,'dig');if(s.core==='ok')stEv(P,'core');if(s.b!=null||s.sz==='W')stEv(P,'wreck');if(s.sz==='V')stEv(P,'vault')}}catch(e){}return r}}
{const o=propAnswer;propAnswer=function(P){const r=o.apply(this,arguments);try{stEv(P,'prop')}catch(e){}return r}}
{const o=pwEnd;pwEnd=function(c,w,why){try{const W2=w&&w.war;if(c&&/held|lifted/.test(String(why))){for(const P of allPilots()){if(!P)continue;const mine=c.owner==='player'&&(P.decl||P.fmem),side=FAC_IDS.includes(P.sworn)&&c.owner===P.sworn;if(mine||side)stEv(P,'siegeheld')}}}catch(e){}return o.apply(this,arguments)}}
{const o=damageStation;damageStation=function(T,dmg,side,kind,src){const s0=T&&T.shield;const r=o.apply(this,arguments);try{if(src&&kind==='torpedo'&&s0>0&&T.shield<=0){const P=src.isPlayer?S.player:src.rp&&S.pilots?S.pilots[src.rp]:null;if(P&&P.cls==='lodestar')stEv(P,'lbshield')}}catch(e){}return r}}
{DOCK_ACT.on(null,o=>function(act,arg){const P=S.player;let c0=null;if(act==='sell'){const id=String(arg).split(':')[0];if(/^a_/.test(id))c0=[id,P.cargo[id]||0]}
  if(act==='sttab'){stEv(P,'tab:'+String(arg));return}
  const r=o.apply(this,arguments);try{if(act&&typeof act==='string'){stEv(P,'act:'+act);if(String(dockErr||'').startsWith('✓'))stEv(P,'ok:'+act);
    if(c0&&(P.cargo[c0[0]]||0)<c0[1])stEv(P,'artsold');if(act==='mv'&&P.docked==='rig'&&String(arg).endsWith(':out'))stEv(P,'rigout');if(act==='pwt'||act==='pwjob')stEv(P,'pwhit')}}catch(e){}return r},'547_story');}
CO_REMOTE.add('sttab');
{const o=coClick;coClick=function(act,arg){if(act==='tab'){try{if(NET.cl)netSend({t:'act',act:'sttab',arg});else stEv(S.player,'tab:'+arg)}catch(e){}}return o.apply(this,arguments)}}
{const o=pilotDistress;pilotDistress=function(){return o.apply(this,arguments)}}
// staying with the Compact is a choice too (the journal's button)
{DOCK_ACT.on(["ststay"],o=>function(act,arg){if(act==='ststay'){const P=S.player;if(P.decl||P.fmem||P.sworn){dockErr='You have already chosen a side.';return}stOf(P).stay=1;dockErr='✓ You stay a Compact contractor. Varga is pleased.';pxDirty=1;return}return o.apply(this,arguments)},'547_story');}
CO_REMOTE.add('ststay');
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const t=S.T|0;if(t!==stTick.last&&t%STY.tick===0){stTick.last=t;stTick()}}catch(e){console.error(e)}return r},'547_story');}
// keep the story through the callsign record (pxClean rebuilds P.px from a record)
{const o=pxClean;pxClean=function(x){const p=o.apply(this,arguments);try{if(x&&x.story&&typeof x.story==='object')p.story={done:Object.assign({},x.story.done||{}),acts:Object.assign({},x.story.acts||{}),na:Object.assign({},x.story.na||{}),stay:x.story.stay?1:0}}catch(e){}return p}}
// ---- the journal: on the Pilot page
function stHtml(P){const St=stOf(P),open=stActs(P),X=pxOf(P);
  let h=`<div class="h3" style="margin-top:18px">Story · The Silent Gates</div>`;
  if(!open.length)return h+`<p class="note">The story opens at Pilot level 2. Ines Varga, a Freeport Compact fixer, will have work for you.</p>`;
  // (user, 28 Nov 2026) the current act at the top; finished acts below it, oldest first
  const order=[...open.filter(A=>!St.acts[A.n]),...open.filter(A=>St.acts[A.n])];if(order.length&&St.acts[order[0].n])h+=`<p class="note" style="margin:6px 0">Every open act is complete.</p>`;
  // (user, 28 Nov 2026) "only the earliest act not completed and only the steps of that act not completed": the current act with
  // its remaining steps; finished acts as one line each under it
  const fins=order.filter(A=>St.acts[A.n]);order.splice(0,order.length,...order.filter(A=>!St.acts[A.n]));
  for(const A of order){const fin=!!St.acts[A.n];h+=`<div class="rcard" style="margin:8px 0;${fin?'opacity:.7':''}"><div class="rt"><span>Act ${roman(A.n)} · ${esc(A.name)}</span><span class="rv">${fin?'✓ complete':'Level '+A.lv}</span></div>`;
    if(!fin){h+=`<p class="note" style="margin:4px 0 8px">${esc(A.brief)}</p>`;// (user, 28 Nov 2026) "when docked show the steps completed in the act": docked, the Pilot page lists the act's finished
      // items too (ticked); in flight only what is left
      const rd=A.ready.filter(r=>{try{return P.docked||!r[1](P)}catch(e){return true}});if(rd.length)h+=`<div class="note" style="margin:0 0 4px;color:#f0c850">Getting ready</div>`;
      for(const r of rd){let ok=false;try{ok=!!r[1](P)}catch(e){}h+=`<div class="kv"><span>${ok?'✓':'○'} ${esc(r[0])}</span>${r[2]?`<b class="${ok?'':'amber'}">${fmt(Math.min(P.credits,r[2]))} / ${fmt(r[2])}</b>`:''}</div>`}
      h+=`<div class="note" style="margin:8px 0 4px;color:#f0c850">Story</div>`;
      for(const s of A.steps){const d=St.done[s[0]],na=St.na&&St.na[s[0]],v=d?{ok:true}:stStepVal(P,s);if(na||(d&&!P.docked))continue;h+=`<div class="kv"><span>${d?'✓':'○'} ${esc(s[1])}</span><b class="${d?'':'amber'}">${d?'done':v.need?`${v.have} / ${v.need}`:`+${fmt(stXp(s[2]))} XP`}${s[4]&&!d?` · ${fmt(s[4])} cr`:''}</b></div>`;
        if(s[0]==='v_choose'&&!d&&!P.decl&&!P.fmem&&!P.sworn)h+=`<div style="margin:2px 0 6px 18px"><button class="btn sm" type="button" data-act="ststay">Stay a Compact contractor</button> <span class="note">or declare or join a faction (Allegiance), or swear to a side</span></div>`}
      if(A.next)h+=`<p class="note" style="margin:8px 0 0">${esc(A.next)}</p>`}
    else h+=`<p class="note" style="margin:4px 0 0">${esc(A.done)}</p>`;h+=`</div>`}
  if(fins.length)h+=`<div class="note" style="margin:10px 0 4px">Completed: ${fins.map(A=>`Act ${roman(A.n)} · ${esc(A.name)} ✓`).join(' · ')}</div>`;
  {const cur=open.find(A=>!St.acts[A.n]),nxt=ACTS.find(A=>!open.includes(A));if(nxt){const t=cur?`Act ${roman(nxt.n)} · ${esc(nxt.name)} opens when you complete Act ${roman(cur.n)}${X.plv<nxt.lv?` and reach Pilot level ${nxt.lv}`:''}.`:`Act ${roman(nxt.n)} · ${esc(nxt.name)} opens at Pilot level ${nxt.lv}.`;h+=`<p class="note">${t}</p>`}}return h}
// (user, 28 Nov 2026) "move current act to just under perk tracks and before achievements"
{const o=pxHtml;pxHtml=function(P){let h=o.apply(this,arguments);try{const st=stHtml(P),i=h.indexOf('<div class="h3" style="margin-top:16px">Achievements');h=i>=0?h.slice(0,i)+st+h.slice(i):h+st}catch(e){console.error(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='ststay'){if(NET.cl){netSend({t:'act',act,arg});return}dockAction(act,arg);renderDock();return}return o.apply(this,arguments)},'547_story');}
// ---- the story banner (the level-up banner's frame, its own words)
{const o=pxCNext;pxCNext=function(){const q=PXCQ[0];if(!q||q.kind!=='story')return o.apply(this,arguments);PXCQ.shift();pxCBusy=1;let el=$('pxCele');if(!el){el=document.createElement('div');el.id='pxCele';document.body.appendChild(el)}
  const sparks=Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;--d:${(i%3)*.08}s"></i>`).join('');el.className='ach';el.innerHTML=`<div class="pxcw">${sparks}<div class="k1">${esc(q.k1)}</div><div class="k2a">${esc(q.k2)}</div><div class="k4">${esc(q.k4||'')}</div></div>`;
  el.hidden=false;void el.offsetWidth;el.classList.add('on');try{SFX.ping&&SFX.ping()}catch(e){}setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{el.hidden=true;pxCNext()},450)},3800)}}
