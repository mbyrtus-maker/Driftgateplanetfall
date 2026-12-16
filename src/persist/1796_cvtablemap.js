//@src persist/1796_cvtablemap.js
// ============================================================ The corvette's bridge table: a live sector screen (Matt, 16 Dec 2026)
// Matt: "Corvette center console table should show a map of the current sector like the capital helms do", then, on a first
// try that drew the map over the table top: "No. If you interact with the table you get a screen showing the sector live and
// can choose a console from there as well". So F at the module console table (583_cvbridge.js, station 'con') now opens the
// bridge table screen, as a capital's console opens its Strategic tab: on the left the system live (as the capitals' map,
// 08_world.js drawStrat: the gates named for where they lead, station, outpost, works, beacon, the way down to the planet, the
// rocks, every ship you can see in its side's colour, other pilots in amber, missiles, your target in magenta, your corvette as
// an arrow along its heading); on the right every console aboard: the helm, each tab of the module console (Crew, Hangar,
// Mining, Command…; the Crew tab stays on the module console, as it does from the deck) and each gunner's seat. Pick one and you are at it (the helm and the seats as if you walked there and
// pressed F; a module tab opens the module console on it). Click a ship on the map to target it. In an ion storm without a
// radar hull, or while jammed, the ships go dark, as on the radar. F, Esc or ✕ closes the screen. Everything runs on the
// pilot's own screen, as the walk and the consoles do (a guest's console buttons still go to the server, 1409_cvguest.js).
// Persistent test copy only. See "The corvette's bridge table: a live sector screen" in PLANETFALL_DESIGN.md.
const CVTB={err:null,n:0,map:null,side:'',t:0};
function cvtbOpen(){const el=$('cvTbl');return!!el&&!el.hidden}
function cvtbEl(){let el=$('cvTbl');if(el)return el;el=document.createElement('div');el.id='cvTbl';el.className='cvtbl';el.hidden=true;
  el.innerHTML='<div class="cvtb-h"><b id="cvtbT"></b><span id="cvtbS"></span><button class="btn sm" data-tb="close" aria-label="Close the table">✕</button></div><div class="cvtb-g"><canvas id="cvtbC"></canvas><div class="cvtb-r"><div id="cvtbK"></div><div class="h3">Consoles</div><div id="cvtbL"></div><p class="note">Pick a console to go to it. Click a ship on the map to target it. F or Esc closes the table.</p></div></div>';
  document.body.appendChild(el);el.addEventListener('click',cvtbClick);return el}
function cvtbShow(on){const el=cvtbEl();if(on){const P=S.player;if(!W||!W.cvBr||P.cls!=='corvette'||P.docked)return false;try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}
    try{if(W.cvBr.keys)for(const k in W.cvBr.keys)W.cvBr.keys[k]=false}catch(e){}CVTB.side='';el.hidden=false;cvtbSide(true);cvtbDraw();try{SFX.clunk&&SFX.clunk()}catch(e){}}else el.hidden=true;return true}
// the bridge's consoles: the helm, the module console's tabs, the gunners' seats
function cvtbList(){const P=S.player,L=[],st=cvBrStations(P),h=st.find(s=>s.id==='helm');if(h)L.push({a:'helm',n:'Helm',s:'take the helm and fly'});
  const mods=['hangar','tender','intel','prospector','stealth','troops','mining'].some(k=>cvHas(P,k));
  if(mods)for(const[k,n]of cvConTabs(P))if(k!=='crew')L.push({a:'tab:'+k,n:'Module console · '+n,s:k==='crew'?'who sits where':k==='cmd'?'your fleet and crews':'the module\'s controls'});
  for(const s of st)if(s.seat&&s.id&&String(s.id).startsWith('s'))L.push({a:'seat:'+s.id,n:s.name,s:s.sub});
  return L}
