//@src 685_depotroom.js
// ============================================================ the Depot and the Station, on foot (user, 5 Dec 2026)
// Docked at a pilot's Depot or Station, "Walk the Depot" on the Overview puts you on the hangar deck. Built from the interior
// kit (…za_interior.js) on the Lair's walk; every screen is one of the dock's own tabs or actions, so nothing new holds goods.
//  DEPOT  hangar (your ship at true size, your stored ships on cradles by the walls, the Fighter Hangar's fighters in racks at
//         the back: the racks show R.hg, so a fighter that hgLive launches leaves its rack; the ship terminal, the shipyard
//         terminal, the cargo area by the door, the mouth looking out on the system) · service passage · tavern (job board,
//         posting, hire corner, news) · workshop (fabricate, Works) · stairs · office (company desk) and quarters (the bed)
//         · command centre over the hangar (live map, map table for the neighbours, defence board, upgrade console).
//         Build-out: every room follows the modules (devOf): Production puts machines on the workshop floor (painted outlines
//         until then), Fighter Hangar adds a rack column a level, Storage adds pallets (their crates follow the store's
//         tonnage, live), Defence adds consoles to the command centre, Life support adds tables, the bar and bunks, Armor
//         thickens the ribs and door frames.
//  STATION the same core behind a locked door (office, quarters, command centre: the owner and officers), the tavern doubled
//         and public, and a public concourse with a wing per building: shipyard overlook over the slip (the hull laid down
//         there at true size), market wing, external storage warehouse, defence gunnery deck, hangar wing (the two extra
//         crews' quarters and their ships). The Forge makes the workshop a full hall. Finishes rise with the level.
//  WHO    owner: everything. Officer (a member of the owner's declared faction at rank Officer or above, or a pilot the owner
//         let run the base): everything but the company desk's Company screen (name, brand, colour). Other guests: walk every
//         room of a Depot (a Station's private rooms stay shut), and use the tavern, jobs, news, fabricating from their own
//         hold and vault, their own ship's fit, repairs and rearming, and the command centre's map. The host checks every
//         dock action against the same roles (dockAction below).
const DRM={W:18,TD:16};
function drRec(P){if(!P||P.docked!=='station'||!S||S.unb)return null;const R=S.stations[P.sector];return R&&R.owner==='player'&&R.kind==='depot'&&R.hull>0?R:null}
// any station you can walk: a pilot's Depot or Station, a power's station or depot, a freeport, an Unbound haven (not the Brood's)
function drAny(P){if(!P||P.docked!=='station'||!S||S.unb)return null;const R=S.stations[P.sector];return R&&R.hull>0&&R.kind!=='hive'&&R.owner!=='brood'?R:null}
function drKey(k){k=k||'me';if(k==='me'&&NET.on){if(!NET.cl)return NET.me||'me';const r=MP.roster&&MP.roster[0];return r&&r[0]||'me'}return k}
function drRole(R,P){P=P||S.player;if(R.owner!=='player')return'guest';const me=drKey(pkeyOf(P)),ow=drKey(R.pid);if(me===ow)return'owner';try{if(baseAcc(R,P))return'officer'}catch(e){}
  if(P.fmem&&drKey(P.fmem)===ow&&(P.frank|0)>=3)return'officer';return'guest'}
function drOwnerName(R){try{const O=baseOwnerP(R);if(!NET.cl&&O&&O.name)return O.name}catch(e){}try{return lvName(drKey(R.pid))}catch(e){}return'another pilot'}
function drOpenOK(){return!!(S&&W&&W.player&&S.player&&!S.training&&drAny(S.player))}
// ---- faction ranks: the founder promotes and demotes (FJ.ranks; rank 3 is Officer). Each member's rank is stamped on its own
// record (P.frank) by the host, so a guest's screen knows its own rank
function fjSetRank(F,k,r){if(!F||!F.decl)return'You lead no faction.';const M=fjMem(F),m=M[k];if(!m)return'No such member.';r=clamp(Math.round(+r)||1,1,4);m.rank=r;const Q=fjPilot(k);if(Q)Q.frank=r;try{const c=NET.host&&readyCl().find(x=>x.pid===k);if(c)sendPR(c,false,true)}catch(e){}keyFeed(k,`${F.decl.name}: you are a ${FJ.ranks[r]} now.`,'info');return`✓ ${m.name} is a ${FJ.ranks[r]} now.`}
function fjStamp(){if(NET.cl||!S||S.unb)return;for(const Q of allPilots()){if(!Q)continue;if(!Q.fmem){if(Q.frank)delete Q.frank;continue}const F=facFounder(Q),m=F&&F.decl&&fjMem(F)[pkeyOf(Q)];const r=m?m.rank||1:0;if((Q.frank|0)!==r){Q.frank=r;try{const k=pkeyOf(Q),c=NET.host&&readyCl().find(x=>x.pid===k);if(c)sendPR(c,false,true)}catch(e){}}}}
// the host's own docking reaches the roster at once (the guests' taverns and cantinas show who is in)
let DR_RK='';
function drRosterSync(){if(!NET.host||!S||!S.player)return;const P=S.player,k=P.sector+':'+(P.docked||'')+':'+(P.colId||'');if(k!==DR_RK){DR_RK=k;try{netRoster()}catch(e){}}}
{const o=scanStep;scanStep=function(dt){const r=o.apply(this,arguments);try{fjStamp();drRosterSync()}catch(e){lrErr(e)}return r}}
{DOCK_ACT.on(["fjrank"],o=>function(act,arg){if(act==='fjrank'){const s=String(arg),i=s.lastIndexOf(':');dockErr=fjSetRank(S.player,s.slice(0,i),s.slice(i+1));return}return o.apply(this,arguments)},'685_depotroom');}
CO_REMOTE.add('fjrank');
{const o=coClick;coClick=function(act,arg){if(act==='fjrank'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// ---- the dock at another pilot's Depot: a guest keeps its own vault there and has none of the owner's screens; an officer
// has the owner's
const DR_OWN=new Set(['dev','uxdev','uxmk','uxhire','mkset','staup','stabld','capbld','depotup','yardbuild','escbuild','frigbuild','hgguard','crewhire','crewjob','crewfire','crewq','pjpost','pjcancel','feeset','fort','baseacc','work']);
const DR_PROXY=new Set(['crewhire','crewjob','crewfire','pjpost','pjcancel','feeset','mkset','hgguard','staup','stabld','capbld']);
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);try{const P=S.player,R=drRec(P);if(R&&c&&c.kind==='station'){const role=drRole(R,P);c.drRole=role;
      if(role==='guest'){c.storage=P.vault;c.storageName='Vault';c.works=false;c.hulls=false;c.drGuest=true;delete c.ownBase;delete c.baseOwner;c.sub=`Visiting ${drOwnerName(R)}'s ${R.pst?'Station':'Depot'} · ${DEF[R.sid].name} · your own hold and vault`}
      else if(role==='officer'){c.ownBase=true;delete c.baseOwner;c.sub=`${drOwnerName(R)}'s ${R.pst?'Station':'Depot'} · ${DEF[R.sid].name} · you are an officer here`}}}catch(e){lrErr(e)}return c}}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(c&&c.drRole==='guest'){for(let i=tabs.length-1;i>=0;i--)if(['works','bjobs','bco','manage'].includes(tabs[i][0]))tabs.splice(i,1);if(!tabs.some(t=>t[0]==='jobs'))tabs.splice(Math.min(tabs.length,2),0,['jobs','Jobs'])}}catch(e){}return r}}
function drArgBase(act,arg){try{return baseOfArg(act,arg)}catch(e){return null}}
{DOCK_ACT.on(null,o=>function(act,arg){try{const P=S.player,R=drRec(P);if(R){const role=drRole(R,P);
      if(role==='guest'&&DR_OWN.has(act)){dockErr=`Not your base: it is ${drOwnerName(R)}'s to run. A guest uses the tavern, jobs, news, its own hold, vault and ship here.`;return}
      if(role==='officer'&&act==='baseacc'){dockErr='Only the owner sets who can run this base.';return}
      if(role==='officer'&&DR_PROXY.has(act)&&!NET.cl){const T=drArgBase(act,arg);if(!T||T===R){const O=baseOwnerP(R);if(O&&O!==P){const g=S.player;S.player=O;try{o.apply(this,arguments)}finally{S.player=g}
            if(String(dockErr).startsWith('✓'))keyFeed(R.pid||'me',`${P.name||'An officer'} at ${R.name}: ${String(dockErr).replace(/^✓ /,'')}`,'info');return}}}}}catch(e){lrErr(e)}return o.apply(this,arguments)},'685_depotroom');}
// ---- hulls on the deck
function drHull(cls,tiers,tune,cvm){const P=S.player;try{let fac=P.faction;try{fac=meshFac({side:'player',fac:W.player.fac,cls,tiers:tiers||{},tune:tune||{}})}catch(e){}let rad=CLASSES[cls]&&CLASSES[cls].radius||12;try{rad=shipStats(P.faction,cls,tiers||{},tune||{}).radius}catch(e){}return lrHull(fac,cls,rad,cls==='corvette'&&cvm?{cvm}:null)}catch(e){lrErr(e);return null}}
function drStored(R,P){return(P.ships||[]).filter(r=>r&&(!r.at||r.at===R.sid)).slice(0,BAY_MAX)}
function drSlip(R){try{if(R.owner!=='player')return S.events.find(e=>(e.type==='escbuild'||e.type==='frigbuild')&&e.sector===R.sid&&e.stage==='building'&&e.att===R.owner)||null;const k=yardKeyOf(R);return S.events.find(e=>(e.type==='escbuild'||e.type==='frigbuild')&&e.att===k&&e.stage==='building')||null}catch(e){return null}}
function drFrame(R){const SE=W.stationEnt,c=SE||R,a=(prHash('drf'+R.sid)%6283)/1000,dx=Math.cos(a),dz=Math.sin(a),rad=(SE&&SE.st&&SE.st.radius)||220;
  return{O:{x:(c.x||0)+dx*(rad*.9+60),y:(c.y||0)-6,z:(c.z||0)+dz*(rad*.9+60)},q:qLook(dx,0,dz,0,1,0,q0())}}
