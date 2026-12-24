// ============================================================ Training leads into the story (Matt, 23 Dec 2026)
// "Make sure the training takes people to the story afterwards. Smooth transition into progression." Persistent copy only.
// What stood in the way:
//  - Finishing a course pays 600 XP (Pilot level 2, where the story opens), but it went into this browser's own record, and the
//    galaxy server never reads that (903_master.js). A trained pilot joined at level 1 with the story shut.
//  - The end of a course said only "Exit training", which reloaded the bare start screen.
//  - The Training menu led with "Guided start", which runs only for a solo pilot or a host, so never on the server.
//  - The story box on the HUD and the story card in the journal were drawn only where pxLive() holds: never for a guest, and on
//    the server every pilot is a guest. An act's banner was the host's own pilot's too.
// Now:
//  1. A finished section offers the next one (it starts at once) and "Start the story", which lands on the start screen with the
//     same callsign, freeport and ship, a card from Varga, and Launch joining the galaxy server.
//  2. A trained pilot's game tells the server so ({t:'trdone'}); the server pays the Training XP once per pilot (cnt.trained).
//  3. The story box and the journal's story card show for every pilot; act banners reach guests; a story message that comes
//     while docked waits until you launch (the box is a flight box) and shows on the Overview meanwhile.
//  (4 was taken off the Overview on 24 Dec 2026, 2084_overview2.js: the Pilot page has the story.)
//  4. The dock's Overview opens with a story card: the act, its next step with how to do it, and a button to it; between acts,
//     how far the next one is. Its header folds it, with the HUD box's own fold.
const TRS={key:'dgplanetfall.school',go:'dgplanetfall.fromschool',ask:0,every:8000,live:0,radar:206};
// ---- what this browser has finished
function trsRec(){try{return Object.assign({sec:{}},JSON.parse(localStorage.getItem(TRS.key)||'{}')||{})}catch(e){return{sec:{}}}}
function trsMark(k){const r=trsRec();if(r.sec[k])return;r.sec[k]=1;try{localStorage.setItem(TRS.key,JSON.stringify(r))}catch(e){}}
function trsTrained(name){if(Object.keys(trsRec().sec).length)return true;try{const r=name&&legPeek(name);return!!(r&&r.px&&r.px.cnt&&r.px.cnt.trained)}catch(e){return false}}
function trsNext(){const d=trsRec().sec;return BT_SECTIONS.find(s=>!s.soon&&!d[s.k])||null}
// ---- the end of a section
function trsDoneHtml(T){const sec=BT_SECTIONS.find(s=>s.k===T.track),nx=trsNext(),b=(k,t,p)=>`<button type="button" class="btn sm${p?' pri':''}" data-trs="${k}">${esc(t)}</button>`;
  return`<div class="trh"><b>${nx?'Section complete':'Flight school complete'}</b></div><div class="trs"><b>${esc(sec?sec.les:'Training')}: done.</b> `
    +(nx?`Fly the next section, or go to the live galaxy now: finishing a section makes a new pilot level 2 there, which opens the story.`:`You know the basics. Your pilot's story is waiting in the live galaxy.`)
    +`<br><br><i>Ines Varga, Freeport Compact: "The gates are failing, and I need pilots who keep flying. Come and find me when you're ready."</i></div><div class="trb">${nx?b('next:'+nx.k,'Next: '+nx.name,1):''}${b('story','Start the story',!nx)}</div>`}
{const o=trainTick;trainTick=function(){const r=o.apply(this,arguments);try{const T=S&&S.training,el=$('train');if(!T||!el)return r;if(trCur()){el._trs='';return r}
    if(BT_SECTIONS.some(s=>s.k===T.track)&&T.done.length)trsMark(T.track);const h=trsDoneHtml(T);if(el._trs!==h){el._trs=h;el.innerHTML=h}}catch(e){console.error(e)}return r}}