function cvtbSide(force){const P=S.player,p=W.player;if(!p)return;const k=$('cvtbK'),l=$('cvtbL');if(!k||!l)return;
  $('cvtbT').textContent=`${FAC(P.faction).hulls.corvette||'Corvette'} · bridge table`;$('cvtbS').textContent=`${DEF[W.sid].name} · hull ${Math.round(p.hull/p.st.hull*100)}% · shield ${Math.round(p.shield/(p.st.sCap||1)*100)}%`;
  const sh=W.ents.filter(e=>e.type==='ship'&&e.alive&&!e.isPlayer&&e!==p&&cvtbSeen(e)),hs=sh.filter(e=>!e.rp&&hostile('player',e.side)).length,T=W.tgt&&W.tgt.ref,storm=cvtbStorm();
  const kh=`<div class="kv"><span>Hostiles</span><b style="color:${hs?'#ff7a6a':'inherit'}">${storm?'no contacts (ion storm)':hs}</b></div><div class="kv"><span>Other ships</span><b>${storm?'—':sh.length-hs}</b></div><div class="kv"><span>Target</span><b>${T&&T.x!==undefined?esc(T.type==='ship'?shipLabel(T):T.name||(T.o&&T.o.name)||'target')+' · '+fmt(Math.round(d3(T,p)))+' m':'none'}</b></div><div class="kv"><span>Speed</span><b>${Math.round(hyp(p.vx,p.vy,p.vz))} m/s · autopilot</b></div>`;
  if(k.innerHTML!==kh)k.innerHTML=kh;
  const lh=cvtbList().map(c=>`<div class="opr"><div><b>${esc(c.n)}</b><br><span>${esc(c.s||'')}</span></div><button class="btn" data-tb="${c.a}">${c.a==='helm'?'Take the helm':c.a.startsWith('seat')?'Sit here':'Open'}</button></div>`).join('');
  if(force||CVTB.side!==lh){CVTB.side=lh;l.innerHTML=lh}}