function drStoreCap(R){return 240*(1+(devOf(R).store||0))+(hasB(R,'storage')?600:0)}
// ---- the plan
function drPlan(H){const R=H.R,P0=S.player,d=devOf(R),pub=R.owner!=='player',big=pub&&R.kind!=='depot',pst=!!R.pst||pub,lvl=pub?(big?5:2):pst?staLvl(R):0,B=k=>pub?(big||k==='market'||k==='storage'):pst&&hasB(R,k),role=drRole(R,P0),own=role==='owner'||pub,F=IW.F,F2=2*IW.F,W0=DRM.W,hav=R.owner==='pirate';
  const S0=iwStyle(R.owner,pub?0:pst?.3+.14*lvl:0,R.pid||'me'),P=iwPlan(S0,prHash('dr'+R.sid)%997),HZ=[.95,.64,.1],nm=(k,def)=>iwName(S0,k,def);
  const me=H.me||{hw:6,hl:8,lw:1.6,ll:6,top:5,y:1.5},st=own?drStored(R,P0).map(r=>({r,h:drHull(r.cls,r.tiers,r.tune,r.cvm)})).filter(x=>x.h):[];
  const hgL=d.hangar||0,fcl=['interceptor','striker','heavy'].filter(c=>CLASSES[c]).slice(0,Math.max(1,Math.min(3,hgL))),fh=fcl.map(c=>drHull(c)).filter(Boolean);
  let fw=6,fl=7,ft=4;for(const h of fh){fw=Math.max(fw,h.hw+.8);fl=Math.max(fl,h.hl+.8);ft=Math.max(ft,h.top-.95+1.2)}
  let sw=0,sl=0,stop=0;for(const x of st){sw=Math.max(sw,x.h.hw+1);sl=Math.max(sl,x.h.hl+1);stop=Math.max(stop,x.h.top)}
  const shw=Math.max(14.8,me.hw+1.2),shl=Math.max(15,me.hl+1.5),up=v=>Math.ceil(v/2)*2,cols=Math.ceil(hgL/2);
  const X=up(Math.max(shw+6.7+(st.length?2*sw+3:0),24,hgL?11.5+cols*(2*fw+2)+1:0)),rackD=hgL?2*fl+6:0,D=up(Math.max(2*shl+19,(st.length>=3?2:1)*(2*sl+5)+12)+rackD+6),HH=up(Math.max(21.5,me.top+7,stop+5,F2+7,hgL?2*ft+7:0));
  const mw=Math.min(X-1.4,Math.max(shw+4,22)),mh=Math.min(HH-2.5,Math.max(13,me.top+4));
  const zs1=-D-.4,zs0=-D-4,q=zs0-.4,tz0=q-DRM.TD,deep=tz0-14.4,lock=pst;
  P.names={hangar:pst?'Hangar · public berths':'Hangar',spine:'Service passage',tavern:nm('tavern',pst?'Station tavern':'Tavern'),craft:B('forge')?'Forge hall':'Workshop',stair:'Stairs',office:'Office',bed:'Quarters',hallu:'Upper passage',cc:'Command centre',
    pass:'Concourse passage',conc:nm('conc','Concourse'),market:nm('market','Market wing'),store:'External storage',defence:'Defence platform',crew:'Hangar wing',yard:'Shipyard overlook'};
  const N=P.names;
  // ---- the hangar
  const hg=P.room('hangar',N.hangar,-X,X,-D,0,0,HH,{fcol:scaleC(S0.floor,.62),nofl:1,cell:2.8,arm:d.armor||0,lsp:15,lk:1,lr:17,no:{n:1},nolamp:1});hg.gaps.s.push([-mw,mw,0,mh]);
  const ship={x:0,z:-(shl+11)};P.ship=ship;P.hulls.push({sp:ship,h:H.me});P.dyn.push([ship.x,ship.z,me.lw,me.ll]);
  P.rampAt={x:ship.x+me.lw+1.5,z:ship.z+Math.min(me.hl*.5,me.ll*.6)};P.dyn.push([P.rampAt.x,P.rampAt.z,1.35,.6]);
  P.stn('ramp',P.rampAt.x+2.3,P.rampAt.z,0,P.rampAt.x,P.rampAt.z,'Boarding steps','back aboard: the dock screen',{ly:2.6,nolabel:1});
  const T=(id,k,x,z,y,yaw,name,sub,o,a)=>{P.prop(k,x,z,y,yaw,a);return P.stn(id,x+Math.sin(yaw)*1.2,z+Math.cos(yaw)*1.2,y,x,z,name,sub,Object.assign({ly:k==='board'?2.95:k==='machine'||k==='forge'?3.2:k==='bar'?3.45:2.2},o))};
  const tz=-D+2.6;T('term','console',-4.2,tz,0,0,'Ship terminal','your ship\'s layout and fit',{tab:'upg',label:'Ship · layout & fit',ly:3.5,hc:[1,.62,.15],hcs:'#ffc878'});P.fit={x:-4.2,y:2.3,z:tz-.35};T('yardt','console',-8,tz+2.4,0,0,'Shipyard terminal',own?`hulls and your stored ships · Hangar ${shipsCount(P0)}/${BAY_MAX}`:'the shipyard',{tab:'ship',label:'Shipyard',ly:4.4,hc:[.3,.8,1],hcs:'#9fe8ff'});P.kiosk(4.2,tz,0,0);
  P.prop('holobase',-8,tz-.2,0,0,{});P.holo={x:-8,y:2.3,z:tz-.2};P.term={x:-4.2,z:tz};
  // your stored ships on cradles by the walls
  st.forEach((x,i)=>{const sp={x:(i===1?-1:1)*(X-1.6-sw),z:i<2?-(sl+8):-(3*sl+14)};P.hulls.push({sp,h:x.h});P.dyn.push([sp.x,sp.z,x.h.lw,x.h.ll]);P.prop('cradle',sp.x,sp.z,0,0,{w:Math.max(2,x.h.lw),d:x.h.ll});
    let hn=x.r.cls;try{hn=hullName(P0.faction,x.r.cls)||CLASSES[x.r.cls].name}catch(e){}P.sign(sp.x,x.h.top+1.4,sp.z,hn,{t2:pub?'your ship, stored here':pst?'your private bay':'stored here',far:60,col:'#bfe9ff'})});
  P.sign(0,(me.top||5)+1.8,ship.z,(()=>{try{return`${hullName(P0.faction,P0.cls)} · ${CLASSES[P0.cls].name}`}catch(e){return String(P0.cls)}})(),{t2:pst&&(pub||role!=='owner')?'public berth 1':'your ship',far:70,col:'#bfe9ff'});
  if(pst){P.sign(-mw*.5,5,-6,'Public berths',{t2:'visiting pilots',far:60,big:1});for(const s of[-1,1])P.prop('fence',s*(shw+3.2),-D*.45,0,Math.PI/2,{len:Math.min(30,D*.5),sw:Math.min(30,D*.5)/2,sd:.1})}
  // the Fighter Hangar's racks at the back: a column of two for each level
  P.racks=[];for(let j=0;j<hgL;j++){const s=j%2?-1:1,i=Math.floor(j/2),x=s*(11.5+(i+.5)*(2*fw+2)),z=-D+fl+2.6;P.prop('rackframe',x,z,0,0,{w:fw,d:fl,h:2*ft+1.6,ys:[ft+.6,2*ft+1.5]});P.racks.push({x,z,y:0},{x,z,y:ft-.1});P.so(x-fw,z,.3,fl,0);P.so(x+fw,z,.3,fl,0)}
  if(hgL)P.sign(0,3.4,-D+2*fl+6,'Fighter racks',{t2:Hh=>{const R2=Hh.R,o=WORLDS[R2.sid]?WORLDS[R2.sid].ents.filter(e=>e.hgSid===R2.sid&&e.alive).length:0;return`${(R2.hg||[]).length} ready${o?` · ${o} launched`:''} · ${hgCap(R2)} bays`},far:50,big:1});
  else P.prop('outline',-18,-D+6,0,0,{w:10,d:8}),P.sign(-18,1.4,-D+6,'Rack bay',{t2:'needs a Fighter Hangar module',far:26});
  P.hgSig='';P.hullsNow=Hh=>{const L=Hh.R.hg||[],sig=L.map(h=>h.cls).join(',');if(sig!==P.hgSig||!P.hgHulls){P.hgSig=sig;P.hgHulls=P.hulls.slice();L.forEach((h,i)=>{const rk=P.racks[i],hh=rk&&drHull(h.cls);if(hh)P.hgHulls.push({sp:rk,h:Object.assign({},hh,{y:hh.y+rk.y})})})}return P.hgHulls};
  // the cargo area by the door: pallets by the Storage level, crates by the store's tonnage (live)
  P.stacks=[];{const n=2+2*(d.store||0),cx=X-3.4;for(let i=0;i<n;i++){const x=cx-(i%2)*3.4,z=-5-Math.floor(i/2)*3.4;P.prop('pallet',x,z,0,0,{w:2.9,d:2.9,n:i%3===2?2:4});P.so(x,z,1.45,1.45,0);P.stacks.push({x,z,y:1.28,cols:2,rows:2,lay:2})}
    {const zE=-5-Math.ceil(n/2)*3.4-1.2;P.prop('container',cx+.9,zE-3.2,0,0,{i:1});P.prop('container',cx+.9,zE-3.2,2.66,0,{i:3});P.prop('container',cx-2,zE-3.2,0,0,{i:4});P.prop('container',cx-11.2,-3.9,0,Math.PI/2,{i:0,len:6,sw:1.25,sd:3.05});P.prop('loader',cx-9.6,-9.5,0,2.3,{});
      P.prop('shelf',X-.55,zE-10.5,0,-Math.PI/2,{len:6,h:3.6,fill:.9});P.prop('crates',-(X-3.6),-5.2,0,.4,{n:11});P.prop('container',-(X-2.4),-11.5,0,0,{i:2});}
    for(let i=n;i<8;i++)P.prop('outline',cx-(i%2)*3.4,-5-Math.floor(i/2)*3.4,0,0,{w:2.9,d:2.9});
    P.stackOf=()=>invMass(H.R.stock)/Math.max(1,drStoreCap(H.R));T('cargo','console',cx-6.6,-6.5,0,-Math.PI/2,'Cargo area',!pub&&role!=='guest'?'your hold and the Depot\'s store':'your hold and your vault here',{tab:'storage',label:'Cargo',ly:2.5,hc:[.75,1,.4],hcs:'#d8ff9a'})}
  // the bay's working clutter along its walls and its shell (the kit's hangar pass), clear of the cargo area, the freight by
  // the mouth, the stored ships, the racks and where you step off your ship
  {const zE=-5-Math.ceil((2+2*(d.store||0))/2)*3.4-1.2,keep=[{s:1,z0:zE-15,z1:0,tall:0},{s:-1,z0:-16,z1:0},{s:1,z0:ship.z-4,z1:ship.z+shl*.5+7}];st.forEach((x,i)=>{const zc=i<2?-(sl+8):-(3*sl+14);keep.push({s:i===1?-1:1,z0:zc-sl-1,z1:zc+sl+1,tall:1})});
    // hangar crew: one carrying freight along the lane's edge, one at the terminals, two talking by the ship (a station; a Depot with life support)
    if(pst||(d.life||0)>=1){P.person({path:[[mw-5,-6],[mw-5,-D+rackD+12]],sp:1,role:'crew',act:'carry',room:'hangar'});P.person({x:-1.2,z:-D+5,yaw:Math.PI,role:'crew',act:'work',room:'hangar'});if(pst){P.person({x:-(shw+5),z:ship.z+3,yaw:.4,role:'crew',act:'talk',room:'hangar'});P.person({x:-(shw+4.6),z:ship.z+4.3,yaw:.4+Math.PI,role:'pilot',act:'talk',room:'hangar'})}}
    if(hgL)keep.push({s:0,z0:-D,z1:-D+rackD+1,tall:1});P.hgc={X,D,HH,mw,mh,S:S0,keep,back:Math.max(12,rackD+2)};iwHangar(P,P.hgc)}
  // ---- behind the hangar: the service passage, the tavern, the workshop
  P.room('spine',N.spine,-W0,W0+3,zs0,zs1,0,3.4,{arm:d.armor||0});P.door('hangar','spine',0,3,{top:3});
  const tav=P.room('tavern',N.tavern,-W0,-2,pst?deep:tz0,q,0,Math.min(4.4,IW.gh*S0.hK),{arm:d.armor||0,banner:pst});P.door('spine','tavern',-10,2.4);
  const cf=P.room('craft',N.craft,2,W0,B('forge')?deep:tz0,q,0,4.4,{arm:d.armor||0});P.door('spine','craft',10,2.4);
  // the tavern: tables and the bar by Life support
  {const life=d.life||0,z0=tav.z0,nt=2+2*life+(pst?4+lvl:0),rows=pst?5:3;let k=0;const seats=[];
    {const rows=Math.ceil(nt/3),room=(q-4.5)-(z0+6.2),sp=rows>1?Math.min(4.2,Math.max(3.3,room/(rows-1))):0;for(let i=0;i<nt;i++){const x=-W0+4.2+(i%3)*3.7,z=z0+6.2+Math.floor(i/3)*sp;if(z>q-3.2)break;P.prop('table',x,z,0,i*.7,{mug:1});seats.push([x,z]);k++}}
    if(life>=1||pst){const L=pst?8:5;T('barkeep','bar',-W0+2+L/2,z0+2.4,0,0,pst?'The bar · rumours':'The bar',pst?'what the traders say of the neighbouring systems':'the traffic the crews talk about',{panel:'rumour',len:L,ly:2.4},{len:L});P.person({x:-W0+2+L/2,z:z0+1.5,yaw:0,tint:scaleC(S0.acc,.8),room:'tavern'})}
    else{P.prop('outline',-W0+5,z0+2.2,0,0,{w:5,d:1.4});P.sign(-W0+5,1.3,z0+2.2,'Bar',{t2:'needs Life support',room:'tavern'})}
    T('jobs','board',-2.12,q-4,0,-Math.PI/2,'Job board','the work on offer here',{tab:'jobs',alt:hav?'marks':'bmjobs'},{n:8});
    T('post','board',-2.12,q-7.4,0,-Math.PI/2,'Posting desk','post a job from this base · the crews\' work',{tab:'manage',hsub:'post',perm:'off'},{n:3,c:[.7,.74,.8]});
    if(pst)T('bounty','board',-2.12,q-10.8,0,-Math.PI/2,'Bounty board','contracts and marks',{tab:hav?'wanted':'bmjobs',alt:'jobs'},{n:6,c:[.8,.66,.6]});
    T('hire','console',-W0+.7,q-3,0,Math.PI/2,'Hire corner',pub?'pilots for hire':'the pilots who fly from here',pub?{tab:'hire',alt:'home'}:{panel:'hire'});
    P.prop('bigscreen',-W0+.12,q-8,0,Math.PI/2,{w:3.6,h:2});P.stn('news',-W0+2,q-8,0,-W0,q-8,'News screen','the galaxy\'s news',{panel:'news'});P.kiosk(-4,q-1,0,Math.PI);
    for(let i=0;i<Math.min(life,2);i++){P.prop('bunk',-3.4,z0+1.2+i*1.5,0,0,{});P.prop('locker',-2.5,z0+4+i*.95,0,-Math.PI/2,{})}
    const np=Math.min(seats.length*2,2+2*life+(pst?4+2*lvl:0));for(let i=0;i<np;i++){const s=seats[i%seats.length],an=(i<seats.length?0:1)/3*TAU+.4+(i%seats.length)*.7;P.person({x:s[0]+Math.cos(an)*1.05,z:s[1]+Math.sin(an)*1.05,yaw:Math.atan2(-Math.cos(an),-Math.sin(an)),sit:1,room:'tavern'})}
    for(let i=0;i<4;i++)P.gspots.push([-5-i*1.3,q-12.6+((i%2)*.9)]);
    if(pst&&lvl>=2)P.prop('sofa',-4,q-14.5,0,-Math.PI/2,{})}
  // the workshop: a bare bench until Production; a machine a level; the forge hall
  {const pr=d.prod||0,z0=cf.z0;P.prop('workbench',6,q-1.2,0,Math.PI,{tools:pr>=1});
    if(pr>=1||pub)T('fab','machine',W0-1.8,q-5,0,-Math.PI/2,'Fabricator','fabricate parts, Lattice and Cores',{tab:'fab'},{t:0});else{P.prop('outline',W0-1.8,q-5,0,0,{w:2.2,d:2.8});P.stn('fab',W0-3.4,q-5,0,W0-1.8,q-5,'Fabricator bay','a bare bench until Production',{off:'Needs a Production module (level 1).'})}
    if(pr>=2||big){T('hullline','machine',W0-1.8,q-10,0,-Math.PI/2,'Hull line','build hulls here',{tab:'ship'},{t:1});P.prop('scaffold',10,q-11,0,0,{w:5,h:3.6,d:3})}else{P.prop('outline',W0-1.8,q-10,0,0,{w:2.2,d:2.8});P.sign(W0-1.8,1.3,q-10,'Hull line',{t2:'needs Production level 2',room:'craft'})}
    T('works','console',3.2,q-8,0,Math.PI/2,'Works console','the modules of this base',{tab:'manage',hsub:'modules',perm:'off'});P.kiosk(4,q-1,0,Math.PI);P.prop('crates',5,q-13.5,0,.3,{n:2+pr*2});
    if(B('forge')){T('forge','forge',10,z0+2.4,0,0,'Forge','no fee: smelt and fabricate',{tab:'fab'});P.prop('machine',W0-1.8,tz0-4,0,-Math.PI/2,{t:2});P.prop('machine',W0-1.8,tz0-9,0,-Math.PI/2,{t:1});P.prop('longtable',7,tz0-6,0,Math.PI/2,{len:6});P.prop('crates',4.5,z0+5,0,0,{n:6});P.person({x:8.2,z:tz0-6,yaw:-Math.PI/2,room:'craft'});P.person({x:10,z:z0+4.7,yaw:Math.PI,room:'craft'})}}
  // ---- the stairs, the office and quarters, the command centre
  P.room('stair',N.stair,W0+.4,W0+6.2,q-14.6,q,0,F2+4.4,{nozone:1,bare:1,lsp:5,lk:.7,dado:0});P.door('spine','stair',W0+1.7,2,{lock,la:pst?'Private · stairs':'Stairs',lb:N.spine});
  P.zone('stair',W0+.75,W0+2.9,q-1.5,q-.3,0,lock);P.stair('stair',W0+.4,W0+3,q-1.2,q-12.2,0,F,lock);P.zone('stair',W0+.75,W0+5.85,q-14.25,q-12.2,F,lock);P.stair('stair',W0+3.4,W0+6.2,q-12.2,q-1.2,F,F2,lock);P.zone('stair',W0+3.75,W0+5.85,q-1.2,q-.35,F2,lock);
  const of=P.room('office',N.office,.2,W0,tz0,q,F,4.2,{lock,banner:1});P.door('office','stair',q-13.3,2,{lock,la:'Stairs',lb:N.office});
  P.room('bed',N.bed,-11,-.2,tz0+5,q,F,4.2,{lock});P.door('office','bed',q-4,2,{lock});
  P.room('hallu',N.hallu,-10.5,W0+6.2,zs0,zs1,F2,3.2,{lock,bare:1});P.door('hallu','stair',W0+4.8,2,{lock,la:'Stairs',lb:N.hallu});
  const cc=P.room('cc',N.cc,-10,10,-D,-D+10,F2,4.6,{lock,lsp:7});P.door('hallu','cc',0,2.2,{lock});cc.gaps.s.push([-9.4,9.4,F2+.9,F2+3.8,1]);
  T('desk','desk',9,q-8,F,-Math.PI/2,'Company desk','the company, this base and its market',{panel:'desk',perm:'off'});P.prop('rug',6,q-8,F,0,{w:5,d:4});P.prop('sofa',3,tz0+1,F,0,{});P.prop('shelf',W0-.5,q-3,F,-Math.PI/2,{len:3,h:2.2,fill:.6});
  if(pst){P.prop('planter',1.4,q-1.4,F,0,{});P.prop('planter',W0-1.4,tz0+1.4,F,0,{});if(lvl>=3)P.prop('statue',10,tz0+1.4,F,0,{})}
  P.screen([W0-.12,F+3.4,q-10.4],[W0-.12,F+3.4,q-5.6],[W0-.12,F+1.3,q-10.4],480,210,(c,w,h,Hh,SF)=>drLogoScreen(c,w,h,Hh.R,SF),'office');
  P.prop('bed',-9.72,tz0+6.4,F,0,{});P.bed={x:-9.72,z:tz0+6.4,y:F,ex:-10.17,ez:tz0+6.4,lie:Math.PI/2};P.stn('bed',-9.4,tz0+8.2,F,-9.72,tz0+6.4,'Bed','lie down: heat cools faster',{perm:pst?'off':'all'});P.prop('locker',-.9,tz0+6,F,-Math.PI/2,{});P.stn('lockr',-1.9,tz0+6,F,-.9,tz0+6,'Loadout locker','your weapon, armour and utility items on foot',{});P.prop('rug',-6,q-3,F,0,{w:4,d:3});if(pst)P.prop('planter',-10,q-1.2,F,0,{});
  // the command centre: the big map, the map table, the defence board, the upgrade console; a console more per Defence level
  T('map','maptable',0,-D+5,F2,0,'Map table','this system, or a neighbour one jump away',{panel:'map',perm:pst?'off':'all'});
  T('up','console',-6,-D+1,F2,0,'Upgrade console',pst?'the Station\'s buildings and modules':'modules · raise to a Station',{panel:'up',perm:'off'});
  T('defb','console',6,-D+1,F2,0,'Defence console','guns, battery, fighter wings',{panel:'def',perm:pst?'off':'all'});P.kiosk(3,-D+1,F2,0);
  for(let i=0;i<Math.min(4,d.def||0);i++)P.prop('console',-7.5+i*5,-D+8.8,F2,Math.PI,{c:[.9,.4,.25]});for(let i=Math.min(4,d.def||0);i<4;i++)P.prop('outline',-7.5+i*5,-D+8.8,F2,0,{w:1.8,d:.8});
  P.mapQ={a:[-9.86,F2+4.2,-D+8.2],b:[-9.86,F2+4.2,-D+2.6],c:[-9.86,F2+.6,-D+8.2]};
  P.screen(P.mapQ.a,P.mapQ.b,P.mapQ.c,870,560,(c,w,h,Hh,SF)=>drMapScreen(c,w,h,Hh,Hh.R,SF),'cc');
  P.screen([9.86,F2+4.2,-D+2.6],[9.86,F2+4.2,-D+8.2],[9.86,F2+.6,-D+2.6],870,560,(c,w,h,Hh,SF)=>drDefScreen(c,w,h,Hh,Hh.R,SF),'cc');
  // ---- the Station: the public concourse and a wing for each building
  if(pst){const CW=10+lvl,cz1=deep-.4,cz0=cz1-46,ch=Math.min(9,(6+.5*lvl)*Math.max(1,S0.hK*.9));
    P.room('pass',N.pass,-1.6,1.6,deep,q,0,3.4,{bare:1});P.door('spine','pass',0,2.2,{la:N.conc});
    P.room('conc',N.conc,-CW,CW,cz0,cz1,0,ch,{banner:1,cell:2.4});P.door('pass','conc',0,2.2,{la:N.conc,lb:'Hangar · private rooms'});P.door('tavern','conc',-7,2.6);if(B('forge'))P.door('craft','conc',7,2.6);
    const zc=(cz0+cz1)/2;P.kiosk(2.6,cz1-1.2,0,Math.PI);P.sign(0,ch-1,cz1-6,R.name,{big:1,far:60,t2:pub?sideName(R.owner):`level ${lvl} of 5 · ${drOwnerName(R)}`,col:'#f0d28c'});
    // the garden: planters at once, grass and trees from level 2, the fountain from 4
    for(const s of[-1,1])for(let i=0;i<1+Math.floor(lvl/2);i++)P.prop('planter',s*(CW-1.6),zc-12+i*12,0,0,{});
    if(lvl>=2){P.prop('grass',0,zc,0,0,{w:Math.min(7,CW-5),d:12,n:8+lvl*3});for(const dz of[-4,4])P.prop('tree',0,zc+dz,0,0,{});P.so(0,zc,Math.min(7,CW-5)/2,6,0)}else P.prop('outline',0,zc,0,0,{w:5,d:10});
    if(lvl>=4){P.prop('fount',0,zc-12,0,0,{});P.prop('fount',0,zc+12,0,0,{})}if(lvl>=3)for(const s of[-1,1])for(const dz of[-9,9])P.prop('sofa',s*(CW-4.4),zc+dz,0,s>0?-Math.PI/2:Math.PI/2,{});
    if(lvl>=5)for(const s of[-1,1])for(const dz of[-18,0,18])P.prop('pillar',s*(CW-3),zc+dz,0,0,{h:ch,r:.45});
    // people: traders and pilots on their rounds, more with the level; an officer from level 3
    const lane=CW-5.6;for(let i=0;i<3+2*lvl;i++){const s=i%2?-1:1,a=cz0+3+(i*7.3)%38,b=cz1-3-(i*5.1)%30;P.person({path:[[s*lane,a],[s*lane,b],[s*(lane-1.4),b],[s*(lane-1.4),a]],sp:.9+(i%4)*.2,room:'conc'})}
    if(lvl>=3)P.person({x:3.4,z:cz1-4,yaw:Math.PI*.9,tint:scaleC(S0.acc,1.1),sc:1.04,room:'conc'});
    for(let i=0;i<Math.min(3,lvl);i++){const x=(i%2?-1:1)*(CW-7.6),z=zc-14+i*13;P.person({x,z,yaw:Math.PI/2,act:'talk',room:'conc'});P.person({x:x+1.1,z:z+.2,yaw:-Math.PI/2,act:'talk',room:'conc'})}
    const wing=(k,id,sx,zz0,body,ww,wd)=>{ww=ww||22;wd=wd||20;const x0=sx<0?-CW-.4-ww:CW+.4,x1=x0+ww,zm=zz0+10;if(!B(k)){P.shutter('conc',sx<0?'w':'e',zm,4,pub?'Closed':`${STA.B[k][0]} · berth open`);return}
      const Rm=P.room(id,N[id],x0,x1,zm-wd/2,zm+wd/2,0,Math.min(7,(5+.3*lvl)*Math.max(1,S0.hK*.9)),{banner:1});P.door('conc',id,zm,4,{top:3.2});body(Rm,sx<0?x1:x0,sx)};
    wing('market','market',-1,cz1-22,(Rm,xd,sx)=>{for(let i=0;i<6;i++){const x=Rm.x0+4+(i%3)*6.5,z=Rm.z0+(i<3?2.2:17.8);P.prop('stall',x,z,0,i<3?0:Math.PI,{i});P.person({x,z:z+(i<3?-1.3:1.3),yaw:i<3?0:Math.PI,room:'market'})}
      T('mkt','console',Rm.x0+1,Rm.z0+10,0,Math.PI/2,'Trading desk',pub?'the market here':'what this base buys and sells',pub?{tab:hav?'fence':'market',alt:'trade'}:{tab:'manage',hsub:'market',perm:'off'});P.prop('bigscreen',Rm.x0+.12,Rm.z0+5,0,Math.PI/2,{w:4,h:2.2,c:[.1,.22,.16]});P.stn('runs',Rm.x0+2,Rm.z0+5,0,Rm.x0,Rm.z0+5,'Price board','best runs from here',{tab:'trade'});
      for(let i=0;i<6;i++)P.person({path:[[Rm.x0+4+i*2.6,Rm.z0+5],[Rm.x0+6+i*2.2,Rm.z0+15],[Rm.x1-3,Rm.z0+10]],sp:.8+i*.12,room:'market'})});
    wing('storage','store',1,cz1-22,(Rm)=>{P.wstacks=[];for(let i=0;i<10;i++){const x=Rm.x0+4+(i%5)*3.8,z=Rm.z0+(i<5?4:15);P.prop('pallet',x,z,0,0,{w:3.2,d:3.2});P.so(x,z,1.6,1.6,0);P.wstacks.push({x,z,y:.16,cols:2,rows:2,lay:4})}
      T('wh','console',Rm.x0+11,Rm.z0+10,0,-Math.PI/2,'Warehouse terminal',pub?'your vault here':'the store · traders take and bring twice the lot',{tab:'storage',perm:pub?'all':'off'});P.prop('shelf',Rm.x1-.5,Rm.z0+10,0,-Math.PI/2,{len:8,h:3.6});P.person({path:[[Rm.x0+3,Rm.z0+9.5],[Rm.x1-3,Rm.z0+9.5]],sp:1,room:'store'})});
    wing('defence','defence',-1,cz0+2,(Rm)=>{Rm.gaps.w.push([Rm.z0+2,Rm.z1-2,1,3.6,1]);for(let i=0;i<3;i++)P.prop('gunseat',Rm.x0+2.6,Rm.z0+4+i*6,0,-Math.PI/2,{});T('guns','console',Rm.x0+12,Rm.z0+1,0,0,'Gunnery board','the guns: +50% with this platform',{panel:'def'});
      for(let i=0;i<2;i++)P.person({x:Rm.x0+2.5,z:Rm.z0+4+i*12,yaw:-Math.PI/2,sit:1,act:'sitwork',room:'defence',tint:scaleC(S0.acc,.9)});P.sign(Rm.x0+1,4.3,Rm.z0+10,'Gun deck',{t2:'the batteries stand outside this glass',room:'defence'})});
    wing('hangar','crew',1,cz0+2,(Rm)=>{const cr=(R.crew||[]).slice(-2),hs=cr.map(c=>drHull(c.cls)).filter(Boolean);
      // (6 Dec 2026, user: "the hangar wing overlooks something that is completely empty") with fewer than two crews' ships below, visiting hulls of the local traffic stand on the other pads
      for(const c of['freighter','striker'].slice(0,2-hs.length)){const h=drHull(c);if(h){h.vis=1;hs.push(h)}}let dw=10,dl=10,dt=8;for(const h of hs){dw=Math.max(dw,h.hw+2);dl=Math.max(dl,h.hl+2);dt=Math.max(dt,h.top+4)}
      for(let i=0;i<2;i++){P.prop('bunk',Rm.x0+1.6+i*2.5,Rm.z0+.9,0,0,{});P.prop('locker',Rm.x0+6.2+i*1,Rm.z0+.5,0,0,{})}P.prop('table',Rm.x0+3,Rm.z1-2.2,0,0,{mug:1});T('crewc','console',Rm.x0+8.6,Rm.z1-.7,0,Math.PI,'Crew roster','the pilots who fly from here',{tab:'manage',hsub:'crews',perm:'off'});
      const zm=(Rm.z0+Rm.z1)/2,Ld=Math.max(20,2*(2*dl+2)+2);Rm.gaps.e.push([Rm.z0+1.2,Rm.z1-1.2,1,Math.min(Rm.h-.6,4),1]);const dk=P.room('deck2','Second deck',Rm.x1+.4,Rm.x1+.4+2*dw+6,zm-Ld/2,zm+Ld/2,-3,dt+4,{nozone:1,cell:3,lsp:12,bare:1});
      // (Matt, 11 Dec 2026: "from the shipyard I can see into my hangar ... there's no wall where there should be one") the deck
      // had no west wall at all, so where it runs past the crew room (beside the storage wing, out into the slip) it stood open:
      // its west wall now stands, open only behind the crew room's window
      dk.gaps.w.push([Rm.z0+1.2,Rm.z1-1.2,1,Math.min(Rm.h-.6,4)]);
      const pads=[];hs.forEach((h,i)=>{const sp={x:dk.x0+dw+3,z:zm+(hs.length>1?(i?1:-1)*(dl+1):0)},e={sp,h:Object.assign({},h,{y:h.y-3})};P.hulls.push(e);if(h.vis)(P.visH=P.visH||[]).push({e,y0:e.h.y,ph:i*37});P.prop('cradle',sp.x,sp.z,-3,0,{w:h.lw,d:h.ll});pads.push([sp.x-(dk.x0+dk.x1)/2,sp.z-zm,h.hw+1,h.hl+1])});
      P.prop('deckdress',(dk.x0+dk.x1)/2,zm,-3,0,{hw:(dk.x1-dk.x0)/2,hl:Ld/2,h:dt+4,pads});P.deck2={x0:dk.x0,x1:dk.x1,z0:dk.z0,z1:dk.z1,y:-3,h:dt+4};
      // a visiting ship now and then lifts a little off its pad on its thrusters and settles again
      if(P.visH){const o=P.hullsNow;P.hullsNow=Hh=>{try{for(const v of P.visH){const u=((W.t+v.ph)%75)/75,k=u<.72?0:Math.sin(Math.PI*(u-.72)/.28);v.e.h.y=v.y0+2.2*k*k+(k>0?.06*Math.sin(W.t*5):0)}}catch(e){}return o?o(Hh):P.hulls}}
      P.sign(Rm.x1-1,4.4,zm,'Second deck',{t2:cr.length?cr.map(c=>c.name).join(' · '):'no crews yet',room:'crew'});for(let i=0;i<Math.min(2,cr.length);i++)P.person({x:Rm.x0+3+(i?1.05:-1.05),z:Rm.z1-2.2,yaw:i?-Math.PI/2:Math.PI/2,sit:1,room:'crew'})},B('storage')?22:11,10);
    // the shipyard: an overlook over the slip, the hull laid down there at its true size
    if(B('yard')){const ev=drSlip(R),cls=ev&&ev.type==='frigbuild'?'carrier':'escort',sh=drHull(cls)||{hw:40,hl:80,top:30,y:12},SW=Math.max(CW+8,sh.hw+14),SL=2*sh.hl+30,sy=-Math.min(14,Math.max(6,sh.top*.3));
      const ov=P.room('yard',N.yard,-CW,CW,cz0-7.4,cz0-.4,0,5,{bare:0});P.door('conc','yard',0,5,{top:3.4});ov.gaps.n.push([-CW+1,CW-1,.9,4.3,1]);
      // (5 Dec 2026, user: the slip "needs to more directly look like the orbital shipyards, lots of open space, girders around
      // the construction, robots") the slip is open void: a cage of girders round the hull (the yard building's own colours),
      // the hull part built by how far the build has come, its blueprint in light over it, and the yard's robots at work
      const VX=sh.hw+90,VL=2*sh.hl+170,zc0=cz0-7.8-VL/2;P.room('slip','Slip',-VX,VX,cz0-7.8-VL,cz0-7.8,sy-80,sh.top+190,{nozone:1,no:{s:1},cell:60,nolamp:1,bare:1,dado:0,void:1});
      const sp={x:0,z:zc0};P.slip={sp,h:Object.assign({},sh,{y:sh.y+sy+6}),cls};P.yard={x:0,z:zc0,y0:sy+2,hw:sh.hw+7,hl:sh.hl+9,hh:Math.max(14,sh.top+9),hull:sh};
      T('slipc','console',-4,cz0-6.3,0,0,'Slip console','capital ships: Escorts from level 3, a Carrier at 5',{panel:'slip'});
      P.sign(0,4.6,cz0-7.2,'The slip',{t2:Hh=>{const e=drSlip(Hh.R);return e?`${e.type==='escbuild'?'An Escort':'A Carrier'} on the slip · ${Math.round(drSlipP(e)*100)}% built · ${fmtT(Math.max(0,e.until-S.T))} to launch`:'empty: the yard\'s robots stand idle'},room:'yard',big:1})}
    else P.shutter('conc','n',0,5,pub?'Closed':'Shipyard · berth open')}
  // ---- what the room builder can't say in rooms: the hangar's back wall round the command centre, the centre's shell, the
  // mouth's curtain, the deck markings, the stair landings
  P.extra=(g,gl,glow,fires,K)=>{try{iwHangarShell(g,gl,glow,K,P.hgc)}catch(e){lrErr(e)}if(P.yard)try{drYardCage(g,Object.assign({glow},K),P.yard,S0)}catch(e){lrErr(e)}const{bx,sheet,lamp,v}=K,ST=S0.metal,WM=S0.lightC,CY=[.72,.93,1],wc=S0.wall;
    const bw=(x0,x1,y0,y1)=>{if(x1-x0>.05&&y1-y0>.05)sheet([x0,y0,-D],[x1-x0,0,0],[0,y1-y0,0],[0,0,-1],0,2.6,wc)};bw(-X,-10.3,0,HH);bw(10.3,X,0,HH);bw(-10.3,-1.5,0,F2-.5);bw(1.5,10.3,0,F2-.5);bw(-1.5,1.5,3,F2-.5);bw(-10.3,10.3,F2+5.1,HH);
    bx(0,F2-.29,-D+5.15,20.8,.5,10.4,v(ST));bx(0,F2+4.89,-D+5.15,20.8,.5,10.4,v(ST));for(const s of[-1,1]){bx(s*10.22,F2+2.3,-D+5.15,.3,5.1,10.4,v(ST));bx(s*9,F2/2-.25,-D+9.6,.4,F2-.5,.4,S0.trim);bx(s*9.75,F2+2.35,-D+10.22,.6,2.9,.3,v(ST))}
    bx(0,F2+.2,-D+10.22,20.6,1.4,.3,v(ST));bx(0,F2+4.45,-D+10.22,20.6,1.3,.3,v(ST));bx(0,F2-.62,-D+10.2,12,.16,.06,S0.acc,.8);
    for(let z=-4;z>-D+rackD+8;z-=4){for(const s of[-1,1])bx(s*(mw-3.2),.012,z,.3,.02,2.1,CY,.92);bx(0,.012,z,.16,.02,1.6,WM,.8)}bx(0,.012,-2.3,2*mw,.02,.32,HZ,.55);
    for(const s of[-1,1]){bx(s*(mw+.9),mh/2,-.5,1.8,mh,1,ST);}bx(0,mh+.9,-.5,2*mw+3.6,1.8,1,ST);bx(0,mh+.9,-1.02,mw*1.2,.5,.06,S0.acc,.85);
    {const n=Math.max(2,Math.round(D/15)),m=Math.max(2,Math.round(X/11));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=-X+2*X*(j+.5)/m,z=-D*(i+.5)/n;if(Math.abs(x)<10.5&&z<-D+10.5)continue}
      for(const s of[-1,1])for(let i=0;i<n;i++)lamp(s*(X-1.2),7.5,-D*(i+.5)/n,.8,11)}
    if(pst)for(const s of[-1,1])bx(s*(shw+3.2),.012,-D*.45,.16,.02,Math.min(30,D*.5),S0.acc,.7);
    bx(W0+3.3,F-.15,q-13.4,5.8,.3,2.4,v(ST));bx(W0+4.8,F2-.15,q-.6,2.8,.3,1.2,v(ST));bx(W0+3.2,F2/2+.5,q-6.7,.2,F2+1,11,v(S0.trim));
    for(let i=0;i<(d.armor||0);i++)for(const s of[-1,1])bx(s*(X-.5-i*.15),HH*.3+i*3,-D/2,.5,1.2,D-4,v(S0.trim))};
  try{iwFit(P,{tavern:'tavern',craft:'shop',office:'office',bed:'bed',cc:'cc',conc:'conc',market:'market',store:'store',defence:'defence',crew:'crew',yard:'yard'})}catch(e){lrErr(e)}
  P.field={mw,mh,z:-.9,c:mixC(S0.acc,[.45,.8,1],.6)};
  P.spawn=[P.rampAt.x+3.4,P.rampAt.z+1.6,-.5,0];
  return P}
