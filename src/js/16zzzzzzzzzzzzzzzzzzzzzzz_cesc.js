// ============================================================ Capital Escort: a corvette job (user, 4 Dec 2026)
// The galaxy runs showed the powers' carriers and destroyers dying to hunter groups (a carrier that has sent every wing at an
// L4 or larger target sits empty next door), and the user chose "Capital Escort as a Corvette job":
//   Posted (a task on the corvette job board, any corvette) while one of the power's carriers or destroyers is away from its
//   yard or on its way somewhere; the most exposed first (a carrier with the fewest craft aboard).
//   The task: join that capital (within CESC.r) and stay with it until it is back at its yard, or CESC.t seconds with it.
//   Hunters inbound on it (the same call its escort ships answer, cgDistress) warn you wherever you are.
//   Pay: CESC.base when it ends, CESC.safe more if the capital came through, CESC.kill for each hostile craft you shot down
//   near it (within CESC.kr). Lost with you on the job: the base only, and the power thinks a little less of you.
const CESC={t:900,r:2500,kr:4500,base:2500,safe:3000,kill:200,home:60,stand:3,xp:300};
CVJ.xp.cesc=CESC.xp;
{const o=cvJobName;cvJobName=function(k){return k==='cesc'?'Capital Escort':o.apply(this,arguments)}}
{const o=cvJobNeeds;cvJobNeeds=function(k){return k==='cesc'?null:o.apply(this,arguments)}}
{const o=cvJobCombat;cvJobCombat=function(s){return s&&s.k==='cesc'||o.apply(this,arguments)}}
function cescCapName(t){return`${FACTIONS[t.side]?FACTIONS[t.side].short:sideName(t.side)} ${isCar(t)?'carrier':'destroyer'}`}
function cescAway(t){return t&&t.hull>0&&FAC_IDS.includes(t.side)&&!fOwn(t)&&!isEsc(t)&&(t.sector!==capBase(t)||(t.dest&&t.dest!==t.sector))}
{const o=cvJobPool;cvJobPool=function(c,P){const out=o.apply(this,arguments);try{const f=c&&c.owner;if(FAC_IDS.includes(f)){
    const C=(S.frigates||[]).filter(t=>t.side===f&&cescAway(t)).sort((a,b)=>(isCar(b)-isCar(a))||((a.wing||[]).length-(b.wing||[]).length));
    const t=C[0];if(t)out.push({k:'cesc',f,sid:t.sector,cap:t.id,capN:cescCapName(t),pay:CESC.base})}}catch(e){console.error(e)}return out}}
{const o=cvJobSub;cvJobSub=function(j){return j.k==='cesc'?`escort the ${j.capN} (now in ${DEF[j.sid]?DEF[j.sid].name:'its system'}) until it is back at its yard: ${fmt(CESC.base)} cr, ${fmt(CESC.safe)} more if it comes through, ${CESC.kill} cr a hostile craft you down near it`:o.apply(this,arguments)}}
{const o=cvJobTick;cvJobTick=function(){const r=o.apply(this,arguments);try{const P=S&&S.player,J=cvJ(P);if(!J||NET.cl)return r;
  for(const j of J.steps){if(j.k!=='cesc'||j.done)continue;const cap=(S.frigates||[]).find(t=>t.id===j.cap);
    if(!cap||cap.hull<=0){if(j.acc>0){j.pay=CESC.base;try{standAdd(J.f,-CESC.stand,'lost the capital ship you were escorting',P)}catch(e){}cvStepDone(P,j,`the ${j.capN} was lost: base pay only`)}
      else{j.done=1;j.prog='lost before you joined it';feed(`Capital Escort: the ${j.capN} was lost before you reached it.`,'warn');if(J.steps.every(x=>x.done))cvJobDone(P)}continue}
    j.sid=cap.sector;
    // with it: the capital's ship in your system, within CESC.r
    const was=j.lt;j.lt=S.T;const live=W&&W.player&&!P.docked&&W.sid===cap.sector?W.ents.find(e=>e.alive&&e.tok===cap.id):null;
    if(was!=null&&live&&d3(live,W.player)<CESC.r){j.acc+=Math.max(0,Math.min(10,S.T-was));j.with=1}
    j.prog=`${Math.floor(j.acc)} s with it${j.kills?` · ${j.kills} downed`:''}${cap.sector===capBase(cap)?' · at its yard':` · in ${DEF[cap.sector].name}`}`;
    // hunters inbound on it: you hear the call
    const sos=typeof cgDistress==='function'&&cgDistress(cap);if(sos&&!j.sos){j.sos=1;feed(`⚠ Capital Escort: hunters are inbound on the ${j.capN} in ${DEF[cap.sector].name}.`,'bad');try{SFX.alert&&SFX.alert()}catch(e){}}else if(!sos)j.sos=0;
    if(j.acc>0&&((cap.sector===capBase(cap)&&j.acc>=CESC.home)||j.acc>=CESC.t)){j.pay=CESC.base+CESC.safe+CESC.kill*(j.kills||0);cvStepDone(P,j,`the ${j.capN} came through${j.kills?`; ${j.kills} hostile craft downed`:''}`)}}}catch(e){console.error(e)}return r}}
// your kills of hostile craft near the capital you escort
{const o=killShip;killShip=function(e,src,at){try{const P=S.player,J=cvJ(P);if(J&&e&&e.type==='ship'&&e.alive&&W&&src&&(src===W.player||src.isPlayer||src.mom===W.player||src.cvGun||src.src===W.player)){
    for(const s of J.steps){if(s.k!=='cesc'||s.done)continue;const live=W.ents.find(x=>x.alive&&x.tok===s.cap);if(live&&e.side!==J.f&&e.side!=='neutral'&&e.side!=='player'&&!e.tok&&d3(e,live)<CESC.kr){s.kills=(s.kills||0)+1}}}}catch(err){}return o.apply(this,arguments)}}