function cvtbStorm(){const s=S.sectors[W.sid];return(s&&s.storm>S.T&&!CLASSES[S.player.cls].radar)||jamDark(W.player)}
function cvtbSeen(e){try{return seenShip(e)}catch(er){return true}}
// the map: the capitals' layout (08_world.js drawStrat): +z up, the game's +x on the left
function cvtbDraw(){const c=$('cvtbC');if(!c||!cvtbOpen())return;const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;if(c.width!==Math.round(w*DPR)||c.height!==Math.round(h*DPR)){c.width=Math.round(w*DPR);c.height=Math.round(h*DPR)}
  const g=c.getContext('2d'),p=W.player,s=S.sectors[W.sid];if(!p||!s)return;g.setTransform(DPR,0,0,DPR,0,0);
  const E=3300*SPACE,sc=Math.min(w,h)/2/(E*1.04),X=x=>w/2-x*sc,Y=z=>h/2-z*sc,t=performance.now()/1000,cl=(x,z)=>{const d=hyp(x,z),m=E*1.02;return d>m?[x*m/d,z*m/d,1]:[x,z,0]};CVTB.map={sc,w,h,pts:[]};
  g.fillStyle='#05080f';g.fillRect(0,0,w,h);g.strokeStyle='rgba(54,67,95,.55)';g.lineWidth=1;for(const r of[E/3,2*E/3]){g.beginPath();g.arc(w/2,h/2,r*sc,0,TAU);g.stroke()}
  g.strokeStyle='rgba(111,183,255,.35)';g.setLineDash([3,5]);g.beginPath();g.arc(w/2,h/2,E*sc,0,TAU);g.stroke();g.setLineDash([]);
  g.font='600 11px "Saira Semi Condensed",sans-serif';g.textAlign='center';g.fillStyle='rgba(111,183,255,.5)';g.fillText('space edge',w/2,h/2-E*sc-4);
  {g.fillStyle='rgba(140,145,165,.4)';const A=s.ast||[];for(const a of A)g.fillRect(X(a.x)-1,Y(a.z)-1,2,2)}
  try{if(typeof PLANETS!=='undefined'&&PLANETS[W.sid]){const G=pfGeo(W.sid);if(G&&G.ring){const[x,z,o]=cl(G.ring.x,G.ring.z);g.fillStyle='#8fe0b0';g.beginPath();g.arc(X(x),Y(z),5,0,TAU);g.fill();g.fillText((PLANETS[W.sid].name||'Planet')+(o?' →':''),X(x),Y(z)-9)}}}catch(e){}
  for(const gt of GATES[W.sid]||[]){g.strokeStyle='#dfe8ff';g.lineWidth=1.5;g.beginPath();g.arc(X(gt.x),Y(gt.z),6,0,TAU);g.stroke();g.fillStyle='#aab3c8';g.fillText(DEF[gt.to]?DEF[gt.to].name:'Gate',X(gt.x),Y(gt.z)+18)}
  for(const wk of W.works||[]){g.fillStyle=sideCol(wk.fac);const r=wk.k==='yard'||wk.k==='yardb'?4:3;g.fillRect(X(wk.x)-r,Y(wk.z)-r,r*2,r*2)}
  const SE=W.stationEnt;if(SE){g.fillStyle=sideCol(SE.fac);g.fillRect(X(SE.x)-6,Y(SE.z)-6,12,12);g.fillText(SE.name||'Station',X(SE.x),Y(SE.z)+20)}
  const OE=W.outpostEnt;if(OE){g.strokeStyle=OE.o.owner?sideCol(OE.o.owner):'#e8e2d0';g.lineWidth=2;g.strokeRect(X(OE.x)-6,Y(OE.z)-6,12,12);g.fillStyle='#aab3c8';g.fillText(OE.o.name||'Outpost',X(OE.x),Y(OE.z)+20)}
  {const Bc=S.beacons&&S.beacons[W.sid];if(Bc){const x=X(Bc.x),y=Y(Bc.z);g.fillStyle=Bc.owner?sideCol(Bc.owner):'#e8e2d0';g.beginPath();g.moveTo(x,y-6);g.lineTo(x+5,y);g.lineTo(x,y+6);g.lineTo(x-5,y);g.closePath();g.fill()}}
  const storm=cvtbStorm();
  if(!storm){for(const m of W.missiles||[]){g.fillStyle=m.kind==='torpedo'?'#ffcf5a':'#ff8fc0';g.fillRect(X(m.x)-1.5,Y(m.z)-1.5,3,3)}
    for(const e of W.ents){if(e.type!=='ship'||!e.alive||e===p||e.isPlayer||!cvtbSeen(e))continue;const other=!!e.rp,hs=!other&&hostile('player',e.side),cap=e.role==='frigate',x=X(e.x),y=Y(e.z);
      g.fillStyle=other?'#f0b24a':hs?'#ff5d4f':sideCol(e.side);const r=cap?6:e.role==='drone'||e.role==='flight'?2:hs?4:3.2;
      if(cap){g.beginPath();g.moveTo(x,y-r*1.6);g.lineTo(x+r,y);g.lineTo(x,y+r*1.6);g.lineTo(x-r,y);g.closePath();g.fill();g.fillText(e.tok&&e.tok.name||'',x,y-13)}else{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
      if(other){g.fillStyle='#f0b24a';let nm='pilot';try{nm=shipLabel(e)}catch(er){}g.fillText(nm,x,y-8)}
      CVTB.map.pts.push([x,y,e])}}
  else{g.font='700 16px "Saira Semi Condensed",sans-serif';g.fillStyle=`rgba(200,206,230,${.55+.3*Math.sin(t*3)})`;g.fillText('ION STORM · NO CONTACTS',w/2,h/2+60);g.font='600 11px "Saira Semi Condensed",sans-serif'}
  try{const T=W.tgt&&W.tgt.ref;if(T&&T.x!==undefined&&validTgt(W.tgt)){const x=X(T.x),y=Y(T.z),r=10+Math.sin(t*6)*1.5;g.strokeStyle='#ff3df0';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.globalAlpha=.4;g.setLineDash([3,4]);g.beginPath();g.moveTo(X(p.x),Y(p.z));g.lineTo(x,y);g.stroke();g.setLineDash([]);g.globalAlpha=1}}catch(e){}
  {const f={x:0,y:0,z:1};qRot(p.q,0,0,1,f);const l=hyp(f.x,f.z)||1,fx=f.x/l,fz=f.z/l,x=X(p.x),y=Y(p.z),dx=-fx,dy=-fz,L=11;
    g.fillStyle=PLAYER_COL;g.strokeStyle='rgba(5,7,13,.9)';g.lineWidth=1.2;g.beginPath();g.moveTo(x+dx*L,y+dy*L);g.lineTo(x-dx*L*.6-dy*L*.6,y-dy*L*.6+dx*L*.6);g.lineTo(x-dx*L*.25,y-dy*L*.25);g.lineTo(x-dx*L*.6+dy*L*.6,y-dy*L*.6-dx*L*.6);g.closePath();g.fill();g.stroke();
    g.globalAlpha=.35+.25*Math.sin(t*2.5);g.strokeStyle=PLAYER_COL;g.beginPath();g.arc(x,y,17,0,TAU);g.stroke();g.globalAlpha=1}
  g.textAlign='left';g.fillStyle='#5a647c';g.fillText(`${DEF[W.sid].name} · live`,10,h-10);CVTB.n++}
function cvtbClick(ev){const b=ev.target.closest('[data-tb]');try{
  if(!b){if(ev.target&&ev.target.id==='cvtbC'&&CVTB.map){const r=ev.target.getBoundingClientRect(),mx=ev.clientX-r.left,my=ev.clientY-r.top;let best=null,bd=14;for(const[x,y,e]of CVTB.map.pts){const d=hyp(x-mx,y-my);if(d<bd){bd=d;best=e}}
      if(best){const T={kind:'ship',ref:best};if(validTgt(T)){W.tgt=T;flash(`Target: ${shipLabel(best)}.`)}else flash('That ship can\'t be targeted.',true);cvtbSide()}}return}
  cvtbGo(b.dataset.tb)}catch(e){console.error(e);if(!CVTB.err)CVTB.err=String(e&&e.message||e)}}
// go to a console: the helm and the seats as if you walked there and pressed F; a module tab opens the module console on it
function cvtbGo(a){if(a==='close'){cvtbShow(false);return}cvtbShow(false);const B=W&&W.cvBr;if(!B)return;
  if(a==='helm'){cvBrLeave();return}
  if(a.startsWith('tab:')){cvConTab=a.slice(4);cvConToggle(true);return}
  if(a.startsWith('seat:')){const s=cvBrStations(S.player).find(x=>x.id===a.slice(5));if(!s)return;const o=cvBrNear;cvBrNear=function(){return s};try{cvBrUse()}finally{cvBrNear=o}}}
// F at the table opens the screen (it stood for the module console before)
{const o=cvBrUse;cvBrUse=function(){try{const B=W&&W.cvBr,s=B&&!B.climb&&!B.lv&&cvBrNear();if(s&&s.id==='con'){cvtbShow(true);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=cvBrStations;cvBrStations=function(){const L=o.apply(this,arguments);try{for(const s of L)if(s&&s.id==='con'){s.name='Bridge table';s.sub='the system live · every console'}}catch(e){}return L}}
// the deck treats the screen as an open console: the walk and the mouse look pause, F and Esc close it
{const o=cvConOpen;cvConOpen=function(){return cvtbOpen()||o.apply(this,arguments)}}
{const o=cvConToggle;cvConToggle=function(on){if(cvtbOpen()&&on!==true){cvtbShow(false);const el=$('cvCon');if(!el||el.hidden)return true}return o.apply(this,arguments)}}
{const o=cvBrLeave;cvBrLeave=function(){try{if(cvtbOpen())cvtbShow(false)}catch(e){}return o.apply(this,arguments)}}
// live: the map every frame, the side twice a second; closed when you leave the deck
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(cvtbOpen()){if(!W||!W.cvBr||W.dead||S.player.docked||S.player.cls!=='corvette')cvtbShow(false);else{cvtbDraw();if(performance.now()-CVTB.t>500){CVTB.t=performance.now();cvtbSide()}}}}catch(e){if(!CVTB.err){CVTB.err=String(e&&e.message||e);console.error('bridge table',e)}}return r},'1796_cvtablemap');}
(()=>{const s=document.createElement('style');s.textContent=`.cvtbl{position:fixed;left:50%;top:calc(50% + 28px);transform:translate(-50%,-50%);width:min(1040px,94vw);height:min(640px,calc(100vh - 110px));z-index:45;background:rgba(8,11,16,.95);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;color:#dfe5ee;font-size:13px}
.cvtbl[hidden]{display:none}.cvtb-h{display:flex;align-items:center;gap:12px;margin-bottom:10px}.cvtb-h b{font-family:var(--f-display,inherit);letter-spacing:.06em;text-transform:uppercase;font-size:15px}.cvtb-h span{flex:1;opacity:.7}
.cvtb-g{flex:1;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);gap:14px;min-height:0}.cvtb-g canvas{width:100%;height:100%;border-radius:8px;border:1px solid rgba(54,67,95,.6);cursor:crosshair;display:block}
.cvtb-r{overflow:auto;min-height:0}.cvtb-r .kv{display:flex;gap:8px;margin:3px 0}.cvtb-r .kv span{opacity:.7;min-width:92px}.cvtb-r .kv b{flex:1}.cvtb-r .h3{margin:12px 0 6px}
.cvtb-r .opr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;margin:4px 0;border:1px solid rgba(255,255,255,.08);border-radius:6px}.cvtb-r .opr span{opacity:.7;font-size:12px}`;document.head.appendChild(s)})();
