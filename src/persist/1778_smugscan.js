// ==== Corvette smuggling runs draw more patrol scans (Matt, 16 Dec 2026)
// Matt: "The corvette smuggling missions do seem pretty easy though" / "Just more patrol scans I think."
// A Black-market contract's leg (P.run.cvj, 574_cvjobs.js) rode as an ordinary black-market run: the buying power's patrols
// scanned it only from 900 m, 2% a check every 3 s (4% within 3 km of a station), so a corvette crossing a system often met
// no scan at all. While a pilot carries a corvette leg, the buying power's patrols now look harder:
//  - in that power's space: scans from 1,500 m, 2.5 times as often;
//  - in the drop-off system itself: scans from 2,000 m, 5 times as often (10% a check, 20% within 3 km of the station);
//  - after a scan (clear or not) that pilot has 45 s before the next, so one patrol doesn't scan the same hold every few seconds;
//  - a check is never above a 50% chance.
// Heat and standing still add to the chance as before. A Stealth Suite's cloak, a sworn pilot and a sabotaged ('blind') system
// are still never scanned; what a scan finds (Smuggling Bay, hidden container, Smuggler's hold, bribe, surrender, run) is
// unchanged. Ordinary black-market runs (not a corvette contract's) keep the old scans.
// A fast run beats them (Matt, 16 Dec 2026: "You should be able to speed run into the depot and avoid scans if you're good enough
// to quickly close from gate to depot"):
//  - speed: each check's chance is full at 80 m/s or slower and falls to 35% of it at 240 m/s and faster (a corvette's afterburner);
//  - a leg's scan needs its patrol within 1.2 times its scan range for the whole 5 s: outrun it and the scan is lost;
//  - dock before the 5 s are up and the scan is lost too (at the drop-off the goods are handed over first).
// A lost scan still starts the 45 s grace.
const SSC={R:1500,Rdrop:2000,k:2.5,kDrop:5,grace:45,max:.5,hold:{ssc:1},slow:80,fast:240,fastK:.35,slip:1.2};
function sscSpeedK(e){const v=Math.hypot(e.vx||0,e.vy||0,e.vz||0);return v<=SSC.slow?1:v>=SSC.fast?SSC.fastK:1-(1-SSC.fastK)*(v-SSC.slow)/(SSC.fast-SSC.slow)}
function sscSlip(P,key,why){P.scan=null;P.sscOn=0;P.sscG=S.T+SSC.grace;scanSay(key,`✓ You slipped the scan: ${why}.`)}
function sscLeg(P){return!!(P&&P.run&&P.run.cvj&&FAC_IDS.includes(P.run.f))}
function sscPilots(){const out=[];if(W===LW&&W.player&&W.player.alive&&!S.player.docked&&!W.dead)out.push([W.player,S.player,'me']);
  for(const e of W.ents)if(e.rp&&e.alive&&S.pilots&&S.pilots[e.rp]&&!S.pilots[e.rp].docked)out.push([e,S.pilots[e.rp],e.rp]);return out}
// the chance of one check, for a pilot on a corvette leg in power f's space (null: no patrol near enough)
function sscChance(e,P,f){const drop=W.sid===P.run.to,R=drop?SSC.Rdrop:SSC.R;
  const pat=W.ents.find(x=>x.npc&&x.alive&&x.type==='ship'&&x.side===f&&(x.role==='patrol'||x.role==='escort'||x.role==='flight'||x.role==='frigate')&&d3(x,e)<R);if(!pat)return null;
  const st=standOf(f,P),near=W.stationEnt&&d3(W.stationEnt,e)<3000?2:1,pr=(.02+heatOf(f,P)/1500+(st<0?-st/2500:0))*near*(drop?SSC.kDrop:SSC.k)*sscSpeedK(e);
  return{pat,pr:Math.min(SSC.max,pr),drop,R}}
function sscTick(dt){if(NET.cl||!W||!S||S.training||S.unb)return;
  // a leg's scan in progress: lost if its patrol is gone or left behind
  for(const[e,P,key]of sscPilots()){const C=P.scan;if(!C||!C.ssc)continue;const pat=W.ents.find(x=>x.id===C.by);if(!pat||!pat.alive||d3(pat,e)>C.R*SSC.slip)sscSlip(P,key,'you left the patrol behind')}
  if(S.sab&&typeof sabOn==='function'&&sabOn('blind',W.sid))return;
  W.sscT=(W.sscT||0)-dt;if(W.sscT>0)return;W.sscT=SM.every;
  for(const[e,P,key]of sscPilots()){if(!sscLeg(P)||P.sworn||P.scan||P.caught||e.stealth||S.T<(P.sscG||0))continue;const f=P.run.f;if(!inSpaceOf(W.sid,f))continue;
    const c=sscChance(e,P,f);if(!c||Math.random()>c.pr)continue;
    P.scan={f,t:SM.scanT,by:c.pat.id,key,ssc:1,R:c.R};P.sscOn=1;scanSay(key,`⚠ ${FACTIONS[f].short} customs: a patrol is scanning you (${SM.scanT} s)${c.drop?', close to the drop-off':''}.`,true)}}
// the old scan skips a pilot on a corvette leg (this file scans them instead); the stand-in is put back at once
{const o=scanTick;scanTick=function(dt){const hid=[];try{if(S&&!NET.cl)for(const P of[S.player,...Object.values(S.pilots||{})])if(sscLeg(P)&&!P.scan&&!hid.includes(P)){P.scan=SSC.hold;hid.push(P)}}catch(err){}
  try{return o.apply(this,arguments)}finally{for(const P of hid)if(P.scan===SSC.hold)P.scan=null;try{sscTick(dt)}catch(err){if(!SSC.err)SSC.err=console.error(err)||1}}}}
// a scan's answer starts the pilot's grace
// docked before it finished, a leg's scan is lost
{const o=scanResolve;scanResolve=function(P,f,key){try{const was=P.sscOn;P.sscOn=0;if(was&&P.docked){sscSlip(P,key,'you docked before it finished');return}if(sscLeg(P))P.sscG=S.T+SSC.grace}catch(err){}return o.apply(this,arguments)}}
