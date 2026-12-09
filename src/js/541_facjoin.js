//@src 541_facjoin.js
// ============================================================ joining a player's declared faction (28 Nov 2026)
// The user: "make sure players can join a declared faction". The design (PLANETFALL_DESIGN, allegiance): any pilot may apply to
// swear to another player's declared faction at any time, no standing needed; its founder accepts or denies. A pilot can
// leave, and apply again, to the same faction or another, whenever they like; the founder's approval is the only gate.
//  - Who can apply: a pilot who isn't sworn to a power or the Unbound, doesn't lead a faction, isn't already a member, and isn't
//    banned by that founder. The application waits on the founder's Allegiance tab (FJ.appLife), and the founder is told.
//  - A member (P.fmem = the founder's key): stays an independent contractor in every other way, its actions move the
//    faction's standing at FST.memK (538_facstand.js), the powers hostile to the faction are hostile to it, and it
//    can't take a privateer's flag, declare for the Unbound or declare its own faction while it is one.
//  - The founder can remove a member, or remove and ban (no more applications from that pilot); a member can leave.
//  - The faction falling (its last Station lost) or being dissolved frees every member.
//  - Members carry a rank (FJ.ranks, 1 = Recruit on joining); what each rank may do is the next build (roster and war room).
// Guests' clicks go to the host like every company action (CO_REMOTE), and each pilot is told through its own feed.
const FJ={appLife:1800,ranks:['','Recruit','Pilot','Officer','Commander','Founder']};
function fjPilot(k){return k?allPilots().find(Q=>Q&&pkeyOf(Q)===k)||null:null}
function fjFounders(){return allPilots().filter(Q=>Q&&Q.decl)}
function fjMem(F){const d=F&&F.decl;if(!d)return{};d.mem=d.mem||{};d.apps=d.apps||[];d.ban=d.ban||{};return d.mem}
function fjCanJoin(P,F){if(!P||!F||!F.decl)return'That faction is gone.';if(P===F)return'You lead it.';if(P.sworn)return P.sworn==='pirate'?'You fly with the Unbound: leave them first.':'You fly for a power: leave it first.';
  if(P.decl)return'You lead a faction of your own.';if(P.fmem)return'You already fly for a faction: leave it first.';if(S.unb)return'Not in an Unbound galaxy.';fjMem(F);const k=pkeyOf(P);
  if(F.decl.ban[k])return`${F.decl.name} has barred you.`;if(F.decl.apps.some(a=>a.k===k&&S.T<a.until))return'Your application is waiting on its founder.';return''}
function fjApply(P,fk){const F=fjPilot(fk),why=fjCanJoin(P,F);if(why)return why;const k=pkeyOf(P);F.decl.apps=F.decl.apps.filter(a=>a.k!==k&&S.T<a.until);
  F.decl.apps.push({k,name:P.name||'A pilot',T:S.T,until:S.T+FJ.appLife});keyFeed(pkeyOf(F),`✉ ${P.name||'A pilot'} applies to join ${F.decl.name}. Answer on the Allegiance tab.`,'info');
  return`✓ Your application to ${F.decl.name} is with its founder.`}
function fjAnswer(F,k,yes){if(!F||!F.decl)return'You lead no faction.';fjMem(F);const a=F.decl.apps.find(x=>x.k===k);if(!a)return'That application has lapsed.';F.decl.apps=F.decl.apps.filter(x=>x!==a);
  const Q=fjPilot(k);if(!yes){if(Q)keyFeed(k,`${F.decl.name} has turned down your application.`,'warn');return`You turn down ${a.name}.`}
  const why=Q?fjCanJoin(Q,F):'That pilot is gone.';if(why&&!/waiting/.test(why))return`${a.name} can't join now: ${why}`;
  Q.fmem=pkeyOf(F);F.decl.mem[k]={name:Q.name||a.name,rank:1,T:S.T};keyFeed(k,`✓ You fly for ${F.decl.name} now, as a ${FJ.ranks[1]}. Your actions count toward its standing with the powers.`,'good');
  try{allFeed(`⚑ ${Q.name||'A pilot'} joins ${F.decl.name}.`,'news')}catch(e){}return`✓ ${Q.name||a.name} joins ${F.decl.name}.`}
function fjLeave(P){const F=facFounder(P);if(!P||!P.fmem)return'You fly for no player faction.';const k=pkeyOf(P);P.fmem=null;if(F){delete fjMem(F)[k];keyFeed(pkeyOf(F),`${P.name||'A member'} has left ${F.decl.name}.`,'warn')}
  return`✓ You have left ${F?F.decl.name:'the faction'}. You fly as an independent contractor; your standings stay as they are.`}
function fjRemove(F,k,ban){if(!F||!F.decl)return'You lead no faction.';const M=fjMem(F),Q=fjPilot(k),nm=(M[k]&&M[k].name)||(Q&&Q.name)||'That pilot';
  if(!M[k]&&!ban)return`${nm} isn't a member.`;delete M[k];if(Q&&Q.fmem===pkeyOf(F))Q.fmem=null;if(ban){F.decl.ban[k]=1;F.decl.apps=F.decl.apps.filter(a=>a.k!==k)}
  keyFeed(k,ban?`✕ ${F.decl.name} has removed and barred you.`:`✕ ${F.decl.name} has removed you from its roster.`,'bad');return`✓ ${nm} is ${ban?'removed and barred':'removed'}.`}
