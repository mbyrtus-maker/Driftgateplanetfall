// ============================================================ Full sound: new weapon and explosion clips (Matt, 14 Dec 2026)
// The persistent test copy only. Phase 2 of the sound plan (https://claude.ai/artifact/Awnmmfaotf81MgHLV7wE6h), with Sound
// quality on Full (1652_sndfull.js). Clips cut by tools/sfx2_build.py from the Sonniss GDC 2026 bundle (Matt: "Sonniss plus
// CC0"), streamed from music/sfx2/ beside the game and decoded the first time Full sound runs, played at their own pitch (no
// PITCH) through the same buses, so 1652 places them left or right and dulls them with distance. Until they load, or on
// Classic, every sound is exactly the old one.
//  - Explosions are replaced: a capital or big ship goes with a cinematic boom, debris and (the biggest) a thunder crash;
//    a mid-size kill with a near fireworks blast over a sub drop; a small one with a short designed blast.
//  - Guns keep their old sound and gain layers: a whip crack on cannons and turrets, a boom body on capital turrets, lances
//    and the corvette's main battery, an electric arc on lances, a blast on flak bursts.
//  - Hull hits are heavy impacts, shield hits gain an electric crackle, the afterburner is a jet blast-off.
const SFX2={b:{},st:0,dir:'music/sfx2/',
  keys:['boomA','boomB','boomC','exM1','exM2','exM3','exM4','exS','thun','crk1','crk2','impH','impM','impL','sub1','sub2','deb','shdE','arc','jet','abLoop','gunP1','gunP2','gunP3','gunH1','gunH2','lasD1','lasD2','lasD3'],
  last:{}};
function sx2Load(){if(SFX2.st||!auOK())return;SFX2.st=1;let n=0;
  for(const k of SFX2.keys){try{fetch(SFX2.dir+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>AU.ctx.decodeAudioData(a)).then(b=>{SFX2.b[k]=b;if(++n===SFX2.keys.length)SFX2.st=2},()=>{})}catch(e){}}}
// on only with Full sound and the clips decoded (a few may still be loading: each play checks its own)
function sx2On(){return SNDQ.full&&auOK()&&AU.on.sfx&&!MUTE&&Object.keys(SFX2.b).length>0}
// play a clip (or one of a list) through the current effects bus; vol, rate, delay s, pitch jitter
function sx2(n,vol,rate,dl,jit){if(!sx2On()||!AU.sx)return false;const k=sk(n),b=SFX2.b[k];if(!b)return false;if(vol<.004)return true;
  rate=(rate||1)*(1+(jit===undefined?.04:jit)*(Math.random()*2-1));if(!voice(b.duration/rate+(dl||0)))return true;
  const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(AU.sx);s.start(c.currentTime+(dl||0));return true}
