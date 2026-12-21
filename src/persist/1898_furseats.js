//@src persist/1898_furseats.js
// ==== Lie on the bunks, sit in the chairs (Matt, 21 Dec 2026; the persistent test copy only)
// Matt: "Allow players to use bunks, create an animation and have them lay on them, same with desks sit in chairs etc at
// consoles and desks. For both helms, corvette, and all other locations."
// Until now only a few named stations moved you: the bed in a base's Quarters, the Lair's bed and the hotel's bed and sofa
// (each a cut straight to the new view), the command chair on a capital's bridge, and the corvette's helm and gunner's seats
// (a cut to flight). Every other bunk, bed, chair, stool, bench, sofa and booth was scenery.
//  - On foot at a station, Depot, colony, the Lair or in a wreck, F at any of them sits you down or lies you on it: the view
//    steps over, turns and lowers into the seat (0.8 s), or sits on the edge and swings back onto the pillow (1.5 s). The mouse
//    looks round from there; F, Esc or a walking key gets you up again, the same way back, to where you stood.
//  - A station with a chair at it (the company desk, the Lair's console stool, the hotel desk, the corvette captain's desk, a
//    capital's helm and weapons consoles) sits you in that chair first and opens its screen once you are down; closing the
//    screen leaves you sitting, F opens it again, a walking key stands you up.
//  - The beds that rest you (the Quarters' bed, the Lair's, the hotel's) lie you down with the same movement and still rest you.
//  - Other pilots on foot at the same station or colony see you sitting in the chair or lying on the bunk (1817_walkpeers.js
//    sends the pose; they draw the seated loop or the body laid out on its back).
//  - The corvette (1450_cvupdeck.js, 583_cvbridge.js): the ten crew berths, the captain's bed, desk chair, armchair and window
//    seat; F at the helm or a gunner's seat sits you down before the view goes out to flight, and getting up from the helm to
//    walk stands you up out of the chair. A capital's bridge: the command chair and the helm and weapons chairs the same way.
// Looks and the walk only: no seat gives anything, nothing is saved, and the server only passes the pose on.
const FUR={sitT:.8,lieT:1.5,upT:.7,upLieT:1.2,eye:.74,head:.17,lieP:.6,sitP:-.1,reach:1.55,reachLie:1.75,link:.9,linkFar:2.6,occ:.5};
// where a body goes on each kind of furniture, in the prop's own frame (682_interior.js iwProps; the shapes as 706_propart.js
// draws them): sit [x, z, seat top, facing] or lie [x, z, mattress top, facing from the head to the feet, half width, head x]
function furTpl(p){const a=p.a||{},k=p.k,o=[],S=(x,z,y,f)=>o.push({k:'sit',lx:x,lz:z,top:y,f}),L=(x,z,y,f,hw,hd,up)=>o.push({k:'lie',lx:x,lz:z,top:y,f,hw,hd,up});
  if(k==='desk')S(0,1,.505,Math.PI);
  else if(k==='sofa'){S(-.56,.12,.52,0);S(.56,.12,.52,0)}
  else if(k==='bench'){S(-.5,.02,.485,0);S(.5,.02,.485,0)}
  else if(k==='booth'){S(-.5,-.42,.48,0);S(.5,-.42,.48,0)}
  else if(k==='gunseat')S(0,.12,.48,0);
  else if(k==='table'){const n=a.n===undefined?3:a.n;for(let i=0;i<n;i++){const an=i/n*TAU+.4,x=Math.cos(an)*1.05,z=Math.sin(an)*1.05;S(x,z,.5,Math.atan2(-x,-z))}}
  else if(k==='longtable'){const Ln=a.len||5;for(let x=-Ln/2+.6;x<=Ln/2-.55;x+=.9)for(const s of[-1,1])S(x,s*.85,.465,s>0?Math.PI:0)}
  else if(k==='bar'){const Ln=a.len||4;for(let i=0;i<Math.floor(Ln/1.1);i++)S(-Ln/2+.6+i*1.1,.95,.795,Math.PI)}
  else if(k==='bed')L(0,0,.58,Math.PI/2,.75,.72);
  else if(k==='bunk'){L(0,0,.72,Math.PI/2,.45,.62);L(0,0,2.22,Math.PI/2,.45,.62,1)}
  else if(k==='cot')L(0,0,.44,Math.PI/2,.36,.7);
  return o}
const _furv={x:0,y:0,z:0};
function furW(x0,z0,yaw,lx,lz){qRot(cvRy(yaw),lx,0,lz,_furv);return[x0+_furv.x,z0+_furv.z]}
function furName(k,sp){return sp.k==='lie'?(k==='bunk'||k==='lbunk'||k==='cvbunk'?(sp.up?'Top bunk':'Bunk'):k==='cot'?'Cot':'Bed'):k==='desk'||k==='chair'?'Chair':k==='sofa'?'Sofa':k==='bench'||k==='booth'?'Bench':k==='gunseat'?'Gunner\'s seat':k==='bar'||k==='table'||k==='stool'?'Stool':k==='longtable'?'Mess bench':'Seat'}
// a spot in the room's frame: x, z (the hips, or the middle of the mattress), fy the floor, top the seat or mattress, face the
// way you look (lying: from the head to the feet), for lying hw the half width and hx, hz the head
function furSpot(k,x0,z0,fy,yaw,t,room){const c=furW(x0,z0,yaw,t.lx,t.lz),f=yaw+t.f,sp={k:t.k,kind:k,x:c[0],z:c[1],fy,top:fy+t.top,face:f,room,up:t.up?1:0};
  if(t.k==='lie'){sp.hw=t.hw;sp.hx=c[0]-Math.sin(f)*t.hd;sp.hz=c[1]-Math.cos(f)*t.hd}sp.name=furName(k,sp);return sp}
