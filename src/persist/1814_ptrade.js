//@src persist/1814_ptrade.js
// ============================================================ Trading between pilots (Matt, 20 Dec 2026; persistent galaxy only)
// Matt: "Also need to implement the ability to trade with pilots." He chose "Together, credits anywhere": goods and parts change
// hands only when both pilots are together (so a ship still carries them, and the economy rule holds); credits can be sent to
// any pilot from anywhere.
//  - Company screen (0) → Trade. "Trade with a pilot" lists the other pilots online, each with Trade (or why not: another system,
//    how far away, not docked with you). A trade window opens for both: each pilot puts up credits and goods from their hold, and
//    from their vault while docked at a station or outpost (raw ore, goods, parts, systems, munitions: whatever they carry).
//  - Both press Accept. Any change to either offer takes both accepts back, so nobody is caught by a last-second swap. When the
//    second pilot accepts, the server checks again (still together, still holding it all, room for it) and swaps everything in
//    one tick. Goods go into the receiver's hold, and while docked at a vault what doesn't fit goes to the vault there; in space
//    the receiver needs the room in their hold.
//  - Together: both docked at the same place (the same station, outpost or colony), or both in flight in the same system within
//    PTX.reach metres of each other. Up to PTX.max open trades a pilot; a trade ends when either pilot cancels, goes offline or
//    retires.
//  - Send credits: to any pilot of the galaxy (online or not), from anywhere. Credits move exactly from one pilot to the other.
// The server holds the trades (in memory: a restart closes them, nothing has moved until both accept). A guest sends
// {t:'ptrd',op,...}; the server answers {t:'ptrr'} and sends each pilot in a trade their own view {t:'ptst'}. Goods and credits
// only move between the two pilots, so the ledger stays exact.
const PTX={on:true,reach:500,max:3,view:2500};
let PTX_TR={},PTX_SEQ=1,PTX_V={tr:[],pl:[],t:0},PTX_ASK=0,ptErr='';
const PTXON=()=>!!(PTX.on&&S&&S.glen==='persist'&&!S.unb&&!S.training);
function ptdName(pid){return cmName(pid)}
function ptIName(k){return ITEMS[k]?ITEMS[k].name:String(k)}
function ptMass(k){try{return ITEMS[k]?mass(k):0}catch(e){return 0}}
function ptOnline(pid){if(!pid)return false;if(NET.host){if(pid===NET.me)return!cmIsSrv(pid);return Object.values(MP.cl).some(c=>c&&c.ready&&c.pid===pid)}return cmOnline(pid)}
// a pilot who can trade: a live pilot of the galaxy who isn't the galaxy server's own pilot
function ptReal(pid){return!!pid&&cmLive(pid)&&!cmIsSrv(pid)}
function ptPeers(){const L=[];if(NET.host&&!cmIsSrv(NET.me)&&S.player&&!S.player.retired)L.push(NET.me);for(const k in S.pilots||{})if(k!==NET.me&&ptReal(k))L.push(k);return[...new Set(L)]}
// where a pilot is docked: one key per dock (station, outpost, colony, rig …)
function ptPlace(P){if(!P||!P.docked)return null;if(P.docked==='col')return'col:'+P.colId;if(P.docked==='station')return'st:'+P.sector;return P.docked+':'+P.sector}
function ptEnt(pid){if(NET.host&&pid===NET.me)return LW&&LW.player||null;return MP.rp&&MP.rp[pid]||null}
// null when the two can swap goods, else why not
function ptWhy(a,b){const A=cmPil(a),B=cmPil(b);if(!A||!B)return'That pilot is gone.';if(!ptOnline(b))return'offline';if(!ptOnline(a))return'You are offline.';
  if(A.sector!==B.sector)return`in ${DEF[B.sector]?DEF[B.sector].name:'another system'}`;
  const pa=ptPlace(A),pb=ptPlace(B);if(pa||pb){if(pa===pb)return null;return pb?'docked elsewhere: dock where they are':'in flight: undock and come alongside, or both dock at one place'}
  const ea=ptEnt(a),eb=ptEnt(b),x1=ea?ea.x:A.x||0,z1=ea?ea.z:A.z||0,y1=ea?ea.y:A.y||0,x2=eb?eb.x:B.x||0,z2=eb?eb.z:B.z||0,y2=eb?eb.y:B.y||0;
  const d=Math.hypot(x1-x2,y1-y2,z1-z2);return d<=PTX.reach?null:`${d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'} away: come within ${PTX.reach} m`}
