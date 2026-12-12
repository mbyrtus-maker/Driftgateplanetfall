// ============================================================ Security robots' footsteps and the cutting torch (Matt, 12 Dec 2026)
// The persistent test copy only. Two more of Matt's sounds, streamed from music/ beside the game and decoded once the sound runs;
// until one loads, or if it can't, the old sound stays.
// - "Security robot footsteps" (audiopapkin, "Big robot footstep 015", Pixabay #445103): a security robot on foot thumps once for
//   every PF_RST.stride metres it walks (its walk animation's step: wph grows 3 a metre, a step each half turn), so the steps keep
//   time with its walk and stop when it stands. Measured from where the robot is drawn, so a guest hears the server's or host's
//   robots in step too. Each step is as loud as the robot is near (bdVol) and panned to its side (pfPan, 1142_robotshot.js). It
//   replaces the old step clip, which came every 2.2 s whatever the robot did.
// - "Torch sound effect" (u_xg7ssi08yr, "Welding torch", Pixabay #421345): while the torch is cutting (a sealed door, a vault's
//   lock: wherever the game sounds the torch), one burst of it, cut to loop without a seam, plays in place of the old crackle, and
//   stops a moment after the cut stops.
const PF_RST={url:'music/robotstep.mp3',vol:.4,stride:Math.PI/3,st:0};
const PF_TOR={url:'music/torch.mp3',vol:.3,st:0,last:-9};
function pfBufLoad(O){if(O.st||!auOK())return;O.st=1;try{fetch(O.url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AU.ctx.decodeAudioData(b)).then(b=>{O.b=b;O.st=2},()=>{O.st=-1})}catch(e){O.st=-1}}
function pfStep(r){const c=AU.ctx,v=bdVol(r.x,r.z);if(v<.03)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=PF_RST.b;s.playbackRate.value=(.95+Math.random()*.1)*(typeof PITCH==='number'?PITCH:1);g.gain.value=PF_RST.vol*v;
  let n=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pfPan(r.x,r.z);g.connect(p);n=p}s.connect(g);n.connect(AU.sx);s.start();PF_RST.n=(PF_RST.n||0)+1}
{const o=BD_SFX.robotStep;BD_SFX.robotStep=function(){if(PF_RST.b)return;return o.apply(this,arguments)}}
{const o=BD_SFX.torch;BD_SFX.torch=function(){PF_TOR.last=performance.now()/1000;if(PF_TOR.b)return;return o.apply(this,arguments)}}
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{pfBufLoad(PF_RST);pfBufLoad(PF_TOR);if(!auOK())return r;const H=LR,B=H&&H.bd,inS=!!(H&&running&&AU.on.sfx&&!MUTE&&AU.sx);
    // the robots' steps, from how far each has walked since the last frame
    if(B&&B.foes&&PF_RST.b)for(const f of B.foes){if(!f||f.k!=='robot'||f.emp)continue;if(f.dead||f.off||f._sx===undefined){f._sx=f.x;f._sz=f.z;f._sd=0;continue}
      const d=Math.hypot(f.x-f._sx,f.z-f._sz);f._sx=f.x;f._sz=f.z;if(d>3){f._sd=0;continue}f._sd+=d;if(f._sd>=PF_RST.stride){f._sd%=PF_RST.stride;if(inS)pfStep(f)}}
    // the torch, looped while it cuts
    if(PF_TOR.b){const c=AU.ctx,t=c.currentTime,on=inS&&performance.now()/1000-PF_TOR.last<.45;let L=PF_TOR.L;
      if(on&&!L){const s=c.createBufferSource(),g=c.createGain();s.buffer=PF_TOR.b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(AU.sx);s.start();L=PF_TOR.L={s,g,t0:t}}
      if(L){L.g.gain.setTargetAtTime(on?PF_TOR.vol:0,t,on?.06:.12);if(on)L.t0=t;else if(t-L.t0>1){try{L.s.stop()}catch(e){}PF_TOR.L=null}}}}catch(e){}return r}}
