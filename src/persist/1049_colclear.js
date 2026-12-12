// ==== Wall columns stand clear of screens, panes and seating (Matt, 11 Dec 2026; the persistent test copy only)
// Matt's screenshots: "columns shouldn't be over screens", "or using couches". The walk look's ribs (892_walklook.js: a
// pilaster with a foot, a collar and a lit slot every three metres or so along each wall) were spaced along the bare wall with
// no regard to what hangs on it or stands against it, so at a Station's news screen two of them stood in front of the screen,
// and in a tavern one ran through a booth's seat and over a pane of light.
// The rule, for every wall in every walk-around: before a rib is placed, what the wall carries is gathered as spans along it:
//  - wall-hung props (a big screen, a notice board, a rack) and the screens drawn on a wall (P.screen),
//  - any prop that stands against the wall (a booth, a sofa, a bench, a bar, lockers, a console...): whatever comes within
//    IW_CCLR.near of the wall's face,
//  - the room's panes of light (S0.holo), worked out the same way the room dresses them.
// A rib that would touch a span slides along the wall to the nearest free spot (at most IW_CCLR.slide), keeping clear of the
// wall's ends and of the ribs already placed; failing that it is left out. Nothing here changes where you walk or stand.
// IW_CCLR.off=1 puts the ribs back where they were (for a before-and-after).
const IW_CCLR={near:.5,pad:.12,slide:1.6,gap:1,hang:{bigscreen:4,board:2.4,rack:2.4}};
let IW_CURP=null;
{const o=iwBuild;iwBuild=function(P){const was=IW_CURP;IW_CURP=P;if(P)P._cc={hit:[],moved:0,gone:0};try{return o.apply(this,arguments)}finally{IW_CURP=was}}}
// the spans [lo, hi] along one wall that a rib must not touch
function iwColSpans(R,hz,f,nn,S0){const P=IW_CURP,out=[],sd=hz?(nn<0?'n':'s'):(nn<0?'w':'e'),a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1,y=R.y||0,C=IW_CCLR;
  // how far a floor box stands into the room from this wall's face (its near edge, its far edge)
  const into=q=>{const lo=hz?q[2]:q[0],hi=hz?q[3]:q[1];return nn<0?[lo-f,hi-f]:[f-hi,f-lo]};
  const add=(lo,hi)=>{if(hi>a0&&lo<a1)out.push([lo-C.pad,hi+C.pad])};
  if(P){for(const p of P.props||[]){if(p.k==='pillar'||Math.abs((p.y||0)-y)>1)continue;const hw=C.hang[p.k];let B;
      if(hw!==undefined){const w=(p.a&&p.a.w)||hw,sw=Math.abs(Math.sin(p.yaw||0))>.7;B=[sw?[p.x-.15,p.x+.15,p.z-w/2,p.z+w/2]:[p.x-w/2,p.x+w/2,p.z-.15,p.z+.15]]}
      else if(IW_FLAT[p.k])continue;else B=iwPropBoxes(p);
      for(const q of B){const d=into(q);if(d[0]<C.near&&d[1]>-.05)add(hz?q[0]:q[2],hz?q[1]:q[3])}}
    for(const s of P.screens||[]){if(!s.a||!s.b)continue;if(Math.abs((hz?s.a[2]:s.a[0])-f)>.6||Math.abs((hz?s.b[2]:s.b[0])-f)>.6)continue;if(Math.min(s.a[1],s.c?s.c[1]:s.a[1])>y+R.h+.5||Math.max(s.a[1],s.b[1])<y-.5)continue;
      const u=hz?[s.a[0],s.b[0]]:[s.a[2],s.b[2]];add(Math.min(u[0],u[1]),Math.max(u[0],u[1]))}}
  // the room's panes of light, as the room dresses them (682_interior.js, dress: along(big?10:7,...) every other one)
  const L=a1-a0,big=(R.x1-R.x0)*(R.z1-R.z0)>420;
  if(S0.holo&&L>9&&R.h>3.2&&!R.nopane&&!R.no[sd]){const n=Math.max(1,Math.round(L/(big?10:7)));for(let i=0;i<n;i+=2){const a=a0+L*(i+.5)/n;if(iwClear(R,sd,a,.7)&&a>a0&&a<a1)add(a-.93,a+.93)}}
  return out}
// the walk look's wall dressing, as 892_walklook.js draws it, with the ribs kept off what the wall carries
wlWall=function(o){const{bx,S0,R,hz,f,N,a,b,y0}=o,nn=hz?N[2]:N[0],H0=R.h,y1=y0+H0,MT=S0.metal,DK=S0.dark,TR=S0.trim,
    P=(al,y,w,h,col,dp,th,q,em)=>{const p=f-nn*dp;if(hz)bx(al,y,p,w,h,th,col,em,q);else bx(p,y,al,th,h,w,col,em,q);if(o.rec){const k=q?.71:.5;o.rec(al-w*k,al+w*k,y-h*k,y+h*k,dp+th*k)}};
  const a0=a+.12,b0=b-.12;if(b0-a0<.6)return;
  wlRun(a0,b0,(m,w)=>{P(m,y0+.21,w,.42,scaleC(DK,1.15),.1,.2);P(m,y0+.44,w,.05,scaleC(TR,.9),.13,.06)});
  if(H0>=2.8&&!R.noceil){const q=wlQ45(hz);wlRun(a0,b0,(m,w)=>{P(m,y1-.02,w,.5,scaleC(MT,.92),.02,.5,q);P(m,y1-.62,w,.1,scaleC(MT,.7),.08,.1);P(m,y1-.78,w,.07,scaleC(S0.acc,.5),.07,.07)})}
  if(b0-a0<1.3)return;const n=Math.max(1,Math.floor((b0-a0)/2.9));const lit=IW_ART.lit?IW_ART.lit(S0):S0.lightC;
  let sp0=[];try{sp0=iwColSpans(R,hz,f,nn,S0)}catch(e){lrErr(e)}const sp=IW_CCLR.off?[]:sp0;
  // a rib is .48 wide at its foot: half of that, either side of where it stands
  const hw=.24,lo=a0+.3,hi=b0-.3,put=[],hit=(al,S)=>S.some(s=>al+hw>s[0]&&al-hw<s[1]),ok=al=>al>=lo&&al<=hi&&!hit(al,sp)&&!put.some(x=>Math.abs(x-al)<IW_CCLR.gap);
  // what the pass did, for a test: the ribs left touching a span, and how many slid or went
  const LG=IW_CURP?(IW_CURP._cc=IW_CURP._cc||{hit:[],moved:0,gone:0}):{hit:[],moved:0,gone:0};
  for(let i=0;i<=n;i++){const al0=a0+.55+(b0-a0-1.1)*i/n;let al=null;
    for(let k=0;k*.1<=IW_CCLR.slide;k++){if(ok(al0+k*.1)){al=al0+k*.1;break}if(k&&ok(al0-k*.1)){al=al0-k*.1;break}}
    if(al===null){LG.gone++;continue}if(Math.abs(al-al0)>.01)LG.moved++;put.push(al);
    if(hit(al,sp0))LG.hit.push({room:R.id,y:y0,x:hz?al:f,z:hz?f:al,nx:hz?0:-nn,nz:hz?-nn:0});
    P(al,y0+H0/2,.34,H0-.02,scaleC(MT,1.04),.1,.2);P(al,y0+.32,.48,.64,scaleC(DK,1.05),.14,.28);P(al,y0+Math.min(2.45,H0-.6),.46,.2,TR,.14,.26);
    if(!R.dimw)P(al,y0+1.45,.06,.9,lit,.205,.02,null,.8)}};
