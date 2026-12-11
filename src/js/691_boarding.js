//@src 691_boarding.js
// ============================================================ boarding on foot (Walk around design, first playable slice; 5 Dec 2026)
// STAGE 1: the combat core, in a drill room. First person on the walk engine (the Lair's walk, the interior kit):
//  - W A S D, Shift sprints, C crouches (hold), Q and E lean left and right (hold): the eye moves, so you shoot round a
//    corner or over a crate while the rest of you is behind it. F uses what you stand at. Esc leaves the drill.
//  - One weapon, the CARBINE laser. Firing builds heat; stop and it vents by itself (free, slow); R swaps the power cell
//    (heat to nothing at once, costs a spare cell; the spent dim cell drops out and a fresh humming one is slotted); at full
//    heat it locks for a long forced vent.
//  - Armour takes hits first; health mends slowly when nobody has hit you for a while; H uses a medkit.
//  - Enemies: a BASIC guard (light armour, a simple laser, slow to react, bad at cover). Sight and shots are traced through
//    the room: walls stop them, and so does cover taller than the line (BD cover boxes).
// Every number that wants tuning is in BRD (nothing here was tuned by simulated fights: the user sets up live test battles).
// Nothing of a fight is in S or W, and nothing here holds goods or credits.
const BRD={
  // you
  // (user, 5 Dec 2026: "shields need to regenerate, not health") a personal shield takes hits first and comes back after a quiet spell; armour takes a share of what gets through and wears away (no regen: repaired at base); health never mends by itself (medkits only)
  shield:50,shieldWait:4,shieldRegen:14,armorAbs:.5,
  hp:100,armor:60,medkits:2,medHeal:55,medT:1.2,crouchEye:-.62,crouchSpd:.5,leanX:.55,leanRoll:.03   /* (user, 5 Dec 2026) a head peek: the view slides sideways and stays level; was .16, which read as a tilt */,leanSpd:.55,sprint:1,
  // the carbine
  dmg:24,rof:5.5,heatShot:7.5,heatMax:100,ventWait:.7,vent:16,overheatT:4.5,cells:3,swapT:1.3,range:90,spread:.004,spreadHot:.02,
  // STEP 2 (6 Dec 2026): one main weapon. All are lasers on the same heat rules (fire heats, rest vents, R swaps the cell).
  // The carbine's own numbers are the line above; each other weapon lists what differs. Untuned.
  wpn:{carbine:{name:'Carbine',auto:1,snd:'carbine'},
    pistols:{name:'Dual pistols',auto:1,snd:'pistol',dmg:13,rof:9,heatShot:4.2,cells:4,swapT:.9,range:55,spread:.012,spreadHot:.03},
    psword:{name:'Pistol and sword',auto:0,snd:'silenced',silent:1,dmg:26,rof:3.2,heatShot:9,cells:3,swapT:.9,range:60,spread:.005,spreadHot:.012,sword:{reach:2.3,cone:.55,finish:.4,cd:.7}   /* the pistol is silenced; the sword only takes down the unaware, the stunned or one taken from behind, and finishes one at or under this share of health */},
    rifle:{name:'Rifle',auto:0,snd:'rifle',dmg:78,rof:1.15,heatShot:27,cells:3,swapT:1.8,range:170,spread:.0006,spreadHot:.003,overheatT:5},
    emp:{name:'Heavy laser (emplacement)',auto:1,snd:'rifle',dmg:34,rof:5,heatShot:3,cells:99,swapT:.5,range:140,spread:.006,spreadHot:.012},
    shotgun:{name:'Shotgun',auto:0,snd:'shotgun',dmg:11,pellets:8,rof:1.35,heatShot:30,cells:3,swapT:1.6,range:26,spread:.055,spreadHot:.07}},
  wpnOrder:['carbine','pistols','psword','rifle','shotgun'],
  // what a new pilot owns on foot (6 Dec 2026, the user: keep a starter loadout: carbine, light armour, combat drone, medkits); the rest is bought from vendors
  starter:{w:['carbine'],a:['light'],d:['combat'],util:['medkit'],stock:{medkit:4}},
  // weapon upgrades, three levels each, kept per weapon: what a level adds
  upg:{max:3,dmg:{name:'Damage',k:.12},rof:{name:'Rate of fire',k:.08},heat:{name:'Heat build-up',k:-.1},cell:{name:'Spare cells',add:1},cool:{name:'Cooling',vent:.2,lock:-.1,swap:-.1}},
  // armour, light to heavy: its points, the share it takes of what gets past the shield, and how it slows you
  armorT:{light:{name:'Light armour',armor:35,abs:.4,spd:1.06},medium:{name:'Medium armour',armor:60,abs:.5,spd:1},heavy:{name:'Heavy armour',armor:100,abs:.6,spd:.9}},
  // two utility slots, one item each (never the same item twice, so never two stacks of grenades). A slow cutting torch is always carried.
  util:{slots:2,order:['grenade','medkit','shield','torch','hackkit','keyring','disguise','silencer','cloner','breach','turret'],
    grenade:{name:'Grenades',sub:'one stack of one type'},medkit:{name:'Medkits',sub:'the only way to mend health',n:2},shield:{name:'Personal shield',sub:'takes hits first and comes back'},
    torch:{name:'Plasma torch',sub:'cuts doors much faster',k:2.5},hackkit:{name:'Hacking kit',sub:'more tries at every lock',tries:2},keyring:{name:'Key ring',sub:'opens crew bulkheads'},
    disguise:{name:'Disguise',sub:'guards know you only up close, until you fire (not robots)',near:4},silencer:{name:'Silencer',sub:'your weapon is not heard; a little less damage',dmg:.9},
    cloner:{name:'Card cloner',sub:'copies the officer\'s key from behind him, unnoticed',reach:3},breach:{name:'Breaching charges',sub:'blow a door open: fast and loud',n:2,fuse:2,hear:30},
    turret:{name:'Deployable turret',sub:'set it down and it covers the room',n:1,dmg:9,rof:3,acc:.6,see:30,life:60,reach:7}},
  // what guards notice: a shot striking within this of them, how near they notice even with their back turned, seconds they stay wary with nobody in sight, seconds before a roused guard calls the rest of his compartment
  stir:{impact:6,close:3,wary:8,call:2},
  noiseR:16,   /* an unsilenced shot is heard by the garrison this near in the same compartment */
  // a basic guard
  g:{exposed:.5,   /* seconds a unit in cover stays seen by its threat before it gives that cover up (also your soldiers) */ hideT:1.6,peekT:.45,relocate:3,noCov:.08,   /* (user: "enemies are too easy") were 2.4, .7, 3, .15 */ accGain:.07,accMax:.9,   /* aim tightens for every second they have had you in sight, up to this */ fallAt:3,   /* a guard alone in a room with this many of you in it falls back to the next */    /* cover drill: seconds hidden between bursts, the pause before firing once out, bursts before moving to other cover, the share of guards too green to use cover */
    hp:60,armor:25,dmg:22,   /* (user, 5 Dec 2026: "methodical and lethal") a few hits put anyone down; was 9. Untuned. */ rof:1.6,burst:3,rest:1.7,react:.55,   /* react: the raise, seconds from seeing you to the first shot */ vent:3,ventT:2.2,   /* after this many bursts a guard lowers his weapon this long to vent (shown as 'lower'). UNTUNED */ acc:.6,   /* were 1.1 and .55 */ accCrouch:.6,accFar:28,see:45,fov:.35,hear:14,step:.3,spd:2.6,   /* was 1.6: with real routes and acceleration they need a proper walk */ r:.36,h:1.8},
  // STAGE 2 ---- the security robot (immune to stun and disguise when those exist; a hack at the security console shuts it down)
  r:{turn:1.7,walk:1.1,   /* the robot's turn rate (it turns on the spot) and its walk */ hp:300,armor:200,   /* were 170 and 90: hard to put down with the carbine; hack the console or use an EMP */ dmg:24,   /* was 12: lethal, as above */ rof:3,burst:5,rest:1.3,react:.6,acc:.6,accCrouch:.7,accFar:30,see:45,fov:-.2,hear:20,step:0,spd:0,r:.6,h:2.1},
  // (6 Dec 2026, user playtest: "the destroyer needs a gun emplacement") a heavy laser emplacement at a chokepoint: fixed, behind
  // armoured cover, a wide arc ('arc' radians either side of where it faces), heavy hits; silent without its crew (a guard beside
  // it, within 'crewR' m); an EMP or the security console shuts it down, a hacker drone turns it on its crew; with its crew down
  // you can man it yourself (F at its breech: its heavy laser is yours, BRD.wpn.emp). UNTUNED
  emp:{turn:1.2,walk:0,hp:420,armor:220,dmg:40,rof:5,burst:6,rest:1.4,react:.5,acc:.55,accCrouch:.65,accFar:45,see:55,fov:-.3,hear:22,step:0,spd:0,r:.8,h:1.55,arc:1.15,crewR:4},
  // (user, 6 Dec 2026) partial sight: every look and shot tests these points of a body (share of its height, side offset in m,
  // damage multiplier); seen if any shows, hit chance scaled by how much shows; a hit on a part does that part's damage. A body
  // partly hidden (in cover) takes coverDR less, scaled by the share hidden. UNTUNED
  parts:[['head',.92,0,1.6],['chest',.7,0,1],['armL',.64,-.32,.8],['armR',.64,.32,.8],['hips',.5,0,.9],['legs',.18,0,.7]],coverDR:.35,seenMin:.35,
  // your companies on the deck: soldiers shown for the companies you brought, what each can take and deal
  ally:{underFire:5,   /* seconds a soldier keeps to cover after being shot at */ hideT:1.4,peekT:.4,relocate:99,burst:3,   /* your soldiers' cover drill */ hp:70,dmg:22,   /* was 10: lethal, as above */ rof:1.1,acc:.45,see:40,spd:3.6},
  // the boarding battle (6 Dec 2026): the garrison's strength is its defenders still standing, four to a company, times what
  // the robot (out of action) and the alarm (a rally) do to it. A compartment cleared counts through its dead, no longer a share of its own.
  shift:{robot:.2,alarm:-.1},
  // companies (6 Dec 2026, user: "Each company should be four soldiers and they arrive as reinforcements if all four fall"):
  // a company is four soldiers, each a quarter of it. Yours come aboard one company at a time, split into the two fire teams
  // (two and two); when all four are down the next company comes through the breach this many seconds later, until none are left
  co:{size:4,nextT:6,   /* UNTUNED */
    callT:8,callCd:40},   /* (user, 6 Dec 2026: "Need a call for reinforcements key") N calls your next company aboard now: seconds until it comes through the breach (as team Charlie), seconds before you can call again. UNTUNED */
  // the defending garrison (user: "Defense however should have all companies available, spread across their compartments and
  // rooms"): all of it aboard at once, four to a company. Each compartment takes a share by these weights (the bridge and the
  // key rooms most); of each compartment's defenders this share hold the doorway in from the last one (the chokepoint).
  // To keep the frame rate, only defenders near you are thought for: those in your compartment, the compartments open to it,
  // any your soldiers are in, and any already alerted or on the move, up to 'live' of them (the nearest first); the others stand
  // at their posts, counted and real, until you come near. UNTUNED
  gar:{w:{breach:.8,mess:1,eng:1.15,bridge:1.4},door:.34,live:16,space:1.3,
    over:.15},   /* the share of each compartment's defenders on overwatch at its far end; the rest take the cover facing the way in, then hold the room */
  // hacking: symbols, code length by tier, tries; the torch
  hack:{sym:4,len:[3,4,5],tries:[5,6,7]},torchT:9,torchR:2.8,downT:3,
  // the torch: you trace the marked line with it (hold fire). Metres a second, how far off the line still cuts, and each door's line: round the lock, or the whole frame for the bridge door and any door the alarm has sealed
  torch:{spd:.55,tol:.3,lock:[[-.45,.75],[-.45,1.65],[.45,1.65],[.45,.75],[-.45,.75]],frame:[[-.95,.25],[-.95,2.35],[.95,2.35],[.95,.25]],heavy:{key:1}},   /* the frame line for these kinds of door (the layout's door kinds: bulk, lock, key) */
  // the alarm sends defenders from the garrison's other compartments to where you are (none are made: they are the garrison's
  // own, and only those with a way through to you can come): seconds to the first wave and between waves, defenders a wave, waves at most; a robot that has had you in sight this long raises the alarm itself
  reinf:{first:5,every:25,size:3,max:3,robotT:4},
  // your grenades (the two utility slots, as stacks, for now): what you carry, the fuse, the throw, and what each does
  gren:{stack:3,order:['frag','emp','stun','gas'],names:{frag:'FRAG',emp:'EMP',stun:'STUN',gas:'GAS'},   /* (user, 5 Dec 2026) "only one type of grenade is allowed at a time": one stack of one type in the grenade slot, picked before you go (default frag) */ gasR:4.5,gasT:7,gasDps:14,   /* gasR was 3.4 */   /* the gas cloud: its reach, how long it hangs, and what it does a second to anyone in it who breathes (not the robot) */ fuse:2.6,spd:11,up:2.6,empR:8,empT:18},   /* empR was 6: an EMP shuts robots and drones down (yours too) and empties your personal shield */
  // stage 3 (the real boarding): seconds the choice stays up; the ransom; companies left aboard a kept prize as her crew
  askT:10,ransom:1500,keepCrew:1,holsterSpd:.1,   /* walking that much faster with the weapon put away */
  // your combat drone (the one drone slot): it follows you, marks what it sees (health and whether they know you are there) and fires on guards already alerted
  // STEP 2 STAGE 3 ---- the drone types (6 Dec 2026). One drone at a time (the locker). Each has storage (slots, each holding a spare
  // cell, medkit or grenade it hands you when you run out, if it is within 'hand' m) and two upgrades of three levels (plating: its
  // health; and its own). Their looks are the combat drone's with a colour of their own for now. UNTUNED, all of it.
  drones:{order:['combat','shield','medic','hacker','scout','saboteur'],hand:8,plate:.25,
    combat:{name:'KESTREL',kind:'combat drone',col:[.55,.6,.68],store:2,sub:'marks what it sees, fires on alerted guards',up:{dmg:{name:'Damage',k:.15}}},
    // a wall of force where you aim: it stops fire from the far side, not yours from behind it
    shield:{name:'BULWARK',kind:'shield drone',col:[.35,.62,1],store:1,sub:'Z: a wall of force where you aim (stops their fire, not yours)',wallT:10,cd:14,reach:7,w:2.6,h:2,up:{wall:{name:'Wall',k:.3}}},
    // heals you (when nobody has shot at you for 'calm' s), then your soldiers, from a pool; once a boarding it brings you back up
    medic:{name:'SALVE',kind:'medic drone',col:[.95,.95,.95],store:3,sub:'heals you, then your soldiers; one revive',pool:80,rate:9,calm:2,reach:10,revT:2,revHp:35,up:{heal:{name:'Pool',k:.25}}},
    // every lock is easier (a try more, the first symbol shown); Z hacks a lock or console from range, or turns the robot on the guards
    hacker:{name:'CIPHER',kind:'hacker drone',col:[.55,1,.45],store:1,sub:'easier locks; Z: hack from range, or turn the robot',reach:12,turnT:25,chan:2.5,up:{reach:{name:'Reach',k:.3}}},
    // sees further, marks through walls close by, picks out the officer with the key and the key itself (no traps aboard yet)
    scout:{name:'MAGPIE',kind:'scout drone',col:[1,.82,.3],store:2,sub:'marks far, and through walls close by; the key',see:48,xray:9,scoutT:20,up:{eye:{name:'Optics',k:.25}}},
    // Z: flies to the door you aim at and plants a breaching charge; B: a noise where it is that draws guards who do not know you
    saboteur:{name:'TINDER',kind:'saboteur drone',col:[1,.45,.3],store:2,sub:'Z: a charge on a door; B: a lure',charges:2,reach:10,plant:1.5,lureR:12,lureT:9,lureCd:10,up:{charge:{name:'Charges',add:1}}}},
  drone:{on:1,name:'KESTREL',kind:'combat drone',hp:60,store:2,scoutT:12,   /* its health (an EMP of yours knocks it out for a while; nothing else harms it yet), storage slots (empty for now), seconds it stays out on a scout */ dmg:6,rof:1.2,acc:.7,see:32,markT:3,h:2.05},stepLen:1.9,
  // squad orders
  ord:{keys:['follow','hold','move','clear','cover','flash','frag'],names:{follow:'FOLLOW ME',hold:'HOLD HERE',move:'MOVE THERE',clear:'CLEAR THE ROOM',cover:'TAKE COVER',flash:'BREACH · FLASH',frag:'BREACH · FRAG'},reach:40,teams:['ALPHA','BRAVO','CHARLIE']},
  // breaching a doorway: the team stacks beside it and waits for your go (G); a flash stuns the room beyond (not the robot), a frag wounds what is near where it lands
  breach:{flash:3,frag:2,fuse:.9,stun:4.5,stunR:11,fragDmg:80,fragR:6,in:3.2},   /* stunR was 9, fragR 3.6 (user, 6 Dec 2026: "Grenades need a bigger blast radius") */
  // what a blast does to a body (6 Dec 2026, user: "... and reaction by those hit"). UNTUNED. Frag damage falls off with
  // distance (full at the centre, 'edge' of it at fragR); inside knockR anyone is knocked down (thrown 'imp' m/s away from the
  // blast at the centre, less further out), out to stagR staggered; seconds staggered, lying, and getting up; a single hit of
  // 'heavy' damage or more staggers too. You: a shove of the view and a stumble (slower) for 'stumble' seconds.
  blast:{edge:.25,robotK:1.75,knockR:3.4,stagR:8,imp:6.5,fric:5,stagT:.8,downT:1.2,getT:1.5,heavy:40,shove:.12,stumble:.7,stumbleSpd:.45},
  // drawing
  beamT:.09,hitT:.18,hurtT:.4};
let BD_LAST=null;
function bdFoot(){const P=S.player;if(!P.foot)P.foot={wpn:'carbine',upg:{}};const F=P.foot,U=BRD.util;
  if(!F.own){const T=BRD.starter;F.own={w:{},a:{},u:{},d:{}};for(const k of T.w)F.own.w[k]=1;for(const k of T.a)F.own.a[k]=1;for(const k of T.d)F.own.d[k]=1;F.stock=Object.assign({},T.stock);F.wpn=T.w[0];F.armor=T.a[0];F.drone=T.d[0];F.util=T.util.slice();F.upg={};F.dup={};F.ac={}}
  if(!F.stock)F.stock={};for(const t of['w','a','u','d'])F.own[t]=F.own[t]||{};if(!BRD.wpn[F.wpn])F.wpn='carbine';if(!F.upg)F.upg={};if(!BRD.armorT[F.armor])F.armor='medium';if(!F.ac||typeof F.ac!=='object')F.ac={};for(const k in BRD.armorT)F.ac[k]=clamp(F.ac[k]===undefined?1:+F.ac[k]||0,0,1);{const Dk=BRD.drones;if(F.drone!=='none'&&!Dk[F.drone])F.drone='combat';if(!F.dup||typeof F.dup!=='object')F.dup={};for(const k of Dk.order){const u=F.dup[k]=F.dup[k]||{};for(const n of['plate',...Object.keys(Dk[k].up)])u[n]=clamp(u[n]|0,0,BRD.upg.max)}
    if(!Array.isArray(F.dst))F.dst=[];const st=F.drone==='none'?0:Dk[F.drone].store;F.dst=F.dst.filter(x=>x==='cell'||x==='medkit'||x==='grenade'||x===null).slice(0,st);while(F.dst.length<st)F.dst.push(null)}if(!Array.isArray(F.util))F.util=['medkit','grenade'];F.util=F.util.filter((k,i,a)=>U[k]&&U.order.includes(k)&&a.indexOf(k)===i).slice(0,U.slots);return F}
// the supplies a real boarding takes out of your stock (B.kit0: what came aboard); bdSpent: what did not come back
function bdDraw(B,F){const st=F.stock,left=Object.assign({},st),take=(k,n)=>{const m=Math.min(n,left[k]|0);left[k]=(left[k]|0)-m;return m};B.med=take('medkit',B.med);const g=B.gsel;if(B.gren[g]!==undefined)B.gren[g]=take(g,B.gren[g]);B.charges=take('breach',B.charges);B.turrets=take('turret',B.turrets);
  if(B.dst)B.dst=B.dst.map(x=>x==='medkit'?(take('medkit',1)?x:null):x==='grenade'?(take(g,1)?x:null):x);B.kit0=bdKitNow(B)}
function bdKitNow(B){const g=B.gsel,o={medkit:(B.med|0)+((B.dst||[]).filter(x=>x==='medkit').length),breach:B.charges|0,turret:B.turrets|0};o[g]=(B.gren[g]|0)+((B.dst||[]).filter(x=>x==='grenade').length);return o}
function bdSpent(B){if(!B.kit0)return;const F=bdFoot(),now=bdKitNow(B);for(const k in B.kit0){const u=Math.max(0,(B.kit0[k]|0)-(now[k]|0));F.stock[k]=Math.max(0,(F.stock[k]|0)-u)}B.kit0=null}
function bdHas(B,k){return!!(B&&B.util&&B.util.includes(k))}
// the weapon in hand with its upgrades applied
function bdW(B){const k=B&&BRD.wpn[B.wpn]?B.wpn:'carbine',o=BRD.wpn[k],u=(B&&B.upg)||{},U=BRD.upg,g=n=>o[n]===undefined?BRD[n]:o[n],L=n=>Math.min(U.max,u[n]||0);
  const sil=!o.silent&&bdHas(B,'silencer');return{key:k,name:o.name,auto:o.auto,snd:sil?'silenced':o.snd,silent:!!o.silent||sil,pellets:o.pellets||1,sword:o.sword,dmg:g('dmg')*(1+U.dmg.k*L('dmg'))*(sil?BRD.util.silencer.dmg:1),rof:g('rof')*(1+U.rof.k*L('rof')),heatShot:g('heatShot')*(1+U.heat.k*L('heat')),cells:g('cells')+U.cell.add*L('cell'),vent:g('vent')*(1+U.cool.vent*L('cool')),ventWait:g('ventWait'),overheatT:g('overheatT')*(1+U.cool.lock*L('cool')),swapT:g('swapT')*(1+U.cool.swap*L('cool')),range:g('range'),spread:g('spread'),spreadHot:g('spreadHot')}}
function bdNew(H){const B=bdNew0(H),F=bdFoot();if(F.drone==='none')B.drone=null;else if(B.drone){const K=bdDK(F.drone,F.dup[F.drone]);Object.assign(B.drone,{k:F.drone,hp:K.hp,free:F.drone==='combat',pool:K.pool||0,charges:K.charges||0,revived:false});B.dst=F.dst.slice()}
  B.wpn=F.wpn;B.upg=F.upg[F.wpn]||{};B.side=1;B.swing=-9;B.takedowns=0;bdKit(B,F.util,F.armor);if(H&&H.mis&&H.mis.real)bdDraw(B,F);return B}
// what the two utility slots and the armour give you
function bdKit(B,util,armor){const U=BRD.util,T=BRD.armorT[armor]||BRD.armorT.medium;B.util=util.slice();B.arm=BRD.armorT[armor]?armor:'medium';B.armorMax=T.armor;B.armor=T.armor*(S.player.foot&&S.player.foot.ac?S.player.foot.ac[B.arm]:1);B.abs=T.abs;B.aspd=T.spd;B.shieldMax=bdHas(B,'shield')?BRD.shield:0;B.shield=B.shieldMax;B.med=bdHas(B,'medkit')?U.medkit.n:0;
  if(bdHas(B,'grenade')){const k=bdGrenPick();B.gren={[k]:BRD.gren.stack};B.gsel=k}else B.gren={};B.charges=bdHas(B,'breach')?U.breach.n:0;B.turrets=bdHas(B,'turret')?U.turret.n:0;B.blown=false;B.cells=bdW(B).cells}
function bdNew0(H){return{hol:false,holA:0,shield:BRD.shield,hp:BRD.hp,armor:BRD.armor,heat:0,lock:0,cells:BRD.cells,swap:0,med:BRD.medkits,medT:0,lastShot:-9,lastHurt:-9,fireT:0,trig:false,lean:0,crouch:0,fx:[],hit:-9,hurt:-9,kick:0,t:W.t,down:false,kills:0,shots:0,msg:'',msgT:0,foes:[],drone:BRD.drone.on?{x:H.x,y:BRD.drone.h,z:H.z,vx:0,vz:0,hp:BRD.drone.hp,free:true,mode:'following',next:0,hum:0}:null,teams:[{order:{k:'follow',n:0}},{order:{k:'follow',n:0}}],sel:-1,ordN:0,flash:BRD.breach.flash,frag:BRD.breach.frag,nades:[],clouds:[],gren:{[bdGrenPick()]:BRD.gren.stack},gsel:bdGrenPick(),cook:-1}}
function bdSay(B,m){B.msg=m;B.msgT=W.t}
// the one grenade type you carry: chosen before you go (the dock button, or G at the boarding choice), remembered
function bdGrenPick(set){const O=BRD.gren.order;try{if(set){localStorage.setItem('dgplanetfall.bdgren',set);return set}const v=localStorage.getItem('dgplanetfall.bdgren');if(O.includes(v))return v}catch(e){}return bdGrenPick.v&&!set?bdGrenPick.v:'frag'}
function bdGrenNext(){const O=BRD.gren.order,n=O[(O.indexOf(bdGrenPick())+1)%O.length];bdGrenPick.v=n;return bdGrenPick(n)}
// ---- sound on foot: every sound is one line here (the game's own synth voices); BD_SND counts them for the tests
const BD_SND={};
// The laser: one zip (the user's clip, "zip" in the sound pack) reshaped per weapon by pitch, length, filter and layering,
// with a little chance in every shot. The carbine is the clip as it is; the others are ready for their weapons. A guard's
// and the robot's are darker, so friend and foe tell apart by ear. Each has a synth stand-in until the pack has loaded.
const BD_LAS={carbine:{r:1,v:.5,syn:[1500,320,.07,'sawtooth']},pistol:{r:1.5,v:.42,len:.07,hp:1100,syn:[2100,700,.05,'sawtooth']},silenced:{r:1.2,v:.13,len:.05,lp:1000,syn:[500,200,.04,'sine']},rifle:{r:.66,v:.6,lp:2600,tail:.3,syn:[900,160,.16,'sawtooth']},shotgun:{r:.85,v:.34,lay:[1,.8,1.22,.93],gap:.012,lp:3200,syn:[700,120,.12,'square']},
  soldier:{r:1.13,v:.36,syn:[1250,380,.07,'sawtooth']},guard:{r:.8,v:.42,bp:1150,syn:[820,210,.09,'sawtooth']},robot:{r:.48,v:.6,lp:950,lay:[1,1.04],gap:.02,syn:[300,80,.13,'square']},drone:{r:1.95,v:.25,len:.05,hp:1600,syn:[2100,1100,.05,'triangle']},
  // the drone and the robots (the user's robot sounds), pitched by kind: your drone light and quick, the security robot heavy
  dHum:{clip:'rbHum',r:1.7,v:.07,syn:[330,318,.3,'sine']},dWhir:{clip:'rbWhir',r:1.6,v:.12},dChirp:{clip:'rbChirp',r:1.5,v:.14},dScan:{clip:'rbScan',r:1.3,v:.2,syn:[1200,700,.2,'sine']},dHurt:{clip:'rbDown',r:1.4,v:.25},
  rStep:{clip:'rbWhir',r:.55,v:.4,lp:1400,syn:[72,38,.14,'sine']},rOff:{clip:'rbDown',r:.6,v:.6,syn:[400,40,.9,'sawtooth']},rChirp:{clip:'rbChirp',r:.6,v:.3,lp:1800},
  aBlip:{clip:'rbBlip',r:1,v:.1},aChirp:{clip:'rbChirp',r:1,v:.1},aWhir:{clip:'rbWhir',r:1,v:.1},
  // grenades (the user's grenade and EMP clips): the throw; frag the blast as it is; the flash a short sharp bang; gas a pop and a hiss; EMP its own clip
  nade:{clip:'gnFire',r:1.5,v:.25,len:.18,hp:700},frag:{clip:'gnBoom',r:1,v:.9,syn:[90,28,.5,'sine']},flash:{clip:'gnBoom',r:1.9,v:.8,hp:900,len:.4,syn:[2400,300,.12,'square']},gas:{clip:'gnFire',r:.6,v:.4,lp:1500,len:.3},emp:{clip:'emp',r:1,v:.7,syn:[1800,60,.8,'sawtooth']},
  // hacking (the user's glitch clip): a blip a move, a rough one for a wrong try, the harsh one that brings the alarm
  hkKey:{clip:'hkGl',r:1.7,v:.22,len:.06,syn:[1000,980,.05,'sine']},hkWrong:{clip:'hkGl',r:1,v:.3,len:.25,syn:[190,120,.25,'sawtooth']},hkFail:{clip:'hkGl',r:.62,v:.7,lay:[1,.8],gap:.12,syn:[190,120,.25,'sawtooth']},hkOk:{clip:'rbChirp',r:1.45,v:.3},
  vent:{r:.22,v:.16,lp:600,syn:null},overheat:{r:.3,v:.4,lp:800,lay:[1,.7],gap:.09,syn:[240,70,.5,'square']}};
function bdLaser(kind,v){const L=BD_LAS[kind];if(!L)return;const b=SND.b[L.clip||'zip'];if(!b||!AU.sx){if(L.syn)thump(L.syn[0],L.syn[1],L.syn[2],.085*v,L.syn[3]);return}const c=AU.ctx,t0=c.currentTime;
  (L.lay||[1]).forEach((m,i)=>{const rate=L.r*m*PITCH*(1+.05*(Math.random()*2-1)),dur=b.duration/rate;if(!voice(dur+(L.tail||0)))return;const s=c.createBufferSource(),g=c.createGain(),t=t0+i*(L.gap||0);s.buffer=b;s.playbackRate.value=rate;let n=s;
    if(L.lp||L.hp||L.bp){const f=c.createBiquadFilter();f.type=L.lp?'lowpass':L.hp?'highpass':'bandpass';f.frequency.value=(L.lp||L.hp||L.bp)*(1+.08*(Math.random()*2-1));f.Q.value=L.bp?2.2:.7;n.connect(f);n=f}
    const vol=L.v*v*(1+.1*(Math.random()*2-1));g.gain.setValueAtTime(vol,t);if(L.len)g.gain.exponentialRampToValueAtTime(.0001,t+L.len);n.connect(g);g.connect(AU.sx);
    if(L.tail){const d=c.createDelay(.5),fb=c.createGain(),dl=c.createBiquadFilter();d.delayTime.value=.055;fb.gain.value=.45;dl.type='lowpass';dl.frequency.value=1400;g.connect(d);d.connect(dl);dl.connect(fb);fb.connect(d);dl.connect(AU.sx);setTimeout(()=>{try{fb.gain.value=0;d.disconnect();dl.disconnect()}catch(e){}},(dur+L.tail+.4)*1000)}
    s.start(t);s.stop(t+dur+.02)})}
const BD_SFX={fire:v=>{bdLaser(BD_FIRE,v);if(BD_FIRE==='rifle')thump(140,50,.2,.1*v)},sword:v=>{hiss(.18,.05*v);thump(900,300,.12,.03*v,'sine')},foeFire:v=>bdLaser('guard',v),allyFire:v=>bdLaser('soldier',v),robotFire:v=>{bdLaser('robot',v);rumble(900,.1,.05*v)},droneFire:v=>bdLaser('drone',v),
  hit:v=>thump(560,170,.05,.07*v,'triangle'),hurt:v=>{thump(150,48,.16,.16*v);rumble(700,.12,.09*v)},armor:v=>thump(900,300,.06,.08*v,'square'),fall:v=>{thump(110,45,.2,.08*v);rumble(400,.15,.05*v)},
  vent:v=>{bdLaser('vent',v);hiss(.7,.035*v)},overheat:v=>{bdLaser('overheat',v);hiss(1.6,.06*v)},swapOut:v=>{thump(320,110,.07,.1*v);rumble(1800,.05,.05*v)},swapIn:v=>{thump(180,90,.06,.1*v);thump(240,720,.3,.035*v,'sine')},dry:v=>thump(200,150,.04,.05*v,'square'),med:v=>hiss(.5,.03*v),
  step:v=>{thump(96,52,.08,.045*v);rumble(520,.05,.03*v,1.4)},stepGrate:v=>{thump(180,90,.05,.035*v,'triangle');rumble(1900,.05,.028*v,2)},stepSoft:v=>rumble(300,.08,.035*v),
  door:v=>{lowRumble(.7,190,70,.12*v);thump(110,50,.25,.09*v)},doorNo:v=>thump(170,120,.12,.07*v,'square'),alarm:v=>{if(SND.b.alarmL)return;thump(700,690,.28,.05*v,'square');setTimeout(()=>thump(520,515,.3,.05*v,'square'),330)},
  hackKey:v=>bdLaser('hkKey',v),hackBad:v=>bdLaser(v<1?'hkWrong':'hkFail',1),hackOk:v=>{bdLaser('hkOk',v);thump(660,655,.09,.05*v,'sine');setTimeout(()=>thump(880,875,.09,.05*v,'sine'),90);setTimeout(()=>thump(1320,1310,.16,.05*v,'sine'),180)},
  torch:v=>{rumble(3200,.14,.05*v,2);try{bdCrackle(AU.ctx.currentTime,1.2)}catch(e){}},drone:v=>bdLaser('dHum',v),droneWhir:v=>bdLaser('dWhir',v),droneScan:v=>bdLaser('dScan',v),robotStep:v=>{bdLaser('rStep',v);thump(72,38,.14,.05*v)},robotOff:v=>bdLaser('rOff',v),robotSee:v=>bdLaser('rChirp',v),nade:v=>bdLaser('nade',v),emp:v=>bdLaser('emp',v),gas:v=>{bdLaser('gas',v);hiss(1.2,.05*v)},
  flashbang:v=>{bdLaser('flash',v);thump(3900,3700,.7,.03*v,'sine')},frag:v=>{bdLaser('frag',v);thump(80,28,.5,.2*v)},pickup:v=>thump(880,1320,.12,.05*v,'sine'),order:v=>thump(740,760,.05,.035*v,'sine')};
function bdSnd(k,v){BD_SND[k]=(BD_SND[k]||0)+1;if(MUTE||!auOK()||!AU.on.sfx)return;v=v===undefined?1:v;if(v<.03)return;try{BD_SFX[k](v)}catch(e){}}
function bdVol(x,z){const H=LR;if(!H)return 1;return 1/(1+Math.pow(Math.hypot(x-H.x,z-H.z)/9,1.5))}
// ---- seeing and shooting through the room: a wall (no floor there) or a cover box taller than the line stops it
// what stops a beam, a look or a throw (6 Dec 2026, user: "doorways are blocking shots they shouldn't"): the walls as they are
// drawn (a room's own rectangle up to its ceiling), a doorway's full opening up to its head unless its door is shut, cover
// crates, and solid props up to their height. (Walking keeps its own narrower test, a body's width off everything: bdBlockedW.)
function bdBlockedW(H,x,y,z){const Pl=H.Pl;if(!lrFloorAt(Pl,x,z,bdFY0(H,x,z)))return true;for(const c of Pl.cover||[])if(Math.abs(x-c.x)<c.hw&&Math.abs(z-c.z)<c.hd&&y<c.y+c.h&&y>c.y-.1&&(!c.cells||bdHullHit(c,x,y,z)))return true;return false}
function bdInDoor(H,x,y,z){for(const D of H.Pl.doors||[]){if(D.gate&&H.gates&&H.gates[D.gate]&&!H.gates[D.gate].open)continue;if(D.gate&&!H.gates)continue;if(y<D.y-.1||y>D.top)continue;const ns=D.ax==='n'||D.ax==='s';if(ns?(Math.abs(x-D.c)<D.w/2&&Math.abs(z-D.z)<.7):(Math.abs(z-D.c)<D.w/2&&Math.abs(x-D.x)<.7))return true}return false}
function bdBlocked(H,x,y,z){const Pl=H.Pl;let open=false;if(Pl.rooms){for(const id in Pl.rooms){const R=Pl.rooms[id];if(x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1&&y>=R.y-.2&&y<=R.y+R.h){open=true;break}}if(!open)open=bdInDoor(H,x,y,z)}else open=!!lrFloorAt(Pl,x,z,H.y);if(!open)return true;
  for(const c of Pl.cover||[])if(Math.abs(x-c.x)<c.hw&&Math.abs(z-c.z)<c.hd&&y<c.y+c.h&&y>c.y-.1&&(!c.cells||bdHullHit(c,x,y,z)))return true;
  for(const q of Pl.sol)if(q.h&&Math.abs(x-q[0])<q[2]&&Math.abs(z-q[1])<q[3]&&y>=q[4]-.1&&y<q[4]+q.h)return true;return false}
