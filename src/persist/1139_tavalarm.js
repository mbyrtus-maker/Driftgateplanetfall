// ============================================================ Tavern music and Matt's alarm (Matt, 12 Dec 2026)
// The persistent test copy only. Two of Matt's sounds, streamed from music/ beside the game like the other tracks.
// - "Low volume tavern music" (MonumeMusic, "Cyberpunk", Pixabay #603951): while you walk a tavern or bar (any room fitted as one:
//   a Station's or Depot's tavern, a power station's lounge or mess, a colony's cantina) on an ordinary walk, not a mission, the
//   tavern track takes over from the space music, at MUS_TAV.vol of the music volume, and hands back when you leave the room.
// - "Alarms" (jeremayjimenez, "Greece EAS alarm", Pixabay #451404): the on-foot alarm (a failed hack, a stealth alarm, a tripwire,
//   reinforcements called) loops it in place of the old siren clip (it becomes SND.b.alarmL, so the boarding code's own loop plays
//   it, from the ship's speakers); a station's red alert on foot (993_redalert.js) loops it too, instead of the old klaxon (which
//   the old clip silenced anyway). It loads once the sound is running; until then, or if it can't load, the old sounds stay.
const MUS_TAV={vol:.35,rooms:['tavern','cantina']};
MUS_TRK.tavern='music/tavern.mp3';
const PF_ALM={url:'music/alarm.mp3',vol:.11,lp:1900,st:0};
function musTav(){try{const H=LR;if(!H||!running||!H.Pl||!H.Pl.rooms)return false;if(H.bd&&H.site&&H.site.def&&H.site.def.combat)return false;
    if(!wkPlaceH(H))return false;const R=H.Pl.rooms[H.room];return!!R&&(R.use==='tavern'||MUS_TAV.rooms.includes(H.room))&&!MZ.bad.tavern}catch(e){}return false}
{const o=musKey;musKey=function(){if(!musMis()&&musTav())return'tavern';return o.apply(this,arguments)}}
// the tavern track sits under the room: its volume scaled after the music tick sets it
{const o=musRecTick;musRecTick=function(dt){const r=o.apply(this,arguments);try{const a=MZ.el.tavern;if(a)a.volume=Math.max(0,Math.min(1,a._v*AU.on.mvol/100*MUS_TAV.vol))}catch(e){}return r}}
// Matt's alarm: decoded once the sound runs, then it stands in for the alarm loop; the red alert loops it while the alert is on
function pfAlmLoad(){if(PF_ALM.st||!auOK())return;PF_ALM.st=1;try{fetch(PF_ALM.url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AU.ctx.decodeAudioData(b)).then(b=>{PF_ALM.b=b;SND.b.alarmL=b;PF_ALM.st=2},()=>{PF_ALM.st=-1})}catch(e){PF_ALM.st=-1}}
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{pfAlmLoad();if(!auOK()||!PF_ALM.b)return r;const c=AU.ctx,t=c.currentTime,H=LR;
    const on=!!(H&&running&&AU.on.sfx&&!MUTE&&H._raOn&&!(H.bd&&H.bd.alarm));let L=PF_ALM.L;
    if(on&&!L){const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=PF_ALM.b;s.loop=true;f.type='lowpass';f.frequency.value=PF_ALM.lp;f.Q.value=.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(AU.sx);s.start();L=PF_ALM.L={s,g,t0:t}}
    if(L){L.g.gain.setTargetAtTime(on?PF_ALM.vol:0,t,on?.25:.15);if(on)L.t0=t;else if(t-L.t0>1.2){try{L.s.stop()}catch(e){}PF_ALM.L=null}}}catch(e){}return r}}