// ---- every spot in a walk-around place (cached per plan)
function furOK(H){return!!H&&(!H.site||H.site===DR_SITE||H.site===CW_SITE||(typeof BD_WRK!=='undefined'&&H.site===BD_WRK)||(typeof CN_SITE!=='undefined'&&H.site===CN_SITE))}
function furSpots(H){const Pl=H&&H.Pl;if(!Pl)return[];if(Pl._fur&&Pl._furN===(Pl.props||[]).length+(Pl.st||[]).length)return Pl._fur;const out=[];
  try{if(H.site){for(const p of Pl.props||[])for(const t of furTpl(p))out.push(furSpot(p.k,p.x,p.z,p.y||0,p.yaw||0,t))}
    else furLairSpots(H,Pl,out)}catch(e){lrErr(e)}
  // a bed that rests you is its own station: its spot is left to it (furBedSpot)
  const beds=(Pl.st||[]).filter(s=>s.id==='bed');const L=out.filter(sp=>!(sp.k==='lie'&&beds.some(b=>Math.abs((b.y||0)-sp.fy)<.6&&hyp(b.x-sp.x,b.z-sp.z)<3)));
  // a station right at a chair: the chair is that station's (you sit, then its screen opens)
  for(const sp of L)if(sp.k==='sit'){let b=null,bd=FUR.link;for(const s of Pl.st||[]){if(s.kiosk||s.id==='bed'||s.vendor||Math.abs((s.y||0)-sp.fy)>.6)continue;const d=hyp(s.x-sp.x,s.z-sp.z);if(d<bd){bd=d;b=s}}if(b)sp.link=b.id}
  for(const sp of L){const f=lrFloorAt(Pl,sp.x,sp.z,sp.fy);sp.room=f?f.room:sp.room}
  Pl._furN=(Pl.props||[]).length+(Pl.st||[]).length;return Pl._fur=L}
// the Lair (679_lairroom.js lrPlan / lrBuild): the bunk room's eight berths, the stools at its table, the console's stool
function furLairSpots(H,Pl,out){const F=Pl.F||0;
  for(const b of Pl.bunks||[]){const t={k:'lie',lx:0,lz:0,top:b.y+.25,f:Math.PI,hw:.85,hd:.75,up:b.y>1?1:0};out.push(furSpot('lbunk',b.x,b.z,0,0,t))}
  if(Pl.two)for(const s of[-1,1])out.push(furSpot('stool',s*1.25,-Pl.D-6.2,0,0,{k:'sit',lx:0,lz:0,top:.5,f:s>0?-Math.PI/2:Math.PI/2}));
  if(Pl.con)out.push(furSpot('stool',Pl.con.x-.45,Pl.con.z,F,0,{k:'sit',lx:0,lz:0,top:.33,f:Math.PI/2}))}
// the bed that rests you, as a spot (a base's Quarters: a bed prop under it; the Lair's own bed)
function furBedSpot(H){const b=H&&H.Pl&&H.Pl.bed;if(!b)return null;const fy=b.y===undefined?(H.Pl.F||0):b.y,lie=b.lie===undefined?-Math.PI/2:b.lie;
  if(H.site)return furSpot('bed',b.x,b.z,fy,0,{k:'lie',lx:0,lz:0,top:.58,f:Math.PI/2,hw:.75,hd:.72});
  return furSpot('bed',b.x,b.z,fy,lie-Math.PI/2,{k:'lie',lx:0,lz:0,top:.62,f:Math.PI/2,hw:.8,hd:.8})}
// taken: someone sitting there (a seated person of the place, or another pilot sitting or lying there)
function furTaken(H,sp){for(const n of(H.Pl.npc||[])){if(n.path)continue;if(!(n.sit||(n.fig&&n.fig.sit)))continue;if(Math.abs((n.y||0)-sp.fy)>.6)continue;if(hyp(n.x-sp.x,n.z-sp.z)<FUR.occ)return true}
  for(const n of(H.guests||[])){if(!n.walker||!n.ps)continue;if(Math.abs((n.ty===undefined?n.y:n.ty)-sp.fy)>1.2&&!(sp.up&&n.ps===2))continue;if(hyp((n.tx===undefined?n.x:n.tx)-sp.x,(n.tz===undefined?n.z:n.tz)-sp.z)<(sp.k==='lie'?.6:FUR.occ)&&!!sp.up===!!n.up)return true}return false}
// the nearest free spot within reach (not a chair a station owns); a top bunk only when the one under it is taken
function furNearSpot(H){if(!furOK(H)||H.mode!=='walk'||H.furA)return null;let best=null,bd=1e9;const L=furSpots(H);
  for(const sp of L){if(sp.link||Math.abs(sp.fy-H.y)>.6)continue;const d=hyp(sp.x-H.x,sp.z-H.z);if(d>(sp.k==='lie'?FUR.reachLie:FUR.reach)||d>=bd)continue;
    if(furTaken(H,sp))continue;if(sp.up&&!L.some(q=>q!==sp&&!q.up&&q.k==='lie'&&hyp(q.x-sp.x,q.z-sp.z)<.2&&furTaken(H,q)))continue;bd=d;best=sp}
  if(!best)return null;const st=best._st||(best._st={id:'fur',fur:best,ovHide:1,name:best.name,sub:best.k==='lie'?'lie down':'sit down',perm:'all'});st.x=best.x;st.z=best.z;st.y=best.fy;st.a=[best.x,best.z];return{d:bd,stn:st}}
