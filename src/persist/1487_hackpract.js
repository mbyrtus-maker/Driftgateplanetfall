//@src persist/1487_hackpract.js
// ==== Hack practice: a console in the hotel room and in private quarters (Matt, 13 Dec 2026; the persistent test copy only)
// Matt: "Add in the hotel room and private quarters rooms a console to practice different hacks, so you can understand how the
// door / alarm / robot hacks all work." Every hack on a run, with no consequences:
//   Door lock, Alarm panel, Security console   the symbol-code puzzle (bdHackStart / bdHackKey, 691_boarding.js), the same code
//        length and tries per tier (BRD.hack), a hacking kit's extra tries and a hacker drone's first symbol. A security console
//        is a tier harder than its place, as on a run. Safes, camera boxes, heist locks and the sabotage virus use the same puzzle.
//   Robot service port   the relay puzzle (rbhStart / rbhPress, 1172_robothack.js): RBH.n presses to solve, RBH.spare moves over,
//        the kit's tries, the drone's ringed relay, and the RBH.hold s clock (here it only tells you if you beat it).
//   Torch cut   the trace (bdTorch, BRD.torch): hold the mouse button and follow the marked line at BRD.torch.spd m/s within
//        BRD.torch.tol m, a lock's square or a sealed door's frame (the Plasma torch utility cuts BRD.util.torch.k times faster).
// Where: the hotel room's console (a third choice beside the Company screen and the news, key 3); a Depot's or Station's Quarters
// (a console of its own against the wall); a Lair's quarters (its console desk asks Company screen or Hack practice). It runs on
// your own screen only: nothing is sent to the galaxy server, nothing is saved, nothing changes in the galaxy.
const HKP={kinds:['door','alarm','sec','robot','torch'],
  name:{door:'Door lock',alarm:'Alarm panel',sec:'Security console',robot:'Robot service port',torch:'Seam cut'},
  how:{door:'A locked door on a boarding, a wreck or a ruin. F at its lock starts the puzzle. Crack it and the door opens. Run out of tries and the alarm goes: the doors seal (only the seam cutter gets through them now) and reinforcements come. A door the officer\'s key opens is a tier harder.',
    alarm:'Every compartment of a boarding has an alarm panel by its way on. Hack it before the alarm and it is dead: a guard who runs for it pulls nothing. Hack the panel that raised an alarm and the alarm shuts off: the siren stops and no new waves come. A failed hack raises the alarm, as any.',
    sec:'The security console shuts down every security robot aboard and silences the alarm. It is one tier harder than its place. A failed hack raises the alarm.',
    robot:'Knock a security robot down with an EMP grenade, walk up to it and press F: its service port opens. Kill every live relay. Working a relay flips it and the ones beside it (up, down, left, right). Run out of moves and its watchdog trips: it reboots at once. You have at least '+RBH.hold+' s before it wakes.',
    torch:'T draws the seam cutter; the right mouse scans the door under your sight (up to 12 m off) and its seams light up; hold fire with your sight on the seam and trace it. A plain lock is a small square; a sealed door (after an alarm) or a key door is its whole frame. Out of range the seams fade, but the cut so far stays. Nothing to fail: the price is time and noise.'},
  sym:['','▲','■','●','◆'],col:['','#7fe9ff','#ffd27a','#ff8f6b','#9fe89f'],cv:[300,330],
  box:'position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);z-index:6;background:rgba(8,10,16,.95);border:1px solid rgba(240,178,74,.55);border-radius:10px;padding:16px 20px;min-width:360px;max-width:min(660px,94vw);max-height:90vh;overflow:auto;text-align:center'};
