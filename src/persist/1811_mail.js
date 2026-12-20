//@src persist/1811_mail.js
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
//    The Company screen (0) gets a Mail section (Inbox, Sent, Write): write to any pilot of the galaxy by name, or to everyone in
//    your company; open, reply to and delete letters. A HUD chip "✉ N unread" opens it; the Overview's "Needs you" lists unread
//    mail; a pilot online hears "✉ New mail from …" and a pilot logging in hears how many letters wait.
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
function mlRedraw(){try{const el=$('company');if(el&&!el.hidden)renderCompany()}catch(e){}}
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
      if(n)netMsg(c.pid,'feed',`✉ You have ${n} unread letter${n===1?'':'s'}: Company screen (0) → Mail.`,'good')}}catch(e){console.error(e)}return r}}
// ---- company letters: everything the company tells a pilot arrives as a letter too; an invite carries Accept and Decline
let ML_INV=0;
{const o=cmTell;cmTell=function(pid,t){const r=o.apply(this,arguments);try{if(MLON()&&!ML_INV)mlCoLetter(pid,t)}catch(e){console.error(e)}return r}}
function mlCoLetter(pid,t){if(NET.cl)return;const s=String(t||'');mlDeliver(pid,{f:'',fn:'Company office',sub:s.length>ML_SUB?s.slice(0,ML_SUB-1)+'…':s,txt:s,k:'co'},1)}
{const o=cmOp;cmOp=function(pid,op,a,b){if(op!=='invite'||!MLON())return o.apply(this,arguments);let r;ML_INV=1;try{r=o.apply(this,arguments)}finally{ML_INV=0}
  try{const T=Math.round(S.T),D=cmData(),A=a==null?'':String(a);for(const own in D){const v=D[own]&&D[own].inv&&D[own].inv[A];if(v&&v.by===pid&&v.t===T&&/^✓/.test(String(r||''))){const cn=cmCoName(own);
      mlDeliver(A,{f:pid,fn:cmName(pid),sub:`Invite: join ${cn}`,k:'inv',co:own,txt:`${cmName(pid)} invites you to join ${cn}${own!==pid?` (owner ${cmName(own)})`:''} as a ${CM_RANK[1].n}.\n\nAccept or decline below, or from the Company screen (0) → Members. You can be a member of one company at a time; owning your own as well is fine.`},1)}}}catch(e){console.error(e)}
  return r}}
// ---- the Mail section
function mlBtn(op,a,t,pri,dis){return`<button class="btn sm${pri?' pri':''}" type="button" data-co="ml" data-arg="${esc(op+'|'+(a==null?'':a))}"${dis?' disabled':''}>${t}</button>`}
function mlAgo(x){return fmtT(Math.max(0,S.T-(x.T||0)))}
function mlStyle(){if($('mlCss'))return;const s=document.createElement('style');s.id='mlCss';s.textContent=`
.mlrow{display:flex;gap:10px;align-items:center;padding:7px 8px;border-bottom:1px solid var(--line);cursor:pointer}.mlrow:hover{background:#ffffff08}.mlrow.on{background:#f0b24a12;border-left:2px solid #f0b24a}
.mlrow .mlfrom{width:150px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mlrow .mlsub{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mlrow.un .mlfrom,.mlrow.un .mlsub{font-weight:700;color:var(--ivory,#ece4cf)}
.mlread{margin:12px 0 0;padding:12px 14px;border:1px solid var(--line-hi);background:var(--sheet-2,#141b2b)}.mlread .mltxt{white-space:pre-wrap;margin:10px 0 12px;line-height:1.45;user-select:text}
.mlform{display:grid;grid-template-columns:70px 1fr;gap:8px;align-items:center}.mlform select,.mlform input,.mlform textarea{width:100%;box-sizing:border-box;background:var(--sheet-2,#141b2b);color:var(--ivory,#ece4cf);border:1px solid var(--line-hi);font:inherit;font-size:13px;padding:6px 8px}
.mlform textarea{min-height:170px;resize:vertical}.mlform label{font-size:12px;color:var(--dim,#8a93a8)}`;document.head.appendChild(s)}
function mlInvBtns(x){const me=cmMe(),open=cmInvitesFor(me).includes(x.co),mem=cmMemberOf(me);
  if(!open)return`<div class="note" style="margin:0">${mem===x.co?`You are a member of ${esc(cmCoName(x.co))}.`:'This invite is no longer open.'}</div>`;
  return`<div class="act" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${mlBtn('inv','accept|'+x.co,'Accept',1,!!mem)}${mlBtn('inv','decline|'+x.co,'Decline')}${mem?`<span class="note" style="margin:0 0 0 6px">You are a member of ${esc(cmCoName(mem))}: leave it to accept.</span>`:''}</div>`}
