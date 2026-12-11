//@src 385_allegiance.js
// ============================================================ the dock's Allegiance tab, reorganised (user, 9 Nov 2026)
// "Move all of the 'you' items to the top, reorganise the Powers, Leaders and Standing to be side by side in two columns,
// rework the bonuses to be more concise."
//   You (top): an audience or letters of marque where this dock offers them, your Contractor Rating, your standing with
//   each power and the freeports with each power's heat beside it, the Dread Pirate's bounty on you, your faction, your regent.
//   Then two columns: left, the powers (each with its leader and its bonuses in three short lines) and the Unbound;
//   right, the standing between the powers and the chronicle.
// This replaces the whole allegianceHtml chain (rating, heat, declare, the Unbound, audience, marque and regent wrappers);
// each piece is drawn here instead.
const AL_PERK={halcyon:[['Ships','Shields +12% · Hull −12%'],['Perk','Trade Charter: buys freeport ore when short'],['Career','Hauling +20% (Freeport jobs) · Gannet'],['Dividend','+5% on all credits you earn']],
  varkesh:[['Ships','Hull +12% · Reactor −12%'],['Perk','Dominion hulls: self-repairing armour'],['Career','Mining +20% (Aurorite jobs) · Bombard']],
  ostrova:[['Ships','Weapons +12% · Shields −12%'],['Perk','Archive fleet: third escort, cheaper carriers'],['Career','Scout pay +40% · drive peek · Vesper']]};
function alPerkHtml(f){const L=AL_PERK[f];if(!L)return`<div class="note" style="margin:4px 0 0">${String(FAC(f).traitText||'').split('<br>').map(esc).join('<br>')}</div>`;
  return`<div style="display:grid;grid-template-columns:58px 1fr;gap:2px 10px;margin-top:6px;font-size:13px">${L.map(([k,v])=>`<span class="lab" style="margin:0;line-height:1.7">${k}</span><span style="color:var(--ivory,#ece4cf)">${esc(v)}</span>`).join('')}</div>`}
