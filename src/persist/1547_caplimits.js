//@src persist/1547_caplimits.js
// ==== Your faction's capital limits, shown where you build capitals (Matt, 14 Dec 2026; persistent test copy only)
// Matt: "Display somewhere in the build capitals screen what your limits are as a faction. So players understand why they can't
// build more." The limits (every side, the user 29 Nov 2026: 3 Escorts, 2 Destroyers, 1 Carrier; one ship of each class in a slip
// at a time across all your yards; the station level each class needs; capital ships are a declared faction's right, 577) were
// only met as a refusal after pressing Lay down. Now:
//   - Build & upgrade → Capital ships (and the yard's capital section before you declare) opens with a "Capital limits" table:
//     each class's limit, how many you have afloat, in a slip and queued, the station level it needs, and whether there is room
//     or what stops it.
//   - A class you can't lay down for a limit shows why in place of its Lay down / Queue button.
// Found doing it: on the galaxy server every company's capitals fly side 'player' (1343_fhcapside.js), and the limit check
// (fMine: side 'player' or your own) counted every company's capitals as yours, so another company's escorts could fill your
// limit. The limits now count only your own capitals (cuqMine, 1529), and a ship in your slip counts toward its class's limit
// (before, a ship in the slip was not counted, so a limit could be passed by one). Captures (568_cvconsole.js) count the same way.
// Nothing moves: the ledger is untouched.
// Beyond the limit (Matt, 30 Dec 2026: "add the ability for an empire to build capital ships beyond its limit but it adds a lot to
// strain per category, escorts being the least and carriers being the most"). At a limit, Build beyond the limit lays down (or
// queues) one more all the same. While it is afloat it strains the faction as CAPX.w more systems would (1557_pflead.js: garrison
// pay at every base and loyalty at every colony, the capital's too). It is always a deliberate press (arg 'sid:kind:over'; a
// queued project carries x.over): an ordinary Queue, the overseer and projects queued before this still wait for room, and so
// do captures. Any faction may do it (Matt, the same day: "I meant any faction"): the powers and the Brood in 2168_capbeyond.js.
// "Easy on the loyalty… I wanted it to be strain": colonies feel only CAPX.loy of a ship's strain, inside the usual cap (OVR.cap).
const CL_K=[['esc','Escort','Escorts','escbuild'],['dst','Destroyer','Destroyers','dstbuild'],['car','Carrier','Carrier','frigbuild']];
let CL_INTAB=false;
// how many systems' worth of strain each ship beyond its class's limit adds
const CAPX={w:{esc:2,dst:4,car:8},loy:.25};
let CAPX_ON=false;
// the faction whose bases pay for P's ships beyond the limits: the one P founded or flies for
function capxFac(P){const F=P&&facFounder(P);return F?'pf:'+pkeyOf(F):null}
// faction k's ships afloat beyond each limit (k is 'pf:<founder>', a power or the Brood). A limit is each pilot's own, so a player
// faction's are summed over its founder and members
function capxOver(k){if(FACTIONS[k])return{esc:Math.max(0,facEsc(k).length-(ESC_CAP[k]||0)),dst:Math.max(0,facDst(k).length-DST.cap),car:Math.max(0,facCar(k).length-1)};
  const o={esc:0,dst:0,car:0},by={};
  for(const t of S.frigates||[]){if(!t||t.alive===false||t.cmd||!(t.owner||t.side==='player'))continue;const c=['esc','dst','car'].find(x=>clIs(x,t));if(!c)continue;
    const n=by[t.owner||'me']=by[t.owner||'me']||{esc:0,dst:0,car:0};n[c]++}
  for(const pid in by){const Q=(S.pilots||{})[pid]||(S.player&&pkeyOf(S.player)===pid?S.player:null);if(!Q||capxFac(Q)!==k)continue;for(const c in o)o[c]+=Math.max(0,by[pid][c]-clCap(c))}
  return o}
function capxSys(k){const o=capxOver(k);return CAPX.w.esc*o.esc+CAPX.w.dst*o.dst+CAPX.w.car*o.car}
// what n systems' worth of ship strain costs pilot P's faction: garrison pay an hour, and the most loyalty a colony of it loses an hour
function capxCost(P,n){const k=capxFac(P),r={cr:0,loy:0};if(!k)return r;const cap=pflCap(k);
  for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!=='player'||R.rebel||ascpPfOf(R.pid)!==k)continue;const s=n*pflPer(k,sid,cap);r.cr+=OVR.pay*s;
    if((S.cols||[]).some(c=>c.sid===sid&&c.owner==='player'&&ascpPfOf(c.pid)===k))r.loy=Math.max(r.loy,s*CAPX.loy)}return r}
