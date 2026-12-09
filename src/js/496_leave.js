// ============================================================ leaving a declaration (user, 26 Nov 2026)
// "You should be able to leave any declaration btw your standings hold." "Where you go is an independent contractor at the
// nearest freeport. Agreed with own faction ships and holdings. Cooldown, zero. This is mostly for being able to undeclare
// from a faction power if for example you want to leave Halcyon after declaring for them as a pilot."
//  - A pilot sworn to a power can leave it from the Allegiance tab: they become an independent contractor whose home (start
//    and respawn) is the nearest freeport. Every standing stays where it is; nothing is refunded or charged.
//  - A declared player faction can be dissolved the same way: it falls back into a company and keeps its ships and holdings,
//    exactly as when it loses its last Station.
//  - No cooldown: a contractor can declare again at once (their own faction, where they own a Station).
//  - Both ask once for confirmation. Guests' clicks go to the host like every dock action.
let lvAsk=null;
function leaveSworn(P){P=P||S.player;const f=P&&P.sworn;if(!f)return'You fly for no power.';
  const fp=fpNear(P.sector)||fpNear(P.sector,null);P.sworn=null;P.home=fp?fp.sid:(FREEPORTS[0]&&FREEPORTS[0].sid)||null;
  if(P.job&&P.job.by===f)P.job=null;
  const who=P.name||'A pilot';try{allFeed(`⚑ ${who} leaves ${FAC(f).name} and flies as an independent contractor.`,'news')}catch(e){}
  try{chron(`${who} left ${FAC(f).name}.`)}catch(e){}
  const at=P.home&&DEF[P.home]?DEF[P.home].name:'a freeport';
  return`✓ You have left ${FAC(f).name}. You are an independent contractor based at ${at}; your standings stay as they are.`}
function dissolveDecl(P){P=P||S.player;if(!P||!P.decl)return'You have no faction to dissolve.';const n=P.decl.name;P.decl=null;P.props=[];
  try{allFeed(`⚑ ${n} is dissolved: ${P.name||'its founder'} runs it as a company again.`,'news')}catch(e){}
  return`✓ ${n} is dissolved. Your company keeps its ships and holdings, and your standings stay as they are. You can declare again whenever you hold a Station.`}
function leaveHtml(P){P=P||S.player;if(!P||S.training)return'';
  const row=(txt,act,lbl,warn)=>lvAsk===act
    ?`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px"><span class="note" style="margin:0;flex:1;min-width:240px;color:var(--amber)">${warn}</span><button class="btn sm pri" type="button" data-act="${act}" data-arg="yes">Confirm</button><button class="btn sm" type="button" data-act="${act}" data-arg="no">Cancel</button></div>`
    :`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px"><span class="note" style="margin:0;flex:1;min-width:240px">${txt}</span><button class="btn sm" type="button" data-act="${act}" data-arg="ask">${lbl}</button></div>`;
  if(P.sworn&&FACTIONS[P.sworn]){const N=FAC(P.sworn);return row(`You fly for ${esc(N.name)}.`,'leavefac',`Leave ${esc(N.short)}`,
    `Leave ${esc(N.name)}? You become an independent contractor based at the nearest freeport. Your standings stay where they are.`)}
  if(P.decl&&!S.unb)return row(`You lead ${esc(P.decl.name)}.`,'dissolve','Dissolve faction',
    `Dissolve ${esc(P.decl.name)}? It falls back into a company and keeps its ships and holdings. Your standings stay where they are.`);
  return''}
{const o=allegianceHtml;allegianceHtml=function(P){const h=o.apply(this,arguments);try{return leaveHtml(P)+h}catch(e){console.error(e);return h}}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if((act==='leavefac'||act==='dissolve')&&(arg==='ask'||arg==='no')){dockErr='';lvAsk=arg==='ask'?act:null;renderDock();return}
  if(act==='leavefac'||act==='dissolve')lvAsk=null;return o.apply(this,arguments)},'493_handover');}
{DOCK_ACT.on(["dissolve","leavefac"],o=>function(act,arg){const P=S.player;
  if(act==='leavefac'&&arg==='yes'){dockErr=leaveSworn(P);return}
  if(act==='dissolve'&&arg==='yes'){dockErr=dissolveDecl(P);return}
  return o.apply(this,arguments)},'493_handover');}
