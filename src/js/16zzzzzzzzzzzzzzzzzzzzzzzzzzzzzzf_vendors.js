// ============================================================ on-foot gear: vendors you walk to (6 Dec 2026)
// The user (economy exception, CLAUDE.md): "Vendors stock it from nothing and you pay for it. We may tie it into the economy later."
// On-foot gear only. You pay cash; every credit goes to the vendor's owner (the station's or the colony's power, the Unbound, or
// the freeports' common purse), through transfer(), so the ledger stays exact. Buying ends "everything on issue": a new pilot
// owns a starter kit (BRD.starter) and the locker offers only what you own.
// Where they stand: on a station's concourse and in its cantina, in a colony's market, cantina and streets (not in your own
// bases). What they sell follows the house: Varkesh heavy armour and rifles; Halcyon clean high-grade gear; Ostrova hacking and
// stealth kit; the Unbound and the freeports cheap salvage, and a black-market dealer in their cantinas. Stock and prices follow
// the place (a Station or a big colony sells the best grades), and local conditions (a war, a siege, a boom). Stock is fresh every
// VND.restock game seconds. ALL NUMBERS UNTUNED.
const VND={restock:1800,
  // prices in credits
  wpn:{carbine:600,pistols:700,psword:950,rifle:1400,shotgun:1100},wupg:[400,800,1400],
  armor:{light:500,medium:1100,heavy:2000},repair:6,   /* repair: credits a point of armour mended */
  util:{shield:2400,torch:500,hackkit:900,keyring:700,disguise:1500,silencer:800,cloner:1300},
  cons:{medkit:150,frag:120,emp:220,stun:140,gas:180,breach:300,turret:900},
  drone:{combat:1800,shield:2600,medic:2800,hacker:2400,scout:1600,saboteur:2400},dup:[500,1000,1800],
  // what moves a price: the house's own kind of gear, the black market, salvage (the Unbound and freeports), war, siege, boom
  fav:.85,black:1.45,cheap:.8,war:1.25,siege:1.6,boom:.9,boomCash:60000,
  // each house's own kind of gear (always stocked, a little cheaper)
  house:{varkesh:['w:rifle','w:shotgun','a:heavy','a:medium','c:frag','c:breach','c:turret','d:combat','d:shield','u:torch'],
    halcyon:['a:medium','a:light','u:shield','c:medkit','d:medic','d:scout','w:carbine','w:pistols','c:stun'],
    ostrova:['u:hackkit','u:disguise','u:silencer','u:cloner','u:keyring','w:psword','d:hacker','d:saboteur','c:emp','c:gas'],
    pirate:['w:carbine','w:pistols','w:shotgun','a:light','u:torch','c:medkit','c:frag','c:stun','d:combat'],
    neutral:['w:carbine','w:pistols','a:light','a:medium','u:torch','c:medkit','c:frag','c:stun','d:combat','d:scout']},
  // rare: only in the house that makes it, or on the black market
  rare:{'u:cloner':'ostrova','u:disguise':'ostrova','d:saboteur':'ostrova','d:hacker':'ostrova','u:shield':'halcyon','d:medic':'halcyon','a:heavy':'varkesh','d:shield':'varkesh','c:turret':'varkesh'},
  // how many: of the house's own, of other things (each a chance to stock by grade), consumables by the handful
  qtyHouse:[1,3],qtyOther:[1,2],qtyCons:[4,10],otherP:[.2,.4,.6]};
// the place you are walking: who owns it (and is paid), how big it is (grade 1 to 3), whether it is lawless
function vdPlace(H){if(!H)return null;
  if(H.R&&H.site===DR_SITE){const R=H.R;if(R.owner==='player'||R.owner==='brood')return null;const big=R.kind!=='depot';return{k:'st:'+R.sid,sid:R.sid,owner:R.owner,grade:big?3:1,lawless:R.owner==='pirate'||R.owner==='neutral',name:R.name}}
  if(H.c&&H.site===CW_SITE){const c=H.c;if(c.owner==='player'||c.owner==='brood')return null;return{k:'col:'+c.id,sid:c.sid,owner:c.owner||'neutral',grade:c.stage>=2?3:c.stage>=1?2:1,lawless:c.owner==='pirate'||c.owner==='neutral'||!c.owner,name:c.name}}
  return null}