function bdLOS(H,a,b){{const Wl=H.bd&&H.bd.wall;if(Wl&&W.t<Wl.until){const sa=(a[0]-Wl.x)*Wl.nx+(a[2]-Wl.z)*Wl.nz,sb=(b[0]-Wl.x)*Wl.nx+(b[2]-Wl.z)*Wl.nz;if(sa>0&&sb<0){const u=sa/(sa-sb),px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u,pz=a[2]+(b[2]-a[2])*u;if(Math.abs((px-Wl.x)*-Wl.nz+(pz-Wl.z)*Wl.nx)<Wl.hw&&py>(Wl.y||0)&&py<(Wl.y||0)+Wl.h)return false}}}const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),n=Math.max(1,Math.ceil(L/.22));for(let i=1;i<n;i++){const u=i/n;if(bdBlocked(H,a[0]+dx*u,a[1]+dy*u,a[2]+dz*u))return false}return true}
// the points of a body that a shooter at 'from' can see: [{p:[x,y,z],m,k}], and the share of them (frac)
function bdBodyPts(H,u,me){let x,z,y0,hh;if(me){const e=bdEye(H);x=H.x;z=H.z;y0=H.y||0;hh=e[1]-y0+.14}else{x=u.x;z=u.z;y0=u.y||0;hh=u.h&&u.k?u.h:(u.crouch?1.1:1.8)}return{x,z,y0,hh}}
function bdVis(H,from,u,me){const b=bdBodyPts(H,u,me),dx=b.x-from[0],dz=b.z-from[2],L=Math.hypot(dx,dz)||1,px=dz/L,pz=-dx/L,out=[];
  for(const[k,fy,sd,m]of BRD.parts){const p=[b.x+px*sd,b.y0+b.hh*fy,b.z+pz*sd];if(bdLOS(H,from,p))out.push({p,m,k})}return{pts:out,frac:out.length/BRD.parts.length}}
function bdSeeAny(H,from,u,me){const b=bdBodyPts(H,u,me),dx=b.x-from[0],dz=b.z-from[2],L=Math.hypot(dx,dz)||1,px=dz/L,pz=-dx/L;for(const[k,fy,sd]of BRD.parts)if(bdLOS(H,from,[b.x+px*sd,b.y0+b.hh*fy,b.z+pz*sd]))return true;return false}
// what a hit that reached a body does: its part's damage, less for the share of the body hidden
function bdHitDmg(dmg,part,frac){return dmg*(part?part.m:1)*(frac<1?1-BRD.coverDR*(1-frac):1)}
function bdEye(H){const e=lrEye(H,{x:0,y:0,z:0});return[e.x,e.y,e.z]}
function bdAim(H){const cp=Math.cos(H.pitch);return[Math.sin(H.yaw)*cp,Math.sin(H.pitch),Math.cos(H.yaw)*cp]}
// (user: "the lasers lag behind me when I'm moving") a beam is drawn for a few frames, and its near end used to stay where the
// muzzle was when it was fired. Its near end is now wherever its shooter's muzzle is on the frame it is drawn (yours: the
// drawn carbine's own muzzle; a guard's, a soldier's or the robot's: where they stand now).
function bdMuzzle(H,sx){const e=bdEye(H),d=bdAim(H),lx=Math.cos(H.yaw),lz=-Math.sin(H.yaw),k=H.bd?H.bd.kick:0,o=sx===undefined?-.19:sx,L=BD_MUZ[H.bd&&H.bd.wpn]||.98,dy=H.bd&&H.bd.wpn==='emp'?-.3:-.19;return[e[0]+lx*o+d[0]*(L-k*.03),e[1]+dy+d[1]*L,e[2]+lz*o+d[2]*(L-k*.03)]}
const BD_MUZ={carbine:.98,pistols:.72,psword:.92,rifle:1.2,shotgun:.98,emp:2.55};
function bdBeamFrom(H,q){if(q.me)return bdMuzzle(H,q.sx);if(q.nn&&q.nn._mz&&q.src&&Math.hypot(q.nn._mz[0]-q.src.x,q.nn._mz[2]-q.src.z)<1.4)return q.nn._mz;if(q.src)return[q.src.x,(q.src.y||0)+q.sh,q.src.z];return q.a}
// the carbine: one shot along the sight. Returns what it struck
function bdShoot(H){const B=H.bd,W0=bdW(B),e=bdEye(H),d0=bdAim(H),sp=W0.spread+(W0.spreadHot-W0.spread)*B.heat/BRD.heatMax;let any=null;
  if(B.wpn==='pistols')B.side=-B.side;const sx=B.wpn==='pistols'?B.side*-.19:B.wpn==='emp'?(((B.shots|0)+1)&1?.17:-.17):undefined;
  for(let pl=0;pl<W0.pellets;pl++){const d=[d0[0]+(Math.random()-.5)*2*sp,d0[1]+(Math.random()-.5)*2*sp,d0[2]+(Math.random()-.5)*2*sp];
    let best=W0.range,hit=null;for(const f of B.foes){if(f.dead||f.off)continue;const fx=f.x-e[0],fz=f.z-e[2],t=(fx*d[0]+fz*d[2])/Math.max(1e-6,d[0]*d[0]+d[2]*d[2]);if(t<=0||t>best)continue;const px=e[0]+d[0]*t,pz=e[2]+d[2]*t,py=e[1]+d[1]*t;if(Math.hypot(px-f.x,pz-f.z)>f.r||py<f.y||py>f.y+f.h)continue;best=t;hit=f}
    // how far the beam gets before a wall or cover
    let L=best;{const n=Math.ceil(best/.22);for(let i=2;i<n;i++){const u=i*.22;if(bdBlocked(H,e[0]+d[0]*u,e[1]+d[1]*u,e[2]+d[2]*u)){L=u;hit=null;break}}}
    BD_LOUD=!W0.silent;if(pl===0&&!hit)try{bdStir(H,e[0]+d[0]*L,e[2]+d[2]*L,null)}catch(x){}
    B.fx.push({me:1,sx,w:W0.pellets>1?.018:B.wpn==='rifle'?.05:undefined,a:bdMuzzle(H,sx),b:[e[0]+d[0]*L,e[1]+d[1]*L,e[2]+d[2]*L],t:W.t,c:W0.silent?[.5,.25,.12]:B.wpn==='rifle'?[1,.6,.35]:[1,.45,.2]});
    if(hit){const py=e[1]+d[1]*best,fr=clamp((py-(hit.y||0))/(hit.h||1.8),0,1),P0=BRD.parts,part=fr>.84?P0[0]:fr>.56?P0[1]:fr>.36?P0[4]:P0[5],vis=bdVis(H,e,hit);B.lastPart=part[0];B.lastFrac=vis.frac;
      const dm=bdHitDmg(W0.dmg,{m:part[3]},Math.max(vis.frac,1/P0.length));B.lastDmg=dm;bdHurtFoe(H,hit,dm);B.hit=W.t;any=hit}}BD_LOUD=true;
  B.blown=true;B.heat+=W0.heatShot;B.lastShot=W.t;B.kick=B.wpn==='rifle'||B.wpn==='shotgun'?1.8:1;B.shots++;B.vented=false;BD_FIRE=W0.snd;bdSnd('fire');if(!W0.auto)B.trig=false;
  // an unsilenced shot is heard
  if(!W0.silent){const rm=bdRoomAt(H,H.x,H.z);for(const f of B.foes)if(!f.dead&&!f.off&&!f.seen&&f.room===rm&&Math.hypot(f.x-H.x,f.z-H.z)<BRD.noiseR&&BRD[f.k==='robot'?'r':'g'].see>0){f.seen=true;f.alertT=Math.min(f.alertT,W.t+BRD[f.k==='robot'?'r':'g'].react)}}
  if(B.heat>=BRD.heatMax){B.heat=BRD.heatMax;B.lock=W0.overheatT;B.trig=false;bdSnd('overheat');bdSay(B,'OVERHEAT: the '+W0.name.toLowerCase()+' is venting')}
  return any}
// the sword (right mouse button; J was dropped for it on 9 Dec 2026, J is the journal): takedowns and finishers only. One in reach and in front of you who is unaware, stunned
// or has his back to you goes down without a sound; one already badly hurt is finished. Anyone else sees it coming.
function bdSword(H){const B=H.bd,W0=bdW(B),K=W0.sword,t=W.t;if(!K||B.down||B.hol||t-B.swing<K.cd)return null;B.swing=t;bdSnd('sword');const d=bdAim(H);let tg=null,bd=K.reach;
  for(const f of B.foes){if(f.dead||f.k==='robot')continue;const dx=f.x-H.x,dz=f.z-H.z,L=Math.hypot(dx,dz);if(L<bd&&(dx*d[0]+dz*d[2])/Math.max(.01,L)>K.cone){bd=L;tg=f}}
  if(!tg)return null;const back=Math.sin(tg.yaw)*(H.x-tg.x)+Math.cos(tg.yaw)*(H.z-tg.z)<-.2*bd,how=!tg.seen?'unaware':t<(tg.stunT||0)?'stunned':back?'from behind':tg.hp<=BRD.g.hp*K.finish?'finisher':null;
  if(!how){bdSay(B,'He sees it coming: the sword is for takedowns and finishers');return null}tg.hp=0;tg.armor=0;BD_LOUD=false;BD_HIT={cause:'melee',x:H.x,z:H.z};try{bdHurtFoe(H,tg,1)}finally{BD_HIT=null;BD_LOUD=true}B.takedowns++;B.hit=t;bdSay(B,how==='finisher'?'Finisher':'Takedown ('+how+')');return tg}
let BD_FIRE='carbine';
// what a guard notices (6 Dec 2026, user: "guards just stand around while others nearby get shot at"): a comrade hit or dropped,
// or a shot striking near. A loud shot rouses the compartment; a silenced one, or the sword, only those who see it happen.
let BD_LOUD=true;
function bdStir(H,x,z,victim){const B=H.bd,t=W.t,K=BRD.stir,rm=bdRoomAt(H,x,z);for(const f of B.foes){if(f===victim||f.dead||f.off)continue;const G0=f.k==='robot'?BRD.r:BRD.g;if(!(G0.see>0))continue;const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz);if(d>G0.see)continue;
    let dy=Math.atan2(dx,dz)-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;const sees=(BD_LOUD||Math.cos(dy)>G0.fov||d<K.close)&&bdLOS(H,[f.x,f.y+1.45,f.z],[x,bdFY0(H,x,z)+1.2,z]);
    if(!(victim?(sees||(BD_LOUD&&f.room===rm)):(d<K.impact&&sees)))continue;if(!f.seen){f.seen=true;f.alertT=Math.min(f.alertT,t+G0.react);f.burst=G0.burst}f.lost=t+K.wary;f.thr=bdEye(H);if(!f.called&&!f.callT)f.callT=t+K.call}}
// ---- reactions (6 Dec 2026): a blast or a heavy hit throws a guard or a soldier about. u.rx holds it, and his figure shows it
// (n.fig.act: 'stagger', 'knockdown' then 'getup', 'blinded'; n.fig.kdir: the way he is thrown). While it lasts he neither moves
// of his own accord nor fires; a knockback slides him (BRD.blast).
function bdReact(H,u,k,dir,imp){const K=BRD.blast,t=W.t;if(!u||u.dead||u.k==='robot')return;const cur=u.rx;
  if(cur&&(cur.k==='knockdown'||cur.k==='getup')&&k!=='knockdown')return;if(k==='stagger'&&cur&&cur.k==='stagger'&&t<cur.until)return;
  u.rx={k,t0:t,until:k==='knockdown'?t+.5+K.downT:k==='stagger'?t+K.stagT:t+(imp||1),kdir:k==='knockdown'?dir:undefined};if(k!=='blinded'){u.kvx=Math.sin(dir)*imp;u.kvz=Math.cos(dir)*imp}
  u.cv=null;u.crouch=0;u.path=null;u.burstDone=false;if(u.n&&u.n.fig){u.n.fig.act=k;if(k==='knockdown')u.n.fig.kdir=dir}}
// one frame of it: true while it lasts
function bdReactTick(H,u,dt){const X=u.rx;if(!X)return false;const t=W.t,K=BRD.blast,n=u.n;
  if(u.kvx||u.kvz){const nx=u.x+u.kvx*dt,nz=u.z+u.kvz*dt;if(bdNavFree(H,nx,nz)){u.x=nx;u.z=nz}else{u.kvx*=-.2;u.kvz*=-.2}const fr=Math.max(0,1-K.fric*dt);u.kvx*=fr;u.kvz*=fr;if(Math.hypot(u.kvx,u.kvz)<.05)u.kvx=u.kvz=0}
  if(t>=X.until){if(X.k==='knockdown'&&!u.dead)u.rx={k:'getup',t0:t,until:t+K.getT,kdir:X.kdir};else{u.rx=null;u.kvx=u.kvz=0;if(n&&n.fig)n.fig.kdir=undefined;if(u.k)u.h=BRD.g.h;else u.crouch=0;return false}}
  const low=u.rx.k==='knockdown'||u.rx.k==='getup';if(u.k)u.h=low?.6:BRD.g.h;else u.crouch=low?1:0;u.vx=u.vz=0;
  if(n){n.x=u.x;n.z=u.z;n.yaw=u.yaw;if(n.fig){n.fig.act=u.rx.k;if(u.rx.kdir!==undefined)n.fig.kdir=u.rx.kdir}}return true}
let BD_HIT=null;
// a body going down (Fable's death animations): act 'die', thrown away from what killed it (kdir), how (cause), when (dieT)
function bdDie(u,H){const n=u.n;if(!n)return;const S0=BD_HIT||{cause:'shot',x:H.x,z:H.z},F=n.fig;n.act='die';if(F){F.act='die';F.cause=S0.cause;F.dieT=W.t;F.kdir=Math.hypot(u.x-S0.x,u.z-S0.z)>.05?Math.atan2(u.x-S0.x,u.z-S0.z):(u.yaw||0)+Math.PI}}
function bdHurtFoe(H,f,dmg){if(f.n&&f.n.fig)f.n.fig.flinch=W.t;if(dmg>=BRD.blast.heavy&&f.k!=='robot'&&f.hp>dmg)bdReact(H,f,'stagger',Math.atan2(f.x-H.x,f.z-H.z),.8);try{bdStir(H,f.x,f.z,f)}catch(e){}bdSnd(f.armor>0?'armor':'hit',bdVol(f.x,f.z));const a=Math.min(f.armor,dmg*.6);f.armor-=a;f.hp-=dmg-a;f.seen=true;f.alertT=Math.min(f.alertT,W.t+.25);if(f.hp<=0){f.dead=true;f.deadT=W.t;f.cv=null;f.crouch=0;bdSnd('fall',bdVol(f.x,f.z));bdDie(f,H);H.bd.kills++;if(H.mis&&H.gates)H.bd.G=bdGarG(H.bd);if(f.key){H.bd.drop={x:f.x,z:f.z}}}}
function bdHurtMe(H,dmg){const B=H.bd;if(B.down)return;const sh=Math.min(B.shield,dmg);B.shield-=sh;dmg-=sh;bdSnd(dmg>0?'hurt':'armor');const a=Math.min(B.armor,dmg*(B.abs===undefined?BRD.armorAbs:B.abs));B.armor-=a;B.hp-=dmg-a;B.lastHurt=B.hurt=W.t;if(B.hp<=0){B.hp=0;B.down=true;B.downT=W.t;B.trig=false}}
function bdSwap(H){const B=H.bd;if(B.swap>0||B.down)return false;if(B.cells<=0){if(bdDGive(H,'cell'))B.cells++;else{bdSnd('dry');bdSay(B,'No spare cells: let it vent');return false}}B.cells--;B.swapT0=bdW(B).swapT;B.swap=B.swapT0;B.trig=false;bdSnd('swapOut');return true}
function bdMed(H){const B=H.bd;if(B.medT>0||B.down||B.hp>=BRD.hp)return false;if(B.med<=0){if(!bdDGive(H,'medkit'))return false;B.med++}B.med--;B.medT=BRD.medT;bdSnd('med');return true}
// a guard
function bdGuard(H,x,z,yaw,o){const G0=BRD.g,n={x,z,y:H.Pl.rooms[o&&o.room||H.room]?H.Pl.rooms[o&&o.room||H.room].y:0,yaw,role:'guard',act:'idle',sp:1,ph:x*.7+z,room:o&&o.room||''};
  const f=Object.assign({x,z,y:n.y,yaw,hp:G0.hp,armor:G0.armor,r:G0.r,h:G0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,n,k:'guard',home:[x,z]},o||{});H.Pl.npc.push(n);H.bd.foes.push(f);return f}
// ---- cover (5 Dec 2026): guards and your soldiers share one drill. Beside every crate there are places to stand, one a side;
// a place is cover against a threat when the crate hides it (a low crate hides someone crouched, a tall one someone standing).
function bdRoomAt(H,x,z){const Rs=H.Pl.rooms;for(const id in Rs){const R=Rs[id];if(x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1)return id}return''}
function bdCoverPts(H,room){const Pl=H.Pl;Pl._cp=Pl._cp||{};if(Pl._cp[room])return Pl._cp[room];const R=Pl.rooms[room],out=[];if(R)for(const c of Pl.cover||[]){if(c.x<R.x0||c.x>R.x1||c.z<R.z0||c.z>R.z1)continue;
    for(const[sx,sz]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=c.x+sx*(c.hw+.5),z=c.z+sz*(c.hd+.5);if(lrFloorAt(Pl,x,z,bdFY0(H,x,z))&&!bdBlocked(H,x,bdFY0(H,x,z)+.5,z))out.push({x,z,c,low:c.h<1.5,sx,sz})}}return Pl._cp[room]=out}
function bdHead(u){return(u.y||0)+(u.crouch?.8:1.4)}
// the best free cover in a room against a threat at th: hidden there, with a way to fire from it (stand up behind a low
// crate; step out past the corner of a tall one, the same peek you have)
function bdCoverPick(H,u,room,th,team,skip){let best=null,bs=1e9;const ok=(x,z)=>lrFloorAt(H.Pl,x,z,bdFY0(H,x,z))&&!bdBlocked(H,x,bdFY0(H,x,z)+.5,z);
  for(const p of bdCoverPts(H,room)){if(p.c===skip)continue;if(team.some(o=>o!==u&&!o.dead&&o.cv&&Math.hypot(o.cv.p.x-p.x,o.cv.p.z-p.z)<.9))continue;if(bdLOS(H,[p.x,bdFY0(H,p.x,p.z)+(p.low?.8:1.5),p.z],th))continue;
    let q=null;if(p.low){if(bdLOS(H,[p.x,bdFY0(H,p.x,p.z)+1.45,p.z],th))q={x:p.x,z:p.z}}else for(const sd of[1,-1]){const qx=p.sz?p.c.x+sd*(p.c.hw+.45):p.x,qz=p.sx?p.c.z+sd*(p.c.hd+.45):p.z;if(ok(qx,qz)&&bdLOS(H,[qx,bdFY0(H,qx,qz)+1.45,qz],th)){q={x:qx,z:qz};break}}
    if(!q)continue;let sc=Math.hypot(p.x-u.x,p.z-u.z)+Math.abs(Math.hypot(p.x-th[0],p.z-th[2])-10)*.3;if(u.flank){const lx=th[0]-u.x,lz=th[2]-u.z,ll=Math.hypot(lx,lz)||1;sc-=Math.abs((p.x-u.x)*lz-(p.z-u.z)*lx)/ll*1.2}if(sc<bs){bs=sc;best={p,q,low:p.low,st:'go',n:0,t0:W.t}}}
  return best}
// ---- movement (5 Dec 2026, user: "movement for the soldiers and robots needs to be improved")
// The deck as a grid (BD_NAV.c metres a cell): 'raw' is where a body can stand (floor, no crate, no furniture), 'ok' the same
// kept a body's width off every wall and prop, which is what routes are planned on. Rebuilt when a door opens.
const BD_NAV={c:.4,r:.3,sep:.8,acc:10,accRobot:3.5,turn:5,stride:4.4,cut:.9};   /* turn was 8 rad/s; cut: how near a corner a walker turns for the next leg when the way is clear */
function bdNav(H){const Pl=H.Pl,sig=H.gates?Object.keys(H.gates).map(k=>H.gates[k].open?1:0).join(''):'-';if(Pl._nav&&Pl._nav.sig===sig)return Pl._nav;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const id in Pl.rooms){const R=Pl.rooms[id];x0=Math.min(x0,R.x0);x1=Math.max(x1,R.x1);z0=Math.min(z0,R.z0);z1=Math.max(z1,R.z1)}
  const c=BD_NAV.c,nx=Math.ceil((x1-x0)/c)+1,nz=Math.ceil((z1-z0)/c)+1,raw=new Uint8Array(nx*nz),ok=new Uint8Array(nx*nz),r=BD_NAV.r,free=(x,z)=>{const fy=bdFY0(H,x,z);if(!lrFloorAt(Pl,x,z,fy)||bdBlocked(H,x,fy+.5,z))return false;for(const q of Pl.sol)if(Math.abs((q[4]||0)-fy)<.45&&Math.abs(x-q[0])<q[2]&&Math.abs(z-q[1])<q[3])return false;return true};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*c,z=z0+j*c;if(!free(x,z))continue;raw[j*nx+i]=1;if(free(x+r,z)&&free(x-r,z)&&free(x,z+r)&&free(x,z-r))ok[j*nx+i]=1}
  return Pl._nav={sig,x0,z0,c,nx,nz,raw,ok}}
function bdNavCell(N,x,z,arr){let i=Math.round((x-N.x0)/N.c),j=Math.round((z-N.z0)/N.c);if(i>=0&&j>=0&&i<N.nx&&j<N.nz&&arr[j*N.nx+i])return j*N.nx+i;let b=-1,bd=1e9;for(let dj=-4;dj<=4;dj++)for(let di=-4;di<=4;di++){const a=i+di,e=j+dj;if(a<0||e<0||a>=N.nx||e>=N.nz||!arr[e*N.nx+a])continue;const d=di*di+dj*dj;if(d<bd){bd=d;b=e*N.nx+a}}return b}
function bdNavFree(H,x,z){const N=bdNav(H),i=Math.round((x-N.x0)/N.c),j=Math.round((z-N.z0)/N.c);return i>=0&&j>=0&&i<N.nx&&j<N.nz&&!!N.raw[j*N.nx+i]}
function bdNavLine(N,ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(N.c*.5)));for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n,i=Math.round((x-N.x0)/N.c),j=Math.round((z-N.z0)/N.c);if(i<0||j<0||i>=N.nx||j>=N.nz||!N.ok[j*N.nx+i])return false}return true}
// the way from a to b round everything: A* over the grid, then pulled straight wherever a straight walk is clear. Null if there is none.
function bdPath(H,ax,az,bx,bz){const N=bdNav(H),s=bdNavCell(N,ax,az,N.ok),g=bdNavCell(N,bx,bz,N.ok);if(s<0||g<0)return null;const nx=N.nx,gi=g%nx,gj=(g/nx)|0;if(s===g)return[[bx,bz]];
  const G=new Float32Array(N.ok.length).fill(1e9),F=new Int32Array(N.ok.length).fill(-1),Fs=new Float32Array(N.ok.length),shut=new Uint8Array(N.ok.length);G[s]=0;const h=k=>{const dx=Math.abs(k%nx-gi),dz=Math.abs(((k/nx)|0)-gj);return Math.max(dx,dz)+.414*Math.min(dx,dz)};Fs[s]=h(s);let found=false,it=0;
  // (multi-floor, 7 Dec 2026) a binary heap: a route that doubles back alongside itself searches far more of the grid than a straight one
  const hp=[s],push=k=>{hp.push(k);let i=hp.length-1;while(i>0){const q=(i-1)>>1;if(Fs[hp[q]]<=Fs[k])break;hp[i]=hp[q];i=q}hp[i]=k},pop=()=>{const top=hp[0],last=hp.pop();if(hp.length){let i=0;const n=hp.length;for(;;){let l=2*i+1,m=i;if(l<n&&Fs[hp[l]]<Fs[last])m=l;if(l+1<n&&Fs[hp[l+1]]<(m===i?Fs[last]:Fs[hp[m]]))m=l+1;if(m===i)break;hp[i]=hp[m];i=m}hp[i]=last}return top};
  while(hp.length&&it++<200000){const cur=pop();if(shut[cur])continue;shut[cur]=1;if(cur===g){found=true;break}const ci=cur%nx,cj=(cur/nx)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=ci+di,e=cj+dj;if(a<0||e<0||a>=nx||e>=N.nz)continue;const k=e*nx+a;if(!N.ok[k]||shut[k])continue;if(di&&dj&&(!N.ok[cj*nx+a]||!N.ok[e*nx+ci]))continue;const ng=G[cur]+(di&&dj?1.414:1);if(ng<G[k]){G[k]=ng;F[k]=cur;Fs[k]=ng+h(k);push(k)}}}
  if(!found)return null;const pts=[];for(let k=g;k>=0&&k!==s;k=F[k])pts.unshift([N.x0+(k%nx)*N.c,N.z0+((k/nx)|0)*N.c]);
  if(bdNavFree(H,bx,bz))pts[pts.length-1]=[bx,bz];const out=[];let px=ax,pz=az,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!bdNavLine(N,px,pz,pts[j][0],pts[j][1]))j--;out.push(pts[j]);px=pts[j][0];pz=pts[j][1];i=j+1}return out}
// one step toward a point: speed builds and turns rather than snapping, bodies keep clear of each other, walls and props are slid along
function bdWalk(H,u,x,z,spd,dt,thru){const dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz);if(d<.1&&!thru){u.vx=(u.vx||0)*.5;u.vz=(u.vz||0)*.5;if(d<.05||Math.hypot(u.vx,u.vz)<.2){u.x=x;u.z=z;u.vx=u.vz=0;return true}}
  const w=thru?spd:Math.min(spd,d*2.2+.25);let wx=d?dx/d*w:0,wz=d?dz/d*w:0;
  for(const o of H.bd.units||[]){if(o===u||o.dead)continue;const ex=u.x-o.x,ez=u.z-o.z,e=Math.hypot(ex,ez);if(e<BD_NAV.sep&&e>1e-3){const f=(BD_NAV.sep-e)/BD_NAV.sep*2.4;wx+=ex/e*f;wz+=ez/e*f}}
  // a robot turns on the spot first, then walks
  if(u.k==='robot'){let dy=Math.atan2(wx,wz)-u.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;u.yaw+=clamp(dy,-BRD.r.turn*dt,BRD.r.turn*dt);if(Math.abs(dy)>.45){wx=0;wz=0}}
  const ac=(u.k==='robot'?BD_NAV.accRobot:BD_NAV.acc)*dt,vx0=u.vx||0,vz0=u.vz||0,ax=wx-vx0,az=wz-vz0,al=Math.hypot(ax,az)||1,k=Math.min(1,ac/al);u.vx=vx0+ax*k;u.vz=vz0+az*k;
  const sx=u.vx*dt,sz=u.vz*dt,here=bdNavFree(H,u.x,u.z),ok=(a,b)=>bdNavFree(H,a,b)||(!here&&!!lrFloorAt(H.Pl,a,b,bdFY0(H,a,b))&&!bdBlocked(H,a,bdFY0(H,a,b)+.5,b));
  if(ok(u.x+sx,u.z+sz)){u.x+=sx;u.z+=sz}else if(Math.abs(sx)>1e-5&&ok(u.x+sx,u.z)){u.x+=sx;u.vz*=.5}else if(Math.abs(sz)>1e-5&&ok(u.x,u.z+sz)){u.z+=sz;u.vx*=.5}else{u.vx*=.3;u.vz*=.3}
  u.mvd=true;return false}
// walk a planned route to a point (planned again if the point moves, or the walker is held up)
function bdGoTo(H,u,x,z,dt,spd){if(!u.path||!u.pd||Math.hypot(u.pd[0]-x,u.pd[1]-z)>.6){u.path=bdPath(H,u.x,u.z,x,z)||[[x,z]];u.pd=[x,z];u.mvT=W.t;u.mvX=u.x;u.mvZ=u.z}if(!u.path.length)return true;const w=u.path[0],last=u.path.length===1;
  if(Math.hypot(w[0]-u.x,w[1]-u.z)<(last?.18:.45)||!last&&Math.hypot(w[0]-u.x,w[1]-u.z)<BD_NAV.cut&&bdNavLine(bdNav(H),u.x,u.z,u.path[1][0],u.path[1][1])){u.path.shift();u.mvT=W.t;u.mvX=u.x;u.mvZ=u.z;if(!u.path.length){u.vx=(u.vx||0)*.3;u.vz=(u.vz||0)*.3;return true}return false}
  bdWalk(H,u,w[0],w[1],spd,dt,!last);if(W.t-u.mvT>1.6){if(Math.hypot(u.x-u.mvX,u.z-u.mvZ)<.25){u.pd=null;u.stuck=(u.stuck||0)+1;if(u.stuck>3){u.stuck=0;u.path=[];return true}}else u.stuck=0;u.mvT=W.t;u.mvX=u.x;u.mvZ=u.z}return false}
// after a unit has moved: its facing eases round (toward what it is aiming at, else the way it is going), and its stride keeps step with the ground it covered
function bdGait(u,n,dt,aimYaw){const mv=Math.hypot(u.x-(u.gx===undefined?u.x:u.gx),u.z-(u.gz===undefined?u.z:u.gz)),sp=dt>0?mv/dt:0;u.gx=u.x;u.gz=u.z;u.sp=(u.sp||0)+(sp-(u.sp||0))*Math.min(1,dt*10);
  if(u.k!=='robot'){const want=aimYaw!==null&&aimYaw!==undefined?aimYaw:u.sp>.4&&Math.hypot(u.vx||0,u.vz||0)>.3?Math.atan2(u.vx,u.vz):u.gy===undefined?u.yaw:u.gy;let dy=want-(u.gy===undefined?u.yaw:u.gy);while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;u.gy=(u.gy===undefined?u.yaw:u.gy)+clamp(dy,-BD_NAV.turn*dt,BD_NAV.turn*dt);u.yaw=u.gy}
  if(n){n.wph=(n.wph||0)+mv*BD_NAV.stride;n.x=u.x;n.z=u.z;n.yaw=u.yaw}else u.wph=(u.wph||0)+mv*3;return u.sp>.35}
// one step of the drill. True while the unit is out of cover and may fire (or has no cover to use).
function bdCoverStep(H,u,K,room,th,dt,team){const t=W.t;let cv=u.cv;
  if(!cv){u.crouch=0;u.pose=null;if(u.noCov||t<(u.cvT||0))return true;u.cvT=t+1.2;cv=u.cv=bdCoverPick(H,u,room,th,team,u.cvSkip);if(!cv)return true}
  if(cv.st==='go'){u.crouch=0;u.pose='walk';if(bdGoTo(H,u,cv.p.x,cv.p.z,dt,K.spd*(u.flank?1.5:1))){cv.st='hide';cv.ex=0;cv.until=t+K.hideT*(.3+Math.random()*.5)}else if(t-cv.t0>7){u.cv=null;u.cvT=t+2}return false}
  if(cv.st==='hide'){bdWalk(H,u,cv.p.x,cv.p.z,3,dt);u.crouch=cv.low?1:0;u.pose=cv.low?'crouch':'idle';
    if(bdLOS(H,[cv.p.x,bdFY0(H,cv.p.x,cv.p.z)+(cv.low?.8:1.5),cv.p.z],th)){cv.ex=(cv.ex||0)+dt;if(cv.ex>BRD.g.exposed){u.cvSkip=cv.p.c;u.cv=null;u.cvT=t+.3;u.crouch=0;u.pose=null;return true}}else cv.ex=0;
    if(t>cv.until){cv.st='peek';cv.pt=t;u.burst=K.burst;u.burstDone=false;u.nextShot=Math.max(u.nextShot||0,t+K.peekT)}return false}
  u.crouch=0;u.pose='aim';const at=bdWalk(H,u,cv.q.x,cv.q.z,3,dt);
  if(u.burstDone||t-cv.pt>K.peekT+K.burst/K.rof+2.5){u.burstDone=false;cv.n++;if(cv.n>=(u.flank?1:u.sup?99:K.relocate)){u.cvSkip=cv.p.c;u.cv=null;u.cvT=t+.2}else{cv.st='hide';cv.ex=0;cv.until=t+K.hideT*(u.sup?.35:1)*(.6+Math.random()*.8)}return false}
  return at||cv.low}
