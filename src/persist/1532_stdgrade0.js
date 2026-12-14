//@src persist/1532_stdgrade0.js
// Standard parts are grade 0 (Matt, 13 Dec 2026: "Standard should only ever be grade 1 and should be loaded on all slots on
// newly purchased hulls from pilots. Grade 1 parts should go through the same tweak once tweak twice upgrade to grade 1 that
// all parts do." / "Standard parts are really grade 0"). Persistent test copy only. See "Standard parts are grade 0" in
// PLANETFALL_DESIGN.md.
// - Standard (grade 0): the unbranded part (pt_, what workshops build) and each maker's standard line (mq_) until its first
//   upgrade. The Loadout shows them as "Standard · grade 0". Nothing called standard is ever above grade 0: a standard line's
//   upgraded grades are its S-series (Brightline S-series laser, then S-series laser G2 and up).
// - One ladder for every line that can be tweaked (maker trait lines and standard lines alike): tweak once, tweak twice, then
//   R&D to the next grade. A standard line goes grade 0 → tweak → tweak → grade 1 (its R&D: 400 cr, 10 minutes' design); then
//   grade 1 → tweak → tweak → grade 2, and so on. The makers' "ambition" upgrades (442_planetres.js) used to skip the tweaks:
//   a line now gets its two tweaks first (a tweak that can't go further, its strength at the cap, counts as done). Lines that
//   can't be tweaked (systems, landing kits) still go straight to R&D.
// - A hull a pilot buys comes with each slot's Standard part (grade 0) in every slot: parts already in the slot that aren't
//   standard go to your hangar or store, the old hull's standard parts are reused, and any still missing are made by the yard
//   (the starter-hull exception of 12 Dec 2026, booked through devLedger). Starter hulls, which are free, are unchanged.
const SG0={rd1:400,design1:600,win1:.85,lab1:30};
RD.cost[1]=SG0.rd1;RD.design[1]=SG0.design1;RD_WIN[1]=SG0.win1;RD_LAB[1]=SG0.lab1;
const SG_PT=new Set(Object.values(PART));
// a maker's standard line (one that can be tweaked)
function sgMq(id){if(typeof id!=='string'||!id.startsWith('mq_'))return false;const I=ITEMS[id];return!!(I&&I.maker&&CE_KSTAT[I.part]&&(MK_LINE[I.maker]||[]).includes(id))}
// has the standard line had its grade 1 launch?
function sgUp(m,id){const c=S&&S.corp&&S.corp[m];return!!(c&&c.g&&c.g[id]>=1)}
// is this item a Standard (grade 0) part?
function sgStd(id){if(SG_PT.has(id))return true;return sgMq(id)&&!sgUp(ITEMS[id].maker,id)}
function sgTweakable(id){const I=ITEMS[id];return!!(I&&CE_KSTAT[I.part]&&(id.startsWith('mp_')||sgMq(id)))}
// a line's strength already at the cap: a further tweak would change nothing, so the line counts as ready for R&D
function sgCapped(m,id){const c=ceOf(m),I=ITEMS[id],ks=CE_KSTAT[I&&I.part];if(!c||!ks)return true;const tr={...((c.tr&&c.tr[id])||I.tr||{})};
  const gv=k=>(k==='mag'?(tr[k]||0)*.1:(tr[k]||0))*(CE_BAD[k]?-1:1);let s=ks.slice().sort((a,b)=>gv(b)-gv(a))[0];if(gv(s)<0)s=ks.find(k=>gv(k)>=0)||ks[0];
  const sg=CE_BAD[s]?-1:1,cap=s==='mag'?CE.magCap:CE.trCap;return(tr[s]||0)*sg>=cap}
