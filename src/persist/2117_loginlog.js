// The login report for developers (Matt, 27 Dec 2026: "I want a developer report on who has logged in and for how long to be pulled
// when requested"; PLANETFALL_DESIGN.md, "The login report"). The server kept only each pilot's first and latest login, so no visit
// had a length. Now the server looks at who is connected every 2 s and keeps each pilot's visits in their server record
// (PERSIST.srv.rec[pid].vis, saved in pilots.json with the rest, so visits outlive a galaxy reset): [came, left, ms connected].
// Looking at the connections, not at join and leave messages, covers every way out alike (quit, a dropped link, a kick, a reset, the
// server going down: then the visit ends at the last save, at most a minute short).
// Pulled with "Login report" in the developer panel (developer pilots only, checked on the server) or `logins` in the server window.
const LGN={every:2000,join:300e3,hole:60e3,keep:500,on:{},at:0};
function lgnPoll(now){const R=PERSIST.srv.rec,seen=new Set(),dt=now-LGN.at,ok=LGN.at>0&&dt<LGN.hole;LGN.at=now;
  for(const c of Object.values(MP.cl)){if(!c.hello||!(c.L&&c.L.open)||!R[c.pid]||seen.has(c.pid))continue;
    // a connection refused at the door (a callsign already taken) is gone within a look or two: it counts from the second look
    if(!c.lgn){c.lgn=now;continue}
    seen.add(c.pid);const r=R[c.pid];let v=LGN.on[c.pid];
    if(v&&ok){v[1]=now;v[2]+=dt;continue}
    // back within 5 minutes (the server restarting on a new build, a reload, a lost link): the same visit goes on, less the time away
    const from=ok?c.lgn:now;r.vis=r.vis||[];v=r.vis[r.vis.length-1];
    if(v&&from-v[1]<LGN.join){v[1]=now;v[2]+=now-from}else{v=[from,now,now-from];r.vis.push(v);while(r.vis.length>LGN.keep)r.vis.shift()}
    LGN.on[c.pid]=v}
  for(const pid in LGN.on)if(!seen.has(pid))delete LGN.on[pid]}
setInterval(()=>{if(!MP.server||!NET.host)return;try{lgnPoll(Date.now())}catch(e){console.error('login log',e)}},LGN.every);
// one row a pilot, whoever is online first, then the latest seen; v holds the visits that reach into the time asked for (days 0: all)
function lgnData(days){const now=Date.now(),t0=days>0?now-days*864e5:0,R=PERSIST.srv.rec,rows=[];let from=0;
  for(const pid in R){const r=R[pid],all=r.vis||[];if(all.length&&(!from||all[0][0]<from))from=all[0][0];
    const v=all.filter(x=>x[1]>=t0).map(x=>x.slice()),last=Math.max(r.last||0,all.length?all[all.length-1][1]:0);if(last<t0)continue;
    rows.push({n:String(r.name||'Pilot'),on:LGN.on[pid]?1:0,first:r.first||0,last,v})}
  rows.sort((a,b)=>b.on-a.on||b.last-a.last);return{now,days,from,rows}}
const lgnDur=ms=>{const m=Math.floor(ms/6e4);return m<1?'under 1 min':m<60?m+' min':`${Math.floor(m/60)} h ${m%60} min`};
const lgnWhen=t=>new Date(t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const lgnZone=()=>{try{return new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(new Date()).find(p=>p.type==='timeZoneName').value}catch(e){return'local time'}};
const lgnSum=r=>r.v.reduce((s,x)=>s+x[2],0);
const lgnSpan=d=>d===1?'the last 24 hours':d>0?`the last ${d} days`:'all time';
const lgnNote=D=>(D.from?`Visits are recorded from ${lgnWhen(D.from)}.`:'No visit has been recorded yet.')+' For earlier logins only each pilot\'s first and latest are known.';
function lgnText(D){const L=[`Login report · ${lgnSpan(D.days)} · times in ${lgnZone()}`];
  for(const r of D.rows){L.push(`  ${r.n}${r.on?' (online now)':''}: `+(r.v.length?`${r.v.length} visit${r.v.length===1?'':'s'}, ${lgnDur(lgnSum(r))} in all`:`latest login ${lgnWhen(r.last)}, length not recorded`));
    for(const [i,x] of r.v.slice().reverse().entries())L.push(`    ${lgnWhen(x[0])} to ${r.on&&i===0?'now':lgnWhen(x[1])} · ${lgnDur(x[2])}`)}
  if(!D.rows.length)L.push('  Nobody.');L.push('  '+lgnNote(D));return L.join('\n')}
{const o=pstAdmin;pstAdmin=function(cmd,arg){if(cmd!=='logins')return o.apply(this,arguments);
  const a=String(arg||'').trim();if(a&&a!=='all'&&!(+a>0))return'Type: logins (the last 7 days), logins <days> or logins all.';
  return lgnText(lgnData(a==='all'?0:+a||7))}}
// ---- the developer panel's report
{const o=hostRecv;hostRecv=function(L,m){if(!(m&&m.t==='lgn'&&NET.host))return o.apply(this,arguments);const c=MP.cl[L&&L.peer],pid=c&&c.pid;if(!pid)return;
  if(!PERSIST.srv.dev[pid]){netMsg(pid,'flash','Only the galaxy server\'s developer pilots can see the login report.');return}
  send(c.L,{t:'lgn',D:lgnData(Math.max(0,+m.days||0))})}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='lgn'&&m.D){lgnShow(m.D);return}return o.apply(this,arguments)}}
