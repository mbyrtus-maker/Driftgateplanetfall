//@src persist/1826_mail.js
// ============================================================ in-game mail (Matt, 20 Dec 2026; persistent galaxy only)
// Matt: "Going to need an ingame mail system. I tried to invite a pilot to my company and they couldn't receive the invite, they
// just had setup a company on their company screen."
// Why the invite was missed (replayed on the server, two guests): the invite did reach GMan (the server's save holds it, and his
// Company screen counted "Members · 1"), but a pilot without a company of their own who opens the dock's Company tab sees only the
// "Set up your company" page (1307_cotabopen.js), and the Company screen opens on Overview, whose next goal is again "Set up your
// company". The only other sign was one feed line, gone in seconds. Nothing waited for a pilot who was offline but that feed line
// at login.
// What this adds:
//  - Mail: every pilot has a mailbox in the server's save (S.mail, keyed by pilot id). Letters wait for pilots who are offline.
//    The Journal (J, or the dock's Pilot → Journal) gets a sixth tab, Mail (Inbox, Sent, Write; Matt: "Mail needs to be in a
//    tab in the Journal section of the Pilot screen"): write to any pilot of the galaxy by name, or to everyone in your company;
//    open, reply to and delete letters. A HUD chip "✉ N unread" opens it; the Company screen's "Needs you" lists unread mail; a pilot online hears "✉ New mail from …" and a pilot logging in hears how many letters wait.
//  - Company letters: a company invite arrives as a letter with Accept and Decline in it; joins, leaves, declines, promotions,
//    demotions and removals (everything 1112_comembers.js tells a pilot) arrive as letters from the company office too.
//  - Invites are shown where a pilot without a company looks: at the top of the dock's "Set up your company" page and in the
//    Company screen's "Needs you", each with Accept.
// Privacy: the galaxy sync sends all of S to every guest, so S.mail is taken out of every sync and welcome; each guest gets only
// its own mailbox ({t:'mbox'}). The host (the galaxy server) runs every change; a guest sends {t:'mail'}.
// Limits: subject 80 characters, letter 2,000; 100 letters in an inbox and 50 in Sent (the oldest read ones go first);
// 20 letters a pilot each 10 minutes. No goods or credits move: the ledger is untouched.
const MLON=()=>!!(S&&S.glen==='persist'&&!S.unb&&!S.training);
const MLS={view:'inbox',sel:null,draft:{to:'',sub:'',txt:''},box:[],rate:{},err:''};
const ML_SUB=80,ML_TXT=2000,ML_IN=100,ML_OUT=50,ML_RATE=20,ML_RATE_T=600;
function mlData(){if(!S.mail||typeof S.mail!=='object')S.mail={};return S.mail}
// the mailbox this screen shows: a guest's comes from the server, the host's own is in S
function mlBox(){if(NET.cl)return MLS.box||[];return(S&&S.mail&&S.mail[cmMe()])||[]}
function mlUnread(){return mlBox().filter(x=>!x.out&&!x.r).length}
function mlCanMail(pid){return!!pid&&cmLive(pid)&&!cmIsSrv(pid)&&!!(cmPil(pid)||{}).name}
// pilots one can write to, online first
function mlPilots(me){return Object.keys(S.pilots||{}).filter(p=>p!==me&&mlCanMail(p)).sort((x,y)=>(cmOnline(y)-cmOnline(x))||cmName(x).localeCompare(cmName(y)))}
// the company a pilot can write to as a whole (their own, or the one they are a member of), and its other pilots
function mlCoOf(pid){try{if(coFunded(cmPil(pid)))return pid}catch(e){}return cmMemberOf(pid)}
function mlCoPilots(own,me){const C=cmData()[own],L=[own].concat(C&&C.m?Object.keys(C.m):[]);return L.filter(p=>p!==me&&mlCanMail(p))}
// keep a box in bounds: drop the oldest read letters first, then the oldest
function mlTrim(B){const cap=(out)=>out?ML_OUT:ML_IN;for(const out of [false,true]){let L=B.filter(x=>!!x.out===out);while(L.length>cap(out)){const v=L.find(x=>x.r)||L[0];B.splice(B.indexOf(v),1);L=B.filter(x=>!!x.out===out)}}}
function mlClient(pid){return Object.values(MP.cl||{}).find(x=>x.pid===pid&&x.ready)||null}
// send a pilot their mailbox (a guest through the link; the host redraws its own screen)
function mlPush(pid,err){try{if(NET.host&&pid!==NET.me){const c=mlClient(pid);if(c)send(c.L,{t:'mbox',d:mlData()[pid]||[],err:err==null?null:String(err)})}else mlRedraw()}catch(e){console.error(e)}}
// put a letter in a pilot's box; quiet: no "new mail" line (the caller already told them)
function mlDeliver(to,L,quiet){if(!MLON()||!mlCanMail(to))return null;const D=mlData();S.mailN=(S.mailN||0)+1;
  const x=Object.assign({id:'m'+S.mailN,T:Math.round(S.T),at:Date.now(),r:0},L);(D[to]=D[to]||[]).push(x);mlTrim(D[to]);
  if(!quiet){const t=`✉ New mail from ${x.fn||'a pilot'}: ${x.sub}`;if(!NET.on||to===NET.me||(!NET.cl&&to===cmMe()))feed(t,'good');else netMsg(to,'feed',t,'good')}
  mlPush(to);return x}