// at most one of a kind every gap seconds
function sx2Gap(k,gap){const n=AU.ctx?AU.ctx.currentTime:0;if(n-(SFX2.last[k]||-9)<gap)return false;SFX2.last[k]=n;return true}
const SFX2_EX=['exM1','exM2','exM3','exM4'];
{const O={};for(const k of['boom','crack','turret','lance','kinetic','laserNpc','pd','hull','shield','boost','jtorpHit','feast','vault'])O[k]=SFX0[k];
  SFX0.boom=function(r,v){if(!sx2On()||!SFX2.b.exS)return O.boom.apply(this,arguments);const k=clamp(r/110,.3,1.6);
    if(r<=60&&!sx2Gap('smallBoom',.33))return;
    if(k>.75){sx2(['boomA','boomB','boomC'],.6*v*Math.min(1.3,k),1-.1*(k-.75));sx2('deb',.45*v,1,.12);if(k>1.2)sx2('thun',.5*v,1.1,.05)}
    else if(k>.45){sx2(SFX2_EX,.7*v,1.05-.2*(k-.45));sx2(['sub1','sub2'],.35*v*k,1.1)}
    else sx2(['exS','exS',...SFX2_EX],.5*v,1.2)};
  SFX0.crack=function(v){v=v==null?1:v;if(!sx2On()||!SFX2.b.thun)return O.crack.apply(this,arguments);if(v<.02)return;sx2('thun',.7*v);sx2('boomB',.5*v,.9);sx2('deb',.45*v,.9,.35)};
  SFX0.feast=function(){if(!sx2On()||!SFX2.b.thun)return O.feast.apply(this,arguments);SFX0.crack();setTimeout(()=>rumble(260,1.2,.18,.8,60),200)};
  // (Matt, 15 Dec 2026: "redo the gun sounds. They all need to reflect better deeper sounds") every gun in space has a deep
  // clip of its own in Full: cannons the built shot over a heavy cannon's boom (gunP / gunH), lasers a falling deep bolt (lasD),
  // turrets the heavy cannon, point defence a quick run of light shots, lances the arc and a boom over a slow bolt
  const GP=['gunP1','gunP2','gunP3'],GH=['gunH1','gunH2'],LD=['lasD1','lasD2','lasD3'];SFX2.GP=GP;SFX2.GH=GH;SFX2.LD=LD;
  SFX0.turret=function(v){if(!sx2On()||!SFX2.b.gunH1)return O.turret.apply(this,arguments);if(!sx2Gap('turret',.09))return;sx2(GH,.42*v,1,0,.06);thump(90,34,.2,.08*v)};
  SFX0.lance=function(v){O.lance.apply(this,arguments);if(sx2On()){sx2('arc',.35*v,.7);sx2(['boomA','boomC'],.55*v,.85);sx2(LD,.4*v,.55)}};
  SFX0.kinetic=function(v){if(!sx2On()||!SFX2.b.gunP1)return O.kinetic.apply(this,arguments);if(!sx2Gap('kin',.045))return;sx2(GP,.28*v,.8,0,.05);sx2(GH,.2*v,1.15,0,.05)};
  SFX0.laserNpc=function(v){if(!sx2On()||!SFX2.b.lasD1)return O.laserNpc.apply(this,arguments);if(!sx2Gap('lasN',.06))return;sx2(LD,.3*v,1,0,.06)};
  SFX0.pd=function(v){if(!sx2On()||!SFX2.b.gunP1)return O.pd.apply(this,arguments);for(let i=0;i<3;i++)sx2(GP,.13*v,1.15,i*.07,.08)};
  SFX0.hull=function(){if(!sx2On()||!SFX2.b.impH)return O.hull.apply(this,arguments);if(!sx2Gap('hull',.15))return;sx2(['impH','impM','impL'],.5);rumble(280,.18,.08)};
  SFX0.shield=function(){O.shield.apply(this,arguments);if(sx2On()&&sx2Gap('shd',.2))sx2('shdE',.22,1.2)};
  // (Matt, 15 Dec 2026: "afterburner sounds like a whooshing sound rather than thrusting sound") lighting it is a deep thump and
  // a sub drop; the burn itself is a jet engine's roar, held as long as the afterburner is (sx2Burn)
  SFX0.boost=function(){if(!sx2On()||!SFX2.b.abLoop)return O.boost.apply(this,arguments);const t=AU.ctx?AU.ctx.currentTime:0;
    if(!SFX2.ab&&!(t-(SFX2.abEnd||-9)<SFX2_AB.rekick)){sx2('sub2',.3,1.2);thump(52,30,.7,.16)}sx2Burn(true)};
  SFX0.jtorpHit=function(big){O.jtorpHit.apply(this,arguments);if(sx2On()){sx2(SFX2_EX,.6*(big?1.3:1),.9);sx2('sub2',.4*(big?1.3:1))}};
  SFX0.vault=function(){O.vault.apply(this,arguments)}}