// the practice's own state: settings, the puzzle in hand, a tally per kind (this screen only, never saved)
let HKS={mode:'list',kind:null,tier:0,kit:0,drone:0,torchU:0,frame:0,Q:null,st:{},h:''};
function hkpHost(){return HT&&HT.panel==='hkp'?'ht':LR&&LR.panel==='hkp'?'lr':null}
function hkpAttr(){return HT?'data-ht':'data-lr'}
function hkpBtn(act,label,o){o=o||{};return`<button class="btn${o.pri?' pri':''}${o.sm?' sm':''}" type="button" ${hkpAttr()}="hkp:${act}"${o.st?` style="${o.st}"`:''}>${label}</button>`}
function hkpSymH(d){return`<span style="color:${HKP.col[d]};font-size:22px;margin:0 3px">${HKP.sym[d]}</span>`}
function hkpCodeTier(k,t){return Math.min(BRD.hack.len.length-1,t+(k==='sec'?1:0))}
// ---- starting a puzzle: the run's own rules (691_boarding.js bdHackStart, 1172_robothack.js rbhStart)
function hkpStart(k){HKS.kind=k;HKS.mode=k==='robot'?'robot':k==='torch'?'torch':'code';HKS.t0=performance.now();HKS.end=null;
  if(HKS.mode==='code'){const K=BRD.hack,tier=hkpCodeTier(k,HKS.tier),n=K.len[tier],code=[];for(let i=0;i<n;i++)code.push(1+Math.floor(Math.random()*K.sym));
    HKS.Q={tier,code,tries:K.tries[tier]+(HKS.kit?BRD.util.hackkit.tries:0)+(HKS.drone?1:0),guess:[],log:[],first:HKS.drone?code[0]:0}}
  else if(HKS.mode==='robot'){const tier=clamp(HKS.tier,0,RBH.n.length-1),n=RBH.n[tier],pick=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5).slice(0,n),g=new Array(9).fill(0);
    for(const i of pick)for(const j of RBH_NB[i])g[j]^=1;HKS.Q={tier,g,sol:pick,moves:n+RBH.spare+(HKS.kit?BRD.util.hackkit.tries:0),hint:HKS.drone?pick[Math.floor(Math.random()*n)]:-1,log:0}}
  else{const K=BRD.torch,P=HKS.frame?K.frame:K.lock,L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    HKS.Q={P,L,len:L[L.length-1],d:0,trig:false,aim:null,on:false,last:0};hkpTorchRun()}
  try{bdSnd('hackKey')}catch(e){}}
function hkpSecs(){return Math.max(0,((HKS.end||performance.now())-HKS.t0)/1000)}
function hkpTally(won){const s=HKS.st[HKS.kind]=HKS.st[HKS.kind]||{won:0,lost:0,best:0};const t=hkpSecs();if(won){s.won++;if(!s.best||t<s.best)s.best=t}else s.lost++}
function hkpFinish(won,txt){HKS.end=performance.now();HKS.res={won,txt};hkpTally(won);try{bdSnd(won?'hackOk':'hackBad')}catch(e){}}
// the symbol code: the same marking as a run (exact places, then the right symbols in the wrong places)
function hkpCodeKey(d){const Q=HKS.Q;if(!Q||HKS.res||d<1||d>BRD.hack.sym)return;try{bdSnd('hackKey')}catch(e){}Q.guess.push(d);if(Q.guess.length<Q.code.length)return;
  const g=Q.guess,c=Q.code;let ex=0,inx=0;const cu=[],gu=[];for(let i=0;i<c.length;i++){if(g[i]===c[i])ex++;else{cu.push(c[i]);gu.push(g[i])}}
  for(const x of gu){const j=cu.indexOf(x);if(j>=0){inx++;cu.splice(j,1)}}Q.log.push({g:g.slice(),ex,inx});Q.guess=[];Q.tries--;
  const k=HKS.kind,win={door:'The lock opens: on a run the door is open.',alarm:'The panel is dead: on a run a runner who reaches it pulls nothing, and if it raised the alarm, the alarm is off.',sec:'Console cracked: on a run every security robot shuts down and the alarm is silenced.'}[k];
  if(ex===c.length){hkpFinish(true,win);return}
  if(Q.tries<=0){hkpFinish(false,'Out of tries. On a run the alarm would go off now: the doors seal (cut them with the seam cutter) and reinforcements come for you.');return}
  try{bdSnd('hackBad',.5)}catch(e){}}