function mlList(L,out){if(!L.length)return`<div class="note" style="margin:8px 0">${out?'Nothing sent yet.':'No letters.'}</div>`;
  return L.slice().reverse().map(x=>`<div class="mlrow${MLS.sel===x.id?' on':''}${!out&&!x.r?' un':''}" data-co="ml" data-arg="${esc('open|'+x.id)}"><span class="cdot" style="background:${!out&&!x.r?'#f0b24a':'transparent'}"></span><span class="mlfrom">${out?'To '+esc(x.tn||cmName(x.to)):esc(x.fn||'a pilot')}</span><span class="mlsub">${x.k==='inv'?'📨 ':''}${esc(x.sub)}</span><span class="mono note" style="margin:0">${mlAgo(x)} ago</span></div>`).join('')}
function mlReader(x){if(!x)return'';const out=!!x.out;let h=`<div class="mlread"><div style="display:flex;gap:10px;align-items:baseline"><b style="flex:1">${esc(x.sub)}</b><span class="mono note" style="margin:0">${mlAgo(x)} ago</span></div>`;
  h+=`<div class="note" style="margin:4px 0 0">${out?`To ${esc(x.tn||cmName(x.to))}`:`From ${esc(x.fn||'a pilot')}${x.f&&cmOnline(x.f)?' · online':''}`}</div><div class="mltxt">${esc(x.txt||'')}</div>`;
  if(x.k==='inv')h+=mlInvBtns(x);
  h+=`<div class="act" style="display:flex;gap:6px;margin-top:10px">${!out&&x.f&&mlCanMail(x.f)?mlBtn('reply',x.id,'Reply',1):''}${mlBtn('del',x.id,'Delete')}</div></div>`;return h}
function mlWrite(){const me=cmMe(),P=mlPilots(me),own=mlCoOf(me),d=MLS.draft;let opts='<option value="">Choose a pilot…</option>';
  if(own&&mlCoPilots(own,me).length)opts+=`<option value="co:${esc(own)}"${d.to==='co:'+own?' selected':''}>Everyone in ${esc(cmCoName(own))}</option>`;
  opts+=P.map(p=>`<option value="${esc(p)}"${d.to===p?' selected':''}>${esc(cmName(p))}${cmOnline(p)?' · online':''}</option>`).join('');
  if(!P.length)return'<div class="note" style="margin:8px 0">There are no other pilots in this galaxy to write to yet.</div>';
  return`<div class="mlform" id="mlForm"><label for="mlTo">To</label><select id="mlTo">${opts}</select><label for="mlSub">Subject</label><input id="mlSub" maxlength="${ML_SUB}" value="${esc(d.sub)}" autocomplete="off">
    <label for="mlTxt" style="align-self:start;margin-top:6px">Letter</label><textarea id="mlTxt" maxlength="${ML_TXT}">${esc(d.txt)}</textarea>
    <span></span><div class="act" style="display:flex;gap:6px;align-items:center"><button class="btn sm pri" type="button" data-co="ml" data-arg="send|">Send</button><button class="btn sm" type="button" data-co="ml" data-arg="clear|">Clear</button><span class="note" style="margin:0 0 0 8px">Letters wait for pilots who are offline.</span></div></div>`}
