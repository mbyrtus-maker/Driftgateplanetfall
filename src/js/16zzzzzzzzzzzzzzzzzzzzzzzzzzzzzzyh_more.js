// ============================================================ STEP 6: heist jobs, payday rumours, dragging bodies (8 Dec 2026; Opus)
// The user's "Go" on the list after co-op and the graphics pass. UNTUNED: MOR.
//   HEIST JOBS  a maker's fixer wants a rival maker's design (one running an R&D project, copied at its home lab); a contact from
//             tier 2 wants a power's war picture (copied in that power's archive). The job is done when you hold that copy; paid in
//             person from the giver's purse, and the copy is handed over then (you no longer hold it to sell elsewhere).
//   PAYDAY    a place's garrison is paid out of its vault now and then (MOR.pay: a seeded hour per place, by the galaxy's seed): while
//             it is, a cracked vault gives MOR.pay.k times as much (still from the owner's treasury, capped at MOR.pay.cap of it).
//             Rumours carry it: "the pay chest is in the vault at <place> this hour" (true or not, by the source's reliability, as
//             every rumour is). The service door's vault line says "payday" while it is.
//   BODIES    on a stealth run G (no companies to order there) picks up the nearest body and drags it behind you, slower (MOR.drag);
//             G again puts it down. A body out of sight is a body nobody finds. Hit, downed or firing, you let go. Host only for
//             now (a guest's G does nothing yet).
const MOR={heist:{k:1.25,reach:5},pay:{per:3600,p:.18,k:2.5,cap:.2},drag:{spd:.55,reach:1.6,back:.9}};
// ---- payday
function morPayday(R){if(!R)return false;const per=Math.floor(S.T/MOR.pay.per);return wkRng('pay|'+R.sid+'|'+per)()<MOR.pay.p}
{const o=hsVaultCut;hsVaultCut=function(R){const n=o.apply(this,arguments);if(!n||!morPayday(R))return n;const f=hsPurse(R);return Math.max(0,Math.floor(Math.min(n*MOR.pay.k,(S.econ.treasury[f]||0)*MOR.pay.cap)))}}
{const o=sabDoorHtml;sabDoorHtml=function(H){const h=o.apply(this,arguments);try{if(morPayday(H.R))return h.replace(/(cr from [^<]*'s treasury)/,'$1 · <b style="color:#7fe3a0">payday: the pay chest is in</b>')}catch(e){}return h}}
// rumours of a pay chest (a vault the rumour points at: a station with a treasury behind it)
{const o=wkCands;wkCands=function(sid,reach){const out=o.apply(this,arguments);try{const per=Math.floor(S.T/MOR.pay.per);for(const R of Object.values(S.stations)){if(!R||R.hull<=0||!hsPurse(R)||R.owner==='player'||R.owner==='brood')continue;if(!HOP[sid]||HOP[sid][R.sid]===undefined||HOP[sid][R.sid]>reach)continue;out.push({key:'va'+R.sid+'@'+per,k:'vault',sid:R.sid,ref:{st:R.sid}})}}catch(e){lrErr(e)}return out}}
{const o=wkSay;wkSay=function(c,tru,r){if(c.k!=='vault')return o.apply(this,arguments);const R=S.stations[c.ref.st],pay=morPayday(R),claim=tru?pay:!pay;c.claim=claim?'pay':'thin';
  return claim?`The pay chest for ${R.name}'s garrison is in its vault this hour (${DEF[R.sid].name}). Whoever gets in there eats well.`:`${R.name}'s vault is thin just now (${DEF[R.sid].name}): payday was last week.`}}
// ---- heist jobs
WK_KN.heist='Heist';WKA.pay.heist=HST.rd;
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);try{if(!HST.on||!(g.kind==='fixer'||g.kind==='contact'))return out;const tier=g.kind==='contact'?wkTier(P,g.id):1;if(g.kind==='contact'&&tier<2)return out;
    const per=Math.floor(S.T/WK.per),key=`${g.id}|heist|${per}|h`;if((P.wkDecl||{})[key]||(P.asg||[]).some(a=>a.key===key))return out;const r=wkRng('hs|'+key+'|'+pkeyOf(P)),near=R=>R&&HOP[pl.sid]&&HOP[pl.sid][R.sid]!==undefined&&HOP[pl.sid][R.sid]<=MOR.heist.reach+tier;let tgt=null,txt='';
    if(g.kind==='fixer'){const me=String(g.payer).replace(/^corp_/,''),L=Object.keys(MAKERS).filter(m=>m!==me&&ceOf(m)&&!ceOf(m).dead&&ceOf(m).rd&&near(mkAtHome(m))).sort();if(!L.length)return out;const m=L[Math.floor(r()*L.length)],R=mkAtHome(m);tgt={sid:R.sid,what:'rd',m};txt=`${MAKERS[m].name} are working on something at ${R.name} (${DEF[R.sid].name}). Copy the design out of their R&D lab and bring it to me. Their project goes back a stage; ours skips one.`}
    else{const fs=FAC_IDS.filter(f=>f!==g.payer),L=Object.values(S.stations).filter(R=>R&&R.hull>0&&fs.includes(R.owner)&&near(R)).sort((a,b)=>a.sid<b.sid?-1:1);if(!L.length)return out;const R=L[Math.floor(r()*L.length)];tgt={sid:R.sid,what:'intel',f:R.owner};txt=`${sideName(R.owner)} keep their war picture in the archive at ${R.name} (${DEF[R.sid].name}). Copy it and bring it to me. Nobody needs to know who asked.`}
    const base=tgt.what==='rd'?HST.rd:HST.intel,cap=Math.floor(wkPurse(g.payer)*WKA.cap),pay=Math.min(cap,Math.round(base*MOR.heist.k*(1+WKA.pay.tier*(tier-1))/10)*10);if(pay<WKA.min)return out;
    out.push({key,kind:'heist',tgt,sid:tgt.sid,pay,txt})}catch(e){lrErr(e)}return out}}
function morMatch(a,x){return a.tgt.what==='rd'?x.k==='rd'&&x.m===a.tgt.m:x.k==='intel'&&x.f===a.tgt.f}
function morCheck(P){for(const a of P.asg||[])if(a.state==='open'&&a.kind==='heist'&&(P.hsData||[]).some(x=>morMatch(a,x))){a.state='done';a.doneT=S.T;try{keyFeed(pkeyOf(P),`✓ Assignment done: you hold the copy ${a.gname} wants. Report to them at ${a.at} to be paid.`,'good')}catch(e){}}}
{const o=hsDone;hsDone=function(o2,M){const r=o.apply(this,arguments);try{morCheck(S.player)}catch(e){lrErr(e)}return r}}
// paid in person: the copy is handed over (and if you sold it meanwhile, there is nothing to hand over)
{const o=dockAction;dockAction=function(act,arg){if(act==='wkpay'){const P=S.player,a=(P.asg||[]).find(x=>String(x.id)===String(arg).split('|')[0]);if(a&&a.kind==='heist'&&a.state==='done'){const i=(P.hsData||[]).findIndex(x=>morMatch(a,x));if(i<0){dockErr='"You don\'t have it any more. Come back when you do."';a.state='open';return}P.hsData.splice(i,1)}}return o.apply(this,arguments)}}
// a copy sold to someone else first takes the job back to open
{const o=hsSell;hsSell=function(P,g,i){const r=o.apply(this,arguments);try{for(const a of P.asg||[])if(a.kind==='heist'&&a.state==='done'&&!(P.hsData||[]).some(x=>morMatch(a,x)))a.state='open'}catch(e){}return r}}
// ---- dragging a body (G on a stealth run)
function morDrag(H){const B=H.bd;if(B.drag){B.drag=null;bdSay(B,'You put the body down');return}let b=null,bd=MOR.drag.reach;for(const f of B.foes){if(!f.dead||f.k==='robot'||f.emp)continue;const d=Math.hypot(f.x-H.x,f.z-H.z);if(d<bd){bd=d;b=f}}
  if(!b){bdSay(B,'No body within reach (G drags a body on a quiet run)');return}B.drag=b;bdSnd('pickup',.5);bdSay(B,'Dragging the body: G puts it down. Somewhere nobody looks')}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyG'&&H&&H.bd&&H.mis&&H.mis.stealth&&!H.mirror&&!H.bd.down){morDrag(H);return}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const B=H.bd;if(B&&B.drag&&!H.mirror){const f=B.drag;if(B.down||!f.dead||B.lastShot>W.t-.05){B.drag=null}else{const k=MOR.drag.back,x=H.x-Math.sin(H.yaw)*k,z=H.z-Math.cos(H.yaw)*k;
    if(bdNavFree(H,x,z)){f.x=x;f.z=z}else{f.x+=(H.x-f.x)*.2;f.z+=(H.z-f.z)*.2}f.y=H.y||0;f.room=bdRoomAt(H,f.x,f.z)||f.room;if(f.n){f.n.x=f.x;f.n.z=f.z;f.n.y=f.y;f.n.yaw=H.yaw}}}}catch(e){lrErr(e)}return r}}