// ---- screens in the rooms
function drLogoScreen(c,w,h,R,SF){const col=R.owner==='player'?coCol(R.pid||'me'):sideCol(R.owner);c.fillStyle='#0a0d16';c.fillRect(0,0,w,h);c.strokeStyle=col;c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);let li=0,nm=R.name;try{const O=baseOwnerP(R);if(O&&O.co){li=O.co.logo|0}const N=S.brandOf&&S.brandOf[R.pid||'me'],B=N!=null&&S.brands&&S.brands[N];if(B&&B.name)nm=B.name;if(B&&B.logo!=null)li=B.logo|0}catch(e){}
  try{const L=CO_LOGO[li]||CO_LOGO[0];c.save();c.translate(h/2+10,h/2);c.scale(h*.36,h*.36);c.fillStyle=col;c.fill(new Path2D(L.d));c.restore()}catch(e){}
  c.textAlign='left';c.fillStyle='#ece4cf';c.font=`700 34px ${SF}`;c.fillText(String(nm).toUpperCase().slice(0,18),h+30,h/2-6);c.font=`500 20px ${SF}`;c.fillStyle='#9fb4cf';c.fillText(`${R.pst?'Station · level '+staLvl(R):'Depot · level '+depLvl(R)} · ${DEF[R.sid].name}`,h+30,h/2+26)}
