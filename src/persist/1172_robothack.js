// ============================================================ Shutting off a robot an EMP has downed: the relay puzzle (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "while they are down create a puzzle hacking game to shut them off. From emp". A security robot knocked down by an EMP
// (BRD.gren.empT s) can be shut off for good: walk up to it (RBH.reach m) and F opens its service port. Nine relays in a 3 x 3
// grid, some live; working a relay flips it and the ones beside it (up, down, left, right). Kill every relay and the robot is shut
// off for good; run out of moves and its watchdog trips: it reboots at once. Opening the port gives you at least RBH.hold s before
// it would wake; Esc steps back (the port keeps where you got to). The puzzle is always solvable in RBH.n presses (more at higher
// tiers); you get RBH.spare moves over that, a hacking kit adds its tries, and a hacker drone lights one relay you must work.
// On the galaxy server the run is the server's: the guest's F on a downed robot goes to it ('srrbh'), its screen comes back as the
// server's panel (936_srvruns.js), and the snapshot tells the guest which robots can be hacked and for how long.
const RBH={reach:2.4,hold:14,n:[3,3,4,4],spare:3,lit:'#ff6a5a',dark:'#2a3442'};
const RBH_NB=[[0,1,3],[1,0,2,4],[2,1,5],[3,0,4,6],[4,1,3,5,7],[5,2,4,8],[6,3,7],[7,4,6,8],[8,5,7]];
// can robot f be hacked now (the host's or server's own copy)
function rbhCan(f){return!!(f&&f.k==='robot'&&!f.emp&&!f.dead&&f.off&&f.empT>W.t&&!f.rbhOff)}
// the downed robots within reach: [index, seconds left] (from the snapshot on a guest's copy)
function rbhList(H){const B=H&&H.bd;if(!B)return[];if(H.mirror)return(H.rbhL||[]);const L=[];B.foes.forEach((f,i)=>{if(rbhCan(f))L.push([i,Math.ceil(f.empT-W.t)])});return L}
function rbhNear(H){if(!H||!H.bd||H.bd.down||H.mode!=='walk')return null;if(H.mirror&&!srvLead(H))return null;let b=null,bd=RBH.reach;
  for(const[i,s]of rbhList(H)){const f=H.bd.foes[i];if(!f||f.dead)continue;const d=Math.hypot(f.x-H.x,f.z-H.z);if(d<bd){bd=d;b={i,s,f}}}return b}
// the downed robot as a thing to use (F): nearer than any station, it is the one F works
{const o=lrNear;lrNear=function(){const s=o.apply(this,arguments);try{const H=LR,q=rbhNear(H);if(q&&!(s&&Math.hypot(s.x-H.x,s.z-H.z)<Math.hypot(q.f.x-H.x,q.f.z-H.z))){
      let S0=H.rbhS;if(!S0||S0.rbh!==q.i)S0=H.rbhS={id:'rbh'+q.i,rbh:q.i,perm:'all',name:'Downed security robot',ly:2};S0.x=q.f.x;S0.z=q.f.z;S0.y=H.y||0;S0.a=[q.f.x,q.f.z];
      S0.sub=`its service port: shut it off for good (${q.s} s before it wakes)`;return S0}}catch(e){lrErr(e)}return s}}
function rbhStart(H,i){const B=H.bd,f=B&&B.foes[i],t=W.t;if(!B||B.down)return;if(!rbhCan(f)){bdSay(B,f&&f.rbhOff?'It is already shut off':'It is not down: an EMP first');return}
  if(Math.hypot(f.x-H.x,f.z-H.z)>RBH.reach+1.5){bdSay(B,'Too far from it');return}
  let Q=f.rbh;if(!Q){const tier=clamp((H.mis&&H.mis.tier)|0,0,RBH.n.length-1),n=RBH.n[tier],pick=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5).slice(0,n),g=new Array(9).fill(0);
    for(const k of pick)for(const j of RBH_NB[k])g[j]^=1;const hd=B.drone&&B.drone.k==='hacker'&&!B.drone.offT;
    Q=f.rbh={g,sol:pick,moves:n+RBH.spare+(bdHas(B,'hackkit')?BRD.util.hackkit.tries:0),hint:hd?pick[Math.floor(Math.random()*n)]:-1,log:0};f.empT=Math.max(f.empT,t+RBH.hold)}
  H.rbhI=i;bdSnd('hackKey');lrPanel('rbh')}
function rbhPress(H,k){const i=H.rbhI,B=H.bd,f=B&&B.foes[i],Q=f&&f.rbh;if(!Q||k<0||k>8)return;if(!rbhCan(f)){f.rbh=null;lrPanel(null);bdSay(B,'The port has closed: it is up');return}
  for(const j of RBH_NB[k])Q.g[j]^=1;Q.moves--;Q.log++;if(Q.hint===k)Q.hint=-1;bdSnd('hackKey');
  if(Q.g.every(v=>!v)){f.rbh=null;f.rbhOff=1;f.off=true;f.empT=0;f.tg=null;H.rbhI=null;lrPanel(null);bdSnd('hackOk');bdSnd('robotOff',bdVol(f.x,f.z));bdSay(B,'Security robot shut off for good');return}
  if(Q.moves<=0){f.rbh=null;H.rbhI=null;lrPanel(null);bdSnd('hackBad');f.empT=W.t+.6;bdSay(B,'Its watchdog trips: the robot is rebooting!');return}
  lrPanelDraw()}