// what a pilot can put up from where they are: their hold, and the vault while docked at it
function ptVaultHere(P){try{const k=vaultKey(P);return!!k&&P.vaultAt===k&&!!P.vault}catch(e){return false}}
function ptSrcs(P){const L=[P.cargo=P.cargo||{}];if(ptVaultHere(P))L.push(P.vault);return L}
function ptHave(P){const o={},S2=ptSrcs(P);for(const s of S2)for(const k in s){const n=Math.floor(s[k]||0);if(n>0)o[k]=(o[k]||0)+n}return o}
function ptCap(P){try{return(fitStats(P).cargo)||0}catch(e){return 0}}
function ptTell(pid,t,c){try{if(!pid)return;if(NET.host&&pid===NET.me){feed(t,c||'good');return}netMsg(pid,'feed',t,c||'good')}catch(e){}}
function ptOf(pid){return Object.values(PTX_TR).filter(T=>T.a===pid||T.b===pid)}
function ptOther(T,pid){return T.a===pid?T.b:T.a}
function ptFind(id,pid){const T=PTX_TR[id];return T&&(T.a===pid||T.b===pid)?T:null}
function ptClean(){for(const id of Object.keys(PTX_TR)){const T=PTX_TR[id];for(const p of[T.a,T.b])if(!ptReal(p)||!ptOnline(p)){delete PTX_TR[id];ptTell(ptOther(T,p),`Your trade with ${ptdName(p)} closed: they ${ptReal(p)?'went offline':'are gone'}.`,'bad');ptPush([ptOther(T,p)]);break}}}
function ptUnok(T){T.ok={}}
// ---- the swap, on the host, when both have accepted
function ptSwap(T){const why=ptWhy(T.a,T.b);if(why)return`You two must be together to swap goods (${T.b?ptdName(T.b):''} is ${why}).`;
  const A=cmPil(T.a),B=cmPil(T.b),oa=T.o[T.a],ob=T.o[T.b];
  for(const[p,P,o]of[[T.a,A,oa],[T.b,B,ob]]){if((o.cr||0)>Math.floor(P.credits||0))return`${ptdName(p)} has no longer got ${fmt(o.cr)} cr.`;const H=ptHave(P);for(const k in o.g)if((H[k]||0)<o.g[k])return`${ptdName(p)} no longer has ${fmt(o.g[k])} ${ptIName(k)}.`}
  // room: what comes in minus what goes out of the hold, unless the receiver is docked at a vault (it takes the rest)
  const room=(P,inc,out)=>{if(ptVaultHere(P))return true;let mi=0,mo=0;for(const k in inc)mi+=ptMass(k)*inc[k];for(const k in out)mo+=ptMass(k)*Math.min(out[k],Math.floor((P.cargo||{})[k]||0));return invMass(P.cargo||{})-mo+mi<=ptCap(P)+1e-6};
  if(!room(A,ob.g,oa.g))return`${ptdName(T.a)}'s hold has no room for it all.`;if(!room(B,oa.g,ob.g))return`${ptdName(T.b)}'s hold has no room for it all.`;
  const take=(P,g)=>{const got={};for(const k in g){let n=g[k];for(const s of ptSrcs(P)){if(n<=0)break;n-=inv.take(s,k,n)}got[k]=g[k]-n}return got};
  const put=(P,g)=>{const cap=ptCap(P);for(const k in g){let n=g[k];const m=ptMass(k);const fit=m>0?Math.max(0,Math.floor((cap-invMass(P.cargo))/m+1e-9)):n;const h=Math.min(n,fit);if(h>0)inv.add(P.cargo,k,h);n-=h;if(n>0){if(ptVaultHere(P))inv.add(P.vault,k,n);else inv.add(P.cargo,k,n)}}};
  const ga=take(A,oa.g),gb=take(B,ob.g);put(A,gb);put(B,ga);
  const ca=Math.min(oa.cr||0,Math.floor(A.credits)),cb=Math.min(ob.cr||0,Math.floor(B.credits));A.credits-=ca;B.credits+=ca;B.credits-=cb;A.credits+=cb;
  for(const[p,P]of[[T.a,A],[T.b,B]])try{runAs(p,()=>stEv(S.player,'ptrade'))}catch(e){}
  const line=(o,g)=>[o.cr?fmt(o.cr)+' cr':'',...Object.keys(g).map(k=>`${fmt(g[k])} ${ptIName(k)}`)].filter(Boolean).join(', ')||'nothing';
  delete PTX_TR[T.id];
  ptTell(T.a,`✓ Trade with ${ptdName(T.b)} done: you gave ${line(oa,ga)} and got ${line(ob,gb)}.`);ptTell(T.b,`✓ Trade with ${ptdName(T.a)} done: you gave ${line(ob,gb)} and got ${line(oa,ga)}.`);
  return`✓ Trade done.`}