function drMapScreen(c,w,h,H,R,SF){if(W.t-H.mapT>.5||W.t<H.mapT){H.mapT=W.t;try{lrMapDraw(H)}catch(e){lrErr(e)}}if(H.mapCv)c.drawImage(H.mapCv,0,0,h,h);const I=H.mapInfo||{},x=h+18;c.textAlign='left';
  c.fillStyle='#ece4cf';c.font=`700 40px ${SF}`;c.fillText(DEF[H.sel].name.toUpperCase().slice(0,16),x,50);c.font=`500 24px ${SF}`;c.fillStyle='#9fb4cf';c.fillText(H.sel===R.sid?'this system':'one jump away',x,84);
  c.fillStyle=I.live?'#7fe3a0':'#f0b24a';c.fillText(I.live?'● LIVE':'● TRACKED',x,124);c.fillStyle='#cfd6e4';c.fillText(`${I.n||0} ships`,x+150,124);c.fillStyle=I.th?'#ff8f6b':'#8c93a3';c.fillText(`${I.th||0} threats`,x,156);
  c.fillStyle='#9fb4cf';c.font=`600 20px ${SF}`;c.fillText('NEIGHBOURS · AT THE MAP TABLE',x,206);c.font=`500 24px ${SF}`;
  (NEIGH[R.sid]||[]).slice(0,9).forEach((s,i)=>{const y=242+i*34;c.fillStyle=H.sel===s?'#f0b24a':'#cfd6e4';c.fillText(`${H.sel===s?'▸ ':''}${DEF[s].name}`.slice(0,18),x,y);c.textAlign='right';c.fillText(String(iwTrafficLine(s).n),w-14,y);c.textAlign='left'})}
