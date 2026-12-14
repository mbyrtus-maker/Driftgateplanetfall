//@src persist/1631_ndpfac.js
// Protection is for a new faction, not for every new base (Matt, 14 Dec 2026: "Protection is only supposed to extend to a new
// faction being created. So its first 48 hours are protected as it establishes itself in the galaxy after that protection is no
// longer given for new depots / stations / colonies by the player factions."; and "Yes" to two additions: protection ends early
// if the faction attacks a power first, and the faction's first few systems get a short grace of their own). Persistent galaxy
// only (ndpOn). PLANETFALL_DESIGN.md, "Protection covers a new faction's first 48 hours".
// Until now 982_newdepot.js protected every Depot a company built (or bought by deed, 1005_deeds.js) for 48 hours from the build,
// so a large faction's 21 newest Depots were all off the powers' strike lists.
// Now, per faction (a declared faction's founder and members share one; a pilot with no faction is their own):
//   * the faction's window opens with its first base (built from a Depot Kit, raised from a Lair, or bought by deed) and lasts
//     NDPF.win (48 h of galaxy time, which on the server is real time). Every base it has stands protected until the window ends;
//   * its first NDPF.first (3) bases each get at least NDPF.own (12 h) of their own from the moment they stand, even past the
//     window, so a faction that is slow to place its third base still has a few hours to set it up;
//   * after that, new Depots, Stations and colonies get no protection;
//   * the window ends early, for good, when the faction attacks first: its pilot damaging another side's station (as before in
//     982), or a hit on a power's ship that counts as an attack (the 3rd hit, 1289_hitflip.js) in an exchange the pilot started
//     (1340_atklog.js; firing back does not count). Clearing the Brood or the Unbound is free, as before.
// What protection means is unchanged (982_newdepot.js). Saves from before: each faction's window is put back to its first base
// (the earliest build time its bases carry) and anything past the new rule loses its protection at once.
const NDPF={win:48*3600,first:3,own:12*3600};
let NDPF_IN=0;
function ndpfKey(pid){try{const P=pilotOfKey(pid),F=P&&facFounder(P);return F?pkeyOf(F)||'me':(pid||'me')}catch(e){return pid||'me'}}
function ndpfName(k){try{const P=pilotOfKey(k),F=P&&facFounder(P);return F&&F.decl?F.decl.name:'Your company'}catch(e){return'Your company'}}
// end of protection for a base that is the n-th (from 0) of a faction whose record is F, built at t
function ndpfEnd(F,n,t){if(!F||F.off)return 0;return Math.max(F.t0+NDPF.win,n<NDPF.first?t+NDPF.own:0)}
function ndpfSet(R,end,oldNdp){const was=R.ndp||0;R.ndp=end>S.T?end:0;if(R.grace!=null&&oldNdp>0&&Math.abs(R.grace-oldNdp)<1e-3)R.grace=R.ndp>S.T?R.ndp:Math.min(R.grace,S.T);return was}
// saves from before this rule
function ndpfMigrate(){if(!ndpOn()||!S||!S.stations||S.ndpFv)return;S.ndpFv=1;S.ndpF=S.ndpF||{};const by={};
  for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!=='player')continue;const k=ndpfKey(R.pid||'me');(by[k]=by[k]||[]).push(R)}
  for(const k in by){if(S.ndpF[k])continue;const L=by[k],bt=R=>R.ndp?R.ndp-NDP.t:-1e12;L.sort((a,b)=>bt(a)-bt(b));
    const known=L.map(bt).filter(x=>x>-1e12),t0=known.length?Math.min(...known):S.T-NDPF.win,F=S.ndpF[k]={t0,n:L.length};let lost=0;
    L.forEach((R,i)=>{if(!(R.ndp>S.T))return;const end=ndpfEnd(F,i,bt(R));if(end<R.ndp){ndpfSet(R,end,R.ndp);if(!(R.ndp>S.T))lost++}});
    if(lost)try{keyFeed(k,`${lost} of your Depots ${lost>1?'are':'is'} no longer protected: protection now covers only a new faction's first ${NDPF.win/3600} hours (and its first ${NDPF.first} bases for ${NDPF.own/3600} hours each).`,'warn')}catch(e){}}}
