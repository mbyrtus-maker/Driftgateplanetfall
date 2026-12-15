// ============================================================ Sound quality: Classic or Full (Matt, 14 Dec 2026)
// The persistent test copy only. Matt: "You're upgrading your graphics renderer, can you also upgrade your sounds?"
// Phase 1 of the sound plan: the sound engine, no new clips. Driftgate 1's mix is deliberately dark (synth through a 1,350 Hz
// low-pass, clips through 4,800 Hz) and every sound comes from dead centre. Full (the Sound pop-up's Sound quality row):
//  - the low-passes open (synth 5,200 Hz, clips 15,000 Hz), so guns, hits and explosions keep their crack;
//  - sounds in space are placed left or right of the camera and dulled with distance (vAt / vPil are asked for the source's
//    place just before each sound, as bdVol is on foot: kept here and consumed by the next SFX call);
//  - on foot (stations, wrecks, ruins, corvette decks) and on a capital's bridge the sound has a room echo;
//  - music dips under big explosions, a ship's jump and alarms.
// Classic is exactly the old mix. Saved per browser (dgplanetfall.sndq; the build renames it for the test copy).
const SNDQ={full:false,nodes:[],lp:null,fp:null,rvT:0,
  synthF:[1350,5200],clipF:[4800,15000],   // [Classic, Full] low-pass cut-offs
  pan:.8,near:40,                          // most a sound is panned; inside this many metres it stays centred
  room:{walk:.2,bridge:.1},                // echo send on foot and on a bridge
  duckTo:.5,duckHold:1.2};
try{SNDQ.full=localStorage.getItem('dgplanetfall.sndq')==='full'}catch(e){}
// every filter made while the audio starts is noted, so the two global low-passes can be found and opened
{const o=auInit;auInit=function(){const had=!!AU.ctx,P=(window.BaseAudioContext||window.AudioContext||function(){}).prototype;let ob=null;
  let oc=null;if(!had&&P&&P.createBiquadFilter){ob=P.createBiquadFilter;P.createBiquadFilter=function(){const n=ob.apply(this,arguments);if(SNDQ.nodes.length<12)SNDQ.nodes.push(n);return n}}
  if(!had&&P&&P.createDynamicsCompressor){oc=P.createDynamicsCompressor;SNDQ.comps=[];P.createDynamicsCompressor=function(){const n=oc.apply(this,arguments);if(SNDQ.comps.length<6)SNDQ.comps.push(n);return n}}
  try{return o.apply(this,arguments)}finally{if(ob)P.createBiquadFilter=ob;if(oc)P.createDynamicsCompressor=oc;if(!had&&AU.ctx){try{sqSetup()}catch(e){console.warn('sndq',e)}}}}}
// a room's echo: two seconds of decaying stereo noise, darkened as it fades
function sqIR(c,len,dec){const n=Math.floor(c.sampleRate*len),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let l=0;
  for(let i=0;i<n;i++){const k=i/n,a=.25+.7*k;l=l*a+(Math.random()*2-1)*(1-a);d[i]=l*Math.pow(1-k,dec)*(i<c.sampleRate*.012?i/(c.sampleRate*.012):1)}}return b}
function sqSetup(){const c=AU.ctx;if(SNDQ.on)return;SNDQ.on=1;
  SNDQ.tone=SNDQ.nodes.find(n=>n.type==='lowpass'&&Math.abs(n.frequency.value-SNDQ.synthF[0])<1);
  SNDQ.air=SNDQ.nodes.find(n=>n.type==='lowpass'&&Math.abs(n.frequency.value-SNDQ.clipF[0])<1);
  // music ducking: a gain between the music bus and the master
  try{const dk=c.createGain();dk.gain.value=1;AU.mus.disconnect();AU.mus.connect(dk);dk.connect(AU.master);SNDQ.duck=dk}catch(e){}
  // the room echo, fed from both effect buses, returned through the clips' (open) low-pass
  try{if(SNDQ.air){const cv=c.createConvolver();cv.buffer=sqIR(c,1.6,2.2);const sd=c.createGain();sd.gain.value=0;sd.connect(cv);cv.connect(SNDQ.air);
    AU.sx.connect(sd);AU.sfx.connect(sd);SNDQ.send=sd}}catch(e){}
  // every effect is played through a per-sound bus when its place is known
  for(const k in SFX){const o=SFX[k];if(typeof o!=='function')continue;SFX[k]=function(){
    if(/^(boom|crack|lance|fjump|jump|alarm|lockdown|accord|feast|vault)$/.test(k))sqDuck(k==='boom'&&!(arguments[0]>80)?0:1);return sqVia(o,this,arguments)}}
  // the corvette Weapons Bay guns (1580_cvguns.js) play their own sounds, asked for the same way
  if(typeof cvgnSnd==='function'){const o=cvgnSnd;cvgnSnd=function(k){if(k==='mbc')sqDuck(0);return sqVia(o,this,arguments)}}
  {const o=bdSnd;bdSnd=function(k,v){const F=SNDQ.fp,now=performance.now();SNDQ.fp=null;
    if(!SNDQ.full||!F||now-F.t>2||!AU.ctx||!AU.ctx.createStereoPanner||k==='robotFire')return o.apply(this,arguments);
    const c=AU.ctx,a=AU.sx,b=AU.sfx;let pn;try{pn=pfPan(F.x,F.z)}catch(e){pn=0}const mk=dst=>{const p=c.createStereoPanner();p.pan.value=pn;p.connect(dst);return p};
    AU.sx=mk(a);AU.sfx=mk(b);try{return o.apply(this,arguments)}finally{AU.sx=a;AU.sfx=b}}}
  sqApply()}