// ready for its next grade: two tweaks at this grade (or it can't be tweaked, or can't be tweaked further)
function sgReady(m,id){if(!sgTweakable(id))return true;const c=ceOf(m),L=(c&&c.ln&&c.ln[id])||{tw:0};return(L.tw||0)>=2||(L.tw||0)>=CE.twMax||sgCapped(m,id)}
// ---- grade 0 for a standard line
{const o=rdLineG;rdLineG=function(m,id){if(rdOn()&&sgMq(id)&&!sgUp(m,id))return 0;return o.apply(this,arguments)}}
// standard lines are tweaked like trait lines (a new company's standard lines start plain again)
ceTrLines=function(m){return(MK_LINE[m]||[]).filter(id=>id.startsWith('mp_')||(rdOn()&&sgMq(id)))};
{const o=ceReborn;ceReborn=function(m){const r=o.apply(this,arguments);try{const c=ceOf(m);if(c&&!c.dead&&c.tr){for(const id of MK_LINE[m]||[])if(sgMq(id))delete c.tr[id];ceApply()}}catch(e){console.error(e)}return r}}
// names: "standard" only at grade 0; an upgraded standard line is the maker's S-series
function sgNames(){for(const m in MK_LINE)for(const id of MK_LINE[m]){if(id.startsWith('mq_')&&!sgMq(id)&&ITEMS[id]){ITEMS[id].trTxt=`${MAKERS[m].name}: no traits (a kind that is never tweaked), grade 1.`;continue}if(!sgMq(id))continue;const B=ITEMS[id],up=sgUp(m,id),t=trText(B.tr||{}),c=ceOf(m),tw=c&&c.ln&&c.ln[id]&&c.ln[id].tw;
    const kn=(WPN[B.part]||UTIL[B.part]).name.replace(/^./,x=>x.toLowerCase());B.name=`${MAKERS[m].short} ${up?'S-series':'standard'} ${kn}`;
    const rev=tw?` Revised ${tw===1?'once':tw===2?'twice':tw+' times'} at this grade.`:'';
    B.trTxt=up?`${MAKERS[m].name}: S-series, grade 1${t?' · '+t:''}.${rev}`:`${MAKERS[m].name}: Standard, grade 0${t?' · '+t:''}.${rev}`;
    for(let g=2;g<=5;g++){const G=ITEMS[rdGid(id,g)];if(!G)continue;G.name=`${MAKERS[m].short} S-series ${kn} G${g}`;G.tr=B.tr;G.trTxt=`${MAKERS[m].name}: S-series, grade ${g}${t?' · '+t:''}.`}}
  for(const k in PART){const I=ITEMS[PART[k]];if(I)I.trTxt='Standard, grade 0: no maker, no traits. A hull you buy comes with one in each slot.'}}
{const o=ceApply;ceApply=function(){const r=o.apply(this,arguments);try{if(rdOn())sgNames()}catch(e){console.error(e)}return r}}
// a standard line's grade 1 project and launch are named for what it becomes
function sgAs(m,id,g,fn){const B=ITEMS[id];if(g!==1||!sgMq(id)||!B)return fn();const n0=B.name;B.name=`${MAKERS[m].short} S-series ${(WPN[B.part]||UTIL[B.part]).name.replace(/^./,x=>x.toLowerCase())}`;try{return fn()}finally{B.name=n0}}
{const o=rdStart;rdStart=function(m,id,why){const self=this,args=arguments;return sgAs(m,id,rdLineG(m,id)+1,()=>o.apply(self,args))}}
{const o=rdLaunch;rdLaunch=function(m){const c=ceOf(m),P=c&&c.rd,self=this,args=arguments;const r=P?sgAs(m,P.id,P.g,()=>o.apply(self,args)):o.apply(this,arguments);try{if(P&&P.g===1&&sgMq(P.id))ceApply()}catch(e){console.error(e)}return r}}
// ---- one ladder: tweak, tweak, then R&D (334_rd.js's review, with every tweakable line gated on its two tweaks)
rdReview=function(){if(!rdOn())return;const T=S.T,sold={},grade={},byKind={};for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead)continue;for(const id of MK_LINE[m]){sold[id]=ceSold(m,id,CE.window);grade[id]=rdLineG(m,id);const k=rdKindOf(id);(byKind[k]=byKind[k]||[]).push([m,id])}}
  for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead||c.rd||T<(c.rdRev||0))continue;c.rdRev=T+CE.review;
    const cand=[];for(const id of MK_LINE[m]){if(grade[id]>=5||!ITEMS[rdGid(id,grade[id]+1)])continue;if(!sgReady(m,id))continue;const peers=byKind[rdKindOf(id)]||[],tot=peers.reduce((a,[,x])=>a+sold[x],0),fair=tot/Math.max(1,peers.length),mine=sold[id];
      const outg=peers.some(([mm,x])=>mm!==m&&grade[x]>grade[id]&&sold[x]>mine);
      if(outg)cand.push([id,'a rival\'s higher grade is outselling it',fair-mine+5]);else if(fair>=1&&mine<fair*RD.lose)cand.push([id,'its buyers keep passing it by',fair-mine])}
    if(!cand.length)continue;cand.sort((a,b)=>b[2]-a[2]);rdStart(m,cand[0][0],cand[0][1])}};