function bdFoeTick(H,f,dt){const B=H.bd,rb=f.k==='robot',G0=rb?(f.emp?BRD.emp:BRD.r):BRD.g,n=f.n,t=W.t;if(f.dead){if(n)n.fall=clamp((t-f.deadT)/.5,0,1);return}if(f.off)return;if(f.emp&&!(f.turned>t)&&!bdEmpManned(f)){f.tg=null;return}
  if(bdReactTick(H,f,dt))return;
  if(f.noCov===undefined)f.noCov=rb||Math.random()<G0.noCov;
  if(t<(f.stunT||0)){f.tg=null;f.pickT=f.stunT;if(n){if(n.fig)n.fig.act='blinded';n.x=f.x;n.z=f.z;n.yaw=f.yaw}f.crouch=0;f.h=G0.h;return}
  if(f.callT&&t>f.callT){f.callT=0;f.called=true;if(f.seen)for(const o of B.foes)if(o!==f&&!o.dead&&!o.off&&o.room===f.room&&!o.seen){o.seen=true;o.alertT=Math.min(o.alertT,t+BRD.g.react);o.burst=BRD.g.burst;o.lost=t+BRD.stir.wary;o.thr=f.thr;o.called=true}}
  const up=[f.x,f.y+(rb?1.5:1.45),f.z];
  if(rb&&f.turned>t){if(t>(f.pickT||0)){f.pickT=t+.4;let b=null,bd=G0.see;for(const o of B.foes){if(o===f||o.dead||o.off||o.k==='robot')continue;const d=Math.hypot(o.x-f.x,o.z-f.z);if(d<bd&&bdLOS(H,up,[o.x,o.y+1.2,o.z])){bd=d;b=o}}f.tt=b}
    const o=f.tt;if(o&&!o.dead){const to=Math.atan2(o.x-f.x,o.z-f.z);let dy=to-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;f.yaw+=clamp(dy,-G0.turn*dt,G0.turn*dt);
      if(Math.abs(dy)<.3&&t>f.nextShot){const hit=Math.random()<G0.acc;B.fx.push({src:f,sh:1.5,a:up,b:[o.x,o.y+1.2,o.z],t,c:[.5,1,.6]});bdSnd('robotFire',bdVol(f.x,f.z));if(hit)bdHurtFoe(H,o,G0.dmg);f.burst=(f.burst||G0.burst)-1;f.nextShot=t+(f.burst>0?1/G0.rof:G0.rest);if(f.burst<=0)f.burst=G0.burst}}return}
  // who it shoots at: you, or one of your soldiers it can see (looked at afresh a few times a second; a guard down behind
  // a crate still knows where you were)
  if(t>(f.pickT||0)){f.pickT=t+.4;const prev=f.tg;f.tg=null;const C=[],e=bdEye(H),dx=e[0]-f.x,dz=e[2]-f.z,d=Math.hypot(dx,dz);let dy=Math.atan2(dx,dz)-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
    const dis=!rb&&!B.blown&&bdHas(B,'disguise');if(!B.down&&d<(dis?Math.min(G0.see,BRD.util.disguise.near):G0.see)&&(f.seen||B.alarm||Math.cos(dy)>G0.fov||d<G0.hear)&&bdSeeAny(H,up,null,1)){C.push({me:1,w:2});if(dis){B.blown=true;bdSay(B,'Your disguise is seen through')}}
    for(const a of B.allies||[])if(!a.dead&&Math.hypot(a.x-f.x,a.z-f.z)<G0.see&&bdSeeAny(H,up,a))C.push({a,w:1});
    for(const a of bdMates(B))if(!a.dead&&Math.hypot(a.x-f.x,a.z-f.z)<G0.see&&bdSeeAny(H,up,a))C.push({a,w:2});
    if(f.emp)for(let i=C.length-1;i>=0;i--){const u=C[i].me?H:C[i].a;if(!bdEmpArc(f,u.x,u.z))C.splice(i,1)}
    // (6 Dec 2026) a guard keeps the one he is fighting while he can still see him, so his cover stays good against him
    {const keep=prev&&C.find(c=>prev.me?c.me:c.a===prev.a);if(keep)f.tg=keep;else if(C.length){let w=0;for(const c of C)w+=c.w;let r=Math.random()*w;for(const c of C){r-=c.w;if(r<=0){f.tg=c;break}}}}}
  const c=f.tg;let pose='idle';f.mvd=false;
  if(c&&!(c.a&&c.a.dead)&&!(c.me&&B.down)){const p=c.me?bdEye(H):[c.a.x,bdHead(c.a),c.a.z],dx=p[0]-f.x,dz=p[2]-f.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz);let dy=to-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
    if(!f.seen||f.alertT>1e8){f.seen=true;f.alertT=t+G0.react;f.burst=G0.burst;if(rb)bdSnd('robotSee',bdVol(f.x,f.z))}f.lost=t;f.thr=p;f.aimY=to;if(rb)f.yaw+=clamp(dy,-G0.turn*dt,G0.turn*dt);if(bdLOS(H,up,p))f.seeT=(f.seeT||0)+dt;else f.seeT=Math.max(0,(f.seeT||0)-dt*.5);
    // in pairs: of the guards awake in a room, every other one keeps your heads down (short rests, stays put) while the rest work round to other cover after each burst
    if(!rb&&t>(f.roleT||0)){f.roleT=t+2;const L=B.foes.filter(o=>o.room===f.room&&!o.dead&&o.k!=='robot'&&o.seen);f.sup=L.indexOf(f)%2===0&&L.length>1;f.flank=!f.sup&&L.length>1;
      // alone and outnumbered: fall back to the next compartment, if its door is open
      if(L.length===1&&!f.fell){let n=B.down?0:(bdRoomAt(H,H.x,H.z)===f.room?1:0);for(const a of B.allies||[])if(!a.dead&&bdRoomAt(H,a.x,a.z)===f.room)n++;if(n>=G0.fallAt){const nx=bdFallTo(H,f.room),R=nx&&H.Pl.rooms[nx];if(R&&bdPath(H,f.x,f.z,(R.x0+R.x1)/2,(R.z0+R.z1)/2)){f.fell=true;f.fall={room:nx,x:(R.x0+R.x1)/2,z:(R.z0+R.z1)/2};f.cv=null;f.crouch=0;f.path=null}}}}
    if(f.fall){const F=f.fall;f.pose='walk';if(bdAllyGo(H,f,F.x,F.z,dt,G0.spd*1.6)||bdRoomAt(H,f.x,f.z)===F.room&&Math.hypot(f.x-F.x,f.z-F.z)<3){f.room=F.room;f.fall=null;f.cv=null;f.cvT=0;f.pose=null}f.h=G0.h;bdGait(f,n,dt,null);if(n&&n.fig)n.fig.act='walk';return}
    const can=t>f.alertT&&(rb||bdCoverStep(H,f,G0,f.room,p,dt,B.foes));pose=f.pose||'aim';const mz=[f.x,f.y+(rb?1.5:1.45),f.z];
    if(rb&&!f.fall&&!f.emp){if(bdLOS(H,up,p)){f.noLos=t;f.path=null}else if(t-(f.noLos||0)>1.5){const R=H.Pl.rooms[f.room];if(R)bdGoTo(H,f,clamp(p[0],R.x0+1.2,R.x1-1.2),clamp(p[2],R.z0+1.5,R.z1-1.5),dt,G0.walk)}}
    if(n&&n.fig)n.fig.aimP=Math.atan2(p[1]-mz[1],Math.max(.5,d));
    {let fy=to-f.yaw;while(fy>Math.PI)fy-=TAU;while(fy<-Math.PI)fy+=TAU;f.faced=Math.abs(fy)<(rb?.3:1.1)}
    const vis=can&&f.faced&&t>f.nextShot?bdVis(H,mz,c.me?null:c.a,c.me?1:0):null;
    if(vis&&vis.pts.length){f.seeT=(f.seeT||0)+0;const part=vis.pts[Math.floor(Math.random()*vis.pts.length)],pp=part.p,pr=Math.min(G0.accMax||1,G0.acc+(G0.accGain||0)*(f.seeT||0))*(c.me&&B.crouch>.5?G0.accCrouch:1)*clamp(1.2-d/G0.accFar*.6,.25,1)*(BRD.seenMin+(1-BRD.seenMin)*vis.frac),hit=Math.random()<pr,o=hit?[0,0,0]:[(Math.random()-.5)*1.4,(Math.random()-.2)*.9,(Math.random()-.5)*1.4];
      f.lastPr=pr;f.lastFrac=vis.frac;B.fx.push({src:f,nn:n,sh:mz[1]-f.y,a:mz,b:[pp[0]+o[0],pp[1]+o[1],pp[2]+o[2]],t,c:rb?[1,.2,.5]:[1,.25,.2]});bdSnd(rb?'robotFire':'foeFire',bdVol(f.x,f.z));f.shotN=(f.shotN||0)+1;if(c.a)c.a.fireT=t;if(hit){const dm=bdHitDmg(G0.dmg,part,vis.frac);f.lastDmg=dm;if(c.me)bdHurtMe(H,dm);else bdHurtAlly(H,c.a,dm)}f.burst--;f.nextShot=t+(f.burst>0?1/G0.rof:G0.rest);
      if(f.burst<=0){f.burst=G0.burst;f.burstDone=true;if(G0.vent){f.bursts=(f.bursts||0)+1;if(f.bursts>=G0.vent){f.bursts=0;f.ventT=t+G0.ventT;f.nextShot=Math.max(f.nextShot,f.ventT)}}
        // no cover to use: now and then a step to one side in the open
        if(!f.cv&&Math.random()<G0.step){const a=to+(Math.random()<.5?1:-1)*Math.PI/2,nx=f.x+Math.sin(a)*1.6,nz=f.z+Math.cos(a)*1.6;if(lrFloorAt(H.Pl,nx,nz,f.y||0)&&lrFreeAt(H,nx,nz,f.y||0)){f.x=nx;f.z=nz}}}}}
  // on the move to another compartment (falling back, or sent by the alarm) with nobody in sight: keep going
  else if(f.fall&&!rb){const F=f.fall;if(bdAllyGo(H,f,F.x,F.z,dt,G0.spd*1.6)||bdRoomAt(H,f.x,f.z)===F.room&&Math.hypot(f.x-F.x,f.z-F.z)<3){f.room=F.room;f.fall=null;f.cv=null;f.cvT=0;f.pose=null}f.h=G0.h;bdGait(f,n,dt,null);if(n&&n.fig)n.fig.act='walk';return}
  else{if(f.seen&&t-(f.lost||0)>4&&!B.alarm){f.seen=false;f.alertT=1e9;f.cv=null;f.crouch=0;f.pose=null}
    // behind cover with nobody in sight: keep the drill going against where you were last seen
    if(f.seen&&!rb&&f.thr){bdCoverStep(H,f,G0,f.room,f.thr,dt,B.foes);pose=f.pose||'aim'}
    // not alerted: at his post, ready and facing the way in (crouched behind a low crate); back to it if he has left it
    else if(!f.seen&&f.inv&&t<f.inv.until){const q=f.inv;if(Math.hypot(f.x-q.x,f.z-q.z)>1.6){f.crouch=0;bdGoTo(H,f,q.x,q.z,dt,G0.spd*.6);pose='walk'}else pose='ready'}
    else if(!f.seen&&f.post){const q=f.post;if(Math.hypot(f.x-q.x,f.z-q.z)>.3){f.crouch=0;bdGoTo(H,f,q.x,q.z,dt,G0.spd*.7);pose='walk'}else{f.crouch=q.low?1:0;pose='ready'}}
    else pose=f.seen?'aim':'idle'}
  f.h=f.crouch?1:G0.h;{const mvg=bdGait(f,n,dt,c&&f.seen&&!rb?f.aimY:!f.seen&&f.post&&Math.hypot(f.x-f.post.x,f.z-f.post.z)<=.3?f.post.yaw:null);if(n&&n.fig){let ac=f.crouch?'crouch':mvg&&pose!=='aim'?'walk':pose==='walk'?'idle':pose;
    // the weapon (Fable's states): raised in the moment between seeing you and the first shot, then aimed and firing; lowered to vent; ready when calm
    if(!rb){if(ac==='aim')ac=t<(f.ventT||0)?'lower':t<f.alertT?'raise':'aimfire';else if(ac==='idle')ac='ready'}n.fig.act=ac}if(!c)f.aimY=null}}
// ---- your drone: it rides at your shoulder, marks what it can see and fires on guards who already know you are there
// Z sends it to scout where you aim (it marks from there, then comes back; Z again recalls it); B toggles weapons free / marking only
// a drone's numbers, its upgrades applied (u: its levels)
function bdDK(k,u){const D=BRD.drones,T=D[k]||D.combat,K=Object.assign({},BRD.drone,T);u=u||{};const L=n=>Math.min(BRD.upg.max,u[n]|0);K.k=k;K.hp=BRD.drone.hp*(1+D.plate*L('plate'));
  if(k==='combat')K.dmg*=1+T.up.dmg.k*L('dmg');else if(k==='shield'){K.wallT*=1+T.up.wall.k*L('wall');K.w+=.3*L('wall')}else if(k==='medic'){K.pool*=1+T.up.heal.k*L('heal');K.rate*=1+T.up.heal.k*L('heal')}
  else if(k==='hacker')K.reach*=1+T.up.reach.k*L('reach');else if(k==='scout'){K.see*=1+T.up.eye.k*L('eye');K.xray*=1+T.up.eye.k*L('eye')}else if(k==='saboteur')K.charges+=T.up.charge.add*L('charge');return K}
function bdDKof(B){const D=B&&B.drone;if(!D)return null;const k=D.k||'combat';return bdDK(k,(bdFoot().dup||{})[k])}
// your drone hands you what it carries (a spare cell, a medkit, a grenade) when you run out, if it is near and online
function bdDGive(H,item){const B=H.bd,D=B.drone;if(!D||D.offT||!B.dst)return false;const i=B.dst.indexOf(item);if(i<0||Math.hypot(D.x-H.x,D.z-H.z)>BRD.drones.hand)return false;B.dst[i]=null;bdSnd('pickup',.6);bdSay(B,`${bdDKof(B).name} hands you ${item==='cell'?'a spare cell':item==='medkit'?'a medkit':'a grenade'}`);return true}
// a door or console near where you aim, within reach
function bdAimStation(H,reach,ok){const p=bdAimPoint(H);return(H.st||[]).find(s=>ok(s)&&Math.hypot(s.x-p.x,s.z-p.z)<2.6&&Math.hypot(s.x-H.x,s.z-H.z)<reach)}
// Z: the drone's own work (scouting where you aim if it has none to do there; Z again recalls it); B: hold fire (combat), the lure (saboteur)
function bdDroneKey(H,c){const B=H.bd,D=B.drone;if(!D||B.down)return;if(D.offT){bdSay(B,'Drone offline');return}const k=D.k||'combat',K=bdDKof(B),t=W.t;
  if(c==='KeyB'){if(k==='combat'){D.free=!D.free;bdSnd('order');bdSay(B,'Drone: '+(D.free?'weapons free':'marking only, holding fire'))}else if(k==='saboteur')bdLure(H);else bdSay(B,`${K.name} has nothing on B`);return}
  if(k==='shield'){if(B.wall&&t<B.wall.until){B.wall=null;B.wallCd=t+K.cd*.5;bdSnd('droneWhir');bdSay(B,`${K.name}: wall down`);return}if(t<(B.wallCd||0)){bdSay(B,`${K.name}: recharging, ${Math.ceil(B.wallCd-t)} s`);return}
    const p=bdAimPoint(H),dx=p.x-H.x,dz=p.z-H.z,d=Math.hypot(dx,dz);if(d<1.2){bdSay(B,`${K.name}: aim where the wall should stand`);return}const r=Math.min(d,K.reach),x=H.x+dx/d*r,z=H.z+dz/d*r;
    B.wall={x,z,y:bdFY(H,x,z,H.y||0),nx:dx/d,nz:dz/d,hw:K.w/2,h:K.h,until:t+K.wallT};B.wallCd=t+K.wallT+K.cd;bdSnd('door',.4);bdSay(B,`${K.name}: wall up for ${Math.round(K.wallT)} s`);return}
  if(k==='hacker'&&H.gates){const rb=B.foes.find(f=>f.k==='robot'&&!f.dead&&!f.off&&!(f.turned>t)&&Math.hypot(f.x-bdAimPoint(H).x,f.z-bdAimPoint(H).z)<3.5&&Math.hypot(f.x-H.x,f.z-H.z)<K.reach);
    if(rb){D.chan={f:rb,until:t+K.chan};bdSnd('hackKey');bdSay(B,`${K.name}: into the robot's head (${K.chan} s)`);return}
    const st=bdAimStation(H,K.reach,s=>s.sec&&!H.secDone||s.gate&&bdGK(H,s.gate)!=='bulk'&&H.gates[s.gate]&&!H.gates[s.gate].open&&(!H.gates[s.gate].sealed||H.gates[s.gate].ld));
    if(st){const what=st.sec?'sec':st.gate,M=H.mis||{tier:0},tier=Math.min(2,(M.tier||0)+(what!=='sec'&&bdGK(H,what)==='lock'?0:1));if(!H.hack||H.hack.what!==what)bdHackStart(H,what,tier);else lrPanel('hack');bdSay(B,`${K.name}: hacking it from here`);return}}
  if(k==='saboteur'&&H.gates){const st=bdAimStation(H,K.reach,s=>s.gate&&H.gates[s.gate]&&!H.gates[s.gate].open);
    if(st){if(D.charges<=0){bdSay(B,`${K.name}: no charges left`);return}if(B.charge||D.plant){bdSay(B,`${K.name}: one charge at a time`);return}D.plant={id:st.gate,x:st.a[0],z:st.a[1],until:t+K.plant};bdSnd('droneWhir');bdSay(B,`${K.name}: planting a charge on the door`);return}}
  if(D.scout){D.scout=null;bdSnd('droneWhir');bdSay(B,'Drone: recalled')}else{const p=bdAimPoint(H);D.scout={x:p.x,z:p.z,until:t+(K.scoutT||BRD.drone.scoutT)};bdSnd('droneWhir');bdSay(B,'Drone: scouting where you aimed')}}
// the saboteur's lure: guards who do not know you, near it, go to look where it is (BRD.drones.saboteur)
function bdLure(H){const B=H.bd,D=B.drone,K=bdDKof(B),t=W.t;if(t<(D.lureCd||0)){bdSay(B,`${K.name}: lure ready in ${Math.ceil(D.lureCd-t)} s`);return}D.lureCd=t+K.lureCd;bdSnd('droneScan');let n=0;
  for(const f of B.foes){if(f.dead||f.off||f.seen||f.k==='robot')continue;if(Math.hypot(f.x-D.x,f.z-D.z)>K.lureR)continue;if(bdRoomAt(H,f.x,f.z)!==bdRoomAt(H,D.x,D.z)&&!bdLOS(H,[f.x,(f.y||0)+1.5,f.z],[D.x,D.y,D.z]))continue;f.inv={x:D.x+(Math.random()-.5)*1.5,z:D.z+(Math.random()-.5)*1.5,until:t+K.lureT};f.zz=false;n++}
  bdSay(B,n?`${K.name}: ${n} guard${n===1?'':'s'} coming to look`:`${K.name}: nobody near enough to hear it`)}
function bdDroneTick(H,dt){const B=H.bd,D=B.drone,t=W.t;if(!D)return;const k=D.k||'combat',K=bdDKof(B);if(D.offT){if(t<D.offT){D.mode='offline';D.y=Math.max(bdFY0(H,D.x,D.z)+.25,D.y-dt*3);D.vx=D.vz=0;return}D.offT=0;D.hp=K.hp}
  let tx=H.x-Math.cos(H.yaw)*1.5+Math.sin(H.yaw)*2.6,tz=H.z+Math.sin(H.yaw)*1.5+Math.cos(H.yaw)*2.6;if(!lrFloorAt(H.Pl,tx,tz,H.y)){tx=H.x-Math.cos(H.yaw)*.9+Math.sin(H.yaw)*1.2;tz=H.z+Math.sin(H.yaw)*.9+Math.cos(H.yaw)*1.2}if(!lrFloorAt(H.Pl,tx,tz,H.y)){tx=H.x;tz=H.z}
  if(D.scout){if(t>D.scout.until)D.scout=null;else{tx=D.scout.x;tz=D.scout.z}}
  // its own work takes it away from your shoulder: the wall it holds, the door it plants on, the robot it hacks
  if(B.wall&&t<B.wall.until){tx=B.wall.x-B.wall.nx*.6;tz=B.wall.z-B.wall.nz*.6}else if(B.wall)B.wall=null;
  if(D.plant){const P=D.plant;if(!H.gates||H.gates[P.id].open){D.plant=null}else{tx=P.x;tz=P.z;if(t>=P.until&&Math.hypot(D.x-P.x,D.z-P.z)<1.8){D.plant=null;D.charges--;B.charge={id:P.id,t:t+BRD.util.breach.fuse,x:P.x,z:P.z};bdSnd('nade');bdSay(B,`${K.name}: charge set, stand clear`)}else if(t>=P.until)P.until=t+.3}}
  if(D.chan){const C=D.chan,f=C.f;if(f.dead||f.off){D.chan=null}else{tx=f.x+1.2;tz=f.z+1.2;if(t>=C.until){D.chan=null;f.turned=t+K.turnT;f.seen=true;f.tt=null;f.pickT=0;bdSnd('hackOk');bdSay(B,`${K.name}: the robot is ours for ${Math.round(K.turnT)} s`)}}}
  // a soft spring to its place: it eases off, glides, and leans into its turns (the lean is drawn from its acceleration)
  {const ax=(tx-D.x)*9-D.vx*5.2,az=(tz-D.z)*9-D.vz*5.2;D.ax=ax;D.az=az;D.vx+=ax*dt;D.vz+=az*dt;const sp=Math.hypot(D.vx,D.vz),mx=D.scout?7:9;if(sp>mx){D.vx*=mx/sp;D.vz*=mx/sp}D.x+=D.vx*dt;D.z+=D.vz*dt;D.y+=(bdFY0(H,D.x,D.z)+K.h+.07*Math.sin(t*2.1)-D.y)*Math.min(1,dt*4)}
  if(!D.scout&&!D.plant&&!D.chan&&!B.wall&&Math.hypot(D.x-H.x,D.z-H.z)>14){D.x=tx;D.z=tz;D.vx=D.vz=0}
  if(Math.hypot(tx-D.x,tz-D.z)>3&&t>(D.whT||0)){D.whT=t+4;bdSnd('droneWhir')}
  // the medic: brings you back up once, a moment after you go down
  if(k==='medic'&&B.down&&!D.revived){if(!D.revT)D.revT=t+K.revT;else if(t>=D.revT){D.revT=0;D.revived=true;B.down=false;B.hp=K.revHp;B.lastHurt=t;bdSnd('med');bdSay(B,`${K.name} brought you back up (once a boarding)`)}}
  if(B.down)return;
  let tg=null,bd=K.see,mk=0;for(const f of B.foes){if(f.dead)continue;const d=Math.hypot(f.x-D.x,f.z-D.z);if(d>K.see)continue;const thru=k==='scout'&&d<K.xray;if(!thru&&!bdLOS(H,[D.x,D.y,D.z],[f.x,f.y+(f.crouch?.8:1.3),f.z]))continue;if(f.mark===undefined&&t>(D.scT||0)){D.scT=t+2.5;bdSnd('droneScan')}f.mark=t;if(k==='scout'&&f.key)f.kmark=t;mk++;if(k==='combat'&&D.free&&!f.off&&f.seen&&!(f.turned>t)&&d<bd){bd=d;tg=f}}
  if(k==='scout'&&B.drop&&Math.hypot(B.drop.x-D.x,B.drop.z-D.z)<K.see)B.dropMark=t;
  // the medic's pool: you first (once nobody has shot at you for a moment), then the most hurt of your soldiers near it
  D.heal=null;if(k==='medic'&&D.pool>0){if(B.hp<BRD.hp&&t-B.lastHurt>K.calm){const h=Math.min(K.rate*dt,D.pool,BRD.hp-B.hp);B.hp+=h;D.pool-=h;D.heal='you'}
    else{let w=null,wr=1;for(const a of B.allies||[]){if(a.dead||a.hp>=BRD.ally.hp||t-(a.fireT||-99)<K.calm||Math.hypot(a.x-D.x,a.z-D.z)>K.reach)continue;const r=a.hp/BRD.ally.hp;if(r<wr){wr=r;w=a}}if(w){const h=Math.min(K.rate*dt,D.pool,BRD.ally.hp-w.hp);w.hp+=h;D.pool-=h;D.heal='soldier';tx=w.x;tz=w.z}}}
  D.mode=tg?'attacking':D.plant?'planting':D.chan?'hacking':B.wall?'holding the wall':D.heal?'healing '+D.heal:D.scout?'scouting':mk?'marking':'following';
  if(tg&&t>D.next){D.next=t+1/K.rof;const hit=Math.random()<K.acc;B.fx.push({w:.016,src:D,sh:0,a:[D.x,D.y,D.z],b:[tg.x+(hit?0:(Math.random()-.5)),tg.y+1.2,tg.z+(hit?0:(Math.random()-.5))],t,c:[.5,1,.7]});bdSnd('droneFire',bdVol(D.x,D.z));if(hit)bdHurtFoe(H,tg,K.dmg)}}
function bdDroneStyle(){return bdDroneStyle.S||(bdDroneStyle.S=Object.assign({},IW_SETS.company,{key:'company',acc:[.95,.64,.1]}))}
// ---- each frame
function bdTick(H){const B=H.bd;if(!B)return;const t=W.t,dt=clamp(t-B.t,0,.1);B.t=t;const K=H.keys||{};
  if(!B.tipD){B.tipD=1;try{if(!localStorage.getItem('dgplanetfall.bdtip1')){localStorage.setItem('dgplanetfall.bdtip1','1');B.tip='You carry '+BRD.gren.stack+' '+BRD.gren.names[B.gsel].toLowerCase()+' grenades: hold V to aim the throw, let go to throw. The type is picked before you board.';B.tipT=t+12}}catch(e){}}
  if(B.tipD===1&&B.drone&&!(t<(B.tipT||0))){B.tipD=2;try{if(!localStorage.getItem('dgplanetfall.bdtip2')){localStorage.setItem('dgplanetfall.bdtip2','1');B.tip='Your drone (bottom right) marks what it sees and fires on alerted guards. Z sends it to scout where you aim; B holds its fire.';B.tipT=t+12}}catch(e){}}
  // stance: crouch and lean move the eye
  const cr=!B.down&&(K.KeyC||K.ControlLeft)?1:0,ln=B.down?0:(K.KeyE?1:0)-(K.KeyQ?1:0);B.crouch+=clamp(cr-B.crouch,-dt*7,dt*7);B.lean+=clamp(ln-B.lean,-dt*9,dt*9);
  {const le=B.lean*B.lean*(3-2*Math.abs(B.lean))*Math.sign(B.lean);let lx=le*BRD.leanX;const rx=-Math.cos(H.yaw),rz=Math.sin(H.yaw);
    // don't lean the eye through a wall
    {const ey=1.6+B.crouch*BRD.crouchEye;for(let i=0;i<6&&lx!==0&&(bdBlockedW(H,H.x+rx*lx*1.3,ey,H.z+rz*lx*1.3)||bdBlockedW(H,H.x+rx*lx*.65,ey,H.z+rz*lx*.65));i++)lx*=.7;if(Math.abs(lx)<.04)lx=0}
    H.ex=rx*lx;H.ez=rz*lx;H.ey=B.crouch*BRD.crouchEye-(B.down?clamp((t-B.downT)/.6,0,1)*1.2:0);H.roll=-le*BRD.leanRoll;H.spd=B.down?0:(1-(1-BRD.crouchSpd)*B.crouch)*(1-(1-BRD.leanSpd)*Math.abs(B.lean))*(B.dragK||1)}
  // holstered (Y): the carbine goes down and away over a third of a second; no firing; a slightly freer stride
  B.holA+=clamp((B.hol?1:0)-B.holA,-dt*3.2,dt*3.2);H.spd*=(1+BRD.holsterSpd*B.holA)*(B.aspd||1);
  // a blast near you: the view is shoved (a roll and a dip), close in you are thrown back and stumble
  {const KB=BRD.blast;if(B.shoveT&&t-B.shoveT<.6){const u=(t-B.shoveT)/.6,k=Math.sin(Math.PI*Math.min(1,u*2.5))*(1-u)*B.shoveK;H.roll+=k*KB.shove*2*Math.sin(B.shoveDir-H.yaw+Math.PI/2);H.ey-=k*.12}
    if(B.kvx||B.kvz){const nx=H.x+B.kvx*dt,nz=H.z+B.kvz*dt;if(lrFloorAt(H.Pl,nx,nz,H.y)&&lrFreeAt(H,nx,nz,H.y)){H.x=nx;H.z=nz}else B.kvx=B.kvz=0;const fr=Math.max(0,1-KB.fric*dt);B.kvx*=fr;B.kvz*=fr;if(Math.hypot(B.kvx,B.kvz)<.05)B.kvx=B.kvz=0}
    if(t<(B.stumT||0))H.spd*=KB.stumbleSpd}
  // the carbine
  const W0=bdW(B);if(B.swap>0){B.swap-=dt;if(B.swap<=0){B.swap=0;B.heat=0;B.lock=0;bdSnd('swapIn')}}
  else if(B.lock>0){B.lock-=dt;B.heat=BRD.heatMax*clamp(B.lock/W0.overheatT,0,1);if(B.lock<=0){B.lock=0;B.heat=0}}
  else{if(B.trig&&!B.hol&&B.holA<.15&&!B.cut&&!B.down&&!H.panel&&B.medT<=0&&B.cook<0&&t-B.lastShot>=1/W0.rof)bdShoot(H);if(t-B.lastShot>W0.ventWait){if(!B.vented&&B.heat>BRD.heatMax*.25){B.vented=true;bdSnd('vent')}B.heat=Math.max(0,B.heat-W0.vent*dt)}}
  B.kick=Math.max(0,B.kick-dt*9);
  if(B.medT>0){B.medT-=dt;if(B.medT<=0){B.medT=0;B.hp=Math.min(BRD.hp,B.hp+BRD.medHeal)}}
  {const sm=B.shieldMax===undefined?BRD.shield:B.shieldMax;if(!B.down&&t-B.lastHurt>BRD.shieldWait&&B.shield<sm)B.shield=Math.min(sm,B.shield+BRD.shieldRegen*dt)}
  B.units=B.foes.concat(B.allies||[],[{x:H.x,z:H.z}]);if(H.mirror){try{bdcMirrorTick(H,dt)}catch(e){lrErr(e)}}else{if(H.mis&&t>(B.wakeT||0)){B.wakeT=t+.5;try{bdWake(H)}catch(e){}}for(const f of B.foes)if(!f.zz)bdFoeTick(H,f,dt);bdNadeTick(H);if(B.allies)bdAllyTick(H,dt);bdDroneTick(H,dt);bdTurretTick(H)}
  B.fx=B.fx.filter(q=>t-q.t<BRD.beamT);
  if(H.site.def.bdTick)H.site.def.bdTick(H,dt)}
// U: the card cloner (beside the officer while he has not noticed you), else the turret, set down where you aim
function bdUtilKey(H){const B=H.bd,U=BRD.util,t=W.t;if(B.down)return;
  if(bdHas(B,'cloner')&&!B.key){const f=B.foes.find(f=>f.key&&!f.dead&&Math.hypot(f.x-H.x,f.z-H.z)<U.cloner.reach);if(f){if(f.seen){bdSay(B,'He has seen you: no cloning his card now');return}B.key=true;bdSnd('hackOk');bdSay(B,'Card cloned: you have the officer\'s key');return}if(!bdHas(B,'turret')){bdSay(B,'Card cloner: get within '+U.cloner.reach+' m of the officer, unnoticed');return}}
  if(bdHas(B,'turret')){if(B.turrets<=0){bdSay(B,'No turret left');return}const p=bdAimPoint(H),d=Math.hypot(p.x-H.x,p.z-H.z),k=d>U.turret.reach?U.turret.reach/d:1;B.turrets--;B.turret={x:H.x+(p.x-H.x)*k,z:H.z+(p.z-H.z)*k,y:0,yaw:H.yaw,until:t+U.turret.life,next:t+.6};bdSnd('door',.5);bdSay(B,'Turret down');return}
  bdSay(B,'Nothing in your utility slots to use here')}
function bdTurretTick(H){const B=H.bd,T=B.turret,K=BRD.util.turret,t=W.t;if(!T)return;if(t>T.until){B.turret=null;bdSay(B,'The turret has run down');return}let tg=null,bd=K.see;for(const f of B.foes){if(f.dead||f.off)continue;const d=Math.hypot(f.x-T.x,f.z-T.z);if(d<bd&&bdLOS(H,[T.x,bdFY0(H,T.x,T.z)+.9,T.z],[f.x,f.y+(f.crouch?.8:1.2),f.z])){bd=d;tg=f}}
  if(!tg)return;T.yaw=Math.atan2(tg.x-T.x,tg.z-T.z);if(t<T.next)return;T.next=t+1/K.rof;const hit=Math.random()<K.acc;B.fx.push({w:.02,src:T,sh:.9,a:[T.x,bdFY0(H,T.x,T.z)+.9,T.z],b:[tg.x+(hit?0:(Math.random()-.5)),tg.y+1.1,tg.z+(hit?0:(Math.random()-.5))],t,c:[.5,.9,1]});bdSnd('allyFire',bdVol(T.x,T.z));if(hit)bdHurtFoe(H,tg,K.dmg)}
function bdTurretMesh(){const key='bd_turret';if(MESH[key])return MESH[key];const g=new GB(),D=[.1,.11,.13],M=[.5,.53,.58],C=[.3,.9,1];for(let i=0;i<3;i++){const a=i/3*TAU;g.set(Math.cos(a)*.22,.2,Math.sin(a)*.22,qMul(cvRy(-a),qAxis(0,0,1,.55,q0()),q0())).box(.05,.5,.05,D)}
  g.set(0,.48,0).cyl(.07,.1,.2,8,D);g.set(0,.72,0).box(.26,.2,.3,M);g.set(0,.72,.3,cvRx(Math.PI/2)).cyl(.03,.03,.34,8,D);g.set(0,.72,.47,cvRx(Math.PI/2)).cyl(.04,.04,.03,8,C,.8);g.set(0,.84,-.05).box(.1,.04,.12,D);g.set(.135,.74,.05).box(.01,.06,.12,C,.8);g.set(-.135,.74,.05).box(.01,.06,.12,C,.8);g.T=null;return MESH[key]=g.upload()}
function bdTorch(H){const B=H.bd,s=lrNear();if(B.down||!H.gates)return;if(B.charges>0&&!B.charge&&s&&s.gate&&!H.gates[s.gate].open){B.charges--;B.charge={id:s.gate,t:W.t+BRD.util.breach.fuse,x:s.a[0],z:s.a[1]};bdSnd('nade');bdSay(B,'Breaching charge set: stand clear');return}if(B.cut){B.cut=null;bdSay(B,'Torch off');return}if(!s||!s.gate||H.gates[s.gate].open){bdSay(B,'The torch cuts doors: stand at a door lock');return}const D=H.Pl.doors.find(d=>d.gate===s.gate),g=H.gates[s.gate],K=BRD.torch,P=(g.sealed||K.heavy[bdGK(H,s.gate)]?K.frame:K.lock),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  B.cut={id:s.gate,t:0,d:0,P,L,len:L[L.length-1],D,x:s.a[0],z:s.a[1],ns:D.ax==='n'||D.ax==='s',sd:(D.ax==='n'||D.ax==='s')?Math.sign(H.z-D.z)||1:Math.sign(H.x-D.x)||1};bdSay(B,'Torch lit: hold fire and trace the marked line (T puts it out)')}
// a point of the cut line, d metres along it, as [u across the door, v up it]; and where your aim meets the door
function bdCutAt(c,d){d=clamp(d,0,c.len);let i=1;while(i<c.L.length-1&&c.L[i]<d)i++;const k=(d-c.L[i-1])/Math.max(1e-6,c.L[i]-c.L[i-1]);return[c.P[i-1][0]+(c.P[i][0]-c.P[i-1][0])*k,c.P[i-1][1]+(c.P[i][1]-c.P[i-1][1])*k]}
function bdCutAim(H,c){const e=bdEye(H),d=bdAim(H),D=c.D,f=c.ns?D.z+c.sd*.12:D.x+c.sd*.12,den=c.ns?d[2]:d[0];if(Math.abs(den)<1e-4)return null;const u=(f-(c.ns?e[2]:e[0]))/den;if(u<=0||u>6)return null;return[(c.ns?e[0]+d[0]*u-D.x:e[2]+d[2]*u-D.z),e[1]+d[1]*u-D.y]}
function bdKey(H,c){const B=H.bd;const dg=/^(Digit|Numpad)([1-7])$/.exec(c);if(B.allies&&B.allies.length&&!B.down){if(dg){bdOrder(H,BRD.ord.keys[+dg[2]-1]);return}if(c==='Tab'){B.sel=B.sel+1>=B.teams.length?-1:B.sel+1;bdSnd('order');bdSay(B,'Orders go to: '+(B.sel<0?(B.teams.length>2?'all teams':'both teams'):BRD.ord.teams[B.sel].toLowerCase()));return}if(c==='KeyG'){bdGo(H);return}}if(c==='KeyN'){bdCall(H);return}if(c==='KeyY'){if(!B.down){B.hol=!B.hol;B.trig=false;bdSnd(B.hol?'swapOut':'swapIn',.6);bdSay(B,B.hol?'Weapon holstered':'Weapon drawn')}return}if(c==='KeyJ'&&typeof wkJournalKey==='function'){wkJournalKey(H);return}if(c==='KeyU'){bdUtilKey(H);return}if(c==='KeyT'){bdTorch(H);return}if(c==='KeyZ'||c==='KeyB'){bdDroneKey(H,c);return}if(c==='KeyR')bdSwap(H);else if(c==='KeyH')bdMed(H);else if(c==='KeyF'||c==='Enter'){const s=lrNear();if(s&&!B.down)lrUseS(s)}else if(c==='Escape'&&H.site.def.bdEsc)H.site.def.bdEsc(H)}
addEventListener('mouseup',ev=>{const H=LR;if(H&&H.bd&&ev.button===0)H.bd.trig=false;if(H&&H.bd&&ev.button===1)H.keys.MouseMid=false},true);
addEventListener('blur',()=>{if(LR&&LR.bd)LR.bd.trig=false});addEventListener('contextmenu',ev=>{if(LR&&LR.bd)ev.preventDefault()},true);
// ---- the view model: the carbine and your arms, drawn last over the room; the beams
// (user, 5 Dec 2026: "arm and gun too boxy, make them look sleeker") every part of the carbine is a side profile pushed out
// to a width with its edges bevelled, so nothing reads as a plain box; the arms are tapered round sleeves with a plate and a
// cuff, the gloves round with fingers wrapped round the grip. z is ahead, y up, x across.
function bdExt(g,P,w,b,col,em){let cz=0,cy=0;for(const p of P){cz+=p[0];cy+=p[1]}cz/=P.length;cy/=P.length;const n=P.length,h=w/2,hi=h-b,k=1-b*2.2/Math.max(.02,Math.hypot(P[0][0]-cz,P[0][1]-cy)),I=P.map(p=>[cz+(p[0]-cz)*Math.max(.5,k),cy+(p[1]-cy)*Math.max(.5,k)]),C=[0,cy,cz];
  for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],ia=I[i],ic=I[(i+1)%n];g.quad([-hi,a[1],a[0]],[hi,a[1],a[0]],[hi,c[1],c[0]],[-hi,c[1],c[0]],col,em,C);
    for(const sd of[-1,1]){g.quad([sd*hi,a[1],a[0]],[sd*hi,c[1],c[0]],[sd*h,ic[1],ic[0]],[sd*h,ia[1],ia[0]],col,em,C);g.tri([sd*h,cy,cz],[sd*h,ia[1],ia[0]],[sd*h,ic[1],ic[0]],col,em,C)}}return g}
