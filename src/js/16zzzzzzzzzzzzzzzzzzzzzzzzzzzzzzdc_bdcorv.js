//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzdc_bdcorv.js
// ============================================================ STEP 4 STAGE 4: boarding from a corvette's troop bay (6 Dec 2026)
// A corvette with a Troop Bay boards from inside: stand up from the helm (the bridge walk), go aft to the troop bay's hatch (the
// troop module's socket on the bridge, for now: its own compartment is a graphics job) and press F there. With a target in
// reach the same choice comes up as at an Assault Bay's hull: [1] send the companies (a capital ship: the troop bay's own
// landings, as today; a station or depot: the eight-second fight), [2] go with them on foot. The companies are the troop bay's
// (P.troops, three a Troop Bay); what is left of them comes back to it.
// In reach: a hostile capital ship the troop bay could land on (shields down, hull under 30%, within 700 m: cvBoardable), else a
// hostile station or depot within an Assault Bay's reach of its hull. The Brood's living ships can't be boarded.
function cvTroopTarget(){const p=W&&W.player,P=S.player;if(!p)return null;const T=W.tgt&&W.tgt.kind==='ship'?W.tgt.ref:null;if(T&&cvBoardable(p,T))return{k:'frigate',e:T,cv:1};
  let b=null,bd=1e9;for(const e of W.ents)if(e.role==='frigate'&&cvBoardable(p,e)){const d=d3(e,p);if(d<bd){bd=d;b=e}}if(b)return{k:'frigate',e:b,cv:1};
  const n=asbNear();if(n&&n.d<=Math.max(120,n.t.r*.6)&&(n.t.k==='core'||n.t.k==='depot'))return{k:n.t.k,e:n.t.e,cv:1};return null}
function cvTroopHatch(){const P=S.player;if(!cvHas(P,'troops'))return'No Troop Bay fitted.';if(P.docked||W.dead)return'Not while docked.';if(NET.cl)return'In a shared galaxy the host boards; join their boarding at the hull (F).';
  if(!(P.troops>0))return'No companies aboard: a station or depot replaces them.';const t=cvTroopTarget();if(!t)return'Nothing in reach to board: a hostile capital ship with its shields down and its hull under 30% within 700 m, or a station or depot with its shields down at its hull.';
  if(t.k==='frigate'){const why=cvCapRoom(t.e.tok);if(why)return'Troops stand down: '+why}if(t.k!=='frigate'&&!bdCanWalk(t))return'An unsworn pilot can\'t hold a station: swear to a power first.';
  if(t.k==='frigate'&&!bdCanWalk(t))return'She can\'t be boarded.';
  // to the hatch: the bridge walk ends there and the choice comes up
  cvBrLeave(true);W.bdAsk={e:t.e,t0:W.t,cv:1};try{SFX.ping&&SFX.ping()}catch(e){}return''}
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);for(const s of L)if(s.k==='troops'){s.name='Troop bay hatch';s.sub=`board from here · ${P.troops==null?cvTroopMax(P):P.troops} compan${(P.troops==null?cvTroopMax(P):P.troops)===1?'y':'ies'} aboard`;s.hatch=1}return L}}
{const o=cvBrUse;cvBrUse=function(){const s=W&&W.cvBr&&cvBrNear();if(s&&s.hatch){const m=cvTroopHatch();if(m)flash(m,true);return}return o.apply(this,arguments)}}
// ---- (6 Dec 2026) the troop bay is a compartment beyond its hatch (Fable's art, IW_ART.troopBay): you can walk in through the
// hatchway and board from inside it (F anywhere in the bay); the bridge's own walls still hold you everywhere else
function cvTbSockets(P){P=P||S.player;if(!(typeof IW_ART!=='undefined'&&IW_ART.on&&IW_ART.troopBay&&typeof TBAY!=='undefined'))return[];const K=cvKit(null,S.unb?'pirate':P.faction)||cvFit(P.cvm);return[0,1,2].filter(i=>K[i]==='troops')}
function cvTbLocal(i,X,Z){const[ox,oz,a]=TBAY.o[i],c=Math.cos(a),s=Math.sin(a),dx=X-ox,dz=Z-oz;return[dx*c-dz*s,dx*s+dz*c]}
function cvTbIn(i,X,Z){const[x,z]=cvTbLocal(i,X,Z),b=CVBR.body;if(z<-.8||z>TBAY.len-b)return false;return z<.35?Math.abs(x)<TBAY.door-b*.6:Math.abs(x)<TBAY.hw-b}
function cvBrWalkOK(B,nx,nz){const R=CVBR.room,m=.6,inRoom=(x,z)=>Math.abs(x)<=R.x-m&&Math.abs(z)<=R.z-m;if(inRoom(nx,nz))return[nx,nz];
  for(const i of cvTbSockets())if(cvTbIn(i,nx,nz))return[nx,nz];
  // sliding along: keep whichever axis still stands somewhere you may be
  for(const i of cvTbSockets())if(cvTbIn(i,B.x,B.z)){if(cvTbIn(i,nx,B.z))return[nx,B.z];if(cvTbIn(i,B.x,nz))return[B.x,nz];return[B.x,B.z]}
  return[clamp(nx,-R.x+m,R.x-m),clamp(nz,-R.z+m,R.z-m)]}