// ---- every change runs here, on the host, as pilot `pid`; returns the line to show them
function ptOp(pid,op,x,y,z){if(!PTXON())return'Trading between pilots is for the persistent galaxy.';if(!ptReal(pid))return'You can\'t trade.';ptClean();x=x==null?'':String(x);
  if(op==='view')return'';
  if(op==='send'){const to=x,n=Math.floor(+y||0),P=cmPil(pid),Q=cmPil(to);if(to===pid)return'That is you.';if(!ptReal(to)||!Q)return'That pilot is not in this galaxy.';
    if(!(n>=1))return'Choose how many credits to send.';if(Math.floor(P.credits||0)<n)return`You have only ${fmt(Math.floor(P.credits||0))} cr.`;
    P.credits-=n;Q.credits=(Q.credits||0)+n;try{runAs(pid,()=>stEv(S.player,'ptsend'))}catch(e){}
    ptTell(to,`${ptdName(pid)} sent you ${fmt(n)} cr.`);return`✓ Sent ${fmt(n)} cr to ${ptdName(to)}.`}
  if(op==='open'){const to=x;if(to===pid)return'That is you.';if(!ptReal(to))return'That pilot is not in this galaxy.';const why=ptWhy(pid,to);if(why)return`${ptdName(to)} is ${why}.`;
    const old=Object.values(PTX_TR).find(T=>(T.a===pid&&T.b===to)||(T.a===to&&T.b===pid));if(old)return`You already have a trade open with ${ptdName(to)}.`;
    if(ptOf(pid).length>=PTX.max)return`You have ${PTX.max} trades open: finish or cancel one first.`;if(ptOf(to).length>=PTX.max)return`${ptdName(to)} has ${PTX.max} trades open.`;
    const id='t'+(PTX_SEQ++);PTX_TR[id]={id,a:pid,b:to,o:{[pid]:{cr:0,g:{}},[to]:{cr:0,g:{}}},ok:{},t:S.T};
    ptTell(to,`${ptdName(pid)} wants to trade with you: Company screen (0) → Trade.`);ptPush([to]);return`Trade opened with ${ptdName(to)}: put up your side and press Accept.`}
  const T=ptFind(x,pid);if(!T)return'That trade is closed.';const other=ptOther(T,pid),mine=T.o[pid],P=cmPil(pid);
  if(op==='cancel'){delete PTX_TR[T.id];ptTell(other,`${ptdName(pid)} cancelled your trade.`,'bad');ptPush([other]);return'Trade cancelled.'}
  if(op==='cr'){const n=Math.max(0,Math.floor(+y||0));if(n>Math.floor(P.credits||0))return`You have only ${fmt(Math.floor(P.credits||0))} cr.`;if(n===(mine.cr||0))return'';mine.cr=n;ptUnok(T);ptPush([other]);return n?`You offer ${fmt(n)} cr.`:'No credits in your offer.'}
  if(op==='add'){const k=y,H=ptHave(P);let n=Math.floor(+z||0);if(!H[k])return`You have no ${ptIName(k)} here.`;if(!(n>=1))return'Choose how many.';
    n=Math.min(n,H[k]-(mine.g[k]||0));if(n<1)return`All your ${ptIName(k)} is in the offer already.`;mine.g[k]=(mine.g[k]||0)+n;ptUnok(T);ptPush([other]);return`Added ${fmt(n)} ${ptIName(k)}.`}
  if(op==='rem'){const k=y;if(!mine.g[k])return'';delete mine.g[k];ptUnok(T);ptPush([other]);return`Took ${ptIName(k)} out of your offer.`}
  if(op==='ok'){if(!(mine.cr||0)&&!Object.keys(mine.g).length&&!(T.o[other].cr||0)&&!Object.keys(T.o[other].g).length)return'Nothing is on the table yet.';
    T.ok[pid]=true;if(T.ok[other]){const r=ptSwap(T);if(!r.startsWith('✓')){ptUnok(T);ptTell(other,`Trade with ${ptdName(pid)} held: ${r}`,'bad')}ptPush([other]);return r}
    ptTell(other,`${ptdName(pid)} accepted your trade: press Accept to swap.`);ptPush([other]);return'Accepted: waiting for '+ptdName(other)+'.'}
  if(op==='unok'){delete T.ok[pid];ptPush([other]);return'Accept taken back.'}
  return'Nothing to do.'}
