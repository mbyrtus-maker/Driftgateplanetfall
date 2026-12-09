// ============================================================ heists: cut the prototype lab's lock, and clues to the codes (9 Dec 2026; Opus)
// (user, 9 Dec 2026: "For the prototype lab you should be able to cut the lock besides hacking it and maybe give a clue for a 4 digit
// and 5 digit code"). See "Heists: cutting the lab's lock, and clues to the codes" in PLANETFALL_DESIGN.md.
//   CUT       at a prototype lab, T lights the torch on the lab's lock (F still hacks it). Stay within HSL.reach and it cuts in
//             HSL.cut[tier] s (the Plasma torch utility BRD.util.torch.k times faster); every second of it is a noise of HSL.noise m
//             (louder than a door's torch: guards in reach come to look). Step away or go down and the torch goes out, but the cut
//             so far stays. No tries to run out of, so no alarm from a bad guess: the price is the time and the noise.
//   CLUES     every heist's target code is drawn when the run's plan is built (H.mis.hs.code), and clue notes lie in the back rooms
//             (a cabinet with a note: F reads it). Each shows some of the code's symbols in their places; together they leave
//             HSL.left symbols to work out (a 4-symbol code: one note with 2; a 5-symbol code: two notes, 2 and 1). What you have
//             read shows on the lock's panel. UNTUNED: HSL.
const HSL={cut:[18,26,34],reach:2,noise:12,left:2,
  where:['Filing cabinet','Technician\'s cabinet','Supervisor\'s cabinet'],
  note:['a note taped inside the door','a code scrawled on the shift rota','a datapad left on the shelf, still unlocked']};
const HSL_SY=['','▲','■','●','◆'],HSL_CO=['','#7fe9ff','#ffd27a','#ff8f6b','#9fe89f'];
function hslSym(d){return`<span style="color:${HSL_CO[d]};font-size:22px;margin:0 3px">${HSL_SY[d]}</span>`}
function hslTier(M){return Math.min(2,(M.tier|0)+1)}
// the code and its clues: which places each note shows (the notes split the shown places, HSL.left hidden)
function hslCode(M){const Y=M.hs;if(Y.code)return Y.code;const K=BRD.hack,n=K.len[hslTier(M)],r=stlRng('hscode'+M.seed+Y.what+S.T);Y.code=[];for(let i=0;i<n;i++)Y.code.push(1+Math.floor(r()*K.sym));
  const idx=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}const show=idx.slice(0,Math.max(1,n-HSL.left)).sort((a,b)=>a-b);
  Y.clues=show.length>2?[show.filter((_,i)=>i%2===0),show.filter((_,i)=>i%2===1)]:[show];Y.read=[];return Y.code}
// the notes: against a wall of a back room off the way in (not the first room, not the lab, not stairs, lifts or the bay)
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{if(H&&H.mis&&H.mis.hs&&H.mis.stealth)hslPlace(H,P)}catch(e){lrErr(e)}return P}}
function hslPlace(H,P){const M=H.mis,Y=M.hs;hslCode(M);const r=stlRng('hsclue'+M.seed+Y.what),objR=P.obj&&P.obj.room;
  let rooms=P.ord.filter((id,i)=>{const R=P.rooms[id];return R&&i>0&&id!==objR&&!R.stair&&!R.lift&&id!=='bay'&&!/stair|lift/i.test(id+' '+(R.name||''))});if(!rooms.length)rooms=[objR].filter(Boolean);
  for(let i=rooms.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[rooms[i],rooms[j]]=[rooms[j],rooms[i]]}
  // offices and crew rooms first (where staff write things down), the rest after
  const desk=id=>/office|crew|secoff/.test((P.rooms[id].use||'')+' '+id)?0:1;rooms.sort((a,b)=>desk(a)-desk(b));
  const near=(x,z,y,m)=>P.sol.some(q=>Math.abs(q[0]-x)<q[2]+m&&Math.abs(q[1]-z)<q[3]+m&&Math.abs((q[4]||0)-y)<1)||(P.doors||[]).some(d=>Math.hypot(d.x-x,d.z-z)<2.2),
    free=(x,z,y)=>lrFloorAt(P,x,z,y)&&!P.sol.some(q=>Math.abs(q[0]-x)<q[2]+.5&&Math.abs(q[1]-z)<q[3]+.5&&Math.abs((q[4]||0)-y)<1)&&!(P.doors||[]).some(d=>Math.hypot(d.x-x,d.z-z)<2.2)&&!(P.st||[]).some(s=>Math.hypot(s.x-x,s.z-z)<1.4);
  Y.clues.forEach((c,ci)=>{for(let k=0;k<rooms.length;k++){const id=rooms[(ci+k)%rooms.length],R=P.rooms[id],y=R.y||0;
      // the four walls in a seeded order, a few places along each: the cabinet 0.35 m off the wall, you stand 1.2 m in front of it
      const walls=[[0,1],[0,-1],[1,0],[-1,0]].sort(()=>r()-.5);for(const[wx,wz]of walls)for(const u of[.5,.3,.7,.15,.85]){
        const x=wx?(wx>0?R.x0+.35:R.x1-.35):R.x0+(R.x1-R.x0)*u,z=wz?(wz>0?R.z0+.35:R.z1-.35):R.z0+(R.z1-R.z0)*u,sx=x+wx*1.2,sz=z+wz*1.2;
        if(near(x,z,y,.3)||!free(sx,sz,y)||!lrFloorAt(P,x+wx*.5,z+wz*.5,y))continue;P.prop('cabinet',x,z,y,Math.atan2(wx,wz),{});
        P.stn('hsclue'+ci,sx,sz,y,x,z,HSL.where[(ci+k)%HSL.where.length],'F: look inside',{hsClue:ci,ly:2});c.room=id;return}}})}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&s.hsClue!==undefined&&H&&H.mis&&H.mis.hs){const Y=H.mis.hs,c=(Y.clues||[])[s.hsClue];if(!c)return true;
    if(!H.mirror&&!Y.read.includes(s.hsClue))Y.read.push(s.hsClue);bdSnd('pickup',.6);
    bdSay(H.bd,`${HSL.note[s.hsClue%HSL.note.length][0].toUpperCase()+HSL.note[s.hsClue%HSL.note.length].slice(1)}: the ${HST.t[Y.what].name.toLowerCase()} code, ${c.map(i=>`symbol ${i+1} is ${HSL_SY[Y.code[i]]}`).join(', ')}`);return true}
  return o.apply(this,arguments)}}
