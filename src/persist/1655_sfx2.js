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
  keys:['boomA','boomB','boomC','exM1','exM2','exM3','exM4','exS','thun','crk1','crk2','impH','impM','impL','sub1','sub2','deb','shdE','arc','jet'],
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
{const O={};for(const k of['boom','crack','turret','lance','kinetic','hull','shield','boost','jtorpHit','feast','vault'])O[k]=SFX0[k];
  SFX0.boom=function(r,v){if(!sx2On()||!SFX2.b.exS)return O.boom.apply(this,arguments);const k=clamp(r/110,.3,1.6);
    if(r<=60&&!sx2Gap('smallBoom',.33))return;
    if(k>.75){sx2(['boomA','boomB','boomC'],.6*v*Math.min(1.3,k),1-.1*(k-.75));sx2('deb',.45*v,1,.12);if(k>1.2)sx2('thun',.5*v,1.1,.05)}
    else if(k>.45){sx2(SFX2_EX,.7*v,1.05-.2*(k-.45));sx2(['sub1','sub2'],.35*v*k,1.1)}
    else sx2(['exS','exS',...SFX2_EX],.5*v,1.2)};
  SFX0.crack=function(v){v=v==null?1:v;if(!sx2On()||!SFX2.b.thun)return O.crack.apply(this,arguments);if(v<.02)return;sx2('thun',.7*v);sx2('boomB',.5*v,.9);sx2('deb',.45*v,.9,.35)};
  SFX0.feast=function(){if(!sx2On()||!SFX2.b.thun)return O.feast.apply(this,arguments);SFX0.crack();setTimeout(()=>rumble(260,1.2,.18,.8,60),200)};
  SFX0.turret=function(v){O.turret.apply(this,arguments);if(sx2On()&&sx2Gap('turret',.09)){sx2(['crk1','crk2'],.32*v,.8);sx2('boomA',.22*v,1.5)}};
  SFX0.lance=function(v){O.lance.apply(this,arguments);if(sx2On()){sx2('arc',.4*v,.8);sx2(['boomA','boomC'],.55*v,.85)}};
  SFX0.kinetic=function(v){O.kinetic.apply(this,arguments);if(sx2On()&&sx2Gap('kin',.11))sx2(['crk1','crk2'],.16*v,1.25,0,.08)};
  SFX0.hull=function(){if(!sx2On()||!SFX2.b.impH)return O.hull.apply(this,arguments);if(!sx2Gap('hull',.15))return;sx2(['impH','impM','impL'],.5);rumble(280,.18,.08)};
  SFX0.shield=function(){O.shield.apply(this,arguments);if(sx2On()&&sx2Gap('shd',.2))sx2('shdE',.22,1.2)};
  SFX0.boost=function(){if(!sx2On()||!SFX2.b.jet)return O.boost.apply(this,arguments);sx2('jet',.5,1);thump(52,38,.6,.12)};
  SFX0.jtorpHit=function(big){O.jtorpHit.apply(this,arguments);if(sx2On()){sx2(SFX2_EX,.6*(big?1.3:1),.9);sx2('sub2',.4*(big?1.3:1))}};
  SFX0.vault=function(){O.vault.apply(this,arguments)}}
// the corvette Weapons Bay (1580_cvguns.js)
if(typeof CVGN_SND==='object'){const O={...CVGN_SND};
  CVGN_SND.cannon=function(v){O.cannon.apply(this,arguments);if(sx2On()&&sx2Gap('cvCannon',.07)){sx2(['crk1','crk2'],.3*v,.9);sx2('exS',.16*v,1.6)}};
  CVGN_SND.burst=function(v){O.burst.apply(this,arguments);if(sx2On()&&sx2Gap('cvBurst',.08))sx2(SFX2_EX,.32*v,1.25)};
  CVGN_SND.mbc=function(v){const n=AU.ctx?AU.ctx.currentTime:0,ok=n-(CVGN.snd.mbc||-9)>=.25;O.mbc.apply(this,arguments);if(ok&&sx2On()){sx2(['crk1','crk2'],.4*v,.7);sx2(['boomA','boomC'],.65*v,.95);sx2('sub1',.35*v)}}}
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{if(SNDQ.full&&!SFX2.st)sx2Load()}catch(e){}return r}}