// ---- every change runs here, on the host, as pilot `pid`; returns [line to show, ok]
function mlOp(pid,op,a,b,c){if(!MLON())return['Mail is for the persistent galaxy.',0];const D=mlData(),B=D[pid]=D[pid]||[];a=a==null?'':String(a);
  if(op==='read'||op==='del'){const x=B.find(y=>y.id===a);if(!x)return['That letter is gone.',0];if(op==='read'){x.r=1;return['',1]}B.splice(B.indexOf(x),1);return['Letter deleted.',1]}
  if(op==='readall'){for(const x of B)x.r=1;return['All marked read.',1]}
  if(op==='send'){const sub=String(b==null?'':b).replace(/[\r\n\t]+/g,' ').trim().slice(0,ML_SUB),txt=String(c==null?'':c).replace(/\r/g,'').trim().slice(0,ML_TXT);
    if(!sub&&!txt)return['Write something first.',0];let to=[],tn='';
    if(a.startsWith('co:')){const own=a.slice(3);if(mlCoOf(pid)!==own)return['You are not in that company.',0];to=mlCoPilots(own,pid);tn=`everyone in ${cmCoName(own)}`;if(!to.length)return['Nobody else is in the company yet.',0]}
    else{if(a===pid)return['That is you.',0];if(!mlCanMail(a))return['No such pilot.',0];to=[a];tn=cmName(a)}
    const t0=S.T-ML_RATE_T,R=MLS.rate[pid]=(MLS.rate[pid]||[]).filter(t=>t>t0&&t<=S.T);if(R.length>=ML_RATE)return[`You have sent ${ML_RATE} letters in the last 10 minutes: wait a little.`,0];R.push(S.T);
    const L={f:pid,fn:cmName(pid),sub:sub||'(no subject)',txt};for(const p of to)mlDeliver(p,Object.assign({to:p},L));
    S.mailN=(S.mailN||0)+1;B.push(Object.assign({id:'m'+S.mailN,T:Math.round(S.T),at:Date.now(),r:1,out:1,to:to.length===1?to[0]:a,tn},L));mlTrim(B);
    return[`✓ Sent to ${tn}.`,1]}
  return['Unknown mail order.',0]}
// ---- the link
function mlSend(op,a,b,c){MLS.err='Working…';if(NET.cl){netSend({t:'mail',op,a:a==null?'':String(a),b:b==null?'':String(b),c:c==null?'':String(c)});mlRedraw();return}
  const[m,ok]=mlOp(cmMe(),op,a,b,c);MLS.err=m;mlAfter(op,ok);mlRedraw()}
