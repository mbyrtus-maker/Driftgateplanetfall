//@src persist/1658_relsane.js
// No contradictory relations on the boards (Matt, 14 Dec 2026: "You cannot be neutral and embargoing people and you cannot be at
// war with people but maintain a tradepact."). Persistent test copy only (main is deprecated).
// Found: an embargo between two powers was lifted only above Friendly (+25, 106_leaders.js relTick), while relations drift back to 0,
// so most embargoes sat for good on Neutral pairs; one declared over raided trade (hurt) could even start at Neutral. A betrayal's
// war kept the alliance's trade pact. A declared player faction reading War with a power (the powers' truce against a leader,
// standing below -50 or a fresh aggro) kept every agreement it held with that power, trade pact included.
// The rules now:
//  1. An embargo is a hostile act: declaring one drops relations to Hostile (-20 at best), and it lifts by itself, with a line in
//     the Chronicle, once relations have drifted back to Neutral (about 40 minutes without anything else moving them).
//  2. Powers at war hold no trade pact (a betrayal's war ends the alliance's pact as a declaration of war always did).
//  3. A declared faction at war with a power holds no agreements with it: they end at once, and its pilots are told. While the war
//     lasts, that power hears only a Ceasefire or a Pardon at an audience (nothing at all during the powers' truce against a leader,
//     which only falling below the truce line ends).
const RELS={embTo:-20};
function relsLift(a,b,P){P.emb=0;chron(`${FAC(a).short} and ${FAC(b).short} lift their embargo: relations are back to neutral, and trade between them resumes.`,'good',[a,b])}
{const o=evEmbargo;evEmbargo=function(f,g){const r=o.apply(this,arguments);try{const v=relOf(f,g);if(v>RELS.embTo)S.rel[f][g]=S.rel[g][f]=RELS.embTo}catch(e){console.error(e)}return r}}
// the powers' pairs, each strategic tick after relTick: no embargo at Neutral or better, no pact in a war
function relsPairs(){if(!S||!S.pair||!S.rel)return;for(const k in S.pair){const P=S.pair[k],[a,b]=k.split('|');if(!FAC_IDS.includes(a)||!FAC_IDS.includes(b))continue;
  if(P.war&&P.pact)P.pact=0;
  if(P.emb&&!P.war&&relOf(a,b)>=REL.hostile)relsLift(a,b,P)}}
// a declared faction's agreements with a power it is at war with
function relsWar(P,f){try{return!!(P&&FAC_IDS.includes(f)&&!(P.allied&&P.allied[f])&&pilotHostile(P,f))}catch(e){return false}}
function relsCoal(P){try{return!!(S.pfCoal&&typeof ascpPfOf==='function'&&ascpPfOf(pkeyOf(P))===S.pfCoal.k)}catch(e){return false}}
function relsDeals(){for(const P of allPilots()){if(!P||!(P.deals||[]).length)continue;const gone={};
  P.deals=P.deals.filter(d=>{if(!(S.T<d.until))return true;if(d.k==='cease')return true;if(!relsWar(P,d.f))return true;(gone[d.f]=gone[d.f]||[]).push(d);return false});
  for(const f in gone){const L=gone[f].map(d=>typeof rgsDealName==='function'?rgsDealName(d):d.k).join(', ');const pk=pkeyOf(P);
    try{feedTo(pk==='me'?null:pk,`⚔ ${FACTIONS[f].short} is at war with ${P.decl?P.decl.name:'you'}: your agreements with them end (${L}).`,'bad')}catch(e){console.error(e)}}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training){relsPairs();relsDeals()}}catch(e){console.error(e)}return r},'1658_relsane');
// an audience while at war: only a ceasefire or a pardon (nothing during the truce against a leader)
{const o=audAsk;audAsk=function(P,f,k,x){try{if(P&&AUD_REQ[k]&&relsWar(P,f)){
  if(relsCoal(P))return`${FACTIONS[f].short} is at war with ${P.decl?P.decl.name:'your faction'} in the powers' truce against the leader: it hears no requests until you fall below the truce line.`;
  if(k!=='cease'&&k!=='pardon')return`${FACTIONS[f].short} is at war with ${P.decl?P.decl.name:'your faction'}: it hears only a ceasefire or a pardon.`}}catch(e){console.error(e)}return o.apply(this,arguments)}}