function drDefInfo(R){const d=devOf(R),SE=W.stationEnt&&W.sid===R.sid?W.stationEnt:null,out=WORLDS[R.sid]?WORLDS[R.sid].ents.filter(e=>e.hgSid===R.sid&&e.alive).length:0,hit=SE?W.t-(SE.lastHit||-99):99,T=iwTrafficLine(R.sid);
  return{tur:2+2*(d.def||0),bat:(d.def||0)>=2,plat:hasB(R,'defence'),ready:(R.hg||[]).length,out,cap:hgCap(R),hull:Math.round(R.hull/R.hMax*100),sh:R.sMax?Math.round(R.shield/R.sMax*100):0,siege:hit<30,th:T.th,arm:d.armor||0,grace:R.grace>S.T?R.grace-S.T:0}}
function drDefScreen(c,w,h,H,R,SF){const I=drDefInfo(R);c.fillStyle='#07090f';c.fillRect(0,0,w,h);c.textAlign='left';c.fillStyle=I.siege?'#ff5d4f':I.th?'#f0b24a':'#7fe3a0';c.font=`700 46px ${SF}`;c.fillText(I.siege?'⚠ UNDER ATTACK':I.th?`${I.th} THREAT${I.th===1?'':'S'} IN THE SYSTEM`:'ALL QUIET',24,58);
  const row=(i,a,b,col)=>{const y=126+i*58;c.font=`600 30px ${SF}`;c.fillStyle='#9fb4cf';c.fillText(a,24,y);c.fillStyle=col||'#ece4cf';c.fillText(b,330,y)};
  row(0,'HULL',`${I.hull}%`,I.hull<50?'#ff8f6b':null);row(1,'SHIELD',`${I.sh}%`);row(2,'TURRETS',`${I.tur} mounts${I.plat?' · platform +50%':''}`);row(3,'MISSILE BATTERY',I.bat?'armed':'needs Defence level 2',I.bat?null:'#8c93a3');
  row(4,'FIGHTER WINGS',I.cap?`${I.ready} ready · ${I.out} out · ${I.cap} bays`:'no Fighter Hangar',I.cap?null:'#8c93a3');row(5,'ARMOUR WORKS',`level ${I.arm}`);if(I.grace)row(6,'SAFE FROM STRIKES',fmtT(I.grace),'#7ad9a7')}
