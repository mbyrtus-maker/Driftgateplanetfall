// ============================================================ One company, one colour, on every screen (Matt, 26 Dec 2026; persistent galaxy only)
// Matt: "Why do you still render my company color as crimson. Please change all references to company colors to what was selected
// at the time of company creation and do not default to the crimson anywhere in the code."
// His save holds Cobalt; what stayed Crimson was painted by the server. The server works out the colour of every round, laser,
// missile, jump flash and explosion and sends it with the effect, and for a company's ships and bases (side 'player') it used its
// own pilot's company colour. That pilot has no company, and "no colour" read as the first tile, Crimson. So a company's crews,
// capitals and stations fired Crimson and jumped in Crimson flashes on every screen, their owner's too.
//  1. No default: a pilot or company with no colour chosen is plain gold (CO_DEF), and the company form starts with no tile picked
//     (1316_copal.js).
//  2. The server colours each effect by its owner: the ship's or base's company (cmcKey: a declared faction's founder, else the
//     company owned or joined), else the company holding the system.
//  3. Every ship a pilot owns is sent with its owner's key, whatever its hull, so its marker is the company's colour too.
//  4. The map's depot squares and side panel, a system's scope and a colony's buildings take the colour of the company that owns
//     them, not of the one whose system you are in; pilots in the online lists and on the map take their company's.
//  5. The company symbol follows the same rule (bottom of this file).
// Looks only: nothing here touches the ledger, who is hostile to whom or any other rule.
const OCX={sid:null,k:null,n:0};
// run f with the 'player' side read as the company at system sid, or as the pilot key k's
function ocIn(sid,k,f){const s0=OCX.sid,k0=OCX.k;OCX.sid=sid;OCX.k=k;try{return f()}finally{OCX.sid=s0;OCX.k=k0}}
function ocSys(sid,own){return own==='player'?ocIn(sid,null,()=>sideCol('player')):sideCol(own)}
// a key with no colour of its own (a company member's) takes its company's or faction's
{const o=coCol;coCol=function(key){if(!(S&&S.brandOf&&S.brandOf[key]!=null)){const k=cmcKey(key);if(k&&k!==key){const c=cmcCol(k);if(c)return c}}return o.apply(this,arguments)}}
// ---- the server's effects
// the colour of whoever owns a ship, a station (its entity or its record), or null
function ocEnt(e){try{if(!e)return null;if(e.type==='ship')return cmcCol(cmcOwnKey(e));const R=e.rec||e;return R.owner==='player'&&R.pid?cmcCol(cmcKey(R.pid)):null}catch(x){return null}}
// is this a colour that only stands for "some company" (or an unaligned pilot)? A power's, the Brood's and a weapon's own are kept
function ocPlain(c,side){return c===PLAYER_COL||c===CO_DEF||c===fhCol()||c===sideCol('player')||((side==='neutral'||side==='player')&&c===NEUTRAL.col)}
function ocShot(b,src){try{if(!b||!b.col||b.side&&b.side!=='player'&&b.side!=='neutral'||!ocPlain(b.col,b.side||(src&&src.side)))return;const c=ocEnt(src);if(c){b.col=c;OCX.n++}}catch(x){}}
{const o=netTick;netTick=function(){try{if(NET.host&&S&&S.player)for(const sid in WORLDS){const w=WORLDS[sid];if(!w||!w.shots)continue;
    if(w.shots.some(b=>!b._oc)||w.beams.some(b=>!b._oc)||w.missiles.some(b=>!b._oc))inW(w,()=>{for(const L of[w.shots,w.beams,w.missiles])for(const b of L)if(!b._oc){b._oc=1;ocShot(b,b.src)}})}}catch(x){console.error(x)}
  return o.apply(this,arguments)}}
// a corvette's guns send their own events as they fire
{const o=cvgnTagShot;cvgnTagShot=function(e,i,k,b){if(NET.host)ocShot(b,e);return o.apply(this,arguments)}}
{const o=cvgnTagBeam;cvgnTagBeam=function(e,i,k,b){if(NET.host)ocShot(b,e);return o.apply(this,arguments)}}
// jump flashes and explosions: the owner's colour when the thing itself is given, else the colour of whoever holds the system
function ocFx(p,col){try{if(!NET.host||!W||!ocPlain(col,p&&p.side))return col;const c=ocEnt(p);if(c)return c;return col===PLAYER_COL?sideCol('player'):col}catch(x){return col}}
{const o=fxWarp;fxWarp=function(p,col){return o.call(this,p,ocFx(p,col))}}
{const o=fxBoom;fxBoom=function(p,r,col){return o.call(this,p,r,ocFx(p,col))}}
// ---- every owned ship says whose it is (1349_shipcol.js sent it only for Freehold hulls)
{const o=shipRow;shipRow=function(e,full){const r=o.apply(this,arguments);try{if(full&&NET.host&&e&&!e.isPlayer&&!r[25]&&e.side!=='pirate'&&e.side!=='brood'&&e.indId==null){const k=scOwnerOf(e);if(k&&k!=='me'&&xPilotOfKey(k))r[25]=k}
  // a pilot who picked no trail colour burns in their company's on other screens, as on their own
  if(full&&NET.host&&e&&e.rp&&!r[24]){const c=ocEnt(e);if(c)r[24]=c}}catch(x){}return r}}
