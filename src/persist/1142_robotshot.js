// ============================================================ Security robots' shot (Matt, 12 Dec 2026)
// The persistent test copy only. Matt's "Security robots shooting" (DavidDumaisAudio, "Sci-fi weapon laser shot 04", Pixabay
// #316416), streamed from music/ beside the game, trimmed to its shot (about 1 s), decoded once the sound runs. Every security
// robot's shot on foot (BD_SFX.robotFire: yours in a solo run, and what a guest hears from the server's or host's robots) plays it
// instead of the old pitched-down laser, at the shooter's distance as before (bdVol) and now panned left or right by where the
// robot stands from the way you face. Until it loads, or if it can't, the old shot stays.
const PF_RBS={url:'music/robotshot.mp3',vol:.3,st:0,rate:[.96,1.04]};
// bdVol is asked for the shooter's place just before each shot sound: keep it, so the shot can be panned
let PF_SPOT=null;
{const o=bdVol;bdVol=function(x,z){PF_SPOT={x,z};return o.apply(this,arguments)}}
function pfRbsLoad(){if(PF_RBS.st||!auOK())return;PF_RBS.st=1;try{fetch(PF_RBS.url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AU.ctx.decodeAudioData(b)).then(b=>{PF_RBS.b=b;PF_RBS.st=2},()=>{PF_RBS.st=-1})}catch(e){PF_RBS.st=-1}}
// left (-1) to right (+1) of where you face (on foot you face (sin yaw, cos yaw); your right is (-cos yaw, sin yaw))
function pfPan(x,z){const H=LR;if(!H)return 0;const dx=x-H.x,dz=z-H.z,d=Math.hypot(dx,dz);if(d<.5)return 0;return clamp((dx*-Math.cos(H.yaw)+dz*Math.sin(H.yaw))/d,-1,1)*.85}
{const o=BD_SFX.robotFire;BD_SFX.robotFire=function(v){pfRbsLoad();const b=PF_RBS.b;if(!b||!AU.sx)return o.apply(this,arguments);
  try{const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=(PF_RBS.rate[0]+Math.random()*(PF_RBS.rate[1]-PF_RBS.rate[0]))*(typeof PITCH==='number'?PITCH:1);g.gain.value=PF_RBS.vol*v;
    let n=g;if(c.createStereoPanner&&PF_SPOT){const p=c.createStereoPanner();p.pan.value=pfPan(PF_SPOT.x,PF_SPOT.z);g.connect(p);n=p}s.connect(g);n.connect(AU.sx);s.start();PF_RBS.n=(PF_RBS.n||0)+1;PF_RBS.pan=n.pan?n.pan.value:0}catch(e){return o.apply(this,arguments)}}}
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{pfRbsLoad()}catch(e){}return r}}
