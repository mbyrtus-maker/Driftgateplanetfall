//@src 16zzzzzzd_cvbridge.js
// ============================================================ the corvette's bridge, on foot (29 Nov 2026)
// The user: "I was thinking more like the bridge of the capitals where you get up from your seat and can see the various
// consoles and move around or back to the helm." (Fable's mockup: the helm forward under the windows, the module console in
// the middle of the deck, a gunner's station for each crewed module, aft and to either side.)
// From the console's Crew tab ("Walk the bridge"), you stand up from the helm. W, A, S, D walk; the mouse looks (click to
// capture it); E at a station uses it: the helm (fly again), the console (its panel), a gunner's seat (take the gun; E or Esc
// brings you back to the deck). Esc on the deck goes back to the helm. While you're out of the helm the autopilot holds course
// and speed and your gunners keep working; your own ship is hidden around you, and space shows through the windows.
// The room is the corvette's own frame in metres (+z forward, +x starboard), drawn at the ship each frame.
const CVBR={walk:3.4,eye:1.68,use:1.7,room:{x:4.6,z:6.6,h:3.1}};
function cvBrStations(P){const L=[{id:'helm',x:0,z:5.2,name:'Helm',sub:'take the helm'},{id:'con',x:0,z:.2,name:'Module console',sub:'hangar, tender, troops, intel, stealth, prospector'}];
  const K=cvKit(null,S.unb?'pirate':P.faction)||cvFit(P.cvm),pos=[[0,-5.2],[3.6,-1.6],[-3.6,-1.6]],nm=['spine','starboard','port'];
  for(let i=0;i<3;i++){const k=K[i];L.push({id:'s'+i,i,x:pos[i][0],z:pos[i][1],name:k?cvMod(k)[1]:'Empty socket',sub:k==='weapons'||k==='payload'?`gunner's seat (${nm[i]})`:k?`${nm[i]} socket · run from the console`:`${nm[i]} socket`,seat:k==='weapons'||k==='payload',k})}return L}
// ---- the room's mesh, by line colours and the fit (cached)
function cvBox(g,cx,cy,cz,w,h,d,col,em){em=em||.14;   // a little of its own light: the deck is lit from inside
  const x0=cx-w/2,x1=cx+w/2,y0=cy,y1=cy+h,z0=cz-d/2,z1=cz+d/2;
  const F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]]];
  for(const[a,b,c,d,n]of F)for(const v of[a,b,c,a,c,d])g.d.push(v[0],v[1],v[2],n[0],n[1],n[2],col[0],col[1],col[2],em||0)}
