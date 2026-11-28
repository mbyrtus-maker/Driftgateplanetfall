//@src 16zzzzzn_facstand.js
// ============================================================ a declared faction's own standing with the powers (28 Nov 2026)
// The user: a declared faction keeps its own standing with each power, separate from its pilots' personal standing.
// Before this, a declared faction's diplomacy was just its founder's personal standing: an officer who shot a power's freighter
// touched only their own, and the founder's private side work moved the whole faction's diplomacy.
//  - Seeded from the founder's standing when the faction is declared (older saves: on load).
//  - The founder speaks for the faction: what the founder does, and what the faction's own ships do (their damage is booked
//    to the host pilot, dmgRec), moves it in full. Members' actions move it at FST.memK of their personal change. Members are
//    pilots with P.fmem set to their founder's key (joining a player faction is still to be built; the hook is here for it).
//  - Diplomacy reads it: the leaders' proposals and tribute demands (declTick), audiences and agreements (16zzf_audience.js),
//    docking, hostility and everything else that reads the founder's standing, because standOf() answers the faction's
//    standing for its founder. The founder's personal record is still kept (P.stand), and comes back if the faction falls.
//  - It drifts back toward 0 at the same rate as a pilot's.
const FST={memK:.35};
function fsInit(F){if(!F||!F.decl)return null;const d=F.decl;if(!d.stand||typeof d.stand!=='object'){d.stand={};for(const f of STAND_POW)d.stand[f]=typeof(F.stand||{})[f]==='number'?F.stand[f]:0}return d.stand}
// the founder a pilot speaks for or belongs to: itself if it leads a declared faction, else its faction's founder (members)
function facFounder(P){if(!P)return null;if(P.decl)return P;const k=P.fmem;if(!k)return null;const F=allPilots().find(Q=>Q&&Q.decl&&pkeyOf(Q)===k);return F||null}
function facStand(F,f){const s=fsInit(F);return s&&typeof s[f]==='number'?s[f]:0}
function fsAdd(F,f,n,why){const s=fsInit(F);if(!s||!STAND_POW.includes(f)||!n||!isFinite(n))return 0;const v0=s[f]||0,v1=clamp(v0+n,-100,100);s[f]=v1;
  const b0=standBand(v0),b1=standBand(v1);if(b0!==b1&&isMe(pkeyOf(F)))feed(`${b1>b0?'▲':'▼'} ${F.decl.name} with ${sideName(f)}: ${STAND_BANDS[b1][0]}${why?` (${why})`:''}.`,b1>b0?'good':'bad');return v1-v0}
// the founder's standing reads as the faction's
{const o=standOf;standOf=function(f,P){P=P||S.player;if(P&&P.decl&&STAND_POW.includes(f))return facStand(P,f);return o.apply(this,arguments)}}
// changes: the founder's in full to the faction (its personal record kept quietly beside it); a member's to itself as before,
// and a share to its faction
{const o=standAdd;standAdd=function(f,n,why,P){P=P||S.player;const F=facFounder(P);if(!F||!STAND_POW.includes(f)||!n||!isFinite(n))return o.apply(this,arguments);
  if(F===P){if(P.stand)P.stand[f]=clamp((P.stand[f]||0)+n,-100,100);return fsAdd(F,f,n,why)}
  const r=o.apply(this,arguments);fsAdd(F,f,n*FST.memK,why?`${P.name||'a member'}: ${why}`:'');return r}}
{const o=standDrift;standDrift=function(dt){o.apply(this,arguments);for(const P of allPilots()){if(!P||!P.decl)continue;const s=fsInit(P);for(const f of STAND_POW){const v=s[f];if(v)s[f]=v>0?Math.max(0,v-STAND.drift*dt):Math.min(0,v+STAND.drift*dt)}}}}
// declaring seeds it from the founder's own standing
{const o=declare;declare=function(P){const r=o.apply(this,arguments);if(P&&P.decl){P.decl.stand=null;fsInit(P)}return r}}
// the Allegiance tab: the faction's standing (what the powers deal with) beside the founder's own record
{const o=allegianceHtml;allegianceHtml=function(P){P=P||S.player;let h=o.apply(this,arguments);if(!P||!P.decl)return h;
  let t=`<div class="h3" style="margin-top:14px">${esc(P.decl.name)}: standing with the powers</div><p class="note" style="margin:0 0 6px">The powers deal with your faction, not with you: proposals, tribute, audiences and who docks where all go by this. What you and your faction's ships do counts in full; a member's actions count at ${Math.round(FST.memK*100)}%. Your own record is kept beside it.</p>`;
  for(const f of STAND_POW){const v=facStand(P,f),m=(P.stand||{})[f]||0;t+=`<div class="kv"><span>${esc(sideName(f))}</span><b style="color:${standCol(v)}">${standName(v)} ${v>0?'+':''}${Math.round(v)}</b><span class="note" style="margin-left:8px">yours ${m>0?'+':''}${Math.round(m)}</span></div>`}
  return h+t}}