// grenades: muted, chunky and eight-sided, each told apart by its shape and by a band, a core or a small light (never a
// whole bright body): frag a squat octagon; EMP a canister wound with glowing coils; stun a pierced six-sided canister with
// a lit core; gas a tall banded canister with a valve. Every one has the same grey fuse head, spoon and ring.
function bdGrenMesh(k){const key='bd_gren_'+k;if(MESH[key])return MESH[key];const g=new GB(),OL=[.3,.33,.22],GM=[.22,.24,.27],GR=[.5,.52,.55],DK=[.06,.06,.07];let top=.05;
  if(k==='frag'){g.set(0,0,0).cyl(.05,.05,.05,8,OL);g.set(0,.035,0).cyl(.05,.034,.02,8,OL);g.set(0,-.035,0).cyl(.034,.05,.02,8,OL);g.set(0,0,0).cyl(.052,.052,.008,8,DK);g.set(.046,.012,0).box(.006,.012,.012,[1,.3,.2],1);top=.045}
  else if(k==='emp'){g.set(0,0,0).cyl(.04,.04,.12,8,GM);for(const y of[-.035,0,.035])g.set(0,y,0).cyl(.044,.044,.012,8,[.3,.8,1],1,false);g.set(0,.062,0).cyl(.043,.04,.008,8,GR);g.set(0,-.062,0).cyl(.04,.043,.008,8,GR);top=.066}
  else if(k==='stun'){g.set(0,0,0).cyl(.03,.03,.118,6,[.5,.8,1],.9);for(let i=0;i<6;i++){const a=i/6*TAU+TAU/12,q=qAxis(0,1,0,-a,{x:0,y:0,z:0,w:1});for(const y of[-.045,-.015,.015,.045])g.set(Math.cos(a)*.037,y,Math.sin(a)*.037,q).box(.006,.012,.04,[.34,.36,.3])}for(const y of[-.03,0,.03])g.set(0,y,0).cyl(.041,.041,.008,6,[.34,.36,.3],0,false);g.set(0,.064,0).cyl(.042,.042,.014,6,GR);g.set(0,-.064,0).cyl(.042,.042,.014,6,GR);top=.071}
  else{g.set(0,0,0).cyl(.038,.038,.14,8,OL);g.set(0,-.02,0).cyl(.0395,.0395,.024,8,[.55,.8,.35],.35,false);g.set(0,.072,0).cyl(.04,.036,.008,8,GR);g.set(0,-.072,0).cyl(.036,.04,.008,8,GR);g.set(0,.095,0).cyl(.012,.012,.03,6,GR);g.set(0,.11,0).box(.05,.008,.012,GR);g.set(.034,.04,0).box(.006,.012,.012,[.6,1,.4],1);top=.076}
  // the fuse head, the spoon down the side, the ring
  if(k!=='gas'){g.set(0,top+.012,0).cyl(.02,.024,.024,8,GR);g.set(0,top+.03,0).box(.03,.012,.03,GR);g.set(-.03,top+.022,0,qAxis(0,0,1,-.5,{x:0,y:0,z:0,w:1})).box(.045,.006,.02,GR);g.set(-.052,top-.03,0,qAxis(0,0,1,.12,{x:0,y:0,z:0,w:1})).box(.006,.085,.018,GR);g.set(.03,top+.03,0,qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1})).torus(.014,.003,8,4,GR)}
  g.T=null;return MESH[key]=g.upload()}
function bdGunMesh(k){const key='bd_gun2_'+k;if(MESH[key])return MESH[key];const g=new GB(),D=[.1,.11,.135],M=[.62,.64,.68],M2=[.3,.32,.37],A=[.95,.6,.15],C=[.35,.9,1],rx=cvRx(Math.PI/2),rz=qAxis(0,0,1,Math.PI/2,{x:0,y:0,z:0,w:1});
  if(k==='gun'){
    // receiver: a light shell with a raked nose and a sloped back
    bdExt(g,[[-.13,-.045],[.3,-.05],[.37,-.02],[.37,.04],[.3,.074],[-.03,.074],[-.13,.045]],.068,.014,M);
    // shaped stock: a skeleton wedge that drops to the shoulder
    bdExt(g,[[-.12,.048],[-.12,-.04],[-.22,-.066],[-.37,-.095],[-.395,-.03],[-.37,.03],[-.22,.05]],.05,.012,D);bdExt(g,[[-.36,-.1],[-.4,-.1],[-.41,.04],[-.37,.04]],.058,.012,M2);bdExt(g,[[-.16,.02],[-.16,-.02],[-.3,-.04],[-.3,.01]],.054,.006,[.05,.05,.06]);
    // grip, raked back; trigger guard
    bdExt(g,[[-.075,-.04],[-.01,-.04],[-.045,-.175],[-.105,-.165]],.042,.012,D);bdExt(g,[[-.01,-.045],[.075,-.045],[.07,-.06],[.0,-.085]],.014,.003,M2);
    // the cell port under the receiver, and the fore-end
    bdExt(g,[[.2,-.045],[.32,-.045],[.31,-.085],[.21,-.085]],.06,.012,M2);bdExt(g,[[.4,-.03],[.58,-.018],[.555,-.062],[.42,-.07]],.044,.012,D);
    // slim barrel shroud tapering to the emitter, raked vents down each side
    bdExt(g,[[.37,-.03],[.6,-.018],[.665,.004],[.665,.03],[.6,.05],[.37,.052]],.05,.014,M2);for(const sd of[-1,1])for(let i=0;i<5;i++)g.set(sd*.0245,.012,.41+i*.042,cvRx(-.5)).box(.004,.046,.012,[.03,.03,.04]);
    g.set(0,.016,.7,rx).cyl(.011,.013,.1,8,D);g.set(0,.016,.752,rx).cyl(.019,.016,.022,10,D);g.set(0,.016,.765,rx).cyl(.012,.012,.006,10,A,.9);
    // heat strip seat along the top of the shroud; accent lines; a low sight with a lit dot
    g.set(0,.053,.49).box(.014,.004,.2,[.04,.04,.05]);for(const sd of[-1,1]){g.set(sd*.0345,.02,.13).box(.002,.005,.3,A,.8);g.set(sd*.0345,-.012,.02).box(.002,.004,.12,C,.6)}
    g.set(0,.079,.1).box(.022,.01,.34,D);bdExt(g,[[-.02,.084],[.09,.084],[.075,.118],[-.005,.118]],.03,.008,D);g.set(0,.101,.088).box(.016,.016,.002,C,.9);g.set(0,.101,-.018).box(.018,.018,.002,[.1,.3,.35],.4);g.set(0,.092,.255).box(.006,.018,.012,D);
    g.set(0,.02,-.06).box(.07,.02,.05,[.05,.05,.06])}
  else if(k==='gun_pistol'||k==='gun_pistolS'){
    // a compact pistol: a raked slide over a dark rail, a swept grip, a short emitter; the silenced one carries a suppressor
    bdExt(g,[[-.1,-.03],[.15,-.03],[.19,-.005],[.19,.04],[.14,.062],[-.07,.062],[-.1,.04]],.046,.012,M);bdExt(g,[[.02,-.03],[.15,-.03],[.14,-.056],[.03,-.056]],.036,.008,D);
    bdExt(g,[[-.09,-.03],[-.02,-.03],[-.045,-.165],[-.115,-.155]],.04,.012,D);bdExt(g,[[-.02,-.035],[.05,-.035],[.045,-.05],[-.01,-.078]],.012,.003,M2);
    g.set(0,.018,.2,rx).cyl(.012,.013,.03,8,D);g.set(0,.064,.03).box(.012,.004,.16,[.04,.04,.05]);for(const sd of[-1,1])g.set(sd*.0235,.02,.05).box(.002,.004,.2,k==='gun_pistolS'?C:A,.8);g.set(0,.07,-.06).box(.012,.012,.02,D);g.set(0,.068,.15).box(.006,.01,.012,D);
    if(k==='gun_pistolS'){g.set(0,.018,.225,rx).cyl(.018,.03,.03,10,[.16,.17,.2]);g.set(0,.018,.345,rx).cyl(.034,.034,.21,10,[.3,.32,.36]);for(const z of[.27,.31,.35,.39,.43])g.set(0,.018,z,rx).cyl(.0365,.0365,.012,10,[.07,.07,.08]);g.set(0,.018,.455,rx).cyl(.034,.026,.012,10,[.07,.07,.08]);g.set(0,.018,.463,rx).cyl(.012,.012,.004,8,[.3,.6,.7],.6);g.set(0,.054,.34).box(.008,.004,.16,C,.7)}else g.set(0,.018,.217,rx).cyl(.009,.009,.004,8,A,.9)}
  else if(k==='vent_pistol'){g.set(0,.067,.03).box(.008,.003,.15,[1,1,1],1);g.set(0,.018,.22,rx).cyl(.008,.008,.004,8,[1,1,1],1)}
  else if(k==='gun_rifle'){
    // the rifle: a long receiver and a slim shroud to a long barrel, a scope on a rail, a fixed stock with a cheek piece
    bdExt(g,[[-.13,-.045],[.34,-.05],[.42,-.02],[.42,.04],[.34,.074],[-.03,.074],[-.13,.045]],.062,.014,M);
    bdExt(g,[[-.12,.05],[-.12,-.04],[-.3,-.085],[-.46,-.1],[-.47,.045],[-.3,.06]],.05,.012,D);bdExt(g,[[-.4,.045],[-.2,.06],[-.2,.085],[-.38,.08]],.04,.01,M2);bdExt(g,[[-.45,-.105],[-.485,-.105],[-.49,.05],[-.46,.05]],.058,.012,M2);
    bdExt(g,[[-.075,-.04],[-.01,-.04],[-.045,-.175],[-.105,-.165]],.042,.012,D);bdExt(g,[[-.01,-.045],[.075,-.045],[.07,-.06],[.0,-.085]],.014,.003,M2);bdExt(g,[[.22,-.045],[.34,-.045],[.33,-.09],[.23,-.09]],.056,.012,M2);
    bdExt(g,[[.42,-.025],[.82,-.012],[.88,.005],[.88,.03],[.82,.045],[.42,.05]],.04,.012,M2);for(const sd of[-1,1])for(let i=0;i<7;i++)g.set(sd*.0195,.014,.47+i*.052,cvRx(-.5)).box(.004,.04,.012,[.03,.03,.04]);
    g.set(0,.016,1.0,rx).cyl(.009,.011,.26,8,D);g.set(0,.016,1.13,rx).cyl(.016,.016,.05,8,D);g.set(0,.016,1.157,rx).cyl(.009,.009,.005,8,A,.9);
    g.set(0,.079,.14).box(.02,.01,.4,D);for(const z of[.04,.24])g.set(0,.098,z).box(.02,.03,.03,D);g.set(0,.13,.14,rx).cyl(.027,.027,.28,10,D);g.set(0,.13,.3,rx).cyl(.034,.027,.05,10,D);g.set(0,.13,-.02,rx).cyl(.027,.031,.04,10,D);g.set(0,.13,.327,rx).cyl(.028,.028,.004,10,[.3,.8,1],.7);g.set(0,.162,.14).box(.014,.012,.03,M2);
    for(const sd of[-1,1]){g.set(sd*.032,.02,.14).box(.002,.005,.32,A,.8);g.set(sd*.032,-.012,.02).box(.002,.004,.12,C,.6)}g.set(0,-.03,.6).box(.012,.03,.05,D)}
  else if(k==='vent_rifle'){for(const sd of[-1,1])for(let i=0;i<7;i++)g.set(sd*.022,.014,.47+i*.052,cvRx(-.5)).box(.003,.035,.009,[1,1,1],1);g.set(0,.016,1.162,rx).cyl(.008,.008,.004,8,[1,1,1],1)}
  else if(k==='gun_shotgun'){
    // the shotgun: a deep receiver, a broad emitter block with three lenses, a pump fore-end, a short thick stock
    bdExt(g,[[-.12,-.05],[.3,-.056],[.34,-.03],[.34,.05],[.3,.082],[-.04,.082],[-.12,.05]],.08,.016,M);
    bdExt(g,[[-.11,.052],[-.11,-.045],[-.24,-.08],[-.36,-.1],[-.38,.02],[-.24,.055]],.06,.014,D);bdExt(g,[[-.35,-.105],[-.39,-.105],[-.4,.03],[-.36,.03]],.07,.012,M2);
    bdExt(g,[[-.075,-.045],[-.01,-.045],[-.045,-.18],[-.105,-.17]],.044,.012,D);bdExt(g,[[-.01,-.05],[.075,-.05],[.07,-.065],[.0,-.09]],.014,.003,M2);
    bdExt(g,[[.34,-.04],[.62,-.04],[.67,-.018],[.67,.045],[.62,.064],[.34,.064]],.11,.02,M2);bdExt(g,[[.38,-.045],[.57,-.045],[.55,-.092],[.4,-.092]],.074,.014,D);for(let i=0;i<4;i++)g.set(0,-.07,.42+i*.04).box(.078,.03,.008,[.03,.03,.04]);
    for(const x of[-.034,0,.034]){g.set(x,.012,.675,rx).cyl(.015,.015,.02,8,D);g.set(x,.012,.687,rx).cyl(.011,.011,.004,8,A,.9)}for(const sd of[-1,1]){for(let i=0;i<4;i++)g.set(sd*.0555,.012,.4+i*.06,cvRx(-.5)).box(.004,.05,.016,[.03,.03,.04]);g.set(sd*.041,.03,.1).box(.002,.006,.34,A,.8)}
    g.set(0,.088,.1).box(.03,.01,.3,D);g.set(0,.1,.2).box(.008,.02,.014,D);g.set(0,.098,-.02).box(.02,.018,.012,D)}
  else if(k==='vent_shotgun'){for(const x of[-.034,0,.034])g.set(x,.012,.692,rx).cyl(.01,.01,.004,8,[1,1,1],1);for(const sd of[-1,1])for(let i=0;i<4;i++)g.set(sd*.058,.012,.4+i*.06,cvRx(-.5)).box(.003,.045,.012,[1,1,1],1)}
  else if(k==='sword'){
    // the sword: a wrapped grip and a short guard, a single-edged blade with a lit cutting edge
    g.set(0,0,-.07,rx).cyl(.017,.019,.15,8,D);g.set(0,0,-.15,rx).cyl(.024,.017,.02,8,M2);for(const z of[-.12,-.085,-.05,-.015])g.set(0,0,z,rx).cyl(.0195,.0195,.008,8,[.2,.21,.24]);g.T=null;bdExt(g,[[.0,-.05],[.03,-.05],[.03,.04],[.0,.04]],.03,.008,M2);
    bdExt(g,[[.03,-.026],[.66,-.022],[.78,.018],[.6,.026],[.03,.03]],.012,.004,[.74,.77,.82]);g.set(0,-.025,.345).box(.005,.004,.62,C,.9);g.set(0,.012,.3).box(.014,.006,.4,[.2,.21,.24])}
  else if(k==='vent'){for(const sd of[-1,1])for(let i=0;i<5;i++)g.set(sd*.027,.012,.41+i*.042,cvRx(-.5)).box(.003,.04,.009,[1,1,1],1);g.set(0,.056,.49).box(.01,.003,.19,[1,1,1],1);g.set(0,.016,.77,rx).cyl(.01,.01,.004,8,[1,1,1],1)}
  else if(k==='cell'){g.set(0,0,0).cyl(.027,.03,.12,10,[.16,.18,.22]);g.set(0,-.004,.0).cyl(.031,.031,.07,10,[1,1,1],1,false);g.set(0,.045,0).cyl(.032,.032,.012,10,[.16,.18,.22]);g.set(0,-.045,0).cyl(.032,.032,.012,10,[.16,.18,.22]);g.set(0,.064,0).cyl(.034,.03,.014,10,A)}
  else if(k==='arm'){const S1=[.72,.74,.78],S2=[.3,.32,.36];
    // sleeve: two tapered round segments, a forearm plate with a lit seam, a cuff
    g.set(0,0,-.2,rx).cyl(.058,.047,.3,12,S1);g.set(0,0,-.37,rx).cyl(.064,.058,.06,12,S2);g.set(0,-.012,-.425,null,1,.95,1).sphere(.07,5,9,[.1,.1,.12]);g.set(0,-.17,-.52,cvRx(.56)).cyl(.076,.066,.34,12,S1);g.set(0,-.2,-.535,cvRx(.56)).cyl(.08,.074,.12,12,S2);g.set(0,-.33,-.62,cvRx(.56)).cyl(.09,.08,.08,12,S2);g.set(0,.012,-.16,rx).cyl(.05,.043,.17,12,S2);g.set(0,.058,-.16).box(.012,.004,.14,C,.7);g.set(0,0,-.045,rx).cyl(.049,.044,.03,12,[.08,.08,.1]);
    // glove: a round palm, four fingers wrapped across the grip, the thumb over the top
    g.set(0,-.005,.01,null,1,.82,1.15).sphere(.046,6,10,[.1,.1,.12]);for(let i=0;i<4;i++){g.set(0,.026-i*.021,.058,rz).cyl(.0115,.0115,.074,7,[.13,.13,.16]);g.set(.036,.026-i*.021,.04,cvRx(Math.PI/2)).cyl(.011,.011,.04,7,[.13,.13,.16])}g.set(-.03,.04,.03,cvRx(1.1)).cyl(.013,.011,.06,7,[.13,.13,.16]);g.set(0,.035,-.01).box(.05,.012,.04,S2)}
  g.T=null;return MESH[key]=g.upload()}
const BD_DRC=new Float32Array([.55,.6,.68]);const _bgv={x:0,y:0,z:0},_bgq={x:0,y:0,z:0,w:1},_bgq2={x:0,y:0,z:0,w:1},_bgc=new Float32Array(3),BD_ARM=new Float32Array([.5,.54,.6]);
function bdView(H,rel,t){H._bdHands=null;const B=H.bd;if(!B)return;const cube=htUnit('cube');
  // (this is called while the room's lights are being added: solid things here must be drawn solid, not as light)
  G.disable(G.BLEND);G.depthMask(true);
  if(B.drone){try{const D=B.drone,dc=(BRD.drones[D.k||'combat']||BRD.drones.combat).col;BD_DRC[0]=dc[0];BD_DRC[1]=dc[1];BD_DRC[2]=dc[2];const q={x:0,y:0,z:0,w:1},q2={x:0,y:0,z:0,w:1};qAxis(0,1,0,H.yaw,q);qMul(H.q,q,q2);G.uniform3f(PM.u.uSun,.3,.28,.25);G.uniform3f(PM.u.uAmb,.42,.42,.44);{const yw=Math.hypot(D.vx||0,D.vz||0)>.6?Math.atan2(D.vx,D.vz):H.yaw;D.yw=D.yw===undefined?yw:D.yw+Math.atan2(Math.sin(yw-D.yw),Math.cos(yw-D.yw))*.12;const fx=Math.sin(D.yw),fz=Math.cos(D.yw),af=((D.ax||0)*fx+(D.az||0)*fz),al=((D.ax||0)*fz-(D.az||0)*fx);qAxis(0,1,0,D.yw,q);qMul(q,qAxis(1,0,0,clamp(af*.012,-.3,.3),q2),q);qMul(q,qAxis(0,0,1,clamp(-al*.014,-.4,.4),q2),q);qMul(H.q,q,q2)}if(typeof IW_ART==='object'&&IW_ART.on){rel(D.x,D.y,D.z,q2,1);drawMesh(bdDroneMesh2('body'),MM,D.offT?[.3,.3,.33]:BD_DRC);if(!D.offT)for(const sx of[-1,1])for(const sz of[-1,1]){const v={x:0,y:0,z:0},qb={x:0,y:0,z:0,w:1};qRot(q,sx*.27,.03,sz*.2,v);qMul(q2,qAxis(0,1,0,t*38*sx*sz,qb),qb);rel(D.x+v.x,D.y+v.y,D.z+v.z,qb,1);drawMesh(bdDroneMesh2('blade'),MM,BD_DRC)}}else{rel(D.x,D.y,D.z,q2,.7);drawMesh(iwBotMesh('drone',bdDroneStyle()),MM,D.offT?[.25,.25,.28]:BD_DRC)}}catch(e){}}
  if(B.drone&&B.drone.offT&&B.drone.spk&&typeof iwFxSparks==='function')try{const D=B.drone;iwFxSparks(H,rel,D.x,D.y+.1,D.z,t-D.spk,6)}catch(e){}
  if(B.turret){const T=B.turret;qMul(H.q,qAxis(0,1,0,T.yaw,_bgq),_bgq2);rel(T.x,bdFY0(H,T.x,T.z),T.z,_bgq2,1);drawMesh(bdTurretMesh(),MM,ONE3)}
  if(B.charge){const C=B.charge;rel(C.x,bdFY0(H,C.x,C.z)+1.2,C.z,H.q,.2,.14,.12);drawMesh(cube,MM,(t*6%1)<.5?[1,.3,.2]:[.3,.3,.32],(t*6%1)<.5?[1,.2,.1]:ZERO3)}
  for(const N of B.nades){if(N.done)continue;const P=bdNadePos(N,t);qMul(H.q,qAxis(.6,.3,.74,(t-(N.t0||0))*9,_bgq),_bgq2);rel(P[0],P[1]+.06,P[2],_bgq2,1.5);drawMesh(bdGrenMesh(N.gk||(N.k==='flash'?'stun':N.k)),MM,ONE3)}
  // beams (light)
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  // the shield drone's wall (a placeholder: a lit pane until it has its own look)
  if(B.wall&&t<B.wall.until){const Wl=B.wall,k=.35+.1*Math.sin(t*7);qMul(H.q,qAxis(0,1,0,Math.atan2(Wl.nx,Wl.nz),_bgq),_bgq2);rel(Wl.x,(Wl.y||0)+Wl.h/2,Wl.z,_bgq2,Wl.hw*2,Wl.h,.05);drawMesh(cube,MM,[.1*k,.35*k,k],[.1*k,.3*k,.9*k])}
  for(const q of B.fx){q.a=bdBeamFrom(H,q);const dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],dz=q.b[2]-q.a[2],L=Math.hypot(dx,dy,dz)||1,k=1-(t-q.t)/BRD.beamT;qMul(H.q,qLook(dx,dy,dz,0,1,0,_bgq),_bgq2);_bgc[0]=q.c[0];_bgc[1]=q.c[1];_bgc[2]=q.c[2];
    {const w=q.w||.035;rel((q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2,_bgq2,w,w,L)}drawMesh(cube,MM,_bgc,ZERO3,.9*k);rel(q.b[0],q.b[1],q.b[2],_bgq2,.16*k);drawMesh(cube,MM,_bgc,ZERO3,.8*k)}
  for(const N of B.nades){if(!N.done)continue;const k=clamp((t-N.bt)/.5,0,1);rel(N.x,N.y===undefined?1:Math.max(.6,N.y),N.z,H.q,(N.k==='flash'?1.2:N.k==='emp'?3:2.6)*(.3+k));_bgc[0]=N.k==='emp'?.3:1;_bgc[1]=N.k==='flash'?1:.6;_bgc[2]=N.k==='flash'||N.k==='emp'?1:.2;drawMesh(cube,MM,_bgc,ZERO3,.8*(1-k))}
  for(const C of B.clouds||[]){const a=clamp((C.until-t)/1.5,0,1)*clamp((t-C.t0)/.6,0,1);for(let i=0;i<7;i++){const an=i*.9+t*.25,r=BRD.gren.gasR*(.25+.1*(i%3));rel(C.x+Math.cos(an)*r*.8,.7+.35*(i%3),C.z+Math.sin(an)*r*.8,H.q,1.9+.4*Math.sin(t+i));_bgc[0]=.3;_bgc[1]=.5;_bgc[2]=.15;drawMesh(cube,MM,_bgc,ZERO3,.11*a)}}
  G.disable(G.BLEND);G.depthMask(true);if(B.down)return;
  // (the sample sheet) old and new machines side by side, standing in the room
  if(B.lineup2&&typeof IW_ART==='object'){const on0=IW_ART.on,S1=Object.assign({},IW_SETS.freeport,{key:'freeport',acc:[.95,.64,.1]}),L=B.lineup2,put=(m,x,y,z,sc,yw)=>{qMul(H.q,qAxis(0,1,0,yw===undefined?.5:yw,_bgq),_bgq2);rel(L[0]+x,y,L[1]+z,_bgq2,sc||1);drawMesh(m,MM,ONE3)};G.uniform3f(PM.u.uSun,.4,.38,.35);G.uniform3f(PM.u.uAmb,.6,.6,.62);
    IW_ART.on=false;put(bdRobotMesh(),-4.6,0,0,1);put(iwBotMesh('drone',bdDroneStyle()),-2,1.25,.6,.9);put(iwBotMesh('drone',S1),-.3,1.25,.6,1.2);put(iwBotMesh('rc',S1),-.3,0,1.6,1.2);
    IW_ART.on=true;put(bdRobotMesh(),2.3,0,0,1);put(bdDroneMesh2('body'),4.6,1.25,.6,1.3);for(const sx of[-1,1])for(const sz of[-1,1]){const v={x:0,y:0,z:0};qRot(qAxis(0,1,0,.5,_bgq),sx*.27*1.3,.03*1.3,sz*.2*1.3,v);put(bdDroneMesh2('blade'),4.6+v.x,1.25+v.y,.6+v.z,1.3,t*30)}put(iwBotMesh('drone',S1),6.3,1.25,.6,1.2);put(iwBotMesh('rc',S1),6.3,0,1.6,1.2);IW_ART.on=on0}
  if(B.hide)return;
  // the carbine and arms are drawn by bdViewHands, once every post hook chained onto this one has drawn (8 Dec 2026): they clear
  // the depth buffer, so anything drawn in the room after them showed through walls. The lights are set here as they always were,
  // so what the later hooks draw is lit as before.
  G.uniform3f(PM.u.uSun,.5,.48,.45);G.uniform3f(PM.u.uAmb,.55,.55,.57);H._bdHands=B}
// the carbine and arms, in the eye's own frame, over everything (the room's draw calls this last, after the site's post hooks)
function bdViewHands(H,t){const B=H._bdHands;H._bdHands=null;if(!B)return;
  G.disable(G.BLEND);G.depthMask(true);G.clear(G.DEPTH_BUFFER_BIT);G.uniform3f(PM.u.uSun,.5,.48,.45);G.uniform3f(PM.u.uAmb,.55,.55,.57);
  const sw=B.swap>0?1-B.swap/(B.swapT0||BRD.swapT):-1,dip=sw>=0?Math.sin(Math.PI*clamp(sw*1.15,0,1))*.16:0,md=B.medT>0?Math.sin(Math.PI*(1-B.medT/BRD.medT))*.3:0,bob=Math.sin(H.bob||0)*.006,tilt=sw>=0?Math.sin(Math.PI*clamp(sw*1.15,0,1))*.5:0;
  const at=(x,y,z,q,sx,sy,sz)=>{qRot(cam.q,x,y,z,_bgv);mModel(MM,_bgv.x,_bgv.y,_bgv.z,q||cam.q,sx||1,sy||sx||1,sz||sx||1)};
  // in the eye's frame +z is ahead, +x to the left, +y up
  _bgq2.x=cam.q.x;_bgq2.y=cam.q.y;_bgq2.z=cam.q.z;_bgq2.w=cam.q.w;if(tilt)qMul(_bgq2,qAxis(0,0,1,-tilt,_bgq),_bgq2);if(B.kick)qMul(_bgq2,qAxis(1,0,0,-B.kick*.05,_bgq),_bgq2);
  if(B.holA>=.98)return;
  const VS=.7,gx=-.19+B.holA*.1,gy=-.2-dip-md+bob-B.holA*.6,gz=.5-B.kick*.03-B.holA*.12;if(B.holA>0)qMul(_bgq2,qAxis(1,0,0,B.holA*.9,_bgq),_bgq2);bdViewGun(H,B,t,at,gx,gy,gz,VS,sw);
  if(B.cook>=0){qMul(_bgq2,qAxis(0,0,1,-.25,_bgq),_bgq);at(.13,-.15+bob,.4,_bgq,1.45);drawMesh(bdGrenMesh(B.gsel),MM,ONE3)}
  if(B.lineup){BRD.gren.order.forEach((k,i)=>{qMul(cam.q,qAxis(0,1,0,t*.8+i,_bgq),_bgq);at(.3-i*.2,.02,.62,_bgq,1.9);drawMesh(bdGrenMesh(k),MM,ONE3)})}
}
// every weapon in the hand: the gun (two for the dual pistols; the silenced pistol and the sword), the arms, the cell (seated and
// humming; in a swap the spent one drops out dim and a fresh one comes up) and, as light, the heat on its vents
const BD_VW={carbine:{m:'gun',v:'vent',cell:[-.13,.26,1],two:1},rifle:{m:'gun_rifle',v:'vent_rifle',cell:[-.13,.3,1],two:1,fwd:.08},shotgun:{m:'gun_shotgun',v:'vent_shotgun',cell:[-.14,.2,1.15],two:1},pistols:{m:'gun_pistol',v:'vent_pistol',cell:[-.2,-.065,.55],dual:1},psword:{m:'gun_pistolS',v:'vent_pistol',cell:[-.2,-.065,.55],sword:1}};
function bdViewGun(H,B,t,at,gx,gy,gz,VS,sw){const V=BD_VW[B.wpn]||BD_VW.carbine,h=B.heat/BRD.heatMax,guns=V.dual?[[gx+.03,B.side>0?1:0],[-gx-.03,B.side<0?1:0]]:[[gx,1]],kz=B.kick*.03;if(V.dual||V.sword){gy+=.045;gz-=.04}
  for(const[x,kk]of guns){const z=gz+(kk?0:kz);at(x,gy,z,_bgq2,VS);drawMesh(bdGunMesh(V.m),MM);at(x-.015,gy-.07,z-.09,_bgq2,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);
    {let cy=V.cell[0],cz=V.cell[1],glow=.55+.25*Math.sin(t*9),dim=1;if(sw>=0){if(sw<.4){cy-=sw/.4*.5;dim=.15;glow=.1}else{cy-=(1-(sw-.4)/.6)*.3;glow=1}}qRot(_bgq2,0,cy*VS,cz*VS,_bgv);const ox=_bgv.x,oy=_bgv.y,oz=_bgv.z;qRot(cam.q,x,gy,z,_bgv);mModel(MM,_bgv.x+ox,_bgv.y+oy,_bgv.z+oz,_bgq2,VS*V.cell[2],VS*V.cell[2],VS*V.cell[2]);_bgc[0]=.4*dim+.6*glow*.3;_bgc[1]=.9*glow;_bgc[2]=glow;drawMesh(bdGunMesh('cell'),MM,_bgc)}}
  // the other hand, on the fore-end (a look may say where its own guns want it: wgLH, 898_walkguns.js)
  if(V.two){const lh=typeof wgLH==='function'&&wgLH(B.wpn)||null;qMul(_bgq2,qAxis(0,1,0,lh?lh[3]:-.55,_bgq),_bgq);if(lh&&lh[4])qMul(_bgq,qAxis(0,0,1,lh[4],{x:0,y:0,z:0,w:1}),_bgq);
    if(lh)at(gx+lh[0],gy+lh[1],gz+lh[2],_bgq,VS);else at(gx+.09,gy-.065,gz+.11+(V.fwd||0),_bgq,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM)}
  // the sword in the off hand: carried low at the hip, point forward and up across the view; the swing draws it up and across
  if(V.sword){const u=clamp((t-B.swing)/.34,0,1),k=u<1?Math.sin(Math.PI*u)*Math.sin(Math.PI*u*.5+.4)*1.15:0,sq={x:0,y:0,z:0,w:1},hx=-gx+.03-k*.13,hy=gy-.07+k*.11,hz=gz-.1+k*.16;at(hx+.01,hy-.03,hz-.07,_bgq2,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);
    qMul(_bgq2,qAxis(0,1,0,-.2-k*.95,_bgq),sq);qMul(sq,qAxis(1,0,0,-.2+k*.45,_bgq),sq);qMul(sq,qAxis(0,0,1,.35+k*.85,_bgq),sq);at(hx,hy,hz,sq,VS);drawMesh(bdGunMesh('sword'),MM)}
  if(h>.03){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);for(const[x,kk]of guns){at(x,gy,gz+(kk?0:kz),_bgq2,VS);_bgc[0]=1;_bgc[1]=.5-.3*h;_bgc[2]=.1;drawMesh(bdGunMesh(V.v),MM,_bgc,ZERO3,h*(B.lock>0?.7+.3*Math.sin(t*14):1))}G.disable(G.BLEND);G.depthMask(true)}}