function furLinked(H,s){if(!furOK(H)||!s||!s.id||s.fur)return null;const sp=furSpots(H).find(q=>q.link===s.id);if(!sp||Math.abs(sp.fy-H.y)>.6||hyp(sp.x-H.x,sp.z-H.z)>FUR.linkFar||furTaken(H,sp))return null;return sp}
// ---- the movement: keyframes of the eye (the room's frame), the way you look and the pitch; eased between keys
function furEase(u){u=clamp(u,0,1);return u*u*(3-2*u)}
function furAng(a,b,k){const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*k}
function furEval(A,o){const t=performance.now()/1000-A.t0,K=A.K;let i=1;while(i<K.length-1&&t>K[i].t)i++;const a=K[i-1],b=K[i],u=furEase((t-a.t)/Math.max(1e-3,b.t-a.t));
  o.x=a.x+(b.x-a.x)*u;o.y=a.y+(b.y-a.y)*u;o.z=a.z+(b.z-a.z)*u;o.yaw=furAng(a.yaw,b.yaw,u);o.pitch=a.pitch+(b.pitch-a.pitch)*u;o.done=t>=K[K.length-1].t;return o}
function furK(t,x,y,z,yaw,pitch){return{t,x,y,z,yaw,pitch}}
// the eye seated or lying on a spot
function furEyeAt(sp,o,sc){sc=sc||1;if(sp.k==='lie'){o.x=sp.hx;o.y=sp.top+FUR.head*sc;o.z=sp.hz}else{o.x=sp.x-Math.sin(sp.face)*.06*sc;o.y=sp.top+FUR.eye*sc;o.z=sp.z-Math.cos(sp.face)*.06*sc}return o}
// down: from where you stand to the seat; lying, to the edge first (facing out), then back onto the pillow
function furDownKeys(from,sp,px,pz,sc,eyeH){sc=sc||1;eyeH=eyeH||1.66*sc;const fx=Math.sin(sp.face),fz=Math.cos(sp.face),e=furEyeAt(sp,{},sc),K=[furK(0,from.x,from.y,from.z,from.yaw,from.pitch)];
  if(sp.k==='lie'){const lx=fz,lz=-fx,s=((px-sp.x)*lx+(pz-sp.z)*lz)>=0?1:-1,ox=lx*s,oz=lz*s,out=Math.atan2(ox,oz),hw=sp.hw||.6;
    K.push(furK(.45,sp.x+ox*(hw+.4*sc),sp.fy+eyeH*.95,sp.z+oz*(hw+.4*sc),out+Math.PI,-.4));
    K.push(furK(.9,sp.x+ox*(hw-.12)-fx*.25,sp.top+FUR.eye*sc,sp.z+oz*(hw-.12)-fz*.25,out,-.08));
    K.push(furK(FUR.lieT,e.x,e.y,e.z,sp.face,FUR.lieP))}
  else{K.push(furK(.4,sp.x+fx*.3*sc,sp.fy+eyeH*.9,sp.z+fz*.3*sc,sp.face,-.2));K.push(furK(FUR.sitT,e.x,e.y,e.z,sp.face,FUR.sitP))}return K}
// up: the same way back, to where you stood
function furUpKeys(cur,sp,back,sc,eyeH){sc=sc||1;eyeH=eyeH||1.66*sc;const fx=Math.sin(sp.face),fz=Math.cos(sp.face),K=[furK(0,cur.x,cur.y,cur.z,cur.yaw,cur.pitch)];
  if(sp.k==='lie'){const lx=fz,lz=-fx,s=((back.x-sp.x)*lx+(back.z-sp.z)*lz)>=0?1:-1,ox=lx*s,oz=lz*s,out=Math.atan2(ox,oz),hw=sp.hw||.6;
    K.push(furK(.45,sp.x+ox*(hw-.12)-fx*.25,sp.top+FUR.eye*sc,sp.z+oz*(hw-.12)-fz*.25,out,-.05));
    K.push(furK(.85,sp.x+ox*(hw+.4*sc),sp.fy+eyeH*.97,sp.z+oz*(hw+.4*sc),out,-.1));K.push(furK(FUR.upLieT,back.x,back.ey,back.z,back.yaw,0))}
  else{K.push(furK(.35,sp.x+fx*.3*sc,sp.fy+eyeH*.9,sp.z+fz*.3*sc,sp.face,-.1));K.push(furK(FUR.upT,back.x,back.ey,back.z,back.yaw,0))}return K}
// ======================================================== the walk-around places (LR: stations, Depots, colonies, wrecks, the Lair)
const _furE={x:0,y:0,z:0,yaw:0,pitch:0,done:false};
let FUR_EYE0=null;
{const o=lrEye;FUR_EYE0=o;lrEye=function(H,out){if(H&&H.furA){furEval(H.furA,_furE);out.x=_furE.x;out.y=_furE.y;out.z=_furE.z;return out}
  if(H&&H.mode==='seat'&&H.fur)return furEyeAt(H.fur,out);return o.apply(this,arguments)}}
function furCur(H){const e=FUR_EYE0(H,{x:0,y:0,z:0});return{x:e.x,y:e.y,z:e.z,yaw:H.yaw,pitch:H.pitch}}
function furSit(H,sp,link){const from=H.furA?(furEval(H.furA,_furE),{x:_furE.x,y:_furE.y,z:_furE.z,yaw:_furE.yaw,pitch:_furE.pitch}):furCur(H);
  H.back={x:H.x,z:H.z,yaw:H.yaw};H.mode='seat';H.fur=sp;H.furLink=link?link.id:null;H.by=sp.face;H.bp=sp.k==='lie'?FUR.lieP:FUR.sitP;
  H.furA={t0:performance.now()/1000,K:furDownKeys(from,sp,H.x,H.z),then:link?'use':null};H.furHeld=furMoveKey(H);try{SFX.clunk&&SFX.clunk()}catch(e){}
  if(!link)flash(sp.k==='lie'?`You lie down on the ${sp.name.toLowerCase()}. F, or a walking key, gets you up.`:`You sit down. F, or a walking key, stands you up.`)}