function mlAfter(op,ok){if(op==='send'&&ok){MLS.draft={to:'',sub:'',txt:''};MLS.view='sent';MLS.sel=null}}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='mail'&&NET.host){try{const c=MP.cl[L.peer];if(c&&c.ready&&c.pid&&S&&S.pilots&&S.pilots[c.pid]){
      const r=mlOp(c.pid,String(m.op||''),m.a,m.b,m.c);send(L,{t:'mbox',d:mlData()[c.pid]||[],err:String(r[0]||''),op:String(m.op||''),ok:r[1]?1:0})}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='mbox'){try{const n0=mlUnread();MLS.box=Array.isArray(m.d)?m.d:[];if(m.err!=null)MLS.err=m.err;if(m.op)mlAfter(m.op,m.ok);
      if(MLS.sel&&!MLS.box.some(x=>x.id===MLS.sel))MLS.sel=null;mlRedraw();if(mlUnread()!==n0)try{hudUpdate()}catch(e){}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// no pilot's letters go to other guests: out of every sync and welcome
{const o=syncMsg;syncMsg=function(){const r=o.apply(this,arguments);try{if(r&&r.s){delete r.s.mail;delete r.s.mailN}}catch(e){}return r}}
{const o=mpState;mpState=function(){const r=o.apply(this,arguments);try{if(r){delete r.mail;delete r.mailN}}catch(e){}return r}}
// a pilot joining the server gets their mailbox and hears what waits
{const o=hJoin;hJoin=function(c){const r=o.apply(this,arguments);try{if(MLON()&&c&&c.pid&&c.ready){mlPush(c.pid);const B=mlData()[c.pid]||[],n=B.filter(x=>!x.out&&!x.r).length;
      if(n)netMsg(c.pid,'feed',`✉ You have ${n} unread letter${n===1?'':'s'}: Journal (J) → Mail.`,'good')}}catch(e){console.error(e)}return r}}
// ---- company letters: everything the company tells a pilot arrives as a letter too; an invite carries Accept and Decline
let ML_INV=0;
{const o=cmTell;cmTell=function(pid,t){const r=o.apply(this,arguments);try{if(MLON()&&!ML_INV)mlCoLetter(pid,t)}catch(e){console.error(e)}return r}}
function mlCoLetter(pid,t){if(NET.cl)return;const s=String(t||'');mlDeliver(pid,{f:'',fn:'Company office',sub:s.length>ML_SUB?s.slice(0,ML_SUB-1)+'…':s,txt:s,k:'co'},1)}
{const o=cmOp;cmOp=function(pid,op,a,b){if(op!=='invite'||!MLON())return o.apply(this,arguments);let r;ML_INV=1;try{r=o.apply(this,arguments)}finally{ML_INV=0}
  try{const T=Math.round(S.T),D=cmData(),A=a==null?'':String(a);for(const own in D){const v=D[own]&&D[own].inv&&D[own].inv[A];if(v&&v.by===pid&&v.t===T&&/^✓/.test(String(r||''))){const cn=cmCoName(own);
      mlDeliver(A,{f:pid,fn:cmName(pid),sub:`Invite: join ${cn}`,k:'inv',co:own,txt:`${cmName(pid)} invites you to join ${cn}${own!==pid?` (owner ${cmName(own)})`:''} as a ${CM_RANK[1].n}.\n\nAccept or decline below, or from the Company screen (0) → Members. You can be a member of one company at a time; owning your own as well is fine.`},1)}}}catch(e){console.error(e)}
  return r}}
// ---- the Journal's Mail tab (Matt, 20 Dec 2026: "Mail needs to be in a tab in the Journal section of the Pilot screen"): the sixth
// tab of the pilot's datapad, the same wherever it opens (J in flight and docked, on foot, the dock's Pilot → Journal). Its buttons
// carry the journal's own attribute for the context (data-act, or data-lr on foot) with action 'mail'.
function mlBtn(op,a,t,pri,dis){return`<button class="jr-b${pri?' mlpri':''}" type="button" ${jrAttr(MLS.ctx||'flight')}="mail" data-arg="${esc(op+'|'+(a==null?'':a))}"${dis?' disabled':''}>${t}</button>`}
function mlAgo(x){return jrAgo(x.T)}
function mlStyle(){if($('mlCss'))return;const s=document.createElement('style');s.id='mlCss';s.textContent=`
.mlrow{display:flex;gap:8px;align-items:center;padding:5px 8px;margin:0 0 3px;background:rgba(255,255,255,.028);border-left:2px solid rgba(89,199,255,.25);cursor:pointer}.mlrow:hover{background:rgba(89,199,255,.1)}
.mlrow.on{border-left-color:#59c7ff;background:rgba(89,199,255,.14)}.mlrow.un{border-left-color:#f0b24a}.mlrow.un .mlfrom,.mlrow.un .mlsub{font-weight:700;color:#fff}
.mlrow .mlfrom{width:150px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#bfe6ff}.mlrow .mlsub{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e6eff8}
.mlread{margin:10px 0 0;padding:9px 12px;background:rgba(255,255,255,.03);border-left:2px solid #59c7ff}.mlread .mltt{display:flex;gap:10px;align-items:baseline}.mlread .mltt b{flex:1;color:#f4ecd6;font-size:14px}
.mlread .mltxt{white-space:pre-wrap;margin:8px 0 10px;line-height:1.45;color:#dbe6f2;user-select:text}.mlact{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}
.mlform{display:grid;grid-template-columns:70px 1fr;gap:7px;align-items:center}.mlform label{font:600 10.5px var(--f-mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:#7f93ad}
.mlform select,.mlform input,.mlform textarea{width:100%;box-sizing:border-box;background:rgba(5,10,19,.9);color:#e6eff8;border:1px solid rgba(89,199,255,.35);font:13px var(--f-ui,sans-serif);padding:6px 8px}
.mlform textarea{min-height:150px;resize:vertical}.jr-b.mlpri{background:rgba(89,199,255,.28);color:#fff;border-color:#59c7ff}.jr-b[disabled]{opacity:.45;cursor:default}
.mlerr{margin:6px 0 0;font:11.5px var(--f-mono,monospace);color:#f0b24a}.mlerr.ok{color:#7fe3a0}`;document.head.appendChild(s)}
function mlInvBtns(x){const me=cmMe(),open=cmInvitesFor(me).includes(x.co),mem=cmMemberOf(me);
  if(!open)return`<div class="jr-m" style="white-space:normal">${mem===x.co?`You are a member of ${esc(cmCoName(x.co))}.`:'This invite is no longer open.'}</div>`;
  return`<div class="mlact">${mlBtn('inv','accept|'+x.co,'Accept',1,!!mem)}${mlBtn('inv','decline|'+x.co,'Decline')}${mem?`<span class="jr-m" style="white-space:normal">You are a member of ${esc(cmCoName(mem))}: leave it to accept.</span>`:''}</div>`}
function mlList(L,out){if(!L.length)return`<div class="jr-empty">${out?'Nothing sent yet.':'No letters.'}</div>`;
  return L.slice().reverse().map(x=>`<div class="mlrow${MLS.sel===x.id?' on':''}${!out&&!x.r?' un':''}" ${jrAttr(MLS.ctx||'flight')}="mail" data-arg="${esc('open|'+x.id)}"><span class="mlfrom">${out?'To '+esc(x.tn||cmName(x.to)):esc(x.fn||'a pilot')}</span><span class="mlsub">${x.k==='inv'?'📨 ':''}${esc(x.sub)}</span><span class="jr-m age">${mlAgo(x)}</span></div>`).join('')}
function mlReader(x){if(!x)return'';const out=!!x.out;let h=`<div class="mlread"><div class="mltt"><b>${esc(x.sub)}</b><span class="jr-m">${mlAgo(x)}</span></div>`;
  h+=`<div class="jr-m">${out?`To ${esc(x.tn||cmName(x.to))}`:`From ${esc(x.fn||'a pilot')}${x.f&&cmOnline(x.f)?' · online':''}`}</div><div class="mltxt">${esc(x.txt||'')}</div>`;
  if(x.k==='inv')h+=mlInvBtns(x);
  h+=`<div class="mlact">${!out&&x.f&&mlCanMail(x.f)?mlBtn('reply',x.id,'Reply',1):''}${mlBtn('del',x.id,'Delete')}</div></div>`;return h}
function mlWrite(){const me=cmMe(),P=mlPilots(me),own=mlCoOf(me),d=MLS.draft;let opts='<option value="">Choose a pilot…</option>';
  if(own&&mlCoPilots(own,me).length)opts+=`<option value="co:${esc(own)}"${d.to==='co:'+own?' selected':''}>Everyone in ${esc(cmCoName(own))}</option>`;
  opts+=P.map(p=>`<option value="${esc(p)}"${d.to===p?' selected':''}>${esc(cmName(p))}${cmOnline(p)?' · online':''}</option>`).join('');
  if(!P.length)return'<div class="jr-empty">There are no other pilots in this galaxy to write to yet.</div>';
  return`<div class="mlform" id="mlForm"><label for="mlTo">To</label><select id="mlTo">${opts}</select><label for="mlSub">Subject</label><input id="mlSub" maxlength="${ML_SUB}" value="${esc(d.sub)}" autocomplete="off">
    <label for="mlTxt" style="align-self:start;margin-top:6px">Letter</label><textarea id="mlTxt" maxlength="${ML_TXT}">${esc(d.txt)}</textarea>
    <span></span><div class="mlact" style="margin:0">${mlBtn('send','','Send',1)}${mlBtn('clear','','Clear')}<span class="jr-m" style="white-space:normal">Letters wait for pilots who are offline.</span></div></div>`}
function mlHtml(ctx){MLS.ctx=ctx||'flight';mlStyle();const B=mlBox(),In=B.filter(x=>!x.out),Out=B.filter(x=>x.out),n=In.filter(x=>!x.r).length,V=[['inbox',`Inbox${n?` · ${n}`:''}`],['sent','Sent'],['write','Write']];
  let h=jrSec('Mail',`<em>letters between pilots, and from your company's office</em>`)+`<div class="mlact" style="margin:0 0 8px">${V.map(([id,t])=>mlBtn('view',id,t,MLS.view===id)).join('')}${MLS.view==='inbox'&&n?`<span style="flex:1"></span>${mlBtn('readall','','Mark all read')}`:''}</div>`;
  if(MLS.view==='write')h+=mlWrite();
  else{const L=MLS.view==='sent'?Out:In;h+=mlList(L,MLS.view==='sent')+mlReader(L.find(x=>x.id===MLS.sel))}
  if(MLS.err)h+=`<div class="mlerr${/^✓/.test(MLS.err)?' ok':''}">${esc(MLS.err)}</div>`;return h}
// the draft follows what is typed, so a redraw or a refused send never loses it
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='mlSub')MLS.draft.sub=t.value;else if(t.id==='mlTxt')MLS.draft.txt=t.value},true);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='mlTo')MLS.draft.to=t.value},true);
function mlClick(op,a){
  if(op==='view'){MLS.view=a;MLS.sel=null;MLS.err='';mlRedraw();return}
  if(op==='open'){MLS.sel=MLS.sel===a?null:a;MLS.err='';const x=mlBox().find(y=>y.id===a);if(x&&!x.out&&!x.r){x.r=1;mlSend('read',a);MLS.err=''}mlRedraw();try{hudUpdate()}catch(e){}return}
  if(op==='del'){MLS.sel=null;mlSend('del',a);return}
  if(op==='readall'){mlSend('readall','');return}
  if(op==='reply'){const x=mlBox().find(y=>y.id===a);if(!x)return;MLS.draft={to:x.f,sub:(/^re:/i.test(x.sub)?x.sub:'Re: '+x.sub).slice(0,ML_SUB),txt:`\n\n— ${x.fn} wrote:\n`+String(x.txt||'').split('\n').map(l=>'> '+l).join('\n').slice(0,ML_TXT-400)};MLS.view='write';MLS.err='';mlRedraw();return}
  if(op==='clear'){MLS.draft={to:'',sub:'',txt:''};MLS.err='';mlRedraw();return}
  if(op==='send'){const to=($('mlTo')&&$('mlTo').value)||MLS.draft.to,sub=($('mlSub')&&$('mlSub').value)||MLS.draft.sub,txt=($('mlTxt')&&$('mlTxt').value)||MLS.draft.txt;MLS.draft={to,sub,txt};
    if(!to){MLS.err='Choose who the letter is for.';mlRedraw();return}mlSend('send',to,sub,txt);return}
  if(op==='inv'){const[w,own]=String(a).split('|');MLS.inv=1;MLS.err='Working…';cmSend(w,own,'');if(!NET.cl){MLS.err=coErr||'';MLS.inv=0}mlRedraw();return}}