// the relays: working one flips it and the ones beside it
function hkpRelay(k){const Q=HKS.Q;if(!Q||HKS.res||k<0||k>8)return;for(const j of RBH_NB[k])Q.g[j]^=1;Q.moves--;Q.log++;if(Q.hint===k)Q.hint=-1;try{bdSnd('hackKey')}catch(e){}
  const t=hkpSecs();if(Q.g.every(v=>!v)){hkpFinish(true,`Every relay is dead: on a run the robot is shut off for good.${t>RBH.hold?` You took ${t.toFixed(1)} s, past the ${RBH.hold} s a downed robot is sure to give you: it might have woken first.`:''}`);return}
  if(Q.moves<=0)hkpFinish(false,'Out of moves: on a run its watchdog trips and the robot reboots at once.')}
// ---- the torch: hold the button over the canvas and follow the line (the run's own speed and tolerance)
function hkpCutAt(Q,d){d=clamp(d,0,Q.len);let i=1;while(i<Q.L.length-1&&Q.L[i]<d)i++;const k=(d-Q.L[i-1])/Math.max(1e-6,Q.L[i]-Q.L[i-1]);return[Q.P[i-1][0]+(Q.P[i][0]-Q.P[i-1][0])*k,Q.P[i-1][1]+(Q.P[i][1]-Q.P[i-1][1])*k]}
function hkpUV(cv,ev){const r=cv.getBoundingClientRect(),[W0,H0]=HKP.cv,s=Math.min(W0/2.6,H0/2.75),x=(ev.clientX-r.left)*W0/r.width,y=(ev.clientY-r.top)*H0/r.height;return[(x-W0/2)/s,(H0-10-y)/s]}
function hkpBindCv(){const cv=document.getElementById('hkpCv');if(!cv||cv._hk)return cv;cv._hk=1;
  const mv=ev=>{const Q=HKS.Q;if(Q&&HKS.mode==='torch')Q.aim=hkpUV(cv,ev)};
  cv.addEventListener('pointerdown',ev=>{const Q=HKS.Q;if(!Q||HKS.mode!=='torch'||HKS.res)return;Q.trig=true;mv(ev);try{cv.setPointerCapture(ev.pointerId)}catch(e){}ev.preventDefault();ev.stopPropagation()});
  cv.addEventListener('pointermove',mv);for(const e of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,()=>{if(HKS.Q)HKS.Q.trig=false});return cv}
function hkpTorchRun(){if(HKS.raf)return;let last=performance.now();const step=()=>{HKS.raf=0;if(!hkpHost()||HKS.mode!=='torch'||!HKS.Q)return;const now=performance.now(),dt=Math.min(.25,(now-last)/1000);last=now;
    try{const Q=HKS.Q,K=BRD.torch;Q.on=false;if(!HKS.res&&Q.trig&&Q.aim){let ok=false;for(const dd of[0,.12,.24]){const p=hkpCutAt(Q,Q.d+dd);if(Math.hypot(Q.aim[0]-p[0],Q.aim[1]-p[1])<K.tol){ok=true;break}}
        if(ok){Q.on=true;Q.d+=K.spd*dt*(HKS.torchU?BRD.util.torch.k:1);if(now>(Q.snd||0)){Q.snd=now+130;try{bdSnd('torch')}catch(e){}}
          if(Q.d>=Q.len){Q.d=Q.len;Q.trig=false;hkpFinish(true,`Cut through in ${hkpSecs().toFixed(1)} s: on a run the panel drops and the door is open. Guards within about 16 m hear it and come to look.`);hkpDraw()}}}
      hkpCvDraw()}catch(e){console.error(e)}HKS.raf=requestAnimationFrame(step)};HKS.raf=requestAnimationFrame(step)}
