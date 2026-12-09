//@src 919_cvtwogun.js
// ============================================================ two guns on a corvette's Weapons Bay (Matt, 9 Dec 2026)
// Matt: "So for the modules with choices, the payload bay the weapons bay, they should both get 2 since the gunner should be
// able to select between them" (he chose "Two guns on the Weapons Bay": the Payload Bay already carries all three loads).
//  - Each Weapons Bay mounts a first gun (P.cvo[i], as before) and a second gun (P.cvo2[i]), both picked at a dock. A new
//    second gun defaults to point defence (laser), or to the cannon when the first gun is point defence.
//  - Its gunner picks one each moment by what is in its arc: point defence against incoming missiles and torpedoes; the
//    main battery at a capital, station, outpost or works; the cannon, laser or flak battery at other ships; point defence
//    at a ship within 600 m; otherwise the first gun.
//  - In the gunner's seat yourself: 1 fires the first gun, 2 the second.
//  - Still one main battery per corvette, counting first and second guns.
const CV2={re:.4};
function cvPD(k){return k==='pdg'||k==='pdl'}
function cvGunOk(k){return CVM.opt.weapons.some(a=>a[0]===k)}
function cvGun2(X,i){const v=(X&&X.cvo2||[])[i];if(cvGunOk(v))return v;return cvPD(cvOpt(X,i,'weapons'))?'cannon':'pdl'}
// another socket's first or second gun already a main battery?
function cvMbcElse(X,i,second){const F=cvFit(X&&X.cvm);for(let j=0;j<3;j++){if(F[j]!=='weapons')continue;if(j!==i&&(cvOpt(X,j,'weapons')==='mbc'||cvGun2(X,j)==='mbc'))return true;if(j===i&&(second?cvOpt(X,j,'weapons'):cvGun2(X,j))==='mbc')return true}return false}
// during a gunner's shot, cvOpt answers with the gun it picked for that socket
{const o=cvOpt;cvOpt=function(x,i,k){if(k==='weapons'&&x&&x._cvAct&&x._cvAct[i])return x._cvAct[i];return o.apply(this,arguments)}}
function cvGunPick(e,X,i,S0){const a=cvOpt(X,i,'weapons'),b=cvGun2(X,i);if(a===b)return a;const two=[a,b];
  const pd=two.find(cvPD);if(pd&&cvMslFoe(e,S0,CVM.pdR))return pd;
  if(two.includes('mbc')&&!cvMbcElse(X,i,b==='mbc')&&typeof battTarget==='function'&&battTarget(e,battRng(e)))return'mbc';
  for(const k of two){if(cvPD(k)||k==='mbc')continue;const R=k==='laser'?CVM.lasR:k==='flak'?(typeof CUP!=='undefined'?CUP.flak.r:1500):CVM.canR;if(cvTgt(e,S0,R))return k}
  if(pd&&cvTgt(e,S0,CVM.pdR))return pd;return a}
{const o=cvGun;cvGun=function(e,i,S0,G,dt){const X=e&&(e.isPlayer?S.player:e);if(!X)return o.apply(this,arguments);
  // incoming missiles are checked every shot; the rest of the pick holds for CV2.re seconds
  const a=cvOpt(X,i,'weapons'),b=cvGun2(X,i),pd=cvPD(a)?a:cvPD(b)?b:null;
  if(pd&&a!==b&&cvMslFoe(e,S0,CVM.pdR)){G.pk=pd;G.pkT=W.t}else if(!G.pk||W.t-(G.pkT||-9)>CV2.re){G.pk=cvGunPick(e,X,i,S0);G.pkT=W.t}
  const was=X._cvAct;X._cvAct=Object.assign({},was,{[i]:G.pk});try{return o.apply(this,arguments)}finally{if(was)X._cvAct=was;else delete X._cvAct}}}
// the gunner's seat: 1 and 2 pick the gun; the seat's label and shots use the one picked
function cvSeatGun(X,G){return G.alt?cvGun2(X,G.i):cvOpt(X,G.i,'weapons')}
{const o=cvSeatFire;cvSeatFire=function(p,G,dt){if(!G||G.k!=='weapons')return o.apply(this,arguments);const X=S.player;X._cvAct={[G.i]:cvSeatGun(X,G)};try{return o.apply(this,arguments)}finally{delete X._cvAct}}}
{const o=drawOverlay;drawOverlay=function(){const G=W&&W.cvSeat;if(!G||G.k!=='weapons'||!S||!S.player)return o.apply(this,arguments);const X=S.player;X._cvAct={[G.i]:cvSeatGun(X,G)};try{return o.apply(this,arguments)}finally{delete X._cvAct}}}
// (Matt, 9 Dec 2026: "Why not use 1 & 2 to switch between the guns when in the gunner seat?") 1 picks the first gun, 2 the second
// (the keys bound to the machine gun and laser, which pick the helm's guns at the helm)
addEventListener('keydown',ev=>{try{if(!W||!W.cvSeat||ev.repeat||W.cvSeat.k!=='weapons')return;const c=keyOf(ev.code);if(c!=='Digit1'&&c!=='Digit2')return;const G=W.cvSeat,X=S.player;
  ev.preventDefault();ev.stopImmediatePropagation();const alt=c==='Digit2';if(!!G.alt===alt)return;G.alt=alt;const k=cvSeatGun(X,G);flash(`${alt?'Second':'First'} gun: ${CVM.opt.weapons.find(a=>a[0]===k)[1]}.`)}catch(e){}},true);
// the modules screen: a second row of guns under the first
{const o=cvOptHtml;cvOptHtml=function(i,k,P){const h=o.apply(this,arguments);if(k!=='weapons')return h;const cur=cvGun2(P,i);
  return h+`<div class="cvsk-o"><span class="cvsk-l">Second gun</span><div class="cvseg" role="group" aria-label="Second gun for socket ${i+1}">${CVM.opt.weapons.map(([v,n])=>`<button class="btn sm${v===cur?' on':''}" data-act="cvopt2" data-arg="${i}:${v}" title="${esc(n)}" aria-pressed="${v===cur}">${esc(n.replace(/^Point defence: /,'PD '))}</button>`).join('')}</div><div class="cvsk-tip">The gunner switches by target: point defence at incoming missiles, the main battery at capitals and stations, the other guns at ships. In the seat yourself, ${esc(kb('kin'))} and ${esc(kb('las'))} pick the first and second gun.</div></div>`}}
{DOCK_ACT.on(["cvopt2","cvopt"],o=>function(act,arg){if(!S||!S.player)return o.apply(this,arguments);const P=S.player,[a,v]=String(arg).split(':'),i=+a;
  if(act==='cvopt'&&v==='mbc'&&cvGun2(P,i)==='mbc'){dockErr='That Weapons Bay\'s second gun is already the main battery.';return}
  if(act!=='cvopt2')return o.apply(this,arguments);
  if(P.cls!=='corvette'||cvFit(P.cvm)[i]!=='weapons'||!cvGunOk(v)){dockErr='Nothing to set there.';return}
  if(v==='mbc'&&cvMbcElse(P,i,true)){dockErr='One main battery per corvette: another gun already is one.';return}
  P.cvo2=P.cvo2||[null,null,null];P.cvo2[i]=v;dockErr=`✓ Socket ${i+1} second gun: ${CVM.opt.weapons.find(x=>x[0]===v)[1]}.`},'919_cvtwogun');}
