// ============================================================ bounty-hunting achievements (Matt, 11 Dec 2026: "Add achievements around bounty hunting")
// Pilot achievements (529_pilotxp.js) for hunting outlaws (922_outlaws.js): each counted for the pilot paid a share of the bounty
// (a share of at least OUTA.share), so a wingman who only scratched the paint doesn't collect them. Counters: 'outl' (outlaws
// brought in), 'outlTr' (traits brought in: the distinct ones, in pxOf(P).outlTr).
const OUTA={share:.25,payday:10000};
PX_ACH.push(
  ['bhfirst','Bounty Hunter','Bring in your first outlaw',0],['bhtag','Tagged','Put a tracker on a wanted outlaw',0],
  ['bhalive','Dead or Alive','Take an outlaw alive',1],['bhlair','Lair Breaker','Raid a lair and bring its outlaw out',1],['bh5','Manhunter','Bring in 5 outlaws',1,'outl',5],
  ['bhquarters','House Call','Take an outlaw in their quarters at the station that harbours them',2],['bhpay','Payday','Collect a single bounty of 10,000 cr or more',2],['bh15','Most Wanted','Bring in 15 outlaws',2,'outl',15],
  ['bhall','Rogues\' Gallery','Bring in an outlaw of every one of the eight kinds',3,'outlTr',8]);
{const o=olwPay;olwPay=function(P,C,frac,mult,how){const got=o.apply(this,arguments);try{if(P&&C&&got>0&&frac>=OUTA.share){pxCnt(P,'outl');const X=pxOf(P);X.outlTr=X.outlTr||{};X.outlTr[C.tr]=1;X.cnt.outlTr=Object.keys(X.outlTr).length;
    pxEarn(P,'bhfirst');if(got>=OUTA.payday)pxEarn(P,'bhpay');pxAchCheck(P)}}catch(e){console.error(e)}return got}}
{const o=olwFootEnd;olwFootEnd=function(H,res){const M=H&&H.mis,C=M&&M.outl&&!M.outPaid?olwById(M.outl.id):null,st0=C&&C.st;const r=o.apply(this,arguments);
  try{if(C&&C.st!==st0&&(C.st==='dead'||C.st==='caught')){const P=S.player;if(C.st==='caught')pxEarn(P,'bhalive');pxEarn(P,M.outlQ?'bhquarters':'bhlair')}}catch(e){console.error(e)}return r}}
{const o=tagHit;tagHit=function(m){const r=o.apply(this,arguments);try{const E=m&&m.tgt,T=m&&m.tag,C=E&&E.outId?olwById(E.outId):null;if(C&&T&&T.by&&C.tag&&C.tag.by===T.by){const P=pilotOfKey(T.by);if(P)pxEarn(P,'bhtag')}}catch(e){console.error(e)}return r}}