function hkpCvDraw(){const cv=hkpBindCv(),Q=HKS.Q;if(!cv||!Q)return;const c=cv.getContext('2d'),[W0,H0]=HKP.cv,s=Math.min(W0/2.6,H0/2.75),X=u=>W0/2+u*s,Y=v=>H0-10-v*s;
  c.clearRect(0,0,W0,H0);c.fillStyle='#10151d';c.fillRect(0,0,W0,H0);
  // the door: its frame and panel, the lock's plate
  c.fillStyle='#2a3340';c.fillRect(X(-1.15),Y(2.55),2.3*s,2.55*s);c.fillStyle='#3a4656';c.fillRect(X(-1.05),Y(2.45),2.1*s,2.45*s);
  c.strokeStyle='#56657a';c.lineWidth=2;c.strokeRect(X(-1.05),Y(2.45),2.1*s,2.45*s);c.fillStyle='#4a5869';c.fillRect(X(-.55),Y(1.75),1.1*s,1.1*s);
  // the marked line, the cut so far (glowing), where to aim next
  c.setLineDash([7,6]);c.strokeStyle='rgba(255,210,122,.85)';c.lineWidth=3;c.beginPath();Q.P.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();c.setLineDash([]);
  if(Q.d>0){c.strokeStyle='#ffb07a';c.lineWidth=5;c.shadowColor='#ff7a2a';c.shadowBlur=12;c.beginPath();c.moveTo(X(Q.P[0][0]),Y(Q.P[0][1]));for(let d=.05;d<Q.d;d+=.05){const p=hkpCutAt(Q,d);c.lineTo(X(p[0]),Y(p[1]))}const e=hkpCutAt(Q,Q.d);c.lineTo(X(e[0]),Y(e[1]));c.stroke();c.shadowBlur=0}
  if(!HKS.res){const p=hkpCutAt(Q,Q.d);c.strokeStyle=Q.on?'#9fe89f':'rgba(159,232,159,.6)';c.lineWidth=2;c.beginPath();c.arc(X(p[0]),Y(p[1]),BRD.torch.tol*s,0,TAU);c.stroke()}
  if(Q.aim){const a=Q.aim;c.fillStyle=Q.on?'#fff2c0':Q.trig?'#ff8f6b':'#ece4cf';c.beginPath();c.arc(X(a[0]),Y(a[1]),Q.on?5:3,0,TAU);c.fill();if(Q.on){c.fillStyle='rgba(255,200,120,.35)';c.beginPath();c.arc(X(a[0]),Y(a[1]),11,0,TAU);c.fill()}}
  const k=Q.d/Q.len;c.fillStyle='rgba(8,10,16,.8)';c.fillRect(20,8,W0-40,16);c.fillStyle='#ffb07a';c.fillRect(22,10,(W0-44)*k,12);c.fillStyle='#ece4cf';c.font='600 11px sans-serif';c.textAlign='center';
  c.fillText(HKS.res?'CUT THROUGH':Q.on?`CUTTING ${Math.round(k*100)}%`:Q.trig?'off the line: find the ring':'hold the mouse button and trace the line',W0/2,38)}
// ---- the screens
function hkpListHtml(){const t=HKS.tier,on=(v,a,l)=>hkpBtn(a,(v?'✓ ':'')+l,{sm:1,pri:!!v});
  let h=`<div class="c-title" style="font-size:19px">Hack practice</div><div class="c-sub" style="margin:4px 0 10px">Every hack you meet on a run, with nothing at stake: no alarm, no robot, nobody comes. Pick one to try.</div>`;
  h+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;text-align:left">`+HKP.kinds.map((k,i)=>{const s=HKS.st[k];return`<button class="btn" type="button" ${hkpAttr()}="hkp:go:${k}" style="text-align:left;white-space:normal"><b>${HKP.name[k]}</b> <kbd>${i+1}</kbd><br><span class="note" style="margin:0">${k==='robot'?'the relay grid':k==='torch'?'trace the cut line':'the symbol code'}${s?` · ${s.won} done, ${s.lost} failed${s.best?`, best ${s.best.toFixed(1)} s`:''}`:''}</span></button>`}).join('')+`</div>`;
  h+=`<div class="note" style="margin:10px 0 4px;text-align:left">Difficulty, as the place's tier: ${[0,1,2].map(i=>hkpBtn('tier:'+i,'Tier '+(i+1),{sm:1,pri:t===i})).join(' ')}</div>`;
  h+=`<div class="note" style="margin:4px 0;text-align:left">Your kit: ${on(HKS.kit,'kit','Hacking kit')} ${on(HKS.drone,'drone',esc(BRD.drones.hacker.name)+' drone')} ${on(HKS.torchU,'torchu','Cutter emitter')} · torch on ${hkpBtn('frame',HKS.frame?'a sealed door\'s frame':'a plain lock',{sm:1})}</div>`;
  h+=`<div class="note" style="margin:8px 0 0;text-align:left">A hacking kit gives ${BRD.util.hackkit.tries} more tries (or relay moves); the ${esc(BRD.drones.hacker.name)} hacker drone reads a lock's first symbol and gives a try more, and rings one relay you must work. Safes, camera junction boxes, heist locks and the sabotage virus are the symbol code too.</div>`;
  return h+`<div class="act" style="justify-content:center;margin-top:10px">${hkpBtn('x','Close <kbd>F</kbd>')}</div>`}
