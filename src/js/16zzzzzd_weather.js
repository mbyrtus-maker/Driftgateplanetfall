// ============================================================ Planetfall: weather and terrain (More planet features doc, 26 Nov 2026)
// Storms are surface-level only, never in orbit. About one storm per 40-minute day on each world, 2 to 5 minutes long,
// covering a quarter to half of the surface; pilots in the system are warned 2 minutes ahead.
//   Rock: dust storm · sight 600 m; engines wear 1 hull a second above 150 m/s
//   Jungle: spore squall · shields recharge at half rate
//   Ocean: cyclone · a crosswind pushes ships off course; landing pads (colonies and rigs) close
//   Ice: whiteout · sight 400 m; beyond that only what's moving shows
//   Gas giant: lightning in one cloud band · random shield hits of 10% inside the band; gas rigs in it pump 50% more
// Terrain: a ship under 80 m above the ground can't be seen (locked) from more than 1.5 km, and an AI that loses sight of
// you forgets you after 8 s (4 s in a storm). Rock and ice worlds get two or three canyons running out from under the gate.
const WX={day:2400,dur:[120,300],r:[.55,.8],warn:120,kind:{rock:'dust',jungle:'spore',ocean:'cyclone',ice:'whiteout',gas:'lightning'},
  name:{dust:'Dust storm',spore:'Spore squall',cyclone:'Cyclone',whiteout:'Whiteout',lightning:'Lightning band'},
  sight:{dust:600,whiteout:400},wear:150,wind:16,hitEvery:6,hitK:.1,rigK:.5,low:80,lowSee:1500,mem:4,
  tint:{dust:'rgba(150,105,60,',spore:'rgba(110,150,80,',cyclone:'rgba(90,110,130,',whiteout:'rgba(235,240,248,',lightning:'rgba(200,210,255,'},
  alpha:{dust:.32,spore:.18,cyclone:.22,whiteout:.5,lightning:.08},canyon:{n:[2,3],w:260,d:230,seg:14,len:9500}};
function wxOf(sid){S.wx=S.wx||{};let w=S.wx[sid];if(!w){const r=prRng(prHash('wx'+sid));w=S.wx[sid]={next:S.T+WX.day*(.3+r()*.9),cur:null,warned:0}}return w}
function wxRate(sid){try{return typeof tfTier==='function'&&tfTier(sid)===0?1.5:1}catch(e){return 1}}
function wxTick(){for(const sid in PLANETS){if(!DEF[sid])continue;const w=wxOf(sid),ty=PLANETS[sid].type,kind=WX.kind[ty],here=S.player&&S.player.sector===sid;
  if(w.cur&&w.cur.until<=S.T){if(here)feed(`The ${WX.name[w.cur.kind].toLowerCase()} on ${PLANETS[sid].name} has passed.`,'info');w.cur=null;w.next=S.T+WX.day/wxRate(sid)*rnd(.6,1.4);w.warned=0}
  if(!w.cur&&!w.warned&&w.next-S.T<=WX.warn){w.warned=1;if(here)feed(`⚠ Storm warning: a ${WX.name[kind].toLowerCase()} on ${PLANETS[sid].name} in about 2 minutes.`,'warn')}
  if(!w.cur&&w.next<=S.T){const a=Math.random()*TAU,dd=Math.random()*PF.HALF*.6,r=PF.HALF*rnd(WX.r[0],WX.r[1]);
    w.cur={kind,x:Math.round(Math.cos(a)*dd),z:Math.round(Math.sin(a)*dd),r:Math.round(r),t0:S.T,until:S.T+rnd(WX.dur[0],WX.dur[1]),band:ty==='gas'?(Math.random()*3)|0:-1};
    if(here)feed(`⚠ ${WX.name[kind]} on ${PLANETS[sid].name}${ty==='gas'?` in the ${PR.bandN[w.cur.band]} band`:''}: ${wxFx(kind)}`,'warn')}}}
