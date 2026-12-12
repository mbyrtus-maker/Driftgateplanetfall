// ============================================================ Requesting an audience, shown wherever you look (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "I don't see in the allegiance tab where I can request an audience with a power". Audiences exist (265_audience.js), but
// the request button was drawn only in the dock's Allegiance tab while docked at one of that power's own stations, and only for
// the head of a declared faction; anywhere else (a colony, a freeport, your own Station, flight, the Company screen's Allegiance
// tab) nothing said they existed. Now:
//  - the Company screen's Allegiance tab shows an Audience block on each power: its state (requested, flagship on its way, open)
//    and a Request button, enabled only where a request can be made, with the reason when it can't;
//  - the dock's Allegiance tab, docked anywhere that isn't a power's station, shows one line per power saying the same.
// Who may ask (Matt, 12 Dec 2026: "Faction heads and officers can request audience and only once a player faction has been
// declared."): the head of a declared faction, and the Officers and up (1112_comembers.js ranks 3 to 5) of the head's company.
// An officer speaks for the faction: the audience, its agreements and the Influence they cost are the faction's (kept on the
// head's record, so head and officers see and use the same audience), and only where the officer is docked counts. A pilot
// sworn to a power, or a member below Officer, can't ask. Request at one of the power's stations, as before.
// the faction head pilot P speaks for at an audience: itself if it heads a declared faction, else the head of the company it is
// an Officer or up of, if that head has declared; null otherwise
function audHead(P){if(!P||P.sworn)return null;if(P.decl)return P;try{if(typeof CMON!=='function'||!CMON())return null;const pk=pkeyOf(P),own=cmMemberOf(pk);if(!own)return null;
  const F=cmPil(own);return F&&F.decl&&!F.sworn&&cmRankIn(own,pk)>=CMO_RANK?F:null}catch(e){return null}}
// run fn as the head F, standing where the officer P is (sector and dock); the head's own record keeps everything else
function audAsHead(P,F,fn){if(!F||F===P)return fn(P);const s0=F.sector,d0=F.docked;F.sector=P.sector;F.docked=P.docked;try{return fn(F)}finally{F.sector=s0;F.docked=d0}}
// What stops pilot P requesting an audience with power f right now ('' when nothing does); far: also check docking
function audWhy(P,f,far){if(!P||!FAC_IDS.includes(f))return'No audience here.';
  if(S.unb||S.training)return'No audiences in this galaxy.';
  if(P.sworn)return`You fly for ${FAC(P.sworn).name}: audiences are for the head and officers of a declared faction.`;
  const F=audHead(P);if(!F){if(declOK(P))return'Declare your faction first (Declare a faction, above): leaders receive only the head and officers of a declared faction.';
    try{const own=typeof CMON==='function'&&CMON()&&cmMemberOf(pkeyOf(P));if(own){const H=cmPil(own);if(!(H&&H.decl))return`${cmCoName(own)} hasn't declared a faction: leaders receive only the head and officers of a declared faction.`;return`Only Officers and up of ${H.decl.name} can ask for an audience.`}}catch(e){}
    return'Leaders receive only the head and officers of a declared faction: own a Station and declare, or serve as an Officer of a declared faction.'}
  const Q=P;P=F;
  const L=leaderOf(f);if(!L||!L.ship)return'They have no leader right now.';
  if(!L.ship.alive)return`${lName(f)} isn't flying: back in ${fmtT(Math.max(0,L.ship.back-S.T))}.`;
  if(standOf(f,P)<=STAND.hostile)return`${lName(f)} won't receive you: you're Hostile with ${FACTIONS[f].short}.`;
  const A=audOf(P,f);if(A&&A.stage!=='done')return'';
  if(A&&S.T<A.next)return`${lName(f)} will receive you again in ${fmtT(A.next-S.T)}.`;
  if(L.ship.aud&&L.ship.aud.pk!==pkeyOf(P)&&L.ship.aud.until>S.T)return`${lName(f)} is busy with another audience.`;
  if(far){const R=Q.docked==='station'&&S.stations[Q.sector];if(!R||R.owner!==f){const n=audNearest(Q,f);return n?`Dock at one of their stations to ask: nearest is ${n.name}${n.h?` (${n.h} jump${n.h===1?'':'s'})`:''}.`:`${FACTIONS[f].short} holds no station you can dock at.`}}
  return''}