function mlArg(arg){const s=String(arg||''),i=s.indexOf('|');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]}
// a company answer to an invite pressed in a letter shows in the letter's tab
{const o=clientRecv;clientRecv=function(m){const r=o.apply(this,arguments);try{if(m&&m.t==='cmr'&&MLS.inv){MLS.inv=0;MLS.err=m.err||'';mlRedraw()}}catch(e){}return r}}
// redraw whichever journal is showing the Mail tab (the sheet, the dock's, the walk's panel)
function mlRedraw(){try{if(JRN.tab!=='mail')return;if(typeof jrOpen==='function'&&jrOpen())jrDraw();const d=$('dock');if(d&&!d.hidden&&S&&S.player&&S.player.docked)renderDock();if(LR&&LR.panel==='journal')lrPanelDraw()}catch(e){console.error(e)}}
// open the journal at Mail from anywhere (the HUD chip, Needs you, the login line)
function mlOpenJr(){try{JRN.tab='mail';MLS.err='';const c=$('company');if(c)c.hidden=true;if(LR){if(LR.panel!=='journal')wkJournalKey(LR);else lrPanelDraw();return}jrToggle(true)}catch(e){console.error(e)}}
// ---- the tab itself
{if(!JRN.T.some(t=>t[0]==='mail'))JRN.T.push(['mail','Mail'])}
{const o=jrCounts;jrCounts=function(P){const c=o.apply(this,arguments);try{if(MLON())c.mail=mlUnread()}catch(e){}return c}}
{const o=jrNowHtml;jrNowHtml=function(P,ctx){if(JRN.tab==='mail'){if(!MLON())return'<div class="jr-empty">Mail is for the persistent galaxy.</div>';return mlHtml(ctx)}return o.apply(this,arguments)}}
// hide the tab where there is no mail (a normal galaxy, training)
{const o=jrHtml;jrHtml=function(P,ctx){if(!MLON()&&JRN.tab==='mail')JRN.tab='now';let h=o.apply(this,arguments);if(!MLON())h=h.replace(/<button class="jr-tab[^"]*" type="button" data-(?:act|lr)="jrtab" data-arg="mail">[\s\S]*?<\/button>/,'');
  else if(JRN.tab==='mail')h=h.replace(/<kbd>1<\/kbd>–<kbd>5<\/kbd>/,'<kbd>1</kbd>–<kbd>6</kbd>');else h=h.replace(/<kbd>1<\/kbd>–<kbd>5<\/kbd>/,`<kbd>1</kbd>–<kbd>${JRN.T.length}</kbd>`);return h}}