// the corvette Weapons Bay (1580_cvguns.js)
if(typeof CVGN_SND==='object'){const O={...CVGN_SND};
  CVGN_SND.cannon=function(v){if(!sx2On()||!SFX2.b.gunH1)return O.cannon.apply(this,arguments);if(!cvgnOk('cannon',.07))return;sx2(SFX2.GH,.4*v,.95,0,.06);sx2(['crk1','crk2'],.14*v,.7)};
  CVGN_SND.pdg=function(v){if(!sx2On()||!SFX2.b.gunP1)return O.pdg.apply(this,arguments);if(!cvgnOk('pdg',.075))return;sx2(SFX2.GP,.15*v,1.15,0,.08)};
  CVGN_SND.laser=function(v){if(!sx2On()||!SFX2.b.lasD1)return O.laser.apply(this,arguments);if(!cvgnOk('laser',.12))return;sx2(SFX2.LD,.34*v,.9,0,.05)};
  CVGN_SND.pdl=function(v){if(!sx2On()||!SFX2.b.lasD1)return O.pdl.apply(this,arguments);if(!cvgnOk('pdl',.08))return;sx2(SFX2.LD,.14*v,1.4,0,.08)};
  CVGN_SND.flak=function(v){O.flak.apply(this,arguments);if(sx2On()&&sx2Gap('cvFlak',.1))sx2('exS',.18*v,1.3)};
  CVGN_SND.burst=function(v){O.burst.apply(this,arguments);if(sx2On()&&sx2Gap('cvBurst',.08))sx2(SFX2_EX,.32*v,1.25)};
  CVGN_SND.mbc=function(v){const n=AU.ctx?AU.ctx.currentTime:0,ok=n-(CVGN.snd.mbc||-9)>=.25;O.mbc.apply(this,arguments);if(ok&&sx2On()){sx2(['crk1','crk2'],.4*v,.7);sx2(['boomA','boomC'],.65*v,.95);sx2('sub1',.35*v)}}}
// the afterburner's roar: a seamless loop (stored with 0.12 s of wrap padding each side), up while the afterburner burns
// hold: the burn keeps going this long after boosting drops (a flicker from energy or a server update never restarts it);
// rekick: a re-light this soon after the burn ended skips the start-up drop, so it never sounds like starting over
const SFX2_AB={pad:.12,len:7.5,vol:.32,hold:.45,rekick:1.5};
function sx2Burn(on){const A=SFX2.ab,c=AU.ctx;if(!c)return;const t=c.currentTime;
  if(on){if(A||!sx2On()||!SFX2.b.abLoop||!AU.sx)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=SFX2.b.abLoop;s.loop=true;s.loopStart=SFX2_AB.pad;s.loopEnd=SFX2_AB.pad+SFX2_AB.len;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(SFX2_AB.vol,t+.09);s.connect(g);g.connect(AU.sx);s.start(t,SFX2_AB.pad+Math.random()*SFX2_AB.len);SFX2.ab={s,g};return}
  if(!A)return;SFX2.ab=null;SFX2.abEnd=t;try{A.g.gain.cancelScheduledValues(t);A.g.gain.setValueAtTime(Math.max(.0001,A.g.gain.value),t);A.g.gain.exponentialRampToValueAtTime(.0001,t+.4);A.s.stop(t+.45)}catch(e){}}
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{if(SNDQ.full&&!SFX2.st)sx2Load();
  const p=running&&W&&W.player,on=!!(p&&p.alive!==false&&p.boosting&&!S.player.docked&&!W.dead&&sx2On());
  if(AU.lasW===W&&AU.lasT!==SFX2.lasT){SFX2.lasT=AU.lasT;if(sx2On()&&W.t-AU.lasT<.1&&sx2Gap('lasP',.07))sx2(SFX2.LD||'lasD1',.3,.95,0,.05)}
  const ct=AU.ctx?AU.ctx.currentTime:0;if(on)SFX2.abOn=ct;const keep=on||(SFX2.ab&&p&&p.alive!==false&&!S.player.docked&&sx2On()&&ct-(SFX2.abOn||-9)<SFX2_AB.hold);
  if(keep&&!SFX2.ab&&on)sx2Burn(true);else if(!keep&&SFX2.ab)sx2Burn(false);
  if(SFX2.ab&&p){const k=clamp(hyp(p.vx,p.vy,p.vz)/(p.st.maxSpd*1.9),0,1);SFX2.ab.s.playbackRate.setTargetAtTime(.92+.16*k,AU.ctx.currentTime,.3)}}catch(e){}return r}}