// ---- the HUD: sight, hit marker, armour and health, heat and cells, medkits
function bdHud(H,c,SF,near){const B=H.bd;if(!B||B.hide)return;const t=W.t,cx=VW/2,cy=VH/2;
  if(t-B.hurt<BRD.hurtT){const k=1-(t-B.hurt)/BRD.hurtT,g=c.createRadialGradient(cx,cy,VH*.3,cx,cy,VH*.75);g.addColorStop(0,'rgba(255,40,30,0)');g.addColorStop(1,`rgba(255,40,30,${.5*k})`);c.fillStyle=g;c.fillRect(0,0,VW,VH)}
  if(B.down){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,VW,VH);c.textAlign='center';c.fillStyle='#ff8f6b';c.font=`700 30px ${SF}`;c.fillText('YOU ARE DOWN',cx,cy-10);c.font=`500 14px ${SF}`;c.fillStyle='#ece4cf';c.fillText(H.site.def.downTxt||'',cx,cy+18);return}
  // the sight opens with heat; the hit marker
  const h=B.heat/BRD.heatMax,gap=5+h*9;c.strokeStyle=B.lock>0?'rgba(255,90,60,.9)':'rgba(240,240,240,.85)';c.lineWidth=1.5;c.beginPath();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(cx+dx*gap,cy+dy*gap);c.lineTo(cx+dx*(gap+7),cy+dy*(gap+7))}c.stroke();
  if(t-B.hit<BRD.hitT){c.strokeStyle='#ffd27a';c.lineWidth=2;c.beginPath();for(const[dx,dy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.moveTo(cx+dx*6,cy+dy*6);c.lineTo(cx+dx*13,cy+dy*13)}c.stroke()}
  // armour, health and medkits bottom left; heat and cells bottom right: an icon each, the colour of its bar
  const bar=(x,y,w,v,col,val)=>{c.fillStyle='rgba(8,10,16,.7)';c.fillRect(x-2,y-2,w+4,14);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x,y,w,10);c.fillStyle=col;c.fillRect(x,y,w*clamp(v,0,1),10);if(val!==''){c.fillStyle='rgba(236,228,207,.95)';c.font=`700 12px ${SF}`;c.textAlign='left';c.fillText(val,x+w+10,y+10)}};
  const ic=(k,x,y,col)=>{c.save();c.translate(x,y);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.6;c.lineJoin='round';c.beginPath();
    if(k==='shield'){c.arc(0,0,8,Math.PI*.15,Math.PI*.85,true);c.stroke();c.beginPath();c.arc(0,0,4.6,Math.PI*.2,Math.PI*.8,true);c.stroke();c.beginPath();c.arc(0,3,1.8,0,TAU);c.fill()}
    else if(k==='armor'){c.moveTo(0,-8);c.lineTo(7,-5.5);c.lineTo(7,0);c.quadraticCurveTo(6.5,6,0,9);c.quadraticCurveTo(-6.5,6,-7,0);c.lineTo(-7,-5.5);c.closePath();c.stroke();c.beginPath();c.moveTo(0,-5);c.lineTo(4.2,-3.4);c.lineTo(4.2,0);c.quadraticCurveTo(3.8,3.6,0,5.6);c.closePath();c.fill()}
    else if(k==='hp'){c.rect(-2.6,-8,5.2,16);c.rect(-8,-2.6,16,5.2);c.fill()}
    else if(k==='med'){c.rect(-8,-5,16,12);c.stroke();c.beginPath();c.moveTo(-3.5,-5);c.lineTo(-3.5,-8);c.lineTo(3.5,-8);c.lineTo(3.5,-5);c.stroke();c.beginPath();c.rect(-1.4,-2.6,2.8,7.2);c.rect(-3.6,-.4,7.2,2.8);c.fill()}
    else if(k==='heat'){c.moveTo(0,-9);c.bezierCurveTo(1,-4,7,-2,6,3.5);c.bezierCurveTo(5.5,7.5,2,9,0,9);c.bezierCurveTo(-2,9,-5.5,7.5,-6,3.5);c.bezierCurveTo(-6.4,0,-3.5,-1,-3,-4);c.bezierCurveTo(-1.5,-3,-.5,-6,0,-9);c.fill();c.fillStyle='rgba(8,10,16,.75)';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(3,3,2.5,7,0,7);c.bezierCurveTo(-2.5,7,-3,3,0,0);c.fill()}
    else if(k==='cell'){c.rect(-4.5,-6,9,14);c.stroke();c.beginPath();c.rect(-2,-8.6,4,2.6);c.rect(-2.4,-3.5,4.8,9);c.fill()}
    c.restore()};
  const sC='#7fe9ff',aC='#c9b27a',hC=B.hp<35?'#ff5d4f':'#7fe3a0';if(B.shieldMax!==0){ic('shield',38,VH-99,sC);bar(54,VH-104,196,B.shield/(B.shieldMax||BRD.shield),sC,''+Math.ceil(B.shield))}ic('armor',38,VH-69,aC);bar(54,VH-74,196,B.armor/(B.armorMax||BRD.armor),aC,''+Math.ceil(B.armor));
  if(B.util){const U=BRD.util,y=B.shieldMax!==0?VH-124:VH-94;c.font=`600 10px ${SF}`;c.textAlign='left';c.fillStyle='rgba(207,214,228,.8)';c.fillText((BRD.armorT[B.arm]||{name:''}).name.toUpperCase()+'  ·  '+B.util.map(k=>U[k].name+(k==='breach'?' ×'+B.charges+' (T)':k==='turret'?' ×'+B.turrets+' (U)':k==='cloner'?' (U)':'')).join('  ·  ').toUpperCase(),28,y)}ic('hp',38,VH-39,hC);bar(54,VH-44,196,B.hp/BRD.hp,hC,''+Math.ceil(B.hp));
  if(!B.util||bdHas(B,'medkit')||B.med>0){const mx=316,mC=B.medT>0?'#ffd27a':B.med>0?'#ece4cf':'rgba(236,228,207,.35)';ic('med',mx,VH-54,mC);c.fillStyle=mC;c.font=`700 14px ${SF}`;c.textAlign='left';c.fillText('× '+B.med,mx+14,VH-49);c.font=`600 10px ${SF}`;c.fillStyle='rgba(207,214,228,.7)';c.fillText(B.medT>0?'using…':'H',mx+14,VH-36)}
  if(!B.util||bdHas(B,'grenade')){const k=B.gsel,n=B.gren[k]||0,col=n>0?(k==='frag'?'#c3cf8f':k==='emp'?'#7fc8ff':k==='stun'?'#bfe2ff':'#b9e07a'):'rgba(236,228,207,.3)',x=398,y=VH-54;c.save();c.translate(x,y);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.6;c.lineJoin='round';
    // the fuse head and spoon, then the body in its own shape
    c.beginPath();c.rect(-3,-13,6,4);c.fill();c.beginPath();c.moveTo(-3,-12);c.lineTo(-8,-10);c.lineTo(-8,-2);c.stroke();c.beginPath();
    if(k==='frag'){c.moveTo(-3.5,-8);c.lineTo(3.5,-8);c.lineTo(7,-4);c.lineTo(7,4);c.lineTo(3.5,8);c.lineTo(-3.5,8);c.lineTo(-7,4);c.lineTo(-7,-4);c.closePath();c.stroke();c.beginPath();c.moveTo(-7,0);c.lineTo(7,0);c.stroke()}
    else if(k==='emp'){c.rect(-5,-8,10,18);c.stroke();c.beginPath();for(const yy of[-4,1,6]){c.moveTo(-6.5,yy);c.lineTo(6.5,yy)}c.lineWidth=2.2;c.stroke()}
    else if(k==='stun'){c.rect(-5,-8,10,18);c.stroke();for(const yy of[-4,1,6])for(const xx of[-2,2]){c.beginPath();c.arc(xx,yy,1.3,0,TAU);c.fill()}}
    else{c.rect(-4.5,-8,9,19);c.stroke();c.beginPath();c.rect(-4.5,1,9,4);c.fill();c.beginPath();c.moveTo(0,-13);c.lineTo(0,-17);c.moveTo(-4,-17);c.lineTo(4,-17);c.stroke()}
    c.restore();c.fillStyle=col;c.font=`700 14px ${SF}`;c.textAlign='left';c.fillText('× '+n,x+14,y+5);c.font=`600 10px ${SF}`;c.fillText(BRD.gren.names[k],x+14,y-9);c.fillStyle='rgba(207,214,228,.7)';c.fillText('V: hold, aim, let go',x-12,VH-31)}
  // the throw, while held: where it will go, and the fuse running
  if(B.cook>=0){const P=bdThrowPath(H),o={};c.fillStyle='rgba(240,210,140,.9)';for(let i=2;i<P.length;i+=2){lrProj(H,P[i][0],P[i][1],P[i][2],o);if(!o.behind){c.beginPath();c.arc(o.x,o.y,2.2,0,TAU);c.fill()}}const L=P[P.length-1];lrProj(H,L[0],.05,L[2],o);if(!o.behind){c.strokeStyle='#f0d28c';c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,clamp(170/o.d,7,36),clamp(60/o.d,3,13),0,0,TAU);c.stroke()}
    const k=1-B.cook/BRD.gren.fuse;c.fillStyle='rgba(8,10,16,.7)';c.fillRect(cx-62,cy+92,124,9);c.fillStyle=k<.35?'#ff5d4f':'#f0d28c';c.fillRect(cx-60,cy+94,120*k,5);c.font=`700 11px ${SF}`;c.textAlign='center';c.fillText(BRD.gren.names[B.gsel]+' · let go to throw',cx,cy+86)}
  if(B.tip&&t<B.tipT){c.textAlign='center';c.font=`600 14px ${SF}`;const w=c.measureText(B.tip).width+28;c.fillStyle='rgba(8,10,16,.82)';c.fillRect(cx-w/2,172,w,30);c.strokeStyle='rgba(240,210,140,.7)';c.strokeRect(cx-w/2+.5,172.5,w-1,29);c.fillStyle='#f0d28c';c.fillText(B.tip,cx,192)}
  if(B.drone){const D=B.drone,K=bdDKof(B),x=VW-262,y=VH-176,w=234,col=D.offT?'#ff8f6b':'#9fe8c0';c.fillStyle='rgba(8,10,16,.66)';c.fillRect(x-22,y-16,w+26,70);c.strokeStyle='rgba(159,232,192,.35)';c.lineWidth=1;c.strokeRect(x-21.5,y-15.5,w+25,69);
    c.save();c.translate(x-6,y+2);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.5;c.beginPath();c.rect(-4,-2.5,8,5);c.fill();for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*4,0);c.lineTo(sx*8,-3);c.stroke();c.beginPath();c.ellipse(sx*8,-4,4.5,1.4,0,0,TAU);c.stroke()}c.restore();
    c.textAlign='left';c.font=`700 11px ${SF}`;c.fillStyle=col;c.fillText(`DRONE · ${K.name} · ${K.kind}`,x+10,y+5);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x-10,y+13,90,6);c.fillStyle=col;c.fillRect(x-10,y+13,90*clamp(D.hp/K.hp,0,1),6);
    c.font=`600 11px ${SF}`;c.fillStyle='rgba(236,228,207,.95)';c.fillText(D.offT?`OFFLINE ${Math.ceil(D.offT-t)} s`:D.mode.toUpperCase()+(K.k==='combat'&&!D.free?' · HOLDING FIRE':''),x+88,y+20);
    c.font=`500 10px ${SF}`;c.fillStyle='rgba(207,214,228,.8)';const kk=K.k,ex=kk==='shield'?(B.wall&&t<B.wall.until?` · wall ${Math.ceil(B.wall.until-t)} s`:t<(B.wallCd||0)?` · ready in ${Math.ceil(B.wallCd-t)} s`:' · wall ready'):kk==='medic'?` · pool ${Math.round(D.pool)}${D.revived?'':' · revive ready'}`:kk==='saboteur'?` · charges ${D.charges}${t<(D.lureCd||0)?'':' · lure ready'}`:'',
      keys=kk==='combat'?`Z scout / recall · B fire ${D.free?'on':'off'}`:kk==='shield'?'Z wall where you aim / drop it':kk==='hacker'?'Z hack the lock you aim at, or the robot':kk==='saboteur'?'Z charge on a door · B lure':'Z scout / recall',sto=(B.dst||[]).map(x=>x?x[0].toUpperCase():'·').join('');
    c.fillText((K.sub||'')+ex,x-10,y+34);c.fillText(`${keys} · store ${sto||'-'}`,x-10,y+47)}
  const hx=VW-262,tC=B.lock>0?'#ff5d4f':h>.7?'#f0b24a':'#ffd27a';ic('heat',hx-16,VH-69,tC);bar(hx,VH-74,196,h,tC,B.lock>0?B.lock.toFixed(1)+' s':B.swap>0?'swap':Math.round(h*100)+'%');
  ic('cell',hx-16,VH-39,'#7fe9ff');{const W1=bdW(B),nc=Math.max(B.cells,W1.cells);for(let i=0;i<nc;i++){c.fillStyle=i<B.cells?'#7fe9ff':'rgba(255,255,255,.14)';c.fillRect(hx+i*16,VH-46,11,12)}c.fillStyle='rgba(207,214,228,.7)';c.font=`600 10px ${SF}`;c.textAlign='left';c.fillText('R',hx+nc*16+6,VH-36);
    // the weapon in hand, and its upgrade levels
    c.font=`700 11px ${SF}`;c.fillStyle='rgba(236,228,207,.9)';c.fillText(W1.name.toUpperCase()+(W1.silent?' · SILENCED':''),hx,VH-84);const u=B.upg||{},L=['dmg','rof','heat','cell','cool'].filter(k=>u[k]>0).map(k=>BRD.upg[k].name.toLowerCase()+' '+'I'.repeat(Math.min(3,u[k]))).join(' · ');if(L){c.font=`500 10px ${SF}`;c.fillStyle='rgba(159,232,192,.85)';c.fillText(L,hx,VH-96)}}
  if(B.lock>0){c.fillStyle='#ff5d4f';c.font=`700 11px ${SF}`;c.textAlign='right';c.fillText('OVERHEAT',hx+196,VH-84)}
  c.textAlign='center';if(B.msg&&t-B.msgT<2.5){c.fillStyle='#ffb07a';c.font=`700 14px ${SF}`;c.fillText(B.msg,cx,cy+70)}
  c.font=`500 12px ${SF}`;c.fillStyle='rgba(207,214,228,.85)';c.fillText(near&&!near.shut?`F — ${near.name.toLowerCase()}: ${near.sub}`:'W A S D · Shift sprint · C crouch · Q / E peek · hold the mouse to fire · R swap cell · H medkit · V grenade · Z / B drone · Y holster · F use'+(B.wpn==='psword'?' · right mouse: sword':'')+(bdHas(B,'turret')||bdHas(B,'cloner')?' · U utility':'')+(H.gates?' · T torch':'')+(H.site.def.bdEsc?' · Esc leave':''),cx,VH-14);
  // what the drone has marked: health, armour, and whether they know you are there
  {const o={};for(const f of B.foes){if(f.dead||!(t-(f.mark||-9)<BRD.drone.markT))continue;const K=f.k==='robot'?BRD.r:BRD.g;lrProj(H,f.x,f.y+(f.crouch?1.2:K.h)+.25,f.z,o);if(o.behind)continue;const w=46,x=o.x-w/2,y=o.y-14;c.fillStyle='rgba(8,10,16,.75)';c.fillRect(x-1,y-1,w+2,9);c.fillStyle='#7fe3a0';c.fillRect(x,y,w*clamp(f.hp/K.hp,0,1),3);c.fillStyle='#6fb7ff';c.fillRect(x,y+4,w*clamp(f.armor/K.armor,0,1),3);
      c.font=`700 10px ${SF}`;c.textAlign='center';const st=f.off?'OFF':f.seen?'ALERT':'UNAWARE';c.fillStyle=f.off?'#9aa3b5':f.seen?'#ff6a5a':'#d8d2bd';c.fillText((f.k==='robot'?(f.turned>t?'ROBOT · OURS':'ROBOT · '):'')+(f.turned>t?'':st)+(t-(f.kmark||-9)<BRD.drone.markT?' · KEY':''),o.x,y-4)}
    if(B.drop&&t-(B.dropMark||-9)<BRD.drone.markT){lrProj(H,B.drop.x,.6,B.drop.z,o);if(!o.behind){c.font=`700 11px ${SF}`;c.textAlign='center';c.fillStyle='#ffd27a';c.fillText('◆ KEY',o.x,o.y)}}}
  if(H.site.def.bdHud)H.site.def.bdHud(H,c,SF)}
// a cover box: solid to walk into, and it stops sight and shots below its top
// (8 Dec 2026, the user's playtest: invisible walls round parked craft) a parked hull stops shots only where the hull is: its triangles
// sampled onto a 0.5 m grid, each cell the hull's own height range there (the box round it is only the quick first test)
const BD_HC=.5;
function bdHullCover(P,sp,h){const d=h.m&&h.m.hull&&h.m.hull.data;if(!d)return;const s=h.s,cells=new Map();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;
  const put=(x,y,z)=>{const i=Math.floor(x/BD_HC),j=Math.floor(z/BD_HC),k=i+','+j;let c=cells.get(k);if(!c){c=[y,y];cells.set(k,c)}else{if(y<c[0])c[0]=y;if(y>c[1])c[1]=y}if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;if(y<y0)y0=y;if(y>y1)y1=y};
  for(let i=0;i+29<d.length;i+=30){const A=[d[i]*s,d[i+1]*s,d[i+2]*s],B=[d[i+10]*s,d[i+11]*s,d[i+12]*s],C=[d[i+20]*s,d[i+21]*s,d[i+22]*s],L=Math.max(Math.hypot(A[0]-B[0],A[2]-B[2]),Math.hypot(B[0]-C[0],B[2]-C[2]),Math.hypot(A[0]-C[0],A[2]-C[2])),n=Math.max(1,Math.ceil(L/(BD_HC*.5)));
    for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const u=a/n,v=b/n,w=1-u-v;put(sp.x+A[0]*u+B[0]*v+C[0]*w,(sp.y||0)+h.y+A[1]*u+B[1]*v+C[1]*w,sp.z+A[2]*u+B[2]*v+C[2]*w)}}
  if(!cells.size)return;(P.cover=P.cover||[]).push({x:(x0+x1)/2,z:(z0+z1)/2,hw:(x1-x0)/2+BD_HC,hd:(z1-z0)/2+BD_HC,y:y0,h:y1-y0,cells,hull:1})}
function bdHullHit(c,x,y,z){const q=c.cells.get(Math.floor(x/BD_HC)+','+Math.floor(z/BD_HC));return!!q&&y>=q[0]-.05&&y<=q[1]+.05}
function bdCover(P,x,z,hw,hd,h,y){P.so(x,z,hw,hd,y||0);(P.cover=P.cover||[]).push({x,z,hw,hd,h,y:y||0})}
// ---- the drill room: a bay with crates and a pillar, one basic guard; leave by the door or Esc. No stakes.
function bdDrillPlan(H){const S0=iwStyle('player',0,pkeyOf(S.player)),P=iwPlan(S0,77);P.names={drill:'Boarding drill'};const R=P.room('drill','Boarding drill',-11,11,-30,0,0,5.5,{cell:2.2,lsp:8});R.use='shop';
  const crate=(x,z,w,d,h)=>{bdCover(P,x,z,w/2,d/2,h);P.cv=(P.cv||[]).concat([[x,z,w,d,h]])};
  crate(-3,-8,3,1.2,1.1);crate(4,-12,1.2,3,1.1);crate(-5,-17,1.3,1.3,2.4);crate(2.5,-20,3.4,1.2,1.1);crate(7,-6,1.3,1.3,2.4);crate(-8,-13,1.2,2.6,1.1);
  P.extra=(g,gl,glow,fires,K)=>{const{bx,v}=K,C=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.2,.27,.4]];P.cv.forEach(([x,z,w,d,h],i)=>{if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.crate){IW_ART.crate({f:(a,b,c)=>g.set(a,b,c)},x,0,z,w,h,d,v(C[i%4],.08),i%3===2?i+1:i);g.T=null;if(h<1.5)bx(x,h+.045,z,w*.5,.012,d*.5,[.95,.72,.1],.3);return}bx(x,h/2,z,w,h,d,v(C[i%4],.08));bx(x,h-.03,z,w+.06,.06,d+.06,[.1,.1,.12]);bx(x,.05,z,w+.06,.08,d+.06,[.1,.1,.12]);if(h<1.5)bx(x,h+.02,z,w*.6,.02,d*.6,[.95,.72,.1],.3)});
    for(let z=-4;z>-28;z-=4)bx(0,.012,z,.12,.02,1.4,S0.lightC,.6);bx(0,2.6,-29.9,6,1.2,.06,[.05,.06,.08]);bx(0,2.6,-29.86,5.6,.9,.02,[.5,.2,.15],.5)};
  P.stn('exit',0,-1.4,0,0,0,'Way out','end the drill',{leave:1,ly:2.6});P.prop('lockers',7.2,-1.2,0,Math.PI,{});P.stn('rack',7.2,-2.5,0,7.2,-1.2,'Weapon rack','take the next weapon',{rack:1,ly:2.5});P.prop('workbench',-7,-1.2,0,Math.PI,{tools:1});P.stn('bench',-7,-2.5,0,-7,-1.2,'Armourer\'s bench','drill only: try this weapon at the next upgrade level',{bench:1,ly:2.2});P.sign(0,3.4,-29.6,'Range',{t2:'a basic guard: light armour, slow to react',far:40,big:1});
  if(typeof IW_ART==='object'&&IW_ART.sheet){const K=[['console',0],['table',0],['longtable',Math.PI/2],['crates',0],['lockers',0],['workbench',0],['machine',0],['cabinet',0],['bed',0],['desk',0],['servers',0],['genset',0]];K.forEach((q,i)=>{const row=i<6?0:1,x=-8.2+(i%6)*3.3;P.prop(q[0],x,row?-27.4:-23.6,0,q[1],q[0]==='table'?{n:3,mug:1}:q[0]==='longtable'?{len:2.6}:{})})}P.spawn=[0,-3,Math.PI,0];return P}
const BD_DRILL=iwSite({combat:1,names:{drill:'Boarding drill'},
  alive:H=>!!(S.player&&S.player.docked==='station'&&S.player.sector===H.sid),key:H=>'drill',plan:bdDrillPlan,role:H=>'owner',
  title:H=>'Boarding drill',status:H=>'',
  use:(H,s)=>{if(s.leave){lrLeave();return true}const B=H.bd;if(s.rack&&B){const O=BRD.wpnOrder,F=bdFoot();F.wpn=O[(O.indexOf(B.wpn)+1)%O.length];B.wpn=F.wpn;B.upg=F.upg[F.wpn]||{};B.cells=bdW(B).cells;B.heat=0;B.lock=0;B.swap=0;bdSnd('swapIn');bdSay(B,bdW(B).name);return true}
    if(s.bench&&B){const l=((B.benchL||0)+1)%(BRD.upg.max+1);B.benchL=l;B.upg={dmg:l,rof:l,heat:l,cell:l,cool:l};B.cells=bdW(B).cells;bdSnd('order');bdSay(B,l?'Every upgrade at level '+l+' (drill only)':'Upgrades off');return true}return false},
  onKey:bdKey,onMouse:(H,b,dn)=>{if(b===0&&H.bd)H.bd.trig=true;if(b===1)H.keys.MouseMid=true;if(b===2&&H.bd)bdSword(H)},
  tick:H=>{if(!H.bd){H.bd=bdNew(H);bdGuard(H,-2,-25,0,{room:'drill'})}bdTick(H)},
  bdTick:(H,dt)=>{const B=H.bd;
    // the drill starts over: when you go down, or a few seconds after the guard does
    if(B.down&&W.t-B.downT>3||B.foes.every(f=>f.dead)&&W.t-B.foes[0].deadT>4){const k=B.kills;H.Pl.npc=H.Pl.npc.filter(n=>n.role!=='guard');H.bd=bdNew(H);H.bd.kills=k;bdGuard(H,(Math.random()-.5)*14,-23-Math.random()*4,0,{room:'drill'});if(B.down){const s=H.Pl.spawn;H.x=s[0];H.z=s[1];H.yaw=s[2]}}},
  bdEsc:H=>lrLeave(),downTxt:'A drill: you are back on your feet in a moment.',
  bdHud:(H,c,SF)=>{c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.8)';c.fillText(`guards put down ${H.bd.kills}`,VW/2,92)},
  hud:bdHud,post:bdView});