// ---- things drawn for another system, or another owner
{const o=mpHtml;mpHtml=function(sid){return ocIn(sid,null,()=>o.apply(this,arguments))}}
{const o=sxDraw;sxDraw=function(cv,sid){return ocIn(sid,null,()=>o.apply(this,arguments))}}
function ocCol(c,f){return c&&c.owner==='player'&&c.pid?ocIn(null,c.pid,f):f()}
{const o=coBuild;coBuild=function(c){return ocCol(c,()=>o.apply(this,arguments))}}
{const o=skyPlan;skyPlan=function(c){return ocCol(c,()=>o.apply(this,arguments))}}
{const o=coPadMesh;coPadMesh=function(c){return ocCol(c,()=>o.apply(this,arguments))}}
{const o=lbMesh;lbMesh=function(c){return ocCol(c,()=>o.apply(this,arguments))}}
// pilots in the online list and on the map: their company's colour, when they have one (sideCol reads 'fc:<side>:<colour>')
function ocRoster(f){const sw=[];try{if(NET.on&&S)for(const r of MP.roster||[]){const c=cmcCol(cmcKey(r[0]));if(c){sw.push([r,r[2]]);r[2]='fc:'+r[2]+':'+c}}}catch(x){}
  try{return f()}finally{for(const[r,s]of sw)r[2]=s}}
{const o=netHud;netHud=function(){return ocRoster(()=>o.apply(this,arguments))}}
{const o=drawMap;drawMap=function(){return ocRoster(()=>o.apply(this,arguments))}}
{const o=renderMapSide;renderMapSide=function(){return ocIn(mapSel,null,()=>ocRoster(()=>o.apply(this,arguments)))}}
// ---- the symbol (Matt, 26 Dec 2026: "And symbol"): the one its owner picked, never the first on the list, a crown, in its place.
// A base whose company has picked none (or isn't known yet) shows a blank board in its colour.
function ocLogo(pid){try{const ok=P=>{const i=P&&P.co&&P.co.logo;return Number.isInteger(i)&&CO_LOGO[i]?i:null};
  const i=ok(xPilotOfKey(pid));return i!=null?i:ok(xPilotOfKey(cmcKey(pid)))}catch(e){return null}}
bmLogoOf=function(R){const i=ocLogo(R&&R.pid||'me');return i==null?-1:i};
{const o=bmLogoRects;bmLogoRects=function(i){return CO_LOGO[i]?o.apply(this,arguments):[]}}
drLogoScreen=function(c,w,h,R,SF){const mine=R.owner==='player',k=R.pid||'me',col=mine?coCol(k):sideCol(R.owner);let nm=R.name,li=null;
  c.fillStyle='#0a0d16';c.fillRect(0,0,w,h);c.strokeStyle=col;c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);
  if(mine)try{li=ocLogo(k);const q=S.brandOf&&S.brandOf[k]!=null?k:cmcKey(k),N=S.brandOf&&S.brandOf[q],B=N!=null&&S.brands&&S.brands[N];if(B&&B.name)nm=B.name}catch(e){}
  if(li!=null)try{c.save();c.translate(h/2+10,h/2);c.scale(h*.36,h*.36);c.fillStyle=col;c.fill(new Path2D(CO_LOGO[li].d));c.restore()}catch(e){}
  c.textAlign='left';c.fillStyle='#ece4cf';c.font=`700 34px ${SF}`;c.fillText(String(nm).toUpperCase().slice(0,18),h+30,h/2-6);c.font=`500 20px ${SF}`;c.fillStyle='#9fb4cf';c.fillText(`${R.pst?'Station · level '+staLvl(R):'Depot · level '+depLvl(R)} · ${DEF[R.sid].name}`,h+30,h/2+26)};
// a company made without the form has no symbol until one is picked, and the form starts with none picked: Save asks for one
{const o=coDefault;coDefault=function(P){const had=!!(P&&P.co),r=o.apply(this,arguments);if(!had&&P&&P.co)P.co.logo=null;return r}}
{const o=coFormOf;coFormOf=function(P){const had=!!coForm,F=o.apply(this,arguments);if(!had&&F&&!(P&&P.co&&CO_LOGO[P.co.logo]&&coFunded(P)))F.logo=-1;return F}}
// the form's preview: a blank board until then
{const o=coPrevOne;coPrevOne=function(cv,F){OCX.nl=!CO_LOGO[F.logo];try{return o.apply(this,arguments)}finally{OCX.nl=0}}}
{const o=bmLogoMesh;bmLogoMesh=function(i,col){return o.call(this,OCX.nl?-1:i,col)}}