function cvBrMesh(P){const fac=S.unb?'pirate':P.faction,K=cvKit(null,fac)||cvFit(P.cvm),key='cvbr'+fac+K.join(',');if(MESH[key])return MESH[key];const R=CVBR.room,pal=mdlPal(fac==='pirate'?'pirate':fmFac(fac)),g=new GB();
  const hull=pal.c[1]||[.55,.57,.6],dark=scaleC(hull,.35),mid=scaleC(hull,.6),acc=pal.c[4]||[.9,.6,.3],lit=[.75,.9,1];
  cvBox(g,0,-.12,0,R.x*2+.4,.12,R.z*2+.4,dark);                                   // deck
  for(let z=-R.z+.7;z<R.z;z+=1.4)cvBox(g,0,0,z,R.x*2,.01,.06,scaleC(acc,.6),.15); // deck seams
  cvBox(g,0,R.h,0,R.x*2+.4,.12,R.z*2+.4,mid);                                      // deckhead
  for(const sx of[1,-1])cvBox(g,sx*(R.x+.1),0,0,.2,R.h,R.z*2+.4,mid);              // side walls
  cvBox(g,0,0,-(R.z+.1),R.x*2+.4,R.h,.2,mid);                                      // aft bulkhead
  cvBox(g,0,0,R.z+.1,R.x*2+.4,1.05,.2,mid);cvBox(g,0,2.45,R.z+.1,R.x*2+.4,R.h-2.45,.2,mid);   // the forward frame round the windows
  for(const x of[-2.3,0,2.3])cvBox(g,x,1.05,R.z+.1,.16,1.4,.24,dark);               // window mullions
  for(const sx of[1,-1])for(let z=-4;z<=4;z+=4)cvBox(g,sx*(R.x-.05),2.75,z,.06,.08,1.4,lit,.9);   // light strips
  // the helm: a chair and a wide console under the windows
  cvBox(g,0,0,5.2,.7,.45,.7,dark);cvBox(g,0,.45,4.9,.7,.8,.12,mid);cvBox(g,0,0,6.1,3.2,.95,.6,mid);cvBox(g,0,.95,6.15,3.0,.05,.5,lit,.7);
  // the module console: a round-ish table with a lit top
  cvBox(g,0,0,.2,2.2,.95,2.2,mid);cvBox(g,0,.95,.2,2.0,.05,2.0,scaleC(acc,.9),.75);cvBox(g,0,1.0,.2,.4,.5,.4,lit,.6);
  // a gunner's station per socket: a seat facing out and a panel in the module's colour
  const pos=[[0,-5.2,0],[3.6,-1.6,1],[-3.6,-1.6,-1]];
  for(let i=0;i<3;i++){const k=K[i],[x,z,s]=pos[i],col=k==='weapons'?[1,.55,.3]:k==='payload'?[1,.35,.35]:k?scaleC(acc,.8):[.3,.32,.36],on=k?.7:.05;
    if(s===0){cvBox(g,x,0,z,.7,.45,.7,dark);cvBox(g,x,0,z-.9,1.6,1.1,.3,mid);cvBox(g,x,1.1,z-.85,1.4,.5,.06,col,on)}
    else{cvBox(g,x,0,z,.7,.45,.7,dark);cvBox(g,x+s*.85,0,z,.3,1.1,1.6,mid);cvBox(g,x+s*.82,1.1,z,.06,.5,1.4,col,on)}}
  return MESH[key]=g.upload()}

// ---- standing up, walking, using a station
function cvBrEnter(){const P=S.player,p=W.player;if(P.cls!=='corvette'||P.docked||W.dead||!p)return'Walk the bridge of your corvette in flight.';if(W.cvSeat)cvSeatLeave(true);cvConToggle(false);
  W.cvBr={x:0,z:4.2,yaw:Math.PI,pitch:0,q:{...p.q},vx:p.vx,vy:p.vy,vz:p.vz,keys:{}};cam.snap=true;SFX.clunk();return'You stand up from the helm. W A S D walk, the mouse looks (click to capture it), E uses a station, Esc takes the helm again.'}
function cvBrLeave(quiet){const B=W&&W.cvBr;if(!B)return;W.cvBr=null;try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}cvConToggle(false);cam.snap=true;if(!quiet){SFX.clunk();flash('Back at the helm.')}}
function cvBrNear(){const B=W.cvBr;if(!B)return null;let best=null,bd=CVBR.use;for(const s of cvBrStations(S.player)){const d=Math.hypot(s.x-B.x,s.z-B.z);if(d<bd){bd=d;best=s}}return best}
function cvBrUse(){const s=cvBrNear();if(!s)return;if(s.id==='helm'){cvBrLeave();return}if(s.id==='con'){cvConToggle(true);return}
  if(s.seat){const B=W.cvBr,m=cvSeatTake(s.i);if(W.cvSeat){W.cvSeat.fromBr={x:B.x,z:B.z,yaw:B.yaw};W.cvSeat.q=B.q;W.cvSeat.vx=B.vx;W.cvSeat.vy=B.vy;W.cvSeat.vz=B.vz;W.cvBr=null}flash(m.replace('You leave the helm for','You sit at').replace('E or Esc to go back.','E or Esc to stand up.'));return}
  flash(`${s.name}: run it from the module console.`)}