function bdDrill(){const P=S.player;if(LR||HT)return'';if(!P||P.docked!=='station'||!W||!W.player)return'The boarding drill is run at a station.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The drill is for the pilot at the dock.';
  const R=S.stations[P.sector],fr=drFrame(R);return iwEnter(BD_DRILL,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,hello:'Boarding drill: the carbine heats as it fires; R swaps the cell, C crouches, Q and E lean.'})}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me))h+=`<div class="rcard" style="margin-top:12px"><div class="rt"><span>Boarding drill</span><span class="rv">on foot · no stakes</span></div><div class="note" style="margin:0">A range with a basic guard: try the carbine (heat, venting, cell swaps), cover, crouching and leaning before you go across with your companies.</div><div class="act"><button class="btn" type="button" data-act="bddrill">Run the boarding drill</button></div></div>`}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='bddrill'){dockErr='';let m='';try{m=bdDrill()}catch(e){lrErr(e);LR=null;m='The range is closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)},'691_boarding');}

// ============================================================ STAGE 2: an escort's interior, its garrison, your companies
// The route: the breach (your boarding tube through the hull) -> the mess -> engineering -> the bridge, each behind a
// checkpoint door. Door 0 is a bulkhead that opens when the breach compartment is clear; door 1 has a lock to hack; door 2
// wants the key the officer in engineering carries. Any shut door can be cut with the torch (slow; stay by it). A failed hack
// sets off the alarm: every guard knows where you are and every door still shut is sealed (torch only).
// The fight you see is the boarding battle: B.A is your companies (the soldiers with you each stand for a share of them;
// a soldier lost is that share lost), B.G the garrison's strength, and each compartment cleared and the robot put out of
// action takes a set share off B.G (BRD.shift). Take the bridge yourself and the ship is yours.
function bdHurtAlly(H,a,dmg){if(a.dead)return;if(a.n&&a.n.fig)a.n.fig.flinch=W.t;a.hp-=dmg;if(a.hp<=0){a.dead=true;a.deadT=W.t;a.cv=null;a.crouch=0;bdSnd('fall',bdVol(a.x,a.z));{const o=BD_HIT;if(!o){let b=null,bd=1e9;for(const f of H.bd.foes){if(f.dead)continue;const d=Math.hypot(f.x-a.x,f.z-a.z);if(d<bd){bd=d;b=f}}BD_HIT=b?{cause:'shot',x:b.x,z:b.z}:null}bdDie(a,H);BD_HIT=o}const B=H.bd;B.A=Math.max(0,B.A-1/BRD.co.size);bdSay(B,'A soldier is down')}}
// ---- orders (keys 1 to 5): follow me · hold here · move to where you aim · clear the room you aim into · take cover
function bdAimPoint(H){const e=bdEye(H),d=bdAim(H);let px=H.x,pz=H.z;for(let u=.5;u<BRD.ord.reach;u+=.25){const x=e[0]+d[0]*u,y=e[1]+d[1]*u,z=e[2]+d[2]*u;{const fy=bdFY(H,x,z,H.y||0);if(y<fy+.05||bdBlocked(H,x,Math.max(fy+.3,y),z))break};if(lrFloorAt(H.Pl,x,z,H.y)&&!bdBlocked(H,x,bdFY0(H,x,z)+.5,z)){px=x;pz=z}}return{x:px,z:pz}}
// the doorway nearest where you aim (an open one: a locked door wants its key, a hack or the torch first)
function bdAimDoor(H){const e=bdEye(H),d=bdAim(H),L=Math.hypot(d[0],d[2])||1;for(let u=.5;u<BRD.ord.reach;u+=.4){const x=e[0]+d[0]/L*u,z=e[2]+d[2]/L*u;for(const D of H.Pl.doors)if(Math.hypot(D.x-x,D.z-z)<1.5)return D;if(!lrFloorAt(H.Pl,x,z,H.y))break}
  let b=null,bd=6;for(const D of H.Pl.doors){const dd=Math.hypot(D.x-H.x,D.z-H.z);if(dd<bd){bd=dd;b=D}}return b}
function bdOrder(H,k){const B=H.bd,O={k,n:++B.ordN,t:W.t},tm=B.sel<0?B.teams.map((T,i)=>i):[B.sel],who=B.sel<0?(B.teams.length>2?'All teams':'Both teams'):BRD.ord.teams[B.sel][0]+BRD.ord.teams[B.sel].slice(1).toLowerCase();
  if(k==='move'||k==='clear'){const p=bdAimPoint(H);O.x=p.x;O.z=p.z;O.room=bdRoomAt(H,p.x,p.z)||H.room;if(k==='clear'&&!bdPath(H,H.x,H.z,p.x,p.z)){bdSay(B,'No way in there yet');return}}
  if(k==='flash'||k==='frag'){const D=bdAimDoor(H);if(!D){bdSay(B,'Aim at a doorway to breach');return}if(D.gate&&H.gates&&H.gates[D.gate]&&!H.gates[D.gate].open){bdSnd('doorNo');bdSay(B,'That door is locked: open it first (key, hack or torch)');return}if(B[k]<=0){bdSnd('dry');bdSay(B,k==='flash'?'No flashes left':'No frags left');return}
    // which side you are on is the near side; the room beyond is the one to clear
    const ns=D.ax==='n'||D.ax==='s',sd=ns?Math.sign(H.z-D.z)||1:Math.sign(H.x-D.x)||1,idOf=R=>{for(const id in H.Pl.rooms)if(H.Pl.rooms[id]===R)return id;return''},ca=ns?(D.A.z0+D.A.z1)/2-D.z:(D.A.x0+D.A.x1)/2-D.x,far=Math.sign(ca)===sd?D.B:D.A;
    O.door={x:D.x,z:D.z,w:D.w,ns,sd};O.room=idOf(far);O.x=ns?D.x:D.x-sd*BRD.breach.in;O.z=ns?D.z-sd*BRD.breach.in:D.z;O.go=false}
  if(k==='hold'){O.x=H.x;O.z=H.z}for(const i of tm)B.teams[i].order=Object.assign({},O);bdSnd('order');
  bdSay(B,who+': '+BRD.ord.names[k].toLowerCase()+((k==='clear'||O.door)&&H.Pl.names&&H.Pl.names[O.room]?' · '+H.Pl.names[O.room].toLowerCase():'')+(O.door?' · G when they are stacked':''))}
// GO: a stacked team throws and goes in; a holding team comes back to you
function bdGo(H){const B=H.bd,thrown={};let any=false;B.teams.forEach((T,ti)=>{if(B.sel>=0&&B.sel!==ti)return;const O=T.order;if((O.k==='flash'||O.k==='frag')&&!O.go){if(thrown[O.n]){O.go=true;O.goT=W.t;any=true;return}if(B[O.k]<=0)return;thrown[O.n]=1;B[O.k]--;O.go=true;O.goT=W.t;bdSnd('nade');B.nades.push({k:O.k,x:O.x,z:O.z,t:W.t+BRD.breach.fuse,from:[O.door.x,O.door.z]});any=true}else if(O.k==='hold'){T.order={k:'follow',n:++B.ordN,t:W.t};any=true}});
  if(any){bdSnd('order');bdSay(B,'GO')}else bdSay(B,'Nobody is waiting on a go')}
// where a throw goes: from the hand along your aim, falling, stopping where it meets the deck, a wall or cover
function bdThrowPath(H){const K=BRD.gren,e=bdEye(H),d=bdAim(H),pts=[];let x=e[0]+d[0]*.4,y=e[1]-.15,z=e[2]+d[2]*.4,vx=d[0]*K.spd,vy=d[1]*K.spd+K.up,vz=d[2]*K.spd,tt=0;const dt=.04;pts.push([x,y,z,0]);
  for(let i=0;i<90;i++){const nx=x+vx*dt,ny=y+vy*dt,nz=z+vz*dt;tt+=dt;{const fl=bdFY0(H,nx,nz)+.08;if(ny<=fl){pts.push([nx,fl,nz,tt]);break}}if(bdBlocked(H,nx,ny,nz)){vx*=-.25;vz*=-.25;vy=Math.min(vy,0);pts.push([x,y,z,tt]);continue}x=nx;y=ny;z=nz;vy-=9.8*dt;pts.push([x,y,z,tt])}return pts}
function bdThrow(H){const B=H.bd,K=BRD.gren,k=B.gsel,cook=Math.max(0,B.cook);B.cook=-1;if(B.down||!(B.gren[k]>0))return;B.gren[k]--;const pts=bdThrowPath(H),L=pts[pts.length-1];bdSnd('nade');B.nades.push({k:k==='stun'?'flash':k,gk:k,pts,t0:W.t,t:W.t+Math.max(.05,K.fuse-cook),x:L[0],z:L[2],mine:1});
}
function bdNadePos(N,t){if(!N.pts){const k=clamp(1-(N.t-t)/BRD.breach.fuse,0,1);return[N.from[0]+(N.x-N.from[0])*k,.15+1.2*Math.sin(Math.PI*k)*(1-k*.5),N.from[1]+(N.z-N.from[1])*k]}const u=t-N.t0,P=N.pts;let i=1;while(i<P.length-1&&P[i][3]<u)i++;const a=P[i-1],b=P[i],k=clamp((u-a[3])/Math.max(1e-6,b[3]-a[3]),0,1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
// a frag going off at x, z: damage falling off to the edge of its reach, then everyone near enough is knocked down or staggered
// away from it (behind a wall or a crate: nothing). Your view is shoved, and close in you are thrown and stumble.
function bdBlast(H,x,z,R,dmg){BD_HIT={cause:'blast',x,z};try{bdBlast0(H,x,z,R,dmg)}finally{BD_HIT=null}}
function bdBlast0(H,x,z,R,dmg){const B=H.bd,K=BRD.blast,t=W.t,at=d=>dmg*(1-(1-K.edge)*Math.min(1,d/R)),o=[x,bdFY0(H,x,z)+1,z],
    push=(u,d)=>{const dir=Math.atan2(u.x-x,u.z-z);if(d<K.knockR)bdReact(H,u,'knockdown',dir,K.imp*(1-.5*d/K.knockR));else bdReact(H,u,'stagger',dir,K.imp*.25*(1-d/K.stagR))};
  for(const f of B.foes){if(f.dead)continue;const d=Math.hypot(f.x-x,f.z-z);if(d>=Math.max(R,K.stagR)||!bdLOS(H,o,[f.x,f.y+1,f.z]))continue;if(d<R)bdHurtFoe(H,f,at(d)*(f.k==='robot'?K.robotK:1));if(!f.dead&&f.k!=='robot'&&d<K.stagR)push(f,d)}
  for(const a of B.allies||[]){if(a.dead)continue;const d=Math.hypot(a.x-x,a.z-z);if(d>=Math.max(R,K.stagR)||!bdLOS(H,o,[a.x,(a.y||0)+1,a.z]))continue;if(d<R)bdHurtAlly(H,a,at(d));if(!a.dead&&d<K.stagR)push(a,d)}
  for(const a of bdMates(B)){if(a.dead)continue;const d=Math.hypot(a.x-x,a.z-z);if(d<R&&bdLOS(H,o,[a.x,(a.y||0)+1,a.z]))bdHurtAlly(H,a,at(d))}
  {const d=Math.hypot(H.x-x,H.z-z);if(d<Math.max(R,K.stagR)&&bdLOS(H,o,bdEye(H))){if(d<R)bdHurtMe(H,at(d));const k=1-d/K.stagR;if(k>0){B.shoveT=t;B.shoveK=k;B.shoveDir=Math.atan2(H.x-x,H.z-z);H.pitch=clamp(H.pitch+.06*k,-1.45,1.45)}
    if(d<K.knockR){const dir=Math.atan2(H.x-x,H.z-z),v=K.imp*(1-.5*d/K.knockR);B.kvx=Math.sin(dir)*v;B.kvz=Math.cos(dir)*v;B.stumT=t+K.stumble}}}}
function bdNadeTick(H){const B=H.bd,t=W.t,K=BRD.breach;
  // yours: hold V (or the middle mouse button) to bring one up and see the throw, let go to throw; held past its fuse it goes off in your hand
  {const held=!!(H.keys&&(H.keys.KeyV||H.keys.MouseMid))&&!B.down&&!H.panel;if(held&&B.cook<0&&(B.gren[B.gsel]>0||!(B.cookN>W.t)&&(B.cookN=W.t+.5)&&bdDGive(H,'grenade')&&(B.gren[B.gsel]=(B.gren[B.gsel]||0)+1)))B.cook=0;else if(held&&B.cook>=0){B.cook+=clamp(t-(B.cookT||t),0,.1);if(B.cook>=BRD.gren.fuse){B.cook=BRD.gren.fuse-.02;bdThrow(H)}}else if(!held&&B.cook>=0)bdThrow(H);B.cookT=t}
  for(const N of B.nades){if(N.done||t<N.t)continue;N.done=true;N.bt=t;const P=bdNadePos(N,t);N.x=P[0];N.z=P[2];N.y=P[1];
    if(N.k==='flash'){bdSnd('flashbang',bdVol(N.x,N.z));for(const f of B.foes)if(!f.dead&&!f.off&&f.k!=='robot'&&Math.hypot(f.x-N.x,f.z-N.z)<K.stunR&&bdLOS(H,[N.x,bdFY0(H,N.x,N.z)+1.2,N.z],[f.x,f.y+1.2,f.z])){f.stunT=t+K.stun;f.cv=null}
      // you: the white-out, and a stumble if it went off close
      {const d=Math.hypot(H.x-N.x,H.z-N.z);if(d<K.stunR&&bdLOS(H,[N.x,bdFY0(H,N.x,N.z)+1.2,N.z],bdEye(H))){B.blind=t+1.5;if(d<BRD.blast.knockR)B.stumT=t+BRD.blast.stumble}}}
    else if(N.k==='gas'){bdSnd('gas',bdVol(N.x,N.z));B.clouds.push({x:N.x,z:N.z,t0:t,until:t+BRD.gren.gasT,next:t})}
    else if(N.k==='emp'){bdSnd('emp',bdVol(N.x,N.z));if(Math.hypot(H.x-N.x,H.z-N.z)<BRD.gren.empR&&B.shield>0){B.shield=0;B.lastHurt=t;bdSay(B,'The EMP has emptied your shield')}{const D=B.drone;if(D&&!D.offT&&Math.hypot(D.x-N.x,D.z-N.z)<BRD.gren.empR){D.offT=t+BRD.gren.empT;D.spk=t;D.hp=0;D.scout=null;bdSay(B,'Your drone was caught in the EMP: offline for '+BRD.gren.empT+' s')}}for(const f of B.foes)if(!f.dead&&f.k==='robot'&&!f.off&&Math.hypot(f.x-N.x,f.z-N.z)<BRD.gren.empR){f.off=true;f.empT=t+BRD.gren.empT;f.spk=t;f.tg=null;bdSnd('robotOff',bdVol(f.x,f.z));bdSay(B,'EMP: the security robot is down for '+BRD.gren.empT+' s')}}
    else{bdSnd('frag',bdVol(N.x,N.z));bdBlast(H,N.x,N.z,K.fragR,K.fragDmg)}}
  // gas hangs where it burst: everyone in it who breathes is hurt twice a second and left coughing
  for(const C of B.clouds){if(t<C.next)continue;C.next=t+.5;const R=BRD.gren.gasR,d=BRD.gren.gasDps*.5;for(const f of B.foes)if(!f.dead&&f.k!=='robot'&&Math.hypot(f.x-C.x,f.z-C.z)<R){bdHurtFoe(H,f,d);f.stunT=Math.max(f.stunT||0,t+.9);f.cv=null}for(const a of(B.allies||[]).concat(bdMates(B)))if(!a.dead&&Math.hypot(a.x-C.x,a.z-C.z)<R)bdHurtAlly(H,a,d);if(Math.hypot(H.x-C.x,H.z-C.z)<R)bdHurtMe(H,d)}
  B.clouds=B.clouds.filter(C=>t<C.until);
  // a robot knocked out by an EMP comes back
  for(const f of B.foes)if(f.empT&&t>f.empT&&f.off&&!f.dead&&!H.secDone){f.off=false;f.empT=0;f.seen=true;f.alertT=t+1}
  B.nades=B.nades.filter(N=>!N.done||t-N.bt<.5)}
function bdAllyGo(H,a,x,z,dt,spd){return bdGoTo(H,a,x,z,dt,spd||BRD.ally.spd)}
function bdAllyTick(H,dt){const B=H.bd,t=W.t,A0=BRD.ally,tr=B.trail;if(!tr.length||Math.hypot(tr[tr.length-1][0]-H.x,tr[tr.length-1][1]-H.z)>.7){tr.push([H.x,H.z]);B.trN=(B.trN||0)+1;if(tr.length>80)tr.shift()}
  const base=(B.trN||0)-tr.length,live=B.foes.filter(f=>!f.dead&&!f.off&&!(f.turned>t));let i=0;const cnt=[0,0];for(const a of B.allies){const n=a.n;if(a.dead){n.fall=clamp((t-a.deadT)/.5,0,1);continue}i++;if(bdReactTick(H,a,dt)){a.state=a.rx&&a.rx.k==='getup'?'getting up':'knocked about';continue}const O=B.teams[a.team||0].order,ti=cnt[a.team||0]++;let moving=false,can=true,drill=false;a.mvd=false;
    if(a.ordN!==O.n){a.ordN=O.n;a.path=null;a.cv=null;a.crouch=0;a.pose=null;a.cvSkip=null;a.cvT=0;a.arr=false;a.wi=null;a.stk=false;a.inP=false;
      if(O.k==='move'){const g=i-1,r=g?1.1:0,an=g*2.4;a.dx=O.x+Math.cos(an)*r;a.dz=O.z+Math.sin(an)*r;if(!lrFloorAt(H.Pl,a.dx,a.dz,bdFY0(H,a.dx,a.dz))||bdBlocked(H,a.dx,bdFY0(H,a.dx,a.dz)+.5,a.dz)){a.dx=O.x;a.dz=O.z}}
      if(O.door){const D=O.door,sl=(ti%2?1:-1)*(D.w/2+.55),bk=.8+.8*Math.floor(ti/2);a.sx=D.ns?D.x+sl:D.x+D.sd*bk;a.sz=D.ns?D.z+D.sd*bk:D.z+sl;if(!lrFloorAt(H.Pl,a.sx,a.sz,bdFY0(H,a.sx,a.sz))||bdBlocked(H,a.sx,bdFY0(H,a.sx,a.sz)+.5,a.sz)){a.sx=D.ns?D.x+sl*.5:D.x+D.sd*(bk+.6);a.sz=D.ns?D.z+D.sd*(bk+.6):D.z+sl*.5}}
      if(O.k==='clear'||O.door){const R=H.Pl.rooms[O.room],pts=bdCoverPts(H,O.room),p=pts.length?pts[(i*5+3)%pts.length]:null;a.dx=p?p.x:R?(R.x0+R.x1)/2+((i%3)-1)*1.5:O.x;a.dz=p?p.z:R?(R.z0+R.z1)/2+((i%2)-.5)*2:O.z}}
    // the threat a soldier takes cover against: the nearest guard he can see (one behind a wall gives no cover to pick), else the nearest; looked at twice a second
    const near=()=>{if(t<(a.nT||0)&&a.nF&&!a.nF.dead&&!a.nF.off)return a.nF;a.nT=t+.5;let b=null,bd=1e9,v=null,vd=1e9;for(const f of live){const d=Math.hypot(f.x-a.x,f.z-a.z);if(d<bd){bd=d;b=f}if(d<vd&&d<A0.see&&bdLOS(H,[a.x,(a.y||0)+1.4,a.z],[f.x,f.y+1.2,f.z])){vd=d;v=f}}return a.nF=v||b};
    // shot at in the open: to the nearest cover first (unless told to hold, or stacked at a door)
    if(O.k!=='hold'&&!O.door&&t-(a.fireT||-99)<BRD.ally.underFire)drill=true;
    else if(O.k==='follow'&&a.join){if(Math.hypot(a.x-H.x,a.z-H.z)<4||bdAllyGo(H,a,H.x,H.z,dt)){a.join=false;a.wi=null;a.path=null}else moving=true}
    else if(O.k==='follow'){
      // each soldier walks your own path point by point (so never through a wall), stopping a little further back than the one ahead
      const goal=(B.trN||0)-1-i*2;if(a.wi==null)a.wi=Math.max(base,goal-6);if(a.wi<base)a.wi=base;
      if(a.wi<=goal){const tg=tr[a.wi-base],dx=tg[0]-a.x,dz=tg[1]-a.z,d=Math.hypot(dx,dz);
        if(d<.4)a.wi++;
        else if(d>9||t-(a.mvT||t)>2.5){a.x=tg[0];a.z=tg[1];a.mvT=t}
        else{const x0=a.x,z0=a.z;bdWalk(H,a,tg[0],tg[1],A0.spd,dt,a.wi<goal);if(Math.hypot(a.x-x0,a.z-z0)>1e-4){moving=true;a.yaw=Math.atan2(dx,dz);a.mvT=t}}}
      else a.mvT=t}
    else if(O.k==='move'||O.k==='clear'){if(!a.arr){a.arr=bdAllyGo(H,a,a.dx,a.dz,dt);moving=!a.arr}if(a.arr&&O.k==='clear')drill=true}
    else if(O.door){
      // stack beside the doorway, out of the line of fire; on the go wait out the fuse, then in and clear
      if(!O.go||t<O.goT+BRD.breach.fuse+.15){if(!a.stk){a.stk=bdAllyGo(H,a,a.sx,a.sz,dt);moving=!a.stk}else a.yaw=Math.atan2(O.door.x-a.x,O.door.z-a.z);can=false}
      else{if(!a.arr){if(!a.inP){a.inP=true;a.path=null}a.arr=bdAllyGo(H,a,a.dx,a.dz,dt);moving=!a.arr}else drill=true}}
    else if(O.k==='cover')drill=true;
    // the cover drill, against the nearest of the garrison still standing
    // (following you under fire, they take cover in the room you are in, so they keep up rather than hang back)
    if(drill){const f=near();if(f){const room=(O.k==='follow'&&bdRoomAt(H,H.x,H.z))||bdRoomAt(H,a.x,a.z);can=bdCoverStep(H,a,A0,room,[f.x,f.y+1.4,f.z],dt,B.allies);moving=a.pose==='walk'}else{a.cv=null;a.crouch=0;a.pose=null}}
    // fire on a guard it can see
    if(t>a.pickT){a.pickT=t+.5;a.tg=null;let bd=A0.see;for(const f of live){const dd=Math.hypot(f.x-a.x,f.z-a.z);if(dd<bd&&bdSeeAny(H,[a.x,(a.y||0)+1.4,a.z],f)){bd=dd;a.tg=f}}}
    const f=a.tg,eng=f&&!f.dead&&!f.off;if(eng){if(n.fig)n.fig.aimP=Math.atan2(f.y+1.2-1.4,Math.max(.5,Math.hypot(f.x-a.x,f.z-a.z)));if(!a.crouch)a.yaw=Math.atan2(f.x-a.x,f.z-a.z);if(can&&!a.crouch&&t>a.next){a.next=t+1/A0.rof*(.7+Math.random()*.6);const vis=bdVis(H,[a.x,(a.y||0)+1.4,a.z],f),part=vis.pts.length?vis.pts[Math.floor(Math.random()*vis.pts.length)]:null,pp=part?part.p:[f.x,f.y+1.2,f.z],hit=!!part&&Math.random()<A0.acc*(BRD.seenMin+(1-BRD.seenMin)*vis.frac);B.fx.push({src:a,nn:n,sh:1.4,a:[a.x,(a.y||0)+1.4,a.z],b:[pp[0]+(hit?0:(Math.random()-.5)*1.2),pp[1],pp[2]+(hit?0:(Math.random()-.5)*1.2)],t,c:[.4,.9,1]});bdSnd('allyFire',bdVol(a.x,a.z));a.shotN=(a.shotN||0)+1;if(hit)bdHurtFoe(H,f,bdHitDmg(A0.dmg,part,vis.frac));a.burst=(a.burst||A0.burst)-1;if(a.burst<=0){a.burst=A0.burst;a.burstDone=true}}}
    a.state=O.door&&!O.go?(a.stk?'stacked':'stacking'):moving?'moving':drill&&a.cv?(a.cv.st==='peek'?'firing':'in cover'):eng?'firing':O.k==='hold'||a.arr?'holding':'with you';
    {const mvg=bdGait(a,n,dt,eng&&!a.crouch?Math.atan2(f.x-a.x,f.z-a.z):O.door&&a.stk&&!O.go?Math.atan2(O.door.x-a.x,O.door.z-a.z):null);n.fig.act=a.crouch?'crouch':mvg?'walk':a.pose==='aim'||eng?'aimfire':'ready'}}}
function bdRobotMesh(){const key='bd_robot';if(MESH[key])return MESH[key];const g=new GB(),B=[.3,.32,.36],D=[.12,.12,.14],R=[1,.2,.15];for(const s of[-1,1]){g.set(s*.34,.75,-.12,cvRx(.35)).box(.2,.8,.24,D);g.set(s*.34,.3,.08,cvRx(-.4)).box(.18,.7,.2,B);g.set(s*.34,.05,.16).box(.3,.1,.5,D);g.set(s*.62,1.45,.25).box(.2,.24,.9,D);g.set(s*.62,1.45,.75).box(.08,.08,.2,R,.6);g.set(s*.5,1.5,-.05).box(.16,.36,.4,B)}
  g.set(0,1.4,0).box(.8,.8,.6,B);g.set(0,1.05,0).box(.5,.3,.4,D);g.set(0,1.95,.05).box(.5,.3,.46,D);g.set(0,1.97,.29).box(.42,.1,.02,R,1);g.set(0,1.45,.31).box(.3,.3,.02,[.95,.72,.1],.4);g.set(.2,2.2,-.1).box(.03,.3,.03,D);g.T=null;return MESH[key]=g.upload()}
function bdCrate(P,x,z,w,d,h,y){bdCover(P,x,z,w/2,d/2,h,y||0);(P.cv=P.cv||[]).push([x,z,w,d,h,y||0])}
// ---- STEP 4 (6 Dec 2026): every boarding is built from a LAYOUT (bdLayout, 16…db_bdlayout.js): its compartments in route order,
// the doors between them (each with its kind: 'bulk' opens when the compartment before it is clear, 'lock' is hacked, 'key'
// wants the officer's key or a harder hack; none is an open doorway), cover, posts, the robots, the security console, the
// objective (the helm, or a station's command console), the officer's compartment, the boarding tube and where you start.
// Nothing below names a compartment or a door: the escort's breach, crew mess, engineering and bridge are one layout of many.
function bdGK(H,id){const D=H&&H.Pl&&H.Pl.gk;return D&&D[id]||(id==='g0'?'bulk':id==='g2'?'key':'lock')}
// where a guard left alone falls back to: the next compartment along the main route (from a side room: the one after its parent)
function bdFallTo(H,room){const Pl=H.Pl,m=Pl.main||Pl.ord||[],R=Pl.rooms[room],i=m.indexOf(R&&R.par||room);return i>=0?m[i+1]:undefined}
// the door into a compartment (each has one: the layouts are trees from the breach)
function bdDoorIn(Pl,room){return(Pl.doors||[]).find(d=>d.B&&d.B.id===room&&d.A&&d.A.id!==room)||null}
function bdShipPlan(H){const M=H.mis,L=M.lay||(M.lay=bdLayout(M)),S0=iwStyle(M.owner,0,'me'),P=iwPlan(S0,prHash('bd'+M.name)%997);P.lay=L;P.names={};P.gk={};P.ord=L.rooms.map(r=>r.id);P.main=L.rooms.filter(r=>!r.par).map(r=>r.id);P.keyRoom=L.keyRoom;P.obj=L.obj;P.gw={};
  for(const r of L.rooms){P.names[r.id]=r.name;P.room(r.id,r.name,r.x0,r.x1,r.z0,r.z1,r.y||0,r.h,{cell:2,nozone:!!(r.stair||r.lift||r.drop)});P.gw[r.id]=r.gw;if(r.par)P.rooms[r.id].par=r.par}
  for(const d of L.doors){P.door(d.a,d.b,d.c,d.w||2.4,{gate:d.gate,la:d.la,lb:d.lb,top:d.top});const D=P.doors[P.doors.length-1];D.L=d;if(d.clearMsg)D.clearMsg=d.clearMsg;if(d.gate)P.gk[d.gate]=d.kind}
  for(const r of L.rooms)if(r.use)P.rooms[r.id].use=r.use;
  // a window band through the wall onto the compartment before (flight control over the hangar deck): glass, so it is seen
  // through but blocks walking and shots (the gap between the rooms has no floor and stops a beam); the doorway is left as it is
  for(const r of L.rooms)if(r.win&&r.winTo&&P.rooms[r.winTo]){const[a0,a1,y0,y1]=r.win,ds=L.doors.filter(x=>x.a===r.winTo&&x.b===r.id).map(x=>x.c).sort((a,b)=>a-b),segs=[];{let u=a0;for(const c of ds){segs.push([u,c-1.6]);u=c+1.6}segs.push([u,a1])}
    for(const[u0,u1]of segs)if(u1-u0>.8){P.rooms[r.id].gaps.s.push([u0,u1,y0,y1,1]);P.rooms[r.winTo].gaps.n.push([u0,u1,y0,y1,1])}}
  // cover
  const ly=(x,z)=>{for(const r of L.rooms)if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return r.y||0;return 0};for(const c of L.crates)bdCrate(P,c[0],c[1],c[2],c[3],c[4],ly(c[0],c[1]));
  // the hangar's craft: their hulls stand in as cover (a crate if the model is not there). (user, 6 Dec 2026: "the enemy is firing right
  // through them") the blocker is the hull itself, from its belly (0.95 m: legs show under it) to its top, so every beam and every look, yours and theirs (all through bdBlocked), stops at it
  for(const c of L.craft||[]){const h=bdCraftHull(M.owner,c.cls);const cy=ly(c.x,c.z);if(!h){bdCrate(P,c.x,c.z,3,5,1.3,cy);continue}const sp={x:c.x,z:c.z,y:cy};P.hulls.push({sp,h});P.so(c.x,c.z,clamp(h.lw||h.hw*.6,.9,3.2),clamp(h.ll||h.hl*.6,1.4,4.8),cy);bdHullCover(P,sp,h)}
  // the garrison
  // the garrison is placed when the boarding starts (bdGarrison: all of it, by BRD.gar); these are extra posts it can use
  P.foes=(L.robots||[]).map(r=>({room:r.room,x:r.x,z:r.z,y:ly(r.x,r.z),yaw:r.yaw||0,k:'robot',face:r.face,emp:r.emp?1:0,ei:r.ei|0}));P.posts=L.posts||{};
  // stations: the way back, the doors, the security console, the objective
  P.stn('retreat',L.retreat[0],L.retreat[1],ly(L.retreat[0],L.retreat[1]),L.retreat[2],L.retreat[3],L.retreat[4]||'Boarding tube',M.ex?'end the exercise':'fall back to your ship',{retreat:1,ly:2.6});
  // (9 Dec 2026, Matt's Brood wreck: "the torch didn't work") a door's lock stands at the door's own floor: a lock at the top of a
  // collapsed deck or a stairwell stood at the slope's foot height, out of reach (no hack, no torch) from where you stand by it
  const dly=(d,x,z)=>{const D=P.doors.find(o=>o.gate===d.gate),y=ly(x,z);return D&&Math.abs((D.y||0)-y)>1.2?(D.y||0):y};
  for(const d of L.doors)if(d.gate){const s=d.stn,k=d.kind;P.stn(d.gate,s[0],s[1],dly(d,s[0],s[1]),s[2],s[3],d.sname||(k==='bulk'?'Bulkhead':k==='key'?'Officer\'s door':'Door lock'),d.ssub||(k==='bulk'?'opens when this compartment is clear · T: torch, then trace the line':k==='key'?'F: the officer\'s key, or hack it · T: cut it':'F: hack it · T: cut it'),{gate:d.gate,ly:d.ly||2.3})}
  for(const r of L.robots||[])if(r.emp)P.stn('emp'+(r.ei|0),r.x,r.z-1.15,ly(r.x,r.z),r.x,r.z,'Heavy laser emplacement','F: man it once its crew is down',{empGun:1,ei:r.ei|0,ly:2.3});
  if(L.sec){const q=L.sec;P.prop('console',q.p[0],q.p[1],ly(q.x,q.z),q.p[2],{c:[.9,.3,.3]});P.stn('sec',q.x,q.z,ly(q.x,q.z),q.p[0],q.p[1],'Security console',(L.robots||[]).length>1?'hack it: shut the robots down':'hack it: shut the robot down',{sec:1,ly:2.3})}
  {const q=L.obj;P.prop('console',q.p[0],q.p[1],ly(q.x,q.z),q.p[2],q.pa||{});P.stn('helm',q.x,q.z,ly(q.x,q.z),q.p[0],q.p[1],q.name||'Helm',q.sub||'take the ship',{helm:1,ly:2.3})}
  for(const q of L.props||[])P.prop(q[0],q[1],q[2],q[3]||ly(q[1],q[2]),q[4]||0,q[5]||{});
  P.extra=(g,gl,glow,fires,K)=>{const{bx,v}=K,C2=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.2,.27,.4]];(P.cv||[]).forEach(([x,z,w,d,h,y0],i)=>{y0=y0||0;if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.crate){IW_ART.crate({f:(a,b,c)=>g.set(a,b,c)},x,y0,z,w,h,d,v(i%3?S0.metal:C2[i%4],.08),i);g.T=null;if(h<1.5)bx(x,y0+h+.045,z,w*.5,.012,d*.5,[.95,.72,.1],.3);return}bx(x,y0+h/2,z,w,h,d,v(i%3?S0.metal:C2[i%4],.08));bx(x,y0+h-.03,z,w+.06,.06,d+.06,[.1,.1,.12]);bx(x,y0+.05,z,w+.06,.08,d+.06,[.1,.1,.12]);if(h<1.5)bx(x,y0+h+.02,z,w*.6,.02,d*.6,[.95,.72,.1],.3)});
    // the breach: a cut ring in the hull with your boarding tube beyond it (a station's boarding is a docking collar: the same ring for now)
    const r=L.ring||[0,0];if(!P.rooms.bay){g.set(r[0],1.5,r[1]-.08,cvRx(Math.PI/2)).torus(1.5,.14,14,5,[1,.5,.15],1);g.set(r[0],1.5,r[1]-.03,cvRx(Math.PI/2)).cyl(1.42,1.42,.04,14,[.02,.02,.03])}g.T=null;glow.push([r[0],1.6,r[1]-1.2,[1,.5,.2],.9,5]);for(let i=0;i<7;i++)bx(r[0]-1.4+i*.5+Math.sin(i*5)*.2,.05,r[1]-.5-((i*7)%4)*.2,.3,.08,.24,v(S0.metal,.2));
    // the layout's own dressing (none for the escort)
    if(L.dress)try{L.dress(g,K,S0)}catch(e){lrErr(e)}};
  P.spawn=L.spawn.slice();return P}
// a craft on a hangar deck, in the owner's own design where the model pack has it
function bdCraftHull(owner,cls,len){len=len||9;let fac=owner;try{fac=meshFac({side:owner,fac:owner,cls,tiers:{},tune:{}})}catch(e){}try{const h0=lrHull(fac,cls,1);if(h0&&h0.hl>0)return lrHull(fac,cls,len/2/h0.hl)}catch(e){}return null}
// each emplacement's crew: the nearest defender of its compartment (not the officer), at its side, staying there
function bdEmpCrew(H){const B=H.bd;for(const e of B.foes){if(!e.emp)continue;let g=null,bd=1e9;for(const f of B.foes){if(f.k!=='guard'||f.dead||f.key||f.crewOf||f.room!==e.room)continue;const d=Math.hypot(f.x-e.x,f.z-e.z);if(d<bd){bd=d;g=f}}if(!g)continue;
  const x=e.x+Math.cos(e.yaw0)*1.1,z=e.z-Math.sin(e.yaw0)*1.1;g.x=x;g.z=z;g.yaw=e.yaw0;g.home=[x,z];g.post={x,z,low:false,role:'crew',yaw:e.yaw0};g.noCov=true;g.crewOf=e;e.crew=g;if(g.n){g.n.x=x;g.n.z=z;g.n.yaw=e.yaw0;g.n.role='crew'}}}
// a wave of reinforcements: from the nearest compartment you can reach and have not cleared (its far end, where the crew
// hatch is); they come for you. They are the garrison's own: nothing is added to it, and each one put down takes its share off.
function bdWave(H){const B=H.bd,K=BRD.reinf,ord=H.Pl.ord,me=bdRoomAt(H,H.x,H.z)||H.room,M=H.Pl.rooms[me];B.waves=(B.waves||0)+1;B.waveT=W.t+K.every;if(!M)return;
  // the nearest compartments first; only those with a way through to you
  const mi=ord.indexOf(me),pool=B.foes.filter(f=>!f.dead&&!f.off&&f.k!=='robot'&&!f.fall&&f.room!==me&&!f.key).sort((a,b)=>Math.abs(ord.indexOf(a.room)-mi)-Math.abs(ord.indexOf(b.room)-mi)||Math.hypot(a.x-H.x,a.z-H.z)-Math.hypot(b.x-H.x,b.z-H.z));let sent=0,from='';
  for(const f of pool){if(sent>=K.size)break;if(!bdPath(H,f.x,f.z,H.x,H.z))continue;f.seen=true;f.alertT=W.t+.6;f.burst=BRD.g.burst;f.thr=bdEye(H);f.zz=false;f.post=null;f.cv=null;f.crouch=0;
    f.fall={room:me,x:clamp(H.x+(Math.random()-.5)*4,M.x0+1,M.x1-1),z:clamp(H.z+(Math.random()-.5)*4,M.z0+1,M.z1-1)};f.fell=true;f.path=null;from=f.room;sent++}
  if(sent){bdSnd('alarm');bdSay(B,'Reinforcements from '+((H.Pl.names&&H.Pl.names[from])||from).toLowerCase())}return sent}
function bdGateOpen(H,id,why){const g=H.gates[id];if(!g||g.open)return;g.open=true;g.sealed=false;bdSnd('door');bdSay(H.bd,why||'Door open')}
function bdAlarm(H){const B=H.bd;if(B.alarm)return;B.alarm=true;B.blown=true;B.waveT=W.t+BRD.reinf.first;bdSnd('alarm');for(const id in H.gates)if(!H.gates[id].open)H.gates[id].sealed=true;for(const f of B.foes)if(!f.dead&&!f.off){f.seen=true;f.alertT=Math.min(f.alertT,W.t+.4)}B.rallied=true;B.G=bdGarG(B);bdSay(B,'ALARM: the doors are sealed. Cut them with the torch.')}
function bdHackStart(H,what,tier){const K=BRD.hack,n=K.len[tier],code=[];for(let i=0;i<n;i++)code.push(1+Math.floor(Math.random()*K.sym));const hd=H.bd&&H.bd.drone&&H.bd.drone.k==='hacker'&&!H.bd.drone.offT;H.hack={what,tier,code,tries:K.tries[tier]+(bdHas(H.bd,'hackkit')?BRD.util.hackkit.tries:0)+(hd?1:0),guess:[],log:[],first:hd?code[0]:0};lrPanel('hack')}
function bdHackKey(H,d){const Q=H.hack;if(!Q||d<1||d>BRD.hack.sym)return;bdSnd('hackKey');Q.guess.push(d);if(Q.guess.length<Q.code.length){lrPanelDraw();return}
  const g=Q.guess,c=Q.code;let ex=0,inx=0;const cu=[],gu=[];for(let i=0;i<c.length;i++){if(g[i]===c[i])ex++;else{cu.push(c[i]);gu.push(g[i])}}for(const x of gu){const j=cu.indexOf(x);if(j>=0){inx++;cu.splice(j,1)}}Q.log.push({g:g.slice(),ex,inx});Q.guess=[];Q.tries--;
  if(ex===c.length){const w=Q.what;H.hack=null;lrPanel(null);bdSnd('hackOk');if(w==='sec'){const rs=H.bd.foes.filter(f=>f.k==='robot'&&!f.dead);for(const r of rs){r.off=true;r.empT=0;bdSnd('robotOff',bdVol(r.x,r.z))}if(rs.length)bdSay(H.bd,rs.length>1?'The security robots are shut down':'The security robot is shut down');if(H.bd.alarm){H.bd.alarm=false;H.bd.alarmOff=true;bdSay(H.bd,'Security console: robot shut down, alarm silenced (sealed doors stay sealed)')}H.secDone=true}else bdGateOpen(H,w,'Lock open');return}
  if(Q.tries<=0){H.hack=null;lrPanel(null);bdSnd('hackBad');bdAlarm(H);return}bdSnd('hackBad',.5);lrPanelDraw()}
function bdHackHtml(H){const Q=H.hack;if(!Q)return'';const SY=['','▲','■','●','◆'],CO=['','#7fe9ff','#ffd27a','#ff8f6b','#9fe89f'],sym=d=>`<span style="color:${CO[d]};font-size:22px;margin:0 3px">${SY[d]}</span>`;
  let h=`<div class="c-title" style="font-size:19px">${Q.what==='sec'?'Security console':'Door lock'} · tier ${Q.tier+1}</div><div class="c-sub" style="margin:4px 0 10px">Find the ${Q.code.length}-symbol code. After each try: <b>✓</b> right symbol in the right place, <b>~</b> right symbol in the wrong place. Run out of tries and the alarm goes.</div>`;
  h+=`${Q.first?`<div class="note" style="margin:0 0 8px">${esc(BRD.drones.hacker.name)} reads the first symbol: ${sym(Q.first)}</div>`:''}<div style="text-align:left;min-height:60px">${Q.log.map(l=>`<div>${l.g.map(sym).join('')} <span class="note" style="margin:0 0 0 10px">✓ ${l.ex} · ~ ${l.inx}</span></div>`).join('')}<div>${Q.guess.map(sym).join('')}${'<span style="opacity:.3;font-size:22px;margin:0 3px">_</span>'.repeat(Q.code.length-Q.guess.length)}</div></div>`;
  h+=`<div class="act" style="justify-content:center;gap:8px;margin-top:10px">${[1,2,3,4].slice(0,BRD.hack.sym).map(d=>`<button class="btn pri" type="button" data-lr="hk" data-arg="${d}">${sym(d)} <kbd>${d}</kbd></button>`).join('')}</div><div class="note" style="margin:10px 0 0">Tries left: <b>${Q.tries}</b> · the fight goes on round you · <kbd>Esc</kbd> steps back (the lock keeps what you learned)</div>`;return h}
function bdShipUse(H,s){const B=H.bd,M=H.mis;if(s.retreat){bdEnd(H,'retreat');return true}
  if(s.gate){const g=H.gates[s.gate],k=bdGK(H,s.gate);if(g.open){bdSay(B,'It is open');return true}
    if(g.sealed){bdSnd('doorNo');bdSay(B,'Sealed by the alarm: T cuts it with the torch');return true}
    if(k==='bulk'&&bdHas(B,'keyring')){bdGateOpen(H,s.gate,'Your key ring opens the bulkhead');return true}
    if(k==='bulk'){bdSnd('doorNo');bdSay(B,'The bulkhead opens when this compartment is clear · T cuts it with the torch');return true}
    const D=H.Pl.doors.find(d=>d.gate===s.gate),dn=(D&&D.la||'the door').toLowerCase();
    if(k==='key'&&B.key){bdGateOpen(H,s.gate,'The key opens the '+dn+' door');return true}
    // a lock: the hacking puzzle (a key door's is a tier harder, and the officer's key spares you it)
    if(k==='key'&&(!H.hack||H.hack.what!==s.gate))bdSay(B,'No key: hacking the lock (the officer in '+((H.Pl.names[H.Pl.keyRoom]||'').toLowerCase())+' carries the key)');
    if(!H.hack||H.hack.what!==s.gate)bdHackStart(H,s.gate,Math.min(2,M.tier+(k==='key'?1:0)));else lrPanel('hack');return true}
  if(s.empGun){const f=B.foes.find(o=>o.emp&&(o.ei|0)===s.ei);if(!f||f.dead){bdSay(B,'The emplacement is wrecked');return true}
    if(H.manEmp===f){bdEmpLeave(H);return true}if(!f.captured&&bdEmpManned(f)){bdSay(B,'Its crew still holds it: put them down first');return true}
    f.captured=true;f.off=true;f.tg=null;H.manEmp=f;s.ovHide=1;B.empPrev=B.wpn;B.wpn='emp';B.upg={};B.heat=0;B.lock=0;bdSnd('swapIn');bdSay(B,'You have the heavy laser: hold fire · F lets go');return true}
  if(s.sec){if(H.secDone){bdSay(B,bdRobots(B).length>1?'The robots are already shut down':'The robot is already shut down');return true}if(!H.hack||H.hack.what!=='sec')bdHackStart(H,'sec',Math.min(2,M.tier+1));else lrPanel('hack');return true}
  if(s.helm){const O=H.Pl.obj||{};if(B.foes.some(f=>f.room===O.room&&!f.dead&&!f.off)){bdSay(B,O.clearTxt||`Clear the ${(H.Pl.names[O.room]||'bridge').toLowerCase()} first`);return true}if(M.real){lrPanel('prize');return true}bdEnd(H,'win');return true}return false}
// the line at the top: the next shut door along the main route, then the objective's compartment, then the objective
function bdObjective(H){const B=H.bd,Pl=H.Pl,O=Pl.obj||{},nr=n=>(n||'').toLowerCase();
  for(const D of Pl.doors){if(!D.gate||!H.gates[D.gate]||H.gates[D.gate].open)continue;if(D.B.par)continue;const d=D.L||{},k=bdGK(H,D.gate);
    if(k==='bulk')return!B.clear[D.A.id]?(d.obClear||`Clear the ${nr(D.A.name)}`):(d.obOpen||'Open the bulkhead');
    if(k==='lock')return d.ob||`${D.B.name}: hack the door lock (or cut it)`;
    const nrb=bdRobots(B).length;return B.key?`Open the ${nr(D.la)} door with the key`:`${D.la} door: take the officer's key (or cut it)${nrb?` · the security console shuts the robot${nrb>1?'s':''} down`:''}`}
  return!B.clear[O.room]?(O.clearObj||`Clear the ${nr(Pl.names[O.room])}`):(O.useTxt||'Take the helm')}
// (STAGE 5) the co-op pilots aboard (the host's fight only; empty otherwise)
function bdMates(B){return B&&B.mates?Object.values(B.mates):[]}
function bdEmpLeave(H){const B=H.bd;if(!H.manEmp)return;for(const s of H.st||[])if(s.empGun)s.ovHide=0;H.manEmp=null;B.wpn=B.empPrev&&BRD.wpn[B.empPrev]?B.empPrev:'carbine';B.upg=bdFoot().upg[B.wpn]||{};B.heat=0;B.lock=0;bdSnd('swapOut');bdSay(B,'You let go of the heavy laser')}
function bdRobots(B){return B.foes.filter(f=>f.k==='robot'&&!f.emp)}
// an emplacement: manned while its crew stands beside it; it only swings through its arc
function bdEmpManned(f){const c=f.crew;return!!(c&&!c.dead&&!(c.stunT>W.t)&&Math.hypot(c.x-f.x,c.z-f.z)<BRD.emp.crewR)}
function bdEmpArc(f,x,z){let d=Math.atan2(x-f.x,z-f.z)-(f.yaw0||0);while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return Math.abs(d)<=BRD.emp.arc}
// the garrison's strength in companies: its defenders still standing, four to a company, with the robot's loss and the alarm's rally
function bdGarG(B){const n=B.foes.filter(f=>f.k!=='robot'&&!f.dead).length;return n/BRD.co.size*(B.robotOut?1-BRD.shift.robot:1)*(B.rallied?1-BRD.shift.alarm:1)}
// a squad of your soldiers at the breach (n of them, split between the two fire teams); 'join': they come up to you first
function bdSquad(H,n,join,team){const B=H.bd;let col=[.6,.7,.8];try{col=hexRGB(coCol(pkeyOf(S.player)))}catch(e){}
  for(let i=0;i<n;i++){const L=iwLivery('ally','pilot',i%2?2:0,col);L.A=mixC(col,[.45,.47,.52],.4);L.B=scaleC(col,.5);const x=(i%2?1:-1)*(1+.5*Math.floor(i/2)),z=-1.2-.9*Math.floor(i/2),k=B.allies.length,nn={x,z,y:0,yaw:Math.PI,sp:1.1,ph:k*1.3,fig:{L,act:'ready',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:k,sit:false}};H.Pl.npc.push(nn);
    B.allies.push({x,z,y:0,yaw:Math.PI,hp:BRD.ally.hp,dead:false,share:1/BRD.co.size,n:nn,next:0,pickT:0,team:team===undefined?i%2:team,sq:B.sq||0,join:!!join})}}
// the whole garrison at its posts (6 Dec 2026, user: "They should already be in defensive positions since we're boarding"): the
// defenders of each compartment (BRD.gar) take, in turn, the cover that hides them from the way in, posts either side of that
// doorway, overwatch at the far end, then the rest of the room; every one faces the way in, ready (crouched behind a low crate)
function bdGarrison(H,G){const K=BRD.gar,Pl=H.Pl,ord=Pl.ord,N=Math.max(1,Math.round(G*BRD.co.size)),Wt=ord.map(r=>Pl.gw&&Pl.gw[r]!=null?Pl.gw[r]:K.w[r]||1),ws=Wt.reduce((a,b)=>a+b,0),raw=Wt.map(w=>N*w/ws),cnt=raw.map(Math.floor);
  raw.map((v,i)=>[v-cnt[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,N-cnt.reduce((a,b)=>a+b,0)).forEach(q=>cnt[q[1]]++);
  // (random layouts, 7 Dec 2026) every compartment on the route holds someone while there are defenders enough: one from the most
  // crowded compartment for each empty one (connectors, stairs and lifts excepted; a dead end may stay empty)
  {const Ls=Pl.lay&&Pl.lay.rooms;if(Ls&&Pl.lay.random){const core=ord.map((r,i)=>{const R=Ls.find(o=>o.id===r);return R&&!R.par&&!R.stair&&!R.lift&&!R.turn&&r!=='bay'?i:-1}).filter(i=>i>=0);if(N>=core.length+2)for(const i of core)if(!cnt[i]){const m=cnt.indexOf(Math.max(...cnt));if(cnt[m]>1){cnt[m]--;cnt[i]++}}}}
  // the officer with the key is always in his compartment (the layout's keyRoom)
  {const ki=ord.indexOf(Pl.keyRoom);if(ki>=0&&!cnt[ki]){const m=cnt.indexOf(Math.max(...cnt));cnt[m]--;cnt[ki]++}}
  const free=(x,z,R,got)=>x>R.x0+.8&&x<R.x1-.8&&z>R.z0+.8&&z<R.z1-.8&&!!lrFloorAt(Pl,x,z,bdFY0(H,x,z))&&!bdBlocked(H,x,bdFY0(H,x,z)+.5,z)&&!bdBlocked(H,x,bdFY0(H,x,z)+1.3,z)&&got.every(q=>Math.hypot(q.x-x,q.z-z)>=K.space);
  ord.forEach((room,ri)=>{const R=Pl.rooms[room],n=cnt[ri];if(!R||!n)return;
    // the way in: the doorway from the compartment before (the breach: your boarding tube)
    const D=bdDoorIn(Pl,room),ex=D?D.x:Pl.spawn[0],ez=D?D.z:Pl.spawn[1],th=[ex,bdFY0(H,ex,ez)+1.5,ez],inz=Math.sign(((R.z0+R.z1)/2)-ez)||-1,got=[],face=(x,z)=>Math.atan2(ex-x,ez-z),
      add=(x,z,low,role)=>{if(got.length<n&&free(x,z,R,got))got.push({x,z,low:!!low,role,yaw:face(x,z)})};
    const nOver=Math.round(n*K.over),nDoor=Math.ceil(n*K.door);
    for(const c of bdCoverPts(H,room).slice().sort((a,b)=>Math.hypot(a.x-ex,a.z-ez)-Math.hypot(b.x-ex,b.z-ez))){if(got.length>=n-nOver)break;if(!bdLOS(H,[c.x,bdFY0(H,c.x,c.z)+(c.low?.8:1.5),c.z],th))add(c.x,c.z,c.low,'cover')}
    for(let k=0;got.length<n-nOver&&k<nDoor*3;k++){const sd=k%2?1:-1,dd=3+Math.floor(k/2)*1.4;add(ex+sd*(1.6+.6*Math.floor(k/2)),ez+inz*dd,false,'door')}
    for(let k=0;got.length<n&&k<8;k++)add((R.x0+R.x1)/2+((k%3)-1)*2.2,(inz<0?R.z0+1.4:R.z1-1.4)-inz*1.2*Math.floor(k/3),false,'over');
    for(const q of(Pl.posts&&Pl.posts[room])||[])add(q[0],q[1],false,'hold');
    for(let k=0;got.length<n&&k<400;k++){const u=(k*.618034)%1,v=(k*.381966+.5)%1;add(R.x0+1+u*(R.x1-R.x0-2),R.z0+1+v*(R.z1-R.z0-2),false,'hold')}
    got.forEach((q,i)=>{const f=bdGuard(H,q.x,q.z,q.yaw,{room});f.post=q;f.crouch=q.low?1:0;f.n.act=q.low?'crouch':'ready';if(f.n.fig)f.n.fig.act=f.n.act;if(room===Pl.keyRoom&&!H.bd.foes.some(o=>o.key)&&q.role!=='door'){f.key=1;f.n.role='officer'}});
    if(room===Pl.keyRoom&&!H.bd.foes.some(o=>o.key)){const f=H.bd.foes.find(o=>o.room===room&&o.k!=='robot');if(f){f.key=1;f.n.role='officer'}}});
  return N}
// who is thought for (BRD.gar.live): the defenders in your compartment, those open to it, those your soldiers are in, and any
// on the move, and those alerted near you; past the cap the nearest. The rest stand at their posts, counted, until you come near (f.zz).
function bdWake(H){const B=H.bd,K=BRD.gar,Pl=H.Pl;if(!H.gates||!Pl.rooms||!H.mis){for(const f of B.foes)f.zz=false;return}
  const near=new Set([bdRoomAt(H,H.x,H.z)||H.room]);for(const a of(B.allies||[]).concat(bdMates(B)))if(!a.dead)near.add(bdRoomAt(H,a.x,a.z));
  for(const id of[...near])for(const D of Pl.doors||[]){if(D.gate&&H.gates[D.gate]&&!H.gates[D.gate].open)continue;if(D.A&&D.B){if(D.A.id===id)near.add(D.B.id);if(D.B.id===id)near.add(D.A.id)}}
  const cand=[];for(const f of B.foes){if(f.dead||f.off){f.zz=false;continue}if(f.fall||f.inv&&W.t<f.inv.until||f.seen&&near.has(f.room)){f.zz=false;continue}if(near.has(f.room))cand.push(f);else f.zz=true}
  const busy=B.foes.filter(f=>!f.dead&&!f.off&&!f.zz&&(f.seen||f.fall)).length,room=Math.max(0,K.live-busy);cand.sort((a,b)=>Math.hypot(a.x-H.x,a.z-H.z)-Math.hypot(b.x-H.x,b.z-H.z));cand.forEach((f,i)=>f.zz=i>=room)}
// N: the next company called aboard now (not waiting for those aboard to fall), as team Charlie, while you have companies left
function bdCall(H){const B=H.bd,K=BRD.co,t=W.t;if(!B.allies||!H.mis||B.down)return;if(B.callT){bdSay(B,`The next company is already on its way: ${Math.ceil(B.callT-t)} s`);return}
  if(t<(B.callCd||0)){bdSay(B,`You can call again in ${Math.ceil(B.callCd-t)} s`);return}const aboard=B.allies.filter(a=>!a.dead&&!a.pid).length,n=Math.min(K.size,Math.round((B.A-aboard/K.size)*K.size+1e-6));
  if(n<=0){bdSnd('doorNo');bdSay(B,'No companies left to call');return}B.callT=t+K.callT;B.callN=n;B.callCd=t+K.callCd;bdSnd('order');bdSay(B,`Next company called: ${n} soldier${n===1?'':'s'} aboard in ${K.callT} s, as team Charlie`)}
function bdShipTick(H,dt){const B=H.bd,t=W.t;
  // compartments cleared, the robot out of action: the garrison's strength falls
  // a bulkhead opens when the compartment before it is clear
  for(const id of H.Pl.ord){if(B.clear[id])continue;if(!B.foes.some(f=>f.room===id&&f.k!=='robot'&&!f.dead)){B.clear[id]=1;bdSay(B,`${H.Pl.names[id]} clear`);for(const D of H.Pl.doors)if(D.gate&&D.A&&D.A.id===id&&bdGK(H,D.gate)==='bulk'&&H.gates[D.gate]&&!H.gates[D.gate].sealed)bdGateOpen(H,D.gate,D.clearMsg||`${H.Pl.names[id]} clear: the bulkhead opens`)}}
  {const rs=bdRobots(B);if(rs.length&&!B.robotOut&&rs.every(r=>r.dead||r.off||r.turned>t))B.robotOut=1}
  B.G=bdGarG(B);
  // your squad all down: the next company comes aboard through the breach, while you have companies left
  if(B.callT&&t>=B.callT){const n=B.callN;B.callT=0;B.callN=0;while(B.teams.length<3)B.teams.push({order:{k:'follow',n:0}});B.sq=(B.sq||0)+1;bdSquad(H,n,true,2);bdSnd('order');bdSay(B,`Team Charlie is aboard: ${n} soldier${n===1?'':'s'}`)}
  {const live=B.allies.some(a=>!a.dead&&!a.pid),n=Math.min(BRD.co.size,Math.round(B.A*BRD.co.size+1e-6));
    if(!live&&n>0&&!B.down&&!B.callT){if(!B.coT){B.coT=t+BRD.co.nextT;bdSay(B,'Your squad is down: the next company is coming aboard')}else if(t>=B.coT){B.coT=0;B.sq=(B.sq||0)+1;bdSquad(H,n,true);bdSnd('order');bdSay(B,`The next company is aboard: ${n} soldier${n===1?'':'s'}`)}}else B.coT=0}
  if(H.manEmp){const f=H.manEmp,s=H.st.find(q=>q.empGun&&q.ei===(f.ei|0));if(f.dead||B.down||!s)bdEmpLeave(H);else{H.x=s.x;H.z=s.z;f.yaw=H.yaw}}
  if(B.drop&&Math.hypot(B.drop.x-H.x,B.drop.z-H.z)<1.6){B.drop=null;B.key=true;bdSnd('pickup');bdSay(B,'You have the officer\'s key')}
  // the torch
  // the torch: it cuts only while you hold fire with your aim on the line, just ahead of where the seam has reached
  if(B.cut){const c=B.cut,g=H.gates[c.id],K=BRD.torch;c.on=false;if(g.open||B.down||Math.hypot(c.x-H.x,c.z-H.z)>BRD.torchR){B.cut=null;if(!g.open&&!B.down)bdSay(B,'Too far from the door: the torch is out')}
    else if(B.trig&&!H.panel){const a=bdCutAim(H,c);let ok=false;if(a)for(const dd of[0,.12,.24]){const p=bdCutAt(c,c.d+dd);if(Math.hypot(a[0]-p[0],a[1]-p[1])<K.tol){ok=true;break}}
      if(ok){c.on=true;c.d+=K.spd*dt*(bdHas(B,'torch')?BRD.util.torch.k:1);c.t=c.d/c.len*BRD.torchT;if(t>(c.snd||0)){c.snd=t+.13;bdSnd('torch')}
        if(c.d>=c.len){B.cut=null;bdGateOpen(H,c.id,'Cut through: the panel drops');const D=c.D;for(const f of B.foes)if(!f.dead&&!f.off&&Math.hypot(f.x-D.x,f.z-D.z)<16){f.seen=true;f.alertT=Math.min(f.alertT,t+.3)}}}
      else if(t>(c.offS||0)){c.offS=t+1.2;bdSay(B,'Off the line: bring the torch back to the bright mark')}}}
  {const K=BRD.reinf,r=bdRobots(B).find(r=>!r.dead&&!r.off&&(r.seeT||0)>K.robotT);if(r&&!B.alarm&&!B.alarmOff){bdSay(B,'The robot has raised the alarm');bdAlarm(H)}
    if(B.alarm&&t>(B.waveT||1e9)&&(B.waves||0)<K.max&&!B.down)bdWave(H)}
  if(B.charge&&t>=B.charge.t){const C=B.charge;B.charge=null;B.blown=true;bdSnd('frag',bdVol(C.x,C.z));bdGateOpen(H,C.id,'The door is blown');for(const f of B.foes)if(!f.dead&&!f.off&&Math.hypot(f.x-C.x,f.z-C.z)<BRD.util.breach.hear){f.seen=true;f.alertT=Math.min(f.alertT,t+.4)}if(Math.hypot(H.x-C.x,H.z-C.z)<2.2)bdHurtMe(H,30)}
  if(B.alarm&&!SND.b.alarmL&&t>(B.alarmS||0)){B.alarmS=t+2;try{if(!MUTE&&auOK()&&AU.on.sfx)BD_SFX.alarm(.6)}catch(e){}}
  for(const r of bdRobots(B))if(!r.dead&&!r.off&&r.seen&&r.tg&&t>(r.stepS||0)){r.stepS=t+2.2;bdSnd('robotStep',bdVol(r.x,r.z))}
  if(B.down&&t-B.downT>BRD.downT)bdEnd(H,'down')}
function bdShipLive(H,rel,t){const B=H.bd;if(!B)return;const cube=htUnit('cube');G.uniform3f(PM.u.uSun,.3,.28,.25);G.uniform3f(PM.u.uAmb,.6,.6,.6);
  // the doors that are shut: a slab in the frame (red when sealed, amber when locked)
  for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(!g||g.open)continue;const c=g.sealed?[.5,.12,.1]:[.36,.3,.16];rel(D.x,D.y+1.35,D.z,H.q,D.w,2.7,.22);drawMesh(cube,MM,c);rel(D.x,D.y+1.5,D.z,H.q,D.w*.5,.16,.26);drawMesh(cube,MM,g.sealed?[1,.25,.2]:[1,.7,.2],[.3,.1,.05]);
    if(B.cut&&B.cut.id===D.gate){const c=B.cut,off=c.sd*.125,at=(u,v,sx,sy,col,em)=>{if(c.ns)rel(D.x+u,D.y+v,D.z+off,H.q,sx,sy,.02);else rel(D.x+off,D.y+v,D.z+u,H.q,.02,sy,sx);drawMesh(cube,MM,col,em)};
      for(let i=1;i<c.P.length;i++){const a=c.P[i-1],b=c.P[i],hz=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),L0=c.L[i-1],L1=c.L[i],k=clamp((c.d-L0)/(L1-L0),0,1);
        // the mark still to cut (dashed paint), then the seam already cut (molten)
        for(let j=0;j<8;j++){const u0=(j+.25)/8,u1=(j+.75)/8;if(u1<=k)continue;const m=(Math.max(u0,k)+u1)/2,ln=(u1-Math.max(u0,k))*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.035,hz?.035:ln,[1,.85,.25],[.5,.4,.1])}
        if(k>0){const m=k/2,ln=k*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.06,hz?.06:ln,[1,.5,.15],[1,.45,.1])}}
      {const p=bdCutAt(c,c.d),f=c.on?1+.5*Math.sin(t*40):.5;at(p[0],p[1],.1*f,.1*f,[1,1,.8],[1,.9,.6]);if(c.on)for(let j=0;j<5;j++){const a=(t*13+j*1.7)%1,an=j*2.4+t*3;at(p[0]+Math.cos(an)*a*.35,p[1]-a*.5+Math.sin(an)*a*.15,.025,.025,[1,.8,.4],[1,.7,.3])}}}}
  for(const f of B.foes)if(f.emp){if(typeof IW_ART!=='undefined'&&IW_ART.on&&IW_ART.empDraw){try{IW_ART.empDraw(H,rel,f,t)}catch(e){lrErr(e)}continue}   /* (graphics) the modelled emplacement; below, the stand-in */const q=qAxis(0,1,0,f.yaw,{x:0,y:0,z:0,w:1}),q2={x:0,y:0,z:0,w:1};qMul(H.q,q,q2);const sn=Math.sin(f.yaw),cs=Math.cos(f.yaw),dk=f.dead||f.off&&!f.captured,col=dk?[.28,.28,.3]:[.42,.44,.48];
    rel(f.x,(f.y||0)+.45,f.z,H.q,.9,.9,.9);drawMesh(cube,MM,[.2,.21,.24]);rel(f.x,(f.y||0)+1.1,f.z,q2,.8,.5,1.1);drawMesh(cube,MM,col);rel(f.x+sn*1.05,1.18,f.z+cs*1.05,q2,.11,.11,1.3);drawMesh(cube,MM,[.15,.15,.17]);
    rel(f.x+sn*.55,1.35,f.z+cs*.55,q2,1.3,.7,.08);drawMesh(cube,MM,f.captured?[.3,.6,1]:[.6,.25,.2],dk?null:[.2,.06,.04]);if(f.dead&&typeof iwFxSparks==='function')try{iwFxSparks(H,rel,f.x,1.3,f.z,t-f.deadT,6)}catch(e){}}
  for(const f of B.foes)if(f.k==='robot'&&!f.emp){const q={x:0,y:0,z:0,w:1},q2={x:0,y:0,z:0,w:1};qAxis(0,1,0,f.yaw,q);const rd=f.dead&&typeof iwRobotDie==='function'?iwRobotDie(t-f.deadT):null;if(rd){qMul(q,qAxis(1,0,0,rd[0],q2),q);qMul(q,qAxis(0,0,1,rd[1],q2),q)}else if(f.dead||f.off)qMul(q,qAxis(1,0,0,f.dead?.9:.35,q2),q);else if(f.wph)qMul(q,qAxis(0,0,1,.045*Math.sin(f.wph),q2),q);qMul(H.q,q,q2);if(rd&&rd[3])try{iwFxSparks(H,rel,f.x,f.y+1.1-rd[2],f.z,t-f.deadT,9)}catch(e){}rel(f.x,f.y-(rd?rd[2]:f.dead?.5:0)+(f.dead||f.off?0:.035*Math.abs(Math.sin(f.wph||0))),f.z,q2,1);drawMesh(bdRobotMesh(),MM,f.dead||f.off?[.4,.4,.42]:ONE3);if(f.off&&f.spk&&t-f.spk<BRD.gren.empT&&typeof iwFxSparks==='function')try{iwFxSparks(H,rel,f.x,f.y+1.7,f.z,t-f.spk,10)}catch(e){}}
  if(B.drop){rel(B.drop.x,bdFY0(H,B.drop.x,B.drop.z)+.25+.08*Math.sin(t*4),B.drop.z,H.q,.22,.08,.3);drawMesh(cube,MM,[1,.85,.3],[.5,.4,.1])}}
