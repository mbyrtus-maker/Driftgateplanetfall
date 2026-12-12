//@src persist/1112_comembers.js
// ============================================================ company members and ranks (Matt, 12 Dec 2026)
// "Add company Members as a tab in the company screen. And I need to be able to invite other pilots and promote / demote them
// through 5 ranks." Persistent galaxy copy only. The Company screen gets a sixth section, Members (before Identity):
//  - the company's roster: the owner (the pilot who set the company up) and its members, each with a rank and when they joined
//  - invites: the owner (and officers and up) invite other pilots of the galaxy; the pilot sees the invite in their own Members
//    section (and in the feed if online) and accepts or declines; an invite stands until answered or withdrawn
//  - five ranks, which the owner (and directors and up, below their own rank) promote and demote:
//      1 Recruit    on the roster; can pay into the company treasury
//      2 Associate  and draw up to 10,000 cr a day from the treasury
//      3 Officer    and draw up to 50,000 cr a day; invites pilots and withdraws invites
//      4 Director   and draw up to 250,000 cr a day; promotes, demotes and removes members up to Officer
//      5 Executive  no daily limit; promotes, demotes and removes members up to Director
//    The owner stands above the five, can do all of it, and can't be removed. A pilot belongs to at most one company as a
//    member (owning your own as well is fine); a member can leave at any time. Up to 24 members.
// Everything lives in S.cmem (keyed by the owner's pilot id), so it is in the server save and reaches every guest with the
// galaxy sync; the host (the galaxy server) runs every change, a guest sends {t:'cmem'}. Treasury moves are transfers between
// the member's credits and the owner's treasury: the ledger is untouched (no goods move).
const CMON=()=>!!(S&&S.glen==='persist'&&!S.unb&&!S.training);
const CM_RANK=[null,{n:'Recruit',wd:0,can:'Pays into the treasury'},{n:'Associate',wd:10000,can:'Draws up to 10,000 cr a day'},{n:'Officer',wd:50000,inv:1,can:'Draws up to 50,000 cr a day · invites pilots · runs the bases'},
  {n:'Director',wd:250000,inv:1,mng:3,can:'Draws up to 250,000 cr a day · invites · runs the bases · promotes, demotes and removes up to Officer'},{n:'Executive',wd:Infinity,inv:1,mng:4,can:'No draw limit · invites · runs the bases · promotes, demotes and removes up to Director'}];