// ---- the panels
function drPanelHtml(H,k){const R=H.R,P=S.player,role=H.role,T=(t,s)=>`<div class="c-title" style="font-size:19px">${t}</div><div class="c-sub" style="margin:4px 0 12px">${s}</div>`,X=`<button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button>`,
    msg=dockErr?`<div class="note" style="margin:10px 0 0;color:${/^✓/.test(dockErr)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:'',act=(b)=>`<div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap">${b}</div>`;
  if(k==='map'){const N=[R.sid,...(NEIGH[R.sid]||[])];return T('Map table','The big map shows one system: this one, or a neighbour one jump away.')+act(N.map((s,i)=>`<button class="btn${H.sel===s?' pri':''}" type="button" data-lr="sel" data-arg="${s}">${esc(DEF[s].name)}${s===R.sid?' (here)':''} · ${iwTrafficLine(s).n} <kbd>${i+1}</kbd></button>`).join(''))+`<div class="act" style="justify-content:center;margin-top:10px">${X}</div>`}
  if(k==='rumour'){const N=[R.sid,...(NEIGH[R.sid]||[])];return T(R.pst?'The bar · rumours':'The bar','What the crews and traders say of the lanes round here.')+`<div style="text-align:left">${N.map(s=>{const t=iwTrafficLine(s);return`<div class="note" style="margin:3px 0"><b>${esc(DEF[s].name)}</b>${s===R.sid?' (here)':''}: ${t.n?`${t.n} ship${t.n===1?'':'s'} about`:'quiet'}${t.th?` · <span style="color:var(--amber)">${t.th} threat${t.th===1?'':'s'}</span>`:''}</div>`}).join('')}</div>`+act(X)}
  if(k==='hire'){const cr=R.crew||[];let h=T('Hire corner',`${cr.length}/${crewCap(R)} crews fly from ${esc(R.name)}.`)+`<div style="text-align:left">${cr.map(q=>`<div class="note" style="margin:3px 0"><b>${esc(q.name)}</b> · ${esc(CLASSES[q.cls].name)} · ${esc(q.job||'idle')}</div>`).join('')||'<div class="note" style="margin:0">No crews fly from here yet.</div>'}</div>`;
    return h+(role==='guest'?`<div class="note" style="margin:8px 0">These pilots fly for ${esc(drOwnerName(R))}. Wingmen of your own are hired at your power's stations.</div>`+act(X):act(`<button class="btn pri" type="button" data-lr="go" data-arg="manage:crews">Hire and set crews <kbd>1</kbd></button>${X}`))}
  if(k==='desk'){return T('Company desk',`${esc(R.name)} · ${R.pst?'Station, level '+staLvl(R):'Depot, level '+depLvl(R)} · store ${invMass(R.stock)} t`)+act(`${role==='owner'?`<button class="btn pri" type="button" data-lr="co">Company screen · name, brand, colour <kbd>1</kbd></button>`:`<button class="btn" type="button" disabled title="the owner's alone">Company screen · the owner's</button>`}<button class="btn pri" type="button" data-lr="go" data-arg="manage:status">This base <kbd>2</kbd></button><button class="btn pri" type="button" data-lr="go" data-arg="manage:market">Its market <kbd>3</kbd></button><button class="btn" type="button" data-lr="go" data-arg="patron:">Patronage <kbd>4</kbd></button>${X}`)}
  if(k==='def'){const I=drDefInfo(R);return T('Defence',I.siege?'<span style="color:var(--danger,#ff5d4f)">⚠ Under attack.</span>':I.th?`${I.th} threat${I.th===1?'':'s'} in the system.`:'All quiet.')+`<div style="text-align:left" class="note">Hull ${I.hull}% · shield ${I.sh}%<br>Turrets: ${I.tur} mounts${I.plat?' · Defence platform +50%':''}<br>Missile battery: ${I.bat?'armed':'needs Defence level 2'}<br>Fighter wings: ${I.cap?`${I.ready} ready, ${I.out} out, ${I.cap} bays`:'no Fighter Hangar'}<br>Armour works: level ${I.arm}</div>`+act((role!=='guest'?`<button class="btn pri" type="button" data-lr="go" data-arg="manage:modules">Modules <kbd>1</kbd></button>`:'')+X)}
  if(k==='up'){const d=devOf(R),can=kitOr(STA.cost,[P.cargo,R.stock],'kit_station');let h=T('Upgrade console',`${esc(R.name)} · ${R.pst?'Station, level '+staLvl(R)+' of 5':'Depot'} · modules ${devUsed(R)}/${devCap(R)}`)+`<div style="text-align:left" class="note">${DEV_KEYS.map(x=>`${esc(DEV_TXT[x][0])}: level ${d[x]||0}`).join(' · ')}${R.pst?`<br>Buildings: ${(R.bld||[]).map(b=>esc(STA.B[b][0])).join(', ')||'none yet'}`:''}</div>`;
    return h+act(`<button class="btn pri" type="button" data-lr="go" data-arg="manage:modules">Modules${R.pst?' and buildings':''} <kbd>1</kbd></button>${R.pst?'':`<button class="btn pri" type="button" data-lr="staup"${can?'':' disabled title="needs a Station Kit in your hold or the store"'}>Raise to a Station <kbd>2</kbd></button>`}${X}`)+msg}
  if(k==='slip'){const e=drSlip(R),lv=staLvl(R),sr=[P.cargo,R.stock];let h=T('Slip console',e?`${e.type==='escbuild'?'An Escort':'A Carrier'} is on the slip: ${fmtT(Math.max(0,e.until-S.T))} to launch.`:'The slip is empty.');
    if(role==='guest')return h+act(X);if(typeof capRight==='function'&&!capRight(baseOwnerP(R)||P))h+=`<div class="note" style="margin:0 0 8px">${esc(CAP_RIGHT_MSG)}</div>`;let oe=false,oc=false;try{oe=lv>=3&&haveIn(escCost('player'),sr);oc=lv>=5&&haveIn(carCostF('player'),sr)}catch(x){}
    return h+act(`<button class="btn pri" type="button" data-lr="cap" data-arg="esc"${oe&&!e?'':' disabled'}>Lay down an Escort (level 3) <kbd>1</kbd></button><button class="btn pri" type="button" data-lr="cap" data-arg="car"${oc&&!e?'':' disabled'}>Lay down a Carrier (level 5) <kbd>2</kbd></button>${X}`)+msg}
  return''}
function drGo(H,arg){const[tab,sub]=String(arg).split(':');if(sub)try{coHSub=sub}catch(e){}lrDock(tab)}
function drPanelAct(H,a,arg){const R=H.R;if(a==='sel'){if(arg===R.sid||(NEIGH[R.sid]||[]).includes(arg)){H.sel=arg;H.mapT=-9}lrPanel(null);return}if(a==='go'){if(H.role==='guest')return;drGo(H,arg);return}
  if(H.role==='guest')return;if(a==='staup'){lrAct('staup',R.sid);return}if(a==='cap'){lrAct('capbld',R.sid+':'+arg);return}}
function drPanelKey(H,n){const k=H.panel,R=H.R;if(k==='map'){const N=[R.sid,...(NEIGH[R.sid]||[])];if(N[n-1])drPanelAct(H,'sel',N[n-1])}else if(k==='hire'&&n===1)drPanelAct(H,'go','manage:crews');
  else if(k==='desk'){if(n===1&&H.role==='owner')lrPanel('co');else if(n>=2&&n<=4)drPanelAct(H,'go',['manage:status','manage:market','patron:'][n-2])}else if(k==='def'&&n===1)drPanelAct(H,'go','manage:modules');
  else if(k==='up'){if(n===1)drPanelAct(H,'go','manage:modules');else if(n===2&&!R.pst)drPanelAct(H,'staup')}else if(k==='slip'&&n<=2)drPanelAct(H,'cap',n===1?'esc':'car')}
// ---- crates that follow the store, live
function iwUnitCrate(){const key='iw_crate';if(MESH[key])return MESH[key];const g=new GB();g.set(0,.52,0).box(1.1,1.05,1.1,[.8,.8,.8]);g.set(0,1.01,0).box(1.16,.07,1.16,[.45,.45,.45]);g.set(0,.05,0).box(1.16,.08,1.16,[.45,.45,.45]);return MESH[key]=g.upload()}
const DR_CT=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.45,.24,.16],[.2,.27,.4]].map(c=>new Float32Array(c));
function drStacks(H,rel,L,fill){if(!L||!L.length)return;const m=iwUnitCrate(),per=L[0].cols*L[0].rows*L[0].lay,n=Math.round(clamp(fill,0,1)*per*L.length);G.uniform3f(PM.u.uSun,.2,.19,.17);G.uniform3f(PM.u.uAmb,.5,.5,.5);
  for(let i=0;i<n;i++){const s=L[i%L.length],j=Math.floor(i/L.length),c=j%s.cols,r=Math.floor(j/s.cols)%s.rows,l=Math.floor(j/(s.cols*s.rows));if(hyp(s.x-H.x,s.z-H.z)>70)continue;rel(s.x+(c-(s.cols-1)/2)*1.25,s.y+l*1.12,s.z+(r-(s.rows-1)/2)*1.25,H.q,1);drawMesh(m,MM,DR_CT[(i*7+j)%5])}}