function furMoveKey(H){const K=H.keys||{};return!!(K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown)}
// getting up: the way you came, then on your feet where you stood (instant when the dock menu or the quick list takes you)
function furUp(H,hard){const sp=H.mode==='lie'?furBedSpot(H):H.fur;if(!sp||!H.back){H.furA=null;return false}
  if(hard){H.furA=null;return false}
  const cur=H.furA?(furEval(H.furA,_furE),{x:_furE.x,y:_furE.y,z:_furE.z,yaw:_furE.yaw,pitch:_furE.pitch}):{...FUR_EYE0(H,{x:0,y:0,z:0}),yaw:H.yaw,pitch:H.pitch};
  if(H.mode==='seat'&&!H.furA){const e=furEyeAt(sp,{});cur.x=e.x;cur.y=e.y;cur.z=e.z}
  const back={x:H.back.x,z:H.back.z,yaw:H.back.yaw,ey:H.y+LRM.eye};H.furA={t0:performance.now()/1000,K:furUpKeys(cur,sp,back),then:'up'};return true}
{const o=lrStand;lrStand=function(){const H=LR;if(!H||H.mode==='walk')return o.apply(this,arguments);
  if(H.furA&&H.furA.then==='up')return;
  if(!FUR.hard&&(H.mode==='seat'||H.mode==='lie')&&furUp(H,false))return;
  H.furA=null;if(H.mode==='seat'){H.mode='walk';if(H.back){H.x=H.back.x;H.z=H.back.z;H.yaw=H.back.yaw}H.pitch=0;H.back=null;H.fur=null;H.furLink=null;return}return o.apply(this,arguments)}}
// the dock menu and the quick list stand you up at once (they take you away)
{const o=lrMenu;lrMenu=function(){FUR.hard=1;try{return o.apply(this,arguments)}finally{FUR.hard=0}}}
{const o=lrFast;lrFast=function(){FUR.hard=1;try{return o.apply(this,arguments)}finally{FUR.hard=0}}}
// the end of a movement
function furDone(H){const A=H.furA;H.furA=null;if(!A)return;
  if(A.then==='up'){if(H.mode==='lie'){FUR.hard=1;try{lrStand()}finally{FUR.hard=0}return}H.mode='walk';if(H.back){H.x=H.back.x;H.z=H.back.z;H.yaw=H.back.yaw}H.pitch=0;H.back=null;H.fur=null;H.furLink=null;return}
  H.yaw=H.by;H.pitch=H.bp;
  if(A.then==='use'&&H.furLink){const s=(H.st||[]).find(q=>q.id===H.furLink);if(s){FUR.inUse=1;try{lrUseS(s)}finally{FUR.inUse=0}}}}
// F: a spot sits you; a station with its chair sits you in it first; the bed that rests you lies you down the same way
{const o=lrUseS;lrUseS=function(s){const H=LR;if(!H||!s||FUR.inUse)return o.apply(this,arguments);
  if(s.fur){if(H.mode==='walk'&&!H.furA)furSit(H,s.fur,null);return}
  if(H.mode==='walk'&&!H.furA&&!s.shut&&!s.kiosk){const sp=furLinked(H,s);if(sp){furSit(H,sp,s);return}}
  if(s.id==='bed'&&H.mode==='walk'&&!H.furA&&!s.shut){const from=furCur(H),px=H.x,pz=H.z;const r=o.apply(this,arguments);
    if(H.mode==='lie'){const sp=furBedSpot(H),e=FUR_EYE0(H,{x:0,y:0,z:0});if(sp){const K=furDownKeys(from,sp,px,pz);const L=K[K.length-1];L.x=e.x;L.y=e.y;L.z=e.z;L.yaw=H.by;L.pitch=H.bp;H.furA={t0:performance.now()/1000,K,then:null};H.furHeld=furMoveKey(H)}}return r}
  return o.apply(this,arguments)}}
// sitting: F uses the chair's station (or gets you up); nothing else is near you
{const o=lrUse;lrUse=function(){const H=LR;if(H&&H.furA)return;if(H&&H.mode==='seat'&&H.furLink){const s=(H.st||[]).find(q=>q.id===H.furLink);if(s){FUR.inUse=1;try{lrUseS(s)}finally{FUR.inUse=0}return}}return o.apply(this,arguments)}}
{const o=lrNear;lrNear=function(){const H=LR;if(H&&H.furA)return null;
  if(H&&H.mode==='seat'){const s=H.furLink&&(H.st||[]).find(q=>q.id===H.furLink);return s?{id:'fur_up',ovHide:1,name:s.name,sub:`${s.sub} · W, A, S or D stands you up`,x:H.x,z:H.z,y:H.y,a:[H.x,H.z]}:{id:'fur_up',ovHide:1,name:'Get up',sub:'W, A, S or D gets you up too',x:H.x,z:H.z,y:H.y,a:[H.x,H.z]}}
  const s=o.apply(this,arguments);if(!H||H.mode!=='walk')return s;let b=null;try{b=furNearSpot(H)}catch(e){lrErr(e)}if(!b)return s;
  if(s&&!s.fur){const ds=hyp(s.x-H.x,s.z-H.z);if(ds<=b.d+.15)return s}return b.stn}}
// each step: the movement plays (the way you look follows it); a walking key gets you up once it has been let go of
{const o=lrTick;lrTick=function(dt){const H=LR;try{if(H&&H.furA){furEval(H.furA,_furE);H.yaw=_furE.yaw;H.pitch=_furE.pitch;if(_furE.done)furDone(H)}
    else if(H&&(H.mode==='seat'||H.mode==='lie')&&!H.panel){const mv=furMoveKey(H);if(!mv)H.furHeld=false;else if(!H.furHeld){H.furHeld=true;lrStand()}}}catch(e){lrErr(e)}
  return o.apply(this,arguments)}}