function bdShipHud(H,c,SF){if(H.mis&&H.mis.stealth&&H.bd&&H.bd.stl&&typeof stlHud==='function')return stlHud(H,c,SF);const t=W.t,B=H.bd,M=H.mis,sq=B.allies.filter(a=>!a.dead||(a.sq||0)===(B.sq||0)),al=B.allies.filter(a=>!a.dead&&!a.pid).length,gn=B.foes.filter(f=>f.k!=='robot'&&!f.dead).length,more=Math.max(0,Math.ceil(B.A-al/BRD.co.size-(B.callN||0)/BRD.co.size-1e-6));c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.9)';
  c.fillText(`YOUR COMPANIES ${(+B.A.toFixed(2))} · ${al} SOLDIER${al===1?'':'S'} ABOARD${B.callT?` · called company in ${Math.max(0,Math.ceil(B.callT-t))} s`:B.coT?` · next company in ${Math.max(0,Math.ceil(B.coT-t))} s`:more?` · ${more} more to call (N${t<(B.callCd||0)?` in ${Math.ceil(B.callCd-t)} s`:''})`:''}   ·   GARRISON ${gn} defender${gn===1?'':'s'} (${Math.round(B.G/B.G0*100)}%)${B.key?'   ·   KEY':''}`,VW/2,92);
  if(B.alarm){c.fillStyle=(W.t*2%1)<.5?'#ff5d4f':'#ff9a8a';c.font=`700 13px ${SF}`;c.fillText(LR&&LR.ld&&LR.ld.on?'ALARM · every door locked':'ALARM · doors sealed',VW/2,128)}
  const ob=bdObjective(H);
  c.font=`600 13px ${SF}`;c.fillStyle='#f0d28c';c.fillText(ob,VW/2,110);
  // the team panel: each fire team's order, every soldier's health and what they are doing; the keys
  {const x=28;let y=150;c.textAlign='left';
    B.teams.forEach((T,ti)=>{const O=T.order,sel=B.sel<0||B.sel===ti,st=O.door&&!O.go?(sq.some(a=>!a.dead&&a.team===ti&&!a.stk)?' · stacking':' · STACKED: G'):'';c.font=`700 11px ${SF}`;c.fillStyle=sel?'#f0d28c':'rgba(236,228,207,.55)';c.fillText(`${sel?'▶ ':'   '}${BRD.ord.teams[ti]} · ${BRD.ord.names[O.k]}${st}`,x,y);y+=15;c.font=`500 11px ${SF}`;
      sq.forEach((a,i)=>{if(a.team!==ti)return;c.fillStyle='rgba(8,10,16,.6)';c.fillRect(x-2,y-10,182,14);c.fillStyle=a.dead?'rgba(255,255,255,.1)':a.hp<BRD.ally.hp*.4?'#ff5d4f':'#7fe3a0';c.fillRect(x,y-8,52*(a.dead?1:clamp(a.hp/BRD.ally.hp,0,1)),10);c.fillStyle=a.dead?'rgba(236,228,207,.4)':'rgba(236,228,207,.9)';c.fillText(`${i+1}  ${a.dead?'down':a.state||'with you'}`,x+60,y);y+=15});y+=5});
    c.font=`500 11px ${SF}`;c.fillStyle='rgba(207,214,228,.8)';['Tab team · 1 follow · 2 hold · 3 move there','4 clear room · 5 take cover',`6 breach: flash (${B.flash}) · 7 breach: frag (${B.frag})`,'G go (stacked, or holding)','N call the next company aboard'].forEach((l,i)=>c.fillText(l,x,y+6+i*14));
    for(const T of B.teams){const O=T.order;if((O.k==='move'||O.k==='clear'||O.door)&&O.x!==undefined){const o={};lrProj(H,O.x,.1,O.z,o);if(!o.behind){c.strokeStyle='#f0d28c';c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,clamp(140/o.d,6,30),clamp(50/o.d,3,11),0,0,TAU);c.stroke()}}}
    if(t<(B.blind||0)){c.fillStyle=`rgba(255,255,255,${clamp((B.blind-t)/1.5,0,1)*.85})`;c.fillRect(0,0,VW,VH)}}
  if(B.cut){const k=B.cut.d/B.cut.len,w=260;c.fillStyle='rgba(8,10,16,.7)';c.fillRect(VW/2-w/2-2,VH/2+38,w+4,14);c.fillStyle='#ffb07a';c.fillRect(VW/2-w/2,VH/2+40,w*k,10);c.fillStyle='#ece4cf';c.font=`600 11px ${SF}`;c.fillText(B.cut.on?'CUTTING':'TORCH LIT · hold fire and trace the marked line',VW/2,VH/2+34)}}
const BD_SHIP=iwSite({combat:1,alive:H=>!!H.mis&&H.mis.alive(H),key:H=>'ship',plan:bdShipPlan,role:H=>'owner',
  title:H=>`${H.mis.name} · ${H.mis.ex?'boarding exercise':'boarding'}`,status:H=>'',use:bdShipUse,onKey:bdKey,onMouse:(H,b,dn)=>{if(b===0&&H.bd)H.bd.trig=true;if(b===1)H.keys.MouseMid=true;if(b===2&&H.bd)bdSword(H)},
  panelHtml:(H,k)=>k==='hack'?bdHackHtml(H):k==='prize'?bdPrizeHtml(H):'',panelAct:(H,a,arg)=>{if(a==='hk')bdHackKey(H,+arg);else if(a==='pz'){if(arg==='keep'&&!(H.mis.st&&H.mis.st.sid)&&!bdKeepOK(H.bd.A).ok)return;bdEnd(H,'win',arg==='keep')}},panelKey:(H,n)=>{if(H.panel==='hack')bdHackKey(H,n)},
  tick:H=>{if(!H.bd){const M=H.mis,B=H.bd=bdNew(H);B.A=M.A;B.G=B.G0=M.G;B.clear={};B.trail=[];B.allies=[];H.gates={};for(const D of H.Pl.doors)if(D.gate)H.gates[D.gate]={};
      // the robots at their posts, facing the way in; then the whole garrison (four to a company) at its posts
      for(const q of H.Pl.foes)if(q.k==='robot'){const R0=BRD.r,D=H.Pl.doors.find(d=>d.gate===q.face)||bdDoorIn(H.Pl,q.room);B.foes.push({x:q.x,z:q.z,y:0,yaw:D?Math.atan2(D.x-q.x,D.z-q.z):q.yaw,hp:R0.hp,armor:R0.armor,r:R0.r,h:R0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'robot',room:q.room});if(q.emp){const f=B.foes[B.foes.length-1],E0=BRD.emp;Object.assign(f,{emp:1,ei:q.ei|0,hp:E0.hp,armor:E0.armor,r:E0.r,h:E0.h,yaw0:f.yaw})}}
      const N=bdGarrison(H,M.snap&&M.snap.G0?M.snap.G0:M.G);bdEmpCrew(H);B.G0=N/BRD.co.size;B.G=bdGarG(B);B.sq=0;
      // your first squad: one company's four (fewer if less than a company is left)
      bdSquad(H,M.snap?M.snap.allies.length:Math.max(1,Math.min(BRD.co.size,Math.round(M.A*BRD.co.size+1e-6))),false)
      if(M.snap)try{bdRestore(H,M.snap)}catch(e){lrErr(e)}}
    bdTick(H)},
  bdTick:bdShipTick,live:bdShipLive,bdHud:bdShipHud,downTxt:'Your soldiers fight on without you…',hud:bdHud,post:bdView});
// how a boarding ends: 'win' (you took the helm), 'retreat' (back down the tube), 'down' (you fell). H.mis.done(result, B) settles it
function bdEnd(H,res,keep){const M=H.mis,B=H.bd;if(M&&M.real&&B.armorMax){const F=bdFoot();F.ac[B.arm]=clamp(B.armor/B.armorMax,0,1);try{bdSpent(B)}catch(e){lrErr(e)}}const out={res,A:B.A,G:B.G,alive:B.allies.filter(a=>!a.dead).length};if(keep)out.keep=1;BD_LAST=out;lrLeave(true);try{M.done(out)}catch(e){lrErr(e)}}
// the exercise: a training escort alongside the station, four companies of the station's own, no stakes
function bdExercise(kind){const xk=BD_EXK[kind]?kind:'escort',K=BD_EXK[xk];kind=K.kind;const P=S.player;if(LR||HT)return'';if(!P||P.docked!=='station'||!W||!W.player)return'The exercise is run at a station.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The exercise is for the pilot at the dock.';
  const R=S.stations[P.sector],fr=drFrame(R),own=['varkesh','ostrova','halcyon','pirate'][Math.floor(S.T/60)%4],mis={ex:1,kind,lvl:K.lvl||0,owner:own,name:(K.lvl!==undefined?'Training base ':'Training hulk ')+(FACTIONS[own]?FACTIONS[own].short:'Unbound'),tier:0,A:4,G:K.g()*(.4+.4),alive:H=>S.player.docked==='station'&&S.player.sector===H.sid,
    done:o=>{try{if($('dock').hidden)openDock('home')}catch(e){}flash(o.res==='win'?`Exercise over: you took the helm with ${o.A.toFixed(1)} of 4 companies left.`:o.res==='down'?'Exercise over: you went down. On a real boarding you would wake in a cell.':'Exercise ended.')}};
  return iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:'Boarding exercise: four companies, four soldiers each; one squad goes in with you and the next follows when it falls. Clear the breach, get through the doors, take the helm.'})}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='station'&&!LR&&P===S.player&&drOpenOK()&&!(CTX&&CTX!==NET.me))h=h.replace('<button class="btn" type="button" data-act="bddrill">Run the boarding drill</button>','<button class="btn" type="button" data-act="bddrill">Run the boarding drill</button><button class="btn" type="button" data-act="bdex">Boarding exercise: '+BD_EXK[bdExKind()].a+'</button><button class="btn" type="button" data-act="bdexk" title="The hull or base the exercise is run in">Exercise: '+BD_EXK[bdExKind()].n+' ▸</button><button class="btn" type="button" data-act="bdwpn" title="The one main weapon you carry on foot (all five are on issue for now; the locker and the vendors come next)">Weapon: '+BRD.wpn[bdFoot().wpn].name+' ▸</button><button class="btn" type="button" data-act="bdgren" title="The one grenade type you carry on foot">Grenades: '+BRD.gren.names[bdGrenPick()][0]+BRD.gren.names[bdGrenPick()].slice(1).toLowerCase()+' ▸</button>')}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='bdwpn'){const F=bdFoot(),O=BRD.wpnOrder.filter(k=>F.own.w[k]);F.wpn=O[(O.indexOf(F.wpn)+1)%O.length];try{renderDock()}catch(e){}return}if(act==='bdgren'){bdGrenNext();try{renderDock()}catch(e){}return}if(act==='bdexk'){const O=Object.keys(BD_EXK);bdExKind.v=O[(O.indexOf(bdExKind())+1)%O.length];try{renderDock()}catch(e){}return}if(act==='bdex'){dockErr='';let m='';try{m=bdExercise(bdExKind())}catch(e){lrErr(e);LR=null;m='The hulk is not rigged just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)},'691_boarding');}

// ============================================================ stage 3: the real thing, from the Assault Bay (5 Dec 2026)
// Close on a crippled hostile ESCORT with companies aboard and press the boarding key: the choice comes up. "Send companies" is
// the eight-second fight exactly as it was. "Go with them" puts you aboard on foot with your companies (single-player for now;
// a corvette's troop module will be a second way in). The stakes are the real ones: the garrison is today's
// ASB.gar.frigate x (0.4 + hull left); what you clear takes its share off it (BRD.shift); every soldier lost is a share of your
// real companies. Take the helm and she is yours: keep her (a free place in your escort allowance, and BRD.keepCrew companies
// stay aboard as her crew) or scuttle her for today's prize money. Fall back down the tube and what is left of your companies
// comes home. Go down and your companies fight on by today's exchange: if they win they carry you out and scuttle her; if they
// lose you wake in a cell and pay the ransom (BRD.ransom, or all you have) to her owners; your carbine and kit stay behind.
// While you are aboard your hauler is clamped to her hull and neither ship takes damage (a simplification for this slice).
// A save made mid-boarding keeps the fight: where you and everyone stood, the doors, the alarm, the key, health, heat, cells.
// her compartments are drawn well clear of her hull model and its shield and damage effects, which would otherwise show through the walls
const BD_UP=2600;
// (STEP 4) any crippled hostile capital ship can be walked: escorts, destroyers, carriers (not the Brood's living ships)
function bdExKind(){return BD_EXK[bdExKind.v]?bdExKind.v:'escort'}
// what the exercise can be run in: the three capital ships, a Depot and a Station of each level (today's garrison values for each)
const BD_EXK={escort:{kind:'escort',n:'Escort',a:'an escort',g:()=>ASB.gar.escort},destroyer:{kind:'destroyer',n:'Destroyer',a:'a destroyer',g:()=>ASB.gar.destroyer},carrier:{kind:'carrier',n:'Carrier',a:'a carrier',g:()=>ASB.gar.carrier},
  depot:{kind:'depot',lvl:0,n:'Depot',a:'a depot',g:()=>ASB.gar.depot},station1:{kind:'station',lvl:1,n:'Station 1',a:'a level 1 station',g:()=>ASB.gar.station[0]},station2:{kind:'station',lvl:2,n:'Station 2',a:'a level 2 station',g:()=>ASB.gar.station[1]},
  station3:{kind:'station',lvl:3,n:'Station 3',a:'a level 3 station',g:()=>ASB.gar.station[2]},station4:{kind:'station',lvl:4,n:'Station 4',a:'a level 4 station',g:()=>ASB.gar.station[3]},station5:{kind:'station',lvl:5,n:'Station 5',a:'a level 5 station',g:()=>ASB.gar.station[4]}};
// (STEP 4 STAGE 3) and a hostile station or depot with its shields down, by the same rules as sending companies (an unsworn pilot
// can only take back their own fallen base)
function bdCanWalk(t){if(!t||!t.e||NET.cl||S.training)return false;if(t.k==='frigate')return!!(t.e.tok&&t.e.side!=='brood');
  if(t.k==='core'||t.k==='depot'){const R=t.e.rec;return!!(R&&R.owner!=='brood'&&R.owner!=='neutral'&&R.hull>0)}return false}
// the target of a boarding: a capital ship by its token, a station or depot by its system
function bdTgtEnt(st){if(st.sid){const E=W.stationEnt;return E&&E.rec&&E.rec.sid===st.sid&&E.rec.hull>0&&E.rec.owner!=='player'?E:null}return W.ents.find(x=>x.alive&&x.role==='frigate'&&x.tok&&x.tok.id===st.tok&&x.side!=='player')||null}
function bdTgtName(e){return e?e.tok?e.tok.name:e.rec?e.rec.name:e.name||'the target':'the target'}
function bdTgtSide(e){return e?e.rec?e.rec.owner:e.side:'neutral'}
function bdKeepOK(A,tok){if(tok===undefined&&W&&W.bdOn&&W.bdOn.e)tok=W.bdOn.e.tok;if(tok&&!isEsc(tok)&&typeof cvCapRoom==='function'){const why=cvCapRoom(tok);if(why)return{ok:false,why:'No berth for her: '+why};if(Math.floor(A)<BRD.keepCrew)return{ok:false,why:`She needs ${BRD.keepCrew} compan${BRD.keepCrew===1?'y':'ies'} to crew her: you have too few left.`};return{ok:true,why:`${BRD.keepCrew} compan${BRD.keepCrew===1?'y stays':'ies stay'} aboard as her crew`}}const mine=(S.frigates||[]).filter(t=>fMine(t)&&isEsc(t)).length;if(mine>=ESC_CAP.player)return{ok:false,why:`You already keep ${ESC_CAP.player} escorts: no berth for another.`};if(Math.floor(A)<BRD.keepCrew)return{ok:false,why:`She needs ${BRD.keepCrew} compan${BRD.keepCrew===1?'y':'ies'} to crew her: you have too few left.`};return{ok:true,why:`${BRD.keepCrew} compan${BRD.keepCrew===1?'y stays':'ies stay'} aboard as her crew · escorts ${mine+1} of ${ESC_CAP.player}`}}
function bdPrizeHtml(H){if(H.mis.st&&H.mis.st.sid)return bdBasePrizeHtml(H);const B=H.bd,K=bdKeepOK(B.A),P=S.player,T=S.econ.treasury,prize=Math.min(ASB.prize,T[P.sworn||'neutral']||0),left=Math.max(0,Math.floor(B.A));
  return`<div class="c-title" style="font-size:19px">${esc(H.mis.name)} is yours</div><div class="c-sub" style="margin:4px 0 12px">The bridge is taken with ${left} of ${H.mis.st.n} compan${H.mis.st.n===1?'y':'ies'} left. What becomes of her?</div>
<div class="act" style="justify-content:center;gap:10px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="pz" data-arg="keep"${K.ok?'':' disabled'}>Keep her</button><button class="btn" type="button" data-lr="pz" data-arg="scuttle">Scuttle her · prize ${fmt(prize)} cr</button></div>
<div class="note" style="margin:10px 0 0">Keep: ${esc(K.why)}. She joins your fleet as she is, hull and all.<br>Scuttle: a prize crew sinks her; prize money ${P.sworn?'from '+esc(sideName(P.sworn)):'from the Compact prize court'}.</div>`}
function bdBasePrizeHtml(H){const B=H.bd,P=S.player,E=W.bdOn&&W.bdOn.e,R=E&&E.rec,left=Math.max(0,Math.floor(B.A)),k=H.mis.st.tk||'depot',T=S.econ.treasury,pay=P.sworn?Math.min(ASB.pay[k]||0,T[P.sworn]||0):0,was=!!(R&&R.was&&!P.sworn),what=k==='core'?'station':R&&R.pst?'station':'depot';
  const keep=was?`It is yours again: your ${R.pst?'station':'depot'} comes back to you.`:`Keep it: it becomes your company's ${k==='core'?'level 5 Station':R&&R.pst?'Station':'Depot'}, buildings, modules and store as they are (its owners will not forget).`;
  return`<div class="c-title" style="font-size:19px">${esc(H.mis.name)} is taken</div><div class="c-sub" style="margin:4px 0 12px">The command centre is yours with ${left} of ${H.mis.st.n} compan${H.mis.st.n===1?'y':'ies'} left; they stay aboard to hold it.</div>
<div class="act" style="justify-content:center;gap:10px;flex-wrap:wrap"><button class="btn pri" type="button" data-lr="pz" data-arg="${was?'take':'keep'}">${was?'Take it back':'Keep it for your company'}</button>${P.sworn&&!(R&&R.was&&!P.sworn)?`<button class="btn" type="button" data-lr="pz" data-arg="take">Hand it to ${esc(sideName(P.sworn))} · ${fmt(pay)} cr</button>`:''}</div>
<div class="note" style="margin:10px 0 0">${keep}${P.sworn?`<br>Hand it over: the ${what} flies ${esc(sideName(P.sworn))}'s flag, which pays ${fmt(pay)} cr and thinks better of you.`:''}</div>`}
// ---- the choice at the hull
let bdAsbSend=null;
// is the choice still good: the target still in reach (an Assault Bay at her hull; a corvette's troop bay within its landing range)
function bdAskTgt(A){if(!A||!A.e)return null;if(A.cv&&A.e.role==='frigate'){const p=W.player;return typeof cvBoardable==='function'&&p&&cvBoardable(p,A.e)?{k:'frigate',e:A.e}:null}const n=asbNear();return n&&n.t.e===A.e&&n.d<=Math.max(120,n.t.r*.6)?n.t:null}
function bdAskPick(k){const A=W&&W.bdAsk;if(!A)return false;W.bdAsk=null;if(k==='cancel'){flash('Boarding called off.');return true}const t=bdAskTgt(A);if(!t){flash(A.cv?'Out of reach: bring her within your troop bay\'s range again.':'Out of reach: close on her hull again.',true);return true}
  if(k==='go'){if(!bdBoardGo(t))flash('The boarding tube would not seal: try again.',true);return true}
  // a corvette sends its companies at a capital ship its own way: the troop bay's landings (the target is set and they go)
  if(A.cv&&t.k==='frigate'){W.tgt={kind:'ship',ref:t.e};flash('Troops away: your troop bay lands its companies.');return true}return bdAsbSend.apply(null,[])}
{const o=asbKey;bdAsbSend=o;asbKey=function(){const p=W&&W.player,P=S.player;if(W&&(W.bdOn||W.bdCell))return true;if(W&&W.bdAsk)return bdAskPick('send');
  if(!p||P.docked||W.dead||NET.cl||pfIn(p)||W.asb||LR)return o.apply(this,arguments);const n=asbNear();if(!n||n.d>Math.max(120,n.t.r*.6)||!(P.troops>0)||!bdCanWalk(n.t))return o.apply(this,arguments);
  const t=n.t,rv=hyp(p.vx-(t.e.vx||0),p.vy-(t.e.vy||0),p.vz-(t.e.vz||0));if(rv>ASB.relV)return o.apply(this,arguments);
  W.bdAsk={e:t.e,t0:W.t};SFX.ping&&SFX.ping();return true}}
addEventListener('keydown',e=>{try{if(!S||!W||!W.player||LR)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(W.bdCell){if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)bdRansom()}else if(!/^F\d+$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation()}return}
  if(!W.bdAsk||e.repeat)return;if(e.code==='KeyG'){e.preventDefault();e.stopImmediatePropagation();bdGrenNext();W.bdAsk.t0=W.t;return}const k=e.code==='Digit1'||e.code==='Numpad1'?'send':e.code==='Digit2'||e.code==='Numpad2'?'go':e.code==='Escape'?'cancel':null;if(!k)return;e.preventDefault();e.stopImmediatePropagation();bdAskPick(k)}catch(err){lrErr(err)}},true);
// ---- going aboard
function bdBoardGo(t){const P=S.player,e=t.e,n0=P.troops;if(!(n0>0)||!e)return false;let st;
  if(t.k==='frigate'){if(!e.alive||!e.tok)return false;st={tok:e.tok.id,n:n0,A:n0,G:asbGarOf(t)*(.4+e.hull/e.st.hull),kind:asbCapKind(e.tok)}}
  else{const R=e.rec;if(!R)return false;const core=t.k==='core';st={sid:R.sid,tk:t.k,n:n0,A:n0,G:asbGarOf(t)*(.4+R.hull/R.hMax),kind:core||R.pst?'station':'depot',lvl:core?5:asbStaLvl(R)}}P.troops=0;if(bdBoardEnter(st,null))return true;P.troops=n0;return false}
function bdBoardEnter(st,snap){const e=bdTgtEnt(st),p=W.player;if(!e||!p||LR)return false;if(st.seed==null)st.seed=1+Math.floor(Math.random()*2e9);const nm=bdTgtName(e),base=!!st.sid;
  W.bdOn={e,st,off:{x:p.x-e.x,y:p.y-e.y,z:p.z-e.z}};W.tgt=null;
  const mis={real:1,st,snap,kind:st.kind||'escort',lvl:st.lvl||0,owner:bdTgtSide(e),name:nm,tier:0,A:st.A,G:st.G,alive:()=>!!(W&&W.bdOn&&(base?bdTgtEnt(st)===W.bdOn.e:W.bdOn.e.alive)&&!S.player.docked),done:o=>bdBoardDone(o)};let m='x';
  try{m=iwEnter(BD_SHIP,{dk:'board',O:{x:e.x,y:e.y+BD_UP,z:e.z},q:{x:e.q.x,y:e.q.y,z:e.q.z,w:e.q.w},sid:W.sid,x:{mis},hello:`Aboard ${nm} with ${st.n} compan${st.n===1?'y':'ies'}, four soldiers to a company: one squad goes in with you, the next follows when it falls. ${base?'Clear the hangar, get through the doors, take the command console.':'Clear the breach, get through the doors, take the helm.'}`})}catch(err){lrErr(err);LR=null}
  if(m!==''||!LR){W.bdOn=null;return false}return true}
function bdPush(e){const p=W&&W.player;if(!p||!e)return;let dx=p.x-e.x,dy=p.y-e.y,dz=p.z-e.z;const d=Math.hypot(dx,dy,dz)||1;p.vx=(e.vx||0)+dx/d*45;p.vy=(e.vy||0)+dy/d*45;p.vz=(e.vz||0)+dz/d*45;cam.snap=true}
// ---- how it comes out
function bdBoardDone(o){const X=W&&W.bdOn;if(!X||X.fin)return;X.fin=1;const P=S.player,e=X.e,st=X.st,name=e.tok?e.tok.name:e.rec?e.rec.name:'the escort',side=bdTgtSide(e);delete P.bdSave;let A=o.A,G=o.G;const co=n=>`${n} compan${n===1?'y':'ies'}`;
  if(o.res==='win'){if(st.sid){bdBaseWin(X,Math.max(0,Math.floor(A)),'',!!o.keep);return}bdPrize(X,Math.max(0,Math.floor(A)),o.keep?'keep':'scuttle','');return}
  if(o.res==='down'){
    // your companies fight on without you: today's exchange, with what each side has left
    for(let i=0;i<40&&A>0&&G>0;i++){const a=A,g=G;A-=g*.3*(.6+Math.random()*.8);G-=a*.3*(.6+Math.random()*.8)}
    if(G>0){W.bdCell={name,side,n:st.n,e};P.bdSave={cell:1,name,side,n:st.n};feed(`✕ The boarding of ${name} failed: you went down and your ${co(st.n)} were lost. You are a prisoner.`,'bad');return}
    if(st.sid){const R=e.rec;bdBaseWin(X,Math.max(0,Math.floor(A)),'You went down, but your companies took it and carried you out. ',!(P.sworn||R&&R.was));return}
    bdPrize(X,Math.max(0,Math.floor(A)),'scuttle','You went down, but your companies took her and carried you out. ');return}
  const left=Math.max(0,Math.floor(A));P.troops=Math.min(pwCap(),left);W.bdOn=null;bdPush(e);feed(`Your companies fell back from ${name}: ${left} of ${st.n} came home.`,'warn')}
// a station or depot taken: as when companies take it (asbBaseWin): your own fallen base comes back, any other goes to your sworn
// power, which pays for it; your companies stay aboard to hold it, as they do today
function bdBaseWin(X,left,pre,keep){const P=S.player,e=X.e;W.bdOn=null;bdPush(e);if(pre)feed(pre,'good');try{if(keep&&e.rec&&e.rec.was)fallRetake(e.rec,P);else if(keep&&e.rec)bdKeepBase(e.rec,P);else asbBaseWin({k:X.st.tk||'depot',e},P)}catch(err){lrErr(err)}}
// (the user, 6 Dec 2026) keep a stormed base for your company: it becomes yours as a Depot or Station you built would be, with
// its level, buildings, modules and store; a power's capital (a core station) becomes a level 5 Station. Its old owner thinks
// less of you, as when it goes to a power; no power pays. Goods only change hands (a power depot's store becomes the base's own).
const BD_KEEP_BLD=['storage','defence','hangar','market','forge'];
function bdKeepBase(R,P){const sid=R.sid,prev=R.owner,core=R.kind==='core';
  if(core){R.kind='depot';R.pst=1;R.bld=BD_KEEP_BLD.slice();R.hMax=Math.round(R.hMax)}
  R.stock=R.stock||{};inv.addAll(R.stock,dStore(R));R.store={};R.owner='player';R.pid=pkeyOf(P);R.sell={};R.buy={};R.crew=[];R.eco=R.eco||[];delete R.was;devOf(R);
  R.name=`${DEF[sid].name} ${R.pst?'Station':'Depot'}`;R.hull=Math.round(R.hMax*.33);R.shield=0;if(S.distress)S.distress=S.distress.filter(d=>d.sid!==sid);try{sectorOwnerReset()}catch(e){}
  if(FAC_IDS.includes(prev))try{standHit(P,prev,60,'station')}catch(e){}
  feed(`✓ ${R.name} is yours: your companies hold it for your company${R.pst?` (a level ${staLvl(R)} Station)`:''}. ${fmt(invMass(R.stock))} t in its store.`,'good');try{chron&&chron(`A contractor's company took ${core?'a capital station':'a '+(R.pst?'station':'depot')} in ${DEF[sid].name} from ${sideName(prev)}.`,'',[prev])}catch(e){}
  try{fallSwap(sid,R,'player')}catch(e){lrErr(e)}}
function bdPrize(X,left,how,pre){const P=S.player,e=X.e,t=e.tok,name=t?t.name:'the escort';W.bdOn=null;
  if(how==='keep'&&t&&bdKeepOK(left,t).ok){const at={x:e.x,y:e.y,z:e.z,q:{x:e.q.x,y:e.q.y,z:e.q.z,w:e.q.w}},hull=e.hull,from=e.side;despawnFrigate(e);t.side='player';delete t.owner;delete t.cmd;delete t.call;t.dest=null;t.jumpTo=null;t.ctl=null;t.crew={};t.hold=0;t.hull=hull;t.shield=0;t.prize={from,T:S.T};
    spawnFrigate(t,false);const ne=W.ents.find(x=>x.alive&&x.tok===t);if(ne){ne.x=at.x;ne.y=at.y;ne.z=at.z;ne.vx=ne.vy=ne.vz=0;qCopy(ne.q,at.q);ne.hull=Math.min(ne.st.hull,hull);ne.shield=0}
    P.troops=Math.min(pwCap(),left-BRD.keepCrew);bdPush(ne||e);feed(`✓ ${pre}${name} is yours: ${BRD.keepCrew} compan${BRD.keepCrew===1?'y':'ies'} crew her. She needs a yard. Order her from the galaxy map (M).`,'good');return}
  const T=S.econ.treasury,payer=P.sworn||'neutral',prize=Math.min(ASB.prize,T[payer]||0);T[payer]-=prize;P.credits+=prize;P.troops=Math.min(pwCap(),left);bdPush(e);try{damageShip(e,e.hull+e.shield+1e5,'player',e,'kinetic')}catch(err){}
  feed(`✓ ${pre}Your troops took ${name}: a prize crew scuttled her. Prize money ${fmt(prize)} cr${P.sworn?' from '+sideName(P.sworn):' from the Compact prize court'}.`,'good')}
// the cell: the ransom goes to her owners' treasury (all you have, if you have less); your carbine and kit stay behind
function bdRansom(){const C=W&&W.bdCell;if(!C)return;const P=S.player,to=S.econ.treasury[C.side]!==undefined?C.side:'neutral',paid=transfer('player',to,Math.min(BRD.ransom,Math.floor(P.credits)));const e=W.bdOn&&W.bdOn.e;W.bdCell=null;W.bdOn=null;delete P.bdSave;P.troops=0;if(e)bdPush(e);try{bdCellShow()}catch(err){}
  feed(`You are put back aboard your ship${paid>=BRD.ransom?`: ransom ${fmt(paid)} cr paid`:paid>0?`: they took the ${fmt(paid)} cr you had`:' with nothing to take'}. Your carbine and kit stayed behind.`,'warn');try{save()}catch(err){}}
// ---- the hold: while you are aboard (or in the cell) your ship rides her hull, and neither ship takes damage
{const o=playerUpdate;playerUpdate=function(dt){const X=W&&W.bdOn,p=W&&W.player;
  if(X&&p){try{const e=X.e;p.x=e.x+X.off.x;p.y=e.y+X.off.y;p.z=e.z+X.off.z;p.vx=e.vx||0;p.vy=e.vy||0;p.vz=e.vz||0;
      if(LR&&LR.mis&&(LR.mis.real||LR.mis.coop)){const H=LR;H.O.x=e.x;H.O.y=e.y+BD_UP;H.O.z=e.z;if(H.bd&&!X.coop){X.st.A=H.bd.A;X.st.G=H.bd.G}}
      else if(X.coop){W.bdOn=null}
      else if(!W.bdCell&&!X.fin)bdBoardDone({res:'retreat',A:X.st.A,G:X.st.G})}catch(err){lrErr(err)}return}
  try{if(W){if(W.bdAsk){if(W.t-W.bdAsk.t0>BRD.askT||!bdAskTgt(W.bdAsk))W.bdAsk=null}
    const P=S&&S.player;if(P&&P.bdSave&&p&&!LR&&!W.bdCell&&!NET.on&&running)bdResume()}}catch(err){lrErr(err)}
  return o.apply(this,arguments)}}
{const o=damageShip;damageShip=function(e){const X=W&&W.bdOn;if(X&&(e===X.e||e===W.player))return;return o.apply(this,arguments)}}
// ---- the screen: the choice at the hull, and the cell
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(!S||!W||LR)return r;const c=octx;
  if(W.bdAsk&&W.bdAsk.e&&!W.cvBr&&!W.bdAsk.coop){const A=W.bdAsk,n=S.player.troops,w=560,x=VW/2-w/2,y=128;c.save();c.fillStyle='rgba(8,10,16,.82)';c.fillRect(x,y,w,118);c.strokeStyle='rgba(255,180,120,.7)';c.strokeRect(x+.5,y+.5,w-1,117);c.textAlign='center';c.font='700 14px "JetBrains Mono",monospace';c.fillStyle='#ffd9a0';c.fillText(`BOARD ${bdTgtName(A.e).toUpperCase()} · ${n} COMPAN${n===1?'Y':'IES'}${A.cv?' · TROOP BAY':''}`,VW/2,y+22);
    c.font='600 13px "JetBrains Mono",monospace';c.fillStyle='#ece4cf';c.fillText(A.cv&&A.e.role==='frigate'?'[1]  Send companies: the troop bay lands them':'[1]  Send companies: they fight it out without you',VW/2,y+44);c.fillStyle='#7fe3a0';c.fillText(A.e.rec?'[2]  Go with them: storm it on foot':'[2]  Go with them: board her on foot',VW/2,y+62);c.font='500 11px "JetBrains Mono",monospace';c.fillStyle='rgba(236,228,207,.8)';c.fillText(`four soldiers to a company: one squad of ${Math.min(BRD.co.size,n*BRD.co.size)} goes in with you, the next follows when it falls`,VW/2,y+78);c.font='500 11px "JetBrains Mono",monospace';c.fillStyle='rgba(159,232,192,.85)';c.fillText(`with you: ${BRD.wpn[bdFoot().wpn].name.toLowerCase()} · ${BRD.gren.stack} ${BRD.gren.names[bdGrenPick()].toLowerCase()} grenades ([G] changes the type) · ${BRD.drone.name} ${BRD.drone.kind}`,VW/2,y+95);c.font='500 11px "JetBrains Mono",monospace';c.fillStyle='rgba(236,228,207,.6)';c.fillText(`Esc calls it off · ${Math.max(0,Math.ceil(BRD.askT-(W.t-A.t0)))} s`,VW/2,y+111);c.restore()}
  bdCellShow()}catch(e){lrErr(e)}return r}}