function fjFree(F,why){const M=fjMem(F);for(const k in M){const Q=fjPilot(k);if(Q&&Q.fmem===pkeyOf(F)){Q.fmem=null;keyFeed(k,`${F.decl?F.decl.name:'Your faction'} ${why}: you fly as an independent contractor again.`,'warn')}}}
// a faction that falls or is dissolved frees its members first
{const o=declTick;declTick=function(){const P=S.player;if(P&&P.decl&&!myStations(P).length)fjFree(P,'has lost its last Station');return o.apply(this,arguments)}}
{const o=dissolveDecl;dissolveDecl=function(P){P=P||S.player;if(P&&P.decl)fjFree(P,'is dissolved');return o.apply(this,arguments)}}
// a member's hostility follows its faction's: whoever is hostile to the faction (its standing, the coalition, a refused tribute) is hostile to it
{const o=pilotHostile;pilotHostile=function(P,x){if(o.apply(this,arguments))return true;P=P||S.player;if(!P||!P.fmem||P.decl)return false;const F=facFounder(P);return!!(F&&F!==P&&o.call(this,F,x))}}
// a member can't declare its own faction, take a power's flag or declare for the Unbound while it flies for a player faction
{const o=declOK;declOK=function(P){return!(P&&P.fmem)&&o.apply(this,arguments)}}
{DOCK_ACT.on(["declare","fapp","fban","fjoin","fkick","fleave","marque","ujdecl"],o=>function(act,arg){const P=S.player;
  if((act==='declare'||act==='marque'||act==='ujdecl')&&P&&P.fmem){const F=facFounder(P);dockErr=`You fly for ${F?F.decl.name:'a player faction'}: leave it first.`;return}
  if(act==='fjoin'){dockErr=fjApply(P,String(arg));return}
  if(act==='fapp'){const s=String(arg),i=s.lastIndexOf(':');dockErr=fjAnswer(P,s.slice(0,i),s.slice(i+1)==='y');return}
  if(act==='fleave'){dockErr=fjLeave(P);return}
  if(act==='fkick'||act==='fban'){dockErr=fjRemove(P,String(arg),act==='fban');return}
  return o.apply(this,arguments)},'541_facjoin');}
for(const a of['fjoin','fapp','fleave','fkick','fban'])CO_REMOTE.add(a);
{const o=coClick;coClick=function(act,arg){if(['fjoin','fapp','fleave','fkick','fban'].includes(act)){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// the Allegiance tab: declared factions to apply to; a member's own faction and Leave; a founder's applications and roster
{const o=allegianceHtml;allegianceHtml=function(P){P=P||S.player;let h=o.apply(this,arguments);if(!P||S.unb||S.training)return h;
  const btn=(act,arg,lbl,pri)=>`<button class="btn sm${pri?' pri':''}" type="button" data-co="${act}" data-arg="${esc(String(arg))}">${lbl}</button>`,row=(a,b)=>`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0"><span style="flex:1;min-width:200px">${a}</span>${b}</div>`;
  let d='';
  if(P.decl){const M=fjMem(P),apps=P.decl.apps.filter(a=>S.T<a.until);P.decl.apps=apps;
    d+=`<div class="h3" style="margin-top:14px">${esc(P.decl.name)}: roster</div>`;
    if(apps.length)for(const a of apps)d+=row(`✉ ${esc(a.name)} applies to join · ${fmtT(a.until-S.T)}`,btn('fapp',a.k+':y','Accept',true)+btn('fapp',a.k+':n','Turn down'));
    const ks=Object.keys(M);if(!ks.length&&!apps.length)d+=`<p class="note" style="margin:0 0 6px">No members yet. Other pilots in this galaxy can apply from their Allegiance tab; you accept or turn them down here.</p>`;
    for(const k of ks){const m=M[k],on=!!fjPilot(k);d+=row(`${esc(m.name)} · ${FJ.ranks[m.rank]||'Recruit'}${on?'':' · away'}`,((m.rank||1)<4?btn('fjrank',k+':'+((m.rank||1)+1),'Promote to '+FJ.ranks[(m.rank||1)+1]):'')+((m.rank||1)>1?btn('fjrank',k+':'+((m.rank||1)-1),'Demote'):'')+btn('fkick',k,'Remove')+btn('fban',k,'Remove and bar'))}}
  else if(P.fmem){const F=facFounder(P);d+=`<div class="h3" style="margin-top:14px">Your faction</div>`+row(F?`You fly for ${esc(F.decl.name)} (founded by ${esc(F.name||'its founder')}) as a ${FJ.ranks[(fjMem(F)[pkeyOf(P)]||{}).rank||1]}. What you do counts toward its standing with the powers, and its enemies are yours.`:'Your faction is gone.',btn('fleave','','Leave'))}
  else if(!P.sworn){const L=fjFounders().filter(F=>F!==P);if(L.length){d+=`<div class="h3" style="margin-top:14px">Player factions</div><p class="note" style="margin:0 0 6px">Apply to fly for another pilot's declared faction; its founder accepts or turns you down. You can leave whenever you like.</p>`;
    for(const F of L){const why=fjCanJoin(P,F),n=Object.keys(fjMem(F)).length;d+=row(`${esc(F.decl.name)} · founded by ${esc(F.name||'a pilot')} · ${n} member${n===1?'':'s'} · ${controlCounts().player||0} systems`,why?`<span class="note" style="margin:0">${esc(why)}</span>`:btn('fjoin',pkeyOf(F),'Apply to join',true))}}}
  return h+d}}
