// ==== The menus without their how-it-works text (Matt, 24 Dec 2026; persistent galaxy only)
// Matt: "Should probably remove explanatory small text in menu screens we will add it back if it's needed."
// Every line cut from a menu is in NC_CUT below. TO BRING ONE BACK, DELETE ITS LINE HERE: the menus' own code is untouched, and
// still writes the text; this takes it off the page before it is painted.
//  - An entry is the opening words of a sentence (* stands for anything: a name, a number). That one sentence goes.
//  - Ending in " >": from there to the end of the paragraph goes.
//  - Starting with "~": only those words go.
// Kept: prices, amounts and states, why a button is locked or refused, what an item or building does, what a job asks for, the
// story's how-to lines, puzzle rules, and warnings before something that can't be undone. Help and Training are left whole.
const NC_CUT=String.raw`
Fitting, moving and removing modules is free at any dock.
New modules come from your hold or
One Intel Suite and one Stealth Suite to a ship.
Click any part or system on the ship to
Pick a slot on the ship to see its part
Built into the hull and upgraded in place: >
A system part, installed in the hull.
Systems are parts now: a better one
Each slot takes one part. >
Upgrading folds parts permanently into a component. Grades 2 and 3
Grades 2 and 3 fit at any friendly dock
Upgrades belong to this ship: store it
Upgrades belong to the ship. Store up to >
Upgrades for the ship you're flying
A better system is a higher grade from the maker
Every ship berthed here and the one you're flying, with >
Bay upgrades use parts from your hold and vault.
Starter hulls are free. Anything else is one ship
Anything else is one ship for its price
Switching away trades a bought hull in for half
Your components, tunings and rack move to the new frame
Each faction has one signature hull that no yard sells.
Your faction's own combat conversion of its
Your faction's siege conversion of its
Freeport refits are fitted to the ship you're flying
Guard drones launch with you and defend your ship.
~ (raise rating to get more access)
~ · higher rating = bigger hulls
Pay for * minutes of cover on the hull you're flying. >
Hire a * pilot to fly escort on you for >
A Rift Shard fed into a part's upgrade leaves >
Sign on to the rear turret of a Heavy Bomber docked here. >
Sign on to a corvette docked here. >
Pilots who signed on go with you when you launch >
How other pilots see you when you walk a station or a colony.
They can't be swapped; their damage grows with your Weapon

Prices follow this * supply: scarce goods cost more >
Missiles, torpedoes and swarm pods aren't traded: >
Fabrication draws from your hold and * and puts
Mass is conserved: a part weighs exactly what went into it.
Pick what to make. The numbers are what you can make now >
Prices are live where you are docked, where >
Full-hold profit assumes an empty
A trader changes its destination's price only when it docks. >
These corporations buy this station's components to build their parts here >
These corporations build their parts here from this station's components >
Pick a category to see what this market has.
Stay docked a while to see how the price moves.
The galaxy's makers ship their parts to your
What you buy goes into your Depot store, ready for the Loadout.
Each station and outpost keeps its own vault: goods stored here
~: the colony eats from it and puts its output in it
Your goods at other stations and outposts, nearest first
To use them, fly there, load them into your hold
Trade goods, parts, systems and credits with other pilots. Goods change hands
Goods change hands only when you are docked at the same place.
Credits you can send to any pilot, wherever they are.
Any change to either side takes both accepts back.
Transfer moves goods between your base and your colony in the same system.
Goods move at once between * store and * store
Nothing has to fly.
The colony eats from its store, so leave it what it needs.

Off-the-books work: a fixer's goods carried past >
Smuggling run as a business. Your contacts are >
Your contacts are the freeports' fixers and the powers' quiet buyers
Every offer is rated by the heat it brings if you're caught
The Rusty Tankard's back room: every offer your contacts have >
Offers pay by the heat they'd bring if you're caught:
Ask a kind of contact for offers
Contractors out of this freeport: they take jobs >
How hard each power's patrols are looking for you right now. >
Contracts come every minute or so, and command posts orders
Post work to the Compact's contractors and the pilots of the powers >
Work for the Compact's contractors and the pilots of the powers >
For the Compact's contractors and the pilots of the powers that deal with you
Paid when it's done.
A job posted by another company: the goods go into
Sponsor * next station module or capital ship. Nothing is paid back: >
Named veterans with a price on them. >

Newest first: the leaders' declarations and the galaxy's chronicle
Heat is how hard a power's patrols are looking for you; >
The Brood and the Unbound are always hostile.
~ · how hard its patrols look for you
~: the powers are watching each other
From War through Hostile, Neutral and Friendly to Allied. >
A power's privateer counts as one of its own: >
Agreements with the powers are paid in Influence; your standing
The powers deal with your faction, not with you: >
Hold * systems for * minutes to win the galaxy. Lose your last Station
Lose your last Station and the faction falls back into a company.
Your faction's ships are the Freehold line.
Give them a brand trait: one strength
Other pilots in this galaxy can apply from their Allegiance tab
Apply to fly for another pilot's declared faction;
Each request is paid in standing; a refusal costs nothing.
Who fired first each time a power's ships and yours traded fire
Persistent galaxy: it never ends. >
Ranked by Legend level. Legend points come from >
Legend points come from achievements: >
Free with the level, not a pick: >
Each Pilot level grants one token. >
~ · +1% a token, up to +10% each, on every hull
Paid jobs, new systems, first landings and kills all earn XP.
~: explore, take jobs, fight, mine, trade and build

A company builds Depots and Stations, hires crews, posts jobs >
Before you build a Depot or a Station, or buy their kits, set up your company. >
Your company. Change anything here and Save; >
Seven colours, each well clear of the powers' >
Renames your company: every pilot in the galaxy sees the new name.
Renames your declared faction: every pilot in the galaxy sees the new name.
Wages, posted jobs, your markets' buys and capital ships come out of it; >
Colony taxes are new money from the Compact's trade with your colonies. >
Its tax comes from the Compact's trade with it (new money)
Credits only ever move between you, the powers' treasuries and the Compact. >
What each base earned and spent over the last hour, its trend >
~: the Economy tracks your depots' markets, crews and wages
~: the Economy tracks your markets, crews and wages
~ Build a Lair, then upgrade it (Holdings).
A Lair is your first: carry a Depot Frame
Your bases. A Lair is your first: >
A Depot is on every map, with a market >
Your AI crews work from your depots while you fly: >
AI crews work from a depot while you fly: >
AI crews work from this base while you fly: >
Your depot's miners mine this system and bring the ore home; >
The hull is paid from your credits; wages come from the treasury.
~ · each crew also burns an Alloy Plate of running costs
~ · each burns an Alloy Plate a crew-hour from the colony's store
Haulers on Supply runs buy what the colony is shortest of >
* is a Station: its level comes from its buildings. >
A Depot grows with modules (level 2 at three >
Upgrade to a Station: it holds the system and opens five building berths. >
Upgrade a Depot to a Station with a Station Kit >
Each building raises the Station a level and does its own job >
~ (life support houses the crew for more)
Every module stands beside the station as its own structure:
Crews repair damage when the fighting stops.
Builds draw from the depot store first, then your vault.
Press a module or building you can't yet pay for to queue it: >
Press a building, capital ship or station work you can't yet pay for to queue it: >
Each ship's parts come from the station's store and your hold. >
The parts each ship takes are listed so you can gather them now.
A declared faction may keep * Escorts, >
~ Press Queue on an upgrade you can't fit yet.
Fit builds it now from the store of your base in the ship's system
A pilot you let in can hire and set pilots here >
Sell keeps the amount shown and sells the rest to visiting traders >
Your brand's parts and systems, built to the shape you set
Built at your Depot's or Station's workshop (Fabricate → Your brand)
Parts built at your Depot's or Station's workshop carry your company's name
Each strength costs a point, each weakness pays one back:
For each kind of part, every strength costs points
Some strengths aren't paid for by weaknesses.
Every maker in the galaxy has * shares, valued each hour >
A maker earns from every sale of its parts >
A maker's books (its lines, CEO and history) are on
Set an amount of your credits and your overseer >
Other pilots in your company, and their ranks. >
Every member can pay into the treasury. >
Your AI: * while you're away, or while you fly >
~ Declaring a faction adds a stand-in leader beside it.
Your overseer runs * like a maker's CEO while you're offline >
While you're away, your stand-in holds >
Form groups of your crews and capital ships. >
A crew in a group leaves its job >
Fleet groups of your crews and capital ships.
Names, traits and reserves for your AI.
Shields, energy and charges refill free while docked.

A deed gives you the base with its buildings and modules >
The deed gives you the Depot with its buildings and modules >
About * cr an hour at this size (Content; Loyal pays a tenth more, Rioting nothing).
A higher rate brings in more and costs loyalty;
Compact haulers carry the colony's needs from the source >
Crews for your bases come from colonies.
Tax an hour before the rate:
Landing pads at
The spaceport has the colony's needs and its
Jumpgate network, territory and the conserved economy. >
Galaxy wins, levels and permanent perks.
Tick your forces to give them orders.
Crews work from your depots; capitals come from your Station's shipyard.
~ · a Gas Extractor or Mining Bay drones draw them
The galaxy never ends: holding * makes a side the Hegemon
Every freeport starts you Neutral with every power
Your faction's next move is on your HUD:
They appear here, on this map, and in the flight HUD.
Press Enter in flight to message everyone.
They hold fire on each other until it falls to
The length is set when a galaxy is made. >
One Legend point each time your faction wins a galaxy >
Settings apply from your next new galaxy.

Send craft through a gate to hit a target in the next system >
The craft fly as two wings
Pick a target in this system and the wing goes after it (Strike). >
The carrier's own turrets. >
Two launchers fire a pair of homing torpedoes together: >
Six turrets. They shoot down incoming torpedoes >
Five turrets. Torpedoes are the only fighter weapon >
Heavy shells that crack station, depot, outpost and capital-ship hulls >
Live picture of >
Twelve units of reactor output to share.
Up to four nearby fighters of your faction take the order >
It draws on the faction's stores; the reply says what is missing.
A freighter from the nearest * depot or home brings plate and coil: it patches
A faction scout flies to the system you pick >
Every seat is always crewed: take one and its AI gunner >
Drones launch and return as on any drone bay; the bay refills at docks.
Mining lasers, not charges: the drones fan out >
When you stand up from the command chair the AI helm takes over: >
Click empty space on the map to send the ship there. >
Pick a console to go to it. >

Step off your ship onto the bay deck: >
Step off onto the hangar deck: >
Step off through the terminal hall onto the streets: >
The concourse, the tavern and its boards, the market. >
~ · pick an area: you are taken there
Your company's books, or the galaxy's news.
Your company's books, or hack practice.
Pick one: you are taken to it.
A two-storey room over the pad: glass on two walls
The door brings you back here.
What you take goes to your base when you get out.
What you carry on foot: one main weapon, >
What you take on foot. Only what you own: >
A slow cutting torch is always in your kit. >
Your pack is small: pick what you carry before you go in. >
What you buy is yours to set at the loadout locker in your quarters.
What you have heard, where, and how far to trust it. >
Every hack you meet on a run, with nothing at stake: >
A hacking kit gives * more tries (or relay moves); >
Personal goods ride aboard whatever you fly. >
Dock a Mining barge at your own base to use this.
`.split('\n').map(s=>s.trim()).filter(Boolean);
const NC={on:true,box:'.note,.c-sub,.uxgoal,.empty,.jr-empty,.cokv,.h3,.rlstrip',ctl:'button,input,select,textarea,a[href],canvas,img,svg',seen:new Map(),
  L:NC_CUT.map(s=>{const frag=s[0]==='~',all=!frag&&s.endsWith(' >'),t=frag?s.slice(1):all?s.slice(0,-2):s;
    return{s,frag,all,re:new RegExp((/^[a-z]/i.test(t)?'(?<![A-Za-z])':'')+t.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'[^]{0,160}?'))}})};
