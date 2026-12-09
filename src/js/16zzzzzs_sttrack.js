//@src 16zzzzzs_sttrack.js
// ============================================================ the story tracker on the HUD (user, 28 Nov 2026)
// "Pilot act steps (for the earliest act I've not completed) should be displayed somewhere on the HUD."
// Left side, under the Recent feed: the earliest open act you haven't completed, its steps ticked off as they finish (with
// counts, XP and Varga's pay), and its getting-ready items until they're met. Click the header to fold it to one line (kept
// on this device). Before an act opens it shows when the next one does. The chips below it (hold and so on) move down
// so nothing overlaps.
const STT={dt:.5,key:'dgplanetfall.sttFold',noteT:8};let sttT=0,sttH='';const STTN=[];
// story messages land here, not in the Recent feed: the newest shows at the top of the box for a few seconds
function sttNote(msg,kind){STTN.push({msg:String(msg),kind:kind||'good',t:performance.now()});if(STTN.length>3)STTN.shift();sttT=0}
function sttNotes(){const n=performance.now();while(STTN.length&&n-STTN[0].t>STT.noteT*1000)STTN.shift();return STTN.map(x=>`<div class="stt-x ${x.kind==='info'?'info':''}">${esc(x.msg.replace(/^[✓★✦]\s*/,''))}</div>`).join('')}
function sttFold(){try{return localStorage.getItem(STT.key)==='1'}catch(e){return false}}
function sttEl(){let el=$('hStory');if(el)return el;el=document.createElement('div');el.id='hStory';el.className='hud';el.setAttribute('aria-label','Story act');
  const H=$('hud');H.insertBefore(el,$('hML'));el.addEventListener('click',e=>{if(!e.target.closest('.stt-h'))return;try{localStorage.setItem(STT.key,sttFold()?'0':'1')}catch(x){}sttH='';sttDraw(true)});
  const st=document.createElement('style');st.textContent=`#hStory{left:16px;top:300px;width:min(36vw,330px);background:rgba(8,12,20,.62);border:1px solid rgba(240,200,80,.35);border-radius:6px;padding:7px 10px 8px;font-size:12px;line-height:1.35;pointer-events:auto}
#hStory .stt-h{display:flex;justify-content:space-between;gap:8px;cursor:pointer;user-select:none;color:#f0c850;font-size:11px;letter-spacing:.12em;text-transform:uppercase}#hStory .stt-h em{font-style:normal;opacity:.6;letter-spacing:.04em;text-transform:none}
#hStory .stt-n{color:#ece4cf;font-size:13.5px;font-weight:600;margin:2px 0 4px}#hStory .stt-s{display:flex;gap:6px;justify-content:space-between;margin:2px 0;color:#d8d2c2}#hStory .stt-s b{font-weight:500;color:#f0b24a;white-space:nowrap}
#hStory .stt-s.ok{opacity:.5}#hStory .stt-s.ok b{color:#7ad9a7}#hStory .stt-r{color:#9fb3d8;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;margin:5px 0 1px}#hStory.fold .stt-b{display:none}#hStory .stt-x{margin:4px 0 2px;padding:4px 6px;border-radius:4px;background:rgba(122,217,167,.14);color:#bff0d6;font-size:11.5px}#hStory .stt-x.info{background:rgba(240,200,80,.14);color:#f6e2a4}`;document.head.appendChild(st);return el}
function sttHtml(P){if(!S||!P||typeof pxLive!=='function'||!pxLive()||S.training||S.unb)return'';const St=stOf(P),X=pxOf(P),A=stActs(P).find(A=>!St.acts[A.n]),fold=sttFold();
  if(!A){const nx=ACTS.find(B=>X.plv<B.lv);return nx?`<div class="stt-h"><span>Story</span><em>Pilot level ${nx.lv}</em></div><div class="stt-b"><div class="stt-s"><span>Act ${roman(nx.n)} · ${esc(nx.name)} opens at Pilot level ${nx.lv}.</span></div></div>`:''}
  let h=`<div class="stt-h"><span>Story · Act ${roman(A.n)}${fold?` · ${esc(A.name)}`:''}</span><em>${fold?'show':'hide'}</em></div><div class="stt-b"><div class="stt-n">${esc(A.name)}</div>`;
  const rd=A.ready.filter(r=>{try{return!r[1](P)}catch(e){return true}});if(rd.length){h+=`<div class="stt-r">Getting ready</div>`;for(const r of rd)h+=`<div class="stt-s"><span>○ ${esc(r[0])}</span>${r[2]?`<b>${fmt(Math.min(P.credits,r[2]))} / ${fmt(r[2])}</b>`:''}</div>`;h+=`<div class="stt-r">Steps</div>`}
  for(const s of A.steps){const d=St.done[s[0]];if(d||(St.na&&St.na[s[0]]))continue;const v=d?{ok:true}:stStepVal(P,s);
    h+=`<div class="stt-s${d?' ok':''}"><span>${d?'✓':'○'} ${esc(s[1])}</span><b>${d?'done':v.need?`${v.have} / ${v.need}`:`+${fmt(stXp(s[2]))} XP`}</b></div>`}
  return h+`</div>`}
function sttDraw(force){const el=sttEl(),P=S&&S.player,show=!!P&&running&&!P.docked&&!W.bridge&&!(W&&W.dead);let h=show?sttHtml(P):'';if(show){const nt=sttNotes();if(nt)h=h?h.replace('</div>',`</div>${nt}`):`<div class="stt-h"><span>Story</span><em></em></div>${nt}`}
  if(force||h!==sttH){sttH=h;el.innerHTML=h;el.classList.toggle('fold',sttFold())}el.hidden=!h;
  sttPlace()}
// placement (optimization pass, 28 Nov 2026): measured in a task queued after the frame, once its HUD writes are done, so the
// browser lays the page out once for the paint instead of a second time mid-frame (it was ~1.7 ms each time)
let sttPQ=0;function sttPlace(){if(sttPQ)return;sttPQ=1;setTimeout(()=>{sttPQ=0;try{sttPos()}catch(e){}},0)}
function sttPos(){const el=$('hStory'),TL=$('hTL'),ML=$('hML');if(!el)return;
  if(!el.hidden&&TL){const t=Math.round(TL.getBoundingClientRect().bottom+10)+'px';if(el.style.top!==t)el.style.top=t;
    if(ML){const nat=!ML.style.top,r=el.getBoundingClientRect(),m=ML.getBoundingClientRect();
      if(nat){if(m.height&&m.top<r.bottom+8){ML.style.top=Math.round(r.bottom+8)+'px';ML.style.transform='none'}}
      else{ML.style.top='';ML.style.transform='';const m2=ML.getBoundingClientRect();if(m2.height&&m2.top<r.bottom+8){ML.style.top=Math.round(r.bottom+8)+'px';ML.style.transform='none'}}}}
  else if(ML&&ML.style.top){ML.style.top='';ML.style.transform=''}}
{const o=hudUpdate;hudUpdate=function(){const r=o.apply(this,arguments);try{const n=performance.now();if(n-sttT>STT.dt*1000){sttT=n;sttDraw()}}catch(e){frameErr&&frameErr('sttrack',e)}return r}}
// a guest's story messages come from the host
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='msg'&&m.k==='stnote'){sttNote(Array.isArray(m.a)?m.a[0]:m.a);return}}catch(e){}return o.apply(this,arguments)}}