// the same place, from its key (the host works out a guest's purchase from this)
function vdPlaceK(k){const[t,id]=String(k).split(':');if(t==='st'){const R=S.stations[id];if(!R||R.owner==='player'||R.owner==='brood')return null;return{k,sid:R.sid,owner:R.owner,grade:R.kind!=='depot'?3:1,lawless:R.owner==='pirate'||R.owner==='neutral',name:R.name}}
  if(t==='col'){const c=coById(isNaN(+id)?id:+id);if(!c||c.owner==='player'||c.owner==='brood')return null;return{k,sid:c.sid,owner:c.owner||'neutral',grade:c.stage>=2?3:c.stage>=1?2:1,lawless:c.owner==='pirate'||c.owner==='neutral'||!c.owner,name:c.name}}return null}
function vdPayee(pl){return pl.owner==='freeport'?'neutral':pl.owner}
function vdHouse(pl){return VND.house[pl.owner]?pl.owner:pl.lawless?'pirate':'neutral'}
// the vendors of a place: a gunsmith and an outfitter, and in a lawless place's cantina a black-market dealer
function vdVendors(pl){if(!pl)return[];const v=[{i:0,kind:'arms',name:'Gunsmith',sub:'weapons, upgrades, armour and repairs'},{i:1,kind:'kit',name:'Outfitter',sub:'utility kit, grenades, medkits, drones'}];
  if(pl.lawless)v.push({i:2,kind:'black',name:'Back-room dealer',sub:'anything, no questions, at a price'});return v}