function wxFx(k){return{dust:'sight down to 600 m, and engines wear above 150 m/s.',spore:'shields recharge at half rate.',cyclone:'strong crosswinds, and the landing pads are closed.',whiteout:'sight down to 400 m; only moving things show beyond that.',lightning:'random shield hits inside the band, and gas rigs there pump 50% more.'}[k]||''}
// the storm over a point of a surface (for a gas giant: any point, the band is checked separately)
function wxStormAt(sid,x,z){const w=S.wx&&S.wx[sid],c=w&&w.cur;if(!c||c.until<=S.T)return null;if(c.kind==='lightning')return c;return hyp(x-c.x,z-c.z)<c.r?c:null}
function wxOn(e){if(!W||!e||!pfSurf(W.sid)||!pfIn(e))return null;const c=wxStormAt(W.sid,e.x,e.z);if(!c)return null;if(c.kind==='lightning'){try{return prBand(e)===c.band?c:null}catch(er){return null}}return c}
// ---- sight: radar shadow low over the ground, storms closing sight down
{const o=mHid;mHid=function(t,from){try{if(t&&from&&W&&pfSurf(W.sid)&&pfIn(t)&&pfIn(from)){const d=d3(t,from);if(d>=250){
  const k=pfIdOf(t),m=from._wxs||(from._wxs={}),c=wxOn(t)||wxOn(from);let hid=false;
  if(t.type==='ship'&&!pfGas(W.sid)&&pfAgl(t)<WX.low&&d>WX.lowSee)hid=true;
  if(c&&WX.sight[c.kind]&&d>WX.sight[c.kind]&&!(c.kind==='whiteout'&&hyp(t.vx||0,t.vy||0,t.vz||0)>20))hid=true;
  if(hid)return!(m[k]!==undefined&&W.t-m[k]<(c?WX.mem:PF.LOSE));
  const r=o.apply(this,arguments);if(!r)m[k]=W.t;return r}}}catch(e){}return o.apply(this,arguments)}}