// the makers' ambition (442_planetres.js): a line not yet ready gets its next tweak instead of a project
rdAmbition=function(){if(!rdOn()||NET.cl)return;if(S.T<(S.rdAmbT||0))return;S.rdAmbT=S.T+RD_AMB.every;
  for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead||c.rd)continue;
    const lines=(MK_LINE[m]||[]).filter(id=>ITEMS[id]&&(ITEMS[id].part||ITEMS[id].sys)&&ITEMS[id].part!=='land'&&ITEMS[id].part!=='claim');if(!lines.length)continue;
    const cand=lines.map(id=>({id,g:rdLineG(m,id),t:(c.gAt&&c.gAt[id])||0})).filter(x=>x.g<5&&(x.g<=1?S.T>=RD_AMB.g1:S.T-x.t>=RD_AMB.hold&&(x.g!==2||S.T>=RD_AMB.g2)&&(x.g!==3||S.T>=RD_AMB.g3)&&(x.g!==4||S.T>=RD_AMB.g4))).sort((a,b)=>b.g-a.g||a.t-b.t);
    for(const x of cand){if(!sgReady(m,x.id)){const L=c.ln[x.id]||{tw:0,last:-1e9},cool=c.ceo==='Restless'?CE.twCool/2:CE.twCool;if(S.T-(L.last==null?-1e9:L.last)>=cool&&ceTweak(m,x.id,`readying its grade ${x.g+1}`))break;continue}
      if(!rdCan(m,x.g+1))rdGrant(m,x.g+1);if(rdCan(m,x.g+1)&&rdStart(m,x.id,'ambition'))break}}};
// ---- the Loadout says Standard · grade 0
{const o=ldSlotHtml;ldSlotHtml=function(c,P,g,i){let h=o.apply(this,arguments);try{if(!rdOn())return h;const F=fitOf(P),kind=(g==='w'?F.w:F.u)[i],gr=((g==='w'?F.g:F.ug)[i])||1;
  if(kind&&gr===1){const id=((g==='w'?F.wi:F.ui)||[])[i]||PART[kind];if(sgStd(id))h=h.replace(`${ldPips(1,1)} <span class="note">grade 1 · `,`${ldPips(0,1)} <span class="note">Standard · grade 0 · `)}}catch(e){console.error(e)}return h}}
// ---- a bought hull comes with Standard in every slot
function sgFillStd(c,P){const F=fitOf(P),D=slotsOf(P.cls,designOf(P.faction,P.cls)?P.faction:null),st=c.storage||P.vault;let made=0,moved=0,n=0;
  for(const g of['w','u'])(D[g]||[]).forEach((k,i)=>{const A=g==='w'?F.w:F.u,G=g==='w'?F.g:F.ug;if(!k||!PART[k])return;if(g==='w'&&!wpnOK(P.cls,k,i))return;if(g==='u'&&!utilOK(P.cls,k))return;
    const I=()=>((g==='w'?F.wi:F.ui)||[])[i];
    if(A[i]===k&&!I()&&(G[i]||1)===1){n++;return}
    if(A[i]){fitDo(c,P,`${g}:${i}:`);if(A[i])return;moved++}
    const id=PART[k];let fresh=false;if(countIn(id,[P.cargo,st])<1){devLedger(()=>inv.add(st,id,1));fresh=true}
    fitDo(c,P,`${g}:${i}:${id}`);
    if(A[i]===k&&!I()){n++;if(fresh)made++}else if(fresh&&countIn(id,[st])>0)devLedger(()=>inv.take(st,id,1))});
  try{refreshPlayerStats()}catch(e){}
  return{n,made,moved}}
DOCK_ACT.on(['hull'],o=>function(act,arg){const P=S.player;
  if(act!=='hull'||!P||S.unb||!rdOn()||!loadOn()||!CLASSES[arg]||P.cls===arg||START_HULLS.includes(arg))return o.apply(this,arguments);
  // the yard's refit from your vault would put your own parts on: the hull comes standard instead
  const s0=BFT.std;BFT.std=1;let r;try{r=o.apply(this,arguments)}finally{BFT.std=s0}
  try{const c=dockCtx();if(c&&P.cls===arg&&String(dockErr||'').startsWith('✓')){const f=sgFillStd(c,P);
    dockErr+=` Standard (grade 0) parts in every slot (${f.n})${f.moved?`; ${f.moved} other part${f.moved>1?'s':''} went to your ${String(c.storageName||'vault').toLowerCase()}`:''}.`}}catch(e){console.error(e)}
  return r},'1532_stdgrade0');