// the shipyard terminal's hologram: the hulls on offer, one after another, turning over the projector (light only)
const DR_HOLO=['interceptor','striker','heavy','prospector','freighter','bulker','scout'],_drq={x:0,y:0,z:0,w:1},_drq2={x:0,y:0,z:0,w:1},DR_HC=new Float32Array([.25,.75,1]);
function drHolo(H,rel,t){const o=H.Pl.holo;if(hyp(o.x-H.x,o.z-H.z)>60||!MDL.ready)return;const L=DR_HOLO.filter(c=>CLASSES[c]),u=t/7,cls=L[Math.floor(u)%L.length],f=u-Math.floor(u),fade=Math.min(1,f*6,(1-f)*6);let m=null;try{m=shipMesh(S.player.faction,cls)}catch(e){}if(!m||!m.hull)return;
  const b=lrBox(m.hull),s=1.25/Math.max(b[0],b[2],.2);qMul(H.q,qAxis(0,1,0,t*.5,_drq),_drq2);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  try{rel(o.x,o.y+.12*Math.sin(t*1.3),o.z,_drq2,s);drawMesh(m.hull,MM,DR_HC,ZERO3,(.5+.06*Math.sin(t*9))*fade);rel(o.x,.5,o.z,H.q,.8,.004,.8);drawMesh(htUnit('disc'),MM,DR_HC,ZERO3,.35)}finally{G.disable(G.BLEND);G.depthMask(true)}
  H.holoCls=cls}
// ---- the orbital yard beyond the overlook's glass
function drSlipP(e){return e?clamp((S.T-(e.t0||S.T))/Math.max(1,e.until-(e.t0||S.T)),0,1):0}
// the cage: rings of box girders round the hull, longerons along its length, braces, node plates in hazard yellow, work lights,
// a spine gantry overhead, a docking arm back to the overlook; far points of light in the void
function drYardCage(g,K,Y,S0){const{bx,rn,glow}=K,GD=[.2,.22,.26],GL2=[.3,.33,.38],HZ=[.95,.72,.1],AC=S0.acc,LT=[1,.95,.8],x=Y.x,z=Y.z,y0=Y.y0,w=Y.hw,l=Y.hl,h=Y.hh,n=Math.max(4,Math.round(2*l/26)),th=Math.max(.7,w*.03);
  for(let i=0;i<=n;i++){const zz=z-l+2*l*i/n;for(const s of[-1,1]){bx(x+s*w,y0+h/2,zz,th,h,th,GD);for(let y=y0+4;y<y0+h;y+=8)bx(x+s*w,y,zz,th+.3,.5,th+.3,i&1?HZ:GL2,i&1?.15:0)}bx(x,y0,zz,2*w,th,th,GD);bx(x,y0+h,zz,2*w,th,th,GD);
    for(const s of[-1,1])for(const yy of[y0,y0+h]){bx(x+s*w,yy,zz,th*1.8,th*1.8,th*1.8,HZ,.2)}bx(x,y0+h-th,zz,2,.3,.6,LT,1);glow.push([x,y0+h-4,zz,LT,.5,22]);for(const s of[-1,1]){bx(x+s*(w-th),y0+h*.5,zz,.3,2,.6,LT,1)}}
  for(const s of[-1,1])for(const yy of[y0,y0+h/2,y0+h])bx(x+s*w,yy,z,th*.8,th*.8,2*l,GL2);bx(x,y0+h+th*1.5,z,th*1.6,th*1.6,2*l+10,GD);bx(x,y0+h+th*2.4,z,.3,.2,2*l+10,AC,.8);
  for(let i=0;i<n;i++){const z1=z-l+2*l*i/n,z2=z-l+2*l*(i+1)/n,len=Math.hypot(z2-z1,h/2),an=Math.atan2(h/2,z2-z1);for(const s of[-1,1])g.set(x+s*w,y0+h*(i&1?.75:.25),(z1+z2)/2,qAxis(1,0,0,(i&1?1:-1)*an,q0())).box(th*.45,th*.45,len,GL2)}g.T=null;
  // the arm back to the overlook, a control cab on the frame
  bx(x,y0+h*.5,z+l+ (Y.arm||20)/2,th,th,(Y.arm||20),GD);bx(x+w+2.5,y0+h*.6,z+l*.5,4,3,6,GL2);bx(x+w+.45,y0+h*.6,z+l*.5,.1,1.6,4.6,[.4,.8,1],.7);
  for(let i=0;i<260;i++){const a=rn()*TAU,e=(rn()-.35)*1.6,R=Y.hl+70+rn()*10,c=.5+rn()*.5;bx(x+Math.cos(a)*Math.cos(e)*(Y.hw+80),y0+h/2+Math.sin(e)*90,z-Math.abs(Math.sin(a))*R*.2-R*.75*Math.abs(Math.cos(a))+R*.5,.5,.5,.5,[c,c,c*1.1],1)}}