// ---- what the others see: the pose sent with your place (1817_walkpeers.js)
function furPeerPose(H){if(!H)return null;const sp=H.mode==='seat'?H.fur:H.mode==='lie'?furBedSpot(H):null;if(!sp||(H.furA&&H.furA.then==='up'))return null;
  return{ps:sp.k==='lie'?2:1,x:sp.x,z:sp.z,y:sp.fy,yaw:sp.face,sy:Math.round((sp.top-sp.fy)*100)/100,up:sp.up?1:0}}
// ---- the body laid on its back: the seated or standing figure is drawn through the room's frame (rel); a lying one is
// turned onto its back about its feet, head on the pillow, the feet toward the foot of the bed
let _furLieN=null;const _furq={x:0,y:0,z:0,w:1},_furq2={x:0,y:0,z:0,w:1};
{const o=wpChoose;wpChoose=function(n,F,t){let s=o.apply(this,arguments);_furLieN=null;if(F&&F.act==='lie'&&!(n&&n.fall)){_furLieN=n;s={c:'Idle_Loop',t:t*.35+(F.ph||0),loop:true}}return s}}
{const o=wpDraw;wpDraw=function(H,rel,t){const r2=function(x,y,z,q,sx,sy,sz){const n=_furLieN;if(n&&q){const f=n.yaw||0,L=.88*(sy||1);x+=Math.sin(f)*L;z+=Math.cos(f)*L;qMul(q,qAxis(1,0,0,-Math.PI/2,_furq),_furq2);q=_furq2}return rel.call(this,x,y,z,q,sx,sy,sz)};
  try{return o.call(this,H,r2,t)}finally{_furLieN=null}}}
// ======================================================== the hotel room (607_hotel.js): the sofa, the bed and the desk chair
// The sofa and the bed keep their own modes ('sit', 'lie': the bed still rests you); the movement plays into them and out.
// The console on the desk sits you in its chair first and opens once you are down.
function furHtSpot(H,k){const L=H.L,Pl=htPlan(H.li);if(k==='couch')return{k:'sit',x:L.sit[0],z:L.sit[1],fy:0,top:HTL.sitEye-FUR.eye,face:L.sit[2],name:'Sofa'};
  if(k==='bed'){const f=Pl.by,F=HTL.F2;return{k:'lie',x:L.bed.x,z:L.bed.z,fy:F,top:F+.55,face:f,hw:1,hx:L.bed.x-Math.sin(f)*.5,hz:L.bed.z-Math.cos(f)*.5,name:'Bed'}}
  if(k==='con'){const x=L.desk.x+.75,z=L.desk.z+.9;return{k:'sit',x,z,fy:0,top:.55,face:Math.atan2(L.desk.x-x,L.desk.z-z),name:'Chair'}}return null}
{const o=htEye;htEye=function(H,out){if(H&&H.furA){furEval(H.furA,_furE);out.x=_furE.x;out.y=_furE.y;out.z=_furE.z;return out}if(H&&H.mode==='sit'&&H.fur)return furEyeAt(H.fur,out);return o.apply(this,arguments)}}
function furHtCur(H){const sv=H.furA;H.furA=null;const e=htEye(H,{x:0,y:0,z:0});H.furA=sv;return{x:e.x,y:e.y,z:e.z,yaw:H.yaw,pitch:H.pitch}}
{const o=htUse;htUse=function(){const H=HT;if(!H||H.furA||FUR.inUse)return H&&H.furA?undefined:o.apply(this,arguments);
  const s=H.mode==='walk'?htNear():null,from=furHtCur(H),px=H.x,pz=H.z;
  if(s&&s.id==='con'){const sp=furHtSpot(H,'con');H.back={x:H.x,z:H.z,yaw:H.yaw};H.mode='sit';H.fur=sp;H.furLink='con';H.by=sp.face;H.bp=FUR.sitP;H.furA={t0:performance.now()/1000,K:furDownKeys(from,sp,px,pz),then:'use'};H.furHeld=furMoveKey(H);try{SFX.clunk&&SFX.clunk()}catch(e){}return}
  const r=o.apply(this,arguments);
  if(s&&(s.id==='couch'||s.id==='bed')&&H.mode!=='walk'){const sp=furHtSpot(H,s.id),e=furHtCur(H),K=furDownKeys(from,sp,px,pz),L=K[K.length-1];L.x=e.x;L.y=e.y;L.z=e.z;L.yaw=H.by;L.pitch=H.bp;H.furA={t0:performance.now()/1000,K,then:null};H.furSp=sp;H.furHeld=furMoveKey(H)}return r}}
{const o=htStand;htStand=function(){const H=HT;if(!H||H.mode==='walk')return o.apply(this,arguments);if(H.furA&&H.furA.then==='up')return;
  if(!FUR.hard&&H.back){const sp=H.fur||H.furSp||furHtSpot(H,H.mode==='lie'?'bed':'couch');const cur=furHtCur(H);H.furA={t0:performance.now()/1000,K:furUpKeys(cur,sp,{x:H.back.x,z:H.back.z,yaw:H.back.yaw,ey:H.y+HTL.eye}),then:'up'};return}
  H.furA=null;H.fur=null;H.furLink=null;H.furSp=null;return o.apply(this,arguments)}}
{const o=htTick;htTick=function(dt){const H=HT;try{if(H&&H.furA){furEval(H.furA,_furE);H.yaw=_furE.yaw;H.pitch=_furE.pitch;if(_furE.done){const A=H.furA;H.furA=null;
      if(A.then==='up'){FUR.hard=1;try{htStand()}finally{FUR.hard=0}}else{H.yaw=H.by;H.pitch=H.bp;if(A.then==='use'){FUR.inUse=1;try{htPanel('menu')}finally{FUR.inUse=0}}}}}
    else if(H&&H.mode!=='walk'&&!H.panel){const mv=furMoveKey(H);if(!mv)H.furHeld=false;else if(!H.furHeld){H.furHeld=true;htStand()}}}catch(e){htErr(e)}return o.apply(this,arguments)}}
