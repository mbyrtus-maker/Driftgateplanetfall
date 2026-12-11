// ==== Seated people talk only to someone (Matt, 11 Dec 2026; the persistent test copy only: normal galaxies are retired)
// Matt's screenshot: three drinkers alone at their tables in a Station bar, "very animated talking to no one", and "they also
// have a cup in their hand but their helmets on". The skinned people (895_walkpeople.js, wpChoose) played the seated talking
// clip for every drinker and for a third of the other sitters, whoever sat across from them.
//  - A seated person talks only with a companion: another seated person within BXC.near m, in front of them (within BXC.cone
//    of straight ahead) and facing back (the same cone). The two take turns: one talks while the other listens, turn and turn
//    about every BXC.turn s, each pair on its own offset.
//  - Alone (or listening) they sit calm: the seated idle clip, and a drinker lifts the cup to the mouth now and then (a sip:
//    BXC.sip, every per s for dur s, each person on their own offset), the right arm reaching to BXC.mouth (from the chest,
//    body frame: +x the person's left, +z ahead) by the arms' reach (wpIK), eased in and out; between sips the cup is held
//    in front of the belly (BXC.sip.rest).
//  - A drinker takes the helmet off (L.hOff, set while the act is 'drink'): no helmet is drawn and the hair is, the suit stays.
//    wpHelm answers false for them, except inside suWho, which still picks the suit as if the helmet were on.
// BXC.off puts the old behaviour back (every drinker talking, helmets on).
const BXC={off:false,near:2.8,cone:.26,turn:6.5,talkK:.8,sip:{per:9,dur:2.6,rest:[-.08,-.12,.3],mouth:[-.04,.2,.22],pole:[.6,-1,-.5]}};
let _bxH=null,_bxT=-1,_bxMap=null,_bxCur=null,_bxSu=0;
const _bxSeat=F=>!!F&&(F.sit||F.act==='sit'||F.act==='drink');
// who each seated person is talking with this frame (Map: person -> [companion, the pair's key, this one speaks first])
function bxPairs(H,t){if(_bxMap&&_bxH===H&&_bxT===t)return _bxMap;_bxH=H;_bxT=t;const M=_bxMap=new Map(),C=BXC;
  const L=((H&&H.Pl&&H.Pl.npc)||[]).concat((H&&H.guests)||[]),S=[];
  for(let i=0;i<L.length;i++){const n=L[i];if(!n||n.path||n.fall||!_bxSeat(n.fig))continue;const y=n.yaw||0;S.push({n,i,x:n.x,z:n.z,y:n.y||0,fx:Math.sin(y),fz:Math.cos(y)})}
  for(const a of S){let best=null,bd=1e9;
    for(const b of S){if(b===a||Math.abs(b.y-a.y)>1)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<.4||d>C.near)continue;
      if((a.fx*dx+a.fz*dz)/d<C.cone||-(b.fx*dx+b.fz*dz)/d<C.cone)continue;if(d<bd){bd=d;best=b}}
    if(best)M.set(a.n,[best.n,Math.min(a.i,best.i)*7.31+Math.max(a.i,best.i)*3.17,a.i<best.i])}
  return M}
// a drinker's sip: 0 to 1 and back over BXC.sip.dur, once every BXC.sip.per s
function bxSipK(F,t){const P=BXC.sip,u=((t+(F.ph||0)*5.3)%P.per+P.per)%P.per;if(u>P.dur)return 0;const q=u/P.dur,e=q<.3?q/.3:q>.75?(1-q)/.25:1;return e*e*(3-2*e)}
{const o=wpDraw;wpDraw=function(H,rel,t){_bxH=H;_bxMap=null;if(IW_PPL.tfix!=null)t=IW_PPL.tfix;_bxT=-1;try{return o.apply(this,arguments)}finally{_bxCur=null}}}
{const o=wpChoose;wpChoose=function(n,F,t){const s=o.apply(this,arguments);_bxCur=null;if(BXC.off||!F)return s;
  if(F.L)F.L.hOff=F.act==='drink'&&!(n.fall||F.act==='die');
  if(!s||s.c.indexOf('Sitting')!==0||n.fall||F.act==='die')return s;
  let talk=false;const pr=_bxH?bxPairs(_bxH,t).get(n):null;
  if(pr){const T=BXC.turn,u=t+pr[1],k=Math.floor(u/T),f=(u-k*T)/T;talk=((k&1)===0)===pr[2]&&f<BXC.talkK}
  if(talk)return{c:'Sitting_Talking_Loop',t:s.t,loop:true};
  if(F.act==='drink')_bxCur={F,t};
  return{c:'Sitting_Idle_Loop',t:s.t,loop:true}}}
// the cup hand: after the clip's pose, the right hand holds the cup in front of the belly (BXC.sip.rest, from the chest: the
// idle clip rests the hand on the thigh, which buried the cup in the leg) and eases up to the mouth for a sip
{const o=wpPose;wpPose=function(bd,s,p,k,ik){const c=_bxCur;_bxCur=null;const S=o.apply(this,arguments);
  if(c&&!ik&&s&&s.c==='Sitting_Idle_Loop')try{const e=bxSipK(c.F,c.t),P=BXC.sip,r=P.rest,m=P.mouth;wpIK(bd,{R:[r[0]+(m[0]-r[0])*e,r[1]+(m[1]-r[1])*e,r[2]+(m[2]-r[2])*e],pole:P.pole},S)}catch(er){}
  return S}}
// the helmet comes off to drink; the suit is still chosen as if it were on
{const o=wpHelm;wpHelm=function(L){if(L&&L.hOff&&!_bxSu&&!BXC.off)return false;return o.apply(this,arguments)}}
{const o=suWho;suWho=function(L){_bxSu++;try{return o.apply(this,arguments)}finally{_bxSu--}}}