// a source's place, noted by the falloff functions just before a sound is asked for
{const o=vAt;vAt=function(p){if(SNDQ.full&&p&&p.x!=null)SNDQ.lp={x:p.x,y:p.y,z:p.z,t:performance.now()};return o.apply(this,arguments)}}
{const o=vPil;vPil=function(p){if(SNDQ.full&&p&&p.x!=null)SNDQ.lp={x:p.x,y:p.y,z:p.z,t:performance.now()};return o.apply(this,arguments)}}
{const o=bdVol;bdVol=function(x,z){SNDQ.fp={x,z,t:performance.now()};return o.apply(this,arguments)}}
// play a sound through a bus that places it, when its place was just given
function sqVia(o,self,args){const P=sqTake();if(!P)return o.apply(self,args);const bx=sqBus(P);if(!bx)return o.apply(self,args);const a=AU.sx,b=AU.sfx;AU.sx=bx.x;AU.sfx=bx.f;
  try{return o.apply(self,args)}finally{AU.sx=a;AU.sfx=b}}
function sqTake(){const L=SNDQ.lp;SNDQ.lp=null;if(!SNDQ.full||!L||performance.now()-L.t>2)return null;return L}
// left (-1) to right (+1) of the camera, and how dull the distance makes it
function sqPlace(P){const dx=P.x-cam.x,dy=P.y-cam.y,dz=P.z-cam.z,d=Math.hypot(dx,dy,dz);if(d<SNDQ.near)return null;
  const r=qRot(cam.q,SNDQ.rx,0,0,{x:0,y:0,z:0});const pan=clamp((dx*r.x+dy*r.y+dz*r.z)/d,-1,1)*SNDQ.pan;
  const f=clamp(16000/(1+Math.pow(d/700,1.4)),900,16000);return{pan,f,d}}
SNDQ.rx=-1;   // the camera's right in its own frame (local +Z forward, +Y up): checked against proj() in the sound test
function sqBus(P){const c=AU.ctx;if(!c||!c.createStereoPanner)return null;const L=sqPlace(P);if(!L)return null;
  const mk=dst=>{const g=c.createGain(),p=c.createStereoPanner(),lp=c.createBiquadFilter();g.gain.value=Math.SQRT2;p.pan.value=L.pan;lp.type='lowpass';lp.frequency.value=L.f;lp.Q.value=.5;g.connect(p);p.connect(lp);lp.connect(dst);return g};
  SNDQ.last=L;return{x:mk(AU.sx),f:mk(AU.sfx)}}
// (a mono sound through a stereo panner comes out about 3 dB down at the centre: the bus's gain of 1.41 puts it back)
function sqDuck(big){if(!SNDQ.full||!SNDQ.duck||!AU.ctx)return;const t=AU.ctx.currentTime,g=SNDQ.duck.gain,to=big?SNDQ.duckTo:.75;
  g.cancelScheduledValues(t);g.setTargetAtTime(to,t,.05);g.setTargetAtTime(1,t+SNDQ.duckHold*(big?1:.6),.6)}
// (Matt, 15 Dec 2026: "Thrusters are a little grainy as are the guns") the old mix's brick-wall limiters (1-2 ms attack, ratio
// 20) bite into each cycle of a loud low roar or boom and add grit; in Full they catch more gently (Classic keeps its values)
function sqLims(){for(const n of SNDQ.comps||[]){if(n.ratio.value<10)continue;if(!n._cl)n._cl={a:n.attack.value,r:n.release.value,k:n.knee.value};
  const F=SNDQ.full;n.attack.value=F?.012:n._cl.a;n.release.value=F?.3:n._cl.r;n.knee.value=F?6:n._cl.k}}
function sqApply(){if(!AU.ctx)return;try{sqLims()}catch(e){}const t=AU.ctx.currentTime,i=SNDQ.full?1:0;
  if(SNDQ.tone)SNDQ.tone.frequency.setTargetAtTime(SNDQ.synthF[i],t,.05);if(SNDQ.air)SNDQ.air.frequency.setTargetAtTime(SNDQ.clipF[i],t,.05);
  if(!SNDQ.full){if(SNDQ.send)SNDQ.send.gain.setTargetAtTime(0,t,.1);if(SNDQ.duck){SNDQ.duck.gain.cancelScheduledValues(t);SNDQ.duck.gain.setTargetAtTime(1,t,.1)}}}
function sqRoom(){if(typeof LR!=='undefined'&&LR)return SNDQ.room.walk;if(W&&W.bridge)return SNDQ.room.bridge;return 0}
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{if(SNDQ.send&&SNDQ.full){const v=sqRoom();if(v!==SNDQ.rvT){SNDQ.rvT=v;SNDQ.send.gain.setTargetAtTime(v,AU.ctx.currentTime,.4)}}}catch(e){}return r}}
function sqSet(full){SNDQ.full=!!full;SNDQ.rvT=-1;try{localStorage.setItem('dgplanetfall.sndq',SNDQ.full?'full':'classic')}catch(e){}sqApply();const s=$('sndQ');if(s)s.value=SNDQ.full?'full':'classic'}
// the Sound pop-up's row, after the Graphics row
{const P=$('sndPop');if(P&&!$('sndQ')){const d=document.createElement('div');d.className='sprow';
  d.innerHTML='<label for="sndQ">Sound quality</label><select id="sndQ" aria-label="Sound quality"><option value="classic">Classic</option><option value="full">Full</option></select><span></span>';
  P.appendChild(d);const s=$('sndQ');s.value=SNDQ.full?'full':'classic';s.addEventListener('change',()=>{sqSet(s.value==='full');try{flash(SNDQ.full?'Sound quality: Full (stereo, distance, room echo)':'Sound quality: Classic')}catch(e){}})}}