// ======================================================== the corvette (583_cvbridge.js, 1450_cvupdeck.js)
// The bridge: the helm chair and a gunner's chair at each crewed socket (taken: the view goes out to flight, as before). The
// crew deck (3.4 m up): the five lower berths of the ten (the top ones over them are the crew's), the captain's bed, the
// desk chair (its console), the armchair and the window seat.
function furCvSpots(){const P=S.player,L=[],X=CVUP.x,Y=CVUP.y,ch=(id,x,z,f,link,name)=>L.push({id,k:'sit',x,z,fy:0,top:.54,face:f,link,name});
  ch('helm',0,5.2,0,'helm','Helm');const pos=[[0,-5.2,Math.PI],[3.6,-1.6,Math.PI/2],[-3.6,-1.6,-Math.PI/2]];
  try{const K=cvKit(null,S.unb?'pirate':P.faction)||cvFit(P.cvm);for(let i=0;i<3;i++)if(K[i]==='weapons'||K[i]==='payload')ch('s'+i,pos[i][0],pos[i][1],pos[i][2],'s'+i,'Gunner\'s seat')}catch(e){}
  if(!CVUP.off){for(const[s,z]of[[-1,-5.15],[-1,-2.95],[-1,-.75],[1,-5.15],[1,-.75]]){const sp=furSpot('cvbunk',s*(X-.45),z,Y,s>0?-Math.PI/2:Math.PI/2,{k:'lie',lx:0,lz:0,top:.45,f:Math.PI/2,hw:.45,hd:.73});sp.id='bunk'+s+z;L.push(sp)}
    {const sp=furSpot('bed',-X+.65,3.35,Y,0,{k:'lie',lx:0,lz:0,top:.62,f:0,hw:.65,hd:.8});sp.id='up_bed';sp.name='Captain\'s bed';L.push(sp)}
    L.push({id:'up_desk',k:'sit',x:X-1.25,z:4,fy:Y,top:Y+.54,face:Math.PI/2,link:'up_desk',name:'Chair'});
    L.push({id:'arm',k:'sit',x:-X+.95+Math.sin(Math.PI*.75)*.04,z:5.35+Math.cos(Math.PI*.75)*.04,fy:Y,top:Y+.53,face:Math.PI*.75,name:'Armchair'});
    L.push({id:'up_win',k:'sit',x:0,z:CVUP.z1-.4,fy:Y,top:Y+.53,face:Math.PI,name:'Window seat',wide:1})}
  for(const sp of L)if(sp.top<sp.fy+.1)sp.top+=sp.fy;return L}
function furCvFloor(B){return B.lv?CVUP.y:0}
const _furq3={x:0,y:0,z:0,w:1},_furq4={x:0,y:0,z:0,w:1};
// the camera: the eye of the movement or the seat (the bridge's frame), put on the ship as 583_cvbridge.js does
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B&&p&&(B.furA||B.fur)){let e;if(B.furA)e=furEval(B.furA,_furE);else e=furEyeAt(B.fur,{});
      const oo=cvBrOff();qRot(p.q,e.x+oo[0],e.y+oo[1],e.z+oo[2],_u);cam.x=p.x+_u.x;cam.y=p.y+_u.y;cam.z=p.z+_u.z;qMul(p.q,qAxis(0,1,0,B.yaw,_furq3),_furq4);qMul(_furq4,qAxis(1,0,0,-B.pitch,_furq3),cam.q)}}catch(err){}return r}}
{const o=cvBrWalkOK;cvBrWalkOK=function(B){if(B&&(B.furA||B.fur))return[B.x,B.z];return o.apply(this,arguments)}}
function furCvCur(B){const e=B.furA?furEval(B.furA,_furE):B.fur?furEyeAt(B.fur,{}):{x:B.x,y:CVBR.eye+(B.cy||0),z:B.z};return{x:e.x,y:e.y,z:e.z,yaw:B.yaw,pitch:B.pitch}}
function furCvSit(B,sp,then){const from=furCvCur(B);B.back={x:B.x,z:B.z,yaw:B.yaw};B.fur=sp;B.by=sp.face;B.bp=sp.k==='lie'?FUR.lieP:FUR.sitP;B.furA={t0:performance.now()/1000,K:furDownKeys(from,sp,B.x,B.z),then};B.furHeld=furMoveKey(B);try{SFX.clunk()}catch(e){}}
function furCvUp(B){if(!B.fur||!B.back||(B.furA&&B.furA.then==='up'))return;const cur=furCvCur(B);B.furA={t0:performance.now()/1000,K:furUpKeys(cur,B.fur,{x:B.back.x,z:B.back.z,yaw:B.back.yaw,ey:furCvFloor(B)+CVBR.eye}),then:'up'}}
// near: the stations as before, and the free berths and seats round you (the bunk room's station lies you on the nearest berth)
function furCvNearSpot(B){let best=null,bd=1e9;const fy=furCvFloor(B);for(const sp of furCvSpots()){if(Math.abs(sp.fy-fy)>.5||sp.link)continue;if(sp.id==='up_bed'||sp.id==='up_win')continue;const d=Math.hypot(sp.x-B.x,sp.z-B.z);if(d<(sp.k==='lie'?1.6:1.2)&&d<bd){bd=d;best=sp}}return best?{d:bd,sp:best}:null}
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);const B=W&&W.cvBr;if(B&&!B.fur&&!B.furA){const n=furCvNearSpot(B);if(n)L.push({id:'fur',x:n.sp.x,z:n.sp.z,name:n.sp.name,sub:n.sp.k==='lie'?'lie down':'sit down',fur:n.sp})}
  for(const s of L){if(s.id==='up_bed')s.sub='lie down on your own bed';else if(s.id==='up_win')s.sub='sit and watch the bow';else if(s.id==='up_bunk')s.sub='lie down on a free berth'}return L}}
{const o=cvBrNear;cvBrNear=function(){const B=W&&W.cvBr;if(B&&B.furA)return null;if(B&&B.fur){const lk=B.fur.link==='up_desk';return{id:'fur_up',x:B.x,z:B.z,name:lk?'Captain\'s desk':'Get up',sub:lk?'the console · W, A, S or D stands you up':'W, A, S or D gets you up too'}}return o.apply(this,arguments)}}
{const o=cvBrUse;cvBrUse=function(){const B=W&&W.cvBr;if(!B||B.climb||FUR.inUse)return o.apply(this,arguments);if(B.furA)return;
  if(B.fur){if(B.fur.link==='up_desk'){cvConToggle(true);return}furCvUp(B);return}
  const s=cvBrNear();if(!s)return o.apply(this,arguments);const all=furCvSpots(),fy=furCvFloor(B);
  if(s.fur){furCvSit(B,s.fur,null);return}
  if(s.id==='up_bunk'){let b=null,bd=1e9;for(const sp of all)if(sp.kind==='cvbunk'){const d=Math.hypot(sp.x-B.x,sp.z-B.z);if(d<bd){bd=d;b=sp}}if(b){furCvSit(B,b,null);return}}
  const sp=all.find(q=>q.id===s.id&&Math.abs(q.fy-fy)<.5);
  if(sp){if(s.id==='up_bed'||s.id==='up_win'){furCvSit(B,sp,null);return}furCvSit(B,sp,'use');return}
  return o.apply(this,arguments)}}