function trsStart(k){if(W)exitSector();WORLDS={};LW=null;W=null;S=null;running=false;apOn=false;JTRACK=null;for(const c in keys)keys[c]=false;$('dock').hidden=true;$('map').hidden=true;$('train')._trs='';trainStart(k)}
function trsGo(){try{sessionStorage.setItem(TRS.go,JSON.stringify({port:selPort,role:selRole,cls:selCls}))}catch(e){}location.reload()}
$('train').addEventListener('click',e=>{const b=e.target.closest('[data-trs]');if(!b||!S||!S.training)return;const k=b.dataset.trs;if(k==='story')trsGo();else if(k.startsWith('next:'))trsStart(k.slice(5))});
// the last lesson's closing words point at the story
try{const L=TRAIN.find(t=>t.t==='Outfitting'),s=L&&L.steps[L.steps.length-1];if(s)s.x=()=>`<b>That's outfitting, and the basics.</b> You can fly, fight, mine, trade, take jobs and fit your ship. Everything beyond this, from companies and bases to planets and the powers' wars, the story takes you through in the live galaxy, one step at a time.`}catch(e){console.error(e)}
// ---- the Training menu: what's done, what's next, and the way into the story (the guided start can't run on the server)
trPickHtml=function(){const d=trsRec().sec,nx=trsNext(),any=Object.keys(d).length;
  return`<div class="trh2">Flight school</div><p>Six short sections in a private practice galaxy. Finish any one and a new pilot joins the live galaxy at Pilot level 2, where the story opens. The other sections are here whenever you want them.</p><div class="trbs" style="flex-direction:column;align-items:stretch">`
    +BT_SECTIONS.filter(s=>!s.soon).map(s=>`<button class="btn ${s===nx?'pri':''}" type="button" data-trk="${s.k}" title="${esc(s.blurb||'')}">${d[s.k]?'✓ ':''}${esc(s.name)}</button>`).join('')
    +(any?`<button class="btn ${nx?'':'pri'}" type="button" data-trk="story">Start the story in the live galaxy</button>`:'')+`<button class="btn" type="button" data-trk="x">Close</button></div>`};
{const o=trainStart;trainStart=function(k){if(k==='story'){$('trPick').hidden=true;trsCard(true);return}return o.apply(this,arguments)}}
// ---- the start screen after training: the picks kept, and Varga's card above Launch
function trsBack(){let g=null;try{g=JSON.parse(sessionStorage.getItem(TRS.go)||'null');sessionStorage.removeItem(TRS.go)}catch(e){}return g}
function trsCard(on){let el=$('trsCard');if(!on){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='trsCard';el.className='trpick';const f=document.querySelector('#start .startfoot');f.insertBefore(el,f.firstChild)}
  let old=false;try{old=!!(mpSlug(nsCode())&&localStorage.getItem(SAVE_KEY.split('.')[0]+'.tok.'+mpSlug(nsCode())))}catch(e){}
  const code=!!mpSlug(nsCode()),name=cleanCall($('mpName').value).length>=2;
  el.innerHTML=`<div class="trh2">Next: the story</div><p style="margin:0">Ines Varga: "You can fly. Good. The gates are failing, and the Compact needs pilots who keep flying."</p><p style="margin:6px 0 0"><b>${!code?'Open the galaxy server\'s invite link to join, then the story starts.':!name?'Choose a callsign, then press Join Galaxy.':old?'Press Join Galaxy to go back to your pilot: the story carries on from there.':'Check your freeport and role, then press Join Galaxy: the story starts at the dock.'}</b></p>`;
  el.hidden=false;if(code&&!name)try{$('mpName').focus()}catch(e){}}
$('mpName').addEventListener('input',()=>{const el=$('trsCard');if(el&&!el.hidden){trsCard(true)}});
{const o=showStart;showStart=function(){const g=trsBack();if(g){if(START_PORTS[g.port])selPort=g.port;if(ROLES[g.role])selRole=g.role;if(START_HULLS.includes(g.cls))selCls=g.cls}
  const r=o.apply(this,arguments);try{if(trsTrained(cleanCall($('mpName').value)))$('bTrain').classList.remove('fresh');if(g)trsCard(true)}catch(e){console.error(e)}return r}}
// ---- the server pays the Training XP, once per pilot
function trsAsk(){const P=S&&S.player;if(!NET.cl||!running||!P||!P.px||S.training||!MP.host||!MP.host.open)return;const n=performance.now();if(n<TRS.ask)return;TRS.ask=n+TRS.every;
  if(P.px.cnt&&P.px.cnt.trained)return;if(trsTrained(P.name))netSend({t:'trdone'})}
