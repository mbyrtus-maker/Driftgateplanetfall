// ============================================================ renaming your company or your faction (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "And players should be able to rename their factions and companies." Before this a company's name could be changed only
// through the whole Profile save, with no check against other names, and a declared faction kept the name it was declared with
// ("<pilot> Free Company") for good: the Profile's name box was locked once you declared.
//  - Company → Identity → Profile: the Name row gets a Rename button of its own. Before you declare it renames your company (the
//    brand record in S.brands, which coName and every screen read); once you have declared, it renames your faction (P.decl.name,
//    what the war, relations, deeds and the overview show), and the row says so.
//  - Only the company's owner (the pilot who set it up) or the faction's leader (its founder) can rename it: members running the
//    company never see Identity (1115_coofficers.js), and the action runs as the pilot who sent it, on the host.
//  - Names: 2 to 32 characters, letters, digits, spaces and . , ' & - ! ?; spaces are squeezed. A name must be unique in the
//    galaxy, whatever the case: not another pilot's company or faction, a power (full or short name), the Brood, the Unbound, the
//    Compact, or a maker corporation. The Profile's Save checks the same.
//  - The galaxy server runs it, so the new name is in S (S.brands, the pilot's decl) and reaches every guest with the galaxy sync,
//    and is in the server's save. Everyone online sees one line in the feed. A rename can be done once every RN.gap game seconds.
const RN={min:2,max:32,gap:60};
function rnClean(s){return String(s==null?'':s).replace(/[^\p{L}\p{N} .,'&\-!?]/gu,'').replace(/\s+/g,' ').trim()}
function rnKey(s){return rnClean(s).toLowerCase()}
// every name in the galaxy that a player's company or faction may not take, except the pilot's own
function rnTaken(P){const L=[],me=P?pkeyOf(P):null;const add=(n,w)=>{if(n)L.push([rnKey(n),w])};
  try{for(const f of Object.keys(FACTIONS)){add(FACTIONS[f].name,FACTIONS[f].name);add(FACTIONS[f].short,FACTIONS[f].name)}}catch(e){}
  for(const n of['Brood','The Brood','Unbound','The Unbound','Compact','The Compact'])add(n,n);
  try{for(const k in MAKERS){add(MAKERS[k].name,MAKERS[k].name);add(MAKERS[k].short,MAKERS[k].name)}}catch(e){}
  const mine=me!=null&&S.brandOf?S.brandOf[me]:null;
  for(const N in S.brands||{}){if(mine!=null&&String(N)===String(mine))continue;const B=S.brands[N];if(B&&B.name)add(B.name,'another company')}
  try{for(const Q of allPilots()){if(!Q||Q===P||(me!=null&&pkeyOf(Q)===me))continue;if(Q.decl&&Q.decl.name)add(Q.decl.name,'another faction')}}catch(e){}
  return L}
// '' if the name is fine, else why not
function rnCheck(P,name){const n=rnClean(name);if(n.length<RN.min)return`A name needs at least ${RN.min} letters.`;if(n.length>RN.max)return`A name can be at most ${RN.max} characters.`;
  if(!/[\p{L}\p{N}]/u.test(n))return'A name needs a letter or a digit.';const k=n.toLowerCase();for(const[t,w]of rnTaken(P))if(t===k)return`“${n}” is taken by ${w}. Pick another name.`;return''}
function rnCur(P){return P.decl?P.decl.name:(()=>{try{const N=brSlot(P);return N!=null&&S.brands&&S.brands[N]?S.brands[N].name:''}catch(e){return''}})()}
// rename the pilot's faction (if declared) or company; runs on the host as P
function rnDo(P,arg){if(!P)return'No pilot.';const fac=!!P.decl;
  if(!fac&&!coFunded(P))return'Set up your company first (Save on this tab), then you can rename it.';
  if(fac&&facFounder(P)!==P)return'Only your faction\'s leader can rename it.';
  let name=arg;try{name=decodeURIComponent(arg)}catch(e){}name=rnClean(name);const old=rnCur(P);
  if(old&&name===old)return`Your ${fac?'faction':'company'} is already called ${name}.`;
  const bad=rnCheck(P,name);if(bad)return bad;
  if(P.rnT!=null&&S.T-P.rnT<RN.gap)return`You renamed it only just now: wait ${Math.ceil(RN.gap-(S.T-P.rnT))} s.`;
  if(fac)P.decl.name=name;else{const N=brSlot(P,true);if(N==null)return'No company slot free in this galaxy.';S.brands[N].name=name}
  P.rnT=S.T;try{allFeed(`⚑ ${old||(P.name||'A pilot')+'\'s company'} is now ${fac?'the faction':'the company'} ${name}.`,'news')}catch(e){}
  return`✓ Your ${fac?'faction':'company'} is now called ${name}.`}
// the Profile's Save: same name rules; a declared pilot's name box renames the faction
{const o=coSave;coSave=function(P,arg){if(!P)return o.apply(this,arguments);let name='';for(const kv of String(arg||'').split(';')){const i=kv.indexOf('=');if(i>0&&kv.slice(0,i)==='name'){try{name=decodeURIComponent(kv.slice(i+1))}catch(e){name=kv.slice(i+1)}}}
  name=rnClean(name);const cur=rnCur(P),changed=rnKey(name)!==rnKey(cur||'');
  if(changed&&(!P.decl||facFounder(P)===P)){const bad=rnCheck(P,name);if(bad)return bad}
  const a=String(arg||'').split(';').map(kv=>kv.startsWith('name=')?'name='+encodeURIComponent(P.decl?(cur||name):name):kv).join(';');
  const r=o.call(this,P,a);if(typeof r==='string'&&r.startsWith('✓')&&P.decl&&changed&&facFounder(P)===P){const m=rnDo(P,encodeURIComponent(name));if(!m.startsWith('✓'))return m}
  return r}}
{DOCK_ACT.on(['corename'],o=>function(act,arg){if(act==='corename'){dockErr=rnDo(S.player,arg);return}return o.apply(this,arguments)},'1190_rename');}
CO_REMOTE.add('corename');
// ---- the Profile tab: the name row gets its own Rename button and is never locked
{const o=coFormOf;coFormOf=function(P){const had=!!coForm;const F=o.apply(this,arguments);if(!had&&P&&P.decl&&F)F.name=P.decl.name;return F}}
{const o=coProfHtml;coProfHtml=function(P){let h=o.apply(this,arguments);try{if(!P||!coFunded(P))return h;const F=coFormOf(P),fac=!!P.decl,lead=!fac||facFounder(P)===P;
  const row=`<div class="lab">${fac?'Faction name':'Name'}</div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 4px"><input id="coNm" type="text" maxlength="${RN.max}" value="${esc(F.name)}" ${lead?'':'disabled'} style="width:min(360px,100%)" aria-label="${fac?'Faction':'Company'} name"><button class="btn sm" type="button" data-co="corename" ${lead?'':'disabled'}>Rename</button></div>`
    +`<div class="note" style="margin:0 0 12px">${fac?(lead?'Renames your declared faction: every pilot in the galaxy sees the new name.':'Only your faction\'s leader can rename it.'):'Renames your company: every pilot in the galaxy sees the new name.'} ${RN.min} to ${RN.max} characters; it must not match another company, faction, power or maker.</div>`;
  h=h.replace(/<div class="lab">Name<\/div><input id="coNm"[^>]*>/,row)}catch(e){console.error(e)}return h}}
{const o=coClick;coClick=function(act,arg){if(act==='corename'){const P=S.player,F=coFormOf(P),el=$('coNm');if(el)F.name=el.value;const g=encodeURIComponent(rnClean(F.name));
    const bad=rnCheck(P,F.name);if(bad&&rnClean(F.name)!==rnCur(P)){coErr=bad;renderCompany();return}
    if(NET.cl){netSend({t:'act',act:'corename',arg:g});coErr='Working…';renderCompany();return}
    dockAction('corename',g);coErr=dockErr;if(dockErr.startsWith('✓'))coForm=null;renderCompany();return}
  return o.apply(this,arguments)}}
// a guest's form shows the new name once the server has renamed it (the reply carries it; the sync follows)
{const o=renderCompany;renderCompany=function(){try{const m=/^✓ Your (?:company|faction) is now called (.+)\.$/.exec(coErr||'');if(coForm&&m)coForm.name=m[1]}catch(e){}return o.apply(this,arguments)}}