// leaving a gunner's seat taken from the deck puts you back on the deck
{const o=cvSeatLeave;cvSeatLeave=function(quiet){const G=W&&W.cvSeat,back=G&&G.fromBr;const r=o.apply(this,arguments);if(back&&!quiet){const p=W.player;W.cvBr={x:back.x,z:back.z,yaw:back.yaw,pitch:0,q:G.q,vx:G.vx,vy:G.vy,vz:G.vz,keys:{}};flash('Back on the deck.')}return r}}
// input on the deck: our own key state (the game's flight keys are held off), mouse look
addEventListener('keydown',ev=>{const B=W&&W.cvBr;if(!B||!running)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;
  if(cvConOpen()&&ev.code!=='Escape'&&ev.code!=='KeyE')return;B.keys[ev.code]=true;
  if(!ev.repeat){if(ev.code==='Escape'){if(cvConOpen())cvConToggle(false);else cvBrLeave()}else if(ev.code==='KeyE'){if(cvConOpen())cvConToggle(false);else cvBrUse()}}
  if(!['F11','Tab'].includes(ev.code)){ev.stopImmediatePropagation();ev.preventDefault()}},true);
addEventListener('keyup',ev=>{const B=W&&W.cvBr;if(B){B.keys[ev.code]=false;ev.stopImmediatePropagation()}},true);
addEventListener('mousemove',ev=>{const B=W&&W.cvBr;if(!B||cvConOpen())return;const k=.0024;if(document.pointerLockElement){B.yaw-=ev.movementX*k;B.pitch=clamp(B.pitch-ev.movementY*k,-1.2,1.2)}else if(ev.buttons&1){B.yaw-=(ev.movementX||0)*k*1.4;B.pitch=clamp(B.pitch-(ev.movementY||0)*k*1.4,-1.2,1.2)}ev.stopImmediatePropagation()},true);
addEventListener('mousedown',ev=>{const B=W&&W.cvBr;if(!B||cvConOpen())return;const g=$('gl');if(ev.target===g){try{if(!document.pointerLockElement&&g.requestPointerLock)g.requestPointerLock()}catch(e){}ev.stopImmediatePropagation();ev.preventDefault()}},true);
// each frame: the autopilot holds course; you walk the deck
{const o=worldUpdate;worldUpdate=function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B){if(!p||S.player.cls!=='corvette'||S.player.docked||W.dead||!p.alive){cvBrLeave(true);return r}
    qCopy(p.q,B.q);p.vx=B.vx;p.vy=B.vy;p.vz=B.vz;if(cvConOpen())return r;const K=B.keys,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);
    if(K.ArrowLeft)B.yaw+=1.8*dt;if(K.ArrowRight)B.yaw-=1.8*dt;const sy=Math.sin(B.yaw),cy=Math.cos(B.yaw),v=CVBR.walk*dt*((f&&s)?.71:1);
    let nx=B.x+(sy*f-cy*s)*v,nz=B.z+(cy*f+sy*s)*v;const R=CVBR.room;nx=clamp(nx,-R.x+.35,R.x-.35);nz=clamp(nz,-R.z+.35,R.z-.35);
    for(const[c,x0,z0,hw,hd]of[[1,0,.2,1.45,1.45],[1,0,6.1,1.95,.65],[1,0,5.2,.55,.55]]){if(Math.abs(nx-x0)<hw&&Math.abs(nz-z0)<hd){if(Math.abs(B.x-x0)>=hw)nx=B.x;else nz=B.z}}
    if(Math.hypot(nx-B.x,nz-B.z)>0)B.bob=(B.bob||0)+dt*8;B.x=nx;B.z=nz}}catch(err){console.error(err)}return r}}