function capxTxt(P,kind){const n=CAPX.w[kind],c=capxCost(P,n);return`the strain of ${n} more systems: about −${fmt(Math.round(c.cr))} cr/h in garrison pay${c.loy>=.05?` (and up to −${c.loy.toFixed(1)} loyalty an hour at your colonies)`:''}`}
function capxBtn(sid,k){return`<button class="btn sm" type="button" data-co="capbld" data-act="capbld" data-arg="${sid}:${k}:over">Build beyond the limit</button>`}
function clCap(k){return k==='esc'?(ESC_CAP.player||3):k==='dst'?(DST.cap||2):1}
function clLvl(k){return k==='esc'?3:k==='dst'?DST.lvl:5}
function clIs(k,t){return k==='esc'?isEsc(t):k==='dst'?isDst(t):isCar(t)}
function clYk(P){const R=myStations(P)[0];if(R)return yardKeyOf(R);const k=pkeyOf(P);return k==='me'?'player':'p:'+k}
function clOf(P,k){const row=CL_K.find(r=>r[0]===k),yk=clYk(P);
  const afloat=(S.frigates||[]).filter(t=>t&&t.alive!==false&&cuqMine(t,P)&&clIs(k,t)).length,
    slip=(S.events||[]).find(e=>e.type===row[3]&&e.att===yk&&e.stage!=='done')||null,
    queued=(P.pq||[]).filter(x=>x.kind===k).length,cap=clCap(k);
  return{k,name:row[1],plural:row[2],cap,afloat,slip,queued,used:afloat+(slip?1:0),lvl:clLvl(k)}}
function clSlipAt(e){const s=e&&(e.sector||(S.yards[e.yard]&&S.yards[e.yard].sector));return s&&DEF[s]?DEF[s].name:'your yard'}
// the limit that stops this class, if any ('' when there is room); R (optional) adds the station's own level and yard
function clWhy(P,k,R){const L=clOf(P,k);if(typeof capRight==='function'&&!capRight(P))return'Declare a faction first';
  if(L.slip)return`One ${L.name} at a time: one is in the slip at ${clSlipAt(L.slip)}`;
  if(L.used>=L.cap)return`Limit reached: ${L.used} of ${L.cap} ${L.cap===1?L.name:L.plural}`;
  if(R&&!hasB(R,'yard'))return'This station has no Orbital Shipyard';
  if(R&&staLvl(R)<L.lvl)return`Needs a level ${L.lvl} station (this one is level ${staLvl(R)})`;return''}
function clPanel(P,R){const right=typeof capRight!=='function'||capRight(P);
  let h=`<div class="h3 clh" style="margin-top:0">Capital limits · your faction</div><p class="note" style="margin:0 0 8px">A declared faction may keep ${clCap('esc')} Escorts, ${clCap('dst')} Destroyers and ${clCap('car')} Carrier at once. A ship in your slip counts toward its limit, and each class is laid down one at a time across all your yards. Captured capitals count too; a ship lost frees its place. Queued ships wait for room, unless you build beyond the limit: each Escort over it strains your faction as ${CAPX.w.esc} more systems would, a Destroyer as ${CAPX.w.dst} and a Carrier as ${CAPX.w.car}, for as long as the ship is afloat. That strain is garrison pay at every base, your capital included; colonies barely feel it. To be rid of one, decommission it at one of your Stations with an Orbital Shipyard.</p>`;
  if(!right)h+=`<p class="note" style="margin:0 0 8px"><span class="req no">Locked</span> ${esc(typeof CAP_RIGHT_MSG==='string'?CAP_RIGHT_MSG:'Capital ships need a declared faction.')}</p>`;
  h+=`<div class="tblw"><table class="t cltbl"><thead><tr><th>Class</th><th class="r">Limit</th><th class="r">Afloat</th><th class="r">In a slip</th><th class="r">Queued</th><th>Station level</th></tr></thead>`;
  for(const[k]of CL_K){const L=clOf(P,k),why=clWhy(P,k,R),room=Math.max(0,L.cap-L.used),lvOk=!R||staLvl(R)>=L.lvl;
    const slip=L.slip?`1 <span class="mass" style="margin:0">${L.slip.until!=null?fmtT(Math.max(0,L.slip.until-S.T)):''}</span>`:'0';
    // the answer sits on a line of its own under the class: as a last column it ran off the side of the Company screen
    const st=why?`<span class="req no">${esc(why)}</span>${L.afloat>L.cap?` <span class="mass" style="margin:0">${L.afloat-L.cap} over: strain of ${(L.afloat-L.cap)*CAPX.w[k]} more systems</span>`:''}`:`<span class="req ok">Yes · room for ${room} more</span>`;
    h+=`<tbody><tr><td style="border-bottom:0"><b>${esc(L.name)}</b></td><td class="r num">${L.cap}</td><td class="r num">${L.afloat}</td><td class="r num">${slip}</td><td class="r num">${L.queued}</td><td>${L.lvl}${R?(lvOk?' <span class="req ok">✓</span>':` <span class="mass" style="margin:0">here: ${staLvl(R)}</span>`):''}</td></tr><tr><td colspan="6" style="padding-top:0">${st}</td></tr></tbody>`}
  return h+`</table></div>`}