function alH3(t,top){return`<div class="h3" style="margin-top:${top==null?18:top}px">${t}</div>`}
allegianceHtml=function(P){P=P||S.player;relInit();let h='';
  // ---- you
  try{const c=P.docked?dockCtx():null;if(c){h+=audHtml(c,P);if(c.rum)h+=marqHtml(P)}}catch(e){console.error(e)}
  if(!P.sworn&&!S.unb)h+=ratingHtml(P);
  const heat=!P.sworn;
  h+=alH3('Your standing',4)+`<div class="tblw"><table class="t"><tbody>${STAND_POW.map(f=>{const v=standOf(f,P),pct=Math.round((v+100)/2),hw=heat&&FAC_IDS.includes(f)?heatWord(heatOf(f,P)):null;
    return`<tr><td style="width:110px"><b style="color:${sideCol(f)}">${esc(sideName(f))}</b></td><td><div style="height:6px;background:rgba(255,255,255,.08);position:relative;max-width:300px"><i style="position:absolute;left:0;top:0;bottom:0;width:${pct}%;background:${standCol(v)}"></i><i style="position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:rgba(236,228,207,.4)"></i></div></td><td style="width:100px;color:${standCol(v)}">${standName(v)}</td><td style="width:110px" class="r">${hw?`<span class="note" style="margin:0">heat</span> <b style="color:${hw[1]}">${hw[0]}</b>`:''}</td></tr>`}).join('')}</tbody></table></div>`;
  h+=`<p class="note" style="margin:6px 0 0">${P.sworn?`You fly for ${esc(FAC(P.sworn).name)}. `:''}Heat is how hard a power's patrols are looking for you; it cools on its own. The Brood and the Unbound are always hostile.</p>`;
  try{const D=dpOf(),b=D&&D.bounty&&D.bounty[pkeyOf(P)];if(b)h+=`<p class="note" style="color:var(--danger);margin:6px 0 0">☠ ${esc(dpName(D))} has a ${fmt(b)} cr bounty on you: Unbound ships go for you first.</p>`}catch(e){}
  // (user, 9 Nov 2026: "need a set up my company screen in the Allegiance menu") your company profile, and the way to it
  // (user, 25 Nov 2026: "Remove the setup your company from the allegiance tab") it lives on the station's Company tab now
  if(false){const ok=typeof coReady==='function'&&coReady(P),C=P.co||{};h+=alH3('Your company');
    // (user, 9 Nov 2026: "the logo shows but it's not in the hue that was selected") the name and colour live on the brand record
    const col=coCol(pkeyOf(P)),nm=(()=>{try{const N=brSlot(P);return N!=null?brName(N):null}catch(e){return null}})()||C.name||'Your company';
    h+=ok?`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${coLogoHtml(C.logo||0,34,col)}<b style="color:${col};font-size:15px">${esc(nm)}</b><span class="note" style="margin:0;flex:1;min-width:200px">Your profile is set: you can build Depots and Stations.</span><button class="btn" type="button" data-act="coprof">Company profile</button></div>`
      :`<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="note" style="margin:0;flex:1;min-width:240px">Set up your company to build Depots and Stations: its name, logo, base design, colour, fees and a 100,000 cr treasury. (The Company screen is also on ${kb('company')}.)</span><button class="btn pri" type="button" data-act="coprof">Set up my company</button></div>`}
  if(!P.sworn&&!S.unb){const n=controlCounts().player||0;h+=alH3('Your faction');
    if(P.decl){h+=`<div class="kv"><span>${esc(P.decl.name)}</span><b class="amber">${n} of ${VIC_NEED} systems</b></div><p class="note" style="margin:2px 0 8px">Hold ${VIC_NEED} systems for ${Math.round(WIN_TIME/60)} minutes to win the galaxy. Lose your last Station and the faction falls back into a company.${P.allied&&Object.keys(P.allied).length?` Allied with ${Object.keys(P.allied).map(f=>esc(FACTIONS[f].short)).join(', ')}.`:''}</p>`;
      for(const x of P.props||[])h+=`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0"><span>${x.k==='ally'?`✉ ${esc(lName(x.f))} proposes an alliance`:`✉ ${esc(lName(x.f))} demands ${fmt(x.amt)} cr tribute`} · ${fmtT(Math.max(0,x.until-S.T))}</span><button class="btn sm" type="button" data-co="prop" data-arg="${x.id}:y">${x.k==='ally'?'Accept':'Pay'}</button><button class="btn sm" type="button" data-co="prop" data-arg="${x.id}:n">${x.k==='ally'?'Decline':'Refuse'}</button></div>`}
    else h+=`<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="note" style="margin:0;flex:1;min-width:240px">Own a Station to declare your own faction: ${VIC_NEED} systems held for ${Math.round(WIN_TIME/60)} minutes wins the galaxy.</span><button class="btn${declOK(P)?' pri':''}" type="button" data-co="declare" ${declOK(P)?'':'disabled'}>Declare your faction</button></div>`}
  try{if(rgOn(P))h+=rgHtml(P)}catch(e){console.error(e)}
  // ---- the powers and their leaders | the standing between them and the chronicle
  let L=alH3('The powers and their leaders',0);
  for(const f of FAC_IDS){const ld=leaderOf(f);
    L+=`<div style="padding:10px 0;border-top:1px solid var(--line,#1d2740)"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><b style="color:${sideCol(f)};font-size:15px">${esc(FAC(f).name)}</b><span style="flex:1"></span><span class="note" style="margin:0">${ld.ship&&!ld.ship.alive?'not flying':ld.ship?`in ${esc(DEF[ld.ship.sid].name)}`:''}</span></div>
      <div style="margin-top:2px">${esc(ld.title)} ${esc(ld.name)}${ld.n>1?` <span class="mass">${ordinal(ld.n)} of the line</span>`:''} <span class="note" style="margin:0">· ${ld.traits.map(esc).join(' · ')}</span></div>${alPerkHtml(f)}</div>`}
  try{const D=dpOf();if(D)L+=`<div style="padding:10px 0;border-top:1px solid var(--line,#1d2740)"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><b style="color:${sideCol('pirate')};font-size:15px">The Unbound</b><span style="flex:1"></span><span class="note" style="margin:0">${D.ship.alive?(D.ship.rav?'aboard the Ravager':'flying'):'not flying'}</span></div><div style="margin-top:2px">${esc(dpName(D))}${D.n>1?` <span class="mass">${ordinal(D.n)} to wear the hat</span>`:''} <span class="note" style="margin:0">· ${D.traits.map(esc).join(' · ')}</span></div></div>`}catch(e){}
  let R=alH3('Between the powers',0)+`<div class="tblw"><table class="t"><thead><tr><th></th>${relSides().map(f=>`<th style="color:${relCol(f)}">${esc(relShort(f))}</th>`).join('')}</tr></thead><tbody>${relSides().map(a=>`<tr><td style="color:${relCol(a)}"><b>${esc(relShort(a))}</b></td>${relSides().map(b=>{if(a===b)return'<td style="color:var(--faint)">·</td>';const bd=relBandX(a,b),P2=relPair(a,b),tags=[P2.pact?'pact':'',P2.emb?'embargo':''].filter(Boolean).join(', ');return`<td><b style="color:${REL_BANDS[bd][1]}">${REL_BANDS[bd][0]}</b>${tags?`<span class="mass"> ${tags}</span>`:''}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`;
  const C=(S.chron||[]).slice(-14).reverse();R+=alH3('Chronicle')+(C.length?`<div class="log">${C.map(x=>`<div><b>${fmtT(x.T)}</b>${esc(x.msg)}</div>`).join('')}</div>`:'<div class="empty">Nothing yet: the powers are watching each other.</div>');
  h+=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px 32px;margin-top:24px;align-items:start"><div style="min-width:0">${L}</div><div style="min-width:0">${R}</div></div>`;
  return h};
// the button opens the Company screen on its Profile tab (on this screen only: nothing goes to the host)
function coOpenProfile(){const el=$('company');if(!el||!S)return;coTab='profile';el.hidden=false;$('map').hidden=true;$('help').hidden=true;coErr='';renderCompany()}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='coprof'){coOpenProfile();return}return o.apply(this,arguments)},'385_allegiance');}
// ---- the Charter dividend (user, 30 Nov 2026: "give Halcyon aligned players a credit bonus"): a pilot sworn to Halcyon is paid
// 5% more on every credit it earns from a power, the Compact, the pirates or a maker (jobs, bounties, contracts, sales). Halcyon's
// treasury pays the 5%, so the galaxy's credits stay conserved; nothing is paid when the treasury is empty. Payments from the
// pilot's own company aren't earnings and don't count.
const HAL_DIV=.05;let _halDiv=0;
function halDivOk(from){return from&&from!=='player'&&!String(from).startsWith('co_')&&!String(from).startsWith('pil_')}
{const o=transfer;transfer=function(from,to,n){const got=o.apply(this,arguments);try{if(!_halDiv&&to==='player'&&got>0&&halDivOk(from)&&swornOf(S.player)==='halcyon'){const b=Math.floor(got*HAL_DIV);if(b>0){_halDiv=1;try{o('halcyon','player',b)}finally{_halDiv=0}}}}catch(e){}return got}}
{const o=payKey;payKey=function(k,f,n){let got;_halDiv++;try{got=o.apply(this,arguments)}finally{_halDiv--}try{if(!_halDiv&&got>0&&halDivOk(f)){const P=isMe(k)?S.player:(S.pilots&&S.pilots[k]);if(P&&P.sworn==='halcyon'){const b=Math.floor(got*HAL_DIV);if(b>0){_halDiv=1;try{o(k,'halcyon',b)}finally{_halDiv=0}}}}}catch(e){}return got}}
