// ============================================================ the ship is out of the world while you are on foot (9 Dec 2026; Opus)
// Matt, 9 Dec 2026: "Ship technically shouldn't exist in the world while I'm on a walk around" (after a ship left set down at a
// drop zone flew on unpiloted and crashed, and flight prompts showed on foot). On foot (LR) or in a hotel room (HT) and not docked,
// your ship is taken out of space the way a docked one is (ghostSync): nothing sees, targets, hits or renders it, it does not fly,
// fall or crash, and no flight prompt shows. It is put back exactly where you left it when you return.
function footOut(){return!!(LR||HT)&&!!S.player&&!S.player.docked}
{const o=ghostSync;ghostSync=function(){const p=W&&W.player;if(p&&W===LW&&footOut()){p.ghost=true;p.vx=p.vy=p.vz=0;p.thrusting=p.boosting=false;const i=W.ents.indexOf(p);if(i>=0){W.ents.splice(i,1);unTargetPlayer(p)}return}return o.apply(this,arguments)}}
{const o=playerUpdate;playerUpdate=function(dt){if(W===LW&&footOut())return;return o.apply(this,arguments)}}