const CM_OWNER=6,CM_MAX=24,CM_DAY=86400;
function cmData(){if(!S.cmem||typeof S.cmem!=='object')S.cmem={};return S.cmem}
function cmMe(){return pkeyOf(S.player)}
function cmPil(pid){if(!pid)return null;if(S.player&&pid===cmMe())return S.player;return(S.pilots&&S.pilots[pid])||null}
function cmName(pid){const P=cmPil(pid);return P&&P.name?P.name:'a pilot'}
function cmLive(pid){const P=cmPil(pid);return!!P&&!P.retired}
function cmIsSrv(pid){return!!pid&&(S.cmemSrv===pid||(typeof srvOn==='function'&&srvOn()&&pid===NET.me))}
function cmCoName(own){const P=cmPil(own);try{return P?coName(P):'a company'}catch(e){return'a company'}}
// the company a pilot is a member of (not the one they own)
function cmMemberOf(pid){const D=cmData();for(const o in D){const C=D[o];if(C&&C.m&&C.m[pid])return o}return null}
function cmRankIn(own,pid){if(pid===own)return CM_OWNER;const C=cmData()[own];return C&&C.m&&C.m[pid]?C.m[pid].r:0}
function cmMng(r){return r>=CM_OWNER?5:(CM_RANK[r]&&CM_RANK[r].mng)||0}
function cmCanInv(r){return r>=CM_OWNER||!!(CM_RANK[r]&&CM_RANK[r].inv)}
function cmCo(own){const D=cmData();if(!D[own])D[own]={m:{},inv:{},log:[]};const C=D[own];C.m=C.m||{};C.inv=C.inv||{};C.log=C.log||[];return C}
function cmLog(C,t){C.log.push([Math.round(S.T),t]);if(C.log.length>40)C.log.splice(0,C.log.length-40)}
function cmInvitesFor(pid){const D=cmData(),L=[];for(const o in D){const C=D[o];if(C&&C.inv&&C.inv[pid]&&cmLive(o))L.push(o)}return L}
function cmDrawn(m){const t0=S.T-CM_DAY;m.wd=(m.wd||[]).filter(x=>x[0]>t0);return m.wd.reduce((a,x)=>a+x[1],0)}
function cmOnline(pid){if(!pid)return false;if(NET.host&&pid===NET.me)return true;return(MP.roster||[]).some(r=>r&&r[0]===pid)}
// tell a pilot something (a guest through the link, the host in its own feed)
function cmTell(pid,t){try{if(!pid)return;if(!NET.on||pid===NET.me||(!NET.cl&&pid===cmMe()))feed(t,'good');else netMsg(pid,'feed',t,'good')}catch(e){}}
// drop members and invites of retired or missing pilots, and companies whose owner is gone or never set one up
function cmClean(){const D=cmData();if(typeof srvOn==='function'&&srvOn())S.cmemSrv=NET.me;
  for(const o of Object.keys(D)){const C=D[o];if(!C||!cmLive(o)){delete D[o];continue}
    for(const p of Object.keys(C.m||{}))if(!cmLive(p)){delete C.m[p];cmLog(C,`${cmName(p)} left (pilot retired)`)}
    for(const p of Object.keys(C.inv||{}))if(!cmLive(p))delete C.inv[p];
    if(!coFunded(cmPil(o))&&!Object.keys(C.m||{}).length&&!Object.keys(C.inv||{}).length&&!(C.log||[]).length)delete D[o]}}