// local conditions: the owner at war, under siege, or flush with cash
function vdCond(pl){const f=pl.owner,o={war:false,siege:false,boom:false};try{if(typeof FAC_IDS!=='undefined'&&FAC_IDS.includes(f)){o.war=FAC_IDS.some(g=>g!==f&&warWith(f,g));o.siege=underSiege(f)}}catch(e){}o.boom=((S.econ.treasury||{})[vdPayee(pl)]||0)>VND.boomCash;return o}
function vdRand(seed){let x=prHash(seed)>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)%100000)/100000}}
// what a vendor has: [{key, label, price, qty}] (qty -1: a service). Fresh every VND.restock game seconds; what was bought is gone until then
function vdStock(pl,v){const per=Math.floor(S.T/VND.restock),rnd=vdRand(pl.k+'|'+v.i+'|'+per),hs=vdHouse(pl),own=VND.house[hs],C=vdCond(pl),F=bdFoot(),out=[],black=v.kind==='black',
    mult=(black?VND.black:1)*(hs==='pirate'||hs==='neutral'?VND.cheap:1)*(C.siege?VND.siege:C.war?VND.war:1)*(C.boom?VND.boom:1),sold=((S.vend||{})[pl.k+'|'+v.i]||{}),
    q=(a)=>a[0]+Math.floor(rnd()*(a[1]-a[0]+1)),add=(key,label,base,qty,grp)=>{const mine=own.includes(key);let n=qty;if(C.siege&&n>0)n=Math.max(1,Math.floor(n/2));if(C.boom&&n>0)n++;n-=sold[key]||0;out.push({key,label,grp,price:Math.max(1,Math.round(base*mult*(mine?VND.fav:1))),qty:n})},
    can=key=>{const r=VND.rare[key];if(r&&!black&&r!==hs)return false;if(own.includes(key))return true;return black||rnd()<VND.otherP[pl.grade-1]};
  if(v.kind==='arms'||black){for(const k of BRD.wpnOrder){const key='w:'+k;if(can(key))add(key,BRD.wpn[k].name,VND.wpn[k],own.includes(key)?q(VND.qtyHouse):q(VND.qtyOther),'Weapons')}
    for(const k in BRD.armorT){const key='a:'+k;if(can(key))add(key,BRD.armorT[k].name,VND.armor[k],own.includes(key)?q(VND.qtyHouse):q(VND.qtyOther),'Armour')}
    // upgrades for the weapons you own, the next level, up to the grade of the place (Halcyon's a grade better; the black market's all)
    const cap=black?BRD.upg.max:Math.min(BRD.upg.max,pl.grade+(hs==='halcyon'?1:0));for(const w of BRD.wpnOrder){if(!(F.own.w[w]))continue;const u=F.upg[w]||{};for(const n of['dmg','rof','heat','cell','cool']){const l=(u[n]|0)+1;if(l>cap)continue;add('wu:'+w+':'+n,`${BRD.wpn[w].name}: ${BRD.upg[n].name} ${l}`,VND.wupg[l-1],-1,'Weapon upgrades')}}
    if(v.kind==='arms'){const k=F.armor,miss=Math.round(BRD.armorT[k].armor*(1-F.ac[k]));if(miss>0)add('rep:'+k,`Repair your ${BRD.armorT[k].name.toLowerCase()} (${miss} points)`,VND.repair*miss,-1,'Armour')}}
  if(v.kind==='kit'||black){for(const k in VND.util){const key='u:'+k;if(can(key))add(key,BRD.util[k].name,VND.util[k],own.includes(key)?q(VND.qtyHouse):q(VND.qtyOther),'Utility kit')}
    for(const k in VND.cons){const key='c:'+k;if(!can(key))continue;add(key,k==='medkit'?'Medkit':k==='breach'?'Breaching charge':k==='turret'?'Deployable turret':BRD.gren.names[k][0]+BRD.gren.names[k].slice(1).toLowerCase()+' grenade',VND.cons[k],q(VND.qtyCons),'Grenades and supplies')}
    for(const k of BRD.drones.order){const key='d:'+k;if(can(key))add(key,`${BRD.drones[k].name} · ${BRD.drones[k].kind}`,VND.drone[k],own.includes(key)?q(VND.qtyHouse):q(VND.qtyOther),'Drones')}
    const cap=black?BRD.upg.max:Math.min(BRD.upg.max,pl.grade+(hs==='halcyon'?1:0));for(const d of BRD.drones.order){if(!F.own.d[d])continue;const u=F.dup[d]||{};for(const n of['plate',...Object.keys(BRD.drones[d].up)]){const l=(u[n]|0)+1;if(l>cap)continue;add('du:'+d+':'+n,`${BRD.drones[d].name}: ${n==='plate'?'Plating':BRD.drones[d].up[n].name} ${l}`,VND.dup[l-1],-1,'Drone upgrades')}}}
  return out}