function drYardBot(){const key='dr_bot';if(MESH[key])return MESH[key];const g=new GB(),B=[.75,.76,.8],D=[.16,.17,.2],Y=[.95,.72,.1];g.set(0,0,0).box(1,.7,1.3,B);g.set(0,.42,0).box(.7,.16,.9,D);g.set(0,.05,.68).box(.5,.3,.06,[.3,.9,1],1);for(const s of[-1,1]){g.set(s*.62,0,.1).box(.24,.24,1,D);g.set(s*.62,-.3,.75,cvRx(.5)).box(.12,.12,.9,Y);g.set(s*.62,-.52,1.15).box(.16,.16,.16,D)}g.set(0,0,-.72).box(.6,.4,.16,D);g.set(0,0,-.82).box(.4,.24,.04,[.4,.7,1],1);g.set(0,.56,-.3).box(.08,.3,.08,D);g.set(0,.74,-.3).box(.12,.08,.12,[1,.3,.2],1);g.T=null;return MESH[key]=g.upload()}
const DR_YB=new Float32Array([1,1,1]),DR_YW=new Float32Array([1,.85,.5]),DR_YS=new Float32Array([.3,.8,1]),_dyq={x:0,y:0,z:0,w:1},_dyq2={x:0,y:0,z:0,w:1};
function drYardLive(H,rel,t){const Pl=H.Pl,Y=Pl.yard,e=drSlip(H.R),S0=Pl.slip,on=!!e&&((e.type==='frigbuild')===(S0.cls==='carrier'))&&!(S0.h&&typeof lrHullBleeds==='function'&&lrHullBleeds(H,S0.sp,S0.h)),p=on?drSlipP(e):0,h=S0.h,bot=drYardBot(),cube=htUnit('cube'),sc=Math.max(2.2,Y.hw*.07),N=12;Pl.yardNow={on,p};
  G.uniform3f(PM.u.uSun,.7,.66,.6);G.uniform3f(PM.u.uAmb,.3,.3,.33);
  // the hull so far: the share of its plating the build has reached
  if(on&&MDL.ready&&h.m){rel(S0.sp.x,h.y,S0.sp.z,H.q,h.s);const m=h.m.hull,k=Math.floor(m.n*clamp(.06+.94*p,0,1)/3)*3;drawMeshRange(m,MM,ONE3,ZERO3,1,0,k)}
  const zf=Y.z+Y.hl*.8-1.6*Y.hl*p,spot=(i)=>{const a=i*2.4,s=i&1?1:-1;return[Y.x+s*(Y.hull.hw*(.35+.4*((i*7)%5)/5)+1.5),Y.y0+Y.hh*(.3+.4*((i*3)%4)/4),zf+((i*5)%7-3)*Y.hl*.05,s]},dockAt=(i)=>{const s=i&1?1:-1,n=Math.floor(i/2);return[Y.x+s*(Y.hw-sc*.9),Y.y0+Y.hh*.5+((n%3)-1)*Y.hh*.28,Y.z-Y.hl+2*Y.hl*((n*2+1)/N)]};
  const B=[];for(let i=0;i<N;i++){let x,y,z,yaw=0,job='idle';const d=dockAt(i);
    if(!on||i>=10){x=d[0];y=d[1];z=d[2];yaw=(i&1?-1:1)*Math.PI/2}
    else if(i<4){const s=spot(i);x=s[0]+.3*Math.sin(t*.7+i);y=s[1]+.3*Math.sin(t*.9+i*2);z=s[2];yaw=-s[3]*Math.PI/2;job='weld'}
    else if(i<8){const u=(t*.035+i*.25)%1,k=u<.5?u*2:2-u*2,s=i&1?1:-1;x=Y.x+s*(Y.hw-sc*1.2);y=Y.y0+Y.hh*(i<6?.5:1)-(i<6?0:sc);z=Y.z+Y.hl-(Y.z+Y.hl-zf)*k;yaw=u<.5?Math.PI:0;job=u<.5?'carry':'back'}
    else{const s=i&1?1:-1;x=Y.x+s*(Y.hull.hw+6);y=Y.y0+Y.hh*.8+Math.sin(t*.5+i);z=zf-Y.hl*.18+Math.sin(t*.3+i)*Y.hl*.1;yaw=-s*Math.PI/2;job='scan'}
    qMul(H.q,qAxis(0,1,0,yaw,_dyq),_dyq2);rel(x,y,z,_dyq2,sc);drawMesh(bot,MM,DR_YB);if(job==='carry'){rel(x,y-sc*.75,z,_dyq2,sc*1.6,sc*.1,sc*1.1);drawMesh(cube,MM,DR_YB)}B.push([x,y,z,job,yaw])}
  // light: the blueprint over the hull, the scanners' fans, the welders' arcs and sparks
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  try{if(on&&MDL.ready&&h.m){rel(S0.sp.x,h.y,S0.sp.z,H.q,h.s);drawMesh(h.m.hull,MM,DR_YS,ZERO3,.1+.03*Math.sin(t*2))}
    for(let i=0;i<B.length;i++){const b=B[i];if(b[3]==='weld'){const s=b[4]<0?1:-1,ax=b[0]-s*sc*1.3,fl=.5+.5*Math.sin(t*31+i*7)*Math.sin(t*17+i);rel(ax,b[1]-sc*.5,b[2],H.q,sc*(.25+.3*fl));drawMesh(cube,MM,DR_YW,ZERO3,.9);
        for(let k=0;k<5;k++){const u=(t*(1.3+k*.2)+k*.37+i)%1;rel(ax+Math.sin(k*2.1+i)*u*sc*.8,b[1]-sc*.5-u*u*sc*1.6,b[2]+Math.cos(k*1.7)*u*sc*.8,H.q,sc*.07);drawMesh(cube,MM,DR_YW,ZERO3,.9*(1-u))}}
      else if(b[3]==='scan'){const s=b[4]<0?1:-1,len=Math.abs(b[0]-Y.x)*.9;rel(b[0]-s*len/2,b[1]-len*.12,b[2],H.q,len,.05,sc*(1.5+Math.sin(t*1.7+i)));drawMesh(cube,MM,DR_YS,ZERO3,.12);rel(b[0]-s*len/2,b[1]-len*.12,b[2]+Math.sin(t*1.1+i)*sc*2,H.q,len,sc*1.2,.04);drawMesh(cube,MM,DR_YS,ZERO3,.1)}
      else if(b[3]==='idle'){rel(b[0],b[1]+sc*.75,b[2],H.q,sc*.14);drawMesh(cube,MM,DR_YW,ZERO3,(t*.6+i*.3)%1<.15?.9:.12)}}
  }finally{G.disable(G.BLEND);G.depthMask(true)}}
// ---- the site
const DR_SITE=iwSite({coolTxt:`${LRM.cool} times faster`,
  alive:H=>{const P=S.player,R=drAny(P);if(!R||R.sid!==H.sid)return false;H.R=R;return true},
  key:H=>{const R=H.R,d=devOf(R),P=S.player,role=drRole(R,P);return[R.owner,R.kind,R.pst?1:0,(R.bld||[]).join(''),DEV_KEYS.map(k=>d[k]||0).join(''),P.cls,role,role==='owner'||R.owner!=='player'?drStored(R,P).map(r=>r.cls).join(','):'',(R.crew||[]).slice(-2).map(c=>c.cls).join(','),drSlip(R)?drSlip(R).type:'',R.owner==='player'?coCol(R.pid||'me'):'',IW_FORCE||''].join('|')},
  plan:drPlan,role:H=>drRole(H.R,S.player),
  title:H=>H.R.owner!=='player'?`${H.R.name} · ${sideName(H.R.owner)} · ${DEF[H.R.sid].name}`:`${H.role==='owner'?'Your':drOwnerName(H.R)+'\'s'} ${H.R.pst?'Station':'Depot'} · ${DEF[H.R.sid].name}${H.role==='officer'?' · officer':H.role==='guest'?' · visiting':''}`,
  status:H=>{const P=S.player,p=W.player,R=H.R;return`${fmt(P.credits)} cr · hold ${invMass(P.cargo)}/${p?p.st.cargo:0} t · ${H.role==='guest'||R.owner!=='player'?`vault ${invMass(P.vault||{})} t`:`store ${invMass(R.stock)} t`} · ${lrHeatLine(P)}`},
  use:(H,s)=>{if(s.id==='news'){lrPanel('news');return true}if(s.tab&&s.alt){lrDock(s.tab);if(dockTab!==s.tab&&H.panel==='dock')try{dockTab=s.alt;renderDock()}catch(e){}return true}return false},
  panelHtml:drPanelHtml,panelAct:drPanelAct,panelKey:drPanelKey,
  tick:H=>{if(!(S.T-(H.gT||-9)<1)){H.gT=S.T;const me=drKey(pkeyOf(S.player)),G0=[];try{for(const r of MP.roster||[]){if(!NET.on||r[0]===me||r[3]!==H.sid||!r[4])continue;const Q=S.pilots&&S.pilots[r[0]];if(Q&&Q.docked==='col')continue;const sp=H.Pl.gspots[G0.length];if(!sp)break;let col=[.7,.8,.9];try{col=hexRGB(coCol(r[0]))}catch(e){}G0.push({x:sp[0],z:sp[1],y:0,yaw:Math.PI*.3*G0.length,name:String(r[1]||'pilot'),sub:r[0]===drKey(H.R.pid)?'the owner':'visiting pilot',tint:mixC(col,[.8,.8,.8],.4),room:'tavern'})}}catch(e){}H.guests=G0}},
  live:(H,rel,t)=>{const Pl=H.Pl,R=H.R;if(Pl.holo)try{drHolo(H,rel,t)}catch(e){lrErr(e)}if(Pl.yard&&(H.room==='yard'||H.room==='conc'))try{drYardLive(H,rel,t)}catch(e){lrErr(e)}try{drStacks(H,rel,Pl.stacks,Pl.stackOf())}catch(e){lrErr(e)}if(Pl.wstacks)try{drStacks(H,rel,Pl.wstacks,invMass(R.stock)/Math.max(1,drStoreCap(R)))}catch(e){lrErr(e)}}});
function drEnter(){const P=S.player,R=drAny(P);if(LR)return'';if(!R||!W||!W.player)return'Dock at a station to walk it.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';
  const fr=drFrame(R),role=drRole(R,P);return iwEnter(DR_SITE,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{R},hello:R.owner!=='player'?`${R.name}, on foot.`:`${role==='owner'?'Your':drOwnerName(R)+'\'s'} ${R.pst?'Station':'Depot'}, on foot.`})}
// ---- the dock: the walk on the Overview; the way back to your feet
function drCardHtml(R,role){const what=R.pst?'Station':'Depot';if(R.owner!=='player')return`<div class="rcard" style="margin-top:12px;flex-direction:row;align-items:center;gap:14px"><div style="flex:1"><div class="rt" style="justify-content:flex-start"><span>${esc(R.name)} · on foot</span><span class="rv mass" style="margin:0">${esc(sideName(R.owner))}</span></div><div class="note" style="margin:2px 0 0">The concourse, the tavern and its boards, the market. <b>Q</b> brings this menu back.</div></div><button class="btn pri" type="button" data-act="depotwalk">Walk around</button></div>`;return`<div class="rcard" style="margin-top:12px"><div class="rt"><span>The ${what} · on foot</span><span class="rv">${role==='owner'?'yours':role==='officer'?'officer':'visiting'}</span></div><div class="note" style="margin:0">Step off onto the hangar deck: ${R.pst?'the public concourse and its wings, the tavern, ':'the tavern, the workshop, '}${role==='guest'&&R.pst?'the hangar\'s public berths':'the office and quarters upstairs, the command centre over the hangar'}. <b>Q</b> brings this dock menu back at any time; the ☰ button and the kiosks list every screen you may use.</div><div class="act"><button class="btn pri" type="button" data-act="depotwalk">Walk around</button></div></div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me)){const R=drAny(P);h+=drCardHtml(R,drRole(R,P))}}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='depotwalk'){dockErr='';let m='';try{m=drEnter()}catch(e){lrErr(e);LR=null;m='The deck is closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)},'685_depotroom');}
