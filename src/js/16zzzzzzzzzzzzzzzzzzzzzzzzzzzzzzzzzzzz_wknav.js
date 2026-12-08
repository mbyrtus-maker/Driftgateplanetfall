//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_wknav.js
// ============================================================ finding your way to a job, a lead or a chart (the user's playtest, 8 Dec 2026:
// "I was given a mission by a fixer to go to a ruin but have no idea how to get there.")
// Every place you know you want to reach: your assignments (a salvage site, a courier's receiver, a capture target's nearest
// holding), your marked leads and the sites your bought charts marked.
// - The journal lists them under "Where to go" with Show on map (the galaxy map opens on that system) and Set course (the jump
//   route, as Set course anywhere: launch and press J for the autopilot).
// - The galaxy map rings their systems (assignments cyan, leads amber; Fable can style them: IW_ART.navMap) and the system's panel
//   names them.
// - In the target system a HUD waypoint shows the place and its distance: a ruin or a wreck in space, the station of a courier's
//   receiver; for a ruin on a planet, the way down (the planet's landing ring) until you are in the air, then the site, with
//   "land near the marker" until you are down beside it. Close in, the game's own prompt to go aboard on foot (F) takes over.
// Hooks for Fable: navTargets(P) the list; navHud() what the HUD shows now; IW_ART.navMap(ctx,list,mapXY) and IW_ART.navHud(ctx,list)
// draw instead of the plain markers if present and returning true.
function navTargets(P){P=P||S.player;const out=[];if(!P)return out;
  for(const a of P.asg||[]){if(a.state!=='open'&&a.state!=='done')continue;const who=`${WK_KN[a.kind]||a.kind} for ${a.gname}`;
    if(a.state==='done'){out.push({sid:a.atSid,label:`${who}: done, report back at ${a.at}`,st:a.atSid,asg:a.id,k:'asg'});continue}
    if(a.kind==='salvage'&&a.tgt&&a.tgt.ru!=null){const s=ruById(a.tgt.ru);if(s)out.push({sid:wkSiteSid(s),label:`${who}: ${wkSiteName(s)}`,ru:s.id,asg:a.id,k:'asg'})}
    else if(a.kind==='courier'&&a.tgt&&a.tgt.st){const R=S.stations[a.tgt.st];out.push({sid:a.tgt.st,label:`${who}: ${a.tgt.who} at ${R?R.name:DEF[a.tgt.st].name}`,st:a.tgt.st,asg:a.id,k:'asg'})}
    else if(a.kind==='capture'&&a.tgt&&a.tgt.side){const sid=navNearestOf(a.tgt.side,P.sector);if(sid)out.push({sid,label:`${who}: ${sideName(a.tgt.side)}'s nearest holding (${DEF[sid].name})`,st:sid,asg:a.id,k:'asg'})}}
  for(const L of P.leads||[]){if(!L.sid||!(L.mark||L.found||L.src==='chart'))continue;const r=L.ref||{};const t={sid:L.sid,label:L.txt,lead:L.id,k:'lead'};if(r.ru!=null)t.ru=r.ru;else if(r.wr!=null)t.wr=r.wr;out.push(t)}
  return out}
function navNearestOf(side,from){let best=null,bj=1e9;for(const R of Object.values(S.stations)){if(!R||R.hull<=0||R.owner!==side)continue;const j=HOP[from]&&HOP[from][R.sid]!=null?HOP[from][R.sid]:99;if(j<bj){bj=j;best=R.sid}}return best}
// where a target is in the system you are in (world coordinates of the frame you are flying in), or null
function navPos(t){const p=W&&W.player;if(!p||!W||t.sid!==W.sid)return null;
  if(t.ru!=null){const s=ruById(t.ru);if(!s)return null;if(s.sid){if(pfIn(p)){const q=ruPos(s);return{x:q.x,y:q.y,z:q.z,ground:pfSolid(s.sid)}}const g=pfGeo(s.sid);return g&&g.ring?{x:g.ring.x,y:g.ring.y,z:g.ring.z,down:1}:null}if(pfIn(p))return null;const q=ruPos(s);return{x:q.x,y:q.y,z:q.z}}
  if(t.wr!=null){const w=wkWreckOf(t.sid,t.wr);if(!w||pfIn(p))return null;return{x:w.x,y:w.y,z:w.z}}
  if(t.st){const E=W.stationEnt;if(E&&!pfIn(p))return{x:E.x,y:E.y,z:E.z};return null}
  return null}
// what the HUD shows now: each target in this system, where it is on screen, how far, and the cue
function navHud(){const P=S&&S.player,p=W&&W.player;if(!P||!p||P.docked||W.dead||LR||HT)return[];const out=[];
  for(const t of navTargets(P)){const q=navPos(t);if(!q)continue;const d=hyp(q.x-p.x,q.y-p.y,q.z-p.z),k=proj(q.x,q.y,q.z);
    let cue='';if(q.down)cue='fly down to the surface';else if(q.ground&&!p.landed&&hyp(q.x-p.x,q.z-p.z)>WKW.reach.ruin*.8)cue='land near the marker';
    out.push({t,label:t.label,d,cue,x:k.x,y:k.y,behind:k.behind,k:t.k})}return out}