function trsPay(P){const X=pxOf(P);if(X.cnt.trained)return false;pxCnt(P,'trained');xpAdd(P,PXC.train,'Training finished');pxEarn(P,'first');return true}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='trdone'&&!NET.cl){try{const c=MP.cl[L.peer],P=c&&c.ready&&S&&S.pilots&&S.pilots[c.pid];if(P&&!P.retired)runAs(c.pid,()=>trsPay(P))}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// ---- the story box and the journal's story card, for a guest too
{const o=pxLive;pxLive=function(){return TRS.live&&S&&!S.training?true:o.apply(this,arguments)}}
function trsLive(f,self,args){if(!NET.cl)return f.apply(self,args);TRS.live++;try{return f.apply(self,args)}finally{TRS.live--}}
// (a guest's box, new to the server's pilots, stays clear of the radar: the first two or three steps, the rest on the Pilot page)
{const o=sttHtml;sttHtml=function(P){const h=trsLive(o,this,arguments);if(!NET.cl||!h)return h;try{const d=document.createElement('div');d.innerHTML=h;const L=[...d.querySelectorAll('.stt-s')],R=[...d.querySelectorAll('.stt-r')],at=R.length?h.lastIndexOf('stt-r">Steps'):-1;
    const n0=at>=0?(h.slice(0,at).match(/class="stt-s"/g)||[]).length:0,steps=L.slice(n0),keep=sttNotes()?1:n0?2:3;if(steps.length<=keep)return h;
    steps.slice(keep).forEach(e=>e.remove());const m=document.createElement('div');m.className='stt-s ok';m.innerHTML=`<span>+ ${steps.length-keep} more on the Pilot page</span>`;d.querySelector('.stt-b').appendChild(m);return d.innerHTML}catch(e){return h}}}
{const o=jrStoryNow;jrStoryNow=function(){return trsLive(o,this,arguments)}}
// and never runs under the radar: with news and messages above it, steps give way from the last up, then all but its header
{const o=sttPos;sttPos=function(){const r=o.apply(this,arguments);try{const el=$('hStory');if(!NET.cl||!el||el.hidden||innerWidth<=640)return r;const top=el.getBoundingClientRect().top,key=sttH.length+'|'+Math.round(top)+'|'+innerHeight+'|'+STTN.length;if(el._trk===key)return r;el._trk=key;
    const L=[...el.querySelectorAll('.stt-b>*')],B=el.querySelector('.stt-b'),max=innerHeight-TRS.radar;for(const e of L)e.style.display='';if(B)B.style.display='';
    for(let i=L.length-1;i>=0&&el.getBoundingClientRect().bottom>max;i--)L[i].style.display='none';if(B&&L.length&&L.every(e=>e.style.display==='none'))B.style.display='none'}catch(e){}return r}}
// act banners for a guest: opened, and complete
{const o=stSay;stSay=function(P,msg){const r=o.apply(this,arguments);try{if(!pxLocal(P)){const k=pkeyOf(P),t=String(msg),a=/^★ Story · Act (\w+): (.+?) opens\./.exec(t),b=/^★ Act (\w+) complete: (.+?)\. /.exec(t);if((a||b)&&!isMe(k))netMsg(k,'stact',a?'o':'c',(a||b)[1],(a||b)[2])}}catch(e){}return r}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='msg'&&m.k==='stact'){const[k,n,name]=m.a||[],A=ACTS.find(A=>roman(A.n)===n),op=k==='o';
    pxCelebrate({kind:'story',k1:op?`Story · Act ${n}`:`Act ${n} complete`,k2:String(name||''),k4:op?'Your next step is on the Pilot page when docked, and on your HUD in flight':(A&&A.next)||'The next act opens with your next Pilot levels'});return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// a story message that came while docked waits for the launch
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{trsAsk();if(S&&S.player&&S.player.docked){const n=performance.now();for(const x of STTN)x.t=n}}catch(e){}return r},'2045_trstory');
// ---- the Overview's story card
function trsCardHtml(P){if(!P||S.training||S.unb||!P.px)return'';const St=stOf(P),X=pxOf(P),A=stActs(P).find(A=>!St.acts[A.n]),fold=sttFold();
  const btn=(a,arg,t,p)=>`<button class="btn sm${p?' pri':''}" type="button" data-act="${a}" data-arg="${esc(arg)}">${esc(t)}</button>`;
  const wrap=(t,v,body,b)=>`<div class="rcard trs-card" style="margin:0 0 12px;border-left:3px solid #f0c850"><div class="rt" data-act="trsfold" style="cursor:pointer" title="${fold?'Show':'Hide'} the story card"><span>${t}</span><span class="rv">${v} · ${fold?'show':'hide'}</span></div>${fold?'':body+(b?`<div class="act">${b}</div>`:'')}</div>`;
  const job=(()=>{try{return!!myJobRows()}catch(e){return false}})(),jb=job?btn('tab','jobs','Open Jobs',1):btn('trsjob','','Show me a job',1);
  if(!A){const nx=ACTS.find(B=>X.plv<B.lv);if(!nx)return'';const un=!(X.cnt&&X.cnt.trained)&&X.plv<2;
    return wrap(`Story · Act ${roman(nx.n)} · ${esc(nx.name)}`,`opens at Pilot level ${nx.lv}`,`<div class="note" style="margin:0">You are level ${X.plv}, ${fmt(X.into)} of ${fmt(pxNeed(X.plv))} XP to the next. Paid jobs, new systems, first landings and kills all earn XP.${un?' Finishing a Training section (start screen) gets you to level 2 as well.':''}</div>`,jb)}
  const L=A.steps.filter(s=>!St.done[s[0]]&&!(St.na&&St.na[s[0]])),s=L[0];if(!s)return'';const nDone=A.steps.filter(x=>St.done[x[0]]&&!(St.na&&St.na[x[0]])).length,any=nDone>0,v=stStepVal(P,s);let how=['',''];try{if(A2_HOW[s[0]])how=A2_HOW[s[0]](P)}catch(e){}
  const scout=SCOUTS.includes(P.cls),b=s[0]==='i_job'?jb:s[0]==='i_scout'&&!scout?btn('tab','ship','Shipyard: get a Scout',1):s[0]==='i_intel'?btn('tab','jobs','Open Jobs',1):'';
  const nt=STTN.filter(x=>!/^★ Story · Act \w+: .+ opens\./.test(x.msg)).map(x=>`<div style="margin:0 0 6px;color:#bff0d6">${esc(x.msg.replace(/^[✓★✦]\s*/,''))}</div>`).join('');
  return wrap(`Story · Act ${roman(A.n)} · ${esc(A.name)}`,`${nDone} of ${nDone+L.length} done`,
    `${nt}${any?'':`<div class="note" style="margin:0 0 8px;max-width:none">${esc(A.brief)}</div>`}<div><span class="lab" style="margin:0 6px 0 0">Next step</span><b>${esc(s[1])}</b>${v.need?` · ${v.have} / ${v.need}`:''} <span class="amber">+${fmt(stXp(s[2]))} XP${s[4]?` · ${fmt(s[4])} cr`:''}</span></div>${how[0]?`<div class="note" style="margin:4px 0 0;max-width:none">${esc(how[0])}${how[1]?` <span style="color:#8fd0ff">${esc(how[1])}</span>`:''}</div>`:''}`,
    b+btn('tab','pilot',L.length>1?`All ${L.length} steps left`:'The whole story'))}
{const o=homeHtml;homeHtml=function(c,P){const h=o.apply(this,arguments);try{const Q=P||S.player;if(c&&c.kind==='station'&&Q===S.player&&typeof h==='string')return trsCardHtml(Q)+h}catch(e){console.error(e)}return h}}
// Act I's first step wants a delivery: a freeport request this pilot can fill now (enough of the goods sold here, for the hold and
// the credits they have) comes first, then one they can hand over here, then the nearest
function trsHaul(c,P){try{const L=jobsList(c,P,[P.cargo],!!(c.contracts||P.sworn),!!FACTIONS[P.sworn]).filter(j=>j.ty==='haul'&&!(j.bm||String(j.id).startsWith('bmr:'))&&!j.need&&!jobIsMine(j)&&j.payN>0),mk=c.market||{},hold=(shipStats(P.faction,P.cls,P.tiers,P)||{}).cargo||0;
    const r=j=>{const id=String(j.id);if(!id.startsWith('r:'))return j.ok?1:2;const k=(S.contracts||[]).find(k=>'r:'+k.id===id);if(!k)return 2;const n=jobMin(k);return(mk[k.item]||0)>=n&&n*mass(k.item)<=hold&&n*baseValue(k.item)*1.6<=P.credits?0:2};
    for(const j of L)j._trs=r(j);L.sort((a,b)=>a._trs-b._trs||(a.hops||0)-(b.hops||0)||b.payN-a.payN);return L[0]||null}catch(e){console.error(e);return null}}
// (the board's first showing after docking resets its filter and pick to the hull's own kind of work, which dropped the job a
// button had just picked, the Overview's own "Show me the job" too: count it as shown)
function trsShown(){try{jbDefKey=S.player.cls+'|'+jbDockN;if(typeof jobSub!=='undefined')jobSub='all'}catch(e){}}
DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='nsjob')trsShown();if(act==='trsfold'){try{localStorage.setItem(STT.key,sttFold()?'0':'1')}catch(e){}renderDock();return}
  if(act==='trsjob'){const c=dockCtx(),P=S.player,A=stActs(P).find(A=>!stOf(P).acts[A.n]),j=c&&(A&&A.n===1&&!stOf(P).done.i_job&&trsHaul(c,P)||nsJob(c,P));dockTab='jobs';if(j){trsShown();jobFilter=JOB_TY[j.ty]?j.ty:'all';jobSel=j.id}renderDock();return}return o.apply(this,arguments)},'2045_trstory');
// the dock's Launch button named E (its key before 8 Dec 2026) while the first lesson says to press F: it names the real key
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const k=document.querySelector('#dock .c-foot [data-act="launch"] kbd'),t=kb('act');if(k&&k.textContent!==t)k.textContent=t}catch(e){}return r},'2045_trstory');