function hkpHead(){const k=HKS.kind,Q=HKS.Q,tier=Q&&Q.tier!==undefined?` · tier ${Q.tier+1}`:'';return`<div class="c-title" style="font-size:19px">Practice · ${HKP.name[k]}${HKS.mode==='torch'?'':tier}</div><div class="c-sub" style="margin:4px 0 10px;text-align:left">${HKP.how[k]}</div>`}
function hkpEndHtml(){const R=HKS.res;if(!R)return'';return`<div class="note" style="margin:10px 0 0;color:${R.won?'var(--good,#7fe3a0)':'var(--amber,#f0b24a)'}"><b>${R.won?'Done':'Failed'}</b> in ${hkpSecs().toFixed(1)} s. ${esc(R.txt)}</div>`}
function hkpFoot(){return`<div class="act" style="justify-content:center;gap:8px;margin-top:10px">${HKS.res?hkpBtn('again','Again <kbd>Enter</kbd>',{pri:1}):HKS.mode==='torch'?'':hkpBtn('reveal','Give up: show me')}${hkpBtn('back','Back <kbd>Esc</kbd>')}${hkpBtn('x','Close <kbd>F</kbd>')}</div>`}
function hkpCodeHtml(){const Q=HKS.Q;let h=hkpHead()+`<div class="c-sub" style="margin:0 0 8px">Find the ${Q.code.length}-symbol code. After each try: <b>✓</b> right symbol in the right place, <b>~</b> right symbol in the wrong place.</div>`;
  if(Q.first)h+=`<div class="note" style="margin:0 0 8px">${esc(BRD.drones.hacker.name)} reads the first symbol: ${hkpSymH(Q.first)}</div>`;
  h+=`<div style="text-align:left;min-height:60px;display:inline-block">${Q.log.map(l=>`<div>${l.g.map(hkpSymH).join('')} <span class="note" style="margin:0 0 0 10px">✓ ${l.ex} · ~ ${l.inx}</span></div>`).join('')}`;
  if(HKS.res)h+=`<div class="note" style="margin:4px 0 0">The code: ${Q.code.map(hkpSymH).join('')}</div>`;else h+=`<div>${Q.guess.map(hkpSymH).join('')}${'<span style="opacity:.3;font-size:22px;margin:0 3px">_</span>'.repeat(Q.code.length-Q.guess.length)}</div>`;
  h+=`</div>`;if(!HKS.res)h+=`<div class="act" style="justify-content:center;gap:8px;margin-top:10px">${[1,2,3,4].slice(0,BRD.hack.sym).map(d=>hkpBtn('k:'+d,`${hkpSymH(d)} <kbd>${d}</kbd>`,{pri:1})).join('')}</div><div class="note" style="margin:10px 0 0">Tries left: <b>${Q.tries}</b>${HKS.kit?' (kit +'+BRD.util.hackkit.tries+')':''}${HKS.drone?' (drone +1)':''} · on a run the fight goes on round you while you work</div>`;
  return h+hkpEndHtml()+hkpFoot()}
