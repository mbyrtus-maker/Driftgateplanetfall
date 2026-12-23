// ============================================================ A colony's troop bay: troops out to stop a riot (Matt, 16 Dec 2026; persistent galaxy only)
// Matt: "Troop bay next to [the] administrator's offices, two guards outside. You can deploy troops to stop riots but it slowly
// decreases your population." On foot, a colony's hall (Outpost and Town walks) now opens on a troop bay behind the
// administrator's offices, two guards at its door; inside, the bay's own troops on benches and its desk. The owner (or an
// officer) deploys the colony's troops into the streets from that desk or from the colony card:
//  - it needs at least 5 Troops in the colony's store (troops are goods: nothing is spent, they stand in the streets);
//  - while they are out, a colony below Restless climbs 4 loyalty an hour (to 30 at most: troops end a riot, they don't make
//    people content), its breakaway clock stands still, and it loses 0.5% of its people an hour for as long as they stay out
//    (arrests, people fleeing);
//  - they stand down by order, or by themselves when the store falls below 5 Troops (shipped out, sent to a war).
// The powers do the same with their own colonies: troops out when one riots, back in once it is Content again.
// On foot the troopers stand and march in every district's streets in the owner's colour while they are out (ctrStreets); the bay is then empty. The colony card says it.
// Nothing here moves a good or a credit. See "A colony's troop bay" in PLANETFALL_DESIGN.md.
const CTR={min:5,loyUp:4,loyTo:30,pop:.005};
function ctrTroops(c){return Math.floor((c&&c.store&&c.store.trp)||0)}
function ctrMay(c,P){try{if(!c||c.owner!=='player')return false;return cwRole(c,P||S.player)!=='guest'}catch(e){return false}}
function ctrSet(c,on,why){c.quell=on?1:0;c.quellT=S.T;try{cflOwnerMsg(c,on?`${c.name}: troops are in the streets.`:`${c.name}: the troops are back in their bay${why?' ('+why+')':''}.`,on?'info':'good')}catch(e){}}
{const o=coTick;coTick=function(c){const q=!!c.quell,lt=c.lowLoyT||0,s0=(()=>{try{return loyState(c)}catch(e){return 1}})();
  if(q&&(ctrTroops(c)<CTR.min||c.owner==='neutral'||c.owner==='brood')){ctrSet(c,false,ctrTroops(c)<CTR.min?'too few troops left':'');return o.apply(this,arguments)}
  // the breakaway clock stands still while they are out (the loyalty tick adds 10 s to it)
  if(q&&lt>0)c.lowLoyT=Math.max(0,lt-10);
  const r=o.apply(this,arguments);
  try{if(q&&c.quell){const h=coH();c.pop=Math.max(.5,c.pop*(1-CTR.pop*h));if(c.loy<CTR.loyTo)loyAdd(c,Math.min(CTR.loyUp*h,CTR.loyTo-c.loy))}
    // the powers: troops out when a colony riots, back once it is Content
    if(FAC_IDS.includes(c.owner)){const s=loyState(c);if(!c.quell&&s>=3&&ctrTroops(c)>=CTR.min)ctrSet(c,true);else if(c.quell&&s<=1)ctrSet(c,false)}}catch(e){console.error(e)}return r}}
// the order: a dock action at the colony ('col' 'quell:on|off'), run on the server for a guest
{const o=coAct;coAct=function(a){const s=String(a);if(!s.startsWith('quell:'))return o.apply(this,arguments);const P=S.player,c=coById(P.colId);if(!c)return;
  if(!ctrMay(c,P)){dockErr='Only the colony\'s owner or an officer orders its troops.';return}
  if(s==='quell:on'){if(c.quell){dockErr='The troops are already out.';return}if(ctrTroops(c)<CTR.min){dockErr=`It needs ${CTR.min} Troops in its store to put them on the streets (it has ${ctrTroops(c)}).`;return}
    ctrSet(c,true);dockErr=`✓ ${ctrTroops(c)} Troops are out in ${c.name}'s streets. Order comes back slowly; it costs ${CTR.pop*100}% of its people an hour while they stay out.`;return}
  if(s==='quell:off'){if(!c.quell){dockErr='The troops are in their bay.';return}ctrSet(c,false,'by your order');dockErr=`✓ The troops are back in their bay.`}}}