// ---- what a storm does to the player
function wxPlayer(dt){const p=W&&W.player,P=S.player;if(!p||!p.alive||P.docked){W.wxPrevSh=null;return}const c=wxOn(p);W.wxHere=c;if(!c){W.wxPrevSh=null;return}
  const v=hyp(p.vx,p.vy,p.vz);
  if(c.kind==='dust'&&v>WX.wear){p.hull-=dt;if(p.hull<=0&&p.alive){try{killShip(p,null,null)}catch(e){}}}
  if(c.kind==='spore'){if(W.wxPrevSh!=null&&p.shield>W.wxPrevSh)p.shield=W.wxPrevSh+(p.shield-W.wxPrevSh)/2;W.wxPrevSh=p.shield}
  if(c.kind==='cyclone'){const a=(c.t0%628)/100+W.t*.05,k=WX.wind*dt;p.vx+=Math.cos(a)*k;p.vz+=Math.sin(a)*k}
  if(c.kind==='lightning'){W.wxHitT=(W.wxHitT||0)+dt;if(W.wxHitT>WX.hitEvery*rnd(.5,1.5)){W.wxHitT=0;const n=p.st.sCap*WX.hitK;p.shield=Math.max(0,p.shield-n);p.lastHit=W.t;W.wxFlash=W.t;flash('Lightning strike: shields hit.')}}}
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{wxPlayer(dt)}catch(e){console.error(e)}return r}}
// pads close in a cyclone
{const o=tryDock;tryDock=function(){try{const p=W&&W.player;if(p&&pfIn(p)&&!(W&&W.docking)){const c=wxOn(p);if(c&&c.kind==='cyclone'){flash('The landing pads are closed in the cyclone.',true);return false}}}catch(e){}return o.apply(this,arguments)}}
// gas rigs in a lightning band pump more
{const o=prRigWork;prRigWork=function(R){const a0=R.acc||0;const r=o.apply(this,arguments);try{const w=S.wx&&S.wx[R.sid],c=w&&w.cur;if(c&&c.kind==='lightning'&&c.until>S.T){const s=prSiteOf(R);if(s&&s.m&&(s.b===c.band||s.band===c.band||s.b==null))R.acc=(R.acc||0)+PR.gas*WX.rigK*(R.worn?.5:1)}}catch(e){}return r}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&S.colV)wxTick()}catch(e){console.error(e)}return r}}
// ---- how it looks: thick fog in dust and whiteout, a tint over the view, lightning flashes
{const o=pfSky;pfSky=function(){const r=o.apply(this,arguments);try{if(W&&W.pfLook&&pfSurf(W.sid)&&cam.y<PF.Y/2){const c=wxStormAt(W.sid,cam.x,cam.z);if(c&&c.kind!=='lightning'){const s=WX.sight[c.kind]||1800;W.pfLook.fog=Math.max(W.pfLook.fog,3/s);const fc={dust:[.42,.31,.2],whiteout:[.82,.85,.9],spore:[.4,.5,.33],cyclone:[.36,.42,.48]}[c.kind];if(fc)W.pfLook.hor=pfMix(W.pfLook.hor,fc,.7)}}}catch(e){}return r}}
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);if(!S||!S.player||!W)return r;try{const p=W&&W.player,c=p&&!S.player.docked&&wxOn(p),c0=octx;if(c){const w=c0.canvas.width,h=c0.canvas.height;c0.save();c0.fillStyle=WX.tint[c.kind]+WX.alpha[c.kind]+')';c0.fillRect(0,0,w,h);
    if(c.kind==='lightning'&&W.wxFlash&&W.t-W.wxFlash<.15){c0.fillStyle='rgba(235,240,255,.55)';c0.fillRect(0,0,w,h)}
    c0.fillStyle='rgba(255,220,170,.95)';c0.font='600 12px "Saira Semi Condensed",sans-serif';c0.textAlign='center';c0.font="600 15px \"Saira Semi Condensed\",sans-serif";c0.fillText(`${WX.name[c.kind]} · ${fmtT(Math.max(0,c.until-S.T))}`,w/2,h*.2);c0.restore()}}catch(e){}return r}}
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const w=PLANETS[mapSel]&&S.wx&&S.wx[mapSel],el=$('mapSide');if(w&&w.cur&&w.cur.until>S.T&&el){const n=[...el.querySelectorAll('.note')].find(x=>/^Planet:/.test(x.textContent));if(n)n.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px;color:var(--amber)">${esc(WX.name[w.cur.kind])} on the surface: ${fmtT(w.cur.until-S.T)} left.</div>`)}}catch(e){}return r}}
// ---- canyons: carved into rock and ice worlds' terrain, running out from under the gate
function wxCanyons(sid){const ty=PLANETS[sid].type;if(ty!=='rock'&&ty!=='ice')return[];const r=prRng(prHash('cy'+sid)),n=WX.canyon.n[0]+((r()*2)|0),L=[];
  for(let k=0;k<n;k++){let a=k/n*TAU+r()*.8,x=Math.cos(a)*1800,z=Math.sin(a)*1800;const pts=[[x,z]],step=WX.canyon.len/WX.canyon.seg;
    for(let i=0;i<WX.canyon.seg;i++){a+=(r()-.5)*.7;x+=Math.cos(a)*step;z+=Math.sin(a)*step;if(Math.abs(x)>PF.EDGE||Math.abs(z)>PF.EDGE)break;pts.push([x,z])}L.push(pts)}return L}
function wxSegD(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;let t=((px-a[0])*dx+(pz-a[1])*dz)/l;t=clamp(t,0,1);return hyp(px-a[0]-dx*t,pz-a[1]-dz*t)}
{const o=pfGrid;pfGrid=function(sid){const had=!!PFG[sid];const g=o.apply(this,arguments);try{if(!had&&!g.cy){g.cy=wxCanyons(sid);if(g.cy.length){const W2=WX.canyon.w,D=WX.canyon.d;
    for(let j=0;j<g.n1;j++)for(let i=0;i<g.n1;i++){const x=-PF.HALF+i*g.cell,z=-PF.HALF+j*g.cell;let dm=1e9;for(const C of g.cy)for(let s=1;s<C.length;s++){const d=wxSegD(x,z,C[s-1],C[s]);if(d<dm)dm=d}
      if(dm<W2){const u=1-dm/W2,k=u*u*(3-2*u);g.h[j*g.n1+i]-=D*k}}}}}catch(e){console.error(e)}return g}}
