(()=>{
const kp=c=>{dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c}));dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c}))};
const solve=Q=>{const n=Q.code.length,S=BRD.hack.sym;const all=[];const rec=a=>{if(a.length===n){all.push(a.slice());return}for(let d=1;d<=S;d++){a.push(d);rec(a);a.pop()}};rec([]);
  const fb=(c,g)=>{let ex=0,inx=0;const cu=[],gu=[];for(let i=0;i<c.length;i++){if(g[i]===c[i])ex++;else{cu.push(c[i]);gu.push(g[i])}}for(const x of gu){const j=cu.indexOf(x);if(j>=0){inx++;cu.splice(j,1)}}return ex+'|'+inx};
  const ok=all.filter(c=>Q.log.every(l=>fb(c,l.g)===l.ex+'|'+l.inx)&&(!Q.first||c[0]===Q.first));return ok[Math.floor(Math.random()*ok.length)]||all[0]};
{const o=bdSay;bdSay=function(B,m){try{(window.__botSay=window.__botSay||[]).push(Math.round(W.t)+' '+m);if(window.__botSay.length>40)window.__botSay.shift()}catch(e){}return o.apply(this,arguments)}}
{const o0=bdSay;}
const live=(H,f)=>!f.dead&&!f.off&&!f.ko&&!(f.empT>W.t);
window.__botNew=function(opt){const H=LR,B=H.bd,M=H.mis;const exit=H.st.find(s=>s.retreat)||H.st.find(s=>s.sabDoor)||null;const obj=H.st.find(s=>s.helm);
  const bot={H,ph:'in',t0:W.t,S0:S.T,exit,obj,opt:opt||{},log:[],freezeT:0,nextGuess:0,pressT:0,usedObj:0,res:null,kos:0,hacks:0,hackFail:0,flee:0,spotted:0,frozen:0};
  const o=M.done;M.done=function(x){bot.res={res:x&&x.res,ident:!!(M.stlOut&&M.stlOut.ident),stl:M.stlOut||null,dur:W.t-bot.t0,set:!!(M.sabSet||M.sabBlown||M.sabDoneNow),T:S.T-bot.S0};return o.apply(this,arguments)};
  window.__bot=bot;return JSON.stringify({exit:!!exit,obj:!!obj,nf:B.foes.length,cams:(H.cams||[]).length,tier:M.tier,G:M.G})};
function pathTo(H,x,z){let p=bdPath(H,H.x,H.z,x,z);if(p)return{p};
  const sv={};for(const k in H.gates){sv[k]=H.gates[k].open;H.gates[k].open=true}const q=bdPath(H,H.x,H.z,x,z);for(const k in H.gates)H.gates[k].open=sv[k];H.Pl._nav=null;
  if(!q)return{p:null};
  // the first shut gate along q
  let px=H.x,pz=H.z,best=null;const gs=H.st.filter(s=>s.gate&&H.gates[s.gate]&&!H.gates[s.gate].open);let acc=0;
  for(const w of q){const L=Math.hypot(w[0]-px,w[1]-pz),n=Math.max(1,Math.ceil(L/.5));for(let k=0;k<=n;k++){const x2=px+(w[0]-px)*k/n,z2=pz+(w[1]-pz)*k/n;for(const s of gs){const d=Math.hypot(s.x-x2,s.z-z2);if(d<1.6&&(!best||acc+k*.5<best.a))best={s,a:acc+k*.5,x:x2,z:z2}}if(best)break}if(best)break;acc+=L;px=w[0];pz=w[1]}
  if(!best)return{p:null};const s=best.s;const p2=bdPath(H,H.x,H.z,best.x,best.z)||[[best.x,best.z]];return{p:p2,gate:s}}