function rbhHtml(H){const B=H.bd,f=B&&B.foes[H.rbhI],Q=f&&f.rbh;if(!Q)return'<div class="c-title">Service port</div><div class="c-sub">It is closed.</div>';
  const left=Math.max(0,Math.ceil(f.empT-W.t)),live=Q.g.reduce((a,v)=>a+v,0);
  let h=`<div class="c-title" style="font-size:19px">Security robot · service port</div><div class="c-sub" style="margin:4px 0 10px">Kill every live relay. Working a relay flips it and the ones beside it (up, down, left, right). Run out of moves and its watchdog trips: it reboots at once.</div>`;
  if(Q.hint>=0)h+=`<div class="note" style="margin:0 0 8px">${esc(BRD.drones.hacker.name)} traces one relay you need: it is ringed in green.</div>`;
  h+=`<div style="display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center;margin:6px auto">`;
  for(let k=0;k<9;k++){const on=Q.g[k];h+=`<button class="btn" type="button" data-lr="rbp" data-arg="${k}" style="height:64px;font-size:20px;background:${on?RBH.lit:RBH.dark};color:${on?'#1a0a08':'#8fa0b5'};border:2px solid ${Q.hint===k?'#9fe89f':on?'#ffb3a8':'#3c4a5c'};box-shadow:${on?'0 0 14px rgba(255,106,90,.6)':'none'}">${on?'●':'○'}<div style="font-size:11px;opacity:.75"><kbd>${k+1}</kbd></div></button>`}
  h+=`</div><div class="note" style="margin:10px 0 0">Live relays: <b>${live}</b> · moves left: <b>${Q.moves}</b> · it wakes in <b>${left} s</b> · the fight goes on round you · <kbd>Esc</kbd> steps back</div>`;return h}
// the place's own screens: the port's panel, its buttons and number keys (on a guest's copy the server's panel takes them first)
for(const D of[BD_SHIP.def,BD_WRK.def]){
  {const o=D.use;D.use=function(H,s){if(s&&s.rbh!=null){if(H.mirror){if(srvLead(H))netSend({t:'srrbh',i:s.rbh});return true}rbhStart(H,s.rbh);return true}return o?o.apply(this,arguments):false}}
  {const o=D.panelHtml;D.panelHtml=function(H,k){if(k==='rbh'&&!(H.mirror&&H.srvP))return rbhHtml(H);return o?o.apply(this,arguments):''}}
  {const o=D.panelAct;D.panelAct=function(H,a,arg){if(a==='rbp'&&!H.mirror){rbhPress(H,+arg);return}return o?o.apply(this,arguments):undefined}}
  {const o=D.panelKey;D.panelKey=function(H,n){if(H.panel==='rbh'&&!H.mirror){rbhPress(H,(n|0)-1);return}return o?o.apply(this,arguments):undefined}}}
// the port closes if the robot wakes (or falls) while you work it; its panel's clock keeps ticking
{const o=bdTick;bdTick=function(H){const r=o.apply(this,arguments);try{if(H&&H.bd&&!H.mirror&&H.rbhI!=null){const f=H.bd.foes[H.rbhI],R=H.srv&&typeof SRUN==='object'?SRUN[H.srv.pid]:null,open=R?R.panel==='rbh':H.panel==='rbh';
      if(!rbhCan(f)){if(f)f.rbh=null;H.rbhI=null;if(open){bdSay(H.bd,'The port has closed: it is up');if(R){R.panel=null;H.panel=null;try{send(R.c.L,{t:'srpanel',k:null})}catch(e){}}else lrPanel(null)}}
      else if(open&&t0Tick(H)){if(R){H.panel='rbh';srvPanelSync(R)}else lrPanelDraw()}}}catch(e){lrErr(e)}return r}}
function t0Tick(H){const s=Math.floor(W.t);if(H.rbhSec===s)return false;H.rbhSec=s;return true}
// ---- the galaxy server: a guest's F on a downed robot, and which robots each guest may hack
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='srrbh'&&typeof srvOn==='function'&&srvOn()){try{const c=MP.cl[L.peer],R=c&&c.ready&&SRUN[c.pid];
      if(R&&!R.fin){R.c=c;srvIn(R,()=>{rbhStart(LR,m.i|0);srvPanelSync(R)})}}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
{const o=bdcSnap;bdcSnap=function(H){const out=o.apply(this,arguments);try{out.rbh=rbhList(H)}catch(e){}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{H.rbhL=Array.isArray(m&&m.rbh)?m.rbh:[]}catch(e){}return r}}