function hkpRobotHtml(){const Q=HKS.Q,live=Q.g.reduce((a,v)=>a+v,0),left=Math.max(0,Math.ceil(RBH.hold-hkpSecs()));let h=hkpHead();
  if(Q.hint>=0&&!HKS.res)h+=`<div class="note" style="margin:0 0 8px">${esc(BRD.drones.hacker.name)} traces one relay you need: it is ringed in green.</div>`;
  h+=`<div style="display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center;margin:6px auto">`;
  for(let k=0;k<9;k++){const on=Q.g[k],sol=HKS.res&&HKS.res.show&&Q.sol.includes(k);h+=hkpBtn('r:'+k,`${on?'●':'○'}<div style="font-size:11px;opacity:.75"><kbd>${k+1}</kbd></div>`,{st:`height:64px;font-size:20px;background:${on?RBH.lit:RBH.dark};color:${on?'#1a0a08':'#8fa0b5'};border:2px solid ${Q.hint===k||sol?'#9fe89f':on?'#ffb3a8':'#3c4a5c'};box-shadow:${on?'0 0 14px rgba(255,106,90,.6)':'none'}`})}
  h+=`</div>`;if(HKS.res&&HKS.res.show)h+=`<div class="note" style="margin:4px 0 0">One answer: work the relays ringed in green, once each, in any order (${Q.sol.map(i=>i+1).sort().join(', ')}).</div>`;
  if(!HKS.res)h+=`<div class="note" style="margin:10px 0 0">Live relays: <b>${live}</b> · moves left: <b>${Q.moves}</b> · on a run it would wake in about <b>${left} s</b></div>`;
  return h+hkpEndHtml()+hkpFoot()}
function hkpTorchHtml(){const[W0,H0]=HKP.cv;return hkpHead()+`<div class="note" style="margin:0 0 6px">${HKS.frame?'A sealed door: the whole frame':'A plain lock: the square round it'}${HKS.torchU?` · Plasma torch (${BRD.util.torch.k}× faster)`:''}. Keep the point inside the green ring as it moves along.</div><canvas id="hkpCv" width="${W0}" height="${H0}" style="width:${W0}px;height:${H0}px;cursor:crosshair;border-radius:6px;touch-action:none"></canvas>`+(HKS.res?hkpEndHtml():'')+hkpFoot()}
function hkpHtml(){try{return HKS.mode==='code'&&HKS.Q?hkpCodeHtml():HKS.mode==='robot'&&HKS.Q?hkpRobotHtml():HKS.mode==='torch'&&HKS.Q?hkpTorchHtml():hkpListHtml()}catch(e){console.error(e);HKS.mode='list';return'<div class="note">The practice console is not working just now.</div>'+hkpBtn('x','Close')}}
// redraw where it is open (the hotel's panel or the walk's); only when something changed, so a button under the mouse stays put
function hkpDraw(force){const w=hkpHost();if(!w)return;const h=hkpHtml();if(!force&&h===HKS.h)return;HKS.h=h;
  if(w==='ht'){const el=htPanelEl('htMenu',h);el.className='';el.style.cssText=HKP.box}else lrPanelDraw();if(HKS.mode==='torch'){hkpBindCv();hkpCvDraw()}}
// the clock: a puzzle's timer and the robot's wake count tick on screen
setInterval(()=>{try{if(hkpHost()&&HKS.Q&&!HKS.res&&HKS.mode!=='torch')hkpDraw()}catch(e){}},500);
function hkpClose(){HKS.Q=HKS.mode==='list'?HKS.Q:null;HKS.mode='list';if(HT)htPanel(null);else if(LR)lrPanel(null)}
function hkpBack(){if(HKS.mode!=='list'){HKS.mode='list';HKS.Q=null;HKS.res=null;hkpDraw(true);return}if(HT)htPanel('menu');else if(LR&&!LR.site)lrPanel('hkcon');else if(LR)lrPanel(null)}
function hkpAct(a){const[c,v]=String(a).split(':').slice(1);
  if(c==='x'){hkpClose();return}if(c==='back'){hkpBack();return}
  if(c==='go'){HKS.res=null;hkpStart(v)}else if(c==='again'){HKS.res=null;hkpStart(HKS.kind)}
  else if(c==='tier')HKS.tier=clamp(+v|0,0,2);else if(c==='kit')HKS.kit^=1;else if(c==='drone')HKS.drone^=1;else if(c==='torchu')HKS.torchU^=1;else if(c==='frame')HKS.frame^=1;
  else if(c==='k')hkpCodeKey(+v);else if(c==='r')hkpRelay(+v);
  else if(c==='reveal'&&HKS.Q&&!HKS.res){hkpFinish(false,HKS.mode==='robot'?'Shown.':'Shown. On a run, Esc steps back from a lock instead, and the lock keeps what you learned.');if(HKS.mode==='robot')HKS.res.show=1}
  hkpDraw(true)}