// what the colony is feeling: troops in the streets
{const o=cflMood;cflMood=function(c){const M=o.apply(this,arguments);try{M.quell=!!(c&&c.quell);if(M.quell){M.lines.unshift(['#e0b28a',`Troops are in the streets${M.riot||M.breaking?', putting down the riot':''}: order comes back slowly, and it loses ${CTR.pop*100}% of its people an hour while they stay out.`]);M.key+='q'}}catch(e){}return M}}
// the colony card: the troop bay's orders, for the owner
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(!ctrMay(c,P))return h;const n=ctrTroops(c),on=!!c.quell;
  const t=`<div class="rt" style="margin-top:12px"><span>Troop bay</span><span class="rv">${n} Troops · ${on?'in the streets':'standing by'}</span></div><div class="note" style="margin:6px 0">${on?`Out on the streets: a riot dies down (loyalty +${CTR.loyUp} an hour, to ${CTR.loyTo}), the breakaway clock stops, and ${CTR.pop*100}% of its people are lost each hour they stay out.`:`Put the troops on the streets to stop a riot: loyalty climbs ${CTR.loyUp} an hour (to ${CTR.loyTo}) and the breakaway clock stops, but it loses ${CTR.pop*100}% of its people an hour while they're out. Needs ${CTR.min} Troops in its store.`}</div>
  <div class="act"><button class="btn sm${!on&&loyState(c)>=3?' pri':''}" data-act="col" data-arg="quell:on" ${!on&&n>=CTR.min?'':'disabled'}>Deploy troops to the streets</button><button class="btn sm${on?' pri':''}" data-act="col" data-arg="quell:off" ${on?'':'disabled'}>Withdraw troops from the streets</button></div>`;
  const i=h.indexOf('<div class="tblw">');h=i>0?h.slice(0,i)+t+h.slice(i):h+t}catch(e){console.error(e)}return h}}
// ---- on foot: the troop bay behind the administrator's offices, two guards at its door; troopers in the streets when deployed
function ctrDress(H,P){const c=H.c,A=P.rooms&&P.rooms.admin;if(!c||!A||P.rooms.tbay)return;
  const x1=A.x0-.4,x0=x1-12,z0=A.z0,z1=A.z1,dz=z1-3.6,mine=ctrMay(c,S.player),on=!!c.quell,tint=(()=>{try{return cfxSideC(c.owner)}catch(e){return[.6,.7,.8]}})();
  P.room('tbay','Troop bay',x0,x1,z0,z1,0,A.h,{ext:1,lock:1,banner:1});P.door('admin','tbay',dz,2.4,{lock:1,la:'Troop bay',lb:P.names.admin});P.names.tbay='Troop bay';
  // the two guards outside its door, in the colony hall, facing in
  for(const s of[-1,1])P.person({x:A.x0+1,z:dz+s*1.8,yaw:Math.PI/2,room:'admin',role:'guard',act:'still',cfx:1,cfxTint:tint});
  // inside: lockers along the back wall, crates, benches with the bay's troops on them (empty while they are out), the desk
  for(let i=0;i<Math.floor((z1-z0-3)/3.2);i++)P.prop('lockers',x0+.45,z0+2.4+i*3.2,0,Math.PI/2,{});
  P.prop('crates',x1-2.2,z0+1.8,0,.2,{n:4});P.prop('crates',x1-2.2,z1-1.8,0,.5,{n:3});
  const nb=Math.min(4,Math.max(1,Math.ceil(ctrTroops(c)/6)));for(let i=0;i<nb;i++){const z=z0+3.5+i*((z1-z0-7)/Math.max(1,nb-1)||0);P.prop('bench',(x0+x1)/2-1,z,0,Math.PI/2,{});
    if(!on)for(let k=0;k<2;k++)P.person({x:(x0+x1)/2-.6,z:z+(k?.55:-.55),yaw:Math.PI/2,sit:1,room:'tbay',role:'guard',cfx:1,cfxTint:tint})}
  const st=P.stn('tdesk',x1-1.6,(z0+z1)/2,0,x1-.4,(z0+z1)/2,'Troop bay desk',on?'the troops are in the streets: withdraw them':'deploy troops to stop a riot',{tab:'home',perm:'off'});P.prop('console',x1-.6,(z0+z1)/2,0,-Math.PI/2,{c:[1,.62,.2]});
  if(!mine)st.off='The troop bay answers to the colony\'s owner.';
  P.sign((x0+x1)/2,Math.min(A.h-.6,3.4),z1-.2,'TROOP BAY',{t2:`${ctrTroops(c)} Troops · ${on?'deployed':'standing by'}`,room:'tbay'});}
// ---- deployed: the troops are on the streets of every district (Matt, 22 Dec 2026: "The troops should actually be in the streets
// as well"). Before, only the Spaceport district had any, a few pairs along the walls of a 90 m street; the Exchange district
// and the Heights had none. Now each open-air room has squads marching its length and armed sentries in pairs along it, facing
// the street, the first ones where you walk in; more of them the more Troops the colony has. They keep clear of stalls, benches,
// doors, desks, barricades and each other.
function ctrStreets(H,P){const c=H.c;if(!c||!c.quell)return;const n=ctrTroops(c),q=Math.min(4,Math.ceil(n/6)),tint=(()=>{try{return cfxSideC(c.owner)}catch(e){return[.6,.7,.8]}})(),
    man=(R,o)=>P.person(Object.assign({y:R.y,room:R.id,role:'guard',cfx:1,ctr:1,cfxTint:tint},o));
  const RS=Object.values(P.rooms).filter(R=>R.sky&&Math.min(R.x1-R.x0,R.z1-R.z0)>=6),FLAT={outline:1,rug:1,facade:1,alleyfill:1,catwalk:1,lamppost:1};
  // nothing stands within r of the spot
  const solid=(x,z,r,R)=>{if(x-r<R.x0||x+r>R.x1||z-r<R.z0||z+r>R.z1)return true;for(const s of P.sol)if(Math.abs((s[4]||0)-R.y)<3&&Math.abs(x-s[0])<s[2]+r&&Math.abs(z-s[1])<s[3]+r)return true;
    for(const p of P.props){if(FLAT[p.k]||Math.abs(p.y-R.y)>=3)continue;
      // (a garden bed is its whole rectangle: bushes stand in it)
      if(p.k==='grass'?Math.abs(x-p.x)<(p.a&&p.a.w||4)/2+r&&Math.abs(z-p.z)<(p.a&&p.a.d||4)/2+r:hyp(x-p.x,z-p.z)<r+.7)return true}for(const S of P.stairs)if(x>S.x0-r&&x<S.x1+r&&z>Math.min(S.zf,S.zt)-r-1&&z<Math.max(S.zf,S.zt)+r+1)return true;
    for(const k of P.kiosks)if(hyp(x-k[0],z-k[1])<r+.9)return true;for(const m of P.npc)if(!m.path&&Math.abs((m.y||0)-R.y)<3&&hyp(x-m.x,z-m.z)<r+.5)return true;return false};
  const post=(x,z,R)=>{if(solid(x,z,.35,R))return false;for(const s of P.st)if(Math.abs(s.y-R.y)<3&&hyp(x-s.x,z-s.z)<1.5)return false;for(const D of P.doors)if(hyp(x-D.x,z-D.z)<D.w/2+.8)return false;return true};
  for(const R of RS){const lz=R.z1-R.z0>=R.x1-R.x0,len=lz?R.z1-R.z0:R.x1-R.x0,wid=lz?R.x1-R.x0:R.z1-R.z0,xm=(R.x0+R.x1)/2,zm=(R.z0+R.z1)/2,A=(u,v)=>lz?[xm+v,R.z0+u]:[R.x0+u,zm+v];
    // squads: the longest clear lanes along the room, well apart, four troopers two abreast on each
    // (a lane people already walk along is taken last)
    const busy=v=>P.npc.some(m=>{if(!m.path||m.ctr||m.room!==R.id)return false;for(let i=1;i<m.path.length;i++){const a=m.path[i-1],b=m.path[i],du=lz?b[1]-a[1]:b[0]-a[0],dv=lz?b[0]-a[0]:b[1]-a[1];if(Math.abs(du)>Math.abs(dv)*3&&Math.abs((lz?(a[0]+b[0])/2-xm:(a[1]+b[1])/2-zm)-v)<1.3)return true}return false});
    const L=[];for(let v=-wid/2+1.6;v<=wid/2-1.6;v+=.7){let a=1.5,best=null;for(let u=1.5;u<=len-1.4;u+=.5){const p=A(u,v);if(solid(p[0],p[1],.75,R)||u+.5>len-1.4){if(!best||u-a>best[1]-best[0])best=[a,u-.5];a=u+.5}}
      if(best&&best[1]-best[0]>=7)L.push({v,a:best[0],b:best[1],l:best[1]-best[0]-Math.abs(v)*.4-(busy(v)?12:0)})}
    L.sort((a,b)=>b.l-a.l);const pick=[],small=wid<9,want=small?1:Math.min(3,1+Math.floor(len/45)+(q>=3?1:0));for(const l of L){if(pick.length>=want)break;if(pick.every(k=>Math.abs(k.v-l.v)>=2.4||l.a>k.b+2||k.a>l.b+2))pick.push(l)}
    pick.forEach((l,i)=>{const sp=.8;for(let k=0;k<(small?2:4);k++){const o=k%2?.45:-.45,a=A(l.a,l.v+o),b=A(l.b,l.v+o);man(R,{path:[a,b],sp,ph:i*3.1+R.x0-(k>>1)*1.3/7,act:'walk'})}});
    // sentries: pairs on both sides, from the near end on, looking across the street
    const gap=Math.max(7,15-q*1.6),e=wid/2-1.9,most=Math.min(4+q*3,Math.round(len*wid/26));let m=0;for(let u=Math.min(5,len*.2);u<len-2;u+=gap)for(const s of[-1,1])for(const d of[0,1.2]){for(const k of[0,.8,1.6,-.8]){const p=A(u+d+(s>0?gap*.4:0),s*(e-k));if(m<most&&post(p[0],p[1],R)){man(R,{x:p[0],z:p[1],yaw:lz?-s*Math.PI/2:s>0?Math.PI:0,act:'still'});m++;break}}}}
  const R=RS[0];if(R)P.sign((R.x0+R.x1)/2,4.4,R.z0+Math.min(14,(R.z1-R.z0)*.3),'Troops deployed',{t2:`${n} Troops on the streets of ${c.name}`,big:1,far:60,col:'#e0b28a',room:R.id})}
{const D=CW_SITE.def,o=D.plan;D.plan=function(H){const P=o.apply(this,arguments);try{ctrDress(H,P)}catch(e){lrErr(e)}try{ctrStreets(H,P)}catch(e){lrErr(e)}return P}}
{const D=CW_SITE.def,o=D.key;D.key=function(H){let k=o.apply(this,arguments);try{if(H.c)k+='|tb'+(H.c.quell?1:0)+Math.min(4,Math.ceil(ctrTroops(H.c)/6))}catch(e){}return k}}