// a base that has just become a faction's (982 and 1005 have just set R.ndp to 48 hours from now)
function ndpfGrant(R,P){if(!R||!ndpOn()||R.owner!=='player')return;ndpfMigrate();const k=ndpfKey(R.pid||(P?pkeyOf(P):'me'));
  S.ndpF=S.ndpF||{};const F=S.ndpF[k]||(S.ndpF[k]={t0:S.T,n:0});const end=ndpfEnd(F,F.n,S.T);F.n++;ndpfSet(R,end,R.ndp);S.ndpLast={sid:R.sid,end:R.ndp}}
{const o=depMake;depMake=function(P){const R=o.apply(this,arguments);try{ndpfGrant(R,P)}catch(e){console.error(e)}return R}}
{const o=dlGive;dlGive=function(R,P){const r=o.apply(this,arguments);try{ndpfGrant(R,P)}catch(e){console.error(e)}return r}}
// the messages say how long, or that there is none
function ndpfLine(){const L=S.ndpLast;if(!L)return'';const h=(L.end||0)-S.T;
  return h>0?` It is protected for ${h>=3600?Math.round(h/3600)+' hours':Math.ceil(h/60)+' minutes'}: a new faction's first ${NDPF.win/3600} hours, or ${NDPF.own/3600} hours for each of its first ${NDPF.first} bases. Nobody can attack, board or sabotage it unless you attack first.`
    :` It has no protection: only a new faction's first ${NDPF.win/3600} hours (and its first ${NDPF.first} bases) are protected.`}
{const o=ndpMsg;ndpMsg=function(r){if(!ndpOn()||!String(r).startsWith('✓'))return r;try{const s=String(r);const i=s.indexOf(' New Depots are protected');return(i>=0?s.slice(0,i):s)+ndpfLine()}catch(e){return o.apply(this,arguments)}}}
{const o=dlBuy;dlBuy=function(P,key){S.ndpLast=null;const r=o.apply(this,arguments);try{if(ndpOn()&&S.ndpLast&&String(r).startsWith('✓'))return String(r).replace(/ New bases are protected for [^.]*\./,'')+ndpfLine()}catch(e){}return r}}
// striking first ends the whole faction's protection, for good
{const o=ndpEnd;ndpEnd=function(pid,why){const n=o.apply(this,arguments);if(NDPF_IN||!ndpOn())return n;NDPF_IN=1;let m=n;
  try{ndpfMigrate();const k=ndpfKey(pid);S.ndpF=S.ndpF||{};const F=S.ndpF[k]||(S.ndpF[k]={t0:S.T,n:0});if(!F.off){F.off=S.T;F.why=why}
    const others=new Set();for(const sid in S.stations){const R=S.stations[sid];if(ndpProt(R)&&(R.pid||'me')!==pid&&ndpfKey(R.pid||'me')===k)others.add(R.pid||'me')}
    for(const q of others)m+=o(q,why)}catch(e){console.error(e)}finally{NDPF_IN=0}return m}}
// a counted hit on a power's ship, in an exchange the pilot started (not firing back), is striking first
{const o=standHit;standHit=function(P,f,dmg,what){try{if(ndpOn()&&!HF_MUTE&&!NET.cl&&P&&FAC_IDS.includes(f)&&dmg>0&&!(P.aggro&&P.aggro[f]>S.T)){const k=pkeyOf(P)||'me',X=S.atkX&&S.atkX[k+'|'+f];
    if(X&&X.first==='you'&&S.T-X.last<=ATK.gap){const F=(S.ndpF||{})[ndpfKey(k)];if(!F||!F.off)ndpEnd(k,`you attacked ${FAC(f).short}'s ships`)}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
TICK_H.on(null,o=>function(){try{ndpfMigrate()}catch(e){console.error(e)}return o.apply(this,arguments)},'1631_ndpfac');