// is it already yours (gear is bought once; supplies and services any number of times)
function vdOwned(F,key){const[t,a]=key.split(':');return t==='w'?!!F.own.w[a]:t==='a'?!!F.own.a[a]:t==='u'?!!F.own.u[a]:t==='d'?!!F.own.d[a]:false}
// a purchase (on the host for a guest, through the dock): cash only, every credit to the owner
function vdBuy(arg){const[pk,vi,key]=String(arg).split('|'),pl=vdPlaceK(pk),P=S.player;if(!pl)return'This vendor is not here.';const v=vdVendors(pl)[+vi];if(!v)return'This vendor is not here.';
  const F=bdFoot(),it=vdStock(pl,v).find(x=>x.key===key);if(!it)return'Not for sale here.';if(it.qty===0)return'Sold out until the next delivery.';if(vdOwned(F,key))return'You have that already.';if(P.credits<it.price)return`You need ${fmt(it.price)} cr.`;
  const paid=transfer('player',vdPayee(pl),it.price);if(paid!==it.price){if(paid>0)transfer(vdPayee(pl),'player',paid);return'The payment did not go through.'}
  const[t,a,b]=key.split(':');if(t==='w')F.own.w[a]=1;else if(t==='a'){F.own.a[a]=1;F.ac[a]=1}else if(t==='u')F.own.u[a]=1;else if(t==='d')F.own.d[a]=1;else if(t==='c')F.stock[a]=(F.stock[a]||0)+1;
  else if(t==='wu'){const u=F.upg[a]=F.upg[a]||{};u[b]=Math.min(BRD.upg.max,(u[b]|0)+1)}else if(t==='du'){const u=F.dup[a]=F.dup[a]||{};u[b]=Math.min(BRD.upg.max,(u[b]|0)+1)}else if(t==='rep')F.ac[a]=1;
  if(it.qty>0){S.vend=S.vend||{};const s=S.vend[pk+'|'+vi]=S.vend[pk+'|'+vi]||{};if(s._per!==Math.floor(S.T/VND.restock)){for(const x in s)delete s[x];s._per=Math.floor(S.T/VND.restock)}s[key]=(s[key]||0)+1}
  return`✓ ${it.label}: ${fmt(it.price)} cr to ${sideName(vdPayee(pl))}.`}
{const o=dockAction;dockAction=function(act,arg){if(act==='vdbuy'){dockErr=vdBuy(arg);return}return o.apply(this,arguments)}}
// the vendor's screen
function vdHtml(H){const pl=vdPlace(H),v=pl&&vdVendors(pl)[H.vdi];if(!v)return'<div class="c-sub">Nobody is minding this stall.</div>';const F=bdFoot(),P=S.player,C=vdCond(pl),st=vdStock(pl,v);
  let h=`<div class="c-title" style="font-size:19px">${esc(v.name)} · ${esc(pl.name)}</div><div class="c-sub" style="margin:4px 0 10px">${esc(v.sub)} · cash only · you have ${fmt(P.credits)} cr${C.siege?' · <b>under siege: little stock, high prices</b>':C.war?' · <b>at war: prices up</b>':''}${C.boom?' · a boom: more stock, prices down':''}</div>`;
  let g='';h+='<div style="max-height:52vh;overflow:auto;text-align:left">';for(const it of st){if(it.grp!==g){g=it.grp;h+=`<div class="lab" style="margin:8px 0 4px">${esc(g)}</div>`}const mine=vdOwned(F,it.key),out=it.qty===0,poor=P.credits<it.price;
    h+=`<div style="display:flex;gap:8px;align-items:center;margin:0 0 4px"><span style="flex:1">${esc(it.label)}${it.key.startsWith('c:')?` <span class="note" style="margin:0">(you have ${F.stock[it.key.slice(2)]||0})</span>`:''}</span><span class="note" style="margin:0;min-width:60px;text-align:right">${it.qty<0?'':out?'sold out':it.qty+' left'}</span><span style="min-width:70px;text-align:right">${fmt(it.price)} cr</span><button class="btn sm${mine||out||poor?'':' pri'}" type="button" data-lr="vd" data-arg="${esc(it.key)}"${mine||out||poor?' disabled':''}>${mine?'Owned':'Buy'}</button></div>`}
  return h+`</div>${dockErr?`<div class="note" style="margin:10px 0 0;color:${/^✓/.test(dockErr)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:''}<div class="note" style="margin:8px 0 0">What you buy is yours to set at the loadout locker in your quarters. Fresh stock every ${Math.round(VND.restock/60)} minutes.</div><div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>E</kbd></button></div>`}
function vdAct(H,key){const pl=vdPlace(H);if(!pl)return;dockClick('vdbuy',pl.k+'|'+H.vdi+'|'+key)}
// ---- the stalls: placed in a station's concourse and cantina, a colony's market, cantina and streets, against a wall where it is free,
// else standing free on the floor, clear of doors and stations. The back-room dealer keeps to the cantina, else a quiet corner of the concourse.
// each vendor's counter (Fable's props, placed with the figure behind it by iwVendorAt): its half width, how far it reaches behind
const VD_PROP={arms:{k:'gearshop',hw:2.5,b:1.7},kit:{k:'droneshop',hw:1.9,b:1.6},black:{k:'bmtable',hw:2.2,b:1.1}};
function vdStalls(H,P){const pl=vdPlace(H);if(!pl)return;const V=vdVendors(pl),pref=['conc','markt','square','street','plaza','exch','hall','lobby'],bar=['tavern','cantina'];
  const spot=(room,D)=>{const R=P.rooms[room];if(!R)return null;const y=R.y||0,hw=D.hw,bk=D.b,clear=(x,z,yaw,mg)=>{const sw=Math.abs(Math.sin(yaw))>.7,ex=(sw?bk+1.2:hw)+mg,ez=(sw?hw:bk+1.2)+mg;return!P.sol.some(q=>Math.abs(q[0]-x)<q[2]+ex&&Math.abs(q[1]-z)<q[3]+ez&&Math.abs((q[4]||0)-y)<1.5)},
      away=(x,z,m)=>!(P.st||[]).some(s=>Math.hypot(s.x-x,s.z-z)<m)&&!(P.doors||[]).some(d=>Math.hypot(d.x-x,d.z-z)<m+1)&&!(P.spawn&&Math.hypot(P.spawn[0]-x,P.spawn[1]-z)<5);
    // against a wall where it is free
    for(const sd of['n','s','e','w'])for(let k=0;k<9;k++){const ns=sd==='n'||sd==='s',L=ns?R.x1-R.x0:R.z1-R.z0;if(L<2*hw+3)continue;const a=(ns?R.x0:R.z0)+hw+1.2+(L-2*hw-2.4)*((k*.37+.5)%1),off=bk+.45;
      const x=ns?a:sd==='e'?R.x1-off:R.x0+off,z=ns?(sd==='s'?R.z1-off:R.z0+off):a,yaw=sd==='n'?0:sd==='s'?Math.PI:sd==='e'?-Math.PI/2:Math.PI/2,fx=x+Math.sin(yaw)*1.9,fz=z+Math.cos(yaw)*1.9;
      if(!iwClear(R,sd,a,hw+.8))continue;if(!lrFloorAt(P,x,z,y)||!lrFloorAt(P,fx,fz,y))continue;if(!clear(x,z,yaw,.5))continue;if(P.sol.some(q=>Math.abs(q[0]-fx)<q[2]+.6&&Math.abs(q[1]-fz)<q[3]+.6&&Math.abs((q[4]||0)-y)<1.5))continue;if(!away(x,z,3+hw*.5))continue;return{x,z,y,yaw,fx,fz}}
    // walls lined with things already: standing free on the floor, facing the middle of the room, clear of everything
    const mz=(R.z0+R.z1)/2,mx=(R.x0+R.x1)/2;if(R.x1-R.x0<2*hw+5||R.z1-R.z0<2*bk+6)return null;for(const mg of[1.6,1])for(let i=0;i<80;i++){const u=(i*.618034+.13)%1,v=(i*.381966+.31)%1,x=R.x0+hw+2+u*(R.x1-R.x0-2*hw-4),z=R.z0+bk+2.5+v*(R.z1-R.z0-2*bk-5);
      const yaw=Math.abs(z-mz)>Math.abs(x-mx)*.6?(z<mz?0:Math.PI):(x<mx?Math.PI/2:-Math.PI/2),fx=x+Math.sin(yaw)*1.9,fz=z+Math.cos(yaw)*1.9;
      if(!lrFloorAt(P,x,z,y)||!lrFloorAt(P,fx,fz,y)||!clear(x,z,yaw,mg)||!away(x,z,4+hw*.5))continue;return{x,z,y,yaw,fx,fz}}
    return null};
  const put=(v,rooms)=>{const D=VD_PROP[v.kind];for(const r of rooms){const p=spot(r,D);if(!p)continue;iwVendorAt(P,D.k,p.x,p.z,p.y,p.yaw,{});P.stn('vd'+v.i,p.fx,p.fz,p.y,p.x,p.z,v.name,v.sub,{vendor:1,vdi:v.i,perm:'all'});return true}return false};
  for(const v of V)put(v,v.kind==='black'?bar.concat(pref):pref.concat(bar))}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{vdStalls(H,P)}catch(e){lrErr(e)}return P}}
{const o=CW_SITE.def.plan;CW_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{vdStalls(H,P)}catch(e){lrErr(e)}return P}}
