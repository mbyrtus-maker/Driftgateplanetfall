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
const CL_K=[['esc','Escort','Escorts','escbuild'],['dst','Destroyer','Destroyers','dstbuild'],['car','Carrier','Carrier','frigbuild']];
let CL_INTAB=false;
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
  let h=`<div class="h3 clh" style="margin-top:0">Capital limits · your faction</div><p class="note" style="margin:0 0 8px">A declared faction may keep ${clCap('esc')} Escorts, ${clCap('dst')} Destroyers and ${clCap('car')} Carrier at once. A ship in your slip counts toward its limit, and each class is laid down one at a time across all your yards. Captured capitals count too; a ship lost frees its place. Queued ships wait for room.</p>`;
  if(!right)h+=`<p class="note" style="margin:0 0 8px"><span class="req no">Locked</span> ${esc(typeof CAP_RIGHT_MSG==='string'?CAP_RIGHT_MSG:'Capital ships need a declared faction.')}</p>`;
  h+=`<div class="tblw"><table class="t cltbl"><thead><tr><th>Class</th><th class="r">Limit</th><th class="r">Afloat</th><th class="r">In a slip</th><th class="r">Queued</th><th>Station level</th><th>Can you lay one down?</th></tr></thead><tbody>`;
  for(const[k]of CL_K){const L=clOf(P,k),why=clWhy(P,k,R),room=Math.max(0,L.cap-L.used),lvOk=!R||staLvl(R)>=L.lvl;
    const slip=L.slip?`1 <span class="mass" style="margin:0">${esc(clSlipAt(L.slip))}${L.slip.until!=null?', '+fmtT(Math.max(0,L.slip.until-S.T)):''}</span>`:'0';
    h+=`<tr><td><b>${esc(L.name)}</b></td><td class="r num">${L.cap}</td><td class="r num">${L.afloat}</td><td class="r num">${slip}</td><td class="r num">${L.queued}</td><td>${L.lvl}${R?(lvOk?' <span class="req ok">✓</span>':` <span class="mass" style="margin:0">here: ${staLvl(R)}</span>`):''}</td>`+
      `<td>${why?`<span class="req no">${esc(why)}</span>`:`<span class="req ok">Yes · room for ${room} more</span>`}</td></tr>`}
  return h+`</tbody></table></div>`}
// the limit checks count only your own capitals, and a ship in your slip
{const o=capBuild;capBuild=function(P,R,kind){if(!P||!R||!['esc','dst','car'].includes(kind)||(typeof capRight==='function'&&!capRight(P)))return o.apply(this,arguments);
  const L=clOf(P,kind);if(!L.slip&&L.used>=L.cap)return`Your faction's ${L.cap===1?L.name:L.plural} are at their limit: ${L.used} of ${L.cap}. Lose or scrap one to make room.`;
  const fm=fMine;fMine=function(t){return cuqMine(t,P)};try{return o.apply(this,arguments)}finally{fMine=fm}}}
{const o=cvCapOwned;cvCapOwned=function(kind){try{const P=S.player;if(!P)return o.apply(this,arguments);return clOf(P,kind).used}catch(e){return o.apply(this,arguments)}}}
// the yard's capital section: the limits first (unless the Capital ships sub-tab already shows them), and why a class is blocked
{const o=bbCaps;bbCaps=function(P,R){let h=o.apply(this,arguments);if(!h)return h;try{
    for(const[k]of CL_K){const why=clWhy(P,k,null);if(!why||/^Declare/.test(why))continue;
      h=h.replace(new RegExp(`<button[^>]*data-co="capbld" data-arg="${R.sid}:${k}"[^>]*>[^<]*</button>`),`<span class="req no" title="${esc(why)}">${esc(why)}</span>`)}
    if(!CL_INTAB){const i=h.indexOf('</p>');const p=clPanel(P,R).replace('margin-top:0','margin-top:12px');h=i<0?h+p:h.slice(0,i+4)+p+h.slice(i+4)}}catch(e){console.error(e)}return h}}
// Build & upgrade → Capital ships: the limits at the top
{const o=bbBuild;bbBuild=function(P,R,dock){if(!(typeof cuqOpen==='function'&&cuqOpen(P))||coBSub!=='caps')return o.apply(this,arguments);
  let h;CL_INTAB=true;try{h=o.apply(this,arguments)}finally{CL_INTAB=false}
  try{const p=clPanel(P,R)+'<div style="height:14px"></div>',i=h.indexOf('<div class="h3 cuqh"');h=i<0?p+h:h.slice(0,i)+p+h.slice(i)}catch(e){console.error(e)}return h}}
