// ============================================================ more than one door between compartments (the user, 7 Dec 2026)
// "In some compartments add more than one door." A boarding layout (bdLayout) now gives some pairs of neighbouring compartments a
// second doorway, and a wide pair sometimes a third, on the other side of the wall from the first: loops, so you can flank, split
// your teams (Alpha through one, Bravo the other) and guards can reinforce or fall back by another way. Seeded by the layout's own
// seed (the same for every co-op pilot). More often on the bigger hulls and bases; never on an escort (its layout is hand-built).
// Pacing holds: an extra door is the same kind of checkpoint as the first one of its pair (a bulkhead opens when the compartment is
// clear, a lock has its own lock to hack, a key door its own key lock; an open doorway stays open), so no door is a way round a
// checkpoint. Nothing stands in an extra doorway (cover and wall dressing are cleared from it). The alarm panel stays by one door
// (alarm.js keeps clear of every doorway). Orders and breaches work through any door (they find the door you aim at, and paths
// use every open doorway). Hook for Fable: the extra doors are the layout's doors with x:1 (`L.doors.filter(d=>d.x2)`). UNTUNED (BDX).
// on: false for the older layout tests that count doors exactly
const BDX={on:true,p:{escort:0,destroyer:.35,carrier:.45,depot:.4,station:.5},third:.3,minHw:5,gap:4.5};
{const o=bdLayout;bdLayout=function(M){const L=o.apply(this,arguments);try{if(L&&L.rooms&&!(M&&M.wreck)&&!L.bdx)bdxAdd(L,M)}catch(e){lrErr(e)}return L}}
function bdxAdd(L,M){L.bdx=1;const p=BDX.on?BDX.p[L.kind]||0:0;if(!p)return;const rn=prRng(prHash('bdx|'+(M&&M.name||L.kind)+'|'+L.kind+'|'+((M&&M.lvl)|0)+(L.seed!=null?'|'+L.seed:'')));const by={};for(const r of L.rooms)by[r.id]=r;let gi=L.doors.reduce((m,d)=>Math.max(m,d.gate?+String(d.gate).slice(1)||0:0),0)+1;
  const plain=r=>r&&!r.par&&!r.stair&&!r.turn&&!r.lift,main=L.doors.filter(d=>plain(by[d.a])&&plain(by[d.b])&&!d.lift);
  for(const d of main){if(rn()>=p)continue;const A=by[d.a],B=by[d.b],hw=Math.min(A.x1,B.x1),lw=Math.max(A.x0,B.x0),mid=(hw+lw)/2,half=(hw-lw)/2,south=Math.abs(A.z0-B.z1)<1.2,wz=south?A.z0:A.z1;if(half<BDX.minHw)continue;
    const tries=rn()<BDX.third&&hw-lw>=18?2:1,used=[d.c];
    for(let k=0;k<tries;k++){let c=null;for(let j=0;j<12;j++){const side=(k+j)%2?1:-1,cand=+(mid+side*(2.2+rn()*(half-4))).toFixed(2);if(used.every(u=>Math.abs(u-cand)>=BDX.gap)&&cand>lw+1.8&&cand<hw-1.8){c=cand;break}}if(c==null)break;used.push(c);
      const n={a:d.a,b:d.b,c,w:d.w||2.4,la:d.la,lb:d.lb,x2:1};if(d.gate){n.gate='g'+(gi++);n.kind=d.kind;const sx=c+1.9<A.x1-.8?c+1.9:c-1.9;n.stn=[sx,south?A.z0+1.1:A.z1-1.1,sx,wz];if(d.sname)n.sname=d.sname;if(d.obClear)n.obClear=d.obClear;if(d.clearMsg)n.clearMsg=d.clearMsg}L.doors.push(n);
      // nothing in the way of the new doorway, either side of the wall
      const clear=(x,z,hw2,hd2)=>!(Math.abs(x-c)<n.w/2+1.4+hw2&&Math.abs(z-wz)<2.6+hd2);
      L.crates=L.crates.filter(q=>clear(q[0],q[1],q[2]/2,q[3]/2));L.props=(L.props||[]).filter(q=>clear(q[1],q[2],.8,.8));if(L.craft)L.craft=L.craft.filter(q=>clear(q.x,q.z,2.5,3.5));
      if(L.robots)for(const b of L.robots)if(!clear(b.x,b.z,.6,.6)){b.x=+(b.x+(b.x<c?-3:3)).toFixed(2)}}}
  return L}
// the alarm panel keeps clear of every doorway on its wall
{const o=alrPlace;alrPlace=function(P){const sol=P.sol,add=[];for(const D of P.doors){const R=D.A;if(!R)continue;add.push([D.x,D.z,D.w/2+1.2,1.4,R.y||0])}P.sol=sol.concat(add);try{return o.apply(this,arguments)}finally{P.sol=sol}}}
// the playtest menu: a compartment with two or three doors into the next (a carrier; the breach behind you)
if(typeof PT_J!=='undefined')PT_J.splice(3,0,['doors','Boarding','Two or three doors into the next compartment (a carrier, or the next big hull that has them)','split your teams: Tab to pick Alpha or Bravo, 3 or 4 aimed at each doorway',()=>{let m='';for(let i=0;i<10;i++){const k=['carrier','station5','station4','depot'][i%4];m=ptEx(k,H=>{});if(LR&&LR.Pl.doors.some(d=>d.L&&d.L.x2))break}if(!LR)return m;return((H)=>{const D=H.Pl.doors.find(d=>d.L&&d.L.x2);if(!D)return;const pair=H.Pl.doors.filter(d=>d.A===D.A&&d.B===D.B);for(const q of pair)if(q.gate&&H.gates[q.gate])H.gates[q.gate].open=true;const R=D.A,sd=D.z>(R.z0+R.z1)/2?-1:1;H.x=(R.x0+R.x1)/2;H.z=D.z+sd*Math.min(6,(R.z1-R.z0)/2);H.y=R.y||0;H.room=R.id;ptFace(H,(R.x0+R.x1)/2,D.z);return''})(LR)}]);
// the exercise's hull name (what seeds its layout), as bdExercise names it
function bdxExName(k){const K=BD_EXK[k],own=['varkesh','ostrova','halcyon','pirate'][Math.floor(S.T/60)%4];return(K.lvl!==undefined?'Training base ':'Training hulk ')+(FACTIONS[own]?FACTIONS[own].short:'Unbound')}