// the lock takes the drawn code (the hacker drone's first symbol and your kit's tries as before)
{const o=bdHackStart;bdHackStart=function(H,what,tier){const r=o.apply(this,arguments);try{if(what==='hs'&&H&&H.hack&&H.mis&&H.mis.hs){const c=hslCode(H.mis);H.hack.code=c.slice();if(H.hack.first)H.hack.first=c[0]}}catch(e){lrErr(e)}return r}}
// what you have read, on the lock's panel
function hslKnown(Y){const k=[];for(const ci of Y.read||[])for(const i of(Y.clues[ci]||[]))k[i]=Y.code[i];return k}
{const o=bdHackHtml;bdHackHtml=function(H){let h=o.apply(this,arguments);try{const Y=H&&H.hack&&H.hack.what==='hs'&&H.mis&&H.mis.hs;if(Y&&Y.code){const k=hslKnown(Y),n=(Y.clues||[]).length,got=(Y.read||[]).length;
    const line=got?`<div class="note" style="margin:0 0 8px">From the notes you found: ${Y.code.map((_,i)=>k[i]?hslSym(k[i]):'<span style="opacity:.45;font-size:22px;margin:0 3px">?</span>').join('')}${got<n?` · ${n-got} more note${n-got>1?'s':''} somewhere in these rooms`:''}</div>`
      :`<div class="note" style="margin:0 0 8px">The staff keep this code written down: ${n>1?`${n} notes`:'a note'} in the rooms around (a cabinet: F looks inside).${Y.what==='proto'?' Or T: cut the lock with the torch (slow and loud).':''}</div>`;
    h=h.replace('<div style="text-align:left;min-height:60px">',line+'<div style="text-align:left;min-height:60px">')}}catch(e){lrErr(e)}return h}}
// ---- cutting the prototype lab's lock: T at the lab
{const o=bdTorch;bdTorch=function(H){try{const M=H&&H.mis,B=H&&H.bd,s=lrNear();if(M&&M.hs&&M.hs.what==='proto'&&!H.mirror&&B&&!B.down&&s&&s.helm){const X=B.hs=B.hs||{};
    if(X.open){bdSay(B,'The lab is open');return}if(X.cut&&X.cut.on){X.cut.on=false;bdSay(B,'Torch off (the cut so far stays)');return}
    if(H.hack&&H.hack.what==='hs')lrPanel(null);X.cut=X.cut||{d:0};Object.assign(X.cut,{on:true,x:s.x,z:s.z,need:HSL.cut[clamp(M.tier|0,0,2)]});
    bdSay(B,`Torch lit on the lab's lock: stay by it (${Math.ceil((X.cut.need-X.cut.d)/(bdHas(B,'torch')?BRD.util.torch.k:1))} s). It is loud: guards nearby will come and look · T puts it out`);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function hslTick(H,dt){const B=H.bd,X=B.hs,c=X&&X.cut,t=W.t;if(!c||!c.on||X.open)return;
  if(B.down||Math.hypot(H.x-c.x,H.z-c.z)>HSL.reach){c.on=false;if(!B.down)bdSay(B,'Too far from the lock: the torch is out (the cut so far stays)');return}
  c.d+=dt*(bdHas(B,'torch')?BRD.util.torch.k:1);if(t>(c.snd||0)){c.snd=t+.13;bdSnd('torch')}
  if(t>(c.nz||0)){c.nz=t+1;try{if(stlOn(H))stlHear(H,c.x,c.z,HSL.noise,false)}catch(e){}}
  if(c.d>=c.need){c.on=false;bdSay(B,'The lock is cut through');hsCrack(H)}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(H.mis&&H.mis.hs&&!H.mirror&&H.bd)hslTick(H,dt)}catch(e){lrErr(e)}return r}}
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const X=H.bd&&H.bd.hs,q=X&&X.cut;if(q&&q.on&&!X.open&&!H.mirror){const k=clamp(q.d/q.need,0,1),w=220;c.textAlign='center';
    c.fillStyle='rgba(8,10,16,.7)';c.fillRect(VW/2-w/2-2,VH/2+38,w+4,14);c.fillStyle='#ffb07a';c.fillRect(VW/2-w/2,VH/2+40,w*k,10);c.font=`600 11px ${SF}`;c.fillStyle='#ece4cf';c.fillText('CUTTING THE LOCK',VW/2,VH/2+34)}}catch(e){}return r}}