// where a sentence that starts before i ends
function ncEnd(t,i){const re=/[.!?][”"’)]*(?=\s|$|[A-Z*])/g;re.lastIndex=Math.max(0,i-1);const m=re.exec(t);return m?m.index+m[0].length:t.length}
// the parts of a text to take out, as [from, to]
function ncSpans(t){let r=NC.seen.get(t);if(r!==undefined)return r;r=[];
  for(const p of NC.L){const m=p.re.exec(t);if(!m)continue;const e=m.index+m[0].length;r.push([m.index,p.frag?e:p.all?t.length:ncEnd(t,e)])}
  if(r.length>1){r.sort((a,b)=>a[0]-b[0]);const o=[r[0]];for(const x of r.slice(1)){const l=o[o.length-1];if(x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else o.push(x)}r=o}
  if(!r.length)r=null;if(NC.seen.size>3000)NC.seen.clear();NC.seen.set(t,r);return r}
function ncTexts(el){const L=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())L.push(n);return L}
// only text is taken, never a control or its label; a paragraph left with nothing in it is hidden
function ncCut(el){const t=el.textContent;if(t.length<12)return;const R=ncSpans(t);if(!R)return;let i=0;
  for(const n of ncTexts(el)){const a=i,b=i+n.data.length;i=b;const c=n.parentElement.closest(NC.ctl);if(c&&el.contains(c)&&c!==el)continue;
    let s=n.data;for(let k=R.length-1;k>=0;k--){const x=Math.max(R[k][0],a),y=Math.min(R[k][1],b);if(y>x)s=s.slice(0,x-a)+s.slice(y-a)}
    if(s!==n.data)n.data=s}
  if(!el.textContent.trim()&&!el.querySelector(NC.ctl))el.style.display='none'}
function ncRun(X){if(!NC.on||!X||!X.querySelectorAll||(typeof S!=='undefined'&&S&&S.training))return;
  // the capital bridge's side list compares what it wrote with the page every frame: it is left as it is
  if(X.closest('#navSide'))return;
  const box=X.closest(NC.box);if(box)ncCut(box);for(const el of X.querySelectorAll(NC.box))if(!el.closest('#navSide'))ncCut(el)}
// each menu is watched: what it draws is cut in the same moment, before the browser paints it
NC.mo=new MutationObserver(M=>{try{const D=new Set();for(const m of M)if(m.addedNodes.length&&m.target.isConnected)D.add(m.target);
  for(const x of D){let p=x.parentElement;while(p&&!D.has(p))p=p.parentElement;if(!p)ncRun(x)}}catch(e){console.error(e)}});
function ncWatch(el){if(!el||el.nodeType!==1||el._nc)return;el._nc=1;NC.mo.observe(el,{childList:true,subtree:true});ncRun(el)}
const NC_SCR=['start','dock','map','company','legend','fcon'],NC_POP='[data-lrp],#fcmPanel,#cvCon,#cvTbl,#mbPan,#ovRepPop,#lpkPick,#aarBox';
for(const id of NC_SCR)ncWatch($(id));
// panels made later hang straight off the page (or the game's own box)
{const see=el=>{if(el.nodeType===1&&el.matches(NC_POP))ncWatch(el)},mo=new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes)see(n)});
  for(const r of[document.body,$('app')])if(r){for(const c of r.children)see(c);mo.observe(r,{childList:true})}}