// the Hulls tab's note
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.unb&&rdOn()){const B=$('dBody');if(B)for(const n of B.querySelectorAll('.note'))if(/its standard parts, from the yard/.test(n.textContent))n.textContent=n.textContent.replace('its standard parts, from the yard','Standard (grade 0) parts in every slot (your old hull\'s are reused; the yard makes the rest)')}}catch(e){}return r},'1532_stdgrade0');
// ---- a part with no maker above grade 0 is Unbranded, not Standard (Matt, 14 Dec 2026: "I appear to still have grade 5 standard
// gear"). Company-brand parts fitted on ships became the plain part at their grade when brands were retired (1151_nobrand.js),
// and brand systems the unbranded system at theirs, so a ship can carry plain parts and systems at grades 2 to 5. They keep
// their grade (and the components it holds); they are named Unbranded with their grade, and only grade 0 is Standard.
function sgUnbName(kind,g){return`Unbranded ${(WPN[kind]||UTIL[kind]||{name:kind}).name.replace(/^./,x=>x.toLowerCase())} G${g}`}
const SG_UNB_TXT=g=>`Unbranded, grade ${g}: no maker and no traits (a former company-brand part). Only grade 0 parts are Standard.`;
function sgUnbSlots(P){const F=fitOf(P),o=[];for(const g of['w','u']){const A=g==='w'?F.w:F.u,G=(g==='w'?F.g:F.ug)||[],I=(g==='w'?F.wi:F.ui)||[];(A||[]).forEach((k,i)=>{const gr=G[i]||1;if(k&&!I[i]&&gr>1&&PART[k])o.push({key:`${g}:${i}`,g,i,k,gr})})}return o}
{const o=ldSlotHtml;ldSlotHtml=function(c,P,g,i){let h=o.apply(this,arguments);try{if(!rdOn())return h;const s=sgUnbSlots(P).find(x=>x.g===g&&x.i===i);if(!s)return h;const I=ITEMS[PART[s.k]];
  h=h.replace(`<b>${esc(I.name)}</b>`,`<b>${esc(sgUnbName(s.k,s.gr))}</b>`).replace(esc(I.trTxt||''),esc(SG_UNB_TXT(s.gr)))}catch(e){console.error(e)}return h}}
{const o=ldLeft;ldLeft=function(c,P){let h=o.apply(this,arguments);try{if(!rdOn())return h;for(const s of sgUnbSlots(P)){const at=h.indexOf(`data-arg="${s.key}"`);if(at<0)continue;const nm=esc(ITEMS[PART[s.k]].name),j=h.indexOf(nm,at);if(j<0)continue;h=h.slice(0,j)+esc(sgUnbName(s.k,s.gr))+h.slice(j+nm.length)}}catch(e){console.error(e)}return h}}
// systems: the unbranded system is Standard at grade 1 only
{const o=ldSysName;ldSysName=function(P,sl){const r=o.apply(this,arguments);try{const t=(P.tiers||{})[sl]||1;if(rdOn()&&r==='Standard'&&t>1)return`Unbranded G${t}`}catch(e){}return r}}
for(const sl in SYS_LINES)for(let g=2;g<=5;g++){const I=ITEMS[rdGid(`sy_${sl}`,g)];if(I&&/^Standard /.test(I.name)){I.name=I.name.replace(/^Standard /,'Unbranded ');I.trTxt=`Unbranded, grade ${g}: no maker. Only grade 1 hull systems are standard.`}}
// ---- taking a system out (Matt, 14 Dec 2026: "I also can't remove my reactor" / "Or cargo hold or payload bay"). Systems could
// only be swapped for another one in your hold or hangar, so a pilot with no spare could never take one out. Take out swaps it
// for the slot's Standard grade 1 system (a hull always has one in each system slot): the one you have in your hold or hangar,
// else one bought off this market's shelf, else one put together from its components (Alloy Plate and Conduit) in your hold
// or hangar; a payload bay's grade 1 is built into the hull and needs nothing. The system taken out goes to your hangar or store.
function sgSysOut(c,P,sl){if(!c||!P||!SLOT[sl])return'That isn\'t a system slot.';if(sl==='drill'&&typeof blHull==='function'&&!blHull(P.cls))return'This hull has no blast rig.';
  const t=P.tiers[sl]||1,m=(P.sysm||{})[sl];if(t<=1&&!m)return`Your ${SLOT[sl].name.toLowerCase()} is already the hull's Standard grade 1: there is nothing to take out.`;
  const std=`sy_${sl}`,I=ITEMS[std],st=c.storage||P.vault,srcs=[P.cargo,st],rc=I.recipe||{};let how='';
  if(countIn(std,srcs)<1){
    if(!Object.keys(rc).length){inv.add(st,std,1);how=' (built into the hull)'}
    else if((c.market||{})[std]>0){const cr=P.credits;dockAction('buy',std+':1');if(countIn(std,srcs)<1)return`A ${I.name} goes in when one comes out, and buying one here failed: ${String(dockErr||'').replace(/^✗ ?/,'')}`;how=` (bought here for ${fmt(cr-P.credits)} cr)`}
    else if(haveIn(rc,srcs)){takeFrom(rc,srcs);inv.add(st,std,1);how=` (put together from ${Object.keys(rc).map(k=>`${rc[k]} ${ITEMS[k].name}`).join(' and ')})`}
    else return`A ${I.name} goes in when this one comes out. You have none, none is on the shelf here, and putting one together needs ${Object.keys(rc).map(k=>`${rc[k]} ${ITEMS[k].name}`).join(' and ')} in your hold or ${String(c.storageName||'hangar').toLowerCase()}.`}
  const r=rdSysFit(`${sl}:${std}`);return String(r).startsWith('✓')?r.replace(/^✓ [^;]*;/,`✓ Taken out: the ${I.name} went in${how};`):r}
