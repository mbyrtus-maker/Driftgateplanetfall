// ==== Every wall column stands clear of screens, boards, desks and seating (Matt, 12 Dec 2026; the persistent test copy only)
// Matt's screenshots from his Depot's tavern: "Columns blocking screens": a column in front of the Posting desk, one over the
// News screen, one through the hire corner's booth. 1049_colclear.js kept the walk look's ribs (892_walklook.js, wlWall) off
// what a wall carries, but every room also draws its own risers when it is dressed (682_interior.js, dress: S0.ribs or an
// armoured room, every six or nine metres along each wall), and those were placed with iwClear, which only knew the doorways.
// The rule now covers everything a room dresses its walls with (risers, arches' pilasters, pipes' brackets, rivet lines, panel
// trims, the panes of light, banners, notices, upright lines of light): while a plan is built, iwClear also refuses a spot that
// touches what the wall carries (the same spans as 1049: wall-hung screens, boards and racks, screens drawn on the wall, and any
// prop standing against the wall), and every piece but a pane keeps off the panes of light as well. A piece that would touch is
// left out (a riser is decoration; the wall reads fine without it). The panes are worked out once, the same way the room dresses
// them, and 1049's ribs use that same list.
// iwColAudit(P) is the layout check: after a plan is built it lists every column-like piece recorded on any wall (R.wd: taller
// than 1.5 m, standing at least 12 cm out) that touches a screen, a board, a desk, a pane or something against the wall, in
// every room of every walk-around. IW_DCOL.off=1 puts the old placement back (for a before-and-after).
const IW_DCOL={off:0};
let IW_DCC=0;
{const o=iwBuild;iwBuild=function(P){if(P)P._dsp=null;return o.apply(this,arguments)}}
// what one wall carries: hard spans (props and screens) and the panes of light the room will dress it with
function iwDressSpans(P,R,sd){P._dsp=P._dsp||new Map();let m=P._dsp.get(R);if(!m){m={};P._dsp.set(R,m)}if(m[sd])return m[sd];
  const hz=sd==='n'||sd==='s',nn=(sd==='n'||sd==='w')?-1:1,f=sd==='n'?R.z0:sd==='s'?R.z1:sd==='w'?R.x0:R.x1,S0=P.S||{},a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1,L=a1-a0;
  const was=IW_CURP;IW_DCC++;IW_CURP=P;let hard=[];const panes=[],pane=[];
  try{hard=iwColSpansRaw(R,hz,f,nn,Object.assign({},S0,{holo:0}));
    // the panes, as dress() places them: along(big?10:7, every other one, half width 1)
    const big=(R.x1-R.x0)*(R.z1-R.z0)>420;
    if(S0.holo&&L>9&&R.h>3.2&&!R.nopane&&!R.no[sd]&&!R.bare&&!R.sky){const n=Math.max(1,Math.round(L/(big?10:7)));for(let i=0;i<n;i+=2){const a=a0+L*(i+.5)/n;
      if(iwClear(R,sd,a,1.25)&&a-1>a0&&a+1<a1&&!hard.some(s=>a+1>s[0]&&a-1<s[1])){panes.push(a);pane.push([a-.93,a+.93])}}}}
  finally{IW_DCC--;IW_CURP=was}
  return m[sd]={hard,pane,panes}}
// 1049's ribs: the hard spans and this same list of panes
const iwColSpansRaw=iwColSpans;
iwColSpans=function(R,hz,f,nn,S0){if(IW_DCOL.off||!IW_CURP)return iwColSpansRaw.apply(this,arguments);const sd=hz?(nn<0?'n':'s'):(nn<0?'w':'e'),s=iwDressSpans(IW_CURP,R,sd);return s.hard.concat(s.pane)};
{const o=iwClear;iwClear=function(R,sd,a,m){const r=o.apply(this,arguments);if(!r||IW_DCOL.off||IW_DCC||!IW_CURP||!R||!R.gaps)return r;
  let s;try{s=iwDressSpans(IW_CURP,R,sd)}catch(e){lrErr(e);return r}
  const hw=Math.max(.05,(m||.7)-.25),hit=S=>S.some(q=>a+hw>q[0]&&a-hw<q[1]);
  if(hit(s.hard))return false;
  // a pane itself is placed with half width 1 (m 1.25) at one of the spots worked out above
  if(!(m===1.25&&s.panes.some(p=>Math.abs(p-a)<1e-6))&&hit(s.pane))return false;
  return true}}
// the layout check: column-like pieces on any wall that touch what the wall carries
function iwColAudit(P){const out=[];if(!P||!P.rl)return out;
  for(const R of P.rl){if(!R.wd)continue;for(const sd of'nsew'){const W=R.wd[sd];if(!W||!W.length)continue;let s;try{s=iwDressSpans(P,R,sd)}catch(e){continue}const S=s.hard.concat(s.pane);if(!S.length)continue;
    for(const q of W){if(q[3]-q[2]<1.5||q[4]<.12||q[1]-q[0]>1.2)continue;const t=S.find(v=>q[0]<v[1]-.02&&q[1]>v[0]+.02);if(t)out.push({room:R.id,sd,a:+((q[0]+q[1])/2).toFixed(2),w:+(q[1]-q[0]).toFixed(2),y:R.y||0,span:t.map(v=>+v.toFixed(2))})}}}
  return out}
