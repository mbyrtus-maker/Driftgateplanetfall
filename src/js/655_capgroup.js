// ============================================================ capital groups (4 Dec 2026)
// The live hunt fights (04b_livefit.js, LH) show a lone escort or destroyer dies to 6-12 hunters, while a destroyer with an
// escort beside it survives 12 and one with two escorts loses 3 of 100 against 16. The powers' AI used to spread its capitals
// apart (frigOrders marks a system that already holds one of its own down), so they flew alone and lived about 6 minutes.
// Now each power's carriers and destroyers lead, and its escorts are assigned to them, up to CG.per each:
//  - an assigned escort goes where its lead is, or into the system its carrier strikes from next door, and back to the
//    carrier when it calls for help (a hunter group inbound on it) (refitting at the yard still comes first: capitalTick's own rule);
//  - a lead waits for its escort to catch up before each jump, up to CG.wait seconds;
//  - a new lead waits at its yard for an escort (one standing free, one on the slip, or the one the slip builds next) up to CG.yard seconds;
//  - an escort with no lead to join waits at its yard for one (answering distress calls) up to CG.idle seconds: the slip
//    builds one ship at a time, and an escort that sortied alone died before the next was finished.
// Off-screen, capitals in one system already fight as one group (capGroupPick, lfHunt), so a pair gets the pair's live odds.
// Player-owned capitals and the Brood's and the Unbound's are untouched.
const CG={per:2,wait:300,yard:600,idle:1800};
function cgSide(t){return!!t&&FAC_IDS.includes(t.side)&&!fOwn(t)&&t.hull>0}
function cgLead(t){return cgSide(t)&&!isEsc(t)}
function cgIdle(e){return!!e.cgE0&&S.T-e.cgE0<CG.idle&&!(e.call&&e.call.until>S.T)}
// (user, 4 Dec 2026) a lead with a hunter group inbound calls for help: its escorts striking next door head back to it
function cgDistress(L){return S.events.some(v=>v.type==='response'&&v.kind==='hunt'&&v.stage==='inbound'&&v.tok===L.id)}
function cgEscOf(L){return S.frigates.filter(e=>e.grp===L.id&&isEsc(e)&&cgSide(e))}
function cgAssign(){const byId={};for(const t of S.frigates)byId[t.id]=t;
  for(const e of S.frigates){if(!isEsc(e)||!cgSide(e))continue;const L=e.grp!=null&&byId[e.grp];if(L&&cgLead(L)&&L.side===e.side)continue;e.grp=null;
    let best=null,bs=1e9;for(const L2 of S.frigates){if(!cgLead(L2)||L2.side!==e.side)continue;const n=cgEscOf(L2).length;if(n>=CG.per)continue;const s=n*100+(HOP[e.sector][L2.sector]||0);if(s<bs){bs=s;best=L2}}
    if(best)e.grp=best.id}}
function cgPre(){if(NET.cl||!S||!S.frigates)return;cgAssign();const byId={};for(const t of S.frigates)byId[t.id]=t;
  for(const e of S.frigates){if(!isEsc(e)||!cgSide(e)||e.live)continue;
    if(e.grp==null){e.cgE0=e.cgE0||S.T;if(cgIdle(e)&&e.sector!==capBase(e))e.dest=capBase(e);continue}e.cgE0=0;
    const L=byId[e.grp];if(!L)continue;const sos=cgDistress(L);const to=sos?L.sector:isCar(L)&&L.dest&&L.dest!==L.sector&&HOP[L.sector][L.dest]===1&&capSiegeAt(L.dest,L)?L.dest:L.sector;   /* a carrier strikes from next door: its escorts go in */
    if(e.sector!==to||(e.dest&&e.dest!==to)){e.dest=to;e.call=null}}
  for(const L of S.frigates){if(!cgLead(L)||L.live)continue;const E=cgEscOf(L),here=E.some(e=>e.sector===L.sector);
    if(here){L.cgW=0;L.cgY=1;continue}
    // a new lead at its yard waits for an escort: one assigned, one standing free, or one on the slip
    if(!L.cgY){L.cgT0=L.cgT0||S.T;const slip=S.events.some(v=>v.type==='escbuild'&&v.att===L.side&&v.stage!=='done'),free=S.frigates.some(e=>isEsc(e)&&cgSide(e)&&e.side===L.side&&e.grp==null),next=facEsc(L.side).length<(ESC_CAP[L.side]||0);   /* the slip builds an escort after each lead while below the cap */
      if((E.length||slip||free||next)&&S.T-L.cgT0<CG.yard&&!(L.call&&L.call.until>S.T)){L.moveT=-1;continue}L.cgY=1}
    // underway: wait for an assigned escort that is on its way, at most CG.wait seconds at a time
    if(E.length&&L.dest&&L.dest!==L.sector&&E.some(e=>HOP[e.sector][L.sector]<=3&&!(e.sector===capBase(e)&&(e.aload||0)<1))){L.cgW=L.cgW||S.T;if(S.T-L.cgW<CG.wait){L.moveT=-1;continue}}
    else L.cgW=0}}
{const o=capitalTick;capitalTick=function(){try{cgPre()}catch(err){console.error(err)}return o.apply(this,arguments)}}
// a lead's orders: other leads of its side still spread out, its own escorts don't count against a system
{const o=frigOrders;frigOrders=function(t){if(isEsc(t)&&cgSide(t)){if(t.grp!=null){const L=S.frigates.find(x=>x.id===t.grp);if(L)return L.sector}else if(cgIdle(t))return capBase(t)}return o.apply(this,arguments)}}