// the camera at your eyes; your hull hidden around you (12_render.js asks cvBrHide)
function cvBrHide(e){return!!(W&&W.cvBr&&e===W.player)}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B&&p){const bob=Math.sin(B.bob||0)*.03;qRot(p.q,B.x,CVBR.eye+bob,B.z,_u);cam.x=p.x+_u.x;cam.y=p.y+_u.y;cam.z=p.z+_u.z;
    qMul(p.q,qAxis(0,1,0,B.yaw,_qa),_tq);qMul(_tq,qAxis(1,0,0,-B.pitch,_qa),cam.q);cam.fov=cam.fovBase||62}}catch(err){}return r}}
{const o=drawWorks;drawWorks=function(t){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B&&p){const m=cvBrMesh(S.player);mModel(MM,p.x,p.y,p.z,p.q,1,1,1);drawMesh(m,MM,ONE3,ZERO3)}}catch(err){if(!cvConErr.n++)console.error(err)}return r}}
// the overlay: station names where they stand, the prompt for the one you're at
{const o=drawOverlay;drawOverlay=function(){const B0=W&&W.cvBr;try{const h=$('hud');if(h)h.classList.toggle('cvdeck',!!B0)}catch(e){}if(!B0)return o.apply(this,arguments);const r=undefined;try{const B=W.cvBr,p=W.player;if(!p)return r;const c=octx;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);const near=cvBrNear();
  c.textAlign='center';for(const s of cvBrStations(S.player)){qRot(p.q,s.x,1.55,s.z,_u);const P2=proj(p.x+_u.x,p.y+_u.y,p.z+_u.z);if(P2.behind)continue;const on=near===s;c.font=`700 ${on?14:12}px "Saira Semi Condensed",sans-serif`;c.fillStyle=on?'#f0b24a':'rgba(220,228,240,.8)';c.fillText(s.name.toUpperCase(),P2.x,P2.y);c.font='500 11px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(200,210,225,.7)';c.fillText(s.sub,P2.x,P2.y+14)}
  c.fillStyle='rgba(240,240,240,.8)';c.fillRect(VW/2-1.5,VH/2-1.5,3,3);c.font='600 13px "Saira Semi Condensed",sans-serif';c.fillStyle='#f0b24a';
  c.fillText(near?`E — ${near.id==='helm'?'take the helm':near.id==='con'?'use the module console':near.seat?'sit at the '+near.name:near.name}`:'W A S D walk · mouse looks (click to capture) · Esc takes the helm',VW/2,VH*.82);
  c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(207,214,228,.85)';c.fillText(`Autopilot holding course · hull ${Math.round(p.hull/p.st.hull*100)}% · shield ${Math.round(p.shield/(p.st.sCap||1)*100)}%${S.player.cvHold?' · HOLD FIRE':''}`,VW/2,VH*.82+18)}catch(err){}return r}}
// your helm guns are dark on the deck
{const o=fire;fire=function(e){if(e&&e.isPlayer&&W&&W.cvBr)return;return o.apply(this,arguments)}}
{const o=fireLaser;fireLaser=function(e){if(e&&e.isPlayer&&W&&W.cvBr)return;return o.apply(this,arguments)}}
// the console's Crew tab: stand up and walk the bridge
{const o=cvConRender;cvConRender=function(){o.apply(this,arguments);try{if(cvConTab!=='crew'||W.cvBr)return;const el=$('cvCon'),body=el&&el.querySelector('.cvc-body');if(!body||body.querySelector('[data-cv=walk]'))return;
  body.insertAdjacentHTML('afterbegin',`<div class="kv"><span>Bridge</span><b>stand up from the helm and walk the deck</b><button class="btn sm" data-cv="walk">Walk the bridge</button></div>`);el.dataset.h=''}catch(e){}}}
{const o=cvConClick;cvConClick=function(ev){if(ev.target.closest('[data-cv="walk"]')){flash(cvBrEnter());return}return o.apply(this,arguments)}}
// the console opened on the deck has every tab but Crew (you're already on your feet)
{const o=cvConToggle;cvConToggle=function(on){if(on&&W&&W.cvBr&&cvConTab==='crew')cvConTab=null;return o.apply(this,arguments)}}
// any other way out of the ship (docking, death, launching your own ship) ends the walk
{const o=cvLaunchOwn;cvLaunchOwn=function(){if(W&&W.cvBr)cvBrLeave(true);return o.apply(this,arguments)}}
// on the deck the flight HUD steps aside (the overlay above draws the deck's own)
(()=>{const st=document.createElement('style');st.textContent='#hud.cvdeck #hBL,#hud.cvdeck #hBR,#hud.cvdeck #contacts,#hud.cvdeck #hTL,#hud.cvdeck #hML,#hud.cvdeck #hStory,#hud.cvdeck #hShip,#hud.cvdeck #hPx{visibility:hidden}';document.head.appendChild(st)})();
