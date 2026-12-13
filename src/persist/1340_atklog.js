//@src persist/1340_atklog.js
// Who fired first, written down (Matt, 13 Dec 2026: "We built an escort, and Varkesh moved in and destroyed it and opened fire on
// my station. Can you tell me why or point me to where I can see a log that shows why?"). Persistent test copy only.
// The server save showed only "you attacked its ship" five times in the standing hover and "under attack by Varkesh" in the
// stand-in's report: nothing said which of your ships hit which of theirs, who started it, or why, and nothing reached the news.
// Now, on the host, every exchange of fire between a power and a pilot's own things (the pilot's ship, its crews, its station's
// guns and fighters, its capital ships, its station) is an "exchange" per pilot and power. The first hit of an exchange (none for
// ATK.gap s before) is written down with:
//   - who fired first: which of your ships or which of theirs (name and class), at what, in which system;
//   - why, when they fired first: your standing with that power and its band, whether its ships were fighting you because you hit
//     them within the last minute (aggro), a war your faction is in, or, when none of those holds, that nothing in your standing
//     made you a target (crossfire or a ship that was already in a fight);
//   - when you fired first, your standing at the time, so the hits that follow read as yours.
// It goes to: your ship log and the journal's Log tab (feed), the galaxy news when one side is a declared faction (so
// "nothing in the news" no longer happens), your stand-in's report while it holds the faction, and the Allegiance tab's new
// "Fire exchanged with the powers" list (the last ATK.keep). The standing hover's "you attacked its ship" now says which of your
// ships hit which of theirs.
const ATK={gap:120,keep:10};
let ATK_CUR=null;
function atkPilot(k){try{return k?xPilotOfKey(k):null}catch(e){return null}}
// the pilot that owns an entity in the world, or null
function atkOwner(x){if(!x||!S)return null;try{if(x.rp)return x.rp;if(x.isPlayer)return pkeyOf(S.player);
  if(x.type==='station'&&x.rec&&x.rec.owner==='player')return x.rec.pid||'me';
  if(x.tok&&x.tok.owner)return x.tok.owner;
  if(x.side==='player'&&(x.hgSid||x.crewR!=null)){const k=dfOwnerOf(x);if(k)return k}}catch(e){}return null}
function atkShip(x){try{if(!x)return'something';if(x.type==='station')return(x.rec&&x.rec.name)||x.name||'a station';
  if(x.tok&&x.tok.name)return`${capName(x.tok)} ${x.tok.name}`;const c=CLASSES[x.cls];
  if(x.rp||x.isPlayer){const P=x.rp?S.pilots[x.rp]:S.player;return`${P&&P.name||'a pilot'}'s ${c?c.name:'ship'}`}
  if(x.crewId)return`${x.name||'a crew'}'s ${c?c.name:'ship'} (crew)`;if(x.hgSid)return`a fighter from ${(S.stations[x.hgSid]||{}).name||'your station'}`;
  const nm=x.name&&x.name!==(c&&c.name)?` ${x.name}`:'';return`${c?c.name:killNoun(x)}${nm}`}catch(e){return'a ship'}}