let lgnDays=7;
function lgnAsk(){if(NET.cl)netSend({t:'lgn',days:lgnDays});else lgnShow(lgnData(lgnDays))}
function lgnClose(){const b=$('lgn');if(b)b.remove()}
function lgnShow(D){let b=$('lgn');if(!b){b=document.createElement('div');b.id='lgn';b.className='sheet';b.style.zIndex=9;$('dev').parentNode.appendChild(b);
    b.addEventListener('click',e=>{if(e.target===b){lgnClose();return}const k=e.target.closest('[data-lgn]');if(!k)return;const a=k.dataset.lgn;if(a==='x'){lgnClose();return}if(a!=='r')lgnDays=+a;lgnAsk()})}
  const top=b.querySelector('.lgn-b'),y=top?top.scrollTop:0,vis=[];
  for(const r of D.rows)r.v.forEach((x,i)=>vis.push({n:r.n,x,on:r.on&&i===r.v.length-1}));vis.sort((p,q)=>q.x[0]-p.x[0]);
  const td='style="text-align:left;padding:4px 14px 4px 0;white-space:nowrap"',tbl=(h,rows)=>`<table style="border-collapse:collapse;font-size:14px;width:100%"><thead><tr>${h.map(x=>`<th ${td}>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr style="border-top:1px solid var(--line)">${r.map(x=>`<td ${td}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const now='<b style="color:var(--amber)">online now</b>';
  b.innerHTML=`<div class="console" role="dialog" aria-label="Login report"><div class="c-head"><div><div class="c-title">Login report</div><div class="c-sub">${esc(lgnSpan(D.days).replace(/^./,c=>c.toUpperCase()))} · times in ${esc(lgnZone())}</div></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${[[1,'24 hours'],[7,'7 days'],[30,'30 days'],[0,'All']].map(([d,t])=>`<button type="button" class="btn" style="width:auto${d===D.days?';border-color:var(--amber);color:var(--amber)':''}" data-lgn="${d}">${t}</button>`).join('')}<button type="button" class="btn" style="width:auto" data-lgn="r">Refresh</button><button type="button" class="btn" style="width:auto" data-lgn="x">Close</button></div></div>
    <div class="lgn-b" style="overflow:auto;padding:14px 22px 22px;min-height:0">${D.rows.length?tbl(['Pilot','Time online','Visits','Last seen','First login'],D.rows.map(r=>[esc(r.n),r.v.length?lgnDur(lgnSum(r)):'not recorded',r.v.length||'–',r.on?now:lgnWhen(r.last),r.first?lgnWhen(r.first):'–'])):'<p>Nobody logged in.</p>'}
    ${vis.length?`<div class="dv-sec" style="margin:18px 0 6px">Visits</div>`+tbl(['Pilot','Logged in','Left','Time online'],vis.map(q=>[esc(q.n),lgnWhen(q.x[0]),q.on?now:lgnWhen(q.x[1]),lgnDur(q.x[2])])):''}
    <p style="color:var(--dim);font-size:13px;margin:14px 0 0">${esc(lgnNote(D))}</p></div></div>`;
  b.querySelector('.lgn-b').scrollTop=y}
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('lgn')){e.stopImmediatePropagation();e.preventDefault();lgnClose()}},true);
(function(){const at=document.querySelector('#dev [data-dev="pst:resetpilots"]');if(!at)return;const d=document.createElement('div');d.className='dv-s wr';
  d.innerHTML='<button type="button" class="btn" data-dev="pst:logins">Login report</button>';at.parentNode.parentNode.insertBefore(d,at.parentNode)})();
{const o=devDo;devDo=function(k){if(k!=='pst:logins')return o.apply(this,arguments);$('devMsg').textContent=NET.cl?'Asked the galaxy server…':'';lgnAsk();try{SFX.clunk()}catch(e){}}}