DOCK_ACT.on(['sysout'],o=>function(act,arg){if(act!=='sysout')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});dockErr='Working…';return}
  dockErr=sgSysOut(dockCtx(),S.player,String(arg));try{if(W&&W.player)refreshPlayerStats()}catch(e){}},'1532_stdgrade0');
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!rdOn()||S.unb||dockTab!=='upg'||typeof ldSel!=='string'||!ldSel.startsWith('sys:'))return r;const sl=ldSel.slice(4),H=$('dBody')&&$('dBody').querySelector('#ldSysHost'),P=S.player,c=dockCtx();
  if(H)for(const x of H.querySelectorAll('.mass'))x.innerHTML=x.innerHTML.replace(/needs Rating for grade (\d)/,(q,g)=>`needs Contractor Rating ${GRADE_RATING[+g]} (you're ${ratingOf(P)})`);
  if(!H||!SLOT[sl]||!c||H.querySelector('[data-act="sysout"]'))return r;const t=P.tiers[sl]||1,m=(P.sysm||{})[sl];if(t<=1&&!m)return r;
  const cap=gradeCap(P),lock=t>cap?` <span style="color:var(--danger,#ff7a7a)">This one is grade ${t}: installing it again needs Contractor Rating ${GRADE_RATING[t]} (you're ${ratingOf(P)}).</span>`:'';
  const d=document.createElement('div');d.className='act';d.style.margin='0 0 12px';d.innerHTML=`<button class="btn" type="button" data-act="sysout" data-arg="${sl}">Take out → ${esc(String(c.storageName||'Vault').toLowerCase()==='vault'?'hangar':String(c.storageName).toLowerCase())}</button><div class="note" style="margin:4px 0 0">A hull always carries a ${esc(SLOT[sl].name.toLowerCase())}: the Standard grade 1 one goes in (from your hold or hangar, this market's shelf, or put together from its components).${lock}</div>`;
  const n=H.querySelector('.note');if(n&&n.nextSibling)H.insertBefore(d,n.nextSibling);else H.appendChild(d)}catch(e){console.error(e)}return r},'1532_stdgrade0');
// the unbranded systems' recipes (grades 2 to 5) were taken from compInv before the slots' upgrade recipes were final, so an
// item held different components from the same system fitted (counted as compInv): every swap of one in or out moved the
// ledger. They now hold what a fitted one holds; a running galaxy books the change once.
const SG_SYSRC={};for(const sl in SYS_LINES)for(let g=2;g<=5;g++){const I=ITEMS[rdGid(`sy_${sl}`,g)];if(I&&!I.maker){SG_SYSRC[rdGid(`sy_${sl}`,g)]={old:I.recipe,now:compInv(sl,g)};I.recipe={...SG_SYSRC[rdGid(`sy_${sl}`,g)].now}}}
function sgSysRcBook(){if(!S||S.training||S.sgRc||NET.cl||!S.ledger0)return;S.sgRc=1;try{for(const k in SG_SYSRC)ITEMS[k].recipe={...SG_SYSRC[k].old};devLedger(()=>{for(const k in SG_SYSRC)ITEMS[k].recipe={...SG_SYSRC[k].now}})}catch(e){console.error(e);for(const k in SG_SYSRC)ITEMS[k].recipe={...SG_SYSRC[k].now}}}
TICK_H.on(null,o=>function(){try{sgSysRcBook()}catch(e){}return o.apply(this,arguments)},'1532_stdgrade0');