// each frame: the movement plays; at its end the station is used (the helm, a gunner's seat, the desk's console); a walking key
// gets you up; seated, the view turns only so far
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr;if(B){if(B.furA){furEval(B.furA,_furE);B.yaw=_furE.yaw;B.pitch=_furE.pitch;
      if(_furE.done){const A=B.furA;B.furA=null;if(A.then==='up'){B.x=B.back.x;B.z=B.back.z;B.yaw=B.back.yaw;B.pitch=0;B.fur=null;B.back=null}
        else{B.yaw=B.by;B.pitch=B.bp;if(A.then==='use'){const sp=B.fur;if(sp.link==='up_desk')cvConToggle(true);else{B.fur=null;const bk=B.back;B.back=null;if(bk){B.x=bk.x;B.z=bk.z}FUR.inUse=1;try{const fr=W.cvBr;if(sp.link==='helm')cvBrLeave();else{const B2=W.cvBr;const nb=cvBrNear();if(nb&&nb.id===sp.link)cvBrUse();if(W.cvSeat&&bk)W.cvSeat.fromBr={x:bk.x,z:bk.z,yaw:bk.yaw,sp}}}finally{FUR.inUse=0}}}}}}
    else if(B.fur){const rg=B.fur.wide?1.9:1;B.yaw=clamp(B.yaw,B.by-rg,B.by+rg);B.pitch=clamp(B.pitch,B.bp-.5,B.bp+.6);if(!cvConOpen()){const mv=furMoveKey(B);if(!mv)B.furHeld=false;else if(!B.furHeld){B.furHeld=true;furCvUp(B)}}}}}catch(err){console.error(err)}return r},'1898_furseats');}
