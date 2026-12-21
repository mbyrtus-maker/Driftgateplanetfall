// ============================================================ Corvettes never dock with capital ships (Matt, 21 Dec 2026)
// Matt: "Corvettes cannot dock with capital ships" / "No. I mean as a rule they should not be able too." Persistent test copy only.
// A corvette is a small capital of its own, so it doesn't go into an Escort's, Destroyer's or Carrier's bay. Before this, a pilot
// flying a corvette was offered "Board" at their own (or their power's, or their company's) capital ship, the HUD marked its bay,
// the bay autopilot flew to it, and F took the corvette into the hangar and the pilot onto the bridge, as for a fighter.
//  - On the pilot's screen: no capital ship counts as boardable while you fly a corvette (myFrigNear, the bay marker and the bay
//    autopilot see none), and F near one says why instead of "Nothing to dock with nearby." Stations, outposts, colonies and your
//    rigs dock as before; the corvette's own Hangar Bay still takes ships in.
//  - On the server: a guest in a corvette asking to board a capital ship (t:'bridge') is refused, whatever their screen says.
//  - AI corvettes guarding or escorting a capital no longer ride its hull through a jump (283_capescort.js): they hold formation
//    and are left behind, like the freighters it escorts.
// To board your capital ship, fly there in another hull (or use fleet command from a dock as before). No goods move by this file.
function cvncIn(){return!!(S&&S.player&&S.player.cls==='corvette')}
// runs fn with fBoard answering "no" for every capital ship (the boarding check the screen's dock search, marker and autopilot share)
function cvncNoBoard(fn,self,args){const fb=fBoard;fBoard=function(){return false};try{return fn.apply(self,args)}finally{fBoard=fb}}
{const o=myFrigNear;myFrigNear=function(){if(cvncIn())return cvncNoBoard(o,this,arguments);return o.apply(this,arguments)}}
{const o=bayApOk;bayApOk=function(){if(cvncIn())return cvncNoBoard(o,this,arguments);return o.apply(this,arguments)}}
{const o=bayMarkHost;bayMarkHost=function(){if(cvncIn())return cvncNoBoard(o,this,arguments);return o.apply(this,arguments)}}
// F near a capital you could otherwise board: say why
function cvncCapNear(){const p=W&&W.player;if(!p)return null;for(const e of W.ents)if(e.role==='frigate'&&e.tok&&e.alive&&fBoard(e.tok)&&d3(e,p)<e.st.radius*1.25+700)return e;return null}
{const o=tryDock;tryDock=function(){try{if(cvncIn()&&W&&!W.docking&&!dockChoice()){const F=cvncCapNear();if(F){flash(`Corvettes can't dock with capital ships. Board ${F.tok.name||'it'} in another hull.`,true);return false}}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// the server: a guest in a corvette is never taken aboard a capital ship
{const o=hBridge;hBridge=function(c,m){try{const P=c&&c.pid&&S.pilots[c.pid];if(P&&P.cls==='corvette'){send(c.L,{t:'nobridge',cv:1});return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// AI corvettes don't ride a capital's hull through its jump: while it spins up they keep to the order as if it weren't
{const o=orderThink;orderThink=function(e){if(e&&e.cls==='corvette'&&!NET.cl){if(e.hullRide)e.hullRide=null;const cs=capSpin;capSpin=function(){return false};try{return o.apply(this,arguments)}finally{capSpin=cs}}return o.apply(this,arguments)}}