function navFmt(d){return d>=1000?(d/1000).toFixed(d>=10000?0:1)+' km':Math.round(d)+' m'}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(!S||!S.player||!running)return r;const L=navHud();if(!L.length)return r;const c=octx;if(!c)return r;
    if(typeof IW_ART==='object'&&IW_ART&&IW_ART.navHud){try{if(IW_ART.navHud(c,L))return r}catch(e){}}
    c.save();c.setTransform(DPR,0,0,DPR,0,0);for(const m of L){let x=m.x,y=m.y;const off=m.behind||x<20||x>VW-20||y<20||y>VH-20;if(off){if(m.behind){const dx=x-VW/2,dy=y-VH/2,k=Math.max(Math.abs(dx)/(VW/2-30),Math.abs(dy)/(VH/2-60),1e-3);x=VW/2+dx/k;y=VH/2+dy/k}x=clamp(x,30,VW-30);y=clamp(y,40,VH-60)}
      const col=m.k==='asg'?'#59c7ff':'#f0b24a';c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(x,y-9);c.lineTo(x+9,y);c.lineTo(x,y+9);c.lineTo(x-9,y);c.closePath();c.stroke();
      c.font='600 12px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText(`${m.k==='asg'?'◆':'★'} ${navFmt(m.d)}`,x,y-14);c.font='500 11px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(225,232,245,.9)';c.fillText(m.label.slice(0,60),x,y+22);if(m.cue){c.fillStyle=col;c.fillText(m.cue,x,y+36)}}c.restore()}catch(e){}return r}}
// the galaxy map: rings on the target systems; the system panel names them
{const o=drawMap;drawMap=function(){const r=o.apply(this,arguments);try{if(!S||!S.player||(typeof mapZoom!=='undefined'&&mapZoom))return r;const L=navTargets(S.player);if(!L.length)return r;const w=mcv.clientWidth,h=mcv.clientHeight,c=mctx;
    if(typeof IW_ART==='object'&&IW_ART&&IW_ART.navMap){try{if(IW_ART.navMap(c,L,mapXY))return r}catch(e){}}
    const by={};for(const t of L)(by[t.sid]=by[t.sid]||[]).push(t);c.save();for(const sid in by){const d=DEF[sid];if(!d)continue;const[x,y]=mapXY(d,w,h),rr=Math.round((d.kind==='core'?22:d.kind==='void'?13:18)*mapK(w,h)),asg=by[sid].some(t=>t.k==='asg');
      c.strokeStyle=asg?'rgba(89,199,255,.9)':'rgba(240,178,74,.75)';c.lineWidth=2;c.beginPath();c.arc(x,y,rr+10,0,TAU);c.stroke();c.fillStyle=c.strokeStyle;c.font='700 11px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText(asg?'◆':'★',x+rr+10,y-rr-4)}c.restore()}catch(e){}return r}}
{const o=mpHtml;mpHtml=function(sid){let h=o.apply(this,arguments);try{const L=navTargets(S.player).filter(t=>t.sid===sid);if(L.length)h+=L.map(t=>`<div class="note" style="margin:4px 0 0;color:${t.k==='asg'?'#59c7ff':'#f0b24a'}">${t.k==='asg'?'◆':'★'} ${esc(t.label)}</div>`).join('')}catch(e){}return h}}
// the journal: "Where to go", with Show on map and Set course
function navJournalHtml(P,inDock){const L=navTargets(P);if(!L.length)return'';const b=(w,sid,t)=>inDock?`<button class="btn sm" type="button" data-act="wknav" data-arg="${w}|${sid}">${t}</button>`:`<button class="btn sm" type="button" data-lr="wknav" data-arg="${w}|${sid}">${t}</button>`;
  return`<div class="c-title" style="font-size:16px;margin:8px 0 4px;text-align:left">Where to go</div><div style="text-align:left">${L.map(t=>{const j=HOP[P.sector]&&HOP[P.sector][t.sid]!=null?HOP[P.sector][t.sid]:null;return`<div style="margin:0 0 6px;padding:4px 8px;border-left:3px solid ${t.k==='asg'?'#59c7ff':'#f0b24a'}"><div>${t.k==='asg'?'◆':'★'} ${esc(t.label)}</div><div class="note" style="margin:2px 0 4px">${esc(DEF[t.sid]?DEF[t.sid].name:t.sid)}${j!=null?` · ${j?j+' jump'+(j===1?'':'s'):'this system'}`:''}</div><div class="act" style="justify-content:flex-start;gap:6px;margin:0">${b('map',t.sid,'Show on map')}${b('course',t.sid,'Set course')}</div></div>`}).join('')}</div>`}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments);try{const n=navJournalHtml(P,inDock);if(!n)return h;const i=h.indexOf('<div style="max-height:52vh;overflow:auto;text-align:left">');return i>0?h.slice(0,i)+n+h.slice(i):h+n}catch(e){return h}}}
function navGo(arg){const[w,sid]=String(arg).split('|');if(!DEF[sid])return;if(w==='map'){mapSel=sid;if($('map').hidden)toggleMap();else drawMap();return}if(w==='course'){if(sid===S.player.sector){flash('You are in that system: follow the waypoint.');return}dockClick('vcourse',sid);flash(`Course set to ${DEF[sid].name}. Launch and press ${kb('autopilot')}.`)}}
{const o=dockClick;dockClick=function(act,arg){if(act==='wknav'){navGo(arg);try{if(!$('dock').hidden)renderDock()}catch(e){}return}return o.apply(this,arguments)}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){if(LR&&a==='wknav'){navGo(arg);return}return o.apply(this,arguments)}}
// the docked home screen shows the journal only when you have leads; show it too when you only have assignments to go to
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(P===S.player&&!LR&&!(P.leads||[]).length&&navTargets(P).length)h+=`<div class="rcard" style="margin-top:12px">${wkJournalHtml(P,true)}</div>`}catch(e){}return h}}