function mlHtml(){mlStyle();const B=mlBox(),In=B.filter(x=>!x.out),Out=B.filter(x=>x.out),n=In.filter(x=>!x.r).length,V=[['inbox',`Inbox${n?` · ${n}`:''}`],['sent','Sent'],['write','Write']];
  let h=`<div class="coviews uxsub">${V.map(([id,t])=>`<button class="cov${MLS.view===id?' on':''}" type="button" data-co="ml" data-arg="view|${id}">${t}</button>`).join('')}</div>`;
  h+=`<p class="note" style="margin:0 0 10px">Letters between the pilots of this galaxy, and from your company's office. They wait for pilots who are offline.</p>`;
  if(MLS.view==='write')return h+mlWrite();
  const L=MLS.view==='sent'?Out:In;
  if(MLS.view==='inbox'&&n)h+=`<div class="act" style="margin:0 0 6px">${mlBtn('readall','','Mark all read')}</div>`;
  h+=mlList(L,MLS.view==='sent');h+=mlReader(L.find(x=>x.id===MLS.sel));return h}
// the draft follows what is typed, so a redraw or a refused send never loses it
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='mlSub')MLS.draft.sub=t.value;else if(t.id==='mlTxt')MLS.draft.txt=t.value},true);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='mlTo')MLS.draft.to=t.value},true);
function mlClick(op,a){const me=cmMe();
  if(op==='view'){MLS.view=a;MLS.sel=null;MLS.err='';mlRedraw();return}
  if(op==='open'){MLS.sel=a;MLS.err='';const x=mlBox().find(y=>y.id===a);if(x&&!x.out&&!x.r){x.r=1;mlSend('read',a);MLS.err=''}mlRedraw();try{hudUpdate()}catch(e){}return}
  if(op==='del'){MLS.sel=null;mlSend('del',a);return}
  if(op==='readall'){mlSend('readall','');return}
  if(op==='reply'){const x=mlBox().find(y=>y.id===a);if(!x)return;MLS.draft={to:x.f,sub:(/^re:/i.test(x.sub)?x.sub:'Re: '+x.sub).slice(0,ML_SUB),txt:`\n\n— ${x.fn} wrote:\n`+String(x.txt||'').split('\n').map(l=>'> '+l).join('\n').slice(0,ML_TXT-400)};MLS.view='write';MLS.err='';mlRedraw();return}
  if(op==='clear'){MLS.draft={to:'',sub:'',txt:''};MLS.err='';mlRedraw();return}
  if(op==='send'){const to=($('mlTo')&&$('mlTo').value)||MLS.draft.to,sub=($('mlSub')&&$('mlSub').value)||MLS.draft.sub,txt=($('mlTxt')&&$('mlTxt').value)||MLS.draft.txt;MLS.draft={to,sub,txt};
    if(!to){MLS.err='Choose who the letter is for.';mlRedraw();return}mlSend('send',to,sub,txt);return}
  if(op==='inv'){const[w,own]=String(a).split('|');cmSend(w,own,'');return}}