window.__botTick=function(dt){const bot=window.__bot,H=bot.H;if(LR!==H||bot.res)return false;const B=H.bd;if(!B)return true;
  const K={};H.keys=K;if(B.alarm&&!bot.alarmT){bot.alarmT=W.t-bot.t0;bot.alarmCtx={hack:!!H.hack,log:H.hack&&JSON.stringify(H.hack.log),tries:H.hack&&H.hack.tries,lv:B.stl&&B.stl.lvl,spots:B.stl&&B.stl.spots}}
  if(H.hack){bot.inHack=1;if(W.t>=bot.nextGuess){const g=solve(H.hack);const tr=H.hack.tries;bot.hl=(bot.hl||[]);bot.hl.push(JSON.stringify({g,code:H.hack.code,log:H.hack.log.length,tr}));for(const d of g)bdHackKey(H,d);bot.nextGuess=W.t+bot.opt.guessT;if(!H.hack){bot.hacks++;if(B.alarm&&tr<=1)bot.hackFail++}}return true}
  if(H.panel&&H.panel!=='hack'){lrPanel(null)}
  if(B.down)return true;
  const foes=B.foes.filter(f=>live(H,f));
  if(foes.some(f=>f.seen)||B.alarm){if(!bot.flee){bot.flee=1;bot.spotted=W.t-bot.t0}}
  if(bot.flee)bot.ph='out';
  // the goal
  const goal=bot.ph==='in'?bot.obj:bot.exit;if(!goal)return false;
  const dG=Math.hypot(goal.x-H.x,goal.z-H.z);
  if(dG<LRM.use*.8&&Math.abs((goal.y||0)-H.y)<1.4){
    if(bot.ph==='in'){if(W.t>bot.pressT){bot.pressT=W.t+1.5;bot.usedObj++;lrUseS(goal)}
      const X=B.sab||{},Y=B.hs||{},C=B.cs||{};const doneHere=X.set||X.done||Y.open||Y.done||Y.got||C.set||C.done||H.mis.sabSet||H.mis.sabDoneNow||bot.usedObj>12;
      if(doneHere&&!H.hack&&W.t>bot.pressT-1){bot.ph='out';bot.tObj=W.t-bot.t0}
      K.KeyC=1;return true}
    else{if(W.t>bot.pressT){bot.pressT=W.t+1;lrUseS(goal)}return true}}
  // crumbs: where we have been (to back off out of sight)
  {const c=bot.cr||(bot.cr=[]),l=c[c.length-1];if(!l||Math.hypot(l[0]-H.x,l[1]-H.z)>.8)c.push([H.x,H.z]);if(c.length>200)c.shift()}
  if(!bot.flee){const watch=[...foes.filter(f=>(f.sus||0)>bot.opt.susStop||f.st===1),...(H.cams||[]).filter(c=>!c.off&&(c.sus||0)>bot.opt.susStop)];
    if(watch.length){bot.br='backoff';bot.frozen+=dt;const c=bot.cr;K.KeyC=1;
      // back off along the way we came, out of the watcher's sight
      if(c.length>1){while(c.length>1&&Math.hypot(c[c.length-1][0]-H.x,c[c.length-1][1]-H.z)<.4)c.pop();const w=c[c.length-1];H.yaw=Math.atan2(w[0]-H.x,w[1]-H.z);K.KeyW=1}
      bot.route=null;return true}
    if(foes.some(f=>f.st===2)&&W.t-(bot.srch0||(bot.srch0=W.t))<bot.opt.freezeMax){bot.br='search';K.KeyC=1;bot.frozen+=dt;return true}if(!foes.some(f=>f.st===2))bot.srch0=0;
    // a knockout from behind on an unaware guard near the way
    let tgt=null,td=1e9;for(const f of foes){if(f.k==='robot'||f.st||(f.sus||0)>.1)continue;const dx=H.x-f.x,dz=H.z-f.z,d=Math.hypot(dx,dz);if(d>bot.opt.koR||Math.abs((f.y||0)-H.y)>1)continue;const dot=(Math.sin(f.yaw)*dx+Math.cos(f.yaw)*dz)/(d||1);if(dot<-.2&&d<td){td=d;tgt=f}}
    if(tgt){bot.br='ko';if(td<1.3){if(W.t>(bot.koT||0)){bot.koT=W.t+.8;kp('KeyJ');bot.kos++}K.KeyC=1;return true}
      const bx=tgt.x-Math.sin(tgt.yaw)*1.0,bz=tgt.z-Math.cos(tgt.yaw)*1.0,p=bdPath(H,H.x,H.z,bx,bz);if(p&&p.length){while(p.length>1&&Math.hypot(p[0][0]-H.x,p[0][1]-H.z)<.35)p.shift();H.yaw=Math.atan2(p[0][0]-H.x,p[0][1]-H.z);K.KeyW=1;K.KeyC=1;bot.route=null;return true}}}
  // the way
  if(!bot.route||W.t>bot.routeT){bot.routeT=W.t+1;const r=pathTo(H,goal.x,goal.z);bot.route=r.p;bot.gate=r.gate||null}
  if(bot.gate){const s=bot.gate,d=Math.hypot(s.x-H.x,s.z-H.z);if(H.gates[s.gate]&&H.gates[s.gate].open){bot.gate=null;bot.route=null}else if(d<LRM.use*.95){if(W.t>bot.pressT){bot.pressT=W.t+1;bot.gateUse=(bot.gateUse||0)+1;lrUseS(s)}K.KeyC=1;return true}}
  bot.br='route';const R=bot.route;if(!R||!R.length){K.KeyC=1;bot.stuck=(bot.stuck||0)+dt;return true}
  while(R.length>1&&Math.hypot(R[0][0]-H.x,R[0][1]-H.z)<.35)R.shift();
  const w=R[0];H.yaw=Math.atan2(w[0]-H.x,w[1]-H.z);K.KeyW=1;if(!bot.flee)K.KeyC=1;else K.ShiftLeft=1;return true};
window.__botRun=function(n){const bot=window.__bot;for(let i=0;i<n;i++){const go=window.__botTick(.05);try{step(.05)}catch(e){bot.err=String(e);return'err'}if(!go||LR!==bot.H||bot.res)break}
  const H=bot.H,B=H.bd;return JSON.stringify({ph:bot.ph,t:Math.round(W.t-bot.t0),res:bot.res,x:Math.round(H.x),z:Math.round(H.z),lv:B&&B.stl&&B.stl.lvl,flee:bot.flee,kos:bot.kos,hacks:bot.hacks,gate:!!bot.gate,route:bot.route&&bot.route.length,stuck:Math.round(bot.stuck||0),frozen:Math.round(bot.frozen),hack:!!H.hack,panel:H.panel,LR:LR===H})};
return 1})()