// the cell is a page of its own over everything (the flight HUD's panels would show through a drawn one)
function bdCellShow(){let el=document.getElementById('bdCell');const C=W&&W.bdCell;if(!C){if(el&&el.style.display!=='none'){el.hidden=true;el.style.display='none'}return}
  if(!el){el=document.createElement('div');el.id='bdCell';el.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(4,5,8,.97);display:flex;align-items:center;justify-content:center;text-align:center;color:#ece4cf;font:500 15px/1.7 "JetBrains Mono",monospace';document.body.appendChild(el);el.addEventListener('click',e=>{if(e.target.closest('[data-pay]'))bdRansom()})}
  const P=S.player,pay=Math.min(BRD.ransom,Math.floor(P.credits)),key=C.name+'|'+pay;if(el.style.display==='none'||el.dataset.k!==key){el.dataset.k=key;el.hidden=false;el.style.display='flex';
    el.innerHTML=`<div style="max-width:720px;padding:24px"><div style="color:#ff9a8a;font-weight:700;font-size:26px;letter-spacing:.12em;margin-bottom:18px">PRISONER</div><div>You wake in a cell aboard ${esc(C.name)}.</div><div>The boarding failed: your ${C.n} compan${C.n===1?'y is':'ies are'} lost, and your carbine and kit are gone.</div>
<div style="margin-top:14px">${esc(FACTIONS[C.side]?FACTIONS[C.side].short:C.side==='pirate'?'The Unbound':'Her captain')} will put you back aboard your ship for a ransom of ${fmt(BRD.ransom)} cr.</div>${pay<BRD.ransom?`<div style="opacity:.8">You have ${fmt(pay)} cr: they will take what you have.</div>`:''}
<button class="btn pri" type="button" data-pay="1" style="margin-top:26px;font-size:15px">Pay ${fmt(pay)} cr and go free <kbd>Enter</kbd></button></div>`}}
// ---- a save made mid-boarding keeps the fight
function bdSnap(H){const B=H.bd,X=W.bdOn,r2=v=>Math.round(v*100)/100;return{st:Object.assign({},X.st,{A:B.A,G:B.G,kind:X.st.kind||'escort'}),G0:B.G0,sq:B.sq||0,rallied:!!B.rallied,coT:B.coT?Math.max(0,B.coT-W.t):0,callT:B.callT?Math.max(0,B.callT-W.t):0,callN:B.callN||0,callCd:B.callCd?Math.max(0,B.callCd-W.t):0,kit0:B.kit0||null,
  me:{x:r2(H.x),z:r2(H.z),yaw:r2(H.yaw),pitch:r2(H.pitch),room:H.room,sh:r2(B.shield),hp:r2(B.hp),armor:r2(B.armor),heat:r2(B.heat),cells:B.cells,med:B.med,kills:B.kills,wpn:B.wpn,util:B.util,arm:B.arm},
  gates:JSON.parse(JSON.stringify(H.gates)),clear:Object.assign({},B.clear),alarm:!!B.alarm,key:!!B.key,drop:B.drop||null,robotOut:B.robotOut||0,secDone:!!H.secDone,
  waves:B.waves||0,alarmOff:!!B.alarmOff,foes:B.foes.map(f=>({room:f.room,rf:f.rf?1:0,x:r2(f.x),z:r2(f.z),yaw:r2(f.yaw),hp:r2(f.hp),armor:r2(f.armor),dead:!!f.dead,off:!!f.off,seen:!!f.seen})),allies:B.allies.map(a=>({x:r2(a.x),z:r2(a.z),hp:r2(a.hp),dead:!!a.dead,sq:a.sq||0,team:a.team||0}))}}
function bdRestore(H,V){const B=H.bd,t=W.t;if(V.me.wpn&&BRD.wpn[V.me.wpn]){B.wpn=V.me.wpn;B.upg=bdFoot().upg[B.wpn]||{}}B.G0=V.G0;B.A=V.st.A;B.G=V.st.G;if(V.me.util)bdKit(B,V.me.util,V.me.arm);Object.assign(B,{shield:V.me.sh===undefined?BRD.shield:V.me.sh,hp:V.me.hp,armor:V.me.armor,heat:V.me.heat,cells:V.me.cells,med:V.me.med,kills:V.me.kills||0,alarm:V.alarm,key:V.key,drop:V.drop,robotOut:V.robotOut});B.clear=Object.assign({},V.clear);H.gates=JSON.parse(JSON.stringify(V.gates));H.secDone=V.secDone;
  H.x=V.me.x;H.z=V.me.z;H.yaw=V.me.yaw;H.pitch=V.me.pitch;if(V.me.room)H.room=V.me.room;
  B.waves=V.waves||0;B.alarmOff=!!V.alarmOff;if(B.alarm)B.waveT=t+BRD.reinf.every;V.foes.forEach((v,i)=>{let f=B.foes[i];if(!f&&v.rf){f=bdGuard(H,v.x,v.z,v.yaw,{room:v.room});f.rf=1}if(!f)return;Object.assign(f,{x:v.x,z:v.z,yaw:v.yaw,hp:v.hp,armor:v.armor,dead:v.dead,off:v.off,seen:v.seen});if(v.dead)f.deadT=t-9;if(v.seen)f.alertT=t+1;if(f.n){f.n.x=f.x;f.n.z=f.z;f.n.yaw=f.yaw}});
  B.sq=V.sq||0;B.rallied=!!V.rallied;if(V.kit0)B.kit0=V.kit0;if(V.coT)B.coT=t+V.coT;if(V.callT){B.callT=t+V.callT;B.callN=V.callN}if(V.callCd)B.callCd=t+V.callCd;for(const v of V.allies)while(B.teams.length<=(v.team||0))B.teams.push({order:{k:'follow',n:0}});V.allies.forEach((v,i)=>{const a=B.allies[i];if(!a)return;a.x=v.x;a.z=v.z;a.hp=v.hp;a.dead=v.dead;a.sq=v.sq||0;if(v.team!==undefined)a.team=v.team;a.join=false;if(v.dead)a.deadT=t-9;a.n.x=a.x;a.n.z=a.z});B.trail=[[H.x,H.z]];B.trN=1;bdSay(B,'Back in the fight where you left it')}
{const o=serialize;serialize=function(){try{const P=S&&S.player;if(P&&!NET.on){if(LR&&LR.bd&&LR.mis&&LR.mis.real&&W&&W.bdOn&&!LR.bd.down)P.bdSave=bdSnap(LR);else if(!(W&&W.bdCell)&&!(P.bdSave&&!W.bdOn&&!LR))delete P.bdSave}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function bdResume(){const P=S.player,V=P.bdSave,p=W.player;if(!V||P.docked||W.dead)return;if(V.cell){W.bdCell={name:V.name,side:V.side,n:V.n,e:null};return}
  const e=bdTgtEnt(V.st);let ok=false;
  if(e){const r=(e.st?e.st.radius:e.r||120)*.9+p.st.radius;p.x=e.x+r;p.y=e.y;p.z=e.z;p.vx=p.vy=p.vz=0;try{ok=bdBoardEnter(Object.assign({},V.st,{kind:V.st.kind||'escort'}),V)}catch(err){lrErr(err)}}
  if(!ok){delete P.bdSave;const left=Math.max(0,Math.floor(V.st.A));P.troops=Math.min(pwCap(),left);feed(`The boarding could not be picked up again: your ${left} compan${left===1?'y':'ies'} fell back to your ship.`,'warn')}}

// ============================================================ sound indoors (5 Dec 2026)
// The user: "the mining sounds from outside the station keep playing during the assignment". On foot inside anything (the
// Lair, a depot, a station, a colony, a ship being boarded) the world outside is not heard: its one-shot sounds are dropped,
// and the engine, mining-beam, laser and jump-drive beds are held at nothing. The indoor sounds below still play.
const BD_IN_OK={step:1,clunk:1,hatch:1,ui:1,uiErr:1,cbeep:1,beep:1,chatter:1,vault:1,deed:1,take:1,rankUp:1,work:1,lair:1,fence:1,xpdr:1};
let BD_DUCKED=0;
for(const k of Object.keys(SFX)){if(BD_IN_OK[k])continue;const o=SFX[k];SFX[k]=function(){if(LR){BD_DUCKED++;return}return o.apply(this,arguments)}}
const bdCrackle=mineCrackle;mineCrackle=function(){if(LR)return;return bdCrackle.apply(this,arguments)};
{const o=auFrame;auFrame=function(){const r=o.apply(this,arguments);try{if(!auOK())return r;const t=AU.ctx.currentTime,inS=!!(LR&&running&&AU.on.sfx);
  if(LR){for(const N of[AU.mine&&AU.mine.g,AU.las&&AU.las.g,AU.eng&&AU.eng.g,AU.eng&&AU.eng.ng,AU.whir&&AU.whir.g])if(N)N.gain.setTargetAtTime(0,t,.05);if(AU.mineOn){AU.mineOn=false;AU.mineM=null}}
  // a boarded ship's own hum: a low reactor note and air in the ducts
  const want=inS&&LR.site&&LR.site.def.combat&&LR.gates?.05:0;if(want&&!AU.bdHum){const c=AU.ctx,g=c.createGain();g.gain.value=0;g.connect(AU.sfx);const o1=c.createOscillator();o1.type='sine';o1.frequency.value=47;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=70.8;const g2=c.createGain();g2.gain.value=.4;o1.connect(g);o2.connect(g2);g2.connect(g);o1.start();o2.start();
      const ns=c.createBufferSource();ns.buffer=AU.noise;ns.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;const ng=c.createGain();ng.gain.value=.5;ns.connect(lp);lp.connect(ng);ng.connect(g);ns.start();AU.bdHum={g}}
  if(AU.bdHum)AU.bdHum.g.gain.setTargetAtTime(want,t,.4);
  const c=AU.ctx,loop=(key,clip,on,vol,lp)=>{let L=AU[key];if(on&&!L&&SND.b[clip]){const s=c.createBufferSource(),g=c.createGain();s.buffer=SND.b[clip];s.loop=true;s.playbackRate.value=PITCH;g.gain.value=0;let n=s;if(lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.6;s.connect(f);n=f}n.connect(g);g.connect(AU.sx);s.start();L=AU[key]={s,g,t0:t}}
      if(L){L.g.gain.setTargetAtTime(on?vol:0,t,on?.25:.15);if(on)L.t0=t;else if(t-L.t0>1.2){try{L.s.stop()}catch(e){}AU[key]=null}}};
  // the ship's alarm, soft, from her speakers; the working sound of a hack
  const B=LR&&LR.bd;loop('bdAlarm','alarmL',inS&&!!(B&&B.alarm),.11,1900);loop('bdHack','hkLoop',inS&&!!(LR&&LR.panel==='hack'),.1,0);
  // your drone: one soft steady hum (two close low tones), louder as it comes near; never a clip on a timer
  {const D=B&&B.drone,on=inS&&!!D&&!B.down;if(on&&!AU.bdDr){const g=c.createGain();g.gain.value=0;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.connect(g);g.connect(AU.sfx);for(const f of[118,121.5]){const o=c.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(lp);o.start()}AU.bdDr={g}}
    if(AU.bdDr)AU.bdDr.g.gain.setTargetAtTime(on?.012/(1+Math.hypot(D.x-LR.x,D.z-LR.z)/4):0,t,.3)}
  // boarding music (the user's track): in on boarding, out when it ends; its own switch, on the music volume; a little under the alarm
  // (9 Dec 2026) not while a mission's own track plays (889_mismusic.js)
  {const on=!!(LR&&running&&LR.site&&LR.site.def.combat&&LR.gates&&AU.on.bmus!==false&&AU.on.mvol>0&&SND.b.bdMusic&&!document.hidden&&!(AU.on.music&&musMis()));let M=AU.bdMus;
    if(on&&!M){const g=c.createGain();g.gain.value=0;g.connect(c.destination);M=AU.bdMus={g,next:t+.05,src:[],t0:t}}
    if(M){const b=SND.b.bdMusic;if(on&&b){M.t0=t;while(M.next<t+1){const s=c.createBufferSource();s.buffer=b;s.connect(M.g);s.start(Math.max(t,M.next));M.src.push(s);if(M.src.length>3)M.src.shift();M.next+=BD_MUS.every}}
      M.g.gain.setTargetAtTime(on?BD_MUS.vol*AU.on.mvol/35*(B&&B.alarm?BD_MUS.duck:1)*(B&&B.down?.5:1):0,t,on?BD_MUS.fadeIn:BD_MUS.fadeOut);if(!on&&t-M.t0>BD_MUS.fadeOut*5){for(const s of M.src)try{s.stop()}catch(e){}try{M.g.disconnect()}catch(e){}AU.bdMus=null}}}}catch(e){}return r}}
// boarding music: seconds between restarts (the clip is 33.55 s: each start overlaps the last second of the one before), level at the default music volume, the share left under an alarm, fades
const BD_MUS={every:32.5,vol:.13,   /* (user, 5 Dec 2026) "needs to be quieter": was .32 */ duck:.7,fadeIn:.6,fadeOut:.5};
try{const el=$('bmusOn');if(el){el.checked=AU.on.bmus!==false;el.addEventListener('change',e=>{AU.on.bmus=e.target.checked;auSave();e.target.blur()});const o=sndSync;sndSync=function(){const r=o.apply(this,arguments);try{$('bmusOn').checked=AU.on.bmus!==false}catch(e){}return r}}}catch(e){}
// footsteps in every interior, by the floor underfoot: deck plate, hangar and yard grating, a colony's paving
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{const H=LR;if(H&&H.mode==='walk'){if(H.fsX===undefined){H.fsX=H.x;H.fsZ=H.z;H.fsD=0}const d=Math.hypot(H.x-H.fsX,H.z-H.fsZ);H.fsX=H.x;H.fsZ=H.z;if(d<3)H.fsD+=d;
  if(H.fsD>BRD.stepLen){H.fsD=0;const R=H.Pl&&H.Pl.rooms&&H.Pl.rooms[H.room],u=R&&R.use;bdSnd(H.dk==='col'?'stepSoft':u==='hangar'||u==='yard'||u==='shop'?'stepGrate':'step',H.bd&&H.bd.crouch>.5?.5:1)}
  // the drones and floor robots of a walk-around: now and then one near you chirps or whirs, quietly, pitched by its kind and its makers
  if(H.bots&&H.bots.length&&!H.bd&&W.t>(H.botS||0)){H.botS=W.t+5+Math.random()*9;let b=null,bd=16;for(const o of H.bots){const p=o.pts[0],d=Math.hypot(p[0]-H.x,p[1]-H.z);if(d<bd&&Math.random()<.6){bd=d;b=o}}
    if(b){const k=['aBlip','aChirp','aWhir'][Math.floor(Math.random()*3)],L=BD_LAS[k],r0=L.r,fk=H.Pl.S&&H.Pl.S.key?(prHash('bot'+H.Pl.S.key)%30)/100:0;L.r=(b.kind?.8:1.45)*(.88+fk);BD_SND.ambBot=(BD_SND.ambBot||0)+1;if(!MUTE&&auOK()&&AU.on.sfx)bdLaser(k,1/(1+Math.pow(bd/7,1.5)));L.r=r0}}}}catch(e){}return r}}
// the flight key hints have no business on foot
{const o=keysNow;keysNow=function(){if(LR||(W&&(W.bdCell||W.bdOn)))return[];return o.apply(this,arguments)}}

// ---- holster and draw in a public place (6 Dec 2026, user: "we will need a holster weapons key as well"). In a walk-around you
// start holstered; Y draws ("draw anywhere, with consequences": for now security only warns you, and keeps warning; heat and
// standing come with the design's rules later). Nothing can be fired there yet. Aboard a ship being boarded you start drawn.
function bdPubPost(H,rel,t){const B=H.pubB;if(!B||H.bd)return;const dt=clamp(t-(B.t||t),0,.1);B.t=t;B.holA+=clamp((B.hol?1:0)-B.holA,-dt*3.2,dt*3.2);const sv=H.bd;H.bd=B;try{bdView(H,rel,t)}finally{H.bd=sv}
  if(!B.hol&&!H.pubHome&&t-(H.pubWarn||0)>9){H.pubWarn=t;flash('Security is watching you: holster your weapon ('+'Y'+').',true)}}
function bdPubDraw(H){if(!H||H.bd||(H.site&&H.site.def.combat))return false;const home=!H.site&&H===LR;if(!H.pubB){H.pubB=bdNew(H);H.pubB.drone=null;H.pubB.hol=true;H.pubB.holA=1;H.pubB.t=W.t;H.pubHome=home;if(H.site){const d=H.site.def;
    // (7 Dec 2026) another post hook may already be there (the vendors' art pass sets one on stations and colonies): chain onto it, never skip
    if(!d.pubPost){const o=d.post;d.post=function(){try{bdPubPost.apply(this,arguments)}catch(e){lrErr(e)}if(o)return o.apply(this,arguments)};d.pubPost=1}}}
  const B=H.pubB;B.hol=!B.hol;bdSnd(B.hol?'swapOut':'swapIn',.6);if(!B.hol){H.pubWarn=W.t;flash(H.pubHome?'Weapon drawn (your own Lair: nobody minds). Y holsters it.':'Weapon drawn. Security: weapons stay holstered here. Put it away (Y).',!H.pubHome)}else flash('Weapon holstered.');return true}

// ============================================================ STEP 2, stage 2: the loadout locker (6 Dec 2026)
// In your quarters (the Lair's, a Depot's or Station's): one main weapon, armour light to heavy, the drone, two utility slots and,
// when grenades are in one of them, their type; only what you own (vendors sell the rest; supplies are counted stock)
const BD_CONS={medkit:'medkit',breach:'breach',turret:'turret'};
function bdLockerHtml(H){const F=bdFoot(),U=BRD.util,W0=bdW({wpn:F.wpn,upg:F.upg[F.wpn]||{},util:F.util}),T=BRD.armorT[F.armor],B=(arg,txt,on,ttl)=>`<button class="btn sm${on?' pri':''}" type="button" data-lr="lo" data-arg="${arg}"${ttl?` title="${esc(ttl)}"`:''}>${esc(txt)}</button>`,R=(lab,h)=>`<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 9px"><span class="lab" style="min-width:86px;text-align:left">${lab}</span>${h}</div>`,
    up=(u,n)=>u&&u[n]?' '+'I'.repeat(u[n]):'',st=F.stock;
  let h=`<div class="c-title" style="font-size:19px">Loadout locker</div><div class="c-sub" style="margin:4px 0 12px">What you carry on foot: one main weapon, your armour, a drone, two utility items. Only what you own: vendors on stations and in colonies sell the rest, for cash.</div>`;
  h+=R('Weapon',BRD.wpnOrder.filter(k=>F.own.w[k]).map(k=>B('w:'+k,BRD.wpn[k].name,F.wpn===k)).join(''));
  {const u=F.upg[F.wpn]||{};h+=`<div class="note" style="margin:-4px 0 10px 92px;text-align:left">${Math.round(W0.dmg*W0.pellets)} damage${W0.pellets>1?' ('+W0.pellets+' beams)':''} · ${W0.rof.toFixed(1)} shots a second · ${Math.floor(BRD.heatMax/W0.heatShot)} shots to overheat · ${W0.cells} spare cells${W0.silent?' · silenced':''}${W0.sword?' · sword: takedowns and finishers':''}${['dmg','rof','heat','cell','cool'].filter(n=>u[n]).map(n=>' · '+BRD.upg[n].name+up(u,n)).join('')}</div>`}
  h+=R('Armour',Object.keys(BRD.armorT).filter(k=>F.own.a[k]).map(k=>B('a:'+k,BRD.armorT[k].name.replace(' armour',''),F.armor===k)).join('')+`<span class="note" style="margin:0 0 0 6px">${T.armor} points · takes ${Math.round(T.abs*100)}% of a hit · ${T.spd===1?'normal pace':T.spd>1?'+'+Math.round((T.spd-1)*100)+'% pace':'−'+Math.round((1-T.spd)*100)+'% pace'} · condition ${Math.round(F.ac[F.armor]*100)}%${F.ac[F.armor]<1?' (a gunsmith repairs it)':''}</span>`);
  {const Dk=BRD.drones;h+=R('Drone',Dk.order.filter(k=>F.own.d[k]).map(k=>B('d:'+k,Dk[k].name+' · '+Dk[k].kind.replace(' drone',''),F.drone===k,Dk[k].sub)).join('')+B('d:none','None',F.drone==='none'));
    if(F.drone!=='none'){const T=Dk[F.drone],K=bdDK(F.drone,F.dup[F.drone]),u=F.dup[F.drone];
      h+=`<div class="note" style="margin:-4px 0 10px 92px;text-align:left">${esc(T.sub)} · ${Math.round(K.hp)} health · ${T.store} storage slot${T.store===1?'':'s'}${['plate',...Object.keys(T.up)].filter(n=>u[n]).map(n=>' · '+(n==='plate'?'Plating':T.up[n].name)+up(u,n)).join('')}</div>`;
      for(let i=0;i<T.store;i++)h+=R('· Storage '+(i+1),[['cell','Spare cell'],['medkit',`Medkit (${st.medkit|0})`],['grenade','Grenade'],['none','Empty']].map(([k,l])=>B('ds'+i+':'+k,l,(F.dst[i]||'none')===k)).join(''))}}
  const can=k=>BD_CONS[k]||k==='grenade'?true:!!F.own.u[k],cnt=k=>k==='grenade'?` (${BRD.gren.order.map(g=>st[g]|0).reduce((a,b)=>a+b,0)})`:BD_CONS[k]?` (${st[BD_CONS[k]]|0})`:'';
  for(let i=0;i<U.slots;i++){h+=R('Utility '+(i+1),U.order.filter(can).map(k=>B('u'+i+':'+k,U[k].name+cnt(k),F.util[i]===k,U[k].sub)).join('')+B('u'+i+':none','Empty',!F.util[i]));h+=`<div class="note" style="margin:-4px 0 10px 92px;text-align:left">${F.util[i]?esc(U[F.util[i]].name+': '+U[F.util[i]].sub):'empty'}</div>`}
  if(F.util.includes('grenade'))h+=R('Grenade type',BRD.gren.order.map(k=>B('g:'+k,BRD.gren.names[k][0]+BRD.gren.names[k].slice(1).toLowerCase()+` (${st[k]|0})`,bdGrenPick()===k)).join('')+`<span class="note" style="margin:0 0 0 6px">a stack of up to ${BRD.gren.stack}</span>`);
  return h+`<div class="note" style="margin:6px 0 0">A slow cutting torch is always in your kit. Supplies (medkits, grenades, charges, turrets) come out of your stock on a real boarding and what you use is gone; the drill and the exercise use training stores. Without medkits health does not mend; without the personal shield there is only your armour.</div><div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
function bdLockerAct(arg){const F=bdFoot(),U=BRD.util,[a,k]=String(arg).split(':');if(a==='w'&&BRD.wpn[k]&&F.own.w[k])F.wpn=k;else if(a==='a'&&BRD.armorT[k]&&F.own.a[k])F.armor=k;else if(a==='d'&&(BRD.drones[k]&&F.own.d[k]||k==='none'))F.drone=k;else if(/^ds\d$/.test(a)&&F.drone!=='none'){const i=+a.slice(2);if(i<F.dst.length)F.dst[i]=k==='none'?null:k}else if(a==='g'&&BRD.gren.order.includes(k)){bdGrenPick.v=k;bdGrenPick(k)}
  else if(/^u\d$/.test(a)&&k==='none'){F.util.splice(+a[1],1)}
  else if(/^u\d$/.test(a)&&U[k]&&U.order.includes(k)&&(BD_CONS[k]||k==='grenade'||F.own.u[k])){const i=Math.min(+a[1],F.util.length);if(i<U.slots){const j=F.util.indexOf(k);if(j>=0&&j!==i){F.util[j]=F.util[i];F.util[i]=k}else F.util[i]=k;F.util=F.util.filter(Boolean)}}
  bdFoot();try{if(LR&&LR.pubB)LR.pubB=null;if(HT&&HT.pubB)HT.pubB=null}catch(e){}try{bdSnd('order')}catch(e){}}
// (dev and tests) own everything, with a stock of supplies
function bdOwnAll(){const F=bdFoot();for(const k of BRD.wpnOrder)F.own.w[k]=1;for(const k in BRD.armorT)F.own.a[k]=1;for(const k of BRD.util.order)if(!BD_CONS[k]&&k!=='grenade')F.own.u[k]=1;for(const k of BRD.drones.order)F.own.d[k]=1;for(const k of['medkit','frag','emp','stun','gas','breach','turret'])F.stock[k]=Math.max(F.stock[k]|0,20);return F}