function atkTheirs(x,f){const out=x&&(x.outId||x.outW);return out?`an outlaw under ${FAC(f).short}'s flag (${atkShip(x)})`:`${FAC(f).short}'s ${atkShip(x)}`}
function atkYours(x,k){if(!x){const SE=W&&W.stationEnt;return SE&&SE.rec?`${SE.rec.name}'s guns`:'your guns'}return'your '+atkShip(x).replace(/^.*?'s /,m=>{const P=atkPilot(k);return P&&m.startsWith((P.name||'')+"'s ")?'':m})}
// why a power's ship would fire on this pilot's things, as the game decides it
function atkWhy(P,f,shooter){const v=standOf(f,P),bits=[];try{if(shooter&&(shooter.outId||shooter.outW))bits.push('it is an outlaw flying the flag, not the power itself');
  if(P.aggro&&P.aggro[f]>S.T)bits.push(`${FAC(f).short}'s ships were already fighting you: your side hit one of theirs in the last ${Math.round(STAND.aggro/60)} minute${STAND.aggro>60?'s':''}`);
  if(v<STAND.hostile)bits.push(`you stand Hostile with ${FAC(f).short} (${Math.round(v)}), and its ships attack you on sight`);
  if(P.decl&&S.coal&&S.coal.lead==='player'&&S.coal.mem.includes(f))bits.push('your faction leads a coalition against it');
  if(!bits.length)bits.push(`nothing in your standing made you a target (${standName(v)} ${v>0?'+':''}${Math.round(v)}, no recent hits): crossfire, or a ship already in a fight`)}catch(e){}
  return bits.join('; ')}
function atkSys(){try{return DEF[W.sid].name}catch(e){return'this system'}}
function atkLog(P,x){P.atkLog=P.atkLog||[];P.atkLog.push(x);while(P.atkLog.length>ATK.keep)P.atkLog.shift()}
// one hit between a pilot's things and a power: opens an exchange if none is running
function atkNote(k,f,first,by,on,shooter){if(!S||NET.cl||S.training||!k||!FAC_IDS.includes(f))return;const P=atkPilot(k);if(!P)return;
  S.atkX=S.atkX||{};const key=k+'|'+f,X=S.atkX[key];if(X&&S.T-X.last<ATK.gap){X.last=S.T;X.n++;if(first!==X.first&&!X.back){X.back=S.T;X.backBy=by}return}
  const v=standOf(f,P),why=first==='them'?atkWhy(P,f,shooter):`your standing with ${FAC(f).short} was ${standName(v)} ${v>0?'+':''}${Math.round(v)}${P.aggro&&P.aggro[f]>S.T?', and its ships were already fighting you':''}`;
  const sys=atkSys(),rec={T:S.T,f,sid:W&&W.sid,first,by,on,why,st:Math.round(v)};S.atkX[key]={T:S.T,last:S.T,n:1,first};atkLog(P,rec);
  const msg=first==='them'?`⚔ ${by} fired first on ${on} in ${sys}. Why: ${why}.`:`⚔ ${by} fired first on ${on} in ${sys} (${why}). Hits on a power's ship cost standing; from the third, its ships fight back.`;
  try{keyFeed(k,msg.replace(/^(⚔ )your /,'$1Your '),'bad')}catch(e){}
  try{if(P.asleep&&typeof rgLog==='function')rgLog(P,msg,'bad')}catch(e){}
  try{if(P.decl&&typeof newsAdd==='function'&&newsOK()){const nm=P.decl.name;newsAdd({f,who:lName(f),msg:first==='them'?`Its ships open fire on ${nm} in ${sys}: a ${by.replace(/^.*?'s /,'')} fired first on ${on.replace(/^your /,nm+"'s ")}.`:`${nm} opens fire on its ships in ${sys}: ${by.replace(/^your /,nm+"'s ")} fired first on a ${on.replace(/^.*?'s /,'')}.`},0)}}catch(e){}}
// ship hits: who owns the shooter and the target
{const o=damageShip;damageShip=function(e,dmg,srcSide,at,kind){if(NET.cl||!S||S.training||!e||!e.alive)return o.apply(this,arguments);let cur=null;
  try{const sh=at&&(at.src||(at.type==='ship'?at:null))||null;
    if(FAC_IDS.includes(e.side)&&!e.rp&&!e.isPlayer&&e.side!=='player'){const k=(at&&at.gk)||atkOwner(sh)||(srcSide==='player'&&!sh?dfOwnerOf(null):null);
      if(k){const by=atkYours(sh,k),on=atkTheirs(e,e.side);cur={by,on};atkNote(k,e.side,'you',by,on,sh)}}
    else if(FAC_IDS.includes(srcSide)&&sh&&!sh.rp&&!sh.isPlayer){const k=atkOwner(e);if(k)atkNote(k,srcSide,'them',atkTheirs(sh,srcSide),atkYours(e,k),sh)}}catch(err){console.error(err)}
  const was=ATK_CUR;ATK_CUR=cur;try{return o.apply(this,arguments)}finally{ATK_CUR=was}}}
// station hits
{const o=damageStation;damageStation=function(E,dmg,by,kind,src){try{if(!NET.cl&&S&&!S.training&&E&&E.rec){if(E.rec.owner==='player'&&FAC_IDS.includes(by)&&src&&!src.rp&&!src.isPlayer){const k=E.rec.pid||'me';atkNote(k,by,'them',atkTheirs(src,by),E.rec.name||'your station',src)}
    else if(FAC_IDS.includes(E.fac)&&by==='player'){const k=atkOwner(src);if(k)atkNote(k,E.fac,'you',atkYours(src,k),`${FAC(E.fac).short}'s ${E.rec.name||'station'}`,src)}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// the standing hover names the ships: "you attacked its ship: your Escort Ward hit Varkesh's Striker"
{const o=standHit;standHit=function(P,f,dmg,what){if(ATK_CUR&&what&&!/:/.test(what))what=`${what}: ${ATK_CUR.by} hit ${ATK_CUR.on}`;return o.call(this,P,f,dmg,what)}}
// the Allegiance tab: the last exchanges of fire with the powers
function atkHtml(P){const L=(P&&P.atkLog||[]).slice().reverse();if(!L.length)return'';
  return`<div class="h3" style="margin-top:14px">Fire exchanged with the powers</div><p class="note" style="margin:0 0 6px">Who fired first each time a power's ships and yours traded fire, and why (newest first).</p>`+
    L.map(x=>`<div class="kv" style="align-items:flex-start"><span style="color:${sideCol(x.f)};min-width:70px">${esc(FAC(x.f).short)}</span><span style="flex:1"><b style="color:${x.first==='them'?'#ff8a5c':'#ffcf6b'}">${x.first==='them'?'They fired first':'You fired first'}</b> · ${esc(x.by)} on ${esc(x.on)}${x.sid&&DEF[x.sid]?` in ${esc(DEF[x.sid].name)}`:''}<br><span class="note" style="margin:0">${esc(x.why)}</span></span><span class="mono note" style="margin-left:8px">${fmtT(Math.max(0,S.T-x.T))} ago</span></div>`).join('')}
{const o=allegianceHtml;allegianceHtml=function(P){P=P||S.player;const h=o.apply(this,arguments);try{return typeof h==='string'?h+atkHtml(P):h}catch(e){console.error(e);return h}}}
// The stand-in no longer presses claims (Matt, 13 Dec 2026: he asked it to stop, after its claims on Varkesh kept his standing at
// 0 to -4 for hours). It still takes systems by force from a power the faction is already hostile with; it never makes one hostile.
{const o=rgPress;rgPress=function(P){try{const A=P&&P.asleep;if(!A)return null;const f=A.rival&&FAC_IDS.includes(A.rival)?A.rival:null;return f&&pilotHostile(P,f)&&!(P.allied&&P.allied[f])?f:null}catch(e){console.error(e);return null}}}