// ---- wire it into the Company screen (before Members)
{const i=UX_SECS.findIndex(x=>x[0]==='members');UX_SECS.splice(i<0?Math.max(0,UX_SECS.length-1):i,0,['mail','Mail']);UX_TAB2SEC.mail=['mail']}
{const o=uxTabFor;uxTabFor=function(sec){return sec==='mail'?'mail':o.apply(this,arguments)}}
{const o=cmoSwapSec;cmoSwapSec=function(){return coSec!=='mail'&&o.apply(this,arguments)}}
{const o=renderCompany;renderCompany=function(){const r=o.apply(this,arguments);try{const el=$('company');if(el&&!el.hidden&&S&&S.player&&!S.unb){
      const tb=$('coTabs')&&$('coTabs').querySelector('button[data-arg="mail"]');
      if(tb&&!MLON())tb.remove();else if(tb){const n=mlUnread();tb.textContent=n?`Mail · ${n}`:'Mail'}
      if(MLON()&&coSec==='mail'){$('coBody').innerHTML=mlHtml();$('coErr').textContent=MLS.err||''}
      else if(!MLON()&&coSec==='mail'){coSec='overview';coTab=uxTabFor(coSec);coUxTab=coTab;renderCompany()}}}catch(e){console.error(e)}return r}}
{const o=coClick;coClick=function(act,arg){if(act==='ml'){const s=String(arg),i=s.indexOf('|');mlClick(i<0?s:s.slice(0,i),i<0?'':s.slice(i+1));return}
  if(act==='mlinv'){const[w,own]=String(arg).split('|');cmSend(w,own,'');coClick('uxgo','members');return}
  return o.apply(this,arguments)}}
// ---- where a pilot looks: the Overview's "Needs you", the dock's setup page, the HUD
{const o=uxAlerts;uxAlerts=function(P){const A=o.apply(this,arguments);try{if(MLON()&&!(typeof CMO_SW!=='undefined'&&CMO_SW)){const me=cmMe();
      for(const own of cmInvitesFor(me))A.unshift(['#f0b24a',`${esc(cmName(cmData()[own].inv[me].by))} invited you to join <b>${esc(cmCoName(own))}</b>`,'uxgo','members','Answer']);
      const n=mlUnread();if(n)A.unshift(['#7ab8ff',`✉ ${n} unread letter${n===1?'':'s'}`,'uxgo','mail','Read'])}}catch(e){console.error(e)}return A}}
function mlInvCard(){const me=cmMe(),L=cmInvitesFor(me);if(!L.length)return'';const mem=cmMemberOf(me),D=cmData();
  return`<div class="h3" style="margin:0 0 6px">Invites for you</div>`+L.map(o=>`<div class="uxgoal" style="margin:0 0 8px"><span style="flex:1"><b>${esc(cmCoName(o))}</b> · owner ${esc(cmName(o))} · invited by ${esc(cmName(D[o].inv[me].by))} ${cmAgo(D[o].inv[me].t)} ago<br><span class="note" style="margin:0">Join as a member, or set up a company of your own below (you can do both).</span></span><button class="btn sm pri" type="button" data-co="mlinv" data-arg="${esc('accept|'+o)}"${mem?' disabled':''}>Accept</button> <button class="btn sm" type="button" data-co="mlinv" data-arg="${esc('decline|'+o)}">Decline</button></div>`).join('')+'<div style="height:8px"></div>'}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(MLON()&&dockTab==='dcomp'&&!(typeof ctoFunded==='function'&&ctoFunded())){const b=$('dcoBody');
      if(b&&!b.querySelector('[data-co="mlinv"]')){const h=mlInvCard();if(h)b.insertAdjacentHTML('afterbegin',h)}}}catch(e){console.error(e)}return r},'1811_mail');}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const el=$('hChips');if(el){const old=el.querySelector('.mlchip');const n=MLON()?mlUnread():0;
    if(!n){if(old)old.remove()}else{const t=`✉ ${n} unread`;let b=old;if(!b){b=document.createElement('button');b.type='button';b.className='chip good mlchip';b.style.cssText='pointer-events:auto;cursor:pointer;font:inherit';
        b.title='Open your mail (Company screen → Mail)';b.addEventListener('click',e=>{e.stopPropagation();try{MLS.view='inbox';coClick('uxgo','mail')}catch(x){console.error(x)}})}
      if(b.textContent!==t)b.textContent=t;if(b.parentNode!==el)el.appendChild(b)}}}catch(e){}return r},'1811_mail');