// ---- what one pilot sees: their trades, and the pilots they could trade with
function ptViewFor(pid){const P=cmPil(pid);
  const tr=ptOf(pid).map(T=>{const o=ptOther(T,pid);return{id:T.id,with:o,name:ptdName(o),mine:T.o[pid],theirs:T.o[o],ok:!!T.ok[pid],tok:!!T.ok[o],why:ptWhy(pid,o),opener:T.a===pid}});
  const pl=ptPeers().filter(k=>k!==pid).map(k=>({pid:k,name:ptdName(k),on:ptOnline(k),why:ptOnline(k)?ptWhy(pid,k):'offline'}));
  return{tr,pl,vault:P?ptVaultHere(P):false,t:Date.now()}}
function ptPush(pids){if(!NET.host)return;for(const p of pids){if(!p)continue;try{if(p===NET.me){PTX_V=ptViewFor(p);if(typeof renderCompany==='function')renderCompany();continue}
  const c=Object.values(MP.cl).find(x=>x.pid===p&&x.ready);if(c)send(c.L,{t:'ptst',d:ptViewFor(p)})}catch(e){console.error(e)}}}
function ptSend(op,x,y,z){const a=[x,y,z].map(v=>v==null?'':String(v));if(NET.cl){netSend({t:'ptrd',op,x:a[0],y:a[1],z:a[2]});if(op!=='view'){ptErr='Working…';renderCompany()}return}
  const me=cmMe(),r=ptOp(me,op,a[0],a[1],a[2]);if(op!=='view'||r)ptErr=r||'';PTX_V=ptViewFor(me);renderCompany()}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='ptrd'&&NET.host){try{const c=MP.cl[L.peer];if(c&&c.ready&&c.pid&&S&&S.pilots&&S.pilots[c.pid]){
      const r=ptOp(c.pid,String(m.op||''),m.x,m.y,m.z);if(m.op!=='view'||r)send(L,{t:'ptrr',err:String(r||'')});send(L,{t:'ptst',d:ptViewFor(c.pid)})}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&(m.t==='ptst'||m.t==='ptrr')){try{if(m.t==='ptst')PTX_V=m.d||{tr:[],pl:[]};if(m.t==='ptrr')ptErr=m.err||'';renderCompany()}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// ---- the screen: Company → Trade
const PTX_INP='width:76px;padding:3px 4px;margin-right:4px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;font:inherit';
function ptBtn(op,x,y,z,t,pri,dis,ttl){return`<button class="btn sm${pri?' pri':''}" type="button" data-co="ptd" data-arg="${esc([op,x,y,z].map(v=>v==null?'':v).join('|'))}"${dis?' disabled':''}${ttl?` title="${esc(ttl)}"`:''}>${t}</button>`}
function ptOfferHtml(o,edit,id){const ks=Object.keys(o.g||{});let h=`<div class="num" style="margin:4px 0"><b>${fmt(o.cr||0)}</b> cr</div>`;
  if(!ks.length)h+=`<div class="note">No goods.</div>`;
  else h+=ks.map(k=>`<div style="display:flex;align-items:center;gap:6px;margin:2px 0">${gIcon(k,16)} <span style="flex:1">${fmt(o.g[k])} ${esc(ptIName(k))}</span>${edit?ptBtn('rem',id,k,'','Remove'):''}</div>`).join('');return h}
function ptTradeHtml(T,P){const H=ptHave(P),lock=T.ok;let h=`<div class="card" style="border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:10px;margin:0 0 12px">`;
  h+=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">${cmDot(T.with)}<b style="flex:1">Trade with ${esc(T.name)}</b>${ptBtn('cancel',T.id,'','','Cancel trade')}</div>`;
  h+=T.why?`<div class="note" style="color:#f0b24a;margin-bottom:6px">Goods swap only when you two are together: ${esc(T.name)} is ${esc(T.why)}. Credits in the offer swap with the goods.</div>`:`<div class="note" style="margin-bottom:6px">You are together: the swap can go ahead once you both accept.</div>`;
  h+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div><div class="lab">You give${T.ok?' · <span style="color:#7ad9a7">accepted</span>':''}</div>${ptOfferHtml(T.mine,true,T.id)}</div>`+
    `<div><div class="lab">${esc(T.name)} gives${T.tok?' · <span style="color:#7ad9a7">accepted</span>':''}</div>${ptOfferHtml(T.theirs,false,T.id)}</div></div>`;
  h+=`<div class="act" style="margin-top:8px;flex-wrap:wrap"><span class="note" style="margin-right:6px">Credits to give</span><input type="number" class="fabq" data-ptcr="${T.id}" min="0" max="${Math.floor(P.credits||0)}" value="${T.mine.cr||0}" style="${PTX_INP}" aria-label="Credits to give">${ptBtn('cr',T.id,'','','Set')}</div>`;
  const ks=Object.keys(H).filter(k=>H[k]-(T.mine.g[k]||0)>0).sort((x,y)=>ptIName(x).localeCompare(ptIName(y)));
  if(ks.length){h+=`<div class="lab" style="margin-top:8px">Add from your hold${PTX_V.vault?' and this vault':''}</div><div class="tblw" style="max-height:220px;overflow:auto"><table class="t"><tbody>`;
    for(const k of ks){const left=H[k]-(T.mine.g[k]||0);h+=`<tr><td class="iname">${gIcon(k,16)} ${esc(ptIName(k))}</td><td class="r num">${fmt(left)}</td><td style="white-space:nowrap"><input type="number" class="fabq" data-ptq="${T.id}:${esc(k)}" min="1" max="${left}" value="${left}" style="${PTX_INP}" aria-label="How many ${esc(ptIName(k))}">${ptBtn('add',T.id,k,'','Add')}</td></tr>`}
    h+=`</tbody></table></div>`}else h+=`<div class="note" style="margin-top:8px">Nothing in your hold${PTX_V.vault?' or this vault':''} to add.</div>`;
  h+=`<div class="act" style="margin-top:10px">${T.ok?ptBtn('unok',T.id,'','','Take back accept'):ptBtn('ok',T.id,'','',T.tok?'Accept and swap':'Accept',true,!!T.why&&T.tok,T.why?'You must be together for the swap':'')}<span class="note" style="margin-left:8px">${T.ok&&!T.tok?`Waiting for ${esc(T.name)} to accept.`:!T.ok&&T.tok?`${esc(T.name)} has accepted.`:'Any change to either side takes both accepts back.'}</span></div>`;
  return h+`</div>`}
function ptHtml(P){const V=PTX_V||{tr:[],pl:[]};let h=`<p class="note" style="margin:0 0 10px">Trade goods, parts, systems and credits with other pilots. Goods change hands only when you are together: docked at the same place, or in flight within ${PTX.reach} m in the same system. Credits you can send to any pilot from anywhere.</p>`;
  h+=(V.tr||[]).map(T=>ptTradeHtml(T,P)).join('');
  const pl=(V.pl||[]).filter(x=>x.on);
  h+=`<div class="lab" style="margin-top:6px">Trade with a pilot</div>`;
  h+=pl.length?`<div class="tblw"><table class="t"><tbody>${pl.map(x=>{const open=(V.tr||[]).some(T=>T.with===x.pid);return`<tr><td>${cmDot(x.pid)} ${esc(x.name)}</td><td class="note">${x.why?esc(x.why):'together: you can trade'}</td><td>${open?'<span class="note">trade open</span>':ptBtn('open',x.pid,'','','Trade',!x.why,!!x.why)}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="note">No other pilots are online.</div>`;
  const all=V.pl||[];
  h+=`<div class="lab" style="margin-top:14px">Send credits</div>`;
  if(all.length)h+=`<div class="act" style="flex-wrap:wrap"><select data-ptto="1" style="${PTX_INP};width:auto" aria-label="Pilot to send credits to">${all.map(x=>`<option value="${esc(x.pid)}">${esc(x.name)}${x.on?'':' (offline)'}</option>`).join('')}</select><input type="number" class="fabq" data-ptsend="1" min="1" max="${Math.floor(P.credits||0)}" value="1000" style="${PTX_INP}" aria-label="Credits to send">${ptBtn('send','','','','Send')}<span class="note" style="margin-left:6px">You have ${fmt(Math.floor(P.credits||0))} cr. Sent at once, wherever they are.</span></div>`;
  else h+=`<div class="note">No other pilots in this galaxy.</div>`;
  return h}
// ---- wire it into the Company screen's sections, after Members
{const i=UX_SECS.findIndex(x=>x[0]==='identity');UX_SECS.splice(i<0?UX_SECS.length:i,0,['ptrade','Trade']);UX_TAB2SEC.ptrade=['ptrade']}
{const o=uxTabFor;uxTabFor=function(sec){return sec==='ptrade'?'ptrade':o.apply(this,arguments)}}
// the screen keeps what you type (1505_formkeep.js runs inside this layer, so it would prune these boxes before they are drawn:
// keep their typed values over the inner rebuild and put them back after), and it isn't redrawn while you type or hold a button
function ptHold(el){try{const a=document.activeElement;if(a&&el.contains(a)&&a.matches('input,select,textarea'))return true;return typeof fkBusy==='function'&&!fkUser()&&fkBusy(el)}catch(e){return false}}
{const o=renderCompany;renderCompany=function(){const K0=typeof FK!=='undefined'&&coSec==='ptrade'?[...FK.e].filter(([k])=>/:pt(send|q|cr|to)=/.test(k)):[];const r=o.apply(this,arguments);try{const el=$('company');if(el&&!el.hidden&&S&&S.player&&!S.unb){
      const tb=$('coTabs')&&$('coTabs').querySelector('button[data-arg="ptrade"]'),n=PTXON()?(PTX_V.tr||[]).length:0;
      if(tb&&!PTXON())tb.remove();else if(tb&&n)tb.textContent=`Trade · ${n}`;
      if(PTXON()&&coSec==='ptrade'){if(Date.now()-PTX_ASK>PTX.view){PTX_ASK=Date.now();setTimeout(()=>{try{ptSend('view')}catch(e){}},0)}
        if(!ptHold(el)||!$('coBody').querySelector('[data-ptto],[data-ptq],[data-ptcr]')){$('coBody').innerHTML=ptHtml(S.player);
          for(const[k,E]of K0)if(!FK.e.has(k))FK.e.set(k,E);if(typeof fkRestore==='function')fkRestore(el)}$('coErr').textContent=ptErr||coErr||''}
      else if(!PTXON()&&coSec==='ptrade'){coSec='overview';coTab=uxTabFor(coSec);coUxTab=coTab;renderCompany()}}}catch(e){console.error(e)}return r}}
{const o=coClick;coClick=function(act,arg){if(act==='ptd'){ptErr='';const[op,x,y,z]=String(arg).split('|');const el=$('company');let a=x,b=y,c=z;
    if(op==='cr'){const i=el&&el.querySelector(`[data-ptcr="${x}"]`);b=i?i.value:0}
    if(op==='add'){const i=el&&[...el.querySelectorAll('[data-ptq]')].find(e=>e.dataset.ptq===x+':'+y);c=i?i.value:1}
    if(op==='send'){const s=el&&el.querySelector('[data-ptto]'),i=el&&el.querySelector('[data-ptsend]');a=s?s.value:'';b=i?i.value:0}
    ptSend(op,a,b,c);return}return o.apply(this,arguments)}}
// trades whose pilot went offline close as soon as anyone looks or acts, and when a pilot joins
{const o=hJoin;hJoin=function(c){const r=o.apply(this,arguments);try{if(PTXON())ptClean()}catch(e){console.error(e)}return r}}
// the storyline: Act I, where a pilot first meets other pilots (counts once; not needed while you are alone in the galaxy)
function ptAlone(P){const me=pkeyOf(P);return!ptPeers().some(k=>k!==me)}
try{const A1=ACTS.find(a=>a.n===1);if(A1&&!A1.steps.some(x=>x[0]==='i_ptrade'))A1.steps.push(['i_ptrade','Trade with another pilot, or send one credits (Company → Trade)',300,P=>stCt(P,'ptrade')+stCt(P,'ptsend')>=1?true:ptAlone(P)?'na':false]);
  A2_HOW.i_ptrade=P=>[`Open the Company screen (0) → Trade. To swap goods, dock where another pilot is docked (or fly within ${PTX.reach} m of them), press Trade by their name, put up your side and both press Accept. Or send any pilot credits from anywhere.`,''];}catch(e){console.error(e)}