// ---- every change runs here, on the host, as pilot `pid`; returns the line to show them
function cmOp(pid,op,a,b){if(!CMON())return'Company members are for the persistent galaxy.';cmClean();const D=cmData(),me=cmName(pid);a=a==null?'':String(a);
  if(op==='accept'||op==='decline'){const C=D[a];if(!C||!C.inv||!C.inv[pid])return'That invite is no longer open.';
    if(op==='decline'){const by=C.inv[pid].by||a;delete C.inv[pid];cmLog(C,`${me} declined the invite`);cmTell(by,`${me} declined your invite to ${cmCoName(a)}.`);return'Invite declined.'}
    const cur=cmMemberOf(pid);if(cur)return`You are a member of ${cmCoName(cur)}: leave it first.`;if(pid===a)return'That is your own company.';
    if(Object.keys(C.m).length>=CM_MAX)return`${cmCoName(a)} is full (${CM_MAX} members).`;
    const by=C.inv[pid].by;delete C.inv[pid];for(const o in D)if(D[o].inv)delete D[o].inv[pid];
    C.m[pid]={r:1,t:Math.round(S.T),wd:[]};cmLog(C,`${me} joined as ${CM_RANK[1].n}`);cmTell(a,`${me} accepted your invite and joined ${cmCoName(a)}.`);if(by&&by!==a)cmTell(by,`${me} joined ${cmCoName(a)}.`);
    return`✓ You joined ${cmCoName(a)} as a ${CM_RANK[1].n}.`}
  if(op==='leave'){const o=cmMemberOf(pid);if(!o)return'You are not a member of a company.';const C=D[o];delete C.m[pid];cmLog(C,`${me} left`);cmTell(o,`${me} left ${cmCoName(o)}.`);return`You left ${cmCoName(o)}.`}
  // the rest act on a company: your own, or the one you are a member of (b names it when both could apply)
  const own=b&&D[b]&&(b===pid||D[b].m&&D[b].m[pid])?String(b):(coFunded(cmPil(pid))?pid:cmMemberOf(pid));if(!own)return'You have no company: set one up (Identity) or accept an invite.';
  const myR=cmRankIn(own,pid);if(!myR)return'You are not in that company.';const C=cmCo(own),cn=cmCoName(own);
  if(op==='invite'){if(!cmCanInv(myR))return`Only Officers and up can invite pilots.`;if(!coFunded(cmPil(own)))return'The company has no treasury yet: set it up first (Identity → Profile).';
    if(!cmLive(a)||cmIsSrv(a))return'No such pilot.';if(a===own)return'That pilot owns this company.';if(C.m[a])return`${cmName(a)} is already a member.`;if(C.inv[a])return`${cmName(a)} is already invited.`;
    const cur=cmMemberOf(a);if(cur)return`${cmName(a)} is a member of ${cmCoName(cur)}.`;if(Object.keys(C.m).length+Object.keys(C.inv).length>=CM_MAX)return`The company is full (${CM_MAX} members and invites).`;
    C.inv[a]={by:pid,t:Math.round(S.T)};cmLog(C,`${me} invited ${cmName(a)}`);cmTell(a,`${me} invited you to join ${cn}. Open the Company screen (0), Members, to accept or decline.`);
    return`✓ Invited ${cmName(a)}. They accept or decline from their Company screen.`}
  if(op==='uninvite'){if(!cmCanInv(myR))return'Only Officers and up can withdraw invites.';if(!C.inv[a])return'No invite to withdraw.';delete C.inv[a];cmLog(C,`${me} withdrew ${cmName(a)}'s invite`);return`Withdrew ${cmName(a)}'s invite.`}
  if(op==='promote'||op==='demote'||op==='remove'){const m=C.m[a];if(!m)return'That pilot is not a member.';if(a===pid)return'You can\'t change your own rank.';const M=cmMng(myR);
    if(!M)return'Only Directors and up manage ranks.';if(m.r>M)return`Only a higher rank can change a ${CM_RANK[m.r].n}'s rank.`;
    if(op==='remove'){delete C.m[a];cmLog(C,`${me} removed ${cmName(a)}`);cmTell(a,`You were removed from ${cn}.`);return`Removed ${cmName(a)} from the company.`}
    const r=m.r+(op==='promote'?1:-1);if(r<1)return`${cmName(a)} is already a ${CM_RANK[1].n}, the lowest rank.`;if(r>5)return`${cmName(a)} is already an ${CM_RANK[5].n}, the highest rank.`;
    if(r>M)return`You can promote up to ${CM_RANK[M].n}.`;m.r=r;const w=op==='promote'?'promoted':'demoted';cmLog(C,`${me} ${w} ${cmName(a)} to ${CM_RANK[r].n}`);cmTell(a,`You were ${w} to ${CM_RANK[r].n} in ${cn}.`);
    return`✓ ${cmName(a)} ${w} to ${CM_RANK[r].n}.`}
  if(op==='dep'||op==='wd'){const O=cmPil(own);if(!coFunded(O))return'The company has no treasury.';if(own===pid)return'Your own treasury is under Identity → Profile.';const w=O.co.w,m=C.m[pid];
    let n=a==='all'?Infinity:Math.floor(+a);if(!(n>0))return'Nothing to move.';
    if(op==='dep'){const got=runAs(pid,()=>transfer('player',w,Math.min(n,S.player.credits)));if(!got)return'Not enough credits.';cmLog(C,`${me} paid ${fmt(got)} cr into the treasury`);return`✓ Paid ${fmt(got)} cr into ${cn}'s treasury.`}
    const cap=CM_RANK[m.r].wd;if(!(cap>0))return`A ${CM_RANK[m.r].n} can't draw from the treasury.`;const left=cap===Infinity?Infinity:Math.max(0,cap-cmDrawn(m));if(left<=0)return`You have drawn your ${fmt(cap)} cr for today.`;
    n=Math.min(n,left,S.econ.treasury[w]||0);if(!(n>0))return'The treasury is empty.';const got=runAs(pid,()=>transfer(w,'player',n));if(!got)return'The treasury is empty.';
    m.wd=m.wd||[];m.wd.push([Math.round(S.T),got]);cmLog(C,`${me} drew ${fmt(got)} cr from the treasury`);return`✓ Drew ${fmt(got)} cr from ${cn}'s treasury.`}
  return'Unknown company order.'}