function hkpKey(code){const w=hkpHost(),d=/^(Digit|Numpad)([0-9])$/.exec(code),n=d?+d[2]:0;
  if(!w){// the Lair's console chooser, or the hotel console's third choice
    if(LR&&LR.panel==='hkcon'){if(n===1)lrPanel('co');else if(n===2)lrPanel('hkp');else if(code==='Escape'||code==='KeyF')lrPanel(null)}
    else if(HT&&HT.panel==='menu'&&n===3)htPanel('hkp');return}
  if(code==='KeyF'){hkpClose();return}if(code==='Escape'){hkpBack();return}
  if(HKS.mode==='list'){const k=HKP.kinds[n-1];if(k)hkpAct('hkp:go:'+k);return}
  if((code==='Enter'||code==='NumpadEnter')&&HKS.res){hkpAct('hkp:again');return}
  if(HKS.mode==='code'&&n>=1&&n<=BRD.hack.sym)hkpAct('hkp:k:'+n);else if(HKS.mode==='robot'&&n>=1&&n<=9)hkpAct('hkp:r:'+(n-1))}
// ---- the keys: both on-foot handlers (607_hotel.js, 679_lairroom.js) ask htTyping first and leave a key it claims alone, so the
// practice takes its keys there (and stops them going anywhere else)
{const o=htTyping;htTyping=function(ev){try{if(ev&&ev.type==='keydown'&&!(ev.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!/^F\d+$/.test(ev.code)){
      const p=HT?HT.panel:LR?LR.panel:null;
      if(p==='hkp'||(LR&&!HT&&p==='hkcon')||(HT&&p==='menu'&&/^(Digit|Numpad)3$/.test(ev.code))){ev.preventDefault();ev.stopImmediatePropagation();if(!ev.repeat)hkpKey(ev.code);return true}}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// ---- the hotel room: the console's third choice
{const o=htPanel;htPanel=function(k){if(k==='hkp'&&!(HT&&HT.panel==='hkp')){HKS.mode='list';HKS.Q=null;HKS.res=null;HKS.h=''}const r=o.apply(this,arguments);
  try{if(HT&&k==='menu'){const el=document.getElementById('htMenu'),x=el&&el.querySelector('[data-ht="x"]'),sub=el&&el.querySelector('.c-sub');
      if(x&&!el.querySelector('[data-ht="hkp"]'))x.insertAdjacentHTML('beforebegin','<button class="btn pri" type="button" data-ht="hkp">Hack practice <kbd>3</kbd></button>');if(sub)sub.textContent='Your company\'s books, the galaxy\'s news, or hack practice.'}
    if(HT&&k==='hkp')hkpDraw(true)}catch(e){htErr(e)}return r}}
{const o=htPanelAct;htPanelAct=function(a){if(HT&&String(a).startsWith('hkp:')){try{hkpAct(a)}catch(e){htErr(e)}return}return o.apply(this,arguments)}}
HT_FN.con=['Room console','company screen · general news · hack practice'];
try{for(let i=0;i<HT_LAY.length;i++){const s=htPlan(i).st.find(q=>q.id==='con');if(s)s.sub='company screen · general news · hack practice'}}catch(e){console.error(e)}
// ---- on foot (a Lair, a Depot or Station): the practice panel, and the Lair console's chooser
{const o=lrPanelHtml;lrPanelHtml=function(k){if(k==='hkp')return hkpHtml();
  if(k==='hkcon')return`<div class="c-title" style="font-size:19px">Quarters console</div><div class="c-sub" style="margin:4px 0 12px">Your company's books, or hack practice.</div><div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="co">Company screen <kbd>1</kbd></button><button class="btn pri" type="button" data-lr="hkp">Hack practice <kbd>2</kbd></button><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`;
  return o.apply(this,arguments)}}
{const o=lrPanel;lrPanel=function(k){if(k==='hkp'&&!(LR&&LR.panel==='hkp')){HKS.mode='list';HKS.Q=null;HKS.res=null;HKS.h=''}const r=o.apply(this,arguments);try{if(k==='hkp'&&HKS.mode==='torch')hkpBindCv()}catch(e){lrErr(e)}return r}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&String(a).startsWith('hkp:')){try{hkpAct(a)}catch(e){lrErr(e)}return}if(H&&a==='hkp'){lrPanel('hkp');return}return o.apply(this,arguments)}}
// the Lair's quarters console asks first (it went straight to the Company screen)
{const o=lrUseS;lrUseS=function(s){const H=LR;if(H&&s&&!H.site&&s.id==='con'&&H.mode==='walk'&&!s.shut){lrPanel('hkcon');return}return o.apply(this,arguments)}}
// a Depot's or Station's Quarters: a practice console against the far wall, clear of its doors and the room's own furniture
function hkpQuarters(H,P){const R=P&&P.rooms&&P.rooms.bed;if(!R||P.st.some(s=>s.id==='hkp'))return null;const F=R.y||0,z=R.z1-.45,busy=(x)=>P.props.some(p=>Math.abs((p.y||0)-F)<.5&&p.k!=='rug'&&!(p.a&&p.a.fit)&&Math.abs(p.x-x)<1.4&&Math.abs(p.z-z)<1.6);
  let x=null;for(const dx of[3.2,4.4,2,5.6,6.8,1.2,8])if(iwClear(R,'s',R.x0+dx,1.2)&&!busy(R.x0+dx)){x=R.x0+dx;break}if(x===null)return null;
  // the room's filler (iwFit) gives way
  for(const p of P.props.slice())if(p.a&&p.a.fit&&Math.abs((p.y||0)-F)<.5&&Math.abs(p.x-x)<1.5&&Math.abs(p.z-z)<1.5){P.props=P.props.filter(q=>q!==p);const own=new Set(p.sl||[]);if(own.size)P.sol=P.sol.filter(q=>!own.has(q))}
  P.prop('console',x,z,F,Math.PI,{c:[.35,.85,1]});return P.stn('hkp',x,z-1.2,F,x,z,'Hack practice','door, alarm and robot hacks, the torch: try them with nothing at stake',{panel:'hkp',perm:'all',ly:2.2})}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{hkpQuarters(H,P)}catch(e){lrErr(e)}return P}}
// ---- the story (CLAUDE.md: every new pilot-facing feature goes in the storyline): Act I, beside the hotel room's step, "Crack a
// hack at a practice console". A win counts; on the server the guest tells it with the story's walk tag (1079_hotelstreet.js).
STWALK.push('hackp');
{const o=hkpFinish;hkpFinish=function(won){const r=o.apply(this,arguments);try{if(won)stWalk('hackp')}catch(e){}return r}}
(function(){if(typeof ACTS==='undefined')return;const A1=ACTS.find(a=>a.n===1);if(!A1||A1.steps.some(s=>s[0]==='i_hackp'))return;const i=A1.steps.findIndex(s=>s[0]==='i_street');
  A1.steps.splice(i<0?A1.steps.length:i+1,0,['i_hackp','Crack a hack at a practice console (a hotel room\'s console or your quarters)',300,P=>stCt(P,'hackp')>=1])})();
try{A2_HOW.i_hackp=P=>[`In a hotel room, use the room console and pick Hack practice (key 3); or use the Hack practice console in your Depot's or Station's Quarters. Solve any one of them (a door lock is quickest). Counts on your first win.`,'']}catch(e){}