// the clicks: the flight sheet, the dock, on foot
{const o=jrSheetClick;jrSheetClick=function(e){const b=e.target.closest&&e.target.closest('[data-act]');if(b&&!b.disabled&&b.dataset.act==='mail'){e.preventDefault();const[op,a]=mlArg(b.dataset.arg);mlClick(op,a);jrDraw();return}return o.apply(this,arguments)}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='mail'){const[op,a]=mlArg(arg);mlClick(op,a);renderDock();return}return o.apply(this,arguments)},'1826_mail');}
{const o=lrPanelAct;lrPanelAct=function(a,arg){if(a==='mail'&&LR){const[op,x]=mlArg(arg);mlClick(op,x);lrPanelDraw();return}return o.apply(this,arguments)}}
// key 6 picks Mail while the sheet is open (the journal's own keys stop at 5)
addEventListener('keydown',e=>{try{if(!running||!S||!S.player||LR||e.code!=='Digit6'||e.ctrlKey||e.altKey||e.metaKey||!MLON())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  if(!(typeof jrOpen==='function'&&jrOpen()))return;e.preventDefault();e.stopImmediatePropagation();JRN.tab='mail';dockErr='';jrDraw()}catch(er){console.error(er)}},true);
// the sheet redraws every second when the pointer is off it: never while the pilot is typing a letter in it
{const o=jrDraw;jrDraw=function(){try{const el=$('jrSheet'),a=document.activeElement;if(el&&a&&el.contains(a)&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'||a.tagName==='SELECT')&&!fkUserMl())return}catch(e){}return o.apply(this,arguments)}}
function fkUserMl(){const e=window.event;return!!(e&&/^(pointer|mouse|click|key|change|submit)/.test(e.type))}
// ---- where a pilot looks: the Overview's "Needs you", the dock's setup page, the HUD
{const o=uxAlerts;uxAlerts=function(P){const A=o.apply(this,arguments);try{if(MLON()&&!(typeof CMO_SW!=='undefined'&&CMO_SW)){const me=cmMe();
      for(const own of cmInvitesFor(me))A.unshift(['#f0b24a',`${esc(cmName(cmData()[own].inv[me].by))} invited you to join <b>${esc(cmCoName(own))}</b>`,'uxgo','members','Answer']);
      const n=mlUnread();if(n)A.unshift(['#7ab8ff',`✉ ${n} unread letter${n===1?'':'s'}`,'mlopen','','Read'])}}catch(e){console.error(e)}return A}}
{const o=coClick;coClick=function(act,arg){if(act==='mlinv'){const[w,own]=String(arg).split('|');cmSend(w,own,'');coClick('uxgo','members');return}
  if(act==='mlopen'){mlOpenJr();return}return o.apply(this,arguments)}}
function mlInvCard(){const me=cmMe(),L=cmInvitesFor(me);if(!L.length)return'';const mem=cmMemberOf(me),D=cmData();
  return`<div class="h3" style="margin:0 0 6px">Invites for you</div>`+L.map(o=>`<div class="uxgoal" style="margin:0 0 8px"><span style="flex:1"><b>${esc(cmCoName(o))}</b> · owner ${esc(cmName(o))} · invited by ${esc(cmName(D[o].inv[me].by))} ${cmAgo(D[o].inv[me].t)} ago<br><span class="note" style="margin:0">Join as a member, or set up a company of your own below (you can do both).</span></span><button class="btn sm pri" type="button" data-co="mlinv" data-arg="${esc('accept|'+o)}"${mem?' disabled':''}>Accept</button> <button class="btn sm" type="button" data-co="mlinv" data-arg="${esc('decline|'+o)}">Decline</button></div>`).join('')+'<div style="height:8px"></div>'}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(MLON()&&dockTab==='dcomp'&&!(typeof ctoFunded==='function'&&ctoFunded())){const b=$('dcoBody');
      if(b&&!b.querySelector('[data-co="mlinv"]')){const h=mlInvCard();if(h)b.insertAdjacentHTML('afterbegin',h)}}}catch(e){console.error(e)}return r},'1826_mail');}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const el=$('hChips');if(el){const old=el.querySelector('.mlchip');const n=MLON()?mlUnread():0;
    if(!n){if(old)old.remove()}else{const t=`✉ ${n} unread`;let b=old;if(!b){b=document.createElement('button');b.type='button';b.className='chip good mlchip';b.style.cssText='pointer-events:auto;cursor:pointer;font:inherit';
        b.title=`Open your mail (Journal, ${kb('journal')} → Mail)`;b.addEventListener('click',e=>{e.stopPropagation();try{MLS.view='inbox';mlOpenJr()}catch(x){console.error(x)}})}
      if(b.textContent!==t)b.textContent=t;if(b.parentNode!==el)el.appendChild(b)}}}catch(e){}return r},'1826_mail');