// ---- the link: a guest's order goes to the host; the host answers and sends the new roster to everyone online
function cmBroadcast(){try{if(!NET.host)return;for(const c of readyCl())send(c.L,{t:'cmst',d:cmData()})}catch(e){console.error(e)}}
function cmSend(op,a,b){if(NET.cl){netSend({t:'cmem',op,a:a==null?'':String(a),b:b==null?'':String(b)});coErr='Working…';renderCompany();return}
  coErr=cmOp(cmMe(),op,a,b)||'';cmBroadcast();renderCompany()}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='cmem'&&NET.host){try{const c=MP.cl[L.peer];if(c&&c.ready&&c.pid&&S&&S.pilots&&S.pilots[c.pid]){
      const r=cmOp(c.pid,String(m.op||''),m.a,m.b);send(L,{t:'cmr',err:String(r||'')});cmBroadcast()}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&(m.t==='cmst'||m.t==='cmr')){try{if(m.t==='cmst'&&S)S.cmem=m.d||{};if(m.t==='cmr')coErr=m.err||'';renderCompany()}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// a pilot joining the server hears about invites waiting for them
{const o=hJoin;hJoin=function(c){const r=o.apply(this,arguments);try{if(CMON()&&c&&c.pid){cmClean();const L=cmInvitesFor(c.pid);if(L.length)netMsg(c.pid,'feed',`You have ${L.length===1?'an invite':L.length+' invites'} to join ${L.map(cmCoName).join(', ')}: Company screen (0), Members.`,'good')}}catch(e){console.error(e)}return r}}
// ---- the Members section
function cmBtn(op,a,b,t,pri,dis){return`<button class="btn sm${pri?' pri':''}" type="button" data-co="cm" data-arg="${esc(op+'|'+(a==null?'':a)+'|'+(b==null?'':b))}"${dis?' disabled':''}>${t}</button>`}
function cmDot(pid){return`<span class="cdot" style="background:${cmOnline(pid)?'#7ad9a7':'var(--dim,#5a647c)'}" title="${cmOnline(pid)?'online':'offline'}"></span>`}
function cmAgo(t){return fmtT(Math.max(0,S.T-(t||0)))}
function cmRoster(own,me){const C=cmCo(own),myR=cmRankIn(own,me),M=cmMng(myR),L=Object.keys(C.m).filter(cmLive).sort((x,y)=>C.m[y].r-C.m[x].r||cmName(x).localeCompare(cmName(y)));
  let h=`<div class="tblw"><table class="t"><thead><tr><th></th><th>Pilot</th><th>Rank</th><th>Joined</th><th></th></tr></thead><tbody>`;
  h+=`<tr><td>${cmDot(own)}</td><td class="iname">${esc(cmName(own))}${own===me?' <span class="mass">you</span>':''}</td><td><b style="color:#f0b24a">Owner</b></td><td class="note">founder</td><td></td></tr>`;
  for(const p of L){const m=C.m[p],ok=M&&p!==me&&m.r<=M;
    h+=`<tr><td>${cmDot(p)}</td><td class="iname">${esc(cmName(p))}${p===me?' <span class="mass">you</span>':''}</td><td>${m.r} · ${CM_RANK[m.r].n}</td><td class="note">${cmAgo(m.t)} ago</td><td style="white-space:nowrap">${ok?
      cmBtn('promote',p,own,'Promote',0,m.r>=5||m.r+1>M)+' '+cmBtn('demote',p,own,'Demote',0,m.r<=1)+' '+cmBtn('remove',p,own,'Remove'):''}</td></tr>`}
  if(!L.length)h+=`<tr><td></td><td colspan="4" class="note">No members yet.</td></tr>`;
  return h+`</tbody></table></div>`}
function cmInviteHtml(own,me){const C=cmCo(own);let h='';const P0=Object.keys(C.inv).filter(cmLive);
  h+=`<div class="lab" style="margin-top:14px">Invites waiting · ${P0.length}</div>`;
  h+=P0.length?P0.map(p=>`<div class="coln">${cmDot(p)}<span style="flex:1">${esc(cmName(p))} <span class="mass">invited by ${esc(cmName(C.inv[p].by))} · ${cmAgo(C.inv[p].t)} ago</span></span>${cmBtn('uninvite',p,own,'Withdraw')}</div>`).join(''):'<div class="note">None.</div>';
  const cand=Object.keys(S.pilots||{}).filter(p=>p!==own&&p!==me&&cmLive(p)&&!cmIsSrv(p)&&!C.m[p]&&!C.inv[p]&&!cmMemberOf(p)&&cmPil(p).name)
    .sort((x,y)=>(cmOnline(y)-cmOnline(x))||cmName(x).localeCompare(cmName(y)));
  h+=`<div class="lab" style="margin-top:14px">Invite a pilot</div>`;
  h+=cand.length?cand.slice(0,40).map(p=>`<div class="coln">${cmDot(p)}<span style="flex:1">${esc(cmName(p))} <span class="mass">${cmOnline(p)?'online':'offline'}${coFunded(cmPil(p))?' · runs '+esc(cmCoName(p)):''}</span></span>${cmBtn('invite',p,own,'Invite',1)}</div>`).join('')
    :'<div class="note">No other pilots to invite: everyone in this galaxy is already in a company or invited.</div>';
  return h}
function cmRanksHtml(){return`<div class="lab" style="margin-top:14px">Ranks</div><div class="tblw"><table class="t"><tbody><tr><td><b style="color:#f0b24a">Owner</b></td><td class="note">Everything below, and the company's own treasury and bases. Can't be removed.</td></tr>`+
  CM_RANK.slice(1).map((R,i)=>`<tr><td>${i+1} · ${R.n}</td><td class="note">${R.can}</td></tr>`).reverse().join('')+`</tbody></table></div><p class="note" style="margin:6px 0 0">Every member can pay into the treasury. Daily draws count the last 24 hours.</p>`}
function cmLogHtml(own){const C=cmCo(own),L=C.log.slice(-8).reverse();if(!L.length)return'';
  return`<div class="lab" style="margin-top:14px">Recent</div>`+L.map(x=>`<div class="coln"><span style="flex:1">${esc(x[1])}</span><span class="mono note" style="margin:0">${cmAgo(x[0])} ago</span></div>`).join('')}
function cmHtml(P){const me=cmMe(),D=cmData(),mine=coFunded(P),mem=cmMemberOf(me),inv=cmInvitesFor(me);let h='';
  h+=`<p class="note" style="margin:0 0 10px">Other pilots in your company, and their ranks. Invite a pilot and they accept or decline from their own Company screen; promote and demote them through five ranks, each able to do more.</p>`;
  if(inv.length){h+=`<div class="h3" style="margin:0 0 6px">Invites for you</div>`;
    for(const o of inv){const C=D[o];h+=`<div class="uxgoal" style="margin:0 0 8px"><span style="flex:1"><b>${esc(cmCoName(o))}</b> · owner ${esc(cmName(o))} · invited by ${esc(cmName(C.inv[me].by))} ${cmAgo(C.inv[me].t)} ago</span>${cmBtn('accept',o,'','Accept',1,!!mem)} ${cmBtn('decline',o,'','Decline')}</div>`}
    if(mem)h+=`<div class="note" style="margin:0 0 10px">You are a member of ${esc(cmCoName(mem))}: leave it to accept another.</div>`}
  if(mem){const C=cmCo(mem),m=C.m[me],R=CM_RANK[m.r],O=cmPil(mem),t=O&&coFunded(O)?S.econ.treasury[O.co.w]||0:0,cap=R.wd,left=cap===Infinity?Infinity:Math.max(0,cap-cmDrawn(m));
    h+=`<div class="h3" style="margin:${inv.length?14:0}px 0 6px">${esc(cmCoName(mem))} <span class="mass">your rank: ${m.r} · ${R.n}</span></div>`;
    h+=`<div class="note" style="margin:0 0 8px">Owner ${esc(cmName(mem))} · ${Object.keys(C.m).length} member${Object.keys(C.m).length===1?'':'s'} · treasury <b class="mono">${fmt(t)} cr</b> · as ${R.n}: ${R.can.toLowerCase()}</div>`;
    h+=`<div class="act" style="margin:0 0 8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="note" style="margin:0">Pay in:</span>${cmBtn('dep',1000,mem,'1,000 cr')}${cmBtn('dep',10000,mem,'10,000 cr')}${cmBtn('dep','all',mem,'All')}`;
    if(cap>0)h+=`<span class="note" style="margin:0 0 0 12px">Draw${cap===Infinity?'':` (${fmt(left)} cr left today)`}:</span>${cmBtn('wd',1000,mem,'1,000 cr',0,!left)}${cmBtn('wd',10000,mem,'10,000 cr',0,!left)}`;
    h+=`</div>`+cmRoster(mem,me);if(cmCanInv(m.r))h+=cmInviteHtml(mem,me);h+=cmLogHtml(mem);
    h+=`<div class="act" style="margin-top:12px">${cmBtn('leave','','','Leave the company')}</div>`}
  if(mine){h+=`<div class="h3" style="margin:${inv.length||mem?18:0}px 0 6px">${esc(cmCoName(me))} <span class="mass">you own it</span></div>`;h+=cmRoster(me,me)+cmInviteHtml(me,me)+cmLogHtml(me)}
  else if(!mem)h+=`<div class="uxgoal" style="margin:${inv.length?14:0}px 0 0"><span style="flex:1">Set up your company to invite pilots (a name, a look and the treasury deposit), or join one when a pilot invites you.</span><button class="btn sm pri" type="button" data-co="uxgo" data-arg="identity:profile">Profile</button></div>`;
  return h+cmRanksHtml()}
// ---- wire it into the Company screen's sections (481_coux.js)
{const i=UX_SECS.findIndex(x=>x[0]==='identity');UX_SECS.splice(i<0?UX_SECS.length:i,0,['members','Members']);UX_TAB2SEC.members=['members']}
{const o=uxTabFor;uxTabFor=function(sec){return sec==='members'?'members':o.apply(this,arguments)}}
{const o=renderCompany;renderCompany=function(){const r=o.apply(this,arguments);try{const el=$('company');if(el&&!el.hidden&&S&&S.player&&!S.unb){
      const n=CMON()?cmInvitesFor(cmMe()).length:0,tb=$('coTabs')&&$('coTabs').querySelector('button[data-arg="members"]');
      if(tb&&!CMON())tb.remove();else if(tb&&n)tb.textContent=`Members · ${n}`;
      if(CMON()&&coSec==='members'){$('coBody').innerHTML=cmHtml(S.player);$('coErr').textContent=coErr||''}
      else if(!CMON()&&coSec==='members'){coSec='overview';coTab=uxTabFor(coSec);coUxTab=coTab;renderCompany()}}}catch(e){console.error(e)}return r}}
{const o=coClick;coClick=function(act,arg){if(act==='cm'){const[op,a,b]=String(arg).split('|');cmSend(op,a,b);return}return o.apply(this,arguments)}}