// out of the helm onto the deck: you stand up out of the chair; out of a gunner's seat the same, back to where you stood
{const o=cvBrEnter;cvBrEnter=function(){const had=!!(W&&W.cvBr);const r=o.apply(this,arguments);try{const B=W&&W.cvBr;if(B&&!had){const sp=furCvSpots().find(q=>q.id==='helm'),e=furEyeAt(sp,{});B.fur=sp;B.back={x:B.x,z:B.z,yaw:B.yaw};B.furA={t0:performance.now()/1000,K:furUpKeys({x:e.x,y:e.y,z:e.z,yaw:0,pitch:FUR.sitP},sp,{x:B.x,z:B.z,yaw:B.yaw,ey:CVBR.eye}),then:'up'}}}catch(e){}return r}}
{const o=cvSeatLeave;cvSeatLeave=function(quiet){const G=W&&W.cvSeat,bk=G&&G.fromBr;const r=o.apply(this,arguments);try{const B=W&&W.cvBr;if(B&&bk&&bk.sp&&!quiet){const sp=bk.sp,e=furEyeAt(sp,{});B.fur=sp;B.back={x:bk.x,z:bk.z,yaw:bk.yaw};B.furA={t0:performance.now()/1000,K:furUpKeys({x:e.x,y:e.y,z:e.z,yaw:sp.face,pitch:FUR.sitP},sp,{x:bk.x,z:bk.z,yaw:bk.yaw,ey:CVBR.eye}),then:'up'}}}catch(e){}return r}}
// ======================================================== a capital's bridge (08_world.js): the command chair, the helm and weapons chairs
// The bridge is drawn 2.5 times a person's size (the eye stands 4.2 up): the movement is scaled to match. The command chair keeps
// its own seat (B.seat); the helm's and the weapons' chairs (×2.45, 589_capbridge.js capBrSeats) sit you before their consoles open.
const FUR_CB={k:2.5,cmd:{k:'sit',x:0,z:-5.9,fy:.56,top:3.75+.56-FUR.eye*2.5,face:0}};
// the crew's chairs at Helm, Weapons, Engineering and Comms (901_bridgecrew.js BRCREW.seats: where each sits, facing its console)
for(const s of BRCREW.seats)FUR_CB[s[0]]={k:'sit',id:s[0],x:s[1],z:s[2],fy:0,top:.54*BRCREW.k,face:s.yaw||0};
function furCbEye(B){return(B.seat?3.75:4.2)+(B.fy||0)}
function furCbCur(B){if(B.furA){const e=furEval(B.furA,_furE);return{x:e.x,y:e.y,z:e.z,yaw:e.yaw,pitch:e.pitch}}if(B.furSeat){const e=furEyeAt(B.furSeat,{},FUR_CB.k);return{x:e.x,y:e.y,z:e.z,yaw:B.yaw,pitch:B.pitch}}return{x:B.x,y:furCbEye(B),z:B.z,yaw:B.yaw,pitch:B.pitch}}
{const o=sitChair;sitChair=function(){const B=W&&W.bridge;if(!B||B.furA)return;const from=furCbCur(B),px=B.x,pz=B.z,oc=openConsole;openConsole=function(){};try{o.apply(this,arguments)}finally{openConsole=oc}
  const sp=FUR_CB.cmd,K=furDownKeys(from,sp,px,pz,FUR_CB.k,4.2),L=K[K.length-1];L.x=0;L.y=3.75+.56;L.z=-5.9;L.yaw=0;L.pitch=-.12;B.furA={t0:performance.now()/1000,K,then:'strat'}}}
{const o=standChair;standChair=function(){const B=W&&W.bridge;if(!B||!B.seat)return o.apply(this,arguments);const cur=furCbCur(B);const r=o.apply(this,arguments);
  if(!FUR.hard)B.furA={t0:performance.now()/1000,K:furUpKeys(cur,FUR_CB.cmd,{x:B.x,z:B.z,yaw:B.yaw,ey:4.2+.28},FUR_CB.k,4.2),then:'up'};return r}}
{const o=openConsole;openConsole=function(id){const B=W&&W.bridge;if(B&&!B.seat&&!B.furSeat&&!B.furA&&id!=='cmd'&&id!=='strat'&&FUR_CB[id]&&!FUR.inUse){const sp=FUR_CB[id];if(Math.hypot(sp.x-B.x,sp.z-B.z)<7){B.back={x:B.x,z:B.z,yaw:B.yaw};B.furSeat=sp;B.furA={t0:performance.now()/1000,K:furDownKeys(furCbCur(B),sp,B.x,B.z,FUR_CB.k,4.2),then:id};return}}return o.apply(this,arguments)}}
{const o=closeConsole;closeConsole=function(){const B=W&&W.bridge;const r=o.apply(this,arguments);try{if(B&&B.furSeat&&!B.furA&&B.back){const cur=furCbCur(B);B.furA={t0:performance.now()/1000,K:furUpKeys(cur,B.furSeat,{x:B.back.x,z:B.back.z,yaw:B.back.yaw,ey:4.2+(B.fy||0)},FUR_CB.k,4.2),then:'up'}}}catch(e){}return r}}
{const o=bridgeUpdate;bridgeUpdate=function(dt){const B=W&&W.bridge;if(!B||!B.furA)return o.apply(this,arguments);furEval(B.furA,_furE);B.yaw=_furE.yaw;B.pitch=_furE.pitch;
  const sp=B.panel;B.panel=B.panel||'_fur';let r;try{r=o.apply(this,arguments)}finally{if(W.bridge===B&&B.panel==='_fur')B.panel=sp}
  if(W.bridge===B&&B.furA&&_furE.done){const A=B.furA;B.furA=null;if(A.then==='up'){B.furSeat=null;if(B.back){B.x=B.back.x;B.z=B.back.z;B.yaw=B.back.yaw;B.back=null}B.pitch=0}
    else{B.yaw=_furE.yaw;B.pitch=_furE.pitch;FUR.inUse=1;try{openConsole(A.then)}finally{FUR.inUse=0}}}return r}}
const _furq5={x:0,y:0,z:0,w:1},_furq6={x:0,y:0,z:0,w:1};
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const B=W&&W.bridge;if(B&&(B.furA||B.furSeat)){const F=B.f,O=bridgeOrigin(F),e=furCbCur(B);qRot(F.q,e.x,e.y,e.z,_u);cam.x=O.x+_u.x;cam.y=O.y+_u.y;cam.z=O.z+_u.z;qMul(F.q,qAxis(0,1,0,e.yaw,_furq5),_furq6);qMul(_furq6,qAxis(1,0,0,-e.pitch,_furq5),cam.q)}}catch(err){}return r}}
// nobody else is drawn in the chair you sit in: the corvette's AI crew (1790_cvseatcrew.js) and a capital's bridge crew
// (901_bridgecrew.js) stand aside for you, from the moment you sit down until you are on your feet
{const o=cvscSeats;cvscSeats=function(){const L=o.apply(this,arguments),B=W&&W.cvBr,sp=B&&B.fur;if(!sp||B.lv)return L;return L.filter(c=>!(c.s.id==='helm'?sp.id==='helm':sp.id==='s'+c.s.i))}}
{const o=brCrewDraw;brCrewDraw=function(){const B=W&&W.bridge,sp=B&&B.furSeat;if(!sp||!sp.id)return o.apply(this,arguments);const sv=BRCREW.seats;BRCREW.seats=sv.map(s=>{if(s[0]!==sp.id)return s;const q=[s[0],1e6,1e6];q.yaw=s.yaw;return q});try{return o.apply(this,arguments)}finally{BRCREW.seats=sv}}}