// the gunner's chair (and the spine's aft desk) of a socket that is a troop bay are not there: nothing to walk round in its hatchway
{const o=cvBrSolids;cvBrSolids=function(fac){const L=o.apply(this,arguments);try{const T=cvTbSockets();if(!T.length)return L;const drop=[];for(const i of T){if(i===0)drop.push('0,-5.2','0,-6.2');else drop.push((i===1?'3.6':'-3.6')+',-1.6')}return L.filter(q=>!drop.includes(q[0]+','+q[1]))}catch(e){return L}}}
// F inside the bay boards too
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);try{for(const i of cvTbSockets(P)){const c=IW_ART.troopBayAt(i),h=L.find(s=>s.i===i);L.push({id:'tb'+i,i,x:c[0],z:c[1],name:'Troop bay',sub:h?h.sub:'board from here',hatch:1,k:'troops'})}}catch(e){}return L}}
// ============================================================ Pilot → Loadout (the user, 6 Dec 2026)
// "Add a tab under Pilot called 'Loadout' where you can select from your purchased weapons / armour / grenades etc." The same
// loadout as the quarters locker (one saved loadout, bdFoot), owned items only; set any time you are not on foot in a fight.
{const g=DOCK_TOP.find(x=>x[0]==='pilot');if(g&&!g[2].includes('loadout'))g[2].push('loadout')}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(S&&!S.training&&P&&!tabs.some(t=>t[0]==='loadout'))tabs.push(['loadout','Loadout'])}catch(e){}return r}}
function bdLoBusy(){return!!((LR&&LR.bd&&LR.site&&LR.site.def.combat)||(W&&(W.bdOn||W.bdCell)))}
function bdLoadoutHtml(){const busy=bdLoBusy();let h=bdLockerHtml(null).replace(/data-lr="lo"/g,'data-act="bdlo"').replace(/<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F<\/kbd><\/button><\/div>/,'');
  h=h.replace('Loadout locker','Loadout');if(busy)h=`<p class="note" style="margin:0 0 10px;color:#ff9a8a">You are on foot in a fight: your loadout is set until it ends.</p><div style="opacity:.45;pointer-events:none">${h}</div>`;
  const F=bdFoot(),up=u=>u?['dmg','rof','heat','cell','cool'].filter(n=>u[n]).map(n=>BRD.upg[n].name+' '+'I'.repeat(u[n])).join(', '):'';
  h+=`<div class="h3" style="margin-top:14px">What you own</div><div class="note" style="margin:0;text-align:left">Weapons: ${BRD.wpnOrder.filter(k=>F.own.w[k]).map(k=>BRD.wpn[k].name+(up(F.upg[k])?` (${up(F.upg[k])})`:'')).join(' · ')||'none'}<br>Armour: ${Object.keys(BRD.armorT).filter(k=>F.own.a[k]).map(k=>`${BRD.armorT[k].name} ${Math.round((F.ac[k]==null?1:F.ac[k])*100)}%`).join(' · ')||'none'}<br>Drones: ${BRD.drones.order.filter(k=>F.own.d[k]).map(k=>BRD.drones[k].name).join(' · ')||'none'}<br>Tools: ${BRD.util.order.filter(k=>F.own.u[k]).map(k=>BRD.util[k].name).join(' · ')||'none'}<br>Supplies: ${['medkit',...BRD.gren.order,'breach','turret'].map(k=>`${k==='medkit'?'medkits':k==='breach'?'charges':k==='turret'?'turrets':BRD.gren.names[k].toLowerCase()} ${F.stock[k]|0}`).join(' · ')}</div>`;return h}
{const o=renderDock;renderDock=function(){const r=o.apply(this,arguments);try{if(dockTab==='loadout'&&S&&S.player){const B=$('dBody');if(B)B.innerHTML=bdLoadoutHtml()}}catch(e){console.error(e)}return r}}
{const o=dockClick;dockClick=function(act,arg){if(act==='bdlo'){if(bdLoBusy()){dockErr='Not during a fight on foot.';return}try{bdLockerAct(arg)}catch(e){lrErr(e)}try{renderDock()}catch(e){}return}return o.apply(this,arguments)}}
