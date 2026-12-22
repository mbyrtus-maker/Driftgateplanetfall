// ==== Longer lasers and machine guns, corvettes included (Matt, 22 Dec 2026; persistent galaxy only)
// Matt: "Increase base laser to 1000m as well. Increase machines guns to 1200m. match that for corvettes."
//  - The base ranges are consts of the shared code, so CONST.txt sets them in this build: LASER_RANGE 1,000 m (was 820) and
//    SHOT_TTL 1200/1150 s (rounds fly 1,200 m, was 1,035, at the same speed). Every ship's guns follow, AI pilots' too.
//  - A corvette's Weapons Bay: the cannon opens fire at 1,200 m (was 1,000), the laser at 1,000 m (was 900).
//  - Point defence stays as it was: gunners engage at 600 m, and its rounds live as long as before (.63 s, .54 s from the seat).
CVM.canR=Math.round(SHOT_SPD*SHOT_TTL);CVM.lasR=LASER_RANGE;
{const o=cvgnTagShot;cvgnTagShot=function(e,i,k,b,seat){if(k==='pdg'&&b)b.ttl=Math.min(b.ttl,seat?.54:.63);return o.apply(this,arguments)}}
// Found while testing: an AI gunner's cannon and point defence machine gun never hit a ship. cvShot (565_cvmods.js) leads its target
// with leadPoint(S0,...), and the socket point S0 carries no velocity, so every round's velocity came out NaN and it flew nowhere.
// The socket now carries its ship's velocity. (Lasers, flak, the main battery and the seats were not affected.)
{const o=cvShot;cvShot=function(e,S0){if(S0&&S0.vx===undefined&&e){S0.vx=e.vx||0;S0.vy=e.vy||0;S0.vz=e.vz||0}return o.apply(this,arguments)}}