// the limit checks count only your own capitals, and a ship in your slip
{const o=capBuild;capBuild=function(P,R,kind){if(!P||!R||!['esc','dst','car'].includes(kind)||(typeof capRight==='function'&&!capRight(P)))return o.apply(this,arguments);
  const L=clOf(P,kind);if(!CAPX_ON&&!L.slip&&L.used>=L.cap)return`Your faction's ${L.cap===1?L.name:L.plural} are at their limit: ${L.used} of ${L.cap}. Build beyond the limit to lay one down anyway, at a cost in strain.`;
  const fm=fMine;fMine=CAPX_ON?()=>false:function(t){return cuqMine(t,P)};try{return o.apply(this,arguments)}finally{fMine=fm}}}
// Build beyond the limit: 'sid:kind:over'. A project already queued there for this class is cleared to go over instead of a second one
{DOCK_ACT.on(['capbld'],o=>function(act,arg){const a=String(arg).split(':');if(act!=='capbld'||a[2]!=='over'||NET.cl)return o.apply(this,arguments);
  const P=S.player,R=S.stations[a[0]],x=R&&(P.pq||[]).find(y=>y.sid===a[0]&&y.kind===a[1]);
  if(x&&capRight(P)){x.over=1;delete x.why;dockErr=`✓ The ${pqName(x)} queued at ${R.name} will be laid down beyond the limit once it is funded. Afloat, it adds ${capxTxt(P,a[1])}.`;return}
  const p=CAPX_ON;CAPX_ON=true;try{return o.call(this,act,a[0]+':'+a[1])}finally{CAPX_ON=p}},'1547_caplimits');}
{const o=pqAdd;pqAdd=function(P,R,kind){const m=o.apply(this,arguments);if(CAPX_ON&&CAPX.w[kind]&&P&&R){const x=(P.pq||[]).find(y=>y.sid===R.sid&&y.kind===kind);if(x)x.over=1}return m}}
{const o=pqLay;pqLay=function(P,x){const p=CAPX_ON;CAPX_ON=!!(x&&x.over);try{return o.apply(this,arguments)}finally{CAPX_ON=p}}}
{const o=cvCapOwned;cvCapOwned=function(kind){try{const P=S.player;if(!P)return o.apply(this,arguments);return clOf(P,kind).used}catch(e){return o.apply(this,arguments)}}}
// the yard's capital section: the limits first (unless the Capital ships sub-tab already shows them), and why a class is blocked
{const o=bbCaps;bbCaps=function(P,R){let h=o.apply(this,arguments);if(!h)return h;try{
    for(const[k]of CL_K){const why=clWhy(P,k,null);if(!why||/^Declare/.test(why))continue;
      h=h.replace(new RegExp(`<button[^>]*data-co="capbld" data-arg="${R.sid}:${k}"[^>]*>[^<]*</button>`),`<span class="req no" title="${esc(why)}">${esc(why)}</span>`);
      // at the limit: one more, and what it costs, under the class's heading
      if(!/^Limit/.test(why)||!capRight(P)||staLvl(R)<clLvl(k))continue;const q=(P.pq||[]).find(x=>x.sid===R.sid&&x.kind===k),i=h.indexOf(`<b style="flex:1">${CL_K.find(r=>r[0]===k)[1]} `),j=i<0?-1:h.indexOf('<div class="tblw">',i);if(j<0)continue;
      h=h.slice(0,j)+`<div class="capx" style="display:flex;gap:10px;align-items:center;margin:0 0 6px"><span class="note" style="flex:1;margin:0">${q&&q.over?'Queued beyond the limit. Afloat, it adds':'One more adds'} ${esc(capxTxt(P,k))}.</span>${q&&q.over?'':capxBtn(R.sid,k)}</div>`+h.slice(j)}
    if(!CL_INTAB){const i=h.indexOf('</p>');const p=clPanel(P,R).replace('margin-top:0','margin-top:12px');h=i<0?h+p:h.slice(0,i+4)+p+h.slice(i+4)}}catch(e){console.error(e)}return h}}
// Build & upgrade → Capital ships: the limits at the top
{const o=bbBuild;bbBuild=function(P,R,dock){if(!(typeof cuqOpen==='function'&&cuqOpen(P))||coBSub!=='caps')return o.apply(this,arguments);
  let h;CL_INTAB=true;try{h=o.apply(this,arguments)}finally{CL_INTAB=false}
  try{const p=clPanel(P,R)+'<div style="height:14px"></div>',i=h.indexOf('<div class="h3 cuqh"');h=i<0?p+h:h.slice(0,i)+p+h.slice(i)}catch(e){console.error(e)}return h}}