// slower with a body: the walk's own pace, scaled while you drag (bdTick reads B.dragK)
{const o=stlTick;stlTick=function(H,dt){const r=o.apply(this,arguments);try{H.bd.dragK=H.bd.drag?MOR.drag.spd:1}catch(e){}return r}}
// ---- the storyline: Act V beside the heist (a job for someone, or a payday)
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_hsjob'))a.steps.push(['v_hsjob','Pull a heist for someone: a fixer\'s design or a contact\'s war picture, delivered',700,P=>(P.asg||[]).some(x=>x.kind==='heist'&&x.state==='paid')])})();
// ---- the playtest menu
if(typeof PT_J!=='undefined'){PT_J.push(
  ['hs_payday','Heists','A vault on payday (inside, the way cleared)','the pay chest is in: the cut is bigger (still from the treasury)',()=>{const R=ptSabPlace();if(!R)return'No Varkesh station.';const o=morPayday;morPayday=X=>X&&X.sid===R.sid?true:o(X);return ptHsIn('vault',ptSabAtObj)}],
  ['s_drag','Stealth','A body to hide (a guard you knocked out at your feet)','G picks it up and drags it; G puts it down out of sight',()=>ptStl('escort',0,H=>{const B=H.bd,f=B.foes.find(f=>f.k!=='robot'&&!f.emp);if(!f)return;stlKO(H,f,'melee');f.wakeT=1e12;B.stl.ko=0;f.x=H.x+Math.sin(H.yaw)*1.1;f.z=H.z+Math.cos(H.yaw)*1.1;f.y=H.y||0;if(f.n){f.n.x=f.x;f.n.z=f.z}})]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_hsjob','hs_vault'])}