// the nearest station power f owns, by jumps from where P is
function audNearest(P,f){let best=null;for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!==f)continue;const h=HOP[P.sector]&&HOP[P.sector][sid]!=null?HOP[P.sector][sid]:99;if(!best||h<best.h)best={name:R.name,h:h===99?0:h}}return best}
// one line on where an audience stands
function audState(P,f){const A=audOf(audHead(P)||P,f);if(!A||A.stage==='done')return'';const nm=S.stations[A.sid]?S.stations[A.sid].name:'their station';
  if(A.stage==='coming')return`Requested at ${nm}: about ${fmtT(Math.max(0,A.eta-S.T))} until the flagship docks.`;
  return`Open now at ${nm} for ${fmtT(Math.max(0,A.until-S.T))}: dock there and open the dock's Allegiance tab to ask for agreements.`}
// the Company screen's Allegiance tab: an Audience block on each power
{const o=alDetail;alDetail=function(P,f){let h=o.apply(this,arguments);try{if(FAC_IDS.includes(f)&&!S.unb){const st=audState(P,f),why=st?'':audWhy(P,f,true);
    h+=`<div class="lab" style="margin-top:14px">Audience</div>`;
    if(st)h+=`<div class="note" style="margin:2px 0 0;color:#7ad9a7">${esc(st)}</div>`;
    else h+=`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:4px"><button class="btn sm${why?'':' pri'}" type="button" data-co="audreq" data-arg="${f}" ${why?'disabled':''}>Request an audience</button><span class="note" style="margin:0;flex:1;min-width:180px">${why?esc(why):`${esc(lName(f))}'s flagship will come here; then ask for pacts, trade, aid and more, paid in Influence.`}</span></div>`}}catch(e){console.error(e)}return h}}
{const o=coClick;coClick=function(act,arg){if(act==='audreq'){const f=String(arg||''),why=audWhy(S.player,f,true);if(why){coErr=why;renderCompany();return}
    if(NET.cl){netSend({t:'act',act:'audreq',arg:f});coErr='Working…';renderCompany();return}dockAction('audreq',f);coErr=dockErr;renderCompany();return}
  return o.apply(this,arguments)}}
// the dock's Allegiance tab, docked anywhere but a power's station: where audiences stand with each power
{const o=audHtml;audHtml=function(c,P){const h=o.apply(this,arguments);if(h)return h;try{if(S.unb||S.training||P.sworn)return h;
    const rows=FAC_IDS.map(f=>{const st=audState(P,f),why=st||audWhy(P,f,true);return`<div class="coln"><b style="color:${FACTIONS[f].col};width:110px;flex:none">${esc(FACTIONS[f].short)}</b><span style="flex:1">${esc(why||'')}</span></div>`}).join('');
    return`<div class="ldbox" style="margin:0 0 18px"><div class="lab">Audiences with the powers</div><div class="note" style="margin:2px 0 6px">Request one at a power's own station, as the head of a declared faction (also on the Company screen's Allegiance tab).</div>${rows}</div>`}catch(e){console.error(e)}return h}}
// an officer's request and asks run as the head, from where the officer is docked; the officer hears the flagship's news too
{DOCK_ACT.on(['audreq','audask'],o=>function(act,arg){const P=S.player,F=audHead(P);if(!F||F===P)return o.apply(this,arguments);
  const a=arguments,p0=S.player;let r;try{audAsHead(P,F,()=>{S.player=F;r=o.apply(this,a)})}finally{S.player=p0}
  if(act==='audreq'&&/^✓/.test(dockErr||'')){F.audBy=pkeyOf(P);try{chron(`${P.name||'An officer'} asks for an audience on behalf of ${F.decl.name}.`,'info',[String(arg)])}catch(e){}}return r},'1178_audcard');}
{const o=audTell;audTell=function(P,m,k){o.apply(this,arguments);try{const b=P&&P.decl&&P.audBy;if(b&&b!==pkeyOf(P)){const Q=cmPil(b);if(Q&&audHead(Q)===P)o(Q,m,k)}}catch(e){}}}
// the dock tab at a power's station: an officer sees the faction's audience panel, as the head would
{const o=audHtml;audHtml=function(c,P){P=P||S.player;const F=audHead(P);if(F&&F!==P)return audAsHead(P,F,H=>o.call(this,c,H));return o.apply(this,arguments)}}
