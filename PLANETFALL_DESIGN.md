# Driftgate Planetfall: design

> **This is Planetfall's design file** (the user, 7 Dec 2026). The repository began as a copy of Driftgate Beyond, so older sections say "Beyond": read them as Planetfall. The file was `BEYOND_DESIGN.md` until 9 Dec 2026. Beyond is a separate game (`mbyrtus-maker/DriftgateBeyond`).

> **Economy rule (the user, 28 Nov 2026): every economy item works as if player pilots were doing it, unless we specifically create an exception.** No good, gas, ore, credit or component appears at, or moves to, a station, warehouse or store on its own: a ship (an AI pilot, a hauler, a miner, or a player on a job) mines, extracts, builds or carries it, the same way a player would, in view and out of view. Before adding or changing any economy flow, check it against this rule; an exception exists only when the user has agreed to it, and it is written down here with the date.

A new game in the Driftgate universe. This file holds its design as it is decided; DESIGN_NOTES.md is Driftgate 1's history up to the fork.

## Fork (Nov 2026)
- Forked from Driftgate 1 v255 with its full code, tools and tests.
- Own identity: browser storage keys `dgbeyond.*` (save `dgbeyond.save.v1`, legend, keys, audio, lore, aces, tips, multiplayer ids), multiplayer host ids `dgbeyond1-<code>-host`, relay topics `dgbeyond1/…`, tab channel `dgbeyond`, title "Driftgate Beyond", invite links to mbyrtus-maker.github.io/DriftgateBeyond/.

---

## Vision (draft 3, 2 Nov 2026; approved, and built in stages 1 to 14: see the "as built" sections at the end for what is in the game and what is not yet)

### In one paragraph
The war goes on, but you no longer fight in it as a soldier. You are an independent contractor who starts at a freeport with one light ship and a few credits, and you take work from whoever will pay. Corporations under the factions and at the freeports (two at each) make what the market sells, and you can make it yourself: ore into components, components into parts, parts into better parts. Your money and materials go up a ladder: ships, then upgrades to those hulls, then a Lair (2 levels), then a Depot (3), then a full Station (5), and finally capital ships built at your stations. From the Depot on you hire AI pilots and ships, pay their upkeep, earn from your own market, post your own jobs and command them from a strategic map. In the end your company declares itself a faction and joins the war as a fourth contender.

### What carries over, what changes, what goes

| Keep from Driftgate 1 | Change | Drop |
|---|---|---|
| Flight, drift by mass, gates, docking | Pilot welded to one faction → **standing** with every power, work for anyone | **Unbound pirate mode** (the start card, crew galaxies, most of Scrapheart Haven's works; its rum bar and market stay open to contractors, section 12) |
| Combat feel, shields, sub-targets, capitals and bridges | Pay from your faction's treasury → paid by **whoever issued the job** | **Legend levels** as they are (reworked, see section 10a) |
| Blast charges, salvage, hauling, convoys | Blast rig only → **mining lasers back** alongside charges, both in a mining hull's weapon slots | Mk I–III as one shared ladder (replaced by grades) |
| The three factions, their AI war, campaigns, depots, sieges | One Weapons system for gun and laser together → **separate parts in weapon slots**; slot count varies by ship | Scout hulls as a starter |
| **The Brood,** stronger: more presence, about 20% of galaxies | Free kinetic fire → **machine guns use ammunition**; lasers draw on the reactor | |
| **AI Unbound raiders** in the galaxy | Missiles that reload by themselves → **payload** you carry, which hits harder | |
| AI scouts: beacons, limpets, recon, Seeder spotting | Scouting as a career → **intel as a trade good**: beacon devices, pings, limpets and discoveries you sell | |
| Anomalies, wrecks, quiet-space signals | Moved **out beyond the gates**, as discoveries to find and sell | |
| Freeports and the Compact, Seals and Matrices (freeport yards build a random set of faction designs) | Unbranded goods → **corporate parts** with a maker and a trait | |
| The closed economy and the exact ledger | A short crafting list → **ore → components → parts → upgraded parts** | |
| D1's Unbound Lair, depots, depot modules, stations | Faction-only bases → **your own Lair → Depot → Station**, each with levels | |
| Capital ships and their bridges | Commissioned at a faction yard → **built at your own stations** | |
| Multiplayer: host simulates, guests send inputs | Three contenders → three plus **contractor factions** | |
| Signature hulls (Gannet, Bombard, Vesper) | Become **house-brand hulls**, built with standing | |
| Faction careers (hauling, mining, scouting) | Become **bonuses on that faction's jobs** | |
| | One shared model per class with a ±12% trait → **unique hull designs** for each faction and the Unbound | |
| Flares on energy and a cooldown; drones restocked at dock | Unchanged | |
| Galaxy map with its sector panel | → a **strategic map** you zoom into a sector to command your AI | |
| Training | Rewritten later for the contractor's start | |

---

### 1. Contractors, not soldiers
- **You start at a freeport, not a faction,** and you choose which: Mirrorwater, Coldwater Drift or Ember Wake, each near different factions and makers. You're neutral with every power, at Rating 1, with a few credits.
- **Three starters, fully equipped.** Choose one; each comes with drive, reactor, shield and armour fitted, plus its role kit:
  - **Light Fighter:** a machine gun with ammunition, a laser and a missile launcher with a first magazine.
  - **Light Miner:** a mining laser, a charge launcher with charges, and drones.
  - **Light Hauler:** guard drones and a cargo module (decided 2 Nov 2026: drones, not a machine gun).
- **There is no scout start.** The powers' AI scouts still do most of the routine recon. Contractors scout in a different way: intel as a trade good (section 6a).
- **Work for anyone, job by job.** Factions and freeports offer you jobs (the Faction jobs screen, section 9). Later you post your own.
- **Pay comes from whoever issued the job,** out of their treasury. Bounties are paid by the power whose combat job you're flying; with no job running, by the power at war with the victim that you stand best with. Credits stay zero-sum, as now.
- **Nothing is untouchable.** You can fire on anyone; doing so costs standing (section 2).
- **Death, loss and insurance work as in Driftgate 1** (decided 2 Nov 2026): what you lose with a destroyed ship and what insurance pays back are unchanged. **A free starter is always available,** so a pilot who is broke and shipless can always fly again.
- **War effort still counts.** Work done on a faction's job adds to that faction's war effort, as in Driftgate 1, so contractors still swing battles fought out of sight.

### 2. Standing
Each pilot has a standing with every power: Halcyon, Varkesh, Ostrova, the Freeport Compact, and later each contractor faction. It runs from −100 to +100 and starts at 0. The Brood and the Unbound are always hostile.

| Band | Standing | What it means |
|---|---|---|
| Hostile | below −50 | Its ships attack you on sight; no docking; its makers won't sell to you |
| Unwelcome | −50 to −10 | No docking; its patrols scan you and warn you off |
| Neutral | −10 to +25 | Dock, trade, basic jobs, grade 1–3 parts from its makers |
| Trusted | +25 to +60 | Better-paid war jobs, grade 4 parts, escort and convoy work |
| Partner | above +60 | Grade 5 parts, the house-brand hulls, stationworks and capital jobs |

- **Rises** with jobs completed for that power, scaled by risk.
- **Falls** when you damage its ships, convoys or stations. It falls a quarter as much when you do war work against it for someone else, or fail one of its jobs.
- **Drifts** slowly back toward 0.
- **Building in a power's space** needs Neutral or better, or it treats your Lair, Depot or Station as a target.

### 3. Making things: ore → components → parts → upgraded parts
Everything comes from mined rock, so the ledger stays exact.

| Tier | What it is | Examples | Made where |
|---|---|---|---|
| Ore | Mined from rock | Ferrite, Cuprite, Iridium, Xenocrystal, Vantium, Aurorite | Mining |
| Components | Made from ore | Alloy Plate, Conduit, Flux Coil, Crystal Lattice, Resonance Core, Depot Frame, Capital Keel | Any workshop; lattice and core need a forge |
| Parts | Made from components; what you fit to a ship | Machine gun, laser, missile launcher, mining laser, charge launcher, drive, reactor, shield, armour, cargo module | Any workshop |
| Upgraded parts | A part plus new components, giving the next grade | A grade 1 laser + 2 Flux Coil + 1 Crystal Lattice → a grade 2 laser | Any workshop; the top grades also need a Compact Calibration Matrix |
| Payload | Made from components; used up | Machine gun ammunition, missiles, torpedoes, blast charges | Any workshop, or bought by the lot |

- **Grades 1–5 replace Mk I–III.** You upgrade a part by feeding it into the next grade's recipe, so your investment carries forward instead of being thrown away.
- **Workshops.** Any faction or freeport station's workshop builds for a fee. Your own (from Lair level 2) builds with no fee.
- **Your own brand, from Depot level.** Parts built at your Depot's or Station's workshop carry your company's name and your trait, and sell on your market like any maker's. Parts from a Lair are standard.
- **Your trait is set with points, with trade-offs.** Each strength you buy (more damage, more shield, faster recharge, more hold…) costs points, and you earn points back by taking weaknesses. The budget nets to zero, so a brand is a shape, not a free gain. Proposal: one set of points per part type (weapons, shields, drives…), changeable at a cost.
- **Corporate parts.** The makers (section 4) sell parts too. A maker's part carries its maker's trait, a strength and a weakness, like Driftgate 1's variants. A part you build yourself before you own a Depot is standard, with no trait. You can upgrade either; an upgraded corporate part keeps its maker and trait.

### 4. Makers: corporate items
Corporations make much of what's on the market. Each faction hosts two named makers and each freeport two more, each with a trait that follows its home's character. Only the factions' frame makers design hulls; the freeport makers make parts and build the factions' designs under licence. Names are placeholders, kept for now.

| Power | Maker (placeholder) | Makes | Trait |
|---|---|---|---|
| Halcyon Accord | Teal & Corvane Yards | Halcyon hulls, cargo modules | Light, fast frames |
| Halcyon Accord | Brightline Emitters | Shields, lasers | Shields +, hull − |
| Varkesh Dominion | Hold Foundry | Varkesh hulls, armour, charge launchers | Heavy, tough frames |
| Varkesh Dominion | Marchgun Ordnance | Machine guns, missile launchers, ammunition | Damage +, energy − |
| Ostrova Collective | Spirewright | Ostrova hulls, scanners, beacon devices, limpets, mining lasers | Sensor-heavy frames |
| Ostrova Collective | Archive Dynamics | Reactors, drives | Energy +, shields − |
| Mirrorwater (freeport) | Mirrorwater Arms | Weapons of every kind | Sells to anyone, no standing gate |
| Mirrorwater (freeport) | Quicksilver Hullworks | Hull upgrade kits, armour, and licensed builds of faction hulls | Builds any faction's design for anyone |
| Coldwater Drift (freeport) | Coldwater Refit | Refurbished parts from salvage | Cheap; grades 1–3 only, slightly worse |
| Coldwater Drift (freeport) | Coldwater Prospecting | Mining lasers, charge launchers, scanners | Mining yield +, combat − |
| Ember Wake (freeport) | Ember Wake Drives | Drives, reactors, cargo modules | Long-burn and freight specialists |
| Ember Wake (freeport) | Wakefire Munitions | Ammunition, missiles, torpedoes, blast charges | Payload for anyone; the steady seller |
| Freeport Compact | (the Compact itself) | Compact Seals, Calibration Matrices | As in Driftgate 1 |

- **Real factories.** Each maker's works sits at its home station and turns components into parts at a set rate, for sale on that station's market.
- **The war uses the same stock.** A faction's AI fleets are fitted from its makers' output. A faction that's losing burns through that stock, so those parts get scarce and dear for contractors, and the freeport makers become the reliable source. Prices tell you where the war is.
- **Product lines replace variants.** Driftgate 1's variants become specific makers' products: Brightline makes the Bastion and Flicker shields, Marchgun makes Heavy and Rapid machine guns, and so on.

### 5. Unique hull designs
In Driftgate 1 every faction flies the same model for each hull class, with a name and a ±12% trait. In Beyond each design is **its own, in look and in stats**. **Only the factions design hulls:** distinct faction ships, distinct Unbound ships, and the Brood's grown ships. The freeports have no designs of their own; their yards build the factions' designs.

- **Every faction builds every class its own way,** one design per class. Each faction has a light fighter, and no two are the same. As a starting sketch:
  - **Halcyon Swift:** fast and light, strong shields, thin hull.
  - **Varkesh Fang:** slower and heavily armoured, an extra weapon slot, a hungry reactor.
  - **Ostrova Mote:** a deep reactor, the best sensors and lock range, weak shields.
- **Stats differ in more than one number:** hull, shield, energy, mass, top speed, turn, acceleration, hold, weapon slots, other slots and silhouette size. Two light fighters should fly differently and suit different parts.
- **Own models,** built from kit parts (`tools/build_models.py`) or hand-built in code like the Heavy Bomber and the Gannet, so you tell a Fang from a Swift at a glance.
- **The Unbound have their own designs,** carried over and extended from Driftgate 1's Raider, Corsair, Plunderer and Skiff. They fly them only: contractors meet and salvage Unbound ships but never build them. **The Brood** keeps its grown ships.
- **Freeport yards build a random assortment of faction designs,** rolled for each freeport when the galaxy is created. So a contractor in poor standing with a faction may still fly its ships, if a freeport happens to build them.
- **House-brand hulls are never traded.** The Gannet, Bombard and Vesper are only sold at their own faction's station.
- **AI fleets fly their own power's designs,** so you learn to read a Varkesh wing by its shapes.
- **Balance rule:** within a class, no design wins more than about 60% of its mirror duels against another at the same grade (`tools/duel.py`). They differ in how they win, not whether.
- **Scale:** three factions × about 12 classes is around 36 designs, plus the Unbound set. Build in waves: fighters first, then miners and haulers, then bombers, then the scouts, then capitals. A class keeps the shared model with the faction trait until its designs exist.

### 6. Ships: slots and weapons
A ship is a hull with slots. Each slot takes one part from any maker, or one you built.

| Slot | Takes |
|---|---|
| Hull | Sets mass, hold, slot counts and handling |
| Drive, Reactor, Shield, Armour | One part each |
| **Weapon slots** (number varies by ship) | One each: machine gun, laser, missile launcher, torpedo launcher; on mining hulls only, mining laser or charge launcher |
| Utility | Cargo module, scanner, drone bay, landing kit, hidden cargo container (6b); on scout hulls only, beacon device or limpet rack |

**Weapons, each in its own slot, each limited differently:**
- **Machine gun (kinetic):** strong against hull; you must lead your shots. **Limited by ammunition:** rounds are payload, bought or built, carried in the ship.
- **Laser:** hits instantly, strong against shields. **Limited by reactor energy:** no ammunition, but it drains the reactor fast, so a better reactor means more laser time.
- **Missile launcher:** fires missiles from a magazine. **Limited by payload:** missiles are items, rearmed at a dock, never reloaded in flight. Because they run out, each hits harder (proposal: about twice a Driftgate 1 missile).
- **Torpedo launcher:** the same, on bomber hulls only; still the siege weapon.

**Mining, in the same slots:**
- **Mining laser (back from Driftgate 1, reworked):** slow, steady mining. Scan a rock and it shows its **ring**, a seam around the rock; hold the beam on the ring to cut ore steadily. Draws on the reactor like a combat laser. Quiet and safe, but slow.
- **Charge launcher:** Driftgate 1's blast charges. Scan for fault points, place charges and blow the rock apart for a big, fast yield with the risk of a bad blast. Charges are payload.
- **One way per rock.** A blast breaks the rock's ring, so for each rock you choose: slow and safe with the laser, or fast and risky with charges.
- **Only mining hulls can fit mining equipment.** Mining lasers and charge launchers go only in a mining hull's weapon slots. A miner can still carry a gun in a spare slot, at the cost of mining tools; no other hull can mine.

**Asteroid landing is a kit you install.** In Driftgate 1 any ship can land on a rock (E with nothing to dock at): it settles on the surface, its systems go down and it drops off enemy sensors beyond close range. In Beyond that needs a **landing kit** fitted in a utility slot; without one, E never offers to land on a rock. It's a part like any other (built, bought or from a maker), so hiding on an asteroid costs a slot.

**Flares and drones stay as in Driftgate 1.** Flares run on reactor energy with a cooldown; drones are restocked when you dock.

**Fire controls:** one key per weapon type fitted (replacing 1 and 2), C for launchers as now, the mining keys as now. Starting proposal for slot counts: Light Fighter 3, Medium 3–4, Heavy 4–5; miners 2–3; haulers 1–2; bombers 2 plus the torpedo launcher. These vary by power's design.

### 6a. Scouting: intel as a trade good
Player scouting comes back in a different form: what you find and do is intel, and intel sells. The powers' AI scouts still fly the routine recon.

- **Scout hulls return,** not as a starter: each faction designs a Scout and an Advanced Scout, unlocked by Rating. Only scout hulls carry beacon devices and limpet racks, as only mining hulls carry mining gear.
- **Beacon device.** Load a beacon device (payload, one use) and flip a sector's beacon to the faction **you choose**. That faction pays you a fee and you gain standing with it; you lose standing with the faction you flipped it from. Choosing who to flip a beacon to is how you court a faction, or sell a sector to its rival.
- **Claim Beacons for any faction** (decided 2 Nov 2026). Driftgate 1's Claim Beacon (12 t of cargo; carry it into an unclaimed outpost's ring, or a breached depot, and hold there to claim it) is now an item you buy **for any faction you choose**: at a power's station for that power, at a freeport for any power, and, once you own a Depot, for your own company. The beacon claims for the faction it was bought for, whoever carries it. Claiming moves standing like a beacon flip: up with the faction you claimed for, down with the one that held it. As in Driftgate 1 only combat hulls can claim, and a beacon bought for credits is built from that station's plate and conduit, so the ledger stays exact.
- **Claim jobs.** Powers (and later player factions) post jobs to **claim a depot or outpost for them**: carry their beacon in, break or slip past what guards it, and hold the ring. Paid by the issuer, often with a war bonus, and sometimes posted as deniable proxy work (11c) when a power wants ground taken without being seen to take it.
- **Hired intel work.** Factions hire you to **ping a rival's capital ships** (find and mark them) or **place a limpet** on a target, as in Driftgate 1 (a limpeted target is hit harder by the side that ordered it).
- **Discoveries.** Find and sell **comets, derelict cargo and wreckage from anomalies**. Sell the find as intel to a faction or the Compact, or salvage it yourself. (Proposal: finding them needs a scanner, which any hull can fit in a utility slot; scout hulls find them farthest out.)
- **Anomalies move out beyond the gates.** They sit far out past the gate ring, away from the lanes, so finding them means flying out into the empty edge of a system.
- **Ostrova's edge.** Ostrova pays a bonus on intel work (section 12a).

### 6b. Smuggling: contraband, hidden cargo and scanners (decided 2 Nov 2026)
Smuggling is a way to make money outside the law, with its own parts. Names are placeholders.

**What is contraband**
- **Stolen goods.** Cargo taken from a power's ships, convoys or wrecks stays tagged as that power's property, and is contraband in its space. The tag is a mark on real goods, not a new good, so the ledger is unchanged.
- **Embargo goods.** While one power embargoes another (a leader event, 11c), the other's goods are contraband in its space. Embargoes make smuggling pay: demand for the embargoed goods climbs, and smugglers get a premium for running them in.
- **Cash-only contraband.** A few goods that are illegal in every power's space and can only be bought and sold for credits (no crafting use). Proposal: **Ghost relics** (artefacts from anomalies out beyond the gates), **Black data cores** (salvaged from destroyed stations and capitals), **Vael spore extract** (harvested from Brood wrecks). Each comes only from a real find, so the ledger stays exact; markets that buy them use them up, like life support.
- **Riftstone,** a new asteroid type. **Very dangerous** to mine: the rock is unstable, throws off rift discharges that damage nearby ships, its mining-laser ring flickers out, and a blast can set off a chain reaction. Rare, found mostly out beyond the gates. **Embargoed by most powers** (contraband in their space). Refined, it is a **wild-card crafting resource**: a Rift Shard stands in for any one component in any recipe, or adds a random trait to a part as it is upgraded.

- **Pirate gear** (decided 2 Nov 2026). The Unbound's jammers, shock harpoons, jamming torpedoes and cargo hooks can be fitted to your own ship: a jammer in a weapon slot (it fires jam rounds), harpoons and jamming torpedoes as payload for a missile launcher or torpedo bay, a cargo hook in a utility slot. They work as the Unbound's do (section 12): jam a ship dark, then hook its hold, and what you take is tagged stolen from its owner. Bought at Scrapheart Haven's market and from black-market contacts, or taken from Unbound wrecks. **Owning it is no crime, but it is contraband to carry:** if a patrol's scan finds pirate gear on your ship, **that power's heat on you rises** (proposal: Light heat, Heavy if you have jammed one of its ships in the last hour), whether the gear is fitted or in the hold. A hidden cargo container can hide gear carried as cargo, but not gear that is fitted. Using it on a power's ship raises that power's heat as any theft does.

**Hidden cargo containers** (a utility part). A concealed hold that keeps goods out of scans. Its grade sets how much it holds and how well it hides it (proposal: 4 t at grade 1 up to 20 t at grade 5). It takes a utility slot, so hiding cargo costs a scanner, a drone bay or a landing kit. Sold by freeport makers, or built.

**Scanners** (a utility part, already used to find discoveries). **Only the powers' AI patrols do customs:** they scan ships in their space now and then, more often near stations and gates and the lower your standing; a scan takes a few seconds in range and you are warned it is coming. A patrol's scanner grade against your hidden container's grade decides how likely it is to find what is hidden. Players' scanners are for discoveries and do no customs work.

**When a scan finds contraband,** you choose:
- **Bribe:** pay credits into that power's treasury. More likely to work at better standing; patrols of a Vengeful leader refuse. A refused bribe counts as a worse offence.
- **Surrender:** the goods are confiscated into that power's stores (the ledger stays exact), a fine, and a small standing hit.
- **Run:** you keep the goods, but that power turns hostile to you for a while and posts a bounty on you.

**Heat** (decided 2 Nov 2026). Each power keeps a heat level on you, separate from standing: how hard its patrols are looking for you right now. Getting caught, a refused bribe, running from a scan, and taking cargo from its ships all raise it. While it is up, its patrols scan you more often and with less warning, and after a run it is what keeps that power hostile and the bounty open. Heat cools off on its own over time; standing only takes the lasting hits (the fine and the surrender hit above). The HUD and the Black market tab show your heat with each power as a word (Cool, Warm, Hot, Burning), with no numbers.

**Lairs are a smuggler's base** (decided 2 Nov 2026):
- **Heat cools faster** while you lie low at one of your Lairs (proposal: three times as fast while docked there).
- **Stolen goods are laundered there:** cargo stored in a Lair's stash loses its stolen tag (proposal: after a short spell in the stash, longer for more tonnes), so it sells and is carried as ordinary goods afterwards. Only the stolen tag comes off: embargo goods and cash-only contraband stay contraband, since what makes them illegal is what they are, not whose they were. The goods themselves never change, so the ledger is unchanged.

**The Black market tab** (on the Company screen, decided 2 Nov 2026) is where smuggling is run as a business. **Request** black-market work from your contacts (fixers at the freeports, quiet buyers at the powers' stations, and the Rusty Tankard's rumours once you have been to Scrapheart Haven, section 12): smuggling runs, contraband buys and sells, Riftstone hauls, each priced by supply and demand, with embargo premiums showing. **Black-market work pays by the heat it would bring if you are caught** (decided 2 Nov 2026): every offer is rated **None, Light, Heavy or Severe** with the power whose heat it raises (running embargo goods into the embargoing power's core systems is Severe; buying contraband at a freeport is None), and the pay rises with the rating on top of the goods' market value (proposal: +0%, +25%, +50%, +75%). You can filter offers by it. If caught, the job's heat lands on whoever ran it: half of it if a bribe works, all of it on surrender, double if you run. **Assign** each run to yourself, to one of your AI pilots (whose ship's hidden cargo container sets how much it can hide), or to a contractor, and follow the runs in progress: where they are, which patrols are near, and what each run was caught for or paid.

**Where it sells: everywhere that wants it,** by supply and demand. Each market's demand sets the price, whether the goods are legal there or not; an embargo or a ban pushes demand and price up where the goods are scarce. Powers and freeports may post smuggling runs as jobs (deniable proxy work, 11c).

### 6c. Gate lock kits (decided, user 6 Nov 2026; built 6 Nov 2026, see "Small items: as built")
**The user's idea:** a new item at the Wrack, the **gate lock kit**. Like the Brood's Overgrowth it seals a jump gate and can be destroyed from either side of the gate.

**Decided (user, 6 Nov 2026): every proposal below as written**, the lock's strength included; the warning while it arms reaches ships on both sides of the gate; the powers don't use kits. The user also asked that Overgrowth be destroyable from either side: it already is (built in Oct 2026, before the fork: one growth shows on both sides of its gate and damage from either side counts; DESIGN_NOTES.md, "Overgrowth fought from either side"). It lets the Unbound and pilots ambush convoys moving through a system by locking them out of the system they're heading for, for a limited time.

**Where it comes from.** Sold only at Scrapheart Haven's market and by black-market contacts, or taken from Unbound wrecks. It is pirate gear (section 6b): owning one is no crime, but carrying one is contraband in every power's space, and a patrol that finds one raises that power's heat on you. It is outside the corporations, bought and sold the old way. The haven makes kits from its own stores (proposal: plate, circuits and a Riftstone shard each), so the ledger stays exact, and it sells only as many as it has made. About 2,500 cr, one per pilot per hour.

**Setting a lock.** Carried as cargo (5 t); fly within 300 m of a gate and drop it. It arms in 20 seconds; while arming it can be shot off the gate (25% of its health), and ships on both sides of the gate get a warning ("Something is clamping the gate to Kestrel Drift"). Once armed:
- **The gate is sealed both ways** for **5 minutes**, then the lock burns out. No pilots, fighter wings, freighters, miners or scouts can pass. Capital ships aren't stopped, as with Overgrowth: they jump on their own drives, so a convoy's capital escort can leave, but it leaves its freighters behind.
- **It can be destroyed from either side,** as Overgrowth can: the lock clamps both mouths of the gate, and a hit on either damages it. 2,000 health, no shield, no regrowth, every weapon at full damage, so a fighter wing breaks one in about half a minute. Trapped ships can fight their way out, and a power's patrol on the other side can break it in.
- **When it burns out or is destroyed,** its materials fall as debris at the gate (the ledger stays exact).
- **Limits:** one lock per gate at a time; none on a freeport's gates or the Wrack's; never on a core home system's last open gate (the same rule as Overgrowth).

**The ambush.** The convoy reaches the gate to the system it's heading for and finds it sealed. It has to fight there, turn back (another route takes longer), or break the lock under fire. Meanwhile the ambushers jam, hook and loot (section 12). Convoys and AI traffic reroute around a sealed gate when they see it from far enough away, so the lock works best set just before a convoy arrives: a convoy's route, known from Rusty Tankard rumours, cargo scans or the bulk-order news, tells you where to set it.

**Who uses it:**
- **The Unbound:** their raids on a power's supply convoys and on bulk-order convoys use locks, more often under a Cunning or Greedy Dread Pirate, less under a Paranoid one.
- **Pilots:** a contractor taking a convoy-raid job from the rum bar, or a rival's deniable raid job, can buy a kit and set it.
- **Not the powers:** their own war tools stay as they are.

**Consequences.** Setting a lock on a power's gate is an attack on that power: its standing with you drops and its heat on you rises, as for jamming one of its ships, if it identifies you (it does if one of its ships or a beacon of its own sees you set it). A lock that traps one of its convoys counts as raiding that convoy. The Unbound pay a share of a raid's bounty, as for other convoy raids. The powers can post jobs to break a lock, paid on its destruction.

**Capital ships' escorts ride the jump (decided, user 6 Nov 2026; built 6 Nov 2026).** A capital ship's own fighter escort (a leader's or CEO's ace escort, the fighters guarding an AI or player capital, a carrier's screen) flies in and docks on the capital's hull once its jump drive passes 75% of its spin-up, and jumps with it; they undock and fan out on arrival. Docked escorts can't fire, and if the spin-up is broken (engines knocked out, a jam) they undock and fight again. Only the capital's own escort rides: freighters and other ships it is escorting are left behind, so a gate lock or Overgrowth still traps a convoy's freighters even when its capital jumps out. (This changes Overgrowth's rule that a capital leaves its smaller ships behind, for its escort only.)

**Decided (user, 6 Nov 2026):** the haven makes one kit every 10 minutes while it has the materials.

### 7. What you spend on: the ladder
Players have several things to spend money and materials on, in this order, each with its own levels:

| Step | What it is | Levels (proposal) |
|---|---|---|
| 1. Ships | Build hulls up the Rating ladder | Light → Medium → Heavy → specialist |
| 2. Hull upgrades | Upgrade the hull you fly | Levels 1–3: stats only (hull, shield, energy or hold); slots never change |
| 3. **Lair** | Your first base, hidden in a large asteroid | 1–2 |
| 4. **Depot** | Your first open base, with a market and a hangar | 1–3 |
| 5. **Station** | A full station that counts for the system | 1–5 (one external building per level) |
| 6. Capital ships | Built at your stations | Escorts, then destroyers, then carriers |

#### Lair (from Driftgate 1's Unbound Lair)
- **Building:** a Rigger kit (proposal: 1 Depot Frame + 20 plate) set into a large asteroid in any system with no station.
- **Hidden** until a scout of a hostile power comes within range (AI scouts find Lairs, as in Driftgate 1).
- **Level 1:** stash (200 t), repairs and rearming. **Lie low** (heat cools faster while you are docked) and **launder** stolen goods in the stash (section 6b).
- **Level 2:** your own workshop (components, parts, upgrades and payload with no fee), a forge (lattice, core), a bigger stash, and a spare berth to keep a second ship.
- **Up to four Lairs per company** (decided 2 Nov 2026), anywhere on the map. **A system holds one Lair per player or faction:** several companies (and the Unbound) can each have a Lair hidden in the same system, but no one can have two there.

#### Depot
- **Building:** upgrade a Lair in place, or build fresh (proposal: 2 Depot Frames, as Driftgate 1's `DEPOT_COST`). Visible on every map, with a market.
- **From Depot level 1 you can hire and build AI ships and pilots** (section 8). Its hangar holds them.
- **Your market earns.** AI merchants and other pilots trade with your depot; you set what it buys and sells, and the margins are your income.
- **Levels 1–3** reuse Driftgate 1's depot modules: storage, production, defence, armour, hangar, life support.

#### Station
- **Building:** upgrade a Depot (proposal: Capital Keels, Depot Frames and Compact Seals).
- **Your choice of look:** an asteroid station, built into the rock like Driftgate 1's Scrapheart Haven, or a standard station. Purely cosmetic: both have the same stats, levels and upgrades. **The standard look is the neutral company style** (decided 2 Nov 2026), shared with the freeports and painted in your company colour: round drums, lattice trusses, cargo containers, radiators, tanks, amber trim and floodlights. **Each of the three factions' own stations has its own design language,** as their ships do.
- **A station counts for the system**: owning it gives you the system, as Driftgate 1's `sectorOwner` does for faction stations. This is the road to winning the galaxy (section 11).
- **Levels 1–5 come from external buildings.** Each new level lets you add **one building of your choice** around the station, from six: **shipyard, external storage, defence platform, hangar, forge, market wing** (decided 2 Nov 2026). Five levels, five buildings, so no two stations are the same. You see your station grow, and an attacker can target its buildings one at a time.
- **The shipyard** is one of these buildings: it builds hulls for you and your AI.
- **You can fly your capitals yourself,** much as in Driftgate 1: the bridge you walk, the helm and consoles, landing aboard and launching from the hangar, guests riding along (decided 2 Nov 2026).
- **When a base falls** (decided 2 Nov 2026): the AI that takes one of your Lairs, Depots or Stations decides whether to **capture** it, gaining it at least 75% intact with its buildings and stores, or **destroy** it, so everything there is lost. A captured base can be taken back; a destroyed one is gone.
- **Capital ships** are built at the yard, which must be among the station's buildings: **escorts** from station level 3, **destroyers** from level 4, **carriers** at level 5.
- **The destroyer** (decided 2 Nov 2026) is the line ship between the escort and the carrier: bigger than an escort, smaller than a carrier, built around a **main gun** that kills other capitals and stations, with **point-defence turrets** like the other capitals. It has no hull berths, so it is weak against swarms of small ships on its own, but it carries **two assault ships** (decided 2 Nov 2026), between the escort's one and the carrier's three: its main gun breaches a station and its assault ships take it. **The Brood have their own destroyer** (the Gullet): no shields, and a **Maw Cannon** that charges and then fires a beam doing incredible damage to everything along its firing path. **The main gun fires a charged shot:** it has to charge before each shot, and **while it charges the ship's shields are down**, so every shot is a window an enemy can punish (charge time, damage and the shield drop are tuning numbers).
- **Assault ships carry over from Driftgate 1** (decided 2 Nov 2026): a depot or outpost is captured by breaching it and landing assault ships until its garrison is spent, with at most three in flight per faction. Escorts carry one, destroyers two, carriers three. **Your own capitals carry them the same way,** your stations with a shipyard build them, and you call them in from your own shipyard as a faction pilot calls in theirs. The Unbound have none: the Ravager's boarding pinnaces take cargo, never ground. **Art:** one shared assault ship model for every faction for now, in each faction's colours (and your company's). Driftgate 1 never drew its assault ships (they were loads aboard capitals), so the shared model is new: **approved** (2 Nov 2026), `tools/previews/assault.png` (from `assault.py`, sheet `assault_sheet.py`), a squat armoured dropship with a slit cockpit in a blunt nose, a troop bay with a marine door each side and a ramp astern, four vectoring thrusters on stub pylons, landing skids and a roof point-defence gun.
- **The carrier's defence set** (decided, user 6 Nov 2026; built 6 Nov 2026). Every carrier, AI or player-owned, has a defence set besides its wings: **five fighters (one heavy, two medium, two light) and a scout**, in its faction's hulls. They only escort the carrier and can't be given any other mission (they don't appear among the wings' orders). **They stay docked on the carrier until a threat is realised** (user, 6 Nov 2026): a hostile ship within 4.5 km, fire on the carrier, or a torpedo or missile coming at it (as the Guard wing mission judges it). Then they launch, stay within about 1.5 km and take on the threat, and dock again once it has been clear for 20 seconds (decided). The **scout** has two jobs of its own in the carrier's system:
  - **Beacon:** if the system's beacon isn't the carrier's side's and isn't locked (secured after a recent flip), the scout launches, flies to it and flips it with the usual 10-second hold, then docks again (the one reason it launches without a threat; decided).
  - **Limpet:** if an enemy capital ship attacks the carrier in that system, the scout plants its limpet on it (its side then does +25% damage to it), then returns and rearms aboard the carrier.
  When the carrier jumps, any of the set that are out fly back and dock past 75% of the spin-up, and the whole set jumps with it (the escort rule, section 6c). Proposal: the set is built with the carrier (its cost added to the carrier's), and lost craft are replaced the way the wings' craft are: from the carrier's stores when it has the goods, or at a station with a yard.

### 8. Your AI: pilots, ships and upkeep
- **From the Depot on,** you hire AI pilots and build or buy them ships. They fly for you: mining, hauling between your bases, guarding, escorting your convoys, patrolling, raiding.
- **Upkeep is credits plus goods.** Each AI pilot draws wages in credits every hour. Each ship uses up goods from your stores for repairs, payload and running costs.
- **Income:** your markets' sales, jobs you complete, and your AI's work (the ore your miners bring home, the goods your haulers sell).
- **Credits stay zero-sum.** Wages go to the Compact, which supplies the crews, and running costs consume goods into Driftgate 1's drift, as life support already does.
- **If you can't pay,** pilots leave and ships are laid up until you can.

### 9. Screens to build
| Screen | What it does |
|---|---|
| **Holdings** (Lair → Depot → Station) | Every base you own, its level, its modules, and what the next level or upgrade costs in goods and credits. Build and upgrade from here. |
| **Economy** | Income and costs: market sales, jobs, AI upkeep, wages. Treasury, stock at each base, and what each base buys and sells. **A credit trend for the company and for each base** (decided 2 Nov 2026): whether each Station, Depot and Lair is gaining or losing credits, its net per hour and its trend over the last hours, and **why**, in plain words with the lines behind it ("Losing: the Varkesh embargo cut trader visits by half; market +1,200, defence and guards −1,640"). |
| **Job creation** | Post jobs: to your own AI pilots (mine this field, haul this cargo, **guard** (one kind for escorting a ship or convoy and defending a base, decided 2 Nov 2026), patrol, hunt, **intel**: flip a beacon, ping a capital, plant a limpet, survey for discoveries, flown by scout hulls), to other contractors in multiplayer, and to **other factions' pilots** (their AI and the players sworn to them), paid from your treasury. |
| **Faction jobs** | What the factions and freeports will hire you for, filtered by your standing: pay, risk, standing gained, the faction bonus. |
| **Allegiance** | Your standing with every power (the three factions, the Compact, each player faction) **shown as a bar with its band's name (Hostile, Unwelcome, Neutral, Trusted, Partner) and no numbers** (decided 2 Nov 2026), and what it opens; the relations between the factions **shown as their band's word, coloured accordingly** (War in red, Hostile, Neutral, Friendly, Allied in green), with no numbers; the relations between the factions themselves (at war, truce, allied, neutral), so you can see how a job for one lands with the others; each leader and their recent decisions. Declare or renounce allegiance here; a founder answers other factions' proposals here. |
| **Strategic map** | The galaxy map, zoomable into a sector to see your bases, AI ships and the threats there, and give orders to your AI in that sector. |

**Bidding on posted jobs (decided 2 Nov 2026).** The pay for a job you post is a bid against the **galactic mean**: what that kind of job pays across the galaxy, for its distance and risk. Three presets:
- **Low:** the floor; the job is picked up slower (a longer wait before anyone arrives).
- **Medium:** the mean; normal arrival time.
- **Fast:** higher pay; the job is taken and done sooner.
- **Mins and maxes:** you can't bid below Low, and there is a maximum; between them you can set an exact figure. Proposal: Low 75% of the mean, Fast 140%, the maximum 200%, all tuning numbers. Pilots who can take a job (contractors, other factions' pilots) weigh its pay against the mean, so the higher the bid, the sooner one signs on. Your own AI pilots are paid wages, so a job posted only to them needs no bid.

These reuse what Driftgate 1 has where they can: the station's task tabs, the Jobs board, the galaxy map and its sector panel.

**Where they live (decided 2 Nov 2026).** Driftgate 1 has no in-game menu: docked screens have five tabs (Overview, Trade, Jobs, Ship, Station, keys 1–5), and M opens the galaxy map.
- **One new Company screen** holds, in this order, **Allegiance** (it opens there), **Holdings, Economy, Post jobs, Black market**, and a **read-only Faction jobs** tab so you can browse work in flight. It opens anywhere, in flight or docked, with its own key (proposal: **0**, since every letter is taken) and a **Company** button on the HUD beside Map, and works like the galaxy map: a full screen over a running game, closed with Esc.
- **The Strategic map grows out of the galaxy map** (still M): click a sector to zoom into a live view of it, with your bases, your AI ships and the threats there, and give your AI orders (guard, mine here, escort, patrol), as the capital bridge's Strategic console already does for one ship.
- **Faction jobs replace the dock's Jobs tab,** where you sign on; the Company screen's copy is for browsing.
- **The title screen offers:** the freeport and role cards (in place of the faction cards), the **Legend start package** (spend start points on your unlocked perks), and keeps **Training** and the **Leaderboard**, which ranks pilots by **Legend level** (decided 2 Nov 2026). The company's name and colour are not chosen there.
- **Mockups: approved (2 Nov 2026), with the tab order above, the Light Hauler's drones, posted jobs open to other factions' pilots, bidding, the per-base credit trend, the Black market tab, and the Allegiance tab without numbers.** the Design canvas "Driftgate Beyond screens" (https://claude.ai/artifact/J1zRwXEc74WSmS59L2fjbP) holds seven screens in Driftgate's own look (Big Shoulders Display, Saira Semi Condensed, JetBrains Mono, amber on near-black): the title screen; the Company screen's Holdings, Economy, Post jobs and Allegiance tabs (their tabs link to one another in Play); the docked Jobs tab with faction jobs; and the galaxy map zoomed into a sector with orders. The example company is "Ashfall Hauling" in sky blue.

### 10. Progression: Contractor Rating (replaces Legend levels)
- **Rating 1–10, per galaxy,** rising with Rating points from completed jobs (weighted by risk), kills on a job, deliveries, intel sold and stationworks built.
- **Rating only goes up.** Failure costs standing and money, never Rating.
- **Hulls unlock by Rating, then cost credits and materials:**

| Rating | Hulls you may build |
|---|---|
| 1 | Starters: Light Fighter, Light Miner, Light Hauler |
| 2 | Medium Fighter, Medium Miner, Medium Hauler, Scout |
| 4 | Heavy Fighter, Bomber, Advanced Scout |
| 5 | Heavy Miner, Heavy Hauler |
| 6 | Heavy Bomber; house-brand hulls with Partner standing |
| Station level 3, with a yard | Escort |
| Station level 4, with a yard | Destroyer |
| Station level 5, with a yard | Carrier |

- **Parts unlock by Rating and cost:** grade 1 at Rating 1, 2 at 2, 3 at 4, 4 at 6, 5 at 8. A maker's grade 4–5 parts also need Trusted or Partner standing with its power.
- **Across galaxies:** Legend, reworked (section 10a).

### 10a. Legend: what carries between galaxies
Starting from nothing in every galaxy doesn't fit a game where you can build up to a Station. Legend has two parts: **Legend levels**, which build up across every galaxy you play, and **Conqueror's spoils**, a one-off reward for the pilots who won the last galaxy. Kept per callsign on the device, as Driftgate 1's Legend is.

**Earning Legend points** (kept for good)

| Achievement in a galaxy | Points |
|---|---|
| Reach Rating 5 | 1 |
| Reach Rating 10 | 1 more |
| Build a Lair | 1 |
| Build a Depot | 1 |
| Build a Station | 2 |
| Declare a faction | 2 |
| Kill an ace, or a Brood Hive Ship | 1 |
| Your faction wins the galaxy | 6 |
| Your faction is allied with the winner | 3 |
| The Brood wins | No win points for anyone |

A solid galaxy that ends at Depot level earns about 4 points. A founder whose faction conquers the galaxy earns 15 or more.

**Legend levels: pick your start.** Each level unlocks a perk. At the start of every galaxy you choose a start package from the perks you've unlocked: each perk costs as many start points as its level, and your budget is your Legend level. A level 10 pilot can take the Station on its own, or Rating 2, the credits, a medium hull and three grade 2 parts (1+2+3+4), or any other mix up to 10. So veterans start differently.
- **Titles are free:** you always carry the highest title you've earned.
- **Rating perks don't stack:** pick one (Rating 2, 4 or 6).
- **One base perk:** a Lair kit, a Depot or a Station, not more than one.

| Level | Points to reach | Perk (costs its level in start points) |
|---|---|---|
| 1 | 2 | Start at Rating 2 · title *Journeyman* |
| 2 | 4 | +5,000 starting credits |
| 3 | 7 | Start in a fully equipped medium hull of your choice |
| 4 | 10 | Three grade 2 parts of your choice, fitted free |
| 5 | 14 | Start at Rating 4 · title *Veteran* |
| 6 | 18 | A Lair kit in your hold: build a level 1 Lair anywhere at the start |
| 7 | 23 | House-brand hulls need only Trusted standing, not Partner |
| 8 | 28 | Start with a level 1 Depot in a system of your choice |
| 9 | 34 | Start at Rating 6 · your brand starts with extra trait points |
| 10 | 40 | Start with a level 1 Station (you can declare a faction from the first minute) · title *Founder* |

**Conqueror's spoils** (next galaxy only, on top of the start package; not paid for with start points)

| Spoil | What you get |
|---|---|
| Flagship | The ship you left the last galaxy with carries forward, with its fitted parts (not a capital ship) |
| War chest | 10% of your faction's treasury at the win, up to 25,000 cr |
| Veteran crew | Three AI pilots who serve without wages for your first 2 hours once you own a Depot |
| Renown | Start Trusted (+25) with every power |
| The Wraith | Driftgate 1's top hull returns as a trophy, built only by former conquerors |

- **The winning faction** (every pilot who flew for it: its founder, and every pilot sworn to it by allegiance) gets the full spoils.
- **Allied factions** get half: half the war chest, one veteran pilot, Renown at +12. The Flagship and the Wraith are for the winning faction only.

- **The ledger:** anything a pilot carries into a new galaxy (a flagship, parts, kits, a starting base) is added when the galaxy is created and counted in its starting ledger, so the economy stays exact from that point on.

### 11. Declaring a faction
- **The only requirement is a Station.** Once you own one base at Station level, you can declare.
- **Losing your last Station ends it.** A declared faction that loses its last Station falls back into a company: it is no longer a contender, but keeps its Lairs, Depots, ships and AI. Win back or build a Station and you can declare again.
- **Once declared,** you're a contender: you can win the galaxy (below), and the truce against whoever starts the win timer applies to you too. Your faction starts Neutral with every other faction (11b); how the powers treat you from then on is up to the ledger and their leaders.
- **Your faction runs on Driftgate 1's strategic AI,** steered by your orders on the strategic map and the jobs you post.

### 11a. Allegiance: flying for a faction instead (an option)
A pilot doesn't have to build their own faction. At **Partner** standing (the top band) with a faction, you may **declare allegiance** and fly for that faction, much as a Driftgate 1 pilot did.
- **You fly as one of theirs:** you dock at its stations as a member, earn its war effort, get its job bonuses and house-brand hulls, and share its win in full (6 Legend points and the full Conqueror's spoils).
- **Its enemies become yours:** your standing with its rivals drops to a war footing.
- **Your owned assets become the faction's.** When you swear, your Lairs, Depots and Stations with their stores, and your AI pilots with the ships they fly, become that faction's, so a Station you held now counts as one of its systems.
- **Your personal holds and wealth stay yours:** your credits, the ship you fly, its hold and your personal vault space.
- **You can't declare your own faction while sworn.**
- **Player factions: any time.** You can apply to swear allegiance to another player's declared faction at any time; no Partner standing is needed, but its founder must accept your application. That's how a multiplayer crew joins one pilot's faction.
- **Renouncing costs your reputation** with that faction: your standing with it is lost (back to 0). What you handed over when you swore stays with the faction.
- **Swearing again** to one of the three factions needs Partner standing with it again, earned from scratch.
- **Player factions have no such limits.** A pilot can swear, renounce and swear again to any player faction, the same or another, at any time; the only gate is the founder's approval or denial.

### 11b. Relations between factions: the faction status ledger
Factions aren't locked at war with each other. Every pair of factions (the three powers and each player faction) has a **relation** from −100 to +100, kept in a background **faction status ledger**. Every interaction between two factions is logged as a positive or a negative and moves their relation. Factions become allies simply by trading and not fighting.

| Interaction between two factions | Effect (starting guesses) |
|---|---|
| Trade: a sale at the other's station, a merchant or convoy run to it, an import from it | + small, scaled by value |
| A job done for the other (by its ships or its sworn pilots) | + small |
| A ship of the other destroyed | − small (more for capitals) |
| A convoy raided, a beacon flipped away from it | − |
| A siege, or a depot or station captured or razed | − large |

| Relation | Band | What it means |
|---|---|---|
| below −50 | War | Ships fight on sight; sieges and campaigns against each other |
| −50 to −10 | Hostile | Skirmishes; no docking for each other's ships |
| −10 to +25 | Neutral | Trade and docking; no campaigns against each other |
| +25 to +60 | Friendly | Trade at better prices; convoys pass unharmed |
| above +60 | **Allied** | Never fight; dock at each other's stations; share in each other's win (half spoils) |

- **What counts:** the acts of a faction's own ships and of pilots sworn to it. An unsworn contractor's work counts only for the pilot's own standing.
- **Allies still hire contractors against each other.** Because contractor work doesn't touch the ledger, it's deniable: an ally can quietly post jobs against its ally on the Faction jobs board (raid this convoy, flip that beacon). Only if the job is exposed (event table, 11c) does it count.
- **All factions start Neutral,** the three powers included, and so does a newly declared player faction. Wars aren't given; they grow out of what happens: interactions on the ledger and the leaders' decisions (11c).
- **Never:** the Brood and the Unbound have no relations; they're always hostile.
- **The AI joins in.** AI factions trade, avoid fights and drift toward alliance by the same ledger, so an alliance between two powers can form, or break, on its own. That moves the war's balance, so it goes through a war check.
- **Shown on the Allegiance screen** as the relations between every pair of factions, with the recent entries that moved them.

### 11c. Leaders and faction events
Each of the three powers is run by a **leader with a personality**. Leaders make decisions for or against other factions: pacts, embargoes, reprisals, wars, peace, betrayals. Events must never feel random. **Every event has a cause in the galaxy, a leader whose character explains it, and a clear announcement of why.**

**Leaders** (names and traits are placeholders)

| Power | Leader | Traits | Leans toward |
|---|---|---|---|
| Halcyon Accord | Chair of the Merchant Houses | Mercantile, Cautious | Trade pacts and embargoes over war; makes peace when trade suffers |
| Varkesh Dominion | the Marshal | Ambitious, Vengeful | Border claims, reprisals, war; remembers every wrong |
| Ostrova Collective | the First Archivist | Scheming, Patient | Deniable contractor jobs, intrigue, alliances of convenience; strikes late |

A player faction's leader is its founder: AI leaders send it proposals and demands, and the founder answers them on the Allegiance screen.

**Leaders exist in the world.** A leader is a pilot you can meet, not a name in a menu.
- **Out flying, rarely docked.** A leader docks only for a few minutes at a time; the rest of the time they're in space doing what their faction does.
- **Their ship fits their role.** An admiral on a capital ship; an ace in a combat ship; a renowned trader or miner in a hauler or miner, the best in the galaxy at it. Their traits lean the choice: an Ambitious leader commands a carrier, a Mercantile one runs freight.
- **Always with an ace escort,** whatever hull they're in.
- **They can die.** A leader shot down is a huge event: it triggers a succession, and the killer's faction (or the pilot, if an unsworn contractor did it) takes a very large hit on the ledger and in standing. A successor whose leader was killed leans Vengeful against the killer.
- **They make work.** Factions hire contractors to escort their leader, and rivals post deniable jobs to hunt one. A leader sighting is intel that sells.
- **Meeting one matters:** a leader's ships appear on radar by name, and docking where a leader is docked can open their faction's best jobs.

**Events** (each needs its trigger; personality weights which eligible event a leader picks)

| Event | Trigger (the reason) | Who leans to it | What happens | Ledger |
|---|---|---|---|---|
| Trade pact | Relation Neutral or better, and each is short of goods the other has in surplus | Mercantile | Cheaper trade, merchants run between them | + |
| Aid convoy | A Friendly or Allied faction is under siege or starved | Cautious, Patient | Goods sent by real convoy (raidable) | + |
| Alliance proposal | Relation above +60 and a shared threat (a faction nearing the 20 systems that win, or the Brood spreading) | Patient, Cautious, Honourable (never Isolationist) | Formal alliance if the other accepts | + large |
| Border dispute | Both factions build or hold depots in neighbouring systems | Ambitious, Industrious, Isolationist | A demand to withdraw; announced with a deadline | − small |
| Embargo | Relation Hostile, or the other undercut its markets or raided its trade | Mercantile, Vengeful | Trade between them stops | − |
| Proxy work | A rival (or even an ally) is getting ahead | Scheming | Deniable contractor jobs posted against it | none, unless exposed |
| Exposure | A proxy job is traced (more likely if many run, or a sworn pilot does it) | (anyone exposed) | The victim learns who posted it | − large |
| Reprisal | A large negative from the other (a siege, a capture, repeated convoy raids) | Vengeful, Ruthless | A strike or raid back at the offender | − |
| Declaration of war | Relation below −50 and an unanswered wrong, or a rival leading in systems | Ambitious, Vengeful | Formal war: campaigns and sieges begin | − large |
| Ceasefire offer | War-weary: heavy losses, a low treasury, or the Brood pressing both | Cautious, Mercantile, Honourable | Offer of peace; holds if the other is also weary | + |
| Betrayal | Allied, but the ally nears the 20 systems that win, or is rich and weak | Ambitious, Scheming, Opportunist | Alliance broken; telegraphed by cooling relations first | − very large |
| Containment front | The Brood holds enough systems | Everyone | Driftgate 1's Containment Accord: all unite against the Brood | + between all |
| Bounty on a pilot | A contractor badly hurts the faction | Vengeful | A public bounty on that pilot (affects standing, not the ledger) | none |
| Succession | The leader is killed, its core station falls, a long losing war, a betrayal by an ally, or an exposed scheme | (any) | A new leader whose traits come from the faction's history (below) | partial reset, or a new grudge |

**Successors are shaped by what happened.** A new leader's traits come from the faction's story in this galaxy, so a reversal always has a reason:

| What happened to the faction | The successor is likely to be |
|---|---|
| Lost systems or its core station to a rival, or its leader killed | Vengeful, with a grudge against that rival or killer |
| Bled by a long war, heavy losses | Cautious: seeks ceasefires and pacts |
| Trade ruined by embargoes | Mercantile |
| Betrayed by an ally | Wary: slow to trust, quick to break pacts |
| Saved by allies or aid convoys | Loyal: honours alliances, never betrays |
| Grew fast by conquest | Ambitious |
| Ravaged by the Brood | Zealous: puts containment above everything |
| Hurt by an exposed proxy campaign | Scheming: answers in kind |
| Long peace and full treasuries | Patient or Mercantile |
| Long peace with treaties kept on both sides | Honourable |
| Its stations razed, or its leader killed by treachery | Ruthless |
| Short of goods and parts after a long war | Industrious |
| Lost a war fought far from home | Isolationist |
| A neighbour weakened by the Brood or a long war | Opportunist |

**AI pilots fly like their leader** (decided 2 Nov 2026). Every AI pilot of a power (fighters, escorts, miners, haulers, scouts, capitals) behaves the way its current leader's traits lean, so a faction's character shows in how its ships fight and work, not only in the events feed. A leader has two traits, so pilots blend both.

| Leader trait | How that power's pilots behave |
|---|---|
| Ambitious | Aggressive: press attacks, chase further, contest outposts, take more risk |
| Vengeful | Never break off when a squadmate is destroyed: they stay and fight; they remember who killed theirs and go for that faction or pilot first |
| Mercantile | Guard convoys and traders before miners and outposts; avoid costly fights; break off to protect cargo |
| Cautious | Break off sooner when outnumbered or damaged; keep formation; defend home space first |
| Scheming | Hit and run, pick off isolated ships, ambush at gates, use scouts and contractors more |
| Patient | Hold positions and wait for reinforcements; attack late and in force; slow, careful sieges |
| Wary (successor) | Keep their distance from allied ships; patrols scan more often |
| Loyal (successor) | Answer allies' distress calls; guard allied convoys |
| Zealous (successor) | Put the Brood above every other target; push into Brood space |
| Honourable | Never fire on disabled or fleeing ships; accept surrender; rescue downed pilots; keep to treaties (and post no proxy work) |
| Ruthless | Finish off disabled ships; go for miners, haulers and convoys first; raze bases rather than capture them |
| Industrious | Guard miners and constructors first; build depots and outposts; avoid wars while building up |
| Isolationist | Stay in home space and hold the borders; never answer allies' calls outside it; refuse alliances |
| Opportunist | Strike whoever is weakest right now; join fights already under way as a third party; loot wrecks; switch targets fast |

- **A new leader changes the fleet.** After a succession, pilots shift to the new leader's style as new orders go out, so a war-weary Cautious successor's ships really do start breaking off.
- **Aces and a leader's own escort** fly the same way, more skilfully.
- **Checked by simulation** with the leaders (stage 2): trait behaviour moves faction strength, so it goes through the war checks.
- **Your faction's traits:** when you **declare your faction**, you pick its two traits from the whole list (decided 2 Nov 2026), and your AI pilots fly by them from then on, so a founder's faction has a character too. Before you declare, your company's AI pilots fly a plain, balanced style.
- **Five more traits** (decided 2 Nov 2026): Honourable, Ruthless, Industrious, Isolationist and Opportunist join the list, for leaders, successors and founders alike.

**Distress calls in Brood space are answered by every faction** (decided 2 Nov 2026). A distress call sent from a system the Brood holds brings nearby pilots of every power, whatever their relations, even at war; while answering they fight only the Brood.

**Storylines, not fixed alignments.** Nothing is permanent. Over a galaxy, two factions can go from wars of annihilation to friendship and back: a war, a weary ceasefire, a new Cautious leader, a trade pact, a shared fight against the Brood, an alliance, then a betrayal by an Ambitious successor. Each step has its trigger, and the Allegiance screen keeps a **chronicle** of each faction's leaders and decisions so the story can be read back.

**Rules that keep it reasoned, not chaotic**
- **Cause first.** An event fires only when its trigger is true in the galaxy right now; personality only chooses among eligible events.
- **Escalation, not jumps.** Relations change by steps: dispute → embargo → reprisal → war, and back down through ceasefire → pact → alliance. No faction goes from Friendly to war in one event, except a telegraphed betrayal. Big turns usually come with a new leader.
- **Memory.** Leaders remember the ledger: grudges fade slowly (more slowly for a Vengeful leader), favours too.
- **Pace.** Each leader acts at most once every few minutes, and each pair of factions has its own cooldown.
- **Announced with a reason.** Every event goes to the feed in plain words: who, against whom, and why ("The Marshal declares war on the Accord after the siege of Tessellate Reach").
- **Checked by simulation.** Leaders drive whether the war happens at all, so their weights and cooldowns are tuned with war checks: the galaxy must still go to war, and the Brood must still win only about 20%.

#### Winning the galaxy
- **Twenty systems win** (decided 2 Nov 2026). Any faction (the three powers, the Brood, or a declared contractor faction) that controls **20 systems** starts a 10-minute timer. Hold 20 to the end and it wins. A fixed number, not a share of the map: on the new map that is 20 of the 42 systems that can be held, just under half.
- **Freeports can't be captured and don't count** (decided 2 Nov 2026): freeport systems can't be held, nor can the Wrack, whose haven can't be destroyed; on the new map that leaves 42 systems that can be held, of 46.
- **The others unite when the timer starts.** As in Driftgate 1, the rest of the factions call a truce and turn on whoever has started the win timer; the truce breaks if the timer stops.
- **No other time limit.** There is no deadline and no tie-break count: a galaxy runs until someone wins. (Driftgate 1's 7 systems for 20 minutes and its 2-hour deadline go.)

### 12. The war around you
- **The three factions fight on, AI-driven:** campaigns, depots, forges, sieges, capitals, the truce against the leader.
- **The Brood is stronger:** more presence, and it wins about **20%** of AI-only galaxies (Driftgate 1: 10–13%). Containment pays every contractor.
- **The Brood starts slow and grows with what it holds** (decided 2 Nov 2026). Early in a galaxy it holds only the Bloom and is a nuisance: small swarms, slow regrowth, rare offensives, little Overgrowth, and Gullets and Hive Ships kept home. **Every system it takes makes it stronger:** more biomass, faster regrowth, bigger and more frequent offensives, more Overgrowth, and its heavy ships coming out. A Brood that is pushed back shrinks again, so containment early is cheap and containment late is a war. Proposal: one strength scale driven by the systems it holds (about 0.5× of today's Driftgate 1 Brood with the Bloom alone, 1× at about five systems, up to 2× at twelve or more), with its heavy ships unlocked by size (Hive Ships from about four systems, the Gullet from about eight). The curve is tuned with the war check so the Brood still wins about 20% overall: rarely, but unstoppably once it gets going. The Containment front (11c) fires as it ramps up, so the powers turn on it when it is getting dangerous, not before.
- **The AI Unbound stay** as the galaxy's raiders: a threat to your convoys and bases, and bounty work for you. Decided 2 Nov 2026:
  - **They hold no systems.** They ambush and they build **Lairs** (hidden asteroid bases like a contractor's) to raid from.
  - **They have no economy but plunder.** Everything they have, they took: goods, payload and hulls come from raids, ambushes and wrecks, so the ledger stays exact.
  - **They fly only their six designs** (Raider, Skiff, Corsair, Plunderer, Wrecker, Ravager).
  - **The Ravager is their only capital, and it fills every capital role** (decided 2 Nov 2026), where Driftgate 1 had a Corsair Sloop and a Destroyer:
    - **Escort:** it rides with raiding parties and guards a Lair, its point defence covering the wing.
    - **Line ship:** its Varkesh giant gun is a charged main gun like a destroyer's (shields down while it charges), and the salvaged rail cannon backs it up.
    - **Carrier:** a hangar launches a small wing of whatever hulls the Unbound have plundered (proposal: up to four Raiders, Skiffs or Wreckers, refilled only from stock at Scrapheart Haven or a Lair, never grown or built).
    - **Boarding:** two boarding pinnaces (back from Driftgate 1's Destroyer) dock with a capital, station or depot that has been jammed dark and hook its material store into the 400 t plunder hold. This is how the Unbound take a capital's cargo instead of just fighting it.
    - It does each role less well than a faction's dedicated ship, and there are few of them (proposal: one per galaxy at first, a second once the Unbound's plunder can crew it). Art **approved** (2 Nov 2026): `tools/previews/ravager.png` (sheet `ravager_sheet.py`): a Varkesh hangar keel under the midsection with bay doors hinged open and a lit bay, and two boarding pinnaces (sand-plated Varkesh wedges, Halcyon canopies, grapple claws) held off the Ostrova stern on clamp arms.
  - **Scrapheart Haven is their one main station, one per galaxy,** in the Wrack, out in deep space (12b). It can be **deactivated** (knocked out for a while) but **never destroyed**. **Deactivated, it is closed and looted** (decided 2 Nov 2026): its rum bar and market shut and Unbound raids slow (proposal: for 30 minutes), and the attackers take a share of the Unbound's plundered stores (proposal: a quarter of each good and of their credits), moved into their own stores so the ledger stays exact.
  - **The Dread Pirate leads them** (decided 2 Nov 2026): a leader like the powers' leaders, with its own personality table (12c).
  - **Jammers and hooks, as in Driftgate 1** (decided 2 Nov 2026). Unbound guns fire jam rounds that knock shields down and then fill the target's **Jam bar**; at a full bar the ship goes dark (no thrust, guns, shields or radar, and it can't jump) for a window by size, and an Unbound ship within 150 m runs its **cargo hook** (8 t/s, most valuable first) until the window closes. Shock harpoons (35% of the bar, stretching the hook to 400 m), jamming torpedoes (Plunderer and Wrecker; the only way to jam a capital, turret by turret), one disable per ship then 60 s hardened, and the being-jammed effects all carry over. What they hook is plunder: it goes into the Unbound's stores, tagged stolen from whoever owned it. **Contractors can fit them too** (decided 2 Nov 2026): they are pirate gear, contraband in every power's space (6b). Driftgate 1's anti-jam parts (Faraday plating, fast-reboot reactor, snap-back emitter, sealed hold) become makers' products, so a convoy runner can buy protection.
  - **Bigger holds** (decided 2 Nov 2026): Unbound hulls are built to carry plunder, about half again the matching faction hull's hold. Proposal from Driftgate 1's holds: Skiff 50 t (was 35), Raider 60 t (40), Corsair 100 t (70), Plunderer 160 t (110), Wrecker 60 t, and the Ravager a 400 t plunder hold.
  - **You can dock at Scrapheart Haven** (decided 2 Nov 2026). The haven is open ground: its guns and the Unbound in the Wrack hold fire on any ship that comes in without firing on them (proposal: attack an Unbound ship in the Wrack and the haven bars you for an hour). Out in the lanes the Unbound still hunt you. No power's patrols scan there, so it is the one dock where contraband is never a risk.
    - **The rum bar** (the Rusty Tankard, from Driftgate 1) sells **rumours, which are black-market jobs:** smuggling runs, contraband buys and sells, Riftstone hauls, and word of rich convoys and wrecks, priced by the heat they'd bring (6b). Once you have drunk there, the Tankard is a contact on your Company screen's Black market tab, so you can take its rumours from anywhere.
    - **The market** buys and sells **regular goods and black-market goods alike,** at supply-and-demand prices, with no questions about the stolen tag. It trades from the Unbound's plundered stores and pays from their plundered credits, so the ledger stays exact: selling there feeds the pirates.
- **The Freeport Compact stays neutral,** the marketplace of last resort and the independent makers' home.

### 12a. Faction job bonuses (from Driftgate 1's careers)
Each faction pays contractors a bonus on the work it cares most about, out of its own treasury, shown on the job:
- **Halcyon:** hauling jobs.
- **Varkesh:** mining jobs.
- **Ostrova:** intel work (beacon flips, pings, limpets, discoveries) and escorts.

Their signature hulls survive as house-brand hulls built with Partner standing: the Gannet (Halcyon), the Bombard (Varkesh) and the Vesper (Ostrova).

### 12b. The galaxy map (approved 2 Nov 2026)
A new map, not Driftgate 1's, built on the same rules: **no two gate lines cross and no line runs past another system.** Preview: `tools/previews/map.png`, from `tools/previews/map.py`, which also runs the checks (planar, clear of other systems, freeports' exits, every system reachable). Names are placeholders.

- **Deep space is the middle of the galaxy.** **The Bloom sits at its centre,** with gates to all five systems of an inner deep ring (Glass Shallows, Corona Deep, Lantern Deep, Ashen Expanse, Umbral Deep), and a deep rim of six (Gloam Deep, Mournwater, Thornmere, Rustmere, Sunken Reach, Blackwater Rift). Both rings are linked round.
- **The Wrack is the most remote place in the galaxy** (decided 2 Nov 2026): a pocket between the two deep rings. It has three gates, all to empty deep systems: one to the inner ring (Umbral Deep), and two to small deep systems of its own, **Bilgewater** and **Scuttle Rift**, each of which leads on to the outer deep ring (Thornmere and Rustmere). Nothing that matters is one jump away: the Bloom is two jumps, the nearest freeport and the nearest open space three, every power's frontier four or more. Deep space holds aurorite, anomalies, Riftstone and the Brood, far from any power's guns.
- **Every route to a freeport crosses deep space** (decided 2 Nov 2026). The freeports are not in deep space: each sits in its own pocket just outside it, but **both of its two exits are gates into the deep rim,** so there is no way to a freeport that doesn't pass through deep space. Mirrorwater (Sunken Reach, Blackwater Rift) lies behind Kestrel Drift, between Halcyon and Varkesh; Coldwater Drift (Thornmere, Rustmere) behind The Shoal, between Ostrova and Halcyon; Ember Wake (Gloam Deep, Mournwater) behind Cinder Reach, between Varkesh and Ostrova. The Compact's trade, contractors' freight and a new pilot's first trip out all run through deep space, which is one reason the Brood starts slow.
- **Open space is the doors to deep space.** A ring of twelve around it alternates the powers' frontiers, the three forges and six quiet systems (Dusk Lanes, Fathom's Edge, Quietwater Sound, Hushfall, Coldlight Void, Brinewell). The powers reach deep space only through those quiet systems.
- **The three powers sit at even distances from the Bloom:** Varkesh to the north-east, Ostrova to the south, Halcyon to the north-west, each a core on the outer ring with its frontier inside it. Each forge lies between two powers' frontiers: Kestrel Drift (Halcyon and Varkesh), Cinder Reach (Varkesh and Ostrova), The Shoal (Ostrova and Halcyon). Hollow Verge, the relay, sits by Ostrova.
- **More open space:** 46 systems (Driftgate 1: 29), 21 of them open space (18 quiet systems and the 3 freeports, against Driftgate 1's 14), with quiet systems out to all four corners. **No dead ends:** every system has at least two gates.
- **Rebalance.** The Bloom moves from the edge (one gate, Driftgate 1) to the centre with five, so the Brood reaches every power. That suits the stronger Brood (about 20%, section 12), but the faction mining and Brood knobs are retuned with the war check when the map is built.

### 12c. The Dread Pirate: the Unbound's leader (decided 2 Nov 2026)
The Unbound are led from the Wrack by **the Dread Pirate** (the title passes with the hat; names are placeholders, e.g. "the Dread Pirate Marrow"). The Dread Pirate is a **leader in every respect** (11c): out flying, rarely docked (only ever at Scrapheart Haven), in the Ravager when it's out or a Corsair otherwise, **always with an ace escort**, met in the world and shown on radar by name. It **can die,** which triggers a succession, and every power pays a large bounty to whoever kills it. It **makes work:** powers post jobs to hunt it, rumours of its movements sell at the Rusty Tankard, and its events go to the feed with a reason. **Unbound pilots fly like it** (as the powers' pilots fly like their leaders), and it acts at most once every few minutes.

It has **two traits from its own table,** not the powers' list. The Unbound have no relations with anyone, so its events don't move relations: they move credits, goods and heat, and set where the raiders go.

| Pirate trait | How the Unbound fly |
|---|---|
| Bloodthirsty | Kill rather than take: finish jammed ships, hit escorts and patrols, raid depots for the fight |
| Greedy | Take, never kill when a take is possible: richest holds first, mercy takes, long hook windows; hoards plunder at Scrapheart |
| Cunning | Ambush at gates in deep space, bait with false distress calls, strike from Lairs and slip away before patrols come |
| Showman | Go after famous targets (aces, leaders' escorts, the leading power's convoys) and announce raids in the feed beforehand |
| Superstitious | Avoid Brood-held systems and the Bloom; break off at the first lost capital or a bad omen (a Riftstone blast, an ace's death) |
| Gallant | Let crews go after a take, keep bargains and bribes, never touch rescue or aid convoys; ransom rather than kill |
| Paranoid | Keep raiders close to the Wrack and the Lairs, many Lairs, few far raids; bar contractors from the haven at the first offence |
| Kingmaker | Raid whichever power is leading the galaxy, and sell plunder cheap to whichever is losing |

**Its events** (each needs its trigger; traits choose among eligible ones):

| Event | Trigger | Who leans to it | What happens | Ledger |
|---|---|---|---|---|
| Raiding season | A power's convoys run rich and lightly guarded | Greedy, Bloodthirsty | Raids focus on that power's lanes for a while | none (raids are real) |
| Tribute demand | A power's trade runs past Unbound Lairs | Greedy, Cunning | The power pays credits to be spared for a while; refusal brings a raiding season | credits move |
| Ransom | The Unbound jam a leader's escort, an ace or a rich convoy | Gallant, Greedy | Its owner can buy the ship or cargo back, or lose it | credits or goods move |
| Bounty on a pilot | A contractor sinks Unbound ships or hunts the Dread Pirate | Bloodthirsty, Paranoid | A pirate bounty on that pilot, paid at Scrapheart | credits move when paid |
| Ravager raid | The Ravager is ready and a depot or station is weak | Bloodthirsty, Showman | The Ravager sails to board it | goods move |
| Hoard sale | Scrapheart's stores are full | Greedy, Kingmaker | The market sells plunder cheap for a while | trades |
| Open house | Quiet times, a full treasury | Showman, Gallant | The rum bar's rumours pay more for a while | none |
| Lair spree | Raiders are being hunted in the lanes | Cunning, Paranoid | New Unbound Lairs go up | goods consumed |
| Lie low | The Brood is spreading, or the Dread Pirate's ship was badly hurt | Superstitious, Paranoid | Raids pause; the raiders stay in the Wrack | none |
| Succession | The Dread Pirate is killed, the haven is looted, or the captains lose faith after a long run of losses | (any) | A captain takes the hat | none |

**Successors** come from the Unbound's aces and are shaped by what happened:

| What happened to the Unbound | The new Dread Pirate is likely to be |
|---|---|
| The Dread Pirate killed by a power | Bloodthirsty, with a grudge against that power |
| Killed by a contractor | Paranoid, and puts a bounty on that pilot |
| Scrapheart Haven deactivated and looted | Paranoid or Cunning |
| Fat years of plunder | Greedy or Showman |
| Many raiders lost to the Brood | Superstitious |
| A power growing toward 20 systems | Kingmaker |
| A long run of failed raids | Cunning |
| Bargains kept, ransoms paid | Gallant |

### 13. Multiplayer: rival companies
- **Each pilot runs their own company.** Friends can partner (post jobs for each other, share convoys) or compete.
- **Pilots can fight each other** when their companies are at odds, or on jobs for opposite sides. Standing between companies works like standing with a power.
- **The host model stays:** the host simulates, guests send inputs, and guest actions run on the host through `runAs` and `dockAction`.

### 14. Galaxy length and pacing
- **A galaxy is played over several sessions.** Growing from one light ship to a declared faction needs room. A galaxy already freezes while nobody is online.
- **No deadline.** The galaxy runs until a faction holds 20 systems for 10 minutes.
- **The war's clock slows to match.** Capitals from minute 45 and Overgrowth from minute 20 need new values. Working target for tuning: a typical galaxy is won in about 8–12 hours of play.

### Assets: models and art
**What exists (from Driftgate 1's model pack):** 17 ship models shared by every faction (the fighters are 5 Quaternius "Lowpoly Spaceships"; miners, haulers and the constructor are Kenney Space Kit craft with parts added; carrier and escort are assembled from Kenney parts in `tools/capitals.py`), 11 Brood models generated in code (`tools/brood.py`), and the structures: station, depot, asteroid base, yard, forge, relay and six works modules. All CC0.

| Need | Covered? |
|---|---|
| Unique hulls: 13 classes × 3 factions, three capitals each, the Unbound set and the Brood destroyer | **Designed and approved** as previews (below); not in the model pack yet. Constructors and drones designed and approved too (support sheet) |
| Lair, Depot, Station (standard and asteroid look) | **Designed and approved** (below) |
| Station external buildings | **Designed and approved:** the six buildings |
| Faction stations and depots, the freeport, Scrapheart Haven | **Designed and approved** (below) |
| Brood, leaders, ace escorts | Yes (leaders fly ordinary hulls) |
| Mining-laser ring, comets, anomalies, beacon devices, Riftstone asteroids | Effects drawn in code. **Riftstone look: approved** (2 Nov 2026): `tools/previews/riftstone.png` (from `riftstone.py`, sheet `riftstone_sheet.py`): a dark, jagged rock with flat-cut facets, split by zigzag rifts glowing in its own hot pink (`#ff4fc8`, unlike any power), white-hot points along them, loose shards drifting off, and discharges arcing from the cracks |
| New screens | HTML and CSS, no assets |

- **Hulls are generated in code, one design language per faction**, the way the Brood is: Halcyon long, swept and bird-like with glass canopies; Varkesh blocky armoured slabs with exposed guns; Ostrova slender spires with a reactor halo, sensor masts and crystal. Each class is a set of parameters in its faction's language. Previews (the method approved, and all nine fighter designs approved, 2 Nov 2026): `tools/previews/light_fighters.png` (Swift, Fang, Mote from four angles) and `fighters_by_faction.png` (Light, Medium and Heavy fighters: Halcyon Swift, Kite, Osprey; Varkesh Fang, Talon (a pincer), Halberd (a brawler: an armoured core with a chisel prow and four gun-and-drive pods on an X of slab arms); Ostrova Mote (one halo), Wisp (a crescent joined to the spire by one pair of wings), Vigil (a tuning fork: a broad crystal-veined body, twin forward prongs holding a focus crystal, and two halos crossed in an X round the hull; close-up in `vigil.png`)). Rule from review: within a faction, every size has its own silhouette, not a bigger copy of the light one, from `tools/previews/hulls.py` and `render_beyond.py`.
- **Miners and haulers: all 18 approved (2 Nov 2026) after several rounds of review.** set further apart from the fighters without leaving the faction look: about 12% more girth, blunter noses, smaller Halcyon tail fins, no gun barrels on the Varkesh haulers, and industrial details (exhaust stacks on Varkesh, hull ribs on Halcyon, floodlights at the front of every ship). `miners_by_faction.png` and `haulers_by_faction.png`, from `tools/previews/work.py`. The first pass looked like fighters; the second bolted kit parts onto Driftgate 1's work ships. The third pass is wholly new craft built in code, taking **proportion and purpose from Driftgate 1's work ships** (stubby, wide industrial bodies; miners with forward drill arms, mining lenses, ore hoppers and charge launchers; haulers with big holds and containers) and **shape language from each faction's approved fighters**. Halcyon (lens hulls, glass, twin tails, the Osprey's booms): Wren (a chubby lens pod, bubble canopy, two drill arms hugging the nose), Plover (twin hopper booms with drills either side of a cockpit pod, no spoiler), Heron (a broad flattened hull with two stacked hoppers, drills and four drives, no nose laser); Tern (a short cockpit hull with its cargo hold joined on behind, forked tail), Albatross (a thick flying-wing whose wings are cargo bays), Pelican (a huge cargo pouch hull between two big engine pylons, no spoiler). Varkesh (hex slabs, chisel prows, pincer sponsons, square drives): Pick (a stubby hull with two short drill sponsons), Gouge (a broad hull with three mining lasers across the prow, every box angled: chamfered ore bins, mount and drives), Sledge (the Heron's layout in Varkesh form: a broad, bulky hex hull, two stacked hex hoppers, four mining lasers, drone bays, eight square drives); Runner (an armoured courier wedge: a chisel prow widening into a boxy cargo body, cargo doors on top, side skirts), Bulwark (two armoured holds as sponsons, two smoothed cargo pods on the spine), Rampart (a six-shooter: six ribbed armoured cargo pylons in a cylinder round a central axle, a nose tapering down from the cylinder to a cockpit canopy, a four-engine block astern, in Varkesh orange and light plating). Ostrova (spires, halos, crescents, prongs, crystal): Glim (a spire cockpit inside a halo, a crystal cargo hold set in the halo either side, prongs holding a lens), Lumen (a central spire cockpit forward with mining lenses at its nose; four long crystal holds set in two rings crossed in an X toward the stern, each stretched from the front of the rings to the back), Delve (a great drill spire with a lens ring at its prow; four crystal ore holds held by two halos, one at their fronts and one at their backs); Drift (a slim spire with two long crystal cargo containers, one either side and almost the ship's length, held by a front and a back ring), Cairn (a pointed spire, two rings, and three crystal cargo containers set in the rings; nothing else), Monolith (a solid spire fuselage with crystal seams and a bridge, four large crystal holds set in two halos round it, three spire drives astern).
- **Scouts and bombers: all 12 approved (2 Nov 2026).** `scouts_bombers_by_faction.png`, from `tools/previews/recon.py`. Combat and recon craft, so they stay close to the fighters' proportions, with a signature per class: scouts carry sensor masts, dishes and limpet racks (advanced scouts a beacon device too); bombers carry visible torpedoes; heavy bombers have two seats in tandem and a rear turret. Halcyon: Lark (a needle with a long sensor boom), Skylark (a big radome on twin pylons), Condor (a great swept wing with four slung torpedoes), Harrier (tandem canopies, a large forward-swept wing with a torpedo pod under each side, a rear ball turret). Varkesh: streamlined but bulky smoothed-hex hulls: Jackal (a slim, sleek, flat wedge with its sensor faired into the nose, a raked mast), Wolfhound (a slim, sleek hull with sensor blisters faired into its flanks, a big dorsal radar dish), Maul (compact, the torpedo magazine faired into its belly), Warhound (compact, two seats, a turret faired into the aft spine, tail fins, torpedoes along the flanks). Ostrova: Seer (a spire behind a sensor halo with a crystal eye, one pair of swept wings), Oracle (a spire with a great flat radome, set like the Skylark's on pylons, between two rings crossed in an X), Obelisk (the Sentinel's single-seat cousin: a spire with crystal fins, four torpedo lances on a halo, two tail fins at 45 degrees either side), Sentinel (tandem seats, a gun pod on the aft fuselage, torpedo lances under crystal fins, two tail fins at 45 degrees either side).
- **Capital ships: approved (2 Nov 2026).** `capitals_by_faction.png` (at one scale) and `capitals_closeup.png` (four views each), from `tools/previews/capital_designs.py`. Rules from the first-pass review: capitals are not resized fighters, so there are no glass canopies and no fighter fins; each has a raised **bridge** superstructure with a lit window band, in its faction's style (Halcyon a lens pod on a pedestal with a dish, Varkesh stepped smoothed-hex tiers with a mast, Ostrova a faceted spire tower with a crystal window band). Each keeps Driftgate 1's working parts: escorts carry forward torpedo tubes, point-defence turrets (three a side), a bridge, a ventral assault bay, a shield generator and drives; carriers carry a flight deck with four landing spots, launch mouths at the bow, point-defence turrets, a bridge, a shield generator and drives. Class names are placeholders. Halcyon: Shrike (redesigned: a long layered lens hull with a dorsal superstructure spine, four torpedo tubes, faired turret sponsons, emitter nodes on pylons, a three-drive engine block), Sovereign (tail fin and stabiliser gone; the broad lens deck carrier with four engine booms (an outer pair at the flanks and an inner pair under the hull), a five-drive engine block between them, and its bridge beside the deck). Varkesh: Vanguard (cleaned up: a smooth armoured hull with armour bands, four torpedo tubes in the chisel prow, long turret pylons standing off the hull on two beams each, fore and aft, four drives), Bastille (smoothed: a slab fortress with a railed deck, turret pylons standing off the hull on two beams each, armour bands and eight drives). Ostrova: Lantern (redesigned: a long faceted three-section hull with two turret halos round it, crystal cores between them and four torpedo tubes in the prow, no prow ring), Cathedral (smoothed: an octagonal crystal-veined hull, the deck along its back, and two horizontal rings round the hull fore and aft carrying turrets and crystal holds). Third-pass changes: the escorts' shield generators moved under the hull, so nothing bubbles up from their tops; the Lantern lost its prow ring; the Cathedral's rings lie flat; the Ostrova spire bridges are lower; the Sovereign has five drives in its engine block (nine with its four booms). (The preview renderer now splits big triangles, so flight decks show cleanly in the angled views; the game draws with a depth buffer and never had that problem.)
- **Destroyers: approved (2 Nov 2026).** on the same two sheets, between each faction's escort and carrier, from `tools/previews/capital_designs.py`. Each is built around its main gun, in its faction's language, with point-defence turrets and a bridge. Names are placeholders. Halcyon **Peregrine**: a lens hull that splits into two prongs round a spinal rail cannon, glowing accelerator rings between the prongs, a capacitor bank along its back, faired drive nacelles, a bridge pod aft. Varkesh **Ironclad**: an armoured hull on a flared armour belt with two giant single-barrelled main guns on the centreline (the second raised on a barbette to fire over the first), the stepped bridge behind them, turrets along the belt. Ostrova **Prism**: a faceted hull carrying three long spars (two above, one below) that converge on a great crystal lens in the prow, the spinal lance, fed by an energy conduit, turrets riding the spars, a low spire bridge, a small halo round the stern.
- **Player bases: approved (2 Nov 2026).** `player_bases.png`, from `tools/previews/stations.py` (sheet: `stations_sheet.py`). In the neutral company style, each picture scaled to fit. **Lair 1** a large asteroid with one framed hangar cut into it, a hatch and a whip antenna, little else showing (it is hidden); **Lair 2** adds a second berth, a forge vent glowing in a crack, a stash of containers clamped to the rock, a dish and a radiator. **Depot 1** a hub drum with a dome, a docking arm with a lit collar, containers and a tank (storage), a beacon mast; **Depot 2** adds a production module with radiators and a hangar; **Depot 3** adds defence turrets on the dome rim, armour plates and a life-support ring. **Station core**, standard: a spine, a central hub, a habitat ring on four trusses, a docking crown with four collars, tanks, radiators, and five **hardpoints** (lit pads on truss arms) where the buildings go; asteroid: the same crown and spine coming out of a large rock with three hangars cut into it. **Buildings** (each attaches to a hardpoint): shipyard (an open gantry with portal frames, two cranes and a keel taking shape), external storage (a rack of containers and three tanks), defence platform (a hex gun deck: two heavy turrets, four point-defence turrets, a ventral turret, a mast), hangar (a half-drum hall with a lit mouth and an apron), forge (a furnace drum glowing at its mouth, stacks, radiator wings, ore hoppers), market wing (a lit concourse with three trader docking collars and a sign). **Level 5** examples show both looks with five buildings fitted.
- **Faction stations, faction depots and the freeport: approved (2 Nov 2026).** `faction_stations.png`, from `tools/previews/faction_stations.py` (sheet: `faction_stations_sheet.py`). **Halcyon** station: a great lens disc with a glass crown, a spire with a dish and emitter, three swept arms (a pinwheel from above) ending in emitter nodes, hangars in the rim, point-defence turrets on the upper surface, a stem to a lower lens pod; depot: a small lens with two swept arms, one hangar, a dish. **Varkesh**, the **Talon Citadel**: a triangular spire standing up from an armoured waist with a same-sized one hanging down, three great curved talons rising from the waist corners and curling in over the top apex and three more stretching down and curling under the bottom apex (amber-edged, heavy turrets riding them), hangar slots with floodlights in the waist faces, a heavy turret on each upper face and a pincer clamp on each lower face, lit slits, a war beacon on top and a lit tip below; depot: the same in small, with short talons up and down, one hangar, one clamp, a heavy turret. **Ostrova**, built of floating parts held by **energy bridges** (thin glowing beams with bright end nodes, an Ostrova signature): a main spire in four floating faceted sections bridged across the gaps, six great crystal spires floating in a ring and bridged to the core, a helix of crystal shards, **three free-floating halos** (the third thrown well off kilter) each bridged to the core, an inverted crystal cluster below, and **docking pods floating outside the halos as separate faceted boxes**, each bridged to the nearest halo; depot: a two-section floating pylon bridged across its gap, three crystal pillars bridged to it, **a ring floating round its middle**, a docking box floating outside the ring and bridged in. **Freeport**, a welcoming trade spire standing upright, with its own parts (no player-station pieces): a smooth capsule spine, a **glass atrium** at its heart (the bazaar) with lit floors and ribs, two **promenade rings** round it with lit window stripes, lantern lights and lit billboards, **four docking arms reaching out from the centre**, each lined with berths above and below and ending in a docking head with collars, **welcome gates** above and below ringed with lights, **two corporate towers** standing on the upper promenade, unlike each other (a round glass spire with a halo sign, a square tiered tower with a billboard), lanterns hanging under the atrium, strings of festival lights from the towers. Freeports have no depots. **Lighting** on all of them: lit windows scattered over the hull plating (lined up horizontally, a quarter of them glowing in the faction colour) and navigation beacons at their outermost points, on top of each design's own lit bands, slits and floodlights.
- **Unbound hulls: all six approved (2 Nov 2026).** `unbound.png` (four views of each, sheet: `unbound_sheet.py`), from `tools/previews/unbound.py`. The Unbound design nothing of their own: every hull is **parts of all three factions' ships welded into one** (Halcyon lens pods, swept wings and emitter nodes in light plating; Varkesh hex slabs, square drives and guns in dark plating; Ostrova faceted spires, crystals and halos), often lopsided, joined with weld seams and scrap patches, in the Unbound sand colour. Driftgate 1's four Unbound hulls and two more: **Raider** (light, scout radar: an asymmetric twin-body with an **off-centre cockpit**: a long Ostrova faceted boom to port carrying the drive and the tail, a short stolen Halcyon cockpit pod with its canopy to starboard with a Varkesh engine behind it, one large swept Varkesh wing running through both bodies to amber-edged tips with guns slung under it, a Halcyon tailplane and fin on the boom side only, an Ostrova crystal radar fin, ram spikes), **Skiff** (scout, fast, jammers: an Ostrova spire hull, a larger Halcyon radome set flush on the hull, small forward-swept Halcyon wings, Varkesh square drives strapped on, jammer rods), **Corsair** (medium, the muscle with the best jammers: a Varkesh chisel body with chin guns, a Halcyon drive section, four Halcyon wings in an X, a small Ostrova ring on the nose and a jammer halo round the tail), **Plunderer** (heavy, the hold: a Halcyon cockpit pod on a Varkesh spine, mismatched holds, a Varkesh container to port and an Ostrova crystal to starboard, a crystal-clad boom engine on a pylon on top matching the Ostrova crystal pontoon underneath, a Varkesh drive block), **Wrecker** (bomber: a Varkesh fuselage, stolen Halcyon wings, Ostrova crystal torpedoes, a faceted tail spire and halo), **Ravager** (the Unbound's destroyer-class capital: a Varkesh prow with ram spikes, a Halcyon midsection and an Ostrova stern in a turret halo welded end to end, a salvaged Halcyon rail cannon along the spine, a Varkesh giant gun and stepped bridge, a Halcyon sponson to port and a Varkesh pylon to starboard, mismatched drives). Names are placeholders.
- **Scrapheart Haven, the Unbound's main station: approved (2 Nov 2026).** `unbound_haven.png`, from `tools/previews/unbound_base.py` (sheet: `unbound_base_sheet.py`). A unique asteroid base built the Unbound way, from pieces of every other station jammed into or clamped onto one big rock, deliberately ugly: a Halcyon lens disc with its glass crown, spire, dish and a swept arm rammed tilted into the crown; a Varkesh triangular spire rammed into one flank with three talons clutching the rock and heavy turrets; Ostrova crystal spires growing out of the other flank under a floating halo, with energy bridges and a floating spire section; a broken freeport promenade ring round the base and one freeport docking arm with berths and a docking head; player-base parts (a shipyard gantry, a container stash, tanks, hangars cut into the rock as a Lair's are); weld seams, strings of festival lights between the pieces, a beacon mast and lit windows everywhere. The name is Driftgate 1's Unbound haven.
- **The Brood destroyer, the Gullet: approved (2 Nov 2026).** `brood_destroyer.png`, from `tools/previews/brood_designs.py` (sheet: `brood_sheet.py`), in `tools/brood.py`'s grown language. It sits between the Brood's Prowler (escort) and Hive Ship (carrier). **It has no shields and carries a Maw Cannon:** it charges, then fires a beam out of its open maw that does incredible damage along its whole firing path. The model is built around that maw: a long armoured serpent whose front is a great bell of chitin opening forward, ringed with teeth and four jaw-mandibles, the charge glowing deep in its throat; three pairs of glowing charging bladders swell along the neck, veined into the maw; heavy overlapping carapace and bone arches instead of shields; dorsal spines, fins below, tail tendrils and drive vents.
- **Brood fins (decided 2 Nov 2026):** every Brood model's legs are replaced by **fins**, a flesh membrane swept back and down from the flank with a bone rib along its leading edge (fewer, larger fins than there were legs). Done in `tools/brood.py` itself, so the game's Brood models change when the model pack is next rebuilt; scythes, maw tentacles, the Hive Ship's mandibles and the Prowler's folded forelimbs stay. `brood_all.png` (sheet: `brood_all_sheet.py`) shows every Brood model with the new destroyer.
- **Constructors and drones: approved (2 Nov 2026).** `support.png`, from `tools/previews/support.py` (sheet: `support_sheet.py`). Constructors (the AI's builders): **Architect** (Halcyon: a broad lens hull with two swept fabricator arms holding a great printing lens whose beams lay down the frame, a folded depot module slung beneath, twin booms), **Foundry** (Varkesh: an armoured hull with two great crane arms ending in pincer manipulators, a girder bundle clamped along its back, stacks, a square drive block), **Loom** (Ostrova: a faceted spire with a cockpit, in a halo, three long prongs whose glowing threads weave a crystal frame between their tips, crystal girders along the spire). Drones (carried by mining hulls): **Aegis** (Halcyon: a slim lens body with a sensor slit and no cockpit, emitter vanes, a chin gun), **Ward** (Varkesh: a squat armoured hex box with amber armour bands and spine plate, twin guns and a square drive), **Halo** (Ostrova: a crystal core floating in a ring on energy bridges, a small turret riding the ring).
- **House-brand hulls and the Wraith, centuries on: approved (2 Nov 2026).** `brand.png`, from `tools/previews/brand.py` (sheet: `support_sheet.py OUT brand`). Beyond is many centuries after Driftgate 1, so the signature hulls are no longer conversions of a stock hull: each is its own design in its faction's language, built round the weapon that made its name. **Gannet** (Halcyon house-brand hauler): the hauler line's thick lens flying wing, a little narrower, (the Albatross's frame, centuries on), its outer wing bays turned into banks of missile launch cells (the barrage), freight hatches on the spine, a glass cockpit set straight into the hull, small tail plates, floodlights. **Bombard** (Varkesh house-brand miner): one huge shell cannon running the whole length of the ship down its centre, carried between two armoured side hulls joined by braces over it and disappearing astern into a broad armoured aft section; the port hull carries the cockpit, the starboard hull an ore hopper and a docked Ward Drone; glowing vents along each side hull's outer flank, a very small wing on each side hull, stacks and drives. **Vesper** (Ostrova house-brand scout): a slender faceted spire that is itself a railgun, two long crystal rails reaching forward through three accelerator halos with a glowing slug between them, two rings crossed in an X round the stern as wings with the drive pontoons on their four tips, a scout radome low on the spine. **The Wraith** (the conqueror's trophy, no faction's design): a clean faceted stealth flying wing with some depth, one faceted body with the spine ridge built into it, evenly shaded planes, thick wings joined into the body with straight swept edges, drives buried in slit vents, two heavy guns hidden in the leading edge, a faceted canopy, faint edge lights running along the wings' leading edges, in a dark trophy finish.
- **Preview renderer:** `render_beyond.py` can draw with a per-pixel depth buffer (`zbuf=True`), as the game does, which removes the sorting artefacts the painter's-algorithm previews show where parts meet; the house-brand sheet uses it.
- **Next designs:** none outstanding.
- **Kits:** Driftgate 1's kits are now in the repo (`tools/kits/`: Kenney Space Kit, Quaternius Lowpoly Spaceships), so the model pack can be rebuilt the normal way with `tools/build_models.py`.
- **Asset packs may still be needed** for variety (more CC0 ship kits to mix with the generated hulls). The build shell can't download from the asset sites, so any further pack has to be attached to the session or added to `tools/kits/`. New generated models can be added to the existing pack without the kits.
- **Every design is previewed and approved** before it goes in the game, as Driftgate 1's signature hulls were.

### Rules Beyond keeps
- **The ledger is exact.** Components, parts, payload, bases and AI ships are all made of real goods from real rock.
- **The host simulates;** guests send inputs.
- **The faction status ledger** logs every interaction between factions; relations come only from it.
- **The war is checked by simulation.** New target for AI-only galaxies: the Brood about 20%, the three factions sharing the rest evenly (about 27% each). Until the Brood change is built, Driftgate 1's target in CLAUDE.md still applies.
- **Build specs** for each stage are written below the vision and approved before code changes; stages 1 and 2 are the first.

### Decided in review (2 Nov 2026)
Hull upgrades are stats only · a blast breaks a rock's ring · AI upkeep is credits plus goods · your own brand from Depot level · Brood about 20% · Rating only goes up · a pilot at Partner standing may declare allegiance (to a player's faction at any time, no standing needed, once its founder accepts), shown on an Allegiance screen with standings between factions; swearing hands the faction all your assets, renouncing costs your standing with it, and re-swearing to an AI faction needs Partner again, and fly for that faction instead of building their own (11a) · factions become allied by trading and not fighting, tracked in a background faction status ledger (11b); all factions start Neutral; allies still hire contractors against each other; leaders with personalities drive reasoned faction events, and successors' traits come from their faction's history, so relations can swing from annihilation to friendship over a storyline; leaders fly in the galaxy with an ace escort, in ships their traits lean toward, and can be killed, which triggers a Vengeful succession; they make escort, hunt and sighting work, show on radar by name and open their best jobs where they dock (11c) · Legend reworked: levels unlock perks you pick from each galaxy with a start-point budget, level 10's Station stays, and Conqueror's spoils go in full to the winning faction and half to its allies (10a) · a choice of three starting freeports · faction careers become job bonuses and the signature hulls survive · scouting returns as intel, with scout hulls (Rating 2 and 4, not a starter) the only hulls for beacon devices and limpets · a beacon flip earns a fee and standing · your brand's trait is a net-zero point system · Unbound designs are pirates' only · the nine fighter designs (Swift, Kite, Osprey; Fang, Talon, Halberd; Mote, Wisp, Vigil) are approved · the 18 miner and hauler designs are approved · the 12 scout and bomber designs are approved · the capital ships (escort, destroyer, carrier per faction) are approved; the destroyer sits between escort and carrier, unlocks at station level 4 and its main gun fires a charged shot with shields down while charging · the player bases (Lair, Depot, Station in both looks, the six buildings) are approved · **allies and the win:** allies' systems do **not** count together toward the 20 systems that win, each faction wins on its own; when a faction starts the 10-minute timer, **every alliance with that faction breaks, with no penalty** to anyone's relations, and the others unite against it as before · the Brood is left as Driftgate 1 has it for now, except for a new **destroyer** with **no shields and a Maw Cannon** that charges, then fires a beam doing incredible damage along its whole firing path · **Unbound designs are kitbashed:** each Unbound hull is assembled from parts of all three factions' designs welded into a single hull · the six Unbound hulls (Raider, Skiff, Corsair, Plunderer, Wrecker, Ravager) are approved · the Unbound's main station is Scrapheart Haven, a unique asteroid base kitbashed from pieces of every other station (approved) · the faction stations and depots (Halcyon lens, Varkesh Talon Citadel, Ostrova floating crystal spires with energy bridges) and the upright freeport trade spire are approved · Station levels come from external buildings · freeport yards roll a random set of faction designs; house-brand hulls only at their faction's station · AI wages go to the Compact · 20 systems held for 10 minutes wins (decided 2 Nov 2026; was two-thirds), with no deadline, and the others unite once the timer starts · you choose one external building per station level · asteroid landing needs an installed landing kit, not offered automatically · flares stay on energy, drones restock at dock · only factions (and the Unbound and Brood) design hulls; freeports build faction designs · Lair 2 levels, Depot 3, Station 5 · makers' names kept for now · declaring needs only a Station · losing your last Station drops you back to a company · asteroid or standard station look.

### Open questions
1. **Lair, Depot, Station costs.** All numbers are guesses to tune.
4. ~~Company name and colour~~ (decided 2 Nov 2026): you **name your company and pick its colour when you build your first Depot**, when your brand begins. The colour can't be close to any power's: not near Halcyon teal, Varkesh orange, Ostrova violet, Brood green, or the Unbound's and the Compact's sand.
3. **Names:** placeholders that follow each power's naming conventions are fine as they are (decided 2 Nov 2026); no naming pass needed.
2. ~~Allies and the win~~ (decided 2 Nov 2026, see below).

### Proposed build order (once the design is agreed)
1. **Cut the faction tie:** start at a chosen freeport with three equipped starters; standing with every power; docking and hostility from standing; pay from the issuer; faction job bonuses.
2. **Faction relations and leaders** (and the Dread Pirate, 12c, once the Unbound's Ravager and haven are in): the faction status ledger, all factions starting Neutral, leaders with traits, the event table and successions, the chronicle; war checks that galaxies still go to war. (It comes this early because the Neutral start only works once leaders can start wars.)
3. **Weapon slots and weapons** (and the landing kit as a utility part): slot counts per hull; machine gun with ammunition, laser on reactor energy, missile and torpedo payload; mining laser with rings and charge launchers in mining hulls' weapon slots.
4. **Making things:** ore → components → parts → upgraded parts; grades replace Mk.
5. **Faction jobs screen,** with Claim Beacons for any faction and claim jobs, and intel jobs: beacon devices, capital pings, limpets, and discoveries out beyond the gates.
6. **Unique hull designs, first wave:** each faction's fighters, with their own models and stats, duel-balanced; freeport yards build them.
7. **Makers:** the corporations, their works and stock; product lines replace variants; AI fleets fitted from their makers.
7b. **Smuggling:** contraband tags (stolen, embargo, cash-only), hidden cargo containers, patrol scans with bribe, surrender or run, Riftstone and Rift Shards.
8. **Progression:** Contractor Rating gates hulls and grades; hull upgrades; drop Unbound mode.
9. **Lairs and the Holdings screen.**
10. **Depots:** markets, hiring and building AI with upkeep; the Economy and Job creation screens.
11. **Stations and their buildings;** capital ships built at your stations.
12. **Strategic map** with sector zoom and orders.
12b. **The new galaxy map** (12b): deep space at the centre with the Bloom and the Wrack, freeports in pockets reached only through deep space, the open-space ring; Scrapheart docking with the rum bar and market; the Unbound's jammers, hooks and bigger holds; retuned with the war check.
13. **Declaring a faction;** player factions in the ledger and leaders' proposals to founders; slower war pacing; a stronger Brood (about 20%); war checks for the new balance.
14. **Legend rework and Conqueror's spoils, multiplayer rivalries, training rewrite.**

**Parked until the stages are done (2 Nov 2026): a graphical market.** The market tab as tiles with item art (ore rocks, part glyphs), stock meters and demand marks, your hold as a coloured bar, and a detail panel for the picked item: its price here against the galaxy from your scans, its recent price history, a quantity slider, and the best places to sell. First sketch: `tools/previews/market_mockup.html`. Not agreed yet; to be designed with the user after stage 14.

---

## Build spec and as-built notes (stages 1 and 2 specified 2 Nov 2026; stages 1 to 14 built 2 Nov 2026, each with its "as built" section below)
Concrete plan for the first two build stages, mapped against the Driftgate 1 code. File references are to `src/js/`.

### Decisions (2 Nov 2026)
1. **Halcyon's hauling bonus:** Halcyon pays +20% on hauling jobs **Halcyon issues**; the Compact pays nothing extra.
2. **A starter's design:** a freeport starter is built in one of the designs that freeport's yard rolled (stage 6); until the new designs exist, it uses the shared model with the faction trait.
3. **The map:** **until you declare your own faction, you see every faction's intel as if it were yours** (every power's beacons, scouts, traders and price scans).
4. **Saves:** there are no old Beyond saves and none are kept in the repository; Beyond's browser saves use their own `dgbeyond.*` keys, so Driftgate 1's are never read. No old-save compatibility is needed: the save version is bumped and anything older is refused.

### The key technical choice
Today one field, the pilot's `faction`, does two jobs: it picks the **hull design** (model, stats, names, cockpit colours) and it sets **allegiance** (who you fight, where you dock, who pays you). About 160 lines across 16 files read it. Rather than delete it, Beyond splits it:
- `P.faction` stays, meaning **design faction** only.
- New `P.sworn` (null for a contractor) means **allegiance**. Setting `P.sworn` to a faction gives back Driftgate 1's behaviour exactly, which is also the **allegiance stub** and keeps training and the old tests working while everything else moves over.

### Stage 1: cut the faction tie
**New state** (saved with `S.player` and `S.pilots[pid]`, so single-player and multiplayer saves carry it already): `P.stand` (standing with halcyon, varkesh, ostrova and the Compact), `P.home` (starting freeport), `P.sworn`, `P.job` (the job you're on: issuer and kind).

**Steps, each tested before the next:**
1. **Add the fields with no change in play.** `standOf`, `standAdd`, `standBand`; bump the save version (decision 4); every pilot starts sworn to their chosen faction for now. Quick tests must still pass.
2. **Move allegiance reads to `P.sworn`,** one file at a time: `friendSide` (11), `sideNorm` (04), `isFacSide` (02), coverage and map intel (an unsworn pilot sees every power's intel, decision 3), strategy feeds (`coalTick`, `galaxyWon`, `planOffensive`), command wings (09). Tests still pass, since `sworn` is still set.
3. **Hostility and docking from standing.** `hostile()` (02): for an unsworn pilot, Brood and Unbound are always hostile, a power is hostile below −50, otherwise not. It runs every frame inside AI targeting, so the lookup must be a constant-time read with no allocation. `canDock()` (11): standing −10 or better with the station's owner (freeports check the Compact).
4. **Pay from the issuer.** A new `bountyPayer`: the issuer of your running combat job if it's hostile to the victim; otherwise the power at war with the victim you stand best with; otherwise nobody. Used by `payKill` (04) and its ace wrapper, `aceKilled` (16), containment pay (10). `weKill` adds war effort only to your job's issuer. Spot pay (01) changes too. Checked with `devLedger`, since credits must stay zero-sum.
5. **Jobs by issuer.** `jobsList` (13) shows the docked station's owner's jobs (standing −10 or better); at a freeport, the Compact's jobs plus each power's posted jobs, filtered by standing. Signing on records `P.job`. Faction job bonuses (16f) are keyed by the issuer: Halcyon on the hauling jobs it issues (decision 1), Varkesh on its mining and Aurorite jobs, Ostrova on its intel and escort pay. Signature hull conversions need Partner standing with the station's owner.
6. **Standing moves.** Rises on job completion (scaled by risk); falls when you damage a power's ships, convoys or stations (hooked where damage is credited to the player, 10), and a quarter as much for war work against it; drifts toward 0 each strategic tick.
7. **The new start.** The start screen offers the three freeports (Mirrorwater, Coldwater Drift, Ember Wake) instead of factions, and three roles (no Scouting). `START_HULLS` drops the scout. `newGame` starts you docked at your freeport, unsworn. Respawn after death goes to `P.home` (`playerDeath`, and `rpDeath` for guests). Training starts a pilot sworn to Halcyon until it's rewritten. The playable Unbound card stays until stage 8 drops it.
8. **Multiplayer.** `newPilot` and the host's join check take a freeport, not a faction. Guests' ships need their own side (each pilot's standing is different), so AI targeting asks "is this pilot hostile to me" per pilot rather than per faction. The five multiplayer tests are rerun.

**Tests:** about 12 browser tests assume a faction start (jobs, hulls, ships, limpets, contacts, docks, soak, haul rates, the five multiplayer tests). Each gets a one-line setup that swears the test pilot to Halcyon where it tests faction behaviour; new tests cover standing bands, docking by standing, bounty payers and the freeport start. The fast simulator's `PFAC` becomes `PPORT` (mw, cw or ew).

**War check:** stage 1 doesn't change how the powers fight each other. **Beyond's balance targets are not set yet** (2 Nov 2026): the faction and Brood shares get decided later, so war checks are not run against Driftgate 1's percentages for now.

### Stage 1: as built (2 Nov 2026)
- **New file `02b_standing.js`** holds the standing model: `P.stand` (Halcyon, Varkesh, Ostrova and the Compact, −100..100), `P.sworn` (null for a contractor), `P.home` (the freeport), `P.job` (`{by, kind, id}`), and the helpers `standOf`, `standAdd`, `standBand`/`standName`, `pilotHostile`, `tradeOK`, `escortOK`, `intelSide`, `jobIssuers`, `bountyPayer`, `weSide`, `containPayer`, `helpFac`, `pilotHome`, `standHit`, `standWork`, `standDrift`. Tunables in `STAND`.
- **`P.faction` is now the design faction only;** every allegiance read across the 16 files uses `P.sworn` (about 250 sites). `sideNorm('player')` is the sworn faction, or the Compact for a contractor. Save version 3 (older saves are refused).
- **Hostility:** `hostile()` sends the unsworn player through `pilotHostile`: the Brood and the Unbound always, a power below −50, or for 60 s after you attacked one of its ships (aggro); the Compact never. It's a constant-time read. **Guests** fly as side `neutral` (the Compact) when unsworn, and AI targeting asks `hostE(side, ship)` per pilot (about 40 targeting sites), so each guest is judged by their own standing.
- **You can fire on anyone:** a contractor's shots hit any power's ship (`hostAt`), except ships escorting or hired by them. Damage costs standing (`STAND.hitK`, about −8 for a Light Fighter killed) and starts the 60 s aggro; stations and outposts cost a quarter as much per point.
- **Docking** (`canDock`, guests' `hDock`) and vault access follow `tradeOK`: a contractor docks where it stands −10 or better (freeports by Compact standing); sworn pilots as in Driftgate 1.
- **Pay:** `payKill` and ace kills are paid by `bountyPayer`: a sworn pilot's faction; a contractor's job issuer if at war with the victim; else the power at war with the victim that the pilot stands best with (not Hostile); else nobody (the Compact's ships carry no bounty). War effort goes to the job's issuer (`weSide`). Seeder spotting, Brood node burns and anomaly scans are paid by `containPayer` (the best-standing power).
- **Jobs by issuer:** every power now posts delivery contracts (up to three open each, a new one every 20–35 s). A contractor sees the station owner's contracts at Neutral or better, and convoy raids and escorts for the station owner (at a freeport, for every power it stands Neutral or better with). Selecting a job records `P.job` with its issuer (guests send it to the host). **Bonuses keyed by the issuer:** Halcyon +20% on the delivery contracts it issues, Varkesh +20% on its Aurorite jobs, Ostrova +40% on intel and escort pay it issues. Signature hulls need Partner standing with the station's owner (and, until stage 6, flying that faction's design line).
- **Standing moves:** deliveries (+3 and +1 per 1,500 cr, double for blockade runs), escorts (+4 and +0.5 a jump), kills paid by a power (up to +3); a quarter as much lost with the issuer's enemies; damage as above; drift toward 0 at 0.01 a second.
- **Start:** the start screen offers the three freeports and three roles (no Scouting); `START_HULLS` drops the scout. You launch unsworn, docked at the freeport, Neutral with everyone; each freeport's starters use the nearest power's design line until stage 6 (Mirrorwater Halcyon, Coldwater Drift Ostrova, Ember Wake Varkesh). Death respawns you at your freeport. Training still starts sworn to a faction. The Unbound card stays until stage 8.
- **What a contractor doesn't get yet:** faction-only services (command wings and orders, patronage, hired wingmen, campaign moves, beacon flips and limpets, convoy calls, vault shipping, capital yards) need a sworn pilot, as before; they come back for contractors with later stages. The HUD orders card shows "Contract work" with the selected job's issuer and your standing.
- **Tests:** `?sworn=halcyon` on the page URL starts a pilot sworn to that faction (dock, jobs, ship, limpet, contacts and hull_tags use it). New: `standing.py` (in the quick suite) and `mp_contractor.py`. The fast simulator takes `PPORT=mw|cw|ew` for a contractor start, and `FS_DIR` for its scratch folder.

### Stage 2: faction relations and leaders
**New state** (on `S`, so saved and sent to guests already): `S.rel` (relation per pair), `S.relLog` (recent entries, capped), `S.leaders` (per power: name, traits, ship, escort, grudges, cooldowns), `S.facEv` (cooldowns per pair), `S.chron` (the chronicle). New file `src/js/106_leaders.js` after `103_factions.js`.

**Steps:**
1. **The ledger, read-only.** `relAdd`, `relBand`, the log, and an Allegiance tab at docks showing standings, relations between factions and the chronicle. No effect on play.
2. **Feed it, still at permanent war.** Hooks: trade (`traderArrive`, `fpImport`), ships destroyed (the death path before `payKill`), captures and razes (`capture`, `captureDepot`, `razeStation`), sieges (`resolveSiege`), raids (`raidFight`), beacon flips (`beaconFlip`). Run the fast simulator and record how relations move, to size the numbers.
3. **Leaders in shadow mode.** Leaders with traits, the event table, triggers, cooldowns and successions, logged as what they *would* do ("would declare war") without acting.
4. **Switch on.** All factions start Neutral. `hostile()` between powers follows the ledger (Hostile and War fight); new `warWith()` for sieges and campaigns; `planOffensive` also stops targeting outposts held by a power it isn't at war with; `campTargets`, `resolveAbstract`, `resolveSiege` use `warWith`. The Containment Accord stays as the "containment front" and still overrides the ledger. Traders may use Friendly factions' markets, which is how trade builds alliances.
5. **Pilots fly like their leader:** trait-driven AI behaviour (the table in 11c): aggression, pursuit, break-off thresholds, staying when a squadmate dies (Vengeful), convoy-first guarding (Mercantile), and all powers answering distress calls in Brood space; shifted on succession; war checks.
6. **Leaders as ships.** Built on Driftgate 1's ace system (an ace with a wing of escorts, a kill reported by `aceKilled`), plus an off-screen mover so a leader keeps travelling when nobody is watching; a killed leader triggers a succession shaped by history. Leaders never go into the aces record that carries between galaxies.
7. **Leader jobs** (escort a leader, hunt one, sell a sighting) and proxy work can wait for the Faction jobs screen (stage 5).

**The main risk.** If everyone starts Neutral, nobody shoots, nothing goes negative, and no war ever starts. The first negatives must come from AI scouts flipping beacons, building in contested systems, and leader events (border dispute, then embargo, then war). So leaders are built and tuned (steps 3 and 5) before and alongside the switch (step 4).

**War check** (four sides, 480 games each): nearly every galaxy has its first war by about 30 minutes; the Brood wins about 20%; the three powers share the rest evenly; and games that end on the deadline don't rise (the 2-hour deadline stays until the pacing work in stage 13, so a late first war would push wins onto it). The simulator reports when the first war starts, minutes each pair spends at war, alliances, betrayals, leader deaths and successions. New tests: relations (ledger arithmetic and bands) and leaders (an event fires on its trigger, the chronicle records it, a killed leader is succeeded).

### Stage 2: as built (2 Nov 2026)
- **New file `106_leaders.js`** (after `103_factions.js`) holds relations and leaders; tunables in `REL`.
- **The ledger.** `S.rel` is a symmetric relation per pair of powers, −100..100, starting at 0 (Neutral). Bands: War below −50 (shown as War only once declared, Hostile until then), Hostile −50..−10, Neutral −10..25, Friendly 25..60, Allied above 60. `S.pair['a|b']` holds the pair's state: declared war, alliance, trade pact, embargo, cooldown, open demand, betrayal and when the war started. `relAdd` moves it and logs the reason; `S.chron` is the chronicle shown at docks.
- **What moves it:** ships shot down (−0.8, capitals −5), beacon flips (−3), strikes planned (−4), captures (−12), depots taken (−18), stations razed (−24), raids (−3); pact trade warms it; a common enemy (a war with the same third power) warms it +0.3 a tick; it drifts back toward 0 slowly.
- **Hostility between powers** follows the ledger: hostile below −10 or at war, never when allied; the Containment Accord and the coalition against a leader still override it. **`warWith`** (declared war, or the coalition against the leader) gates sieges, campaigns, `campTargets`, `resolveAbstract` and `resolveSiege` (through `fightsAt`); `planOffensive` skips outposts held by a power it isn't at war with, and a reprisal focus weights one target ×3.
- **Leaders.** Each power has a leader with two of 14 traits, a title and a line of succession (Halcyon: Chair of the Merchant Houses, Mercantile and Cautious; Varkesh: Marshal, Ambitious and Vengeful; Ostrova: First Archivist, Scheming and Patient). Every strategic tick a leader may act, weighted by traits, on triggers and cooldowns: border dispute (a demand with a deadline), embargo, trade pact, aid, alliance, reprisal, declaration of war, ceasefire, betrayal. Grudges are kept per power. **Successions** follow a leader's death, a core falling, or a long losing war; the successor's traits are shaped by how the last one fell, and a killed leader's successor holds a grudge against the killer.
- **Pilots fly like their leader:** detection range, pursuit, Ruthless finishing, Zealous Brood focus, Honourable sparing, Cautious and Mercantile break-off; every power answers distress calls in Brood space.
- **Leaders as ships:** a leader flies as an ace with a wing, travels between sectors off-screen, and fights with a boost; shooting one down pays a 6,000 cr bounty (from `bountyPayer`), drops relations with its power by 40 and starts a succession. Leaders are never kept in the aces record.
- **The Allegiance tab** at every dock (not in training): your standing with each power, the relations table, the leaders and their traits, and the chronicle.
- **Not yet:** leader jobs and proxy work (stage 5), the Dread Pirate (once the Ravager and haven are in, stage 12b), player factions in the ledger (stage 13).
- **First fast-simulator run** (60 games, 2.2 h, Mirrorwater start): the first war at a median of 35 minutes, 3 of 60 games with no war; about 3.4 wars and 2.1 ceasefires a game; alliances and successions rare. Balance targets are still undecided, so these numbers are recorded, not tuned to.
- **Tests:** `relations.py` (in the quick suite): bands and hostility, a war declared on its trigger and a ceasefire, a border demand settled, a succession, the Allegiance tab, a leader spawned, shot down and succeeded, an hour of strategy. The fast simulator reports `relStats()`.

### Stage 3: as built (2 Nov 2026)
- **New file `109_loadout.js`.** A pilot's ship has weapon and utility slots: `P.fit = {cls, w: [...], u: [...]}`, reset to the hull's default fit when the hull changes. Tunables in `LOAD`; slot counts and default fits in `HULL_SLOTS`.
- **Slot counts** (the design's starting proposal): Light Fighter 3 weapon + 1 utility; Medium Fighter 4 + 1; Heavy Fighter 5 + 2; Bomber 3 + 1 (the first is its torpedo launcher); Heavy Bomber 4 + 2; Light, Medium and Heavy Miner 2 + 1, 3 + 1, 3 + 2; haulers 1 + 2, 2 + 2, 2 + 2; Scout 2 + 2, Advanced Scout 3 + 2. Mining tools fit only mining hulls, torpedoes only bombers.
- **Weapons:**
  - The **machine gun** (key 1) spends a round a shot, 600 rounds per gun, and only 30% of a shot's old energy.
  - The **laser** (key 2) is limited by the reactor as before.
  - **Missile and torpedo launchers:** the magazine is sized per launcher and never reloads in flight. A pilot's missiles hit twice as hard.
  - Each extra gun or laser of a kind adds 20% damage. An unfitted weapon refuses with a message.
- **Payload is rearmed at a dock.** Docking rearms automatically with whatever the credits cover, and there is a Rearm button in the Ship tab. It is paid to the station owner's treasury (credits stay exact): 0.15 cr a round, 25 a missile, 90 a torpedo, 6 a charge. At your own bases the supplies are bought from the Compact (paid to the freeport treasury).
- **Mining:**
  - **Charge launcher:** blast mining as in Driftgate 1. The charges are payload; extra launchers add half a magazine each.
  - **Mining laser:** every rock has a **ring**, a seam fixed by its seed and drawn on the targeted rock when scanned or close. Hold F with the beam on the ring to cut ore steadily into the hold: 0.17, 0.25 and 0.33 t a second for the Light, Medium and Heavy Miner, +20% per drill Mk. It draws 8 energy a second. Off the ring it only sparks.
  - **A blast breaks a rock's ring for good,** so each rock is worked one way.
  - Key 7 switches the mining tool when both are fitted. A guest's laser is cut by the host from the rock id in its input.
- **Utility parts:**
  - **Landing kit:** without one, E never offers to land on a rock.
  - **Cargo module:** +20% hold.
  - **Scanner:** rock scans reach every rock within 1.5 km and last 40 s.
- **Refits** were free in stage 3. Stage 4 made parts real items (below).
- **The HUD gun readout** shows rounds left, and the mining tool on a mining hull.
- **Unchanged for now:**
  - AI ships fly as before.
  - Swarm pods stay a hull feature and still reload on their own.
  - Flares and drones are as in Driftgate 1.
  - Training and the Unbound mode keep Driftgate 1's weapons.
- **Tests:** `loadout.py` (in the quick suite). It covers default fits, slot rules, rounds, refusals, no reload in flight, missile damage, rearm payments, the landing kit, cargo modules, cutting on and off the ring with the ledger exact, a blast breaking the ring, and the Loadout section. `limpet.py` now sets Halcyon and Varkesh at war, since the powers start Neutral.

### Stage 4: as built (2 Nov 2026)
- **Grades replace Mk.** Ship systems (drive, reactor, shield emitter, weapons, armour, blast rig, cargo hold, payload bay) go from grade 1 to **grade 5** (`MK_TOP` 5). Each grade above 1 takes that grade's components (the old Mk recipes; grades 4 and 5 use Flux Coils, Crystal Lattices and Resonance Cores), and **grades 3 to 5 also need a Calibration Matrix**. Grade 3 has the old Mk III strength; grades 4 and 5 add two more steps (combat curve 0.48 and 0.6). AI ships stay at grades 1 to 3. Every "Mk" in the interface reads "grade".
- **Parts are items.** The nine slot parts (machine gun, laser, missile launcher, torpedo launcher, mining laser, charge launcher, landing kit, cargo module, scanner) are items with mass, built from components at any workshop (the Fabricate tab), traded on markets and kept in the hold or vault:

  | Part | Recipe |
  |---|---|
  | Machine gun | 2 Alloy Plate, 1 Conduit |
  | Laser | 2 Conduit, 1 Flux Coil |
  | Missile launcher | 2 Alloy Plate, 2 Conduit |
  | Torpedo launcher | 3 Alloy Plate, 1 Flux Coil |
  | Mining laser | 1 Alloy Plate, 1 Conduit, 1 Flux Coil |
  | Charge launcher | 1 Alloy Plate, 2 Conduit |
  | Landing kit | 2 Alloy Plate |
  | Cargo module | 4 Alloy Plate |
  | Scanner | 1 Conduit, 1 Flux Coil |

- **Fitting:**
  - The Loadout section fits a part from your hold or storage into a slot. If the market has one and you have none, it buys one.
  - **Take out** puts a part in storage.
  - A part that comes out of a slot goes to storage together with the components of its upgrades, so nothing is lost or made.
- **Upgrading a fitted part:** feed the next grade's components into it in place (with an 8% workshop fee at a power's or a freeport's dock). Each grade above 1 adds:
  - guns and lasers: +10% damage
  - machine gun: +25% rounds
  - missile, torpedo and charge launchers: one more missile, torpedo or charge each
  - mining laser: +15% cutting rate
  - cargo module: +5% hold
  - scanner: +20% reach
  - Landing kits have one grade.
- **A new hull** takes your fitted parts across into the slots that take them, in order. What doesn't fit goes to your vault, and empty slots stay empty until you fit something. Fitted parts survive the ship's destruction, like systems do.
- **The ledger counts fitted parts** with your ship. A pilot's first fit and the stations' first stock of parts are made with the galaxy, before its baseline is taken: freeports stock 3 of every part, and the powers' core stations 2 of each combat and utility part. Makers take over supply in stage 7.
- **Payload stays bought by the lot** when rearming (credits only, as in stage 3). Building payload from components needs fired payload to go back into debris, so it waits for the makers.
- **Not yet:**
  - Your own brand and its trait points (with Depots, stage 10).
  - Maker parts (stage 7).
  - Systems as removable parts: drive, reactor, shield and armour stay upgraded in place under Ship → Systems.
- **Tests:** `loadout.py` also covers the part items, fitting from storage, moving parts to a new hull, a grade upgrade, and the ledger after each step.

### Stage 5: as built (2 Nov 2026)
- **New file `112_intel.js`.** Tunables are in `FB`.
- **Claim Beacons for any power.** Each power has its own beacon item (`bc_halcyon`, `bc_varkesh`, `bc_ostrova`, same recipe and mass as Driftgate 1's).
  - **Where they're sold:** a power's station sells its own power's beacon; a freeport sells all three. They are bought in the market tab's Claim Beacons section for the usual price, built from the station's plate and conduit, and paid to the seller's treasury.
  - **How a claim works:** a beacon claims for the power it was bought for, whoever carries it. Hold it in an unclaimed or breached outpost's ring in a fighter or bomber.
  - **Pay and standing:** the claiming power pays a 400 cr fee from its treasury, and your standing with it rises by 6. The power that held the outpost loses 6. The beacon's materials go into the outpost's fortifications, as before.
  - **Sworn pilots** still have Driftgate 1's own-faction beacon at their faction's stations.
- **Claim jobs.** Every power posts up to three: outposts within four jumps that are unclaimed, or held by a power it is at war with (or the Unbound), and not under a station's lock. They pay 1,400 cr for an unclaimed outpost and 2,600 cr for a taken one, on top of the fee, when the claim is made with that power's beacon while the job is selected. A job's row offers that power's beacon when the dock sells it.
- **Intel work for a power:**
  - A contractor's scouting goes to one power, chosen in the Jobs tab's "Intel work for" bar (Neutral standing or better). A selected intel job's issuer overrides it. A sworn pilot's always goes to its faction.
  - **Contractors can now flip beacons and plant limpets** in scouts for that power, paid by it: +3 standing per flip (−3 with the power the beacon was taken from) and +3 per limpet.
  - **Anomaly scans** are paid by that power.
  - **Intel jobs listed for contractors:** the powers' beacon missions, and limpets on enemy capital ships within three jumps (paid if the ship is destroyed with the limpet on).
- **Discoveries out beyond the gates.** Anomalies in quiet space now appear 700 to 1,800 m beyond the system's outermost gate. Any hull with a **scanner** fitted can see and scan them, not only scouts.
- **Not yet:**
  - Leader jobs and proxy work (in the faction jobs screen of later stages).
  - Comets and derelicts sold as intel to the Compact.
  - The scout hulls' beacon devices and limpet racks as fitted parts. Scouts still flip beacons and carry one limpet as in Driftgate 1, until the scout rework with Rating in stage 8.
- **Tests:** `intel.py` (in the quick suite). It covers beacons sold by power, buying one, the market section, claim jobs listed, a claim's pay and standing, a claim in the ring in flight, intel routing, a contractor's beacon flip and limpet, scanners seeing anomalies, anomalies placed beyond the gates, and the intel bar, with the ledger checked throughout.

### Stage 6: as built (2 Nov 2026), first wave: the fighters
- **New file `115_designs.js`.**
- **Models:** the nine approved fighter designs are in the model pack as `dz_swift`, `dz_kite`, `dz_osprey`, `dz_fang`, `dz_talon`, `dz_halberd`, `dz_mote`, `dz_wisp` and `dz_vigil`. `tools/build_models.py` packs them straight from `tools/previews/hulls.py`. `shipMesh` draws a power's design for its fighters, with the faction palette, so AI wings fly their own power's shapes.
- **Stats:** a design replaces the faction's flat ±12% trait for its class, with multipliers on hull, shield, reactor capacity and recharge, top speed, thrust, turn and size (`DESIGN`):

  | Power | Light | Medium | Heavy |
  |---|---|---|---|
  | Halcyon | **Swift** (`dz_swift`): thin hull, strong shields, quick | **Kite** (`dz_kite`): well shielded, lightly built | **Osprey** (`dz_osprey`): shield-heavy, and a scanner in a second utility slot |
  | Varkesh | **Fang** (`dz_fang`): heavy armour, slower, a hungrier reactor, a fourth weapon slot | **Talon** (`dz_talon`): armoured, a hungry reactor | **Halberd** (`dz_halberd`): a thick-armoured brawler, slow to turn, six weapon slots |
  | Ostrova | **Mote** (`dz_mote`): a deep reactor, 20% faster locks, weaker shields | **Wisp** (`dz_wisp`): agile, a deep reactor, faster locks | **Vigil** (`dz_vigil`): a deep reactor, faster locks |

  Classes without a design yet (miners, haulers, bombers, scouts, capitals) keep the shared model and the trait.
- **Duel-balanced:** every pair of designs within a class was run through mirror duels (120 each, grade 1, AI against AI). Every result is between 45% and 55%, except the Swift against the Fang (55–62% over three runs) and the Halberd against the Vigil (54–59%), all within the 60% rule.
- **Yards:**
  - **Every freeport now has a yard.** Its fighter designs are rolled for each freeport when the galaxy is made (`S.yardRoll`). A power's core yard builds its own power's designs.
  - The hull cards show the design's name, and "· Halcyon design" (or Varkesh, or Ostrova) when it isn't your current line.
  - **Buying a fighter takes the yard's design.** Your design line (`P.faction`) becomes that power's, and your fitted parts move into the new design's slots.
- **Tests:**
  - `designs.py` (in the quick suite) covers the models in use, the stats by design, a class without a design keeping the trait, freeport yard rolls, buying a design at a freeport, the Fang's slots, the ship tab's design label and an AI ship's design, with the ledger checked throughout.
  - The duel harness is `tools/duel_designs.py`.

### Stage 7: as built (2 Nov 2026)
- **New file `118_makers.js`.** The twelve makers in `MAKERS` (names still placeholders), each with its home station and its products. Every product is the slot part with the maker's trait (`mp_<maker>_<part>` items, same recipe and mass as the standard part):

  | Maker | Home | Products and trait |
  |---|---|---|
  | Teal & Corvane Yards | Halcyon core | cargo module: +6% hold, −1% top speed |
  | Brightline Emitters | Halcyon core | laser: +10% damage, +10% energy draw |
  | Hold Foundry | Varkesh core | charge launcher: +1 charge, −1% top speed |
  | Marchgun Ordnance | Varkesh core | machine gun: +12% damage, −15% rounds; missile launcher: +1 missile, +10% lock time |
  | Spirewright | Ostrova core | scanner: +25% reach; mining laser: +10% cutting rate, +15% energy draw |
  | Archive Dynamics | Ostrova core | laser: −15% energy draw, −4% damage |
  | Mirrorwater Arms | Mirrorwater | machine gun (+10% rounds), laser, missile and torpedo launchers: standard, sold to anyone |
  | Quicksilver Hullworks | Mirrorwater | cargo module (+3% hold), landing kit |
  | Coldwater Refit | Coldwater Drift | machine gun and laser (−5% damage), missile launcher; upgrades to grade 3 only |
  | Coldwater Prospecting | Coldwater Drift | mining laser (+12% rate), charge launcher (+1 charge), scanner (+10% reach) |
  | Ember Wake Drives | Ember Wake | cargo module: +8% hold, −2% top speed |
  | Wakefire Munitions | Ember Wake | missile and torpedo launchers: +1 per launcher |

- **The works are real factories.** Every 90 s each maker whose home station is still held by its home power (or is still a freeport) builds one of its products from that station's market components, up to 4 of each on sale. The ledger stays exact, since components become parts. Each maker starts with 2 of each product, made with the galaxy.
- **A maker's part keeps its maker** when fitted (`P.fit.wi` / `ui`), upgraded, taken out or moved to a new hull. A trait applies to the slots of its kind, averaged; magazine and charge bonuses add per launcher. The Loadout offers makers' parts on hand or on sale at the dock, with the trait in the tooltip. The market tab lists the makers whose works are at that station.
- **Not yet:**
  - **Product lines replacing Driftgate 1's variants.** The Systems variants stay as they are.
  - **AI fleets fitted from their makers' stock.** AI ships still fly without slots, so war doesn't drain the makers yet.
  - Makers of drives, reactors and shields (Archive Dynamics and Ember Wake Drives make only the slot parts above), which wait for systems becoming removable parts.
- **Tests:** `makers.py` (in the quick suite). It covers the makers and their homes, product names and traits, the first stock, the works building from components with the ledger exact, Marchgun's damage and rounds, Wakefire's magazine, Coldwater Refit's grade cap, makers kept through a hull change, the market's works list, the Loadout offering makers' parts, and half an hour of works.

### Stage 7b: as built (2 Nov 2026)
- **New file `121_smuggling.js`.** Tunables are in `SM`.
- **Contraband** is a mark on real goods, never a new good, so the ledger is unchanged:
  - **Stolen:** crates spilled by a power's ships or convoys carry its mark. Scooping them tags the goods (`P.stol[item][power]`), and the tags shrink as the goods leave your hold and vault.
  - **Black-market run goods:** contraband for the power whose space they are run into.
  - **Cash-only contraband:** Ghost relics, which anomaly caches now hold (made from Xenocrystal in the recycling pools), and Riftstone and Rift Shards, which are legal only in Ostrova space.
  - A power's own market refuses goods stolen from it.
- **Heat** per power (`P.heat`): Cool, Warm, Hot or Burning. It is raised by being caught, a refused bribe, running, and scooping a power's cargo, and it cools at 0.05 a second. The Allegiance tab shows it as words.
- **Customs:**
  - **Who scans, and how often:** a power's patrols, escorts, pickets and frigates within 900 m scan contractors in its space (a sector it holds, its home, or one with its station). A check comes about every 3 s; its chance rises with heat, low standing, and being within 3 km of a station.
  - **The scan:** it takes 5 s and you are warned.
  - **The hidden cargo container** (a new utility part: 2 Alloy Plate and 1 Conduit) keeps 4 t of contraband out of a scan (+4 t a grade), the most valuable first. The patrol's grade, from its power's forges, against the container's grade decides how often it is found anyway.
- **When contraband is found,** a box offers three answers:
  - **Bribe:** half the goods' value to the power's treasury. It is likelier at better standing, never works on a Vengeful leader's patrols, and leaves half the heat. A refused bribe adds heat, and you choose again.
  - **Surrender:** the goods go into the power's stores and you pay a 15% fine, −3 standing and the heat.
  - **Run:** double heat +40, and the power's ships treat you as hostile until your heat with it drops below Hot.
  - **No answer in 15 s** is a surrender.
  - **Guests** answer through the host. Their scans run on the host.
- **Riftstone:** the two richest Xenocrystal rocks in each deep and quiet system are Riftstone, moved out beyond the gate ring. Its Xenocrystal comes out as Riftstone (1 t of Xenocrystal each).
  - **Dangers:** it throws rift discharges every few seconds that hurt a ship within 260 m, its mining-laser ring flickers out, and a blast on it sets off a chain reaction that damages ships within 300 m.
  - **Rift Shards** (3 Riftstone at a workshop) are a valuable cash-only good for now.
- **Black-market runs.** Fixers at the freeports post runs: carry goods from the freeport's stock into a power's station within five jumps, rated by the heat they'd bring if caught.
  - **Light:** +25%.
  - **Heavy:** +50% (the destination power has an embargo running).
  - **Severe:** +75% (Heavy and into its core).
  - Delivery is paid by the freeport on docking at the destination, and the goods go into that station's market.
- **Not yet:**
  - The Black market tab on the Company screen, assigning runs to AI pilots, and contacts at the powers' stations (stage 10 and later).
  - Embargo contraband by origin.
  - Pirate gear (with the Unbound rework, stage 12b).
  - Lairs laundering goods and cooling heat (stage 9).
  - The Rift Shard as a wild-card component.
- **Tests:** `smuggling.py` (in the quick suite). It covers stolen tags, contraband by power, heat words, a surrender, a bribe, a run and its hostility, cooling, the hidden container, Riftstone placement and cutting, and a black-market run taken and delivered, with the ledger checked throughout.

### Stage 8: as built (2 Nov 2026)
- **New file `124_rating.js`.** **Contractor Rating 1–10** per galaxy, kept as Rating points in `P.rp`.
  - **Points come from:** 20 points per standing point earned through work for a power (deliveries, escorts, kills paid by a power, claims, beacon flips, limpets: everything that goes through `standWork`), 60 per anomaly scan and 80 per black-market run delivered.
  - **Thresholds:** 150, 350, 600, 950, 1,400, 1,950, 2,600, 3,400 and 4,300 points for Ratings 2 to 10. A delivery is worth roughly 60–120 points.
  - **Rating never falls.** A level-up is announced with what it opens.
- **Hulls by Rating** (contractors; sworn pilots and training are not gated): Light Fighter, Light Miner and Light Hauler at 1; Medium Fighter, Medium Miner, Medium Hauler and Scout at 2; Heavy Fighter, Bomber and Advanced Scout at 4; Heavy Miner and Heavy Hauler at 5; Heavy Bomber at 6. Yards refuse a hull above your Rating, and the hull cards say what it needs. House-brand hulls still need Partner standing.
- **Grades by Rating:** grade 2 at Rating 2, 3 at 4, 4 at 6, 5 at 8, for both slot parts and ship systems. A maker's grade 4 and 5 parts also need Trusted standing with its power.
- **Unbound mode dropped:** the Unbound card is gone from the start screen, so every new galaxy is a contractors' galaxy (`S.unb` is never set). The old Unbound-mode code stays in the files, unused, until the Unbound rework in stage 12b.
- **The Allegiance tab** shows your Rating, your points and what each level opens.
- **Not yet:**
  - Hull upgrades.
  - Capital ships by station level (stage 11).
  - Legend's rework (stage 14).
- **Tests:** `rating.py` (in the quick suite). It covers the start screen cards, starting at Rating 1, a hull refused at Rating 1, work raising the Rating, the hull allowed at Rating 2, the grade caps, a part upgrade and a system upgrade capped, Rating not falling with standing, and the Allegiance tab. `designs.py` and `loadout.py` now give their pilot a high Rating first.

### Stage 9: as built (2 Nov 2026)
- **New file `127_holdings.js`.** It builds on Driftgate 1's Unbound Lair (docking into the rock, the stash, repairs), now for contractors.
- **Building a Lair:**
  - **Materials:** a Depot Frame and 6 Alloy Plate in your hold (lighter than the proposal's 20 plate, so a Medium Hauler can carry it).
  - **Where:** within 700 m of a large asteroid (50 t of ore or more, not Riftstone) in any system with no station.
  - **How:** the comms build order or the Holdings tab. The materials become the Lair's fortifications, and it is ready after 60 s.
  - **Limits:** up to four per pilot, and one per pilot per system, so several pilots can each hide one in the same system.
- **Level 1:**
  - a 200 t stash, repairs and rearming
  - **lying low:** heat cools three times as fast while docked there
  - **laundering:** goods stored in the stash lose their stolen tag
- **Level 2** (a Depot Frame, 10 Alloy Plate and 4 Flux Coils, while docked there): a 400 t stash, and a workshop and forge with no fee.
- **Hidden:** a Lair is unseen until a scout of a power that is hostile to its owner comes within 5 km. From then on, that power's ships wear it down whenever they pass within 2.5 km; it has no guns. A destroyed Lair's stash drifts as salvage and its fortifications become debris.
- **Rearming is never free:** at your own bases, the supplies are bought from the Compact (paid to the freeport treasury).
- **The Company screen:** key 0, or the Company button on the HUD. It opens anywhere, over the running game, and closes with Esc or 0. For now it has two tabs:
  - **Allegiance:** Rating, standing, heat, relations and leaders.
  - **Holdings:** each base's system, level, stash, status (building, hidden, or found and by whom) and upgrade, plus building a Lair where you are.
  - Economy, Post jobs and Black market come with the Depots (stage 10).
- **Tests:** `lairs.py` (in the quick suite). It covers the Company screen, no Lair where there's a station, missing materials, building with the ledger exact, ready after the build time, one per system, docking, laundering in the stash, the stash's capacity, lying low, level 2, paid rearming at a Lair, the Holdings tab, and a hostile scout finding the Lair and ships wearing it down.

### Stage 10: as built (2 Nov 2026)
- **New file `130_depots.js`.** Tunables are in `DEP`.
- **Depots:**
  - **Building one:** upgrade a Lair in place (2 Depot Frames from your hold or its stash, while docked there), or build fresh in flight (2 Depot Frames in your hold) in a system with no station, outside the powers' home space.
  - **Upgrading a Lair in place:** the stash becomes the depot's store, and the Lair's fortifications become the depot's.
  - **What it is:** a player-owned depot station (Driftgate 1's `makeStation`, owner `player`, with `R.pid` naming its pilot). It is on every map, with Driftgate 1's depot modules in the Works tab.
  - **Level:** 1, then 2 with three modules, 3 with six.
- **Your market:**
  - On the Economy tab, mark each good in the store **Sell** (keeping a reserve), **Buy** (up to a target) or **Off**.
  - About every minute, traders of a power that will deal with you (Neutral standing or better, not hostile) visit. They buy up to 10 of each good for sale at the market price, paid from their power's treasury, and sell you up to 10 of each good you want from their power's stores.
  - Credits and goods only move, so both ledgers stay exact.
- **AI crews** (the Post jobs tab):
  - **Hiring:** a pilot comes with a hull, for the hull's price (at least 800 cr) paid to the Compact. Your Rating gates the hull. Each depot's hangar holds one crew plus one per hangar module.
  - **Orders:**
    - **Mine:** 3, 5 or 7 t a minute of this system's ore into the store.
    - **Haul:** every two minutes, 20, 35 or 70 t of goods marked for sale, sold at the nearest market that deals with you.
    - **Guard:** +25% to the depot's guns each.
    - **Idle.**
  - **Upkeep:** 300 cr an hour each to the Compact (paid each minute), and an Alloy Plate an hour of running costs from the store, into the outer drift. Unpaid crews leave; without plate the ship is laid up.
  - Crews work while you're away, abstractly, every minute of game time.
- **The Economy tab:** for each depot, the last hour's net (gaining or losing), its trend against the hour before, the lines behind it (market, hauling, hire, wages) and the latest reasons in plain words, plus the company's total. Each base keeps its log in `R.eco`.
- **Not yet:**
  - Crews as ships in the world (they work abstractly).
  - Posting jobs to other contractors and other factions' pilots, and bidding.
  - The Black market tab.
  - Base capture-or-destroy choices.
  - Guests can't change crews from flight (actions go through the dock).
- **Tests:** `depots.py` (in the quick suite). It covers a Lair upgraded to a Depot with the store from the stash, your market selling and buying through traders, hiring within the hangar's room, crews mining and paying wages, laid-up ships, an unpaid crew leaving, and the Holdings, Economy and Post jobs tabs, with the ledger checked throughout.

### Stage 11: as built (2 Nov 2026)
- **New file `133_stations.js`.**
- **Upgrading a Depot to a Station** (Holdings tab): a Capital Keel, 2 Depot Frames and a Compact Seal, from the depot's store or your hold. It gets 1.8× hull and shield.
- **Only a Station holds the system for you.** A Depot alone doesn't count (`sectorOwner` skips it).
- **Buildings:** one per level, up to five, chosen from six. Each takes a Depot Frame, 20 Alloy Plate and 4 Flux Coils, which go into the station's fortifications. A station's level is its number of buildings (at least 1).
  - **Shipyard:** the dock sells hulls (your own design line), and the slip builds capitals.
  - **External storage:** traders take and bring twice the lot.
  - **Defence platform:** +50% guns and +50% hull.
  - **Hangar:** two more crews.
  - **Forge:** a workshop and forge with no fee.
  - **Market wing:** traders call twice as often and pay 10% more.
- **Capital ships at your slip:** an **Escort from level 3** and a **Carrier at level 5**, at Driftgate 1's costs and build times. They are paid from the station's store or your hold and launch as your own capitals (Driftgate 1's player capitals: ordered from the galaxy map, flyable from the bridge). The limits are two escorts and one carrier.
- **Not yet:**
  - The destroyer (it comes with its model and main gun).
  - The approved station and building models (stations still draw as Driftgate 1's depot).
  - AI choosing to capture or destroy a fallen base.
  - Station hull upgrades.
  - In multiplayer, a guest's capitals launch on its design faction's side.
- **Tests:** `stations.py` (in the quick suite). It covers a Depot not holding the system, a Station that does, four buildings and their effects, an Escort laid down at level 3 and launched, and the Carrier refused below level 5, with the ledger checked throughout.

### Stage 12: as built (2 Nov 2026)
- **New file `136_strategic.js`.** The galaxy map (M) now opens a **sector view** for the selected system, above its usual detail.
  - **What it draws:** top-down, its gates (named for where they lead), its station in its owner's colour, its rocks (Riftstone in pink), your Lairs, and the ships there. Ships are live when the system is loaded; elsewhere it shows the capitals and convoys your intel knows of.
  - It counts ships and threats (the Brood, the Unbound, and powers hostile to you).
- **Orders from the view:**
  - Your capital ships: **Guard here** (hold this system) or **Come here** (from elsewhere).
  - The AI crews at your depot in that system: mine, haul, guard or idle.
- **Not yet:**
  - Zooming the map itself into the sector.
  - Orders to escort or patrol.
  - Crews as ships you can see in the view (they work abstractly, stage 10).
- **Tests:** `strategic.py` (in the quick suite). It covers the sector view in the loaded system and in another, and a capital ordered from the view.

### Stage 12b: as built (2 Nov 2026)
- **The new galaxy** (from the approved `tools/previews/map.py`) replaces Driftgate 1's map in `SECTOR_DEFS` and `LINKS`: 46 systems and 77 gates.
  - **Layout:** deep space at the centre round the Bloom (an inner ring of five deep systems and a rim of six), and the Wrack hidden inside it, gated to three deep systems. The freeports sit in pockets whose two gates both lead into deep space. Then the open ring of twelve (frontiers, forges and quiet doors), the cores, the relay and quiet space out to the corners.
  - **Map drawing:** systems are drawn spread out from the centre (radius r becomes 0.48·(r/0.48)^0.72) so the crowded inner rings have room. Quiet systems' names are smaller and dimmer.
  - **System ids:** existing ones keep their ore; new systems take their kind's ore mix. The freeports keep their ids, and their start-screen blurbs describe where they now sit.
  - The test checks no two gate lines cross, and that every freeport's two gates lead into deep space.
- **Scrapheart Haven for contractors** (new file `139_wrack.js`):
  - **Neutral ground:** while you keep the peace, its guns and the Unbound in the Wrack hold their fire. Attacking an Unbound ship breaks the peace for a minute.
  - **Its market** buys and sells anything, stolen goods and contraband included, from the Unbound's stores and treasury.
  - **The Rusty Tankard's rumours** are black-market runs out of Scrapheart into the powers' stations within six jumps: Heavy heat, or Severe into a core. They are paid by the Unbound on delivery and count for your Rating.
- **The Unbound fly bigger holds:** Raider, Corsair, Plunderer and Skiff carry 40% more.
- **Not yet:**
  - Pirate gear for contractors (jammers, harpoons and cargo hooks as fitted parts).
  - The Ravager and the Dread Pirate.
  - A war check on the new map (balance targets are still undecided).
- **Tests:**
  - `galaxy.py` (in the quick suite) covers the system and gate counts, no crossings, freeports gated into deep space, the Wrack's neighbours, bigger Unbound holds, docking at Scrapheart in peace, its market and rumours, a rumour run paid by the Unbound with the ledger exact, and the peace breaking.
  - `mp_loopback.py` is retired with Unbound mode.

### Stage 13: as built (2 Nov 2026)
- **New file `142_declare.js`.**
- **Winning:** **20 systems held for 10 minutes** (`VIC_NEED` 20, `WIN_TIME` 600). The freeports and the Wrack can't be held, which leaves 42 of the 46 systems. **No deadline:** the two-hour tie-break is gone, so a galaxy runs until someone wins, and the HUD clock is hidden.
- **Declaring a faction** (Allegiance tab) takes a Station of your own.
  - Declared, your Stations count toward the galaxy as your faction's systems, and you can win. Lead, and the three powers' truce turns on you (their ships become hostile).
  - **Losing your last Station** ends the faction. You keep your company, and can declare again with a Station.
- **Leaders' proposals to a founder,** about every ten minutes per power, answered on the Allegiance tab within five minutes:
  - **An alliance,** when standing is +40 or better and the leader isn't Vengeful. Accepting it opens that power's stations to you, gives +10 standing with it, and −8 with its enemies.
  - **A demand for 2,000 cr tribute,** when standing is −20 or worse. Paying gives +12. Refusing gives −15, and its ships attack you for ten minutes.
- **Slower war pacing:** leaders act less often (cooldowns 240–480 s, from 150–300) and pairs wait longer between events (450 s, from 300).
- **The Brood starts slow and grows with what it holds:** one strength scale from the systems it holds. It is 0.5 with the Bloom alone, 1 at five systems and 2 at twelve or more, and it scales its building, offensives, grazing and regrowth. Its Hive Ships come out from four systems. The fast simulator reports the scale (`relStats().broodK`) and the counts.
- **Not yet:**
  - Player factions in the faction status ledger as their own column; their standing with you stands in for it.
  - Swearing to another player's faction.
  - Your faction running Driftgate 1's strategic AI on its own.
  - Tuning to the Brood's 20% target, since balance targets are not set.
- **Tests:** `declare.py` (in the quick suite). It covers the win rules, declaring refused without a Station, a Station and declaring, the truce on a declared leader, an alliance accepted and a tribute refused, the Allegiance tab, the faction ending with its last Station, and the Brood's scale.

### Stage 14: as built (2 Nov 2026)
- **New file `145_legend.js`: Legend reworked** (kept per callsign on the device, beside Driftgate 1's record).
- **Legend points**, each once per galaxy:
  - Rating 5: 1, and Rating 10: 1 more
  - your first Lair: 1, Depot: 1, Station: 2
  - declaring a faction: 2
  - shooting down an ace or a Brood Hive Ship: 1
  - your faction winning: 6, or being allied with the winner: 3
  - Nobody scores the win when the Brood wins.
- **Legend levels** come at 2, 4, 7, 10, 14, 18, 23, 28, 34 and 40 points, with titles Journeyman (1), Veteran (5) and Founder (10).
- **The start package:** on the leaderboard sheet you tick the perks you've unlocked, each costing its level in start points, with your level as the budget. You can take one Rating perk and one base perk. The package is applied as the galaxy is made, before its ledger baseline:
  - Rating 2, 4 or 6
  - +5,000 credits
  - a fully equipped medium hull (fighter, miner or hauler)
  - three grade 2 parts in your first weapon slots
  - a Lair kit (your first Lair needs no materials)
  - house-brand hulls at Trusted standing
  - a level 1 Depot, or a level 1 Station, in the nearest system where one can be built
- **Conqueror's spoils** are banked when your declared faction wins:
  - your flagship and its parts
  - a war chest (10% of your credits, at most 25,000)
  - three veteran crews (no hire cost and no wages for two hours)
  - Renown (+25 with every power)
  - the Wraith in yards
  - Allied winners get half (a smaller chest, one veteran, Renown +12).
  - The spoils are carried into the next galaxy and then used up.
- **Driftgate 1's Legend perks no longer apply** (`P.lvl` is 0 in Beyond galaxies). The leaderboard ranks by Legend level.
- **Not yet:**
  - **Multiplayer rivalries.** Pilots in one galaxy each have their own bases and crews (`R.pid`), but guests' Legend points, other pilots' bases as targets, and posting jobs to rival companies are still to do.
  - **The training rewrite.** Training still teaches Driftgate 1's systems in its own sandbox (Beyond's slots, payload, standing and bases are off there).
- **Tests:** `legend.py` (in the quick suite). It covers the package picker, a level 10 start package with the ledger exact, a point awarded once per galaxy, a win banking spoils, and the next galaxy carrying them (Renown, war chest, the Wraith) with a starting Station and the ledger exact.

### After stage 14: pirate gear (2 Nov 2026)
- **New file `148_piracy.js`.**
- **The gear:**
  - **Jammer:** a weapon part. Key 4 toggles jam mode: guns fire jam rounds and missiles fly as shock harpoons, as the Unbound's do. Jammers never kill and do nothing to a shielded ship.
  - **Cargo hook:** a utility part. Hold E beside a ship jammed dark (150 m, or 400 m on a harpoon tether) to hook its hold at 8 t a second, most valuable first. What you take is tagged stolen from its owner and costs heat and standing with it.
  - **Where to get it:** Scrapheart sells both (3 each at the start). They are never built at a workshop.
- **Carrying it is contraband:** a customs scan that finds pirate gear raises that power's heat: Light (+15), or Heavy (+30) if you've jammed one of its ships in the last hour. Gear in the hold can be hidden in a hidden container; fitted gear can't.
- **A fix found on the way:** a contractor's gunfire now hits any power's ship, as Driftgate 1's lasers and missiles already did through `hostAt` (stage 1 had missed the guns).
- **Not yet:** a guest's cargo hook (the host hooks for its own pilot only).
- **Tests:** `piracy.py` covers Scrapheart's stock, fitting the gear, jamming a hauler dark and hooking its hold (stolen tags, heat, standing, ledger exact), and the customs heat.

### Training rewrite: section 1 (2 Nov 2026)
- **New file `151_training.js`.** Training is now ten short sections, each started on its own from the Training button. The picker lists all ten, with the unbuilt ones marked "coming soon".
  - A section starts you as an independent contractor docked at the freeport picked on the start screen, in a private practice galaxy.
  - Beyond's ship systems (slots, payload, the landing kit) are on; customs, Rating and crews stay quiet.
- **Section 1, Flight and your first job** (agreed with the user: flight, the controls, the ways to fly, and simple job acceptance), 21 steps:
  1. Launch.
  2. Thrust and steer to 150 m/s.
  3. Brake below 20 m/s.
  4. Roll.
  5. The afterburner above 200 m/s.
  6. Flight assist off: drift and turn while coasting.
  7. Flight assist back on.
  8. Auto-level off.
  9. Auto-level back on.
  10. The cockpit camera.
  11. The chase camera.
  12. Target a rock.
  13. Land on it.
  14. Lift off.
  15. Autopilot to the freeport.
  16. Dock.
  17. Open the Jobs tab.
  18. Select a job.
  19. How issuers, pay and standing work.
  20. Launch and make a jump on the job's course with autopilot.
  21. Wrap-up.
- **Driftgate 1's old courses** stay in the code (the full suite's `training.py` still drives them) but are no longer offered.
- **The start screen** now describes Beyond: 46 systems, starting as a contractor, and 20 systems for 10 minutes with no deadline.
- **Sections 2–10** come next, each agreed before it's built.
- **Tests:** `train_flight.py` covers the picker and the start state, then walks all 21 steps through the game's own controls and state.

### After stage 14: AI crews as ships you can see (2 Nov 2026)
- **New file `157_crews.js`.** While a depot's system is loaded, each of its working crews flies there as a ship on your side, labelled with the pilot's name and job:
  - **Miners** hover at the system's nearest rock with their beams on.
  - **Haulers** shuttle between the depot and the nearest gate.
  - **Guards** circle the depot and fight anything hostile that comes within about 2.6 km of it.
  - **Idle crews** wait beside the depot. **Laid-up crews** stay in the hangar (no ship).
- **The work itself is still abstract** (stage 10's minute tick), so the ships move no goods: a miner's beam is for show, and the store fills from the tick as before.
- **A crew ship destroyed is a crew lost:** the pilot and the hull leave the hangar, and you're told. Crew ships carry nothing, so a loss drops nothing and the ledger is untouched.
- Changing a crew's job swaps its ship; crew ships don't take room from the system's ordinary traffic.
- **Not yet:** in multiplayer, only the host's own crews fly (a guest's crews keep working abstractly).
- **Tests:** `crews.py` (in the quick suite) covers a miner, a hauler and a guard flying their jobs, a job change, a laid-up crew, a crew ship destroyed and the crew lost, no crew ships in other systems, and the ledger.

### After stage 14: base models (2 Nov 2026)
- **The approved company-style models** from `tools/previews/stations.py` are in the model pack (`by_*`, kind `base`: no stern glow, dark trusses stay dark). The pack records each base model's centre and half-extent so the game can reassemble them.
- **New file `160_bases.js`** draws your bases with them:
  - **Lairs:** the rock with its hangar cut in (level 1), or with the second berth, forge vent, stash and dish (level 2).
  - **Depots:** by level (1 storage; 2 production and hangar; 3 turrets, armour plates and the life-support ring).
  - **Stations:** the core with its five hardpoints, and each building you've added on a hardpoint, in the order you built them (shipyard, external storage, defence platform, hangar, forge, market wing). Each shape is assembled once and cached.
  - The base's turrets sit on the model (a Depot's dome rim, keel and arm; a Station's habitat ring and crown) and re-seat when the base changes shape.
- **The model pack** grows by about 350 KB (12 models).
- **Not yet:**
  - Driftgate 1's module works (the targetable store, production, armour and life-support blocks, and the shipyard slip) still draw round a player base as they always did. Folding them into the new models is a later pass.
  - The powers' stations, the freeports and Scrapheart Haven in their approved Beyond looks (`faction_stations.py`, `unbound_base.py`).

### Destroyers and the Ravager: as built (2 Nov 2026)
Driftgate 1 v255 removed its frigates, but their code paths survive everywhere a capital isn't an escort or a carrier: the lance (a heavy capital shot at stations, works and capitals within 2.6 km), the stand-off at 1.6 km from a station, the line-ship orders (`frigOrders`: go for hostile depots, open systems and enemy capitals), the hardest-hitting abstract fight. **Beyond's destroyer is that line ship brought back** (internal class `frigate`, shown everywhere as "destroyer"), with the approved models and a charged main gun.
- **Stats (proposals, to tune):** hull 4,200 (escort 3,100, carrier 5,000), shield 2,000. Two assault ships. No hull berths (as decided), the frigate's five point-defence turrets.
- **The main gun fires a charged shot.** It charges for 3 s, and **while it charges the ship's shields are down** (whatever shield it had comes back when it fires). One shot does 600 to its target (about the old lance's damage over time), then 4 s to reload. The bridge's fire control fires it by hand as it did the lance. Off-screen fights resolve as Driftgate 1's frigates did.
- **The Brood's destroyer, the Gullet:** no shields at all. Its **Maw Cannon** charges for 4 s, then fires a beam 2.6 km straight ahead that does 900 to every hostile ship, station and works it passes within 50 m of; 7 s to recover.
- **Who builds them:** each power and the Brood keep **one** destroyer (proposal), built at their capital shipyard after the yard is up, as escorts are (Escort cost plus half again, and the escort's build time plus half). The Brood grow theirs only once their Hive Ships are out (the stage 13 ramp).
- **Your own:** a level 4 Station with a shipyard lays one down (from its store or your hold), one at a time; you keep one. It launches as your capital like an escort, ordered from the map and flyable from the bridge.
- **Models:** the approved Peregrine (Halcyon), Ironclad (Varkesh), Prism (Ostrova) and Gullet (Brood) go into the model pack; turrets sit on the models' own point-defence mounts.
- **The Ravager** (the Unbound's only capital): Driftgate 1's Unbound "destroyer" (their carrier, with its plundered wing and boarding pinnaces) becomes the Ravager with the approved model, and gains the charged main gun (its Varkesh giant gun: 3 s charge with shields down, 500 a shot, 6 s to reload). **The Unbound stop building sloops** (their escorts), so the Ravager is their one capital: one per galaxy at first, laid down at Scrapheart from minute 80 as their carrier was.
- **Balance:** this adds a capital to every power and takes the sloops from the Unbound, so it moves faction strength. The targets aren't set yet; a war check on the new map comes after.
- **New file `169_capitals.js`**; the Unbound's slip changes are in `100_expansion.js` (`pirTick`).
- **As built, beyond the spec:** the Gullet turns its whole body onto its target and fires only when the maw bears. The Peregrine has eight mounts; six carry turrets (its middle pair stays bare), so every destroyer fires six. AI powers lay one down when the carrier is out (or they can afford both), more readily at war, and rush it at war as they do carriers. A destroyer's shield is down for as long as its gun charges: anything hitting it then goes straight to the hull.
- **Not yet:**
  - Beyond's approved escorts and carriers (Shrike, Sovereign and the rest) and the other Unbound hulls in the model pack; escorts and carriers still draw as Driftgate 1's.
  - The bridge's weapons console still calls the main gun the lance.
  - A guest doesn't see the charge glow (the shot and the beam do reach guests).
  - The Dread Pirate.
  - A war check (balance targets aren't set).
- **Tests:** `destroyers.py` (in the quick suite) covers a power laying one down and launching it (two assault ships, hull and shield, model, turrets on its mounts), a destroyer duel (shields down while charging, a 600 hit), the Gullet's beam hitting three ships in a line, your level 4 Station laying one down (refused below level 4, one at a time), the Ravager's name, model and gun, no sloops laid down, and the ledger throughout.

### Training rewrite: section 2 (2 Nov 2026)
- **Section 2, Contracts and standing** (agreed with the user 2 Nov 2026), 13 steps, in `151_training.js`. It starts at the picked freeport with a freeport request set up to the nearest other freeport (three jumps), for a good this freeport sells and you don't already own.
  1. Open the Allegiance tab.
  2. Standing: the scale, the five bands and what each opens or closes, how work raises it and damage lowers it, the drift back to 0, the Compact's standing.
  3. Between the powers: the relations table, leaders and the Chronicle; war work costs a quarter of its standing with the enemy, and freeport work never does.
  4. Open the Jobs tab.
  5. The kinds of job: supply contracts (own goods only, partial delivery), freeport requests, blockade runs, convoy raids and escorts, and their time limits.
  6. Select a job and drop it.
  7. Select the freeport request (its course is set).
  8. Buy the goods here.
  9. Fly the three jumps on autopilot.
  10. Dock.
  11. Deliver.
  12. Paid by the Compact's treasury, and the standing gained; a power's contract works the same way.
  13. Wrap-up.
- **The Allegiance tab** now shows in Beyond's training sections.
- **A fix found on the way:** a station's Overview crashed when a freeport request could be delivered there (it looked up the Compact as a faction).
- **Tests:** `train_contracts.py` (in the quick suite) walks all 13 steps through the game's own actions, with the payment, the standing and the ledger checked.

### Training rewrite: section 3 (2 Nov 2026)
- **Section 3, Combat** (agreed with the user 2 Nov 2026), 14 steps, in `151_training.js`. It puts you in a Light Fighter at the picked freeport.
  1. Launch; three Unbound target drones (they don't fire) wait ahead.
  2. Target the nearest hostile.
  3. Cycle hostiles (and the other targeting keys).
  4. The machine gun (ammunition, rearmed and paid at a dock) and the laser (reactor energy); switch to the laser.
  5. Shoot one down: the lead marker and tracking.
  6. Shields and hull: what each takes, recharge, repair; lasers bite shields, rounds bite hull.
  7. A missile lock and launch.
  8. Flares.
  9. Finish the drones.
  10. Scoop a salvage crate (and what scooping a power's goods means).
  11. A live fight: two Unbound raiders jump in and shoot back.
  12. A distress call.
  13. What attacking a power costs: standing, a minute as its hostile, and convoy raids as the paid way to do it.
  14. Wrap-up.
- The practice crate's goods are added to the practice galaxy's books, so its ledger stays exact.
- **Tests:** `train_combat.py` (in the quick suite) walks all 14 steps through the game's own actions, with the ledger checked.

### Training rewrite: section 4 (2 Nov 2026)
- **Section 4, Mining** (agreed with the user 2 Nov 2026), 13 steps, in `151_training.js`. It puts you in a Medium Miner with its stock tools: a charge launcher, a mining laser and a gun, and the landing kit. The hull swap goes through the practice galaxy's books, so the ledger stays exact.
  1. Launch.
  2. Target a rock.
  3. Reading a rock: its ring, fault points and rescanning.
  4. Cut 3 ore with the mining laser held on the ring.
  5. Switch to charges (and why charges crack the ring).
  6. Fire a charge onto a fault point.
  7. Back off and detonate (cancelling explained).
  8. Scoop 3 ore from the chunks.
  9. The ores and where they lie (Aurorite deep, Vantium contested, Riftstone and its contraband status), weight and handling, bigger miners.
  10. Dock at the freeport.
  11. Deliver half your ore to a request set up there (and why supply contracts want your own ore).
  12. Sell the rest at the Market.
  13. Wrap-up.
- **Tests:** `train_mining.py` (in the quick suite) walks all 13 steps with the game's own controls (the laser held with F on the ring, a charge fired, detonated and scooped), with the ledger checked.

### Every approved design in the game (2 Nov 2026)
- **Asked by the user:** the starter miners and haulers still drew as Driftgate 1's; push the entire design live.
- **The model pack now holds every approved Beyond model** (about 3 MB in the page, 79 new models), built from the preview scripts by `tools/build_models.py`:
  - **Each power's work ships** (Wren, Plover, Heron, Tern, Albatross, Pelican; Pick, Gouge, Sledge, Runner, Bulwark, Rampart; Glim, Lumen, Delve, Drift, Cairn, Monolith), mapped in `115_designs.js`.
  - **Scouts, advanced scouts, bombers and heavy bombers** (Lark, Skylark, Condor, Harrier; Jackal, Wolfhound, Maul, Warhound; Seer, Oracle, Obelisk, Sentinel).
  - **Constructors and drones** (Architect, Foundry, Loom; Aegis, Ward and Halo drones).
  - **Escorts and carriers** (Shrike, Sovereign; Vanguard, Bastille; Lantern, Cathedral). Their turret mounts, sub-target points (drives, shield generator, torpedo tubes, bays) and the carriers' deck spots are recorded from the models as they're built, so turrets, Shift+T systems and deck landings sit on the new hulls.
  - **The house-brand hulls and the Wraith** (Gannet, Bombard, Vesper, Wraith).
  - **The Unbound hulls** (Raider, Skiff, Corsair, Plunderer; the Wrecker is packed but no class flies it yet).
  - **The powers' stations and depots** (the Halcyon lens, the Varkesh Talon Citadel, the Ostrova station, and their depots), **the freeport** and **Scrapheart Haven**. Station turrets are set onto each model's own surface, and docking ports come from the new geometry.
  - **The Riftstone rock**, in its hot pink.
  - Brood fins come from `tools/brood.py`, already in the pack.
- **New file `172_models.js`** maps classes to models (models only: no stat changes come with them) and fixes each power's destroyer name in its hull list (Peregrine, Ironclad, Prism).
- **Not yet:** the shared assault ship model (assault ships are still loads aboard capitals, never drawn); Driftgate 1's station works modules still draw round stations as before.

### Bug sweep (2 Nov 2026)
- **Single player:** the quick suite, Driftgate 1's training courses (`training.py` now starts them directly, as Beyond's picker offers only its sections), `contacts`, `hull_tags`, `designs`, a 15-minute soak in eleven hull and faction setups, and the dock sweep over every station, outpost and Lair tab. Fixed:
  - A station's Overview crashed when a freeport request could be delivered there (found by training section 2).
  - The job board's "Switch to a … here · free" button offered paid hulls as free; it now shows the price (a Lark at a freeport is 1,350 cr).
- **Multiplayer:** the five faked-link tests and a new one, `mp_ships.py`, for Beyond's late additions seen and used by a guest.

### Win check without players (2 Nov 2026)
- `PPORT=mw python3 tools/fastsim.py FILE 300 16 - 2 OUT.json`: 300 strategic-only galaxies, the player idle at a freeport, capped at 16 hours, on the build with destroyers, the Ravager and no sloops.
- **Who wins:** Halcyon 36%, the Brood 34%, Ostrova 15%, Varkesh 10%, no winner within 16 hours 5%.
- **How long:** median 6 hours (quartiles 3.8 h and 9.4 h). Powers win at a median of about 4–5 hours; the Brood wins late (median 9.4 hours), after the powers have fought each other down. Ten Brood wins came in galaxies where the powers never went to war.
- About 9 wars per galaxy; no errors in any game.
- **Against the working targets** (Brood about 20%, a galaxy won in 8–12 hours): the Brood is high, Halcyon strong, Varkesh weak, and power wins come early. No tuning yet: the targets aren't settled.

### Balance tuning toward the new target (2 Nov 2026, in progress)
- **Target (from the user):** the Brood about 20%, each power about 25%, no winner about 5%.
- **A fix first:** a station's extraction each tick was rounded to whole units, so `BAL.ext` moved the balance in steps (Halcyon's depots went from 2 units to 1 at a mining rate of about 0.536, swinging its wins from 36% to 14%). Extraction now rounds up or down at random (`sRound`), so its average is the exact rate.
- **Runs so far** (no players, 16-hour cap): with the fix and the old rates, Halcyon 39%, Brood 23%, Ostrova 21%, Varkesh 12%, none 5%. Best so far, 600 galaxies with mining rates Halcyon 0.52, Varkesh 2.1, Ostrova 0.86 and a weaker Brood ramp ([[1,.4],[5,.78],[12,1.45]]): Ostrova 26%, Brood 25%, Varkesh 24%, Halcyon 22%, none 3%. Varkesh needs the most help: its Ambitious, Vengeful leader keeps it at war with both other powers. The numbers aren't in the game yet.
- **The user's direction (2 Nov 2026):** don't balance on leader traits; the balance pass is neutral (every starting leader without traits in the balance runs), and traits are left to cause problems in play. A power that is cut down or bleeds enough ousts its own leader.
- **Leaders ousted (built, `106_leaders.js`, `LEAD_OUST`):** from 30 minutes into a leader's rule, a power that loses half the systems it held at its best under that leader (at least 5), or runs up 30 ships' worth of recent losses, ousts the leader. The successor shares none of the ousted leader's traits and leans Cautious or Patient; after an ousting the new leader has an hour's grace. About 3 ousted leaders a galaxy in the runs, mostly from a power in collapse.
- **Neutral runs (300 galaxies):** original rates: Halcyon 37%, Brood 31%, Ostrova 17%, Varkesh 12%, none 3% (100 galaxies). Rates Halcyon 0.55, Varkesh 1.5, Ostrova 1.0 with the Brood ramp [[1,.4],[5,.78],[12,1.45]]: Brood 27%, Ostrova 25%, Halcyon 23%, Varkesh 22%, none 3%. Not in the game yet; "none" still runs short of 5%.
- **Tuned on stats with neutral leaders (3 Nov 2026), now in the game:** `BAL.ext` Halcyon 0.54, Varkesh 1.7, Ostrova 0.95 (was 0.712, 1.2, 0.84); the Brood ramp [[1,.37],[5,.73],[12,1.37]] (was [[1,.5],[5,1],[12,2]]). 600 galaxies: Halcyon 27%, Ostrova 25%, Varkesh 25%, Brood 21%, none 2%. A second 300-galaxy check of the built game gave Brood 28%, Halcyon 25%, Varkesh 23%, Ostrova 22%, so the Brood may sit a few points over 20%; a larger confirming run was under way. `fastsim.py` now starts every leader neutral unless `LEADERS=1`. Game length and the no-winner share aren't targets (the user, 3 Nov 2026).

### Why the powers need different mining rates (3 Nov 2026)
Asked by the user: why would a side need a boost to compete? Each test below is 300 galaxies with neutral leaders, every power on the same mining rate (1.0), and one more asymmetry switched off each time:

| Test | Halcyon | Ostrova | Varkesh | Brood |
|---|---|---|---|---|
| Equal mining, everything else as built | 58% | 14% | 11% | 16% |
| … without Halcyon's protected freeport convoys | 56% | 18% | 8% | 16% |
| … without Ostrova's perks (third escort, cheaper carrier, safer scouts) | 58% | 17% | 6% | 18% |
| … without Halcyon's Trade Charter | 20% | 32% | 12% | 35% |
| … without the Charter and Ostrova's perks | 22% | 26% | 14% | 36% |
| … and without the ship traits (+12% / −12% stats) | 20% | 21% | 17% | 39% |

- **Halcyon: the Trade Charter.** Driftgate 1 gave Halcyon two AI economy perks: when its ore runs low it hires Freeport prospectors to mine its own systems, and it imports from the freeports at twice the volume at a discount. It never starves of ore, so at an equal mining rate it wins nearly 60% of galaxies. Its own mining rate is cut to compensate (0.53).
- **Varkesh: no AI perk at all.** Its perks (Aurorite job pay, Ward drones on mining hulls) only help human pilots and live fights; nothing helps the AI's economy. Its hull-for-reactor trade costs it a few points in AI fights too. So it needs the biggest mining boost (1.75).
- **Ostrova: small perks** worth a few points (a third escort, carriers 8% cheaper, scouts that survive more): a modest rate (0.95).
- **The map is even:** each power's home is 4 jumps from the Bloom and from each other power, with 10 systems within 2 jumps; with every perk and trait removed the three powers come out within a few points of each other.
- **Leaders aren't balanced on** (the user's direction): their traits sway real galaxies.
- **Final values in the game (3 Nov 2026):** `BAL.ext` Halcyon 0.53, Varkesh 1.75, Ostrova 0.95; Brood ramp [[1,.37],[5,.73],[12,1.37]].
  - **Neutral leaders (the balance), 600 galaxies:** Varkesh 27%, Halcyon 26%, Ostrova 26%, Brood 18%, none 3%. Across the last four 600-galaxy runs at nearby values the Brood averaged about 20%.
  - **With the starting leaders' traits (`LEADERS=1`), 600 galaxies:** Ostrova 32%, Varkesh 23%, Halcyon 22%, Brood 20%, none 2%. Ostrova's Scheming, Patient leader is worth about 6 points; Varkesh's Ambitious, Vengeful leader costs it about 4 (the ousting rule replaces it when Varkesh is cut down); Halcyon's Mercantile, Cautious leader costs it about 4. About 3.3 successions a galaxy.

### Starting leaders rolled for each galaxy (3 Nov 2026, built)
- **Asked by the user:** so the same story doesn't play out every galaxy, the starting leaders' traits differ each time.
- **As built (`106_leaders.js`, `LEADT`, `leadRoll`):** every new galaxy gives each power's first leader two different traits drawn from the fourteen, and no two leaders get the same pair. Titles stay with the power (Chair of the Merchant Houses, Marshal, First Archivist); names were already drawn at random. `fastsim.py` starts leaders neutral for balance runs (`LEADT.mode='neutral'`), and `LEADERS=1` rolls them as a real galaxy does.
- **The live balance with rolled leaders (600 galaxies):** Varkesh 28%, Halcyon 26%, Ostrova 22%, Brood 20%, none 4%. Rolled traits average out across galaxies, where the fixed pairs had given Ostrova 32%.

### Proposal: balance through perks instead of hidden mining rates (3 Nov 2026, not built)
Today each power's AI mines at its own hidden rate (Halcyon 0.53, Varkesh 1.75, Ostrova 0.95) to make up for its perks. The alternative: every power mines at the same rate, and each power's edge is a named perk, sized so that they come out even.

| Power | Perk | Size in the proposal |
|---|---|---|
| Halcyon | **Trade Charter** (Driftgate 1's, kept): when short of ore it hires Freeport prospectors to work its own systems, and at times buys from the freeports at double volume and 20% off | prospectors on 5% of chances (was 50%), bulk buying on 2% of ticks (was 8%) |
| Varkesh | **Deep Bore** (new): Dominion stations and depots mine more ore, fitting its mining identity (Aurorite jobs, Ward drones on mining hulls) | +85% station mining |
| Ostrova | **Archive fleet** (as built): a third escort, carriers 8% cheaper, scouts that survive more | unchanged |

- **Neutral leaders (900 galaxies across two runs):** Halcyon 26%, Varkesh 25%, Ostrova 25%, Brood 22%, none 1%.
- **With rolled leaders (600 galaxies):** Halcyon 28%, Ostrova 28%, Varkesh 21%, Brood 21%, none 2%.
- If adopted, the perks would be shown on the start screen and in each power's description, and the Brood's ramp trimmed slightly to bring it back to 20%.

### Balance through perks: as built (3 Nov 2026)
- **The user's choice:** balance through perks, with Varkesh's perk as tougher ships: more hull, its reactor penalty changed to a speed penalty, and hulls that repair themselves slowly (in place of the proposed Deep Bore).
- **Every power mines at the same rate** (`BAL.ext` 1.0 each). The hidden rates are gone.
- **Halcyon, Trade Charter** (kept, scaled down): prospectors on 5% of chances when ore is short (was 50%), bulk freeport buying on 2% of ticks (was 8%). Ships: shields +12%, hull −12% (unchanged).
- **Varkesh, Dominion hulls** (new): hull +25%, speed and thrust −10% (the old −12% reactor is gone); every Varkesh-built ship regains 0.4% of its hull a second (capitals 0.12%) from 8 s after its last hit, and its capitals repair off-screen too. In battles nobody watches it fights 14% harder and loses 14% less (`FACTIONS.varkesh.tough`), so the perk counts in the AI's war as it does in the open. A pilot flying a Varkesh design line gets the self-repair too; the fighter designs keep their own approved numbers.
- **Ostrova, Archive fleet** (unchanged): a third escort, carriers 8% cheaper, scouts that survive more. Ships: reactor +12%, shields −12%.
- **Shown in the game:** the Allegiance tab has a new "The powers" table with each power's perks.
- **The Brood ramp** trimmed to [[1,.31],[5,.6],[12,1.15]] to stay at 20%.
- **Results (600 galaxies each):** neutral leaders: Ostrova 28%, Halcyon 27%, Varkesh 24%, Brood 20%, none 1%. Rolled leaders: Varkesh 27%, Halcyon 26%, Ostrova 24%, Brood 21%, none 2%.
- **Tests:** quick checks of hull and speed (a Varkesh Medium Hauler 425 hull and 183 m/s against Halcyon's 299 and 203), self-repair (213 to 230 hull in 10 s), the Allegiance table, and the load, start screen, relations, designs, loadout, ship, destroyers and jobs tests.

### Lairs: laundering takes time (3 Nov 2026)
- Lying low (heat cools three times as fast while docked at your Lair) and laundering were built in stage 9; the stage 7b "not yet" list was out of date.
- **New file `175_launder.js`:** as the design says, laundering now takes a spell instead of being instant. Stolen goods put in a Lair's stash keep their tag for 60 s plus 5 s a tonne (10 t of Iridium: 1 min 50 s). Taken out early, they come out still tagged; when the spell ends the tag is gone and you're told. The dock header shows what's still being laundered. Only tags move, never goods.
- **Tests:** `lairs.py` now also covers goods taken out early (still tagged) and the spell ending.

### Scrapheart Haven knocked out (3 Nov 2026)
- **New file `178_haven.js`.** When Scrapheart's hull is broken it is knocked out, never destroyed, for 30 minutes:
  - its market and the Rusty Tankard shut (docking still works), and no new rumours are posted;
  - its guns stay dark;
  - Unbound wings turn up half as often, and their slip stops (a build in it waits);
  - whoever broke it takes a quarter of every good in the Unbound's stores and a quarter of their treasury: a power into its own stores and treasury, a pilot into the vault where they last docked and their credits. Everything only moves, so the ledger stays exact.
- It comes back lit at half hull, with everyone told.
- **Tests:** `galaxy.py` covers the knock-out (the haven at 1 hull, a quarter of the plate and credits moved, the market and rumours shut), the reopening at half hull, and the ledger.

### The Dread Pirate: as built (3 Nov 2026)
- **New file `181_dread.js`.** The Unbound are led by the Dread Pirate (the title passes with the hat). Each galaxy rolls a name (Marrow, Black Agnes, Saltjaw, Iron Nell…) and two traits from the pirate table: Bloodthirsty, Greedy, Cunning, Showman, Superstitious, Gallant, Paranoid, Kingmaker. The war check starts it without traits, like the powers' leaders.
- **Its ship.** Aboard the Ravager while the Ravager is afloat (going down with it if it's sunk); otherwise a Corsair with three times the hull, twice the shields and an ace escort, moving every few minutes among the Wrack and nearby systems (a Paranoid captain stays within two jumps, a Superstitious one keeps out of Brood space). Met in a system, it's named on radar (☠ the Dread Pirate …).
- **Killed.** Every power pays its killer 3,000 cr (9,000 in all). It's back with a new captain after 15 minutes. The successor's traits follow what happened: killed by a power → Bloodthirsty, with a grudge against that power; killed by a contractor → Paranoid, with a 2,500 cr bounty on that pilot; Scrapheart looted → Paranoid or Cunning; a rich treasury → Greedy or Showman; a power within four systems of winning → Kingmaker (these last two are checked now and then after an hour in the hat).
- **Pilots fly like it:** its traits set the Unbound's leader profile (how far they chase, whether they break off, whether they spare a beaten ship), the same way the powers' leaders set theirs.
- **Where the raids go:** a raiding season, a grudge or (for a Kingmaker) the leading power steers the Unbound capital toward that power's systems; Superstitious captains won't go into Brood space; Paranoid ones stay near home; lying low sends everything home.
- **Events**, at most one every 4–8 minutes, chosen among those whose trigger holds and weighted three to one toward its traits (none while Scrapheart is knocked out):
  - *Raiding season* on one power's lanes for 20 minutes.
  - *Tribute demand*: a power pays 1,500 cr (more likely if its leader is Mercantile or Cautious) or gets a raiding season.
  - *Bounty on a pilot* who has sunk six or more Unbound ships: Unbound ships go for that pilot first, and the Allegiance tab tells you.
  - *Hoard sale*: Scrapheart's market 30% cheaper for 15 minutes.
  - *Open house* at the Rusty Tankard: new rumours pay 30% more for 15 minutes.
  - *Lie low* when the Brood hold six or more systems or the Ravager is badly hurt: Unbound wings turn up a third as often for 15 minutes.
  - *Ravager raid* on a battered power depot within three jumps.
  - Not built yet: ransoms and a lair spree (the lair spree needs Unbound Lairs, which don't exist yet). The "raiders lost to the Brood", "failed raids" and "bargains kept" successions were built on 6 Nov 2026 (see "Small items: as built").
- **Where you see it:** an Unbound row under the powers' leaders on the Allegiance tab (name, traits, whether it's flying or aboard the Ravager); a hunt job at every power's station (9,000 cr, its system shown if that power's sensors cover it); word of its whereabouts for 300 cr at Scrapheart.
- Everything moves credits between wallets and treasuries; no goods are made. **Test:** `dread.py` (roll, spawn, killed by you with the bounties and a Paranoid successor, aboard and sunk with the Ravager, events, hoard prices, the hunt job, the rumour, the ledger).

### When your base falls: capture or destroy (3 Nov 2026)
- **New file `184_fall.js`.** However a power breaks one of your Depots or Stations (assault ships, a siege, or guns alone), its leader chooses:
  - **Capture** (a Station 85%, a Depot 55% of the time to start with; +20 points for an Ambitious, Mercantile, Industrious or Opportunist leader, −15 for a Vengeful one, −30 if the base is away from the power's own space; a Ruthless leader always destroys). The base flies the power's flag at 75–90% hull with its buildings and modules and its store, less up to a quarter lost as debris in the fighting. A captured Station holds the system for that power. Your crews leave and your market orders lapse; your vault there stays yours. You're told, and the dock says it was captured from a contractor.
  - **Destroy:** Driftgate 1's raze (its stores spill and drift).
- **Taking it back:** break a captured base's hull yourself (or land assault ships on it) and it's yours again, with its store, at a third of its hull.
- **Lairs:** a power that wears one down impounds it (half the time to start with, the same leader leanings): the stash, less up to a quarter, goes into its stores and the Lair is shut. Otherwise it's destroyed and the stash drifts. An impounded Lair can't be taken back.
- The Brood and the Unbound always destroy. Goods only move, so the ledger stays exact.
- **Test:** `fall.py` (a Station captured with its building and store, holding the system for Varkesh, crews gone; taken back; destroyed; a Lair impounded; the ledger).

### The Black market tab: as built (3 Nov 2026)
- **New file `187_blackmarket.js`;** a sixth Company tab, **Black market**.
- **Contacts:** a freeport's fixers and a power's quiet buyers become your contacts when you dock there; the Rusty Tankard once you've been to Scrapheart.
- **Offers** from your contacts, each with its heat rating and the power whose heat it raises, its pay, and how far away it is:
  - **runs** (the fixers' and the Tankard's, from stages 9 and 12b), now priced at the destination's market rather than the goods' base value;
  - **contraband buys** (None): a fixer sells Riftstone, relics or Rift Shards from the freeport's stock at 85% of its price;
  - **quiet buyers** at a power's station pay over the odds for cash-only contraband (Heavy, +50%; Severe at a core, +75%);
  - **fences** at a power's station buy goods stolen from another power at 1.4× their value (Light with the power they were stolen from); the stolen tag goes with them.
  - Contacts post new buys and quiet buys on their own now and then; **Request work** asks the fixers, the quiet buyers or the Tankard for one now (once every 2 minutes).
- **Filter** by heat: All, None, Light, Heavy, Severe.
- **Assign a run** to:
  - **yourself:** loaded at once if you're docked at its source, otherwise your course is set there;
  - **one of your AI crews:** it flies the run abstractly (a minute plus 45 s a jump) if its hull's hold is big enough. The chance of being caught is 12%, 22% or 35% by rating, raised by your heat with that power and lowered for a Courier (×0.7) or Skiff (×0.85). If caught, that power seizes the goods and the heat lands on you; otherwise the goods reach the destination's market and you're paid. The crew drops its other orders while away;
  - **a Compact contractor:** you take a 25% broker's cut and nothing lands on you if they're caught.
- **Runs:** yours, your crews' and your contractors' in progress (which jump they're on, when they're due, your heat with the power at the other end) and the last results (paid or caught, and for what).
- Buys, quiet buys and fences are dealt in person: the button sets your course to the contact or deals when you're docked there.
- Goods only move (a run's load is counted in the ledger while it's under way). **Test:** `blackmarket.py`.

### Posting jobs to other pilots, with bidding: as built (3 Nov 2026)
- **New file `190_posted.js`;** the Post jobs tab gains **Jobs for other pilots**, below your crews. Four kinds, for any of your depots:
  - **Supply:** bring N of a good to the depot. The taker buys it at the nearest market that has it, at your expense, as far as your credits go.
  - **Haul:** sell N of a good from the depot's store at the nearest market that deals with you. The proceeds are yours.
  - **Mine:** cut N t of ore from the depot's system into its store.
  - **Guard:** stand guard over the depot for 20 minutes (its guns +50%).
- **The galactic mean** for a job is worked out live: the premium the powers' and the Compact's own jobs pay over their goods' value across the galaxy now, times the goods' value, scaled by the distance to the nearest market (Supply, Haul); by the tonnes (Mine); or by how many powers' homes are within three jumps and whether the Brood are next door (Guard).
- **Bids:** Low 75% (the floor), Medium 100%, Fast 140%; an exact figure can't go above 200%. The wait before an AI taker signs on is 3 minutes × (mean ÷ bid)²: Low about 5:20, Medium 3:00, Fast 1:32. The taker is a Compact contractor or a pilot of a power that deals with you, and does the job in 1.5 minutes plus 40 s a jump. The fee goes to the Compact or that power when it's done. Up to six jobs open at once; an open job can be withdrawn.
- **In multiplayer** another player can do an open Supply job first: it shows in their dock's Jobs list at your depot, and delivering pays them your bid pro rata.
- Depot spending shows on the Economy tab under "jobs". Goods only move. **Test:** `postjobs.py`.

### Your own brand: as built (3 Nov 2026)
- **New file `193_brand.js`;** a **Your brand** section on the Holdings tab once you have a Depot.
- **Company name:** you name your company there (24 characters; it starts as "<your name>'s Works"). Its colour is picked there too (built 6 Nov 2026, see "Small items: as built").
- **The trait, with points:** for each kind of part (machine gun, laser, missile, torpedo and charge launchers, mining laser, cargo module, scanner), each trait can be set from −3 to +3 steps. Strengths cost points and weaknesses pay them back, and each kind's points must net to zero (or to a bonus, which the Legend can give later). Steps:
  - damage ±4%, rounds ±8%, energy draw ∓5%, lock time ∓5%, cutting rate ±5%, hold ±3%, scanner reach ±10%, top speed ±1%;
  - one more or one fewer missile, torpedo or charge per launcher, at 2 points a step.
  - The first shape is free; reshaping costs 1,500 cr (to the Compact) and reshapes every part of your brand you have, fitted or stored. Renaming is free.
- **Built at your Depot's or Station's workshop,** a standard part comes out as your brand's ("Kestrel Works machine gun"), with your trait, and sells on your market like any maker's. A Lair's workshop and other stations' still build standard parts. Fitted, a brand part works through the makers' trait code (stage 7), so a brand is a shape and not a free gain.
- **Items:** four fixed brand slots per galaxy (one for each pilot), `bp<N>_<kind>`, with the standard part's recipe, so the ledger is untouched. Their name and trait are read live from `S.brands`.
- **Test:** `brand.py`.

### The strategic map zooms in; escort and patrol orders (3 Nov 2026)
- **New file `196_zoom.js`.** The galaxy map (M) **zooms into the selected system**: the whole map becomes its sector view, live when the system is loaded and from your intel otherwise. Your capitals, your crews, you, any leader or the Dread Pirate there, and the station are named. Zoom in with the side panel's **Zoom in** button, a double click on a system or the mouse wheel. Zoom out the same way, or with the **◀ Galaxy** box.
- **Two new orders for your capital ships**, under Patrols and escorts in the side panel:
  - **Patrol:** it sweeps the selected system and its neighbours (not the powers' home systems, the freeports or the Wrack), two minutes in each, round and round.
  - **Escort me:** it follows you from system to system (in multiplayer, whoever gave the order).
  - Guard here and Come here clear either.
- **Fix:** a contractor's capitals now take their owner's own yard as their base. The base lookup assumed a sworn pilot, and an unsworn pilot's capital broke the capital tick.
- **Test:** `zoom.py`.

### The smaller items (3 Nov 2026)
- **New file `199_small.js`.**
- **Beacon rigs and limpet racks are fitted parts** (utility slots, scout hulls only, built at any workshop, stocked at the freeports and at Ostrova's core).
  - A beacon rig holds one beacon device a grade, and a limpet rack one limpet a grade. Both are restocked whenever you dock.
  - With no rig you can't flip beacons, and with no rack you carry no limpets.
  - Scouts get a third utility slot and the Advanced Scout a fourth. A new pilot's Scout comes with a scanner, a rig and a rack; an Advanced Scout adds a landing kit.
- **Comets and derelicts sold as intel to the Compact:**
  - Fly within 2.5 km of one (3.5 km with a scanner) to log it.
  - Sell the find at any freeport while it lasts, from the dock's Jobs list. A comet pays 3 cr a tonne of its ore (at least 150); a derelict pays a fifth of its cargo's value (at least 120).
  - You can still work it yourself.
- **Embargo contraband by origin:**
  - Goods bought at a power's market carry its origin, a tag like the stolen tag that shrinks as the goods leave your hold and vault.
  - While two powers have an embargo running, each one's goods are contraband in the other's space: Heavy heat (30) if a scan finds them.
- **The Rift Shard as a wild card:**
  - At a workshop, a Rift Shard stands in for one missing component of a recipe. The rift pulls that component's makings out of the outer drift, so it only works while the drift holds them, and the shard's Riftstone goes into the drift; the ledger stays exact.
  - Fed into a part's upgrade (Loadout → Rift Shards), it leaves the part a random trait: a strength 65% of the time (one or two steps of the brand table), a one-step weakness otherwise. Taking the part out or changing hulls loses the trait.
- **Tests:** `smallitems.py`. `intel.py` and `limpet.py` now fit a rig and a rack to their scouts.

### Proposal: the graphical market, the Loadout screen and the Hangar (mockups, 3 Nov 2026, being reviewed)
Three new screens on the "Driftgate Beyond screens" canvas (https://claude.ai/artifact/J1zRwXEc74WSmS59L2fjbP), bottom row. They replace the parked graphical-market sketch.
- **Docked · Trade (graphical market).** Tiles grouped as Ore, Components, Weapons, Utility parts and Payload, with a filter for each.
  - Each tile has an icon, the price, a stock meter, and a ▲ (wanted here) or ▼ (glut) mark. Your hold shows as a coloured bar.
  - Picking a tile opens a detail panel: buy, sell and galaxy-average prices, a 30-minute price graph, a quantity slider with Buy and Sell totals, and the best places to sell from your scans.
  - **Icons by kind (user, 3 Nov):** ore a hexagon, components a square, weapons a dart, utility parts a plus, missiles a rocket, charges an octagon.
  - **Colours (user, 3 Nov):**
    - Ores keep their colours.
    - Components take the colour of the ore they use most (by raw units: Alloy Plate and Crystal Lattice Ferrite tan; Conduit, Flux Coil, Depot Frame and Calibration Matrix Cuprite copper).
    - Weapons are reds, utility parts cyans, and payload magentas.
    - Open question: count by value instead, which would make Crystal Lattice and Resonance Core Xenocrystal violet and Flux Coil Iridium blue.
- **Docked · Ship → Loadout.** A top-down schematic of the hull with every weapon and utility slot labelled, its part and its grade as pips. Clicking a slot shows:
  - its trait (a maker's, your brand's, or a Rift Shard's);
  - the next upgrade, with component chips in red where you're short, the fee, and Upgrade or Upgrade with a Rift Shard;
  - Take out → hangar or hold;
  - Fit instead: parts that fit, tagged with where they are (hangar, hold, or the market with its price).

  **Systems** (Drive, Reactor, Shield, Armour) are clickable too, and show:
  - the tier and what the next one gives (e.g. top speed 236 → 262 m/s);
  - the components it needs, with what you have;
  - a "Missing:" line;
  - Upgrade, greyed out until you have everything;
  - Buy what's missing, with its total, linking to the market.
- **Docked · Ship → Hangar** (the per-station Vault, renamed and given a sub-tab). It holds your cargo and the ships you aren't flying, and has three columns:
  - **Hangar:** berthed ships as cards (class, slots fitted, tonnes aboard, hull %) above the cargo list;
  - **Hold:** with a capacity bar;
  - **Ship:** the slots of the ship you're flying.

  What you can do there:
  - Move 1, 10 or all between hangar and hold.
  - **Fit to ship** puts a part in a slot and sends whatever was there to the hangar.
  - Taking a part out returns its upgrade components with it.
  - **Fly this ship** swaps ships: each keeps its own parts and hold, and the one you were flying is berthed.
  - **Sell hull** takes the parts and hold off into the hangar first.
  - Free hulls are never berthed.
  - Proposal: 2 berths at a freeport or a power's station, more at your own Depot or Station with its hangar building.

### War check after the 3 Nov features (neutral leaders, 600 galaxies, 16 h)
Varkesh 28%, Brood 24%, Ostrova 24%, Halcyon 23%, nobody 1%. Before these features it was Ostrova 28, Halcyon 27, Varkesh 24, Brood 20. The spread is a little wider than run-to-run noise (about ±2 to 3 points); the Brood are 4 points over the 20% target. No retune yet.
- **Retune (user, 3 Nov):** ease Varkesh's edge in unwatched battles a little: `FACTIONS.varkesh.tough` 1.14 → 1.10. War check (neutral leaders, 600 galaxies, 16 h): Halcyon 30%, Ostrova 25%, Varkesh 23%, Brood 21%, nobody 1%. Varkesh fell 5 points and the Brood 3; Halcyon rose 7, more than the change explains on its own, so part of that is run-to-run noise.
- **Second step (user, 3 Nov):** split the difference: `tough` 1.12, and cut Halcyon's Trade Charter if Halcyon stays high. War check (neutral leaders, 600 galaxies, 16 h): **Ostrova 26%, Varkesh 26%, Halcyon 25%, Brood 23%, nobody 1%**. The three powers are level, so the Trade Charter stays as it is. The Brood are 3 points over their 20%, near the edge of run-to-run noise.

### Proposal: the minimal pass over every screen (mockups, 3 Nov 2026, being reviewed)
The canvas's "Minimal pass" rows hold a minimal version of every screen; the originals stay beside them.
- **Screens:** title, Company (Allegiance, Holdings, Economy, Jobs, Black market), docked (Jobs, Trade, Ship → Loadout, Ship → Hangar), and the sector map.
- **The pattern:**
  - a quiet list on the left (icon, name, one status as a dot and a word, one number);
  - everything else for the picked row in a detail panel on the right;
  - no boxes, one amber button per screen, secondary actions as text links;
  - alert lines only when something needs you;
  - levels as pips, forms as numbered steps;
  - a slim header (company or station, credits, rating or hold, upkeep).
- **Tabs merged:** the Company screen's Post jobs and Faction jobs become one Jobs tab (All · Your pilots · Posted out · Faction jobs); the Ship tab's Systems sub-tab folds into Loadout.
- **Checked against the originals:** each one's buttons, inputs and readouts were listed and placed in the minimal version.
- **Kind icons for jobs:** mine is an ore hexagon, haul a component square, guard a shield, intel a triangle, hunt a dart.
- **User review (3 Nov):**
  - Loadout and Hangar keep their original (fuller) layouts; their minimal versions were dropped.
  - Title screen: the order is Callsign, Legend (collapsed), Freeport and Ship (both expanded). On the right, a picture of the chosen freeport with the chosen ship; in the game these are the live 3D models.

### Screens pass: as built, part 1 (3 Nov 2026)
- **Goods icons and colours** (`202_icons.js`): every good in the dock's lists, chips and swatches carries the agreed shape and colour, through `gIcon(k)`.
  - Components take the colour of the most valuable ore in them.
  - Weapons are reds, utility parts yellows, payload magentas, cash-only contraband a violet diamond.
- **The Hangar** (`205_hangar.js`): the Vault is called the Hangar everywhere it shows, and one Ship → Hangar sub-tab holds both:
  - **ships berthed here:** Fly this ship, Sell, upgrade while berthed, and berth the one you're flying;
  - your cargo (store and load);
  - ships berthed elsewhere;
  - your other hangars, with **Ship here**.

  The rules:
  - Berths are per station: 2 at a freeport or a power's station; at your own Depot, one more per hangar module; at your own Station, two more with a hangar building.
  - Old saves' berthed ships are placed where you next dock.
  - Contractors can use Ship here: a Compact freighter (`haulSend('neutral', …)`) brings up to 120 t for 60 cr + 2 cr a tonne a jump, and can be raided.
- **Loadout** (`208_loadout2.js`): Ship → Loadout (was Systems) is the agreed screen. It shows:
  - a top-down schematic (fighter, miner or hauler outline) with every weapon and utility slot around it, each showing its part icon, name and grade pips;
  - the systems strip below, with pips and Aurora ✦;
  - Rearm and the payload counts.

  Picking a part opens its panel:
  - the trait (including a Rift Shard's);
  - the next upgrade, with chips showing what you have, a "Missing:" line and the fee;
  - Upgrade and With a Rift Shard;
  - Buy what's missing (to the market);
  - Take out;
  - every part that fits, with where it is or its price ("Fit" / "Buy & fit").

  Picking a system shows its full old Systems row (grade, components, fee, To Grade, Attune, variants) and the upgrade note. The Shipyard tab's old loadout block is gone, since it lives here now.
- **Graphical market** (`211_market2.js`): Trade → Market shows the agreed design:
  - tiles in groups (Ore, Components, Weapons, Utility parts, Payload), with a filter for each;
  - each tile has an icon, the buy price, a ▲ / ▼ mark, a stock meter, the stock and what you hold;
  - your hold as a coloured bar.

  Picking a tile opens the detail panel:
  - buy, sell and galaxy-average prices (the average from your scans);
  - the price here as you've watched it (one reading a minute while docked);
  - a quantity slider, Buy and Sell;
  - Fill hold, Sell all, Store all and Load to hold;
  - the best places to sell, from your scans.

  "Table" switches back to the old list, with every button it had. Claim Beacons, where sold, also have their own line under the tiles (Buy 1, Load, the hull fix).. The makers' works and salvage sales stay underneath.

### Screens pass: as built, part 2: the Company screen (3 Nov 2026)
- **Files:** `217_company2.js` (the header and Holdings), `220_company3.js` (Allegiance, Economy, Jobs, Black market). CSS `.co*` in `page.html`.
- **Every tab is a list on the left and the picked row's detail on the right**, with a few views across the top. **Full view** on every tab shows the old screen with everything on it, so no control is lost (checked against the old screens).
- **Header:** the company's name (your brand's, or your faction's once declared), then credits · Rating · upkeep an hour · bases. The tab once called Post jobs is now **Jobs**.
- **Holdings:**
  - Alert lines appear only when they apply: you can declare a faction; a base is under a strike, with **Send a guard**. Send a guard sets one of that depot's crews to guarding, or, if it has none, posts a Guard job at Medium pay.
  - The rows show your Stations, Depots and Lairs: icon, name, kind and level, level pips, and one status (holds the system, market open, under threat, damaged, hidden, found).
  - The footer shows systems held, AI pilots, capitals, + Build a Lair here (or why not), and + Build a Depot here.
  - The detail panel holds a base's controls:
    - **Lair:** To level 2, Upgrade to a Depot.
    - **Depot:** modules, Upgrade to a Station with cost chips.
    - **Station:** the five building plots, the next building with cost chips and a button per building, capital ships (Escort, Destroyer, Carrier) with their slips.
    - Links go to Economy (with that base picked) and to Jobs.
  - Your brand stays underneath.
- **Allegiance:**
  - Rating (with what it opens), your faction, the declare banner and proposals (Accept / Pay, Decline / Refuse) sit on top.
  - Views: **Your standing** (the three powers, the Compact and the Unbound: band, bar, leader, heat if not Cool), **Between the powers** (the grid; pick a pair), **Chronicle**.
  - A power's detail shows: what your standing opens, the next band up and down, heat, its leader (traits, where it is), its perks, its relations with the other two, and **what moved the picked pair** (the last entries of the relations log).
  - The Unbound's detail shows the Dread Pirate, its traits, its bounty on you and its kills.
- **Economy:**
  - Views: Hour or 3 hours.
  - Rows: the company and each base, with net, a spark of the period in twelve steps, the trend against the period before, and the latest reason. A line flags the worst losing base.
  - Detail: the lines (sales, wages, running costs and so on), the latest five entries, and **your market at that base** (Sell / Buy / Off per good, as before).
  - The mockup's company credit history and goods-used panel aren't built: the game keeps no such record yet.
- **Jobs:**
  - Views: All, Your pilots (each crew: job, base, wage), Posted out (each posted job: state, fee).
  - **+ Hire a pilot** opens a form: base, then hull with price.
  - **+ Post a job** opens a form: What, Where (which depot), the good and amount, Pay (Low, Medium, Fast with fee and wait), Post.
  - A crew's detail has its job (Mining, Hauling, Guarding, Idle) and Let go. A posted job's detail has its status, fee and Withdraw.
  - The mockup's "Faction jobs" view isn't here: the powers' jobs stay on the docked Jobs board, since they're offered at a station.
- **Black market:**
  - Your heat with each power sits on top.
  - Views: Offers and Runs, with a heat filter and **+ Request work** (fixers, quiet buyers, the Tankard once met).
  - An offer's detail: heat if caught (and with whom), pay, from and to, then **who runs it**: you, each crew with its hold and its chance of being caught, or a Compact contractor (your 25% cut). Deals show Buy, Sell or Set course.
  - A run's detail: its progress or result, and the pay.
- **Phone width:** the Company sheet fits the screen; its tabs scroll sideways, and the list sits above the detail.
- **Tests:** `company2.py` is new. `blackmarket.py`, `declare.py` and `stations.py` read the new screens.

### Screens pass: the docked Jobs board (3 Nov 2026)
- **File:** `223_jobs2.js`. It shows the same jobs, filters, sort and buttons as before, drawn quietly.
- **Filters and sort:** the kinds are words with counts (All, Haul, Mine, Fight, Scout), with "Sort: Pay ▾" (or Distance) beside them.
- **Each row:** an icon for its kind (square haul, hexagon mine, dart fight, triangle scout, shield campaign) in the issuer's colour; the title; the issuer and the job's line; where (with ✓ yours); and the pay.
- **The panel:**
  - kind and where, the title;
  - who issues it and your standing with them;
  - Where, Pays, Paid by;
  - the job's own notes and buttons.
- **At a freeport,** a line says whose jobs you can't see because your standing is too low.
- **What stays:** the intel bar above and the convoy section below.
- **Tests:** `jobs.py`, `ship.py` and `hull_tags.py` read the new classes (`.jrow2`, `.jdet2`).

### Screens pass: the map's side panel (3 Nov 2026)
- **File:** `226_mapside.js`.
- **For the picked system, on top:**
  - its name (live or from intel), Zoom in ▸ / ◀ Galaxy;
  - who holds it, its station and your base there, and how far it is;
  - Set course / Clear course;
  - a threat line when a strike is coming. On your base, **Guards intercept** sets that base's crews to guarding (or posts a Guard job).
- **Your forces:** your crews based in this system and all your capitals, each with a tick box and its status (mining, hauling, guarding; here, on its way, N jumps away, patrolling, escorting).
- **Orders for the ticked forces:**
  - crews: Mine here, Haul home, Guard the depot, Idle;
  - capitals: Come here, Guard here, Patrol around here, Escort me.
- **What stays:** the sector picture (hidden while the map itself is zoomed in). Everything the panel showed before is under **More ▾**: galaxy control, operations, the capital fleet, vaults, recent news, pilots online, New pilot.
- The mockup's "Move to…" (click the map to place a crew) isn't built: crews don't take map positions.

### Screens pass: the title screen (3 Nov 2026)
- **File:** `229_start2.js`. The layout has two columns, built from the existing sheet, so every id, card and button is unchanged.
- **Left column:** the title, then the steps:
  1. Callsign.
  2. **Legend**, collapsed. Its header shows your level and start package; open, it shows the perk choices (the next locked level shown greyed), the medium-hull choice, any Conqueror's spoils, and a link to the Leaderboard.
  3. Freeport, 4 Role and 5 Ship, open. Each header shows what's picked and folds its cards away.

  Play with friends and the controls line follow.
- **Right column:** a picture of the freeport and the ship you picked, drawn by the start screen's small renderer from their real models, with their names underneath. The freeports share one station model, so the station looks the same for each; the ship changes with the design line.
- On narrow screens the picture is hidden.
- **The picture moves (user, 7 Nov 2026):** the station turns slowly (its ring a little faster) and the ship sways and bobs, about 30 frames a second while the title screen is up, fewer on a slow machine (a frame never takes more than a third of the time), and still for anyone who asks their system for reduced motion.
- **Ship offers only the hulls you can start in** (user, 3 Nov). You never start with credits, so the hulls you'd have to buy (with their prices) are no longer listed: each role shows its starter hull, and the Unbound their two. The Legend medium-hull perk still swaps in its hull at launch.

### The developer panel without a faction (Ctrl+Alt+D, 3 Nov 2026)
- **New file `214_dev.js`.**
- Every power can now be picked as the enemy side, along with the Unbound and the Brood.
- The friendly heavy bomber flies as yours, and "Vault" reads Hangar.
- **A new Beyond section:**
  - standing +25 or −25 with a chosen power or the Compact;
  - Contractor Rating +1;
  - clear heat, or heat +40 with every power;
  - Lair, Depot, Station and building kits (into your hangar when docked, your hold in flight);
  - an AI crew at your depot;
  - Rift Shards and contraband;
  - the Dread Pirate spawned in this system;
  - Scrapheart knocked out;
  - ten minutes of the galaxy run forward.
- Anything that makes goods moves the ledger baseline, and guests' requests run on the host.
- **Test:** `dev_powers.py`.

### Your base's fees (agreed 3 Nov 2026)
- **The user's choices:** you set your own fees at a Depot or Station you own: **market prices, a services fee and a docking fee**. Each is a stepper between a minimum and a maximum, and all of them **start at the galaxy default**. Fees change **traffic only**: how many traders and pilots come, never your standing. No transit toll.
- **The settings, per base:**

  | Fee | Range | Default | Who pays it |
  |---|---|---|---|
  | Your sell price | 80–130% of the market price | 100% | the powers' traders buying from you |
  | Your buy offer | 80–120% of the market price | 100% | you, to the traders selling to you |
  | Services | 50–200% of the standard rate | 100% | visiting pilots who repair and rearm |
  | Docking | 0–100 cr a visit | 0 cr | every trader and visiting pilot, as they dock |

- **How traffic answers:**
  - **Traders** (the powers that deal with you, every minute or so):
    - visits fall 7% for every 10 cr of docking fee (0 cr: as now; 100 cr: under a third as often). At about 25 cr the fee's income makes up for the trade it turns away; above that it pays only when your store is thin;
    - each visit's lot shrinks 22% per 10% of price above the default (130%: about a third), and grows the same below it, up to 1.4 times;
    - your buy offer works the other way round;
    - each visit pays the docking fee from its power's treasury.
  - **Visiting pilots** (new): Compact contractors and the pilots of the powers that deal with you stop now and then to repair and rearm, about six an hour at the defaults (a Station draws half as many again). Each pays 60–180 cr of services (scaled by your services fee) and the docking fee, from the Compact's or its power's treasury.
    - Every 10% of services fee above the default sends 8% fewer of them, down to a fifth at 200%; every 10% below draws 8% more, up to 1.4 times at 50%.
    - The docking fee thins them as it does traders.
  - **Takers for the jobs you post** at that base wait longer the higher its docking fee (twice as long at 100 cr).
  - The trade-off: steep prices earn more on each unit but sell far fewer, so they suit a base with little to sell. Cheap prices move a big store fast.
- **Where it shows:**
  - **Holdings,** in a base's detail: **Fees**, with − and + for each fee, its default, and what it does to traffic now ("traders: about 40 visits an hour, 60 at the defaults").
  - **Economy,** with lines for docking and services income.
  - **The map's side panel** shows any contractor base's fees.
- **Ledger:** only credits move: from the powers' and the Compact's treasuries to you, as trade already does.
- **Not yet:** other players docking at your base in multiplayer. A visitor's view of someone else's base (its market at the owner's prices, repairs at the owner's services fee, the docking fee as you dock) doesn't exist yet; until it does, the fees reach other players only through the AI traffic above.

### The cargo scanner (agreed 3 Nov 2026)
- **The user's choices:**
  - Every Unbound hull has one built in; anyone else fits it as a utility part.
  - The reading is rough at once and exact once the scan completes.
  - The scanned ship notices, with consequences.
- **The part:** Cargo scanner (`pt_cscan`), made from a Copper Wire and a Flux Coil. Every freeport stocks three in a new galaxy and Scrapheart three.
  - **Unbound hulls** scan at grade 1 without it, or at the fitted part's grade if better.
  - **Range:** 1,200 m, plus 150 m a grade.
  - **Scan time:** 4 s, half a second less a grade (at least 2 s).
- **Using it:** target a ship within range; the scan runs while you hold it in range (moving out pauses it, a new target starts again).
  - **At once:** the kinds of goods (ore, components, parts, payload, contraband), roughly how many tonnes, and roughly what they're worth.
  - **When the scan completes:** the exact manifest, each good with its icon and tonnes, and its value.
  - Both show in the target panel.
  - **What it reads:** a freighter's or trader's hold, a capital's store, a pilot's hold.
  - **Hidden cargo containers** keep their share out of every reading (the contraband first), as they do from customs.
  - Each ship's reading stays with it while it's in the system.
- **Noticing:**
  - **Pilots** (other players) are warned that someone is scanning their cargo.
  - **AI freighters, traders and miners** notice half the time; one that notices breaks off and runs at full burn.
  - **Heat:** completing a scan of a power's ship inside that power's own space adds a little heat with it (+6). Elsewhere scanning is nobody's business.
- **Not yet:** guests in multiplayer, whose game doesn't hold other ships' cargo; their scanner shows nothing until the host relays readings.

### The three freeports, told apart (3 Nov 2026)
- **The user's ask:** a slightly altered station for each freeport, some distinction but not much.
- All three keep the approved freeport design (`freeport(v)` in `tools/previews/faction_stations.py`, `FREEPORT_V`):
  - **Mirrorwater:** the approved design as it was: four docking arms.
  - **Coldwater Drift:** three longer docking arms, and a lit ring round its waist on three spokes.
  - **Ember Wake:** four arms swept down like a crown, and a short beacon mast above the upper welcome gate.
- **Models:** `by_freeport`, `by_freeport_cw` and `by_freeport_ew`, chosen by the station's system (`FP_MDL` in `172_models.js`). All three are the same overall size.
- **Docking ports:** each freeport's ports are now set at the heads of its docking arms (`PTS` in `build_models.py`), not found from the silhouette. So Coldwater has three ports.
- **The title screen's picture** now shows the real freeport model for the picked port (it showed the generic station before).

### The galaxy map's names, readable (3 Nov 2026)
- **The user's report:** names on the galaxy map overlapped or were hidden under other systems.
- **Room for every system:** systems that sat too close are eased apart on the map (`mapSpread`). Each pair keeps both radii plus a gap clear, and each system stays near its old place, with the same gates. Clicks, routes and overlays all use the same positions (`mapXY`).
- **Names drawn last, each placed where it fits** (`mapLabels`):
  - The candidate spots are below its system, above, right, left, then the diagonals. A name takes the first spot that clears every system and every name already placed, and sits nearer its own system than any other.
  - Each name is drawn over a dark halo, so gate lines and rings don't cut through it.
  - If no spot near its system is free, the name goes a little further out with a thin line to its system.
  - A freeport's "FREEPORT" tag sits on the line above its name.
- **Smaller windows:** systems and names scale down with the map, to about two thirds of their size at most.

### Claim Beacons are fitted parts (3 Nov 2026)
- **The user's report:**
  - You couldn't equip or buy a power's Claim Beacon: the new Market tiles had dropped the "Claim Beacons" section.
  - Asked for: (a) a beacon takes a utility slot; (b) you fit it on the Loadout screen; (c) you buy a specific power's beacon, in its colour.
- **As built** (`238_claimfit.js`):
  - **The beacon is a utility part:** a power's Claim Beacon (Halcyon, Varkesh, Ostrova) carries that power's colour on the utility icon. It fits fighters and bombers only (as before), it has no grades, and it claims only while fitted (in a hold it's just cargo).
  - **Fitting:** on the Loadout, pick a utility slot. Its "Fit instead" list offers the beacons you have, and "Buy & fit" for each power this station sells beacons for (every power at a freeport, its own at a power's station), at 450 cr.
  - **Claiming:** hold a fitted beacon in an unclaimed or breached outpost's ring (as before). The claim uses the beacon up and leaves the slot empty: fit your landing kit back.
  - **Buying:** the Market's tiles list the Claim Beacons sold here, one per power, with what you have and which is fitted. The job board's claim jobs say to fit one.
- **Tests:** `claimfit.py`.

### Docking ports you can see (3 Nov 2026)
- **The user's report:** the docking ports on stations and depots weren't obvious.
- **In flight** (`241_ports.js`), within 4 km of a station, depot or outpost, every docking port is marked:
  - a ring on the port, with a pulse spreading out from it;
  - a line of approach lights running out from the port the way you come in, chasing inward;
  - **green** where you may dock, **red** where you're refused.
- **The port nearest you is labelled:** DOCK and its distance, then "DOCK · PRESS E" once you're in range, or NO DOCKING.
- A base without arm ports (you set down over its hangar) shows one port above it.
- The marks fade in over the last 800 m of that 4 km and hide while you're docking.

### The free Light Miner's fit (3 Nov 2026)
- **The user's ask:** free miners start with a mining laser, not a combat weapon.
- The Light Miner (Wren, Pick, Glim) now comes with a **mining laser and its charge launcher** (`HULL_SLOTS.skiff`). The machine gun is gone.
- A new pilot's mining tool is the laser, so F works the ring of a targeted rock at once; switch to charges as before.
- It has no combat weapon now, so its guard drones do the fighting. A gun can be fitted in either slot on the Loadout.
- Pilots who already fly one keep their current fit.

### The mining laser, made to work in play (3 Nov 2026)
- **The user's report:** the mining laser didn't seem to work.
- **What was wrong:** it did cut, but only when the beam sat on the rock's thin ring, which you rarely see from range. Even then it took six seconds a tonne on a Light Miner, and it said nothing while it worked.
- **The fixes** (`244_mlaser.js`):
  - **The beam finds the ring:** when the beam strikes the rock off the ring and the nearest ring point facing you is within 25 degrees of your nose and in range (380 m), it swings onto the ring and cuts there. Aiming at the rock is enough.
  - **About twice as fast:** a tonne every three seconds on a Light Miner (Medium 2 s, Heavy 1.5 s).
  - **On screen:** a ring at the beam's spot fills as the next tonne comes free, with "CUTTING CUPRITE · 84 t LEFT", and each tonne that lands is called out with your hold ("+1 t Cuprite · hold 12 / 30 t").
  - **Instructions:** the rock's target panel explains the laser when it's your tool (or that the ring is broken). The key hint reads "hold: cut the ring".
- Charges are unchanged: faster and riskier, and a blast still breaks a rock's ring for good.

### Charges aim with the standard sight (3 Nov 2026)
- **The user's ask:** the charge launcher should use the standard gun or laser sight for aiming, not a third reticle in an odd place.
- **Why it sat oddly:** the old reticle was drawn where the charge would land on the rock, close in. Seen from the chase camera above and behind the ship, that point sits well below the sight, which is drawn 900 m out along the nose.
- **Now:**
  - Charges aim with the standard sight. A charge flies from the launcher to the point on the targeted rock under the sight, where the camera's line through the sight meets the rock. So it lands where the sight shows (in a check, 4 m from the aim point).
  - The separate charge reticle and its flight line are gone. The standard sight takes the charge's colour (green on a fault point, amber near one, red off, grey out of range) and its label underneath ("ON POINT · FIRE (F)", "OFF · 33 M", "OUT OF RANGE", "MISSES THE ROCK").
  - Without a rock under the sight, a charge flies along the nose as before.
- **In multiplayer,** a guest sends its aim point with the shot, and the host fires the charge at it.
- **Unchanged:** the fault-point rings on the rock and the dashed line to the nearest one.

### The mining training course (3 Nov 2026)
- **The user's ask:** fix the mining training course.
- **The cause:** the course itself completes in play. Its test was stuck at "Back to the freeport": it put the ship back beside the station every quarter second, even while the docking run was under way, and gave the slow headless browser only ten seconds to dock. The test now leaves the docking run alone and allows it thirty seconds. All 13 steps pass, and the ledger is exact.
- **Two lessons now match today's changes:**
  - **The laser:** point at the rock and hold F; the beam finds the ring, and its spot fills as each tonne comes free.
  - **Charges:** put the sight on a fault point until it turns green and reads ON POINT.

### The mining laser: one beam, and a reward for precision (3 Nov 2026)
- **The user's report:** the scoop beam showed at the same time as the mining laser. Also asked for a faster yield when the laser is held on the ring.
- **One beam:** the laser no longer marks the rock as being scooped (`p.mlRock` in place of `p.mining`), so the old drill/scoop beam isn't drawn beside it. The scoop beam still shows when you scoop chunks and clouds.
- **Precision pays:**
  - Held right on the ring yourself, the laser cuts **twice as fast**: "ON THE RING · ×2", about 0.7 t a second on a Light Miner.
  - Swung onto the ring by the beam's 25° help, it cuts at the base rate ("CUTTING").
  - In a check of 20 seconds each: 13 t on the ring, 6 t assisted.

### Market detail: "Galaxy" is the sell average (3 Nov 2026)
- **The user's question:** is the galaxy average a buy or a sell price?
- **The answer:** it's the **sell** price, the average of what the stations you've scanned would pay you. The label now reads **Galaxy sell**, with a tooltip saying so.
- The sparkline is this station's sell price while you've watched it, and its caption now says so.

### Claim Beacons say they're single use (3 Nov 2026)
- **The user's ask:** note that a Claim Beacon is a single-use item.
- Everywhere it's described, it now reads **Single use (ammo: 1)**: the part's description and trait line on the Loadout, the Buy & fit rows, and the Market's beacon tiles and their heading.

### Every item has a maker (3 Nov 2026)
- **The user's ask:** every item except ore and parts you craft yourself should be tied to a corporation.
- **The user's choices:**
  - Markets sell only corporations' parts. *Superseded: see "Standard parts and systems at every station" (9 Nov 2026).*
  - Components and payload carry a made-by label, with no traits.
- **As built** (`247_corps.js`):
  - **Parts:**
    - Each power's core station and each freeport sells only its two makers' parts.
    - Each maker now has a **plain line** (no trait, "standard") beside its trait parts, for every slot it covers.
    - A slot no local maker covered goes to one of them: weapons and mining tools to the arms maker, utility parts to the other. Every slot is covered at every maker's market.
    - The lines: Halcyon (Corvane Yards, Brightline Emitters), Varkesh (Hold Foundry, Marchgun Ordnance), Ostrova (Spirewright, Archive Dynamics), Mirrorwater (Quicksilver Hullworks, Mirrorwater Arms), Coldwater (Coldwater Prospecting, Coldwater Refit), Ember Wake (Ember Wake Drives, Wakefire Munitions).
    - The works build the whole line, plain parts included.
    - Standard parts already on those markets became the local makers' plain parts (same recipe, so the ledger is unchanged; done once for existing galaxies).
    - The unbranded standard part now only comes from a workshop ("Unbranded: built in a workshop, by you or another pilot"). Your own brand's parts stay yours.
  - **Components and payload:** the Market's detail shows who makes them, a power's or freeport's first maker for components and its second for payload ("Made by Quicksilver Hullworks · here"), with the maker in the tile's tooltip. They stay one item each in the economy.
- **Left out:** ore, contraband, Scrapheart's salvage, and your own depots' and stations' markets (your own brand covers those).
- **Tests:** `corps.py`.

### Claim messages and the Ship tab (3 Nov 2026)
- **The user's report:** an outpost's ring said you needed a Claim Beacon in your hold, with one fitted on the Loadout.
- **The fix:** the ring's messages now match fitted beacons (`cbWhy`):
  - a beacon in the hold but not fitted: fit it on the Loadout;
  - a fitted beacon on a hull that can't carry one: fighters and bombers only;
  - a fitted beacon for the power that already holds the outpost: it's already theirs;
  - no beacon at all: buy one and fit it.
- **The Ship tab opens on the Loadout** (user, 3 Nov). Loadout leads the Ship group (Loadout, Shipyard, Hangar, Refits), and the Ship tab always opens there, whatever sub-tab you used last.

### Docking ports get their art; turrets keep off them (3 Nov 2026)
- **The user's report:** docking ports needed their art, and a docking at Ember Wake seemed to go into a turret.
- **Art** (`241_ports.js`): every port of a station, depot or outpost now has a docking collar in the world:
  - a hull-grey ring with a dark lip;
  - a green lit ring inside it;
  - four amber guide lights round it;
  - two lines of green approach lights running 70 m out from it.

  It's tinted red where you may not dock. The flight markers stay as well.
- **Turrets:** a station's turrets went on the outermost hull point in each turret's direction, which on the freeports is often a docking arm's head. They now take the outermost point at least 38% of the station's size (and never under 55 m) away from every port, so no turret sits on or beside a docking port. Measured nearest turret to any port: depots 55–64 m, cores 65–74 m, freeports 80 m, Scrapheart 95 m.

### A lived-in market at launch (3 Nov 2026)
- **The user's ask:** randomize the markets at the start of a galaxy, so that parts from various makers are spread around. Local makers should have more; you don't need one piece from every maker at each station, just a good random selection.
- **As built:** each new galaxy's markets get a random selection of makers' parts in place of one of everything.
  - A lot is from the local makers three times in four, and local lots are bigger (1–3, against 1–2 for imports). Other makers' parts turn up as imports.
  - **Lots:** freeports get 8 to 12, the powers' core stations 7 to 10, and their other stations (which sold no parts before) 2 to 4.
  - A freeport or core station always has at least one gun, laser, missile launcher, landing kit and cargo module.
  - In a sample galaxy: freeports had 10–11 kinds from 3–4 makers; cores 8–9 kinds from 4–6 makers; other power stations 2–3 kinds.
- **Over time:** the makers' works restock their own lines as before, so a station's local range fills out as the galaxy runs.
- Existing galaxies keep their markets.

### The leaders' news box (3 Nov 2026)
- **The user's ask:** a news report on top of the ticker showing each faction leader's latest position or declaration, keeping up to three before they fade.
- **What goes in** (`250_news.js`, a wrapper on the chronicle):
  - every chronicle line a leader speaks, which opens with their title and name: border demands, embargoes, trade pacts, aid, alliance offers and refusals, reprisals, declarations of war, ceasefire offers, betrayals;
  - the galaxy's big turns: alliances, ceasefires, successions;
  - the Dread Pirate's fortunes (shot down, taking the hat), under the Unbound.
  - Relations simply drifting between bands ("now Cool") and a power ignoring a demand stay in the Recent ticker only.
- **The box** (`#hNews`, above Recent): titled News, newest first, at most three items. Each has its faction's colour on the left, the faction and the speaker's title and name in small capitals above, and the declaration under it (two lines at most; the big turns in bold).
- **Fading:** each item stays three minutes of game time and fades over its last thirty seconds; a fourth pushes the oldest out. The box hides when empty.
- It shows every power's news whoever you serve: it's galactic news, not your own channel. The host keeps it in the state (`S.news`), so guests see the same box. On a phone it shows the newest two.
- **Out of Recent (user, 3 Nov 2026):** whatever goes into the box no longer also goes into the Recent ticker; relations drifting between bands and a power ignoring a demand stay in Recent.
- **The Dread Pirate's announcements** (the ☠ lines: taking the hat, going down, flying again, a raiding season, tribute, a bounty on a contractor, a hoard sale, an open house, lying low, the Ravager sailing) now go into the box under the Unbound and the Dread Pirate's name, instead of Recent. The big ones (taking the hat, going down, shot dead) are in bold. The chronicle's shorter copy of the same event is left out of the box, so nothing shows twice. Guests see them in the box as they see the rest.
- **Test:** `news.py` (in the quick suite).

### Comms: Jobs here (designed and built 3 Nov 2026)
- **The user's question:** can Comms show the missions in the sector you're in? For example an escort job if you fly a fighter, or an ore request if you fly a miner.
- **What Comms does today:**
  - The Command page (I) offers escort me, guard me, build, distress and your capital ship's supply run.
  - Targeting a friendly ship offers guard, escort and "where are you bound?". Two jobs show up there only if you target the right ship: a friendly convoy freighter offers its escort contract, and a carrier offers its resupply run.
  - The Comms panel on screen lists up to three operations (O joins one), and a sworn pilot has command orders (P).
  - Nothing lists the jobs in your system. Contracts, ore requests, escorts and posted jobs are only on the docked Jobs board; a freeport request scrolls past in Recent and is gone.
- **The proposal: a "Jobs here" page in Comms.**
  - **Where it sits:** I opens Command as now, I again opens **Jobs here**, and I after that steps through the ships around you as before. The Comms panel's quick-keys line shows a count when there are any ("Jobs here: 3").
  - **What it lists:** the jobs located in this system, the ones the docked board marks "here", from the same board you'd see docked at this system's station, under the same rules about who hires you (your sworn power; a contractor needs Neutral or better). In a system with no station, or one that won't deal with you, it still lists what's happening here from the powers that hire you: convoys to escort or raid, operations, beacon missions, stations to claim, a carrier needing supplies.
  - **Only your hull's jobs** (the user's choice), by the same fit the board uses: a fighter sees Fight (convoy escorts and raids, operations, claims, the Dread Pirate's bounty), a miner Mine (ore contracts), a hauler Haul (contracts, freeport requests to this freeport, posted jobs, blockade runs into this system), a scout Scout (beacon missions, intel). The signature hulls see their two kinds (Vesper scout and fight, Bombard mine and fight, Gannet haul and fight). Other jobs are hidden, with one line saying how many ("3 jobs for other ships: on the station's board"). Best pay first.
  - **Each line:** the job, its pay, and a word on what it takes ("deliver at the freeport", "fly with it", "kill the freighter"). Keys 1–3 pick a job; 4 is "More ▸" when there are more than four.
  - **Picking a job** does what Select job does on the board: it signs you on and tracks it, with its marker and course. A convoy escort signs you on to the convoy at once, an operation joins you to it, and a beacon mission or claim marks its target.
  - **What still needs the dock:** handing over goods (contract and posted-job deliveries go into a store), buying goods or a beacon for a job, and the jobs that start with cargo loaded at the dock (smuggling and black-market runs) or a purchase (the Dread Pirate rumour, selling a find). Delivery jobs show "deliver at the dock"; the dock-only jobs stay off the page, with one line: "2 more on the station's board: dock to see them".
  - **This system only** (the user's choice). **Nothing here:** "No jobs for your ship in this system right now", and the nearest system that has some, with its jumps.
  - **The Unbound** (the user's choice): their page is **Prey here**: the convoys and freighters of the powers in this system worth taking, each with its side, where it's bound and its cargo (the rough or exact cargo-scanner reading if you have one, otherwise "unknown"), biggest haul first. Picking one targets it.
  - **Multiplayer:** as built, a guest's pick uses the messages the board and Comms already send (`job` for the tracked job and its issuer, `plan` for a campaign or side order, `cvesc` for an escort, run on the host inside `runAs`), so no new message was needed. It can only sign on, track, join or target; anything that moves goods stays a docked action.
  - **Training:** off.
- **Decided (user, 3 Nov 2026):** jobs that don't fit your hull are hidden; this system only; the Unbound get Prey here.
- **As built** (`253_cjobs.js`): the page reads the board's own job list (`jobsList`) for a board built for this system without docking. The same convoy offered by two issuers shows once, at the better pay. The quick-keys line in the Comms panel reads "I I Jobs here: 2" (or "Prey here"). Picking a convoy raid targets the freighter if it's in range of your sensors; picking an escort also points Comms at the freighter.
- **Test:** `comms_jobs.py` (in the quick suite): a fighter and a miner in the same freeport system see their own kinds first; picking an escort signs on, and picking a contract tracks it; jobs for other hulls and dock-only jobs stay off with their count line; an Unbound pilot sees Prey here with scanner readings; a guest's pick runs on the host; the ledger stays exact.

### Engine glows round over their nozzles (3 Nov 2026)
- **The user's report:** the engine glows on Varkesh ships didn't look rounded to match the circular nozzles they come out of.
- **Why:** an engine glow is a disc turned to face the camera. The chase camera sits behind and above, so the disc leaned forward into the hull. On the Varkesh hulls the nozzles sit recessed in square housings, and the housing cut the top of the glow off flat, leaving a D shape.
- **Now** (`engGlow` in `12_render.js`): the glow is pulled towards the camera by its own size, in proportion to how far behind the engine the camera sits. From behind it shows as a whole round glow over the nozzle (checked on the Fang, Halberd and Bulwark, and the Halcyon Swift is unchanged). From the side or the front it stays on the nozzle, so the hull still hides it as before. This applies to every ship.

### Smaller drones (3 Nov 2026)
- **The user's ask:** reduce the size of all drones.
- Guard drones (the Aegis, Ward and Halo, and the Brood's mite drones on its miners and haulers) were radius 9, three quarters of a light fighter (12). They are now radius 5, a little over half their old size, both as drawn and as a target (`CLASSES.drone.radius`). Their engine glows shrink with them.
- Limpets keep their own size (radius 5, set when they launch).

### Multiplayer audit of this pass (3 Nov 2026)
- **The user's question:** is all the multiplayer code in place?
- **Checked:** every system built in this pass, from a guest's side, plus the six multiplayer tests (contractor, faction guest, guest jump, sub-targets, signature hulls, Beyond's late additions), which all pass.
- **Already fine:** the news box, the lived-in markets, corporations, docking fees and turret placement are all host state that reaches guests in the sync; port markers, the map labels, engine glows, drone size and the title screen are drawn on each screen; charges aim with the guest's sight (sent with the shot); the mining laser assist runs on the host for a guest (`mp_ships` cuts with it); Comms Jobs here uses the board's and Comms' own messages.
- **Two gaps, now closed** (`256_mpfix.js`):
  - **Running your company from flight.** The host can manage its company from anywhere, but a guest's orders went as dock actions, which the host refuses unless the guest is docked. So a flying guest couldn't set a crew's job or send guards to intercept from the map, set fees, send a capital on patrol or escort, upgrade or build a depot or Station, post or cancel a job, run a black-market deal, save a brand or declare a faction. These company actions now run for a guest wherever they are, as they do for the host. Everything else (trading, fitting, repairs, the vault) still needs the dock. The Company screen and the map panel show the host's answer instead of staying on "Working…".
  - **The cargo scanner for guests.** It only ever worked for the host. A guest now scans with the same range and timing on their own screen; the host checks their scanner and range, sends back the hold's contents (the rough reading at once, the exact one when the scan completes), and runs the noticing and the heat for them.
- **Also fixed on the way:** the scanner read a supply freighter's own hold, which is empty: a convoy's goods are in its trade record. It now reads the convoy's load, for everyone. Comms Prey here says "empty hold" for an empty exact scan.
- **Test:** `mp_remote.py` (multiplayer, run with the page's path).

### Claim jobs carry Buy & fit; mining hulls come equipped; the mining laser made easier (3 Nov 2026)
- **Claim jobs** (the user: players won't know what to do otherwise). A Claim job on the Jobs board now has the button that gets you its beacon, as its first button: **Buy & fit a Halcyon beacon · 450 cr** where that power's beacons are sold, or **Fit the Halcyon beacon** when one is in your hold or vault. It goes into a utility slot: an empty one first, otherwise the landing kit's, which goes to your vault. The job's details say which slot, where the displaced part goes, and what to do next (fly there, break its defences if it's held, hold inside its ring). Once fitted, the job reads "Halcyon beacon fitted". In a hull that can't carry a beacon, the job offers the board's hull switch ("Switch to a Swift here · free"), as other jobs do. (Select job used to wipe the old Buy button, so it never showed.)
- **Ledger fix:** a fitted Claim Beacon wasn't counted in the ledger (fitted parts were counted only for the standard part kinds), so fitting one looked like goods vanishing. Fitted beacons now count.
- **Mining hulls come equipped** (the user: a Light Miner had no mining laser). A new game was already right; the gap was taking a mining hull at a shipyard, which carried your old weapons across into its slots. Now a hull taken at a shipyard:
  - gets the standard mining tools it's designed for (mining laser, charge launcher) if they aren't fitted: your own from the hold or vault first (any maker's), otherwise the shipyard builds standard ones from the station's own stores; what they displace goes to your vault;
  - takes your own parts of its standard kinds back into empty slots from the hold or vault (switching back to a Light Fighter now refits its guns);
  - comes with a full drone bay: drones from your hold or vault first, otherwise built from the station's stores (freeports sell no drones, so a miner taken there launched with none).
  - Goods only move, so the ledger stays exact.
- **The mining laser** (the user: no sound, and it wouldn't hit the rings):
  - **Sound:** the mining hum and crackle now play while the laser cuts (they only followed the old scoop beam).
  - **Targeting:** holding F with the laser and no rock targeted targets the rock ahead for you (the nearest whose surface is in range, within 35 degrees of your nose). The beam's ring assist now reaches 45 degrees from your nose (was 25) and works over the rock's rim, so it finds the ring from close in too: pointing at a rock from 60 m off its surface hit the ring 36% of the time before, 100% now (and 100% from 150 m and 250 m, as before).
- **Tests:** `claimfit.py` (the board's Buy & fit, the hull switch in a miner, the ledger with a beacon fitted), `loadout.py` (taking a Light Miner from a Light Fighter: tools, vault, drone bay; and back).

### Shipyard, Loadout, Station works, the Drone controller and drones as ammunition (3 Nov 2026)
The user's asks, with their choices (Drone controller on drone-bay hulls only; drones refilled at Rearm with credits; Station works hidden unless it's yours; Rating shown plainly):
- **Shipyard** (`262_yard.js`, reworked the same evening at the user's second pass):
  - **A dropdown of hulls** grouped by kind (Fighters, Bombers, Haulers, Miners, Scouts, Other), each with its name, class and price ("2,100 cr", "free", "yours"), plus "needs Rating 2" where your Rating doesn't reach it.
  - Under it, **the picked hull's full card** (description, tags, requirement) and **a button to take it** ("Take the Wren · free"), or why you can't: "Needs Contractor Rating 2 (you're 1)", not enough credits, or orbital docks only. It starts on the hull you fly.
  - **On the right, the picked hull turning in a box**, with its hull, shield, top speed, hold, drones and slots, each against your current hull (+76 in green, −77 m/s in red).
  - A hull above your Rating says, in plain words, "needs Contractor Rating 4 (you're 2): earned by work for any power". Rating isn't held with one power: it's one Contractor Rating, earned by work for any of them.
  - The miners' cards describe their new fits (a mining laser and a charge launcher; drones with a controller).
- **Station works** shows only at your own Depot or Station. Anywhere else it was read-only information with nothing to do. Scrapheart's Works (Unbound) is unchanged.
- **The dock's top menu** (user): **Fabricate** moves under **Trade** (after Best runs); **Patronage** (sponsoring a power's projects) moves under **Allegiance**; the order is Overview 1, Trade 2, Jobs 3, Ship 4, **Allegiance 5**, **Station 6**. **Station** (Station works, your outpost) shows only at your own base.
- **Loadout: fit only what you have.** A slot's "Fit instead" list offers only the parts in your hold or hangar, each with **Fit**. When there are none it says so and points to the Market. Fitting never buys any more. The Market is where you buy parts, Claim Beacons included. The Jobs board's Claim job keeps its **Buy & fit** (it buys the beacon and fits it in one go).
- **The Drone controller** (`pt_dronec`, a utility part, `259_drones.js`):
  - It launches and commands your guard drones: without one fitted, the drones stay in the bay. It fits only hulls with a drone bay (the miners and haulers).
  - The hull sets how many drones it carries. Each grade above 1 makes them tougher (+25% hull) and harder-hitting (+15% damage).
  - Every miner and hauler gets one more utility slot for it and comes with one fitted: new pilots, and hulls taken at a shipyard (your own controller from the hold or vault first, otherwise the shipyard builds a standard one from the station's stores).
  - Two makers build their own: **Coldwater Prospecting** (Coldwater Drift: +15% drone damage) and **Teal & Corvane Yards** (Halcyon: +20% drone hull). A plain one is built in a workshop (2 wire, 1 coil). The powers' core stations now sell their makers' controllers.
  - Older pilots: a miner or hauler fit from before gets the new slot and, once, a standard controller fitted in it, so their drones keep flying.
- **Guard drones are ammunition.** Lost drones are gone. The bay refills at **Rearm**, which happens automatically when you dock, like missiles and charges:
  - your own Guard Drones from the hold or vault go in first, free;
  - then drones the station builds from its own stores, paid in credits at the drone's value (154 cr) to the station's treasury (free at your own base);
  - if the station can't supply them all, Rearm says how many it couldn't.
  - Drones in a hold stay ordinary goods. A station's materials become the drones, so the ledger stays exact.
- **Tests:** `drones.py` (new, in the quick suite), `claimfit.py` and `loadout.py` updated.

### Market and Fabricate by category, the Loadout's first view, Varkesh stacks, mixed freeport yards, one hangar list, Tankard raids (3 Nov 2026)
- **Market** (user): the categories sit across the top as **orange boxes**: Ore, Components, Weapons, Utility parts, Beacons (and Payload when a market stocks any), each with how many kinds are here. They stay there with the picked one filled, so you move between them. Nothing is shown until you pick one. Beacons holds the powers' Claim Beacons (and the old generic beacon where it's sold).
- **Fabricate** (user; names kept as they are, user's choice): the Market's menu without Ore: orange boxes for **Components** (alloy plate, wire, coils, lattice and the other building stock), **Weapons** (mining tools included), **Utility parts** and **Beacons**, each showing what you can make now out of all its recipes. The recipe table shows the picked kind only.
- **Loadout's first view** (user): the right-hand panel opens on **Your parts**, the parts in your hold and hangar this ship can take. Each has **Fit** into the best slot for it (an empty one first, then one holding the same kind, then the first that takes it), saying which slot and what it replaces. Pick a slot on the ship for its part, grades and choices (a "‹ Your parts" link goes back). Each **system** (Drive, Reactor, Shield Emitter, Weapons, Armor, Blast Rig, Cargo Hold, Payload Bay) has a small **+** beside it that opens its grades. It's amber when you have what the next grade takes.
- **Varkesh work ships** (user: floating orange rings above their backs): the exhaust stacks on the Pick, Gouge and Sledge were vertical tubes. The model builder's tube collapses to nothing when it runs straight up (its reference axis was vertical too), which left only the stacks' amber bands floating. The builder now takes another reference for a vertical tube, so all 11 vertical tubes across the models appear (the stacks, and a few masts and pylons on other hulls). The stacks are rebuilt as square columns with an amber band and a dark mouth, and are a little lower.
- **Freeport shipyards** (user): every hull a freeport builds, miners, haulers and scouts included, is rolled to one power's line per freeport. Each freeport offers a mix, not one faction's ships, favouring the nearest power (user): its line half the time, each of the other two a quarter. Taking a hull there takes that power's design line, as fighters already did. Older galaxies fill in the classes their roll lacked.
- **Hangar** (user: what does "Your other ships here" give that "Ships berthed here" doesn't?): nothing; they were the same list split in two. It is now one list under **Ships berthed here · n / berths**: the ship you fly first, then the others ("No other ships berthed here" when none).
- **The Rusty Tankard's rumours** (user) now include **convoy raids**: each power's supply convoy within five jumps of the Wrack (four at first; five at the user's word), with what it hauls, where it is and where it's bound. Intercept it, then destroy the freighter (half its hold spills as salvage) or hook its hold. The Unbound pay **60% of a power's raid bounty on top of the plunder** to whoever took the job (shared by damage). The power whose convoy it was remembers: standing drops as for any attack on its ships.
- **Training:** the first course's dock lesson now opens Trade → Fabricate (Station is hidden away from your own base), and its text names the new tabs.

### An audience with a power's leader (designed and built 3 Nov 2026)
- **The user's ask:** at a faction station you can request an audience with its power's leader. It tells you how long until the leader docks there to grant it; then you spend allegiance points on requests (non-aggression pact, allies against someone, open trade, ceasefire, war, anything else that fits). It opens once you have your own faction.
- **The user's choices:** you pay in your **standing with that power**; **all the requests**, plus others that fit; agreements **last a set time**; leaders **can refuse**, swayed by their traits.
- **As built** (`265_audience.js`), on the **Allegiance** tab when docked at a power's station:
  - **Before you've declared a faction:** an Audience panel names the leader and explains that leaders grant audiences only to the heads of factions (declare yours from Company → Holdings with a Station of your own). Nothing to press.
  - **Request an audience:** the leader's flagship sets course for this station, a jump at a time, and the panel shows where it is and **about how long until it docks** (30 s, plus 45 s a jump). It won't come if you're Hostile with that power or the leader isn't flying. A leader holds one audience at a time.
  - **The audience** opens when the flagship docks (you're told) and lasts **five minutes**, while you're docked there. Each request shows its price in standing, how long it lasts, the standing it needs, and the leader's mood on it (keen, open to it, reluctant, won't hear of it). Ask, and the leader grants or refuses. A refusal costs nothing, but that request waits three minutes. Afterwards the leader won't receive you for ten minutes.
  - **Requests:**

    | Request | Standing | Lasts | Needs | What it does |
    |---|---|---|---|---|
    | Non-aggression pact | −15 | 30 min | Unwelcome | Their ships and strikes leave you alone. |
    | Ceasefire | −10 | 20 min | (only when they're hostile or aggressive to you) | Ends their aggression and lifts your standing out of Hostile. |
    | Open trade | −20 | 30 min | Neutral | Their markets buy from you 10% higher and sell to you 10% lower. |
    | Trade pact | −15 | 30 min | Neutral (0) | Their merchants call at your bases. |
    | Aid shipment | −20 | once | Neutral (0) | 20 alloy plate, 10 wire and 6 coils from their warehouse to your Station (what they have). |
    | Joint defence | −20 | 15 min | +10 | A wing of three of theirs guards your Station's system. |
    | Shared intel | −10 | 30 min | Neutral (0) | Their sensors show you every system they watch. |
    | Pardon | −15 | once | Unwelcome | Clears your heat and their aggression. |
    | Yard access | −15 | 30 min | +10 | Their yards sell you hulls one Contractor Rating above yours. |
    | Alliance against (a power or the Brood) | −30 | 30 min | Trusted | They turn on the side you name (relations fall, strikes aimed there) and treat you as allies. |
    | War on (a power) | −35 | 30 min | Trusted | They declare war on the power you name. |
  - **The leader's mood:** a base chance, plus 15 points for each of their traits that leans to the request, plus your standing with them, and for war or alliance how they already feel about the target. Some traits never agree: an Ambitious leader won't sign a non-aggression pact, an Isolationist won't trade, ally or send aid, a Vengeful one won't pardon, and a Vengeful leader won't make peace with someone deep in their bad books. Granted agreements go in the News box and the chronicle, and the panel lists those in force with time left.
- **Test:** `audience.py` (in the quick suite).
- **Intel work for** (Jobs, user): clicking the power already picked sets it back to nobody.

### Scrapheart's own tabs; letters of marque (3 Nov 2026)
- **The user's ask:** the tabs at the Wrack get their own names, and the last one becomes a place to take a power's letter of marque.
- **Tabs at Scrapheart** (`268_marque.js`): **Overview**, **Plunder** (Trade: its market and fabricating), **Tavern** (Jobs: the Rusty Tankard's rumours), **Ship**, **Marques** (Allegiance). Only the names change; every other station keeps the usual ones.
- **Letters of marque** (on Marques): an independent pilot (not sworn, not leading a declared faction) can fly any power's **privateer flag** if it stands them Unwelcome or better. While flying it:
  - **You count as one of that power's own.** Its ships are friendly. The ships of anyone it's hostile to (and the Brood) attack you, and their stations refuse you; its stations take you in.
  - **The Unbound see a privateer** and leave you be (unless you've just attacked them).
  - **Your sponsor pays the bounty** for every ship you destroy of a power it's **at war** with, and of **the Brood**.
  - The HUD's system line shows "⚑ Varkesh privateer".
  - Each power's row on Marques lists who it pays for and your standing. **Strike the flag** there any time. It's struck for you if you swear to a faction, declare your own, or fall to Hostile with your sponsor (you're told).
- **Spelling:** the user wrote both "Marquees" and "Marques". The tab reads **Marques**, after letters of marque; one word to change if they'd rather have the other.
- **Test:** `marque.py` (in the quick suite).
- **The black market at Scrapheart** (user): **Plunder** has a **Black market** tab beside the Market: the Company screen's Black market (every offer your contacts have, runs, contraband buys, quiet buyers and fences, with heat ratings; take a run, give it to a crew or broker it; request work). The **Tavern** lists those offers as jobs too, beside the Rusty Tankard's own runs and the convoy raids, each opening the Black market tab. Comms' Jobs here leaves them off (they're worked from the dock).

### Freeports never fall (3 Nov 2026)
- **The user's report:** at Coldwater Drift there was no freeport. All three freeports are made in every new galaxy; theirs had almost certainly been razed by the Brood, which razes a freeport when it takes a system (Driftgate 1's rule). The Compact rebuilt it only after 20 minutes, with materials, and with no Brood capital ship there.
- **The user's call:** the Brood can assault a freeport and disable it, but it turns back on in five minutes and is never destroyed.
- **Now** (`271_fpdark.js`): where a freeport would be razed (the Brood taking its system, or its hull broken), it is **knocked out** instead, like Scrapheart. For **five minutes** it's dark: no docking, no market, no jobs, its guns silent, and it takes no more damage. Then it **relights** at half hull with full shields (announced in Recent). A freeport an older galaxy lost is rebuilt as soon as the game loads.
- **Test:** `fpdark.py` (in the quick suite).
- **Distress and defences** (user: freeports should call for help and be well defended):
  - A freeport already sent a distress call when hit: the powers answer with wings, and every pilot hears it ("Press O to respond"). Now one also goes out when the Brood's swarm closes on a freeport's system (a minute out, or engaged) and when the Brood knocks one out.
  - Defences doubled: shields 3,600 → **7,200**, hull 10,000 → **20,000**, **twelve turrets** (from six), placed on the hull clear of the docking ports, hitting harder (16 → **22**) and reaching further (1,500 → **2,000 m**). Older galaxies' freeports take the new numbers on load.

### A guest play-test: combat, drones and menus (4 Nov 2026)
- **The user's ask:** test guest combat, drones and menus.
- **New test `mp_guest_play.py`** (multiplayer, over the faked link): the guest opens every dock menu on its own screen (Market's category boxes, Fabricate, Loadout's parts and +, the shipyard dropdown, Hangar, Allegiance) without errors; takes a Light Miner through the yard (mining laser, charge launcher, drone controller and two drones, all done on the host); its drones launch on the host and show on its screen; Comms Jobs here and the Company screen open in flight; its drones are destroyed and refill at Rearm when it docks; back in a fighter, out of the freeport's guns' reach, it aims and holds fire through the real input path: the raider dies on the host and the bounty (505 cr, the whole kill) reaches the guest. The ledger stays exact.
- **Found and fixed:** drones couldn't be refilled at freeports, which run short of wire and coils (a freeport had 0 wire and 0 coil half an hour in). Rearm now takes ready drones first, then builds from the station's market, its stores and (at a power's station) the power's warehouse together, and failing the components, **straight from the raw ore** that goes into a drone (3 iron, 9 copper, 2 iridium: mass is conserved, so the ledger stays exact). The shipyard's standard mining tools and drone controller are built the same way.
- **Guest jumps with drones** (user: Driftgate 1 had a problem jumping with drones as a guest): Beyond carries Driftgate 1's October fix (the guest's drone copies had no home, and leaving the system threw inside the jump). `mp_guest_jump.py` now also checks the drones themselves: a guest Light Miner with its controller and two drones jumps out and back, and each time both drones arrive with the ship on the host and on the guest's screen, none left behind or doubled, the jump fade clears, and the ledger stays exact.

### A guest kit test: loadouts, capital helms, claim beacons (4 Nov 2026)
- **The user's ask:** test a guest's loadouts, the helms of the capital ships including the frigate, and claim beacons.
- **New test `mp_guest_kit.py`** (multiplayer, over the faked link), every step checked on the host:
  - **Loadout:** the guest fits a spare laser, raises a part's grade and a system's grade (once its Contractor Rating allows), and rearms; the Loadout renders on the guest's screen.
  - **Helms:** for an escort, a carrier and a frigate the guest owns, the guest boards from close alongside, sets the helm, throttle, a move point and the power split, and the host's ship takes each order. The frigate jumps with the guest aboard (host and guest agree on the new system, the guest still on the bridge). Each time the guest steps off and flies again.
  - **Claim beacon:** the guest's Jobs board offers the claim job's Fit / Buy & fit button, which fits the beacon. The guest flies three jumps to an unclaimed outpost and holds in its ring. The outpost goes to that power, the beacon is used up and the claim fee is paid.
  - The ledger stays exact and there are no errors.
- **Found and fixed:** raising a part's grade above your Contractor Rating said "That part can't be upgraded further". It now says what's needed, as a system's grade does ("Grade 2 parts need Contractor Rating 2 (you're 1)").

### Guest tests: market, deliveries, escorts, raids, holdings (4 Nov 2026)
- **The user's asks:**
  - multiplayer tests on market sales and delivery missions;
  - then on escorts and raids;
  - then guest code for creating lairs, depots and stations, and eventually its own faction.
- **New tests** (multiplayer, over the faked link; shared harness `tools/tests/mpkit.py`):
  - **`mp_guest_trade.py`:**
    - buying and selling on a freeport's market;
    - a freeport contract delivered from the Jobs board;
    - a freeport request bought with the board's button, flown three jumps and delivered.
  - **`mp_guest_convoy.py`:**
    - a power's convoy raid selected on the board, shot down with the guest's own guns, with the issuer's bounty paid;
    - a convoy escort signed on with Select job, the guest jumping with the convoy to its dock, and the fee paid;
    - a Rusty Tankard rumour flown one jump out from Scrapheart, with the Unbound's share paid.
  - **`mp_guest_build.py`:**
    - a Lair built beside an asteroid, docked at and raised to a Depot;
    - the Depot raised to a Station with a hangar;
    - the guest declares its own faction and docks at its Station as a faction leader.
  - Every step is checked on the host, and the ledger stays exact.
- **Found and fixed:**
  - **Convoy bounties.** A convoy's goods ride in its freighter while it flies through an open system, and its record's load is empty meanwhile. So the raid bounty, which is always paid in an open system, fell to the 400 cr base. The boards showed that figure, and their "what it carries" line was blank (host and guests alike). A 1,152 cr convoy now pays 1,380 cr as the board says. Convoys now keep a manifest per leg: a note, not goods, so the ledger is untouched.
  - **Docking after an upgrade.** Raising a Lair to a Depot left the guest docked at the new station on the host but at the vanished Lair on its own screen. The host now tells the guest when a dock action moves its berth.
- **Tankard raids pay once** (user): a contractor on a Tankard raid was paid twice, by the Unbound (their share) and by a power at war with the convoy's owner (its usual raid bounty). Only the rumour pays now: the kill of the convoy you took the rumour for pays no power's bounty, raid or kill, and adds to no power's war effort.
- **Noted, unchanged:**
  - A new contract or convoy reaches a guest's boards within 5 s of game time: the whole state is sent every 5 s.

### A check of every model for collisions and overlaps (4 Nov 2026)
- **The user's ask:** check all the art models for collisions or weird overlaps.
- **New tool `tools/mdlcheck.py`** reads the model pack and reports, per model:
  - **Faces that z-fight.** These are faces of different colours lying in the same plane, facing the same way and overlapping. The game draws with a depth buffer, so they flicker.
  - **Islands.** These are parts touching nothing else, listed with their gap. The island check reads the Kenney kit pieces' open meshes poorly, so its list is a list to look at, not a list of faults: most entries under a gap of 0.05 sit flush on the hull when rendered.
- **Z-fighting fixed in the build.** 50 models had painted-on faces in the plane of the surface under them: windows on station walls, engine discs on nozzle plates, decals on Brood shells. `build_models.py` now lifts the smaller part's face 0.3% of the model's size off the plane, and no flicker pairs remain, apart from two specks on Varkesh station and Scrapheart.
- **Floating parts pulled in** (rendered before and after to confirm):
  - the Medium and Heavy Miners' side barrels and the Heavy Miner's generator;
  - the forge outpost's feet and smoke stacks;
  - the relay outpost's corridors and transmitters;
  - Halcyon's Heron: its two drills hung in space beside the bow and are now set into it;
  - Ostrova's Delve: its lens ring at the prow floated around the drill and now has three spokes, and its halo spokes now start inside the spire.
- **Floating on purpose, left alone:**
  - the shards around the Ostrova station and depot, and around the Riftstone;
  - the beacon lights at the freeports' poles.
- **Unused and left alone:** the old kit Vesper and Bombard (the faction designs replaced them).


### The Varkesh ships' overlapping triangles, fixed at the source (7 Nov 2026)
- **The user's report:** the Varkesh ships still showed triangles overlapping after the 4 Nov pass.
- **Why the 4 Nov pass missed them:** `mdlcheck` only finds faces that lie exactly in the same plane. Most of the Varkesh faults were parts *crossing* each other, or lying in a plane a few thousandths of the model's size apart, or sitting hidden inside another part. The game's depth buffer (near plane 2, far 90000) can't keep those apart at range, so they flicker as the ship moves.
- **The common cause:** flat canopies, armour bands and spine plates were placed at a fixed height over hulls that taper under them. They floated above the hull at one end and sank into it at the other, and on the Fang, Halberd and Talon a band cut straight through the canopy. A new helper, `on_hull()` in `hulls.py`, lays these slabs on a loft's real upper surface. It is used on the Fang, Talon, Halberd, Pick, Gouge, Sledge, Runner, Bulwark, Jackal, Wolfhound, Maul and Warhound.
- **Fixed on single ships:**
  - **Sledge:** its hopper bands sat inside the hoppers, so only flickering corners showed. They are now real bands round the hoppers. This is the one visible change: amber bands that were meant to be there now show.
  - **Bastille:** its armour bands lay flush with the hull top just under the deck and flickered through it. Their tops now tuck under the deck. Its bow mouths and its beam collars stand clear of the faces behind them.
  - **Vanguard:** its torpedo tubes were buried in the prow; their mouths are now in the prow face. Its beam collars stand clear of the beams.
  - **Ironclad** (and so the Ravager, which shares the gun): the main gun's top plate is laid on the housing's slope.
  - **Rampart:** the canopy pedestal sat inside the nose and is removed. The engine block's end faces were wound inward and lit from the wrong side, and are now wound outward.
  - **Bombard:** its aft brace was wholly inside the aft section and now sits over the cannon. Its docked drone sits clear of the flank vents.
  - **Runner:** its fins passed through the cargo door.
  - **Bulwark:** its pod bands cut into the pods; they are now ellipses. Its hold plates rest on the holds.
  - **Wolfhound:** its dish feed was buried in the dish.
  - **Ward:** its spine plate floated above it.
  - **Fighters:** the vents sat flush with the drive faces and are set just behind them.
- **Floating parts pulled in:** the stacks on the Sledge, Runner and Bulwark, the Pick's sponsons and drives, the Gouge's ore bins and launchers, and the Bombard's drives.
- **Checks:** `mdlcheck` is clean on every Varkesh ship. The Varkesh station speck and the Ravager's two lit-window islands were already there and are untouched.
### Sleep mode: a stand-in leader for your own faction (designed and built 4 Nov 2026)
**The user's ask:** when the player is asleep, their faction should still react to things. The player creates a leader, gives it two traits, and when they come back that leader resigns.

**The user's choices:**
- The stand-in takes over in four ways: a Sleep button, after you've been idle, when a faction-leading guest leaves a multiplayer game, and while the game is closed.
- It may answer the powers, run its own diplomacy, defend your holdings and run the economy.
- You appoint it on the Allegiance tab.

**Appointing (Allegiance tab, own faction only).** Once you've declared, the Allegiance panel has a *Stand-in* box:
- **Name.** Pre-filled from a short list; editable.
- **Two traits.** Picked from the powers' fourteen (Ambitious, Vengeful, Mercantile, Cautious, Scheming, Patient, Wary, Loyal, Zealous, Honourable, Ruthless, Industrious, Isolationist, Opportunist). Each shows a line on what it will do for you.
- **A reserve.** The share of your credits it may never spend, defaulting to 50%.
- **"Take over when I'm idle"**, on by default.

**The user's numbers:** 15 minutes idle, and up to 12 hours of catch-up.

You can change the appointment any time you're awake. Without a stand-in nothing changes from today: proposals wait, and the galaxy waits while the game is closed.

**When it takes over:**
1. **Sleep button.** On the Allegiance tab and in the pause menu: "Hand over to <name> and sleep". The galaxy keeps running with the tab open, and a dim overlay shows "<name> holds <faction>" with a small live log. Any key or click wakes you.
2. **Idle.** After 15 minutes with no input (keys, mouse, touch), with the option on, the same overlay appears. Open menus don't stop the timer: a player asleep at their dock screen is still asleep.
3. **Multiplayer.** A guest who leads a faction disconnects. The host keeps the faction playing under the guest's stand-in, with the guest's ship docked at its Station (safe), until the guest rejoins.
4. **Closed game (single player).** *Paused for now (user, 4 Nov 2026: "pause the galaxy if no player is connected; we will revisit later"). The galaxy waits while nobody is playing, as before; the catch-up below is built but switched off (`RG.catchUp` in `274_regent.js`).* The save records when you left. On reopening, the galaxy catches up on the time you were away (capped at 12 hours) with the strategic simulation the balance checks use, behind a progress screen: "Catching up 6 h 40 min… <name> holds <faction>". You can stop it early, and the rest of the time is skipped. Your ship is docked at your Station meanwhile.

**What the stand-in does (each trait leans its choices):**
- **Answers the powers.**
  - Alliance offers: accepted unless Isolationist or Wary, or the offer comes from a power that hit you recently and the stand-in is Vengeful.
  - Tribute demands: paid when Cautious, Patient or Mercantile and within the reserve. Refused when Vengeful, Zealous, Ruthless or Honourable, or when the money isn't there.
- **Its own diplomacy** (the audience requests, made by envoy and paid from your standing as you would pay):
  - Ceasefire and non-aggression when it's losing ground (Cautious, Patient and Isolationist sooner).
  - A trade pact with a Friendly power (Mercantile).
  - War on a weak neighbour that holds systems next to yours (Ambitious, Opportunist and Ruthless; Vengeful against whoever hurt you most).
  - An Honourable stand-in never breaks a pact. A Loyal one joins its allies' wars.
- **Defends your holdings.**
  - When a Station, Depot or outpost of yours is attacked, it calls distress, sends your escorts and capital ships there, and pulls crews in that system home.
  - Wary and Cautious stand-ins pull crews home from any contested system.
  - Zealous and Ruthless ones send a strike back at the attacker's nearest holding when they can.
- **Runs the economy.**
  - Keeps crews working: it re-hires laid-up crews when wages are there and moves them off dangerous jobs.
  - Mercantile stand-ins tune your market buy/sell settings toward the market's prices.
  - Industrious ones add a building to a Station when the stores hold the materials.
  - Every spend respects the reserve.

**Coming back.** Waking up, reconnecting or finishing the catch-up ends it:
- The stand-in resigns ("<name> hands <faction> back to you").
- A report opens: what it accepted or refused, wars and pacts, attacks and how they ended, systems gained and lost, and credits spent and earned.
- The report stays on the Allegiance tab, and every one of its decisions is in the Chronicle under its name.

**As built:**
- **Envoys.** The stand-in makes its requests by envoy rather than flying to an audience: the leader's answer, the odds (traits and standing) and the price in standing are the audience's own. Each request waits 15 minutes before it's asked again.
- **Turns.** It takes a turn every strategic tick (10 s of game time): proposals and defence every turn, diplomacy every 5 minutes, the economy every 2 minutes.
- **Defence.**
  - It sees an attack from a distress call at your base or a drop in its hull.
  - The base's crews go to guard it, every capital ship of yours is sent to patrol there, and it asks a friendly power for joint defence.
  - Two minutes without a hit and the crews go back to their jobs. A Wary or Cautious stand-in keeps them home until you're back.
- **Lost bases.** A lost base goes in the report. If the last Station falls, the faction falls with it, the stand-in resigns, and its report says so.
- **Closed game.**
  - The catch-up runs the galaxy's strategic simulation (the one the balance checks use) in slices behind a progress bar, with the stand-in taking its turns.
  - It stops at the time you were away (at most 12 hours), at Stop, or when the galaxy is won.
  - Afterwards you're docked at your Station, or at your home port if you've lost it, and the report opens.
- **Background tab.** In single player, while you're asleep, the galaxy keeps running in a background tab: browsers stop drawing frames there, so the game steps itself.
- **Guests' factions.** A guest's declared faction now gets the powers' proposals (and falls when it loses its last Station) on the host's tick, as the host's does. Before this, only the host's faction did.
- **Fixed in passing:** a Vengeful power leader was meant never to offer an alliance, but the check read the wrong thing.

**Not in scope:** the stand-in never flies your ship, never sells your hulls or Stations, and never declares a war its traits don't lean to. Sworn pilots, contractors and Unbound play are unchanged (sleep mode needs a declared faction).

### All approved art live (5 Nov 2026)
- **The user's ask:** push all approved art.
- **What still drew as Driftgate 1's, now the approved look** (new file `277_art.js`):
  - **The constructors** (Architect, Foundry, Loom). They were mapped on 2 Nov but never drew. The class is called `constructor`, and looking that name up in a plain object finds every object's built-in constructor function, so the old model won. Lookups now check the object's own keys.
  - **The Unbound fly only their six designs**, as decided on 2 Nov. Every class they fly now draws as one of them:
    - fighters: Raider, Corsair and Plunderer;
    - bombers, gunboats and their Rigger: the **Wrecker**, which flies at last;
    - scouts, couriers and small miners: the Skiff;
    - freighters, bulkers and big miners: the Plunderer;
    - their capital: the Ravager.
  - **The shared assault ship** (approved 2 Nov; Driftgate 1 never drew one) is now in the model pack (`dz_assault`, from `assault.py`).
    - When a capital lands marines on a base in a system that's open, its assault ships fly from the capital (or in from the gate it's beyond) to the base, set down for a few seconds and fly back.
    - The ones the existing roll shot down blow up on the way in.
    - Guests in that system see the same flights.
    - It only shows the outcome the rules already decide: assault ships stay loads aboard capitals and can't be targeted.
- **No approved design yet, so still Driftgate 1's:**
  - the Compact's own ships (freeport traffic and security);
  - Unbound escorts;
  - the station module blocks (habitat, storage, production, defence, shield works, hangars) and the capital shipyards that stand beside stations.
- **Tests:** `art.py` (quick suite): constructors, every Unbound class, assault flights (one shot down, the others back). `mp_guest_trade.py` also checks that a flight reaches a guest's screen.

### Small items: as built (6 Nov 2026)
**The user's word (6 Nov 2026):** publish the company colour and the three Dread Pirate successions; the haven makes a gate lock kit every 10 minutes (publish the kits); the defence set redocks after 20 s clear and the scout launches for the beacon; push the escort changes for capital ships and the carrier.
- **Company colour** (`280_colour.js`): Holdings → Your brand gets a **Company colour** row: Gold (the default, Driftgate's old player colour), Crimson, Rose, Cobalt, Sky, Magenta, Lemon, Pearl, all clear of the powers', the Brood's, the Unbound's and the Compact's colours. Free to change until you declare a faction, fixed after. It's stored on your brand slot (`S.brands[N].col`), so each pilot of a multiplayer galaxy has their own. `PLAYER_COL` (now a `let`) follows the local pilot's colour, so everything drawn for "you" (your marker, your AI pilots, your declared faction, the 'player' side's colour) is in it; meshes for the 'player' side are rebuilt when it changes. Each pilot's Depots and Stations are lit in their own owner's colour (a 'co:#rrggbb' side for the model palette), your Lairs in yours, and the galaxy map draws a system a pilot's Station holds in that pilot's colour. A guest's choice runs on the host (`cocol`, also allowed while flying). Test: `brand.py`.
- **Dread Pirate successions** (`181_dread.js`): the captain's time is now counted: Unbound ships killed by the Brood in the last hour (8 or more: a Superstitious successor), raids that came home with nothing in a row (`raidUnload` with no loot or `raidWipe`; 5 in a row: Cunning; one with loot resets the run), and tributes paid (3 or more: Gallant; ransoms will count when they're built). Checked now and then after an hour in the hat, after the existing Kingmaker and fat-years checks. Test: `dread.py`.
- **Gate lock kits** (`286_gatelock.js`), as in section 6c: the item `glock` (one Alloy Plate and one Conduit, 6 t), made at Scrapheart every 10 minutes from the Unbound's stores while fewer than four are on its shelf, sold at 2,500 cr (1,250 back), one per pilot per hour; it counts as pirate gear for customs. Within 300 m of a gate with a kit aboard, the HUD says so and **F** sets it (a guest's request runs on the host). It arms in 20 s at 500 hull with a warning to both sides, then seals the gate both ways for 5 minutes through the existing closed-gate state (`S.gateDown`) at 2,000 hull; one lock, one hull, seen from both sides (as Overgrowth); no shield, no regrowth, full damage from every weapon; no kill bounty, but the power whose gate it is pays the breaker 800 cr and posts a "Break the gate lock" job. Burnt out or broken, its plate and conduit fall as debris; while it stands they count in the ledger under the Unbound's stores. Not on the Wrack's or a freeport's gates, not on a home system's last open gate, one per gate. A live convoy that reaches a locked gate waits at it (`gateLocked`), and the first time a pilot's lock traps a power's convoy that power's standing with the pilot drops 5; off-screen traffic routes round a locked gate (as round Overgrowth) or waits. Setting a lock where the gate's power has a ship within 4 km or its beacon costs 8 standing and 30 heat. The Unbound lock the convoy's next gate when their raiders wait for it (45% of the time, ×1.6 under a Cunning or Greedy captain, ×0.5 under a Paranoid one), with a kit from the haven's shelf: off-screen it raises the raid's odds by a quarter; live, the lock arms as the convoy comes in. Test: `gatelock.py`.
- **Capital escorts ride the jump** (`283_capescort.js`): fighters with a Guard or Escort order on a capital fly to a berth on its hull once the drive passes 75% of its spin-up and hold there, guns cold; a broken spin-up frees them. At the jump their load goes into the capital's hold and they are listed on the capital (`t.riders`); they come out beside it in the next live system with their order's time still running. A carrier's own wing craft (except any out on a strike next door) fly home and land past 75%. Freighters and other ships it escorts are left behind.
- **The carrier's defence set** (same file): five fighters (heavy, two strikers, two interceptors) and a scout per power's or pilot's carrier (not the Brood's Hive Ships or the Ravager), their kits aboard like the wings' (plate and coil), filled from the faction's (or pilot's) stores at a refit and replaced first by the carrier's fabricator; the carrier asks for their kits with its wings'. Docked until a threat (a hostile ship within 4.5 km, fire on it, a missile or torpedo at it); then they launch one every 0.35 s, fight within 1.5 km of it, and land once it has been clear for 20 s. The scout launches for its own jobs: the system's beacon when it isn't locked (it counts as a flipper for the carrier's side) and its limpet on an enemy capital attacking the carrier (one, rearmed aboard). They take no other orders and aren't in the wings' lists; the Hangar console shows a line for them. Test: `capescort.py`.

**Published 6 Nov 2026** (commit c2406fe; Beyond artifact version 44). War check, two runs of 600 galaxies, 16 h, the player an idle contractor at Mirrorwater: Brood 26% / 26%, Halcyon 26% / 26%, Varkesh 20% / 23%, Ostrova 24% / 21%, unfinished 4% / 5%. The build before (743f9b0): Brood 22%, Halcyon 28%, Varkesh 24%, Ostrova 21%. The Brood stands about 4 points over its 20% target, a little more than run noise; the retune comes with the live-space stages (stage 7), which move the powers' stores anyway.

### Picking a system to hit: the key shown (6 Nov 2026)
- **The user's question:** is there a clearly defined key and a HUD helper for targeting sub-systems?
- **What there was:** Shift+T (Shift with the "nearest hostile" key) picks the next system on a targeted capital or station, listed in the key bindings under Targets; once its shield is down the systems show as red rings with the picked one gold, named, with a lead marker, and the target panel lists each system's health with "Systems open · Shift+T picks one". But nothing said so while the shield was up, and the context key strip at the bottom of the HUD never mentioned it.
- **Now:** with a hostile capital or station targeted, the key strip shows **Shift+T · pick a system** (then **next system**), or **Shift+T · systems (shield up)** while its shield holds; the target panel says "Systems · shielded · Shift+T picks one to hit once the shield is down". Every letter key is taken, so the key stays Shift with the nearest-hostile key (it follows that key if you rebind it).

### Live space shows what's tracked (decided, user 6 Nov 2026; building)
**The user's word:** make all of it live: the ships you see do the real work (a station's ore comes from its miners actually flying, so killing them hurts; haulers are the real flows of goods); the stores physical, with goods moving between a power's stations by real convoys; AI contractors flying the jobs on the boards; a higher ship cap where the game can draw it. And: "I'd prefer live reflect what's being tracked, not a random percentage generator."

**Today** (found 6 Nov 2026): a live system is filled from a fixed recipe per kind of system (`popWants`, chances per role, at most 17 NPCs, 6 in the void): miners, a patrol wing, sometimes a hauler, raider and pirate wings by chance, their kits drawn from wherever the faction's stores are. Meanwhile the off-screen economy runs without ships: each station extracts ore at a per-faction rate (`BAL.ext`) with no miners, ambient haulers carry goods taken from the home warehouse wherever they appear, and wings are built from the "Fleets in muster" pool. Goods themselves are already mostly physical: each power has one warehouse (its home station's store) and each depot its own store, and real convoys carry ore home and supplies out; capitals, supply convoys, merchants, raids and scouts are tracked tokens that appear as ships when they pass through a live system.

**The rule:** every non-player ship in space is a tracked unit: it belongs somewhere, has a job, is somewhere, and carries its kit (real goods). A live system shows exactly the units that are there, and nothing spawns by chance. Off-screen, units do the same work by the clock and fight by the odds, as convoys and raids already do.

**Stages** (each built, tested and war-checked before the next):
1. **Station miners.** Each power's station and depot, and the Brood's hive, keeps a roster of miners (built from kits in its store, like a carrier's craft). Off-screen a station's extraction is its miners' work (per miner, by hull), not a flat rate; live, the roster flies, mines the system's rocks and delivers the ore to the station, as AI miners already do. A miner killed is gone from the roster until the station builds another (a delay and a kit), so raiding miners cuts a station's output. `BAL.ext` becomes the per-faction miner build rate and kit size to keep the war balanced.
2. **Patrol wings.** Each power and the Brood keep tracked wings (ships, tiers, kits) posted to their systems and moving between posts; the "Fleets in muster" pool becomes the wings waiting at the home station. Live, the wings posted there fly; losses stay lost until rebuilt. Off-screen, a raid or pirate wing meeting a patrol fights it by the odds.
3. **The Unbound and raids.** Unbound wings are tracked raiding parties out of the Wrack (and their Lairs, when built) roaming and hunting along the lanes, the powers' raids are the existing raid tokens: no chance-spawned raiders or pirates.
4. **Haulers are the real flows.** No ambient haulers: what you see hauling is a tracked convoy: depot logistics, merchants, Seals, carrier supply, and new flows for the makers (components to their works, parts out to markets).
5. **AI contractors on the boards.** A posted job an AI pilot takes (Supply, Haul, Mine, Guard, and the corporate jobs when built) becomes a tracked ship doing it: hauling the goods along the route, mining in the system, guarding the depot.
6. **The cap.** Measure what the game can draw (frame time with 17, 24, 32 and 40 ships in a system on the test renderer), then raise the cap where systems are busy (home systems, hubs, contested holdings); tracked units over the cap wait out of sight (docked, or just past the gate) rather than vanish.
7. **Balance.** One war check once every stage is built (user, 6 Nov 2026: "save balance checks until it's all built, because each phase is going to affect it anyway"); the per-faction knobs move from hidden mining rates to miner builds, garrison sizes and logistics. Stages after 1 aren't published until then.

**Stage 2 as built (6 Nov 2026, `292_garrison.js`; test `garrison.py`): garrisons.**
- **Every site a power or the Brood holds keeps a garrison, and it grows with the site's upgrades** (user, 6 Nov 2026): a home station 3, plus one for each level its defence, armour and hangar modules come to (counted as a depot's level is: their levels together, a third each, hangar up to 3); a depot one more than its level (level 1: 2 fighters, level 4: 5); a forward depot 1; an outpost one more than its level; the Brood's hive 4. (First built at 3 each and 6 at the hive: the war check gave the Brood 32% and the powers 17 to 20%, the powers' muster drained into the garrisons of every depot they put up.) A garrison fighter is built with the power's patrol loadout at its current tier (a lower tier, or a light fighter, when the stores are short), its kit taken from the muster first, then the warehouse, and kept aboard. Garrisons are built at once when a galaxy starts or an old save loads. **Three minutes after its last loss, a garrison is made up to full at once** (user, 6 Nov 2026; it was one fighter every 3 minutes), as far as the power's stores have kits (if they run short it tries again each minute).
- **Live:** `popWants` no longer asks for patrols. The garrison docked at a site flies as its patrol wing (wings of three; the hive's two), out on patrol when the system opens. A wing cut down breaks off as before, but a garrison ship flies home and docks rather than leaving the system; docked ships rearm for 40 to 80 s and launch again as a wing once two are ready (or all that are docked). Over the ship cap they wait docked.
- **Off-screen:** when an offensive or siege hits a site, its docked garrison is the defending force (`resolveAbstract`, `resolveSiege`), plus one fighter from the muster when the power saw the attack coming (it had two or three from the muster before, whatever it had). Each garrison ship is lost with the battle's loss share (its kit falls as debris); the survivors keep their kits.
- **Losses:** a garrison ship killed live or off-screen is gone until the garrison is made up. A site that changes hands loses its garrison (kits docked there fall as debris).
- **Seen:** the galaxy map's system panel shows "Garrison 2/3 (2 out) · made up in 3 min".
- **Not yet:** wings don't move between posts (a rebuilt fighter appears at its post; it will come by convoy from home once stage 4 ships goods); the muster pool still feeds raids, convoy escorts, offensives and refits (stage 3); the Unbound's den keeps its chance wings (stage 3).

**The rule restated (user, 6 Nov 2026):** after this, everything exists in the galaxy: goods are carried by haulers, ore is mined by miners. In the background the game only tracks things; in a live system the tracked things are created.

**Stage 4 as built (6 Nov 2026, `295_freight.js`; test `freight.py`): goods go by hauler.**
- **No chance haulers:** `popWants` no longer asks for haulers (or the escort wings that rode with them). Every freighter you see is a tracked convoy.
- **Goods that jumped now ride a convoy** (`haulSend`: it flies the lanes hop by hop, shows in a live system, can be raided and escorted):
  - an outpost's surplus (over 25 of each good, kits kept) goes home once there's a hold's worth (30 units); it went straight into the warehouse;
  - a depot's or outpost's miners and garrison are kitted from that site's own store; short, the site asks the warehouse for two kits' worth by convoy (`depotAsk` for depots, an `okit` convoy into an outpost's store). A galaxy's first rosters and garrisons are still fitted from the warehouse (the depots were founded stocked). At the home station, kits come from the muster and the warehouse as before;
  - plunder from a captured outpost, depot, Scrapheart Haven or an impounded Lair goes to the victor's home by convoy;
  - an aid shipment goes from the giver's home to the receiver's warehouse, and a pact trade from the seller's home to the buyer's (`intoF`);
  - a merchant whose market is gone, or a supply convoy whose station was lost, turns for home with its load rather than vanishing into the warehouse.
- **Still jumping (to go with stage 3, the fleets):** an offensive's or build party's force going home when it's done (`finishOffensive`, `finishBuild`, sorties), a power's ships home from the player's convoy escort; a black-market run caught (goods to the catching power); a pilot's shipment whose pilot is gone. The Brood and the Unbound have no freighters: the Brood's outposts still send their surplus straight home, and the Unbound's loot comes home with their raids.

**Stage 3 as built (6 Nov 2026, `298_raiders.js`; test `raiders.py`): raiders are tracked.**
- **No chance raiders:** `popWants` no longer asks for raider wings (the powers' or the Brood's) or Unbound wings. Every hostile wing on the lanes is a tracked raid party (`S.raids`).
- **Prowls:** besides raids on a convoy or depot (as before), a side sends a party with no target to a hunting ground within its reach, where it waits 4 minutes for whatever comes through, then goes home (or takes a target if one turns up): the Unbound from the Wrack (and their capitals) into the deep, the void, the hubs and the contested systems (deep most often); a power from any of its stations into an enemy's border systems; the Brood around its own territory. About one Unbound prowl every 8 minutes, a power's every 14, the Brood's every 21; up to 5 Unbound raid parties out at once, 3 a power's, 2 the Brood's.
- **A waiting prowl springs on any hostile convoy** that comes through out of sight (a hold worth at least 40 cr), fighting it by the raid odds.
- **Live:** a prowl in an open system holds by one of its gates as a wing (Unbound prowls sometimes lurk among the rocks, as their wings used to), fights what comes, and leaves by the right gate when its wait is up.
- **Raiders against a garrison, off-screen:** each docked hostile garrison fighter in the system cuts a raid's odds by 15%; a garrison that loses a fight loses ships (40% each when the raiders win, 10% when they don't); a prowl waiting where a hostile garrison is fights it once a minute until one side gives.
- **Forces home:** a finished offensive's or build party's force flies home along the lanes as a tracked party (as many fighters as its kit makes, up to six) and unloads into its warehouse there; it showed up in the warehouse at once before.
- **Offensives fly to their targets (stage 3b, same file):** an offensive, once formed at its side's home, travels the lanes hop by hop as a tracked strike group (a raid party carrying the offensive's force, 35 s a jump), showing in any live system on its way. At the target it becomes the offensive again: it jumps in and fights live, or the battle is resolved out of sight as before. A group cut down to one ship on the way calls the offensive off and flies home. (It used to appear at the target 60 to 75 s after forming, from wherever its stores were.)
- **Still spawned at the spot:** a lockdown's response wings launch from the station itself (from its stores, not its garrison); aces' hunting wings and the Dread Pirate's appear by the pilot they hunt; build parties still arrive by an ETA.

**Stage 5 as built (6 Nov 2026, `301_contract.js`; tests `contract.py`, `postjobs.py`): AI contractors fly the jobs.** A job posted for other pilots that an AI takes is a tracked ship (`S.pjRuns`), not a timer. It flies the lanes hop by hop (45 s a jump out of sight), shows in a live system labelled "Compact contractor · Supply" or "Varkesh contractor · Mine", and can be shot down: the job fails, no fee, and its hold falls as salvage.
- **Supply:** the taker buys the goods at the nearest market that has them (your credits, when it signs on), carries them along the lanes and puts them into your depot's store.
- **Haul:** the taker loads the goods at your depot, carries them to the nearest market that deals with you and sells them there (the proceeds are yours when it sells).
- **Mine:** the taker flies in from the nearest market and mines the depot's rocks: out of sight at 0.35 t a second; live it drills a real rock, unloads at the depot when full, and leaves when the tonnes are cut.
- **Guard:** the taker flies in and patrols the depot for 20 minutes; the depot's guns get their +50% only while it is there.
- The Post jobs tab shows where each taker is ("in Coldwater Drift, 2 jumps out", "mining: 6 of 15 t", "on guard, 12:40 left"). Fees are paid when the job is done. A Compact contractor flies the Compact's colours (only the Brood and the Unbound attack it).
- **Not yet:** off-screen raids don't hunt contractors (they hunt convoys); in multiplayer a guest's takers fly only when the host has the system open, as all tracked ships do.

**Stage 1b as built (6 Nov 2026, `304_crewruns.js`; test `crewruns.py`): your crews do real work.**
- **Mining crews:** while the depot's system is open, a mining crew's ship drills real rocks at its hull's rate (skiff 3, prospector 5, dredger 7 t a minute), fills its hold (up to four minutes' work) and unloads at the depot; the minute tick no longer mines for it while the system is open. Out of sight the minute tick mines as before (tracked work).
- **Hauling crews:** every two minutes a hauling crew loads what the depot is set to sell and flies it to the nearest market that deals with you along the lanes (`S.crRuns`), sells it there, and flies home empty. It shows in any live system on its way, and if it's shot down the crew is lost and its hold is salvage. (The goods were sold from the depot directly before.)
- Guards and idle crews are as they were; a crew away on a run isn't at the depot.

**Stage 6 as built (6 Nov 2026, `307_cap.js`): the ship cap.** Measured on the test renderer (software WebGL at 1280x720, in Halcyon Prime): simulating the system costs 0.2 ms a frame with 10 ships, 0.5 to 0.8 ms with 27 to 58, 1.1 ms with 74, so the simulation isn't the limit; drawing is (software rendering 50 to 83 ms a frame up to 50 ships, 100 ms at 58 and over; a real GPU is many times faster). With every ship a tracked unit the cap no longer rations chance spawns; it's where tracked units over it wait out of sight (miners and garrison fighters stay docked; convoys, raids and capitals always fly). New caps: a home system or hub 40, the deep 24, the void 12, any other system 32 (was 17 everywhere and 6 in the void); your crews still don't count.

**Balance, first check with every stage built (6 Nov 2026):** 600 galaxies, 16 h, the player an idle contractor at Mirrorwater: Brood 45%, Halcyon 17%, Ostrova 17%, Varkesh 10%, unfinished 10% (target: the Brood about 20%, each power about 25%). Being retuned. Each stage turned off on its own (300 galaxies each): offensives arriving as before 45% (no effect); no prowls 40%; kits and outpost surplus not by convoy 35% (the biggest cost: a depot's kit request shared its one supply convoy with its upgrade and capital requests, holding them up). Fix: kits ride a convoy of their own (`kit:<depot>`).
Then (300 galaxies each): kits on their own convoy 49% (no better: more kits now flow out of the warehouse); the powers' station mining (`BAL.ext`) up 30% for all three: Brood 17%, Ostrova 30%, Varkesh 21%, Halcyon 19%; up 20%: Brood 31%, Halcyon 24%, Ostrova 20%, Varkesh 16%; Halcyon +25%, Varkesh +30%, Ostrova +20%: Ostrova 25%, Halcyon 22%, Brood 22%, Varkesh 18%, unfinished 13%. Set briefly to Halcyon 1.27, Varkesh 1.38, Ostrova 1.2, then **reverted (user, 6 Nov 2026): we stopped balancing with mining rates on 3 Nov ("Balance through perks"); balance with actual game changes.** `BAL.ext` stays 1.0 each.
**Balanced with game changes (user, 6 Nov 2026): the Brood's goods made physical, and the Brood ramp trimmed.**
- **The Brood's goods ride Gorgers and Bloaters** (`295_freight.js`): a Bloom Node (the Brood's depot) keeps its own store (its mining went straight into the hive's store before) and ships its ore to the hive by convoy once there's a hold's worth; a Brood outpost's surplus goes to the hive the same way; the Brood's miners and garrisons away from the hive are kitted from their site's store and ask the hive for kits by convoy; Brood plunder goes to the hive by convoy. All of it can be raided by the powers.
- **Result, the Brood's goods physical (300 galaxies):** Halcyon 29%, Ostrova 24%, Varkesh 20%, Brood 13%, unfinished 14%. The Brood falls under target, so its ramp (`DECL.brood`, how fast it builds, attacks and grazes as it holds more systems) goes up rather than down: checking ×1.2.
- **Varkesh's tougher hulls in the new fights** (`298_raiders.js`): raids on convoys, depots and garrisons, and prowls against a garrison, are battles nobody watches, so each side's toughness (`FACTIONS[f].tough`, Varkesh 1.12) now shifts their odds and the garrison's losses as it already did in offensives and sieges. Live space added these fights without the perk, part of why Varkesh fell behind.
- **Checks (300 galaxies each):** the Brood ramp ×1.2 (before the toughness fix): Halcyon 22%, Ostrova 19%, Brood 18%, Varkesh 14%, unfinished 28% (too many stalled galaxies). The toughness fix with the ramp unchanged: Halcyon 30%, Ostrova 23%, Varkesh 21%, Brood 11%, unfinished 14%. Diagnostics (three galaxies, 4 h): Varkesh's warehouse runs short of Alloy Plate (often under 20 against 100 to 190 for the others) and its expansion varies from 5 to 22 depots; its ore income was about 10% lower in a 2 h sample. Under study.
- The toughness fix with the ramp ×1.1: Halcyon 24%, Varkesh 20%, Ostrova 19%, Brood 15%, unfinished 23%. Raising the Brood ramp lifts it but stalls more galaxies (unfinished 14% unchanged, 23% at ×1.1, 28% at ×1.2): wars drag now that offensives and supplies travel and can be cut off.
- **Decided (user, 6 Nov 2026): the Varkesh foundries and forward staging** (`310_staging.js`; test `staging.py`):
  - **The Varkesh foundries** (a third Varkesh perk with its tougher hulls): Varkesh's warehouse smelts its ore into Alloy Plate and Conduit down to a 40-ore reserve (80 for the others), and every Varkesh depot smelts plate and conduit from its own ore (up to 12 of each a tick) as if it had a production module, so its miners and garrison are fitted from their own depot. Each plate still takes 3 Ferrite and each conduit 3 Cuprite: nothing is created. Found: Varkesh ran short of plate (often under 20 in its warehouse against 100 to 190 for the others), and live space spends plate on every site's miners and garrison.
  - **Forward staging:** each power and the Brood keep a staging stock (36 plate, 24 conduit, 14 coil, 10 missiles, 10 torpedoes, as far as home can spare them over the same again) at their forward depot, the one fewest jumps from a system held by a power or side they fight, shipped out by convoy every 3 minutes as needed (raidable). An offensive whose whole force the staging stock can field launches from there, if it's nearer the target than home: the force is taken from the staging stock and what home had set aside goes back into its warehouse. The galaxy map's system panel shows a forward depot and its staging stock.
  - **Checked and switched off (300 galaxies each):** both together: Brood 32%, Ostrova 22%, Halcyon 14%, Varkesh 4%, unfinished 28%. The foundries alone: Halcyon 30%, Ostrova 30%, Brood 14%, Varkesh 5%, unfinished 20% (the depots' smelted plate stays at the depots while their raw ore no longer goes home, and the lower reserve keeps Varkesh's warehouse under the import line: less ore at home, not more; a plate always costs 3 Ferrite, so a foundry can't make plate out of nothing). Staging alone: Brood 24%, Halcyon 20%, Ostrova 13%, Varkesh 13%, unfinished 31% (the staging stock drains the warehouses). Both are off (`VF.on`, `STG.on`), the code kept; the test turns them on.
- **What the stalled galaxies look like** (galaxies unfinished at 16 h): garrisons refilled every 15 minutes instead of 3 changed little (Halcyon 29%, Ostrova 25%, Varkesh 18%, Brood 11%, unfinished 17%). In the unfinished ones nobody holds much: the leader holds a median of 6 to 9 systems at the end (20 wins), every power often down to its 2 home systems with most of the galaxy unclaimed, after about 10 wars (5 to 7 in finished galaxies). The same pattern was there before live space (33 of 600 unfinished in the build of 5 Nov), but now it's two to three times as common: sites are lost and not built again.
- **Found:** a galaxy runs dry. One sample: its fields held about 156,000 t at the start and 97,000 t after 4 hours, 11 systems already under 30% of their ore.
- **Decided (user, 6 Nov 2026): a richer galaxy, replenished every hour** (`313_bounty.js`, numbers to tweak): every asteroid field starts with half as much ore again, and every side's stores (the powers', the Brood's, the Unbound's, the muster pools and the freeports') start half as full again. Every hour fresh rock drifts in from the outer drift: new asteroids worth 8% of the galaxy's starting ore, placed in the systems whose fields are most worked out (by how far they've fallen from their own start), of the ores each system carries, 40 to 90 t a rock, at most 70 rocks a system. It is new matter, added to the ledger's starting totals as it arrives (as charting new space was), so the ledger stays exact; the News says so. In a sample galaxy the fields went from about 204,000 t to 222,000 t over 8 hours: replenishing slightly more than the galaxy mines.
  - **Check (300 galaxies):** Halcyon 49%, Varkesh 24%, Ostrova 21%, Brood 1%, unfinished 5%. The stalls are gone (5%, as before live space), and Varkesh is back to 24%, but the Brood collapses and Halcyon runs away. Next: the Brood ramp ×1.5 and ×2.
  - **The Trade Charter dialled down (user, 6 Nov 2026):** prospectors on 1% of chances (was 5%), bulk freeport buying on 0.5% of ticks (was 2%): Halcyon 35%, Ostrova 30%, Varkesh 26%, Brood 1%, unfinished 9%. With the Brood ramp ×1.5 as well: Ostrova 23%, Varkesh 23%, Halcyon 22%, Brood 1%, unfinished 30% (the ramp only drags wars out).
  - **More Brood grazing (user, 6 Nov 2026):** the Brood grazed only while its Ferrite or Cuprite was under 300, which the richer stores put it over from the start; grazing now has knobs (`BAL.brGrazeCap`, `BAL.brGrazeN`, ore stripped per graze). Cap 450 and 9 a graze, with the weaker charter: Ostrova 29%, Halcyon 23%, Varkesh 19%, Brood 8%, unfinished 21%. In the rich galaxy the Brood rarely grows: it peaks at a median of 5 systems and reaches 20 in 8% of galaxies (26% before the galaxy was made richer). Checking: cap 600 and 12 a graze; cap 450 and 9 with the powers less set on Brood depots (`BAL.antiBrood` 1.4 from 1.9).
  - Cap 600 and 12 a graze: Brood 15%, Halcyon 21%, Varkesh 14%, Ostrova 12%, unfinished 39%.
  - **The Brood starts stronger (user, 6 Nov 2026):** its stores and muster start fuller again on top of the richer galaxy (`BRST.store` in `313_bounty.js`). Checking ×2 and ×3 with the 450/9 grazing and the weaker charter.
  - The powers less set on Brood depots (`BAL.antiBrood` 1.4): Ostrova 30%, Halcyon 28%, Varkesh 18%, Brood 3%, unfinished 20% (dropped). The Brood's stores ×2: Halcyon 30%, Ostrova 29%, Varkesh 22%, Brood 3%, unfinished 16%: stores aren't what holds the Brood back; in the rich galaxy it can't take and hold ground (its offensives, at most 10 ships, break on garrisons that refill from deep stores).
- **Now in the code:** the Trade Charter dialled down (prospectors 1%, bulk buying 0.5%), Brood grazing up to 450 Ferrite or Cuprite and 9 a graze.
- **The Brood fields the biggest swarms (user, 6 Nov 2026):** its offensives up to 16 ships (the powers' 8; it was 10), 5 more than a power would send to the same target (was 2), and its raiding and prowling parties 6 strong (the others' 3) (`BRSW` in `313_bounty.js`, `BAL.brN` 5). Checking.
- **The Brood passes its own Overgrowth (user, 6 Nov 2026; `316_overgrowth.js`):** a gate sealed by Brood Overgrowth is a wall to everyone but the Brood. The Brood's ships, raids, strike groups and Gorgers go through it as if it were open; everyone else's (the powers', the Unbound's, contractors', your crews', you) can't: out of sight their parties go round it or wait (only convoys did before: raids, strike groups and forces home went straight through), and live their ships hold at the sealed gate while their raids pick another way out. A gate lock kit still seals a gate both ways for everyone. Test: `raiders.py`.

**Order (user, 6 Nov 2026):** stage 2 next; then **stage 1b, your crews made real**: today (`157_crews.js`) a depot's crews fly in its system for show while the minute tick does the work; crew miners will mine and unload for real and crew haulers carry real goods (raidable), guards as now.

**Stage 1 as built (6 Nov 2026, `289_miners.js`; test `miners.py`):**
- **Rosters:** each power's home station 4 miners, each depot 3, the Brood's hive 4, each outpost a power or the Brood holds (not the Wrack's yard) 2. A miner is a skiff, prospector or dredger (1:2:1) with its kit aboard: the miner loadout's plate and coil, and guard drones if the stores keep 6 or more spare. Kits come from the site's own store first, then its owner's warehouse (a depot's kits still come straight from the warehouse until stage 4 ships them). The rosters are built at once when a galaxy starts or an old save loads; a short roster builds one miner every 4 minutes, trying again each minute while the stores lack a kit.
- **Off-screen:** a site mines its old full rate (`stRate`, unchanged: core 5, depot 4, hive the Brood's rate, times capital need, `BAL.ext` and the AI's efficiency; outposts 2 + level) times its roster's work: each miner counts by its drill against the average (a skiff 0.7, a prospector 0.95, a dredger 1.4), divided by the roster's full size, at most 1.5.
- **Live:** `popWants` no longer asks for miners at all. When a system opens, the roster miners docked there are placed at its rocks already at work; after unloading they dock for 30 to 60 s and launch again from the station or outpost. Over the ship cap they wait docked. They drill at a rate set so that, counting the trips (60% of their time at the rocks), they mine what they would off-screen. Unloading puts the ore in the site's store; the kit goes back aboard.
- **Losses:** a miner killed is gone from the roster with whatever it carried (its kit falls as a crate and debris as any ship's does) and the site's mining falls by its share until a new one is built. A site that changes hands loses its roster: kits docked there fall as debris, and the new owner starts building its own.
- **Seen:** the galaxy map's system panel shows "Miners 3/4 (2 out) · mining at 76% · next built in 3 min".
- **Not yet:** freeports and the Wrack still mine without miners, and player stations keep their old rate (no roster); off-screen raids don't kill miners yet (stage 3).
- **War check** (600 galaxies, 16 h, the player an idle contractor at Mirrorwater): Halcyon 25%, Ostrova 24%, Varkesh 22%, Brood 20%, unfinished 8% (before: Brood 26%, Halcyon 26%, Varkesh 21.5%, Ostrova 22.5%, unfinished 4.5%, two runs). On target; galaxies run a little longer, since a power that loses miners mines less until it rebuilds. Published 6 Nov 2026.

### The Picket class retired (5 Nov 2026)
- **The user's ask:** no one uses pickets; double-check and comment the code out.
- **Checked:**
  - Nothing builds, spawns, sells or fabricates the **Picket class** (Driftgate 1's small escort fighter) or the **Picket Kit**.
  - No loop walks the class or hull-name lists, so nothing else picks them up.
- **Commented out or removed:**
  - the class itself (`CLASSES.picket` in `01_core.js`);
  - each faction's Picket hull name;
  - the kit's place in the goods order;
  - the leftover model mappings for it.
- **Kept:**
  - **The Picket Kit's item record**, so an old save holding one (the dev tools could add them) still loads and the ledger still balances.
  - **The role `picket`.** It's the internal name for a carrier's launched fighters and bombers: the carrier wing, sorties and the hangar console use it, so it isn't the class and it stays.
- **Tests run:** art, destroyers, dread, stations, dock, designs and `mp_guest_kit` (carrier helm) all pass.
- **Then renamed (user, 5 Nov):** the carrier code's "picket" is now **"flight"**:
  - the role `flight`;
  - the launched craft list `e.flights`;
  - the wing mission setting `ctl.flights` (an old save's `ctl.pickets` carries over the first time the console reads it);
  - the hangar console's "Flight" labels.

  The strike AI's hold point (`ai.picket`, a station siege position) isn't carrier code and keeps its name. destroyers and stations pass.

### Brood surges (proposal 5 Nov 2026; core built 6 Nov 2026, `319_surge.js`, not yet published)
**Built (6 Nov 2026), after the user chose surges over the Overgrowth wall as the Brood's lever ("Let's look at more surges"):**
- **The meter** (`S.surge.m`): every ship killed live that isn't the Brood's adds its cargo's worth plus 150 credits (a capital 3,000), and every load blown into a system's debris (off-screen battles, wrecked holds and kits) adds its worth. Double next to Brood space; nothing inside Brood space counts. It drains a tenth an hour.
- **The bar:** `SURGE.bar` = 60,000 credits of salvage, divided by (1 + 0.2 × Brood systems held), times `k`. A surge that is beaten off raises `k` by a quarter; one that breaks through resets it. One surge at a time, 30 minutes apart, none in the first 10 minutes. The galaxy map's Brood systems show the gauge ("The Bloom stirs: N% to the next surge"); News at half full.
- **Open question 1 answered yes: the Brood eats the salvage.** Without it the surges almost never launched: the Brood's stores couldn't field a wave (68 failed launches in 3 hours, short of Conduit and torpedoes). Now the Bloom draws 3% of the debris every 10 seconds out of its own systems and the systems next to them (not the powers' home cores) into a **surge mass** (`S.surge.store`), up to what one big surge takes (500 Ferrite, 300 Cuprite, 200 Iridium, 40 Crystal), and grows the surge's kit (plate, conduit, coils, missiles, torpedoes) from it, topping up from its fleet and stores. The ledger stays exact: the debris is real, and the surge mass is counted with the faction stores. (An uncapped harvest drained the galaxy's debris so fast that every power shrank to two systems in 4 hours, so the cap matters.)
- **The target:** a system next to Brood space that isn't the Brood's, with a station (of a power it fights) or a power's outpost, where the most salvage was made lately, else the richest.
- **The wave:** an ordinary Brood offensive's size × `SURGE.k` 2.2 (8 to 30 ships; in practice about 24), a third to a half of them bombers, announced galaxy-wide ("☣ Brood surge: the Bloom is spilling toward …. N Brood ships, 2 minutes."), resolved as a Brood offensive, then News that it was beaten off or broke through.
- **Surge dials tried (6 Nov 2026, 150 galaxies, 16 h; Brood / unfinished):** as built 8% / 53% (94 galaxies); bar ×2 and no extra bar after a surge is beaten off 5% / 45%; 60 minutes between surges 3% / 40%; bar ×2 with waves ×3 (up to 40) 3% / 63%. None reaches the target alone.
- **Why galaxies stall (diagnosed 6 Nov 2026):** the powers ran short of Ferrite and Cuprite, not of goods. Their warehouses held 150 to 250 thousand credits of stores, mostly Crystal, Iridium and Aurorite (Halcyon at 6 h: 3,166 Crystal, 1,416 Iridium, 1,279 Aurorite against 80 Ferrite, 80 Cuprite and 1 Conduit), so about 70% of their offensives failed for want of Plate and Conduit and each launched about 2 an hour. Their miners dug whatever rock came up while their war machine (ships, garrisons, miners, haulers, capitals, hunter groups) runs on Ferrite and Cuprite. Surges made it worse, since every garrison rebuilt and every system retaken comes from the same Ferrite and Cuprite. The Brood, for its part, took about 7 systems an hour but held only 1.5: the powers retook them at once. The galaxy wasn't running dry (about 60k Ferrite and 51k Cuprite still in the fields, and loose debris near zero).
- **Two fixes (user, 6 Nov 2026: "do both"):**
  - **Miners dig what their power needs** (`mineSkip`, `MINE_SKIP` in `04_strategy.js`): a power's station, depot and outpost miners pass over Crystal, Iridium, Aurorite and Vantium rock while its warehouse holds over 300 of it, and go for Ferrite and Cuprite (as the Brood's grazers already did). A field with nothing else is still mined.
  - **A surge that breaks through digs in:** an outpost it takes is garrisoned by the wave's survivors (up to 12 ships, on top of the usual garrison); a station it razes is seeded at once with a Bloom Node grown from the surge mass (two frames' worth), with the survivors standing guard, and once the node takes root they become its garrison. Leftover kit flies home.
- **War check with both fixes (300 galaxies, 16 h):** Ostrova 30%, Varkesh 29%, Halcyon 29%, Brood 4%, unfinished 8%. The stalls are fixed and the powers are even; the Brood is short.
- **Why the Brood loses (diagnosed 6 Nov 2026, 8 galaxies × 6 h):** it gained 358 systems and lost 354, nearly all left empty: its Bloom Nodes lived a median 4 minutes. Most were razed by the powers' carriers parked next to Brood space (an AI carrier strikes any hostile depot next door every 150 s, and off-screen the strike meets only the depot's level, not its garrison), the rest by sieges and other capitals. And 87% of its offensives couldn't be kitted (short of Conduit, Plate and torpedoes, with about 100k credits of other stores). Surges themselves worked: 78 launched, 66 broke through, 64 dug in.
- **The user's answer (6 Nov 2026): Bloom Nodes should use Overgrowth to hold off carriers.** Built (`316_overgrowth.js`): a carrier's strike wing flies through the gate, so a gate sealed by Overgrowth now stops it (an off-screen carrier strike can't be launched across it, a live sortie can't be ordered across it, and one already on its way is called back). A Bloom Node with a hostile capital next door seeds Overgrowth on the gate between at once, from the Brood's stores or the surge mass, outside the usual two or three growths (one gate per node seeding at a time); it seals in 90 seconds like any other, and the far side's power can burn it off as before. The carrier itself can still come in (capitals don't use gates).
- **Also found (4 galaxies × 5 h):** every Bloom Node stays level 1 (the AI's module building, `devTick`, runs for the powers and the freeports but not the Brood); the Brood flies almost no capitals (2 Leviathans built in 20 galaxy-hours, 0.06 alive on average against 2 carriers per power: one at a time, none before minute 55, and rarely the kit); and the Brood has no answer to a capital next door (the powers' hunter groups, `threatTick`, don't run for it). Proposed: nodes grow, and the Bloom senses capitals (a Sporemaw hunting swarm at the carrier, the Leviathan to the node, an earlier and cheaper Leviathan). The user's answer is below (nodes grow and make capitals from raw ore); the hunting response isn't built.
- **War check, Overgrowth guard alone (150 galaxies, 16 h):** Brood 40%, Ostrova 16%, Varkesh 15%, Halcyon 13%, unfinished 14%. Overshoots: the dial is `OG.guardMax` (most guard growths at once).
- **The user (6 Nov 2026): "The Brood don't need parts or components: they convert raw ore into depot upgrades and capital ships. The Brood nodes upgrade with weapons, hull and shields, and make capitals."** Built (`322_bloom.js`):
  - **Nodes grow.** Every 60 to 100 seconds the Brood grows a module on one of its Bloom Nodes: weapons (the defence platform) or hull and shields (the hull and shield works), up to level 3 each, so a node climbs to depot level 3. Nodes facing an enemy (a hostile system or capital next door) are three times as likely to be picked. No crew (no life support needed).
  - (Superseded by the ore-for-everything rule below.) **The Bloom eats rock, not recipes.** A growth costs the mass of ore its kit would be made of (Alloy Plate is 3 t, and so on), in whatever ore the Brood has to spare: the node's own store first, then the hive's, most plentiful first (the hive keeps 150 Ferrite, 150 Cuprite, 100 Iridium and 50 Crystal back for its swarms), and last the hive's spare Alloy Plate and Conduit, digested back (60 plate and 40 conduit kept). The ore goes into the node's fortification (debris when it dies). Before this the Brood sat on thousands of tonnes of Iridium, Crystal, Aurorite and Vantium it had no use for, while Cuprite held everything up.
  - **Capitals grown at the nodes.** The Brood grows its Leviathan (one at a time, from minute 55) and Prowlers (up to 2) at the Bloom Node nearest the enemy with the fullest store, from the same mass of ore; the hive's old parts-based build is off (`CAP_BROOD_OWN`). In 3 galaxies × 5 h: nodes mostly at level 3, 3 Leviathans and 41 Prowlers grown, Brood capitals alive 0.53 on average (from 0.06).
- **Overgrowth guard cap (150 galaxies each, full Bloom build; Brood / unfinished):** no cap 40% / 9%; 1 at once 14% / 9%; 2 at once 12% / 4%; 3 at once 19% / 4% (Ostrova 29, Varkesh 24, Halcyon 23). `OG.guardMax` is 3.
- **Why the Brood stays under 20% (6 Nov 2026, 20 galaxies × 10 h):** it either snowballs or never starts. In the galaxies it lost, its peak was about 5 systems (median, 300 galaxies) and it held 1 to 4 at a time; in the ones it won, it had a Leviathan or two alive and its hive ore grew to 5,000 to 14,000 t. In every galaxy it lost it never grew a Leviathan: its hive sat at the swarms' reserve (about 450 t) all game, because node growth spent every spare tonne first (about 4,500 t an hour, mostly on nodes razed at level 1, about half by carriers), and 85% of its swarms still couldn't be kitted. Its ore: about 15,000 t an hour in (11,000 from its nodes' mining, 3,300 grazing, raid loot), out on swarms (6,000), node growth (4,500), new nodes (1,400), distress answers (1,400) and life support (1,200).
- **The user's rules (6 Nov 2026): "All Brood ships are just made with ore. All Brood upgrades are made with just ore, they do not need parts or kits or anything. Rework the build priority order to make sure it has enough defence and then do upgrades to the nodes and then do capital ships."** Built (`322_bloom.js`, rewritten):
  - **Ore, not parts, for everything.** When a Brood store (the hive, its muster, a node's store, the surge mass) is asked for a kit it hasn't got, it grows the missing parts there and then from its ore, by mass, most plentiful ore first. The ore changes kind but not mass; the ledger books the change as "Bloom transmutation" (`S.bxm`), so it stays exact. Node modules and capitals take the ore itself.
  - **Spending order:** 1. defence (garrisons at the hive and every node made up to strength, miners, the guard Overgrowth against carriers, ships answering an attack); 2. node upgrades (the next module, front nodes first, hull first); 3. capitals (Leviathan, then Prowlers); 4. everything else (swarms, surges, Seeders, ordinary Overgrowth, capital wings). Each step may only spend the hive's ore beyond what the steps before it still need (`bloomHold`); a node's own store pays for its own growth first.
- **Balancing the all-ore Brood (150 galaxies each, 16 h; Brood / Ostrova / Varkesh / Halcyon / unfinished):** as built 53 / 12 / 11 / 9 / 13 (it runs away); swarms back to their old size (`BAL.brN` 2, up to 10) 51 / 13 / 13 / 14 / 8; grazing back to 300 cap and 6 a bite 34 / 21 / 21 / 22 / 0; one guard Overgrowth at a time 28 / 25 / 18 / 12 / 14; grazing back plus one guard 15 / 35 / 22 / 22 / 5; grazing back plus 2.0 bites a tick 31 / 27 / 18 / 17 / 5; **grazing 300 cap, 5 a bite, 1.6 bites a tick: 22 / 26 / 22 / 24 / 4.** Grazing is the dial once the Brood can use any ore. Set in `BAL` (`brGrazeCap:300,brGrazeN:5,brGraze:1.6`, from 450, 9, 2.7; grazing 3.2 after the Hollow Relay's removal, with the Trade Charter quartered). The bigger swarms (`BAL.brN` 5, `BRSW`) and the guard cap of 3 stay.
- **Confirmed (300 galaxies, 16 h, 6 Nov 2026): Ostrova 30%, Halcyon 26%, Varkesh 25%, Brood 18%, unfinished 1%**; median win 6 h. With the 150-galaxy run (Brood 22%) the Brood averages about 19%.
- **Not built yet:** defence bounties and the surge job, the pulsing map marker and target countdown, Hive Ships and the Gullet in the wave, the powers' shared response and war weariness. These come after the balance check.

**The user's idea:** a Brood surge is a big, telegraphed Brood event the whole galaxy sees coming, and **the more the powers fight, the more the Brood surges**: the salvage their wars leave behind feeds it.

**The user's choices:**
- Fed by the salvage of war.
- One big wave against one target.
- Defence bounties for contractors.
- A short warning (2 minutes).

**The surge meter: war feeds the Brood**
- Every ship destroyed anywhere in the galaxy adds its **salvage**, the worth of its wreck and debris, to a galaxy-wide **surge meter**. A power's capital adds a lot, a fighter a little.
- Kills inside Brood space, or of Brood ships, don't count: the Brood doesn't feed on itself.
- **Proposal:** salvage made near Brood space counts double, and the meter drains slowly in peacetime (about a tenth an hour), so a quiet galaxy rarely surges.
- **When the meter is full, the Brood surges** and the meter empties.
  - A long war between two powers will bring one on. Peace and ceasefires starve it.
  - This gives leaders, and you, a reason to end wars that drag on.
- **Proposal: the bar grows with the Brood.** The more systems it holds, the less salvage it takes to fill. A Brood that is already spreading surges more often.
- **Seen in the galaxy:** a "Brood stirring" gauge on the galaxy map, and a News item when it passes half and again near full ("The Bloom stirs: the war's dead are feeding it").

**The surge: one big wave at one target**
- **Target.** One system next to Brood space that isn't the Brood's, preferring:
  1. where the most salvage was made lately, since the Brood goes where the dead are;
  2. failing that, the richest border system.

  It can be a power's system, a freeport's, or yours.
- **Warning: 2 minutes.**
  - A galaxy-wide News item ("☣ Brood surge: the Bloom is spilling toward Glass Shallows. 2 minutes.").
  - A pulsing marker on the map.
  - In the target system, a red alert with a countdown.
- **The wave.** A single massive assault, sized by the meter: several times a normal Brood offensive, with Hive Ships and (once the Brood holds eight systems) a Gullet. It comes through the target's gates from Brood space and goes for the station.
- **Outcome.**
  - **It holds** if the wave is beaten off within the surge's time (proposal: 8 minutes) or before the station falls. The Brood falls back, and the meter's next fill comes slower (proposal: the bar is 25% higher for the next surge).
  - **It falls** if the station falls. The system falls to the Brood the usual way (a power's station razed or overgrown; your base captured or destroyed as today).

**Contractors: defence bounties**
- **While the surge lasts, every Brood ship killed in the target system pays a defence bounty** on top of the normal Brood bounty. The power whose system is hit pays it: the Compact at a freeport, and nobody at your own base (you're defending your own).
  - **Proposal:** about double the normal Brood bounty, with Hive Ships and the Gullet worth a great deal.
- **A distress call during a surge brings everyone:** every power's ships nearby answer, as in Brood space today, whatever their relations.
- **On the Jobs board:** the surge shows as a job, "☣ Hold Glass Shallows against the surge", with its bounty and countdown, at every station within reach (proposal: 4 jumps).

**The powers' response**
- Leaders treat a surge as a shared threat. Ships within reach break off other fighting to defend it, and a power at war with the target's owner may still send help (Honourable, Zealous) or hold back and hope (Opportunist, Ruthless).
- **War weariness:** a surge brought on by a war counts against that war ("our dead fed the Bloom"), making a ceasefire likelier afterwards.

**Your own faction.** If you've declared and the surge hits your base, your stand-in (sleep mode) defends it as an attack.

**Balance.** Surges make the Brood spikier, and wars feed it. The 20% target is checked by the war check (16 h) once built, and the meter's size and the wave's strength are the dials.

**Open questions:**
1. **Should the Brood actually eat the salvage?** (Built: yes, see above.) Brood grazers could drift to battlefields and consume uncollected debris into their own stores, so goods move rather than vanish and the ledger stays exact. Contractors would then race them for salvage.
2. **Count the player's own kills?** The proposal counts every destroyed ship, yours included.
3. **Only one surge at a time?** The proposal allows one, with at least 30 minutes before the next. (Built that way.)

### Corporations with money: shares, struggles, product tweaks and market surges (proposal 5 Nov 2026; rules decided through simulation v17, 6 Nov 2026; not built)
**Status (user, 6 Nov 2026): pilots trading shares is tabled.** The design for it is written below ("Pilot share trading: designed, not built") but not built or published. The makers' money, shares, dividends and CEOs run in the background, and what the makers do (R&D projects, materials runs, trials, spying, sabotage, product tweaks) reaches pilots as missions and news.

**The user's idea** (and, 5 Nov, that AI buyers and sellers should choose by each product's actual stats and their own needs):
- market surges;
- stocks in the corporations;
- corporations with limited money, so that if their products don't sell they start to fail;
- makers tweaking their products' stats in response.

**The user's choices:**
- **Market surges** are three things: demand spikes for goods, a maker's shares booming, and a product craze.
- **Shares** pay dividends and can be traded.
- **A maker that runs out of money** struggles first, then fails, and a new maker opens in its place later.
- **Products are tweaked** by the maker itself, from its sales.

**Today:** the twelve makers' works build parts from their station's components and sell them on that market. The money goes to the station's owner, and the makers themselves have no money and never change.

**1. Every maker has its own money**
- **A treasury per maker**, starting with the galaxy (proposal: 20,000 cr).
- **Income:** every sale of its parts, on any market. The station's owner keeps a cut as market dues (proposal 15%).
- **Costs:**
  - Its works buy their components from the market they sit in, at that market's price, paid to the station's owner. Today the components are taken without payment.
  - Running costs per hour (proposal: 500 cr plus 100 cr per product line).
- **Buyers besides you** (without them most makers would fail in a single-player galaxy):
  - **The powers refit their fleets from their home makers**, buying parts for their warehouse every hour, more at war. Each ship they build draws one or two parts from it, and its wreck spills them, so "the war uses the same stock" (stage 7's not-yet) comes true at last, and a losing power buys a lot.
  - **Freeport merchants carry parts** between markets as they carry components today.
  - **AI contractors** buy now and then.
- The ledger stays exact: parts and components only move, and credits only change wallets.

**1a. AI buyers choose on the products' actual stats** (user, 5 Nov). Every AI buyer has a role, and each role values the stats that matter to it:

| Role | Values most |
|---|---|
| Fighter pilots, and a power's fighters, bombers and escorts | Shield, hull, weapon damage, energy draw |
| Haulers | Hold, guard drones (the Drone controller's toughness and damage), top speed |
| Miners | Mining rate, charges, hold, guard drones |
| Scouts | Scanner reach, speed |

- **Scoring.** For each slot a buyer needs, it scores every product on sale: what the product's bonus and drawback do for that role, per credit of price, plus a little loyalty to its home's makers.
- **Choosing.** It buys the better-scored products more often, not always: a weighted choice, so a product a little behind still sells some. A shield that protects more sells more to fighters; a Drone controller with tougher drones or a cargo module with more hold sells more to haulers.
- **Merchants** carry the parts that score best with the buyers at their destination, so a good product spreads across the galaxy and a poor one sits.
- **Makers tweak toward their buyers.** A line that isn't selling gets the tweak that most raises its score with the roles that buy that kind of part: more shield for a shield that fighters pass over, tougher drones for a controller that haulers ignore. It no longer picks at random.
- **Engines:** drives and reactors are still upgraded in place rather than fitted as parts (the "systems as parts" not-yet), so for now haulers weigh speed through the products' own top-speed effects (the cargo modules' drawbacks). If engines should be products, systems become parts first (open question 4).

**2. Struggling, failing, and a new maker**
- **Struggling.** When its treasury falls below two hours of running costs:
  - it cuts its prices (10% to 25%);
  - it tweaks its unsold lines (section 3);
  - it stops building lines that don't sell;
  - a News item says so ("Brightline Emitters is in trouble: prices cut").
- **Failing.** At an empty treasury:
  - its works close and its unsold stock is sold off cheaply on its market;
  - its shares become worthless;
  - its line leaves the markets as the last units sell;
  - parts already made keep working and keep its name.
- **A new maker opens in its place** later (proposal 30 to 60 minutes):
  - a new name, at the same home;
  - new products in its home's character (traits rolled from that power's or freeport's leanings);
  - a fresh issue of shares at a low price, a chance to buy in early.

**3. Makers tweak their products from their sales**
- Each line's sales are counted, and every **review** (proposal: 20 minutes) the maker looks at them.
- **A line that hasn't sold** gets one tweak, the one that most raises its score with its buyers (1a), from these:
  - a bigger bonus (+2 to +4 points);
  - a smaller drawback;
  - or a lower price (−10%).
- **A best-seller** is left alone, or its price rises a little if it keeps selling out.
- **Tweaks only ever improve a product, never worsen it,** so they apply to every part of that line, fitted ones included, and need no versions. A part shows its tweak history ("Brightline Laser, revised twice: +14% damage, +6% energy draw").
- **Caps** keep it sane (proposal: a bonus at most +25%, and a drawback can shrink to nothing but never turn into a bonus).

**4. Shares**
- **Each maker has 100 shares.** Its home (the power, or the Compact for a freeport maker) holds 60, and 40 trade.
- **Price:** the maker's worth (its treasury plus a multiple of its recent profit) divided by the shares. Recalculated at each review, so it follows sales, crazes and struggles.
- **Buying and selling.** Pilots buy and sell at the current price (a 3% spread), from the Company screen → Economy → **Corporations**.
  - Your money goes to the maker's treasury, so **investing keeps a struggling maker alive**.
  - Selling draws on its treasury, so a run of selling can sink it.
- **Dividends:** at each review, a maker in profit pays out part of that period's profit (proposal 40%) per share. Its home's share goes to its treasury.
- **Failure:** shares become worthless.
- **The Corporations list** shows, for each maker:
  - its home and state (thriving, steady, struggling, craze);
  - its treasury trend and share price, with a line of its recent history;
  - your shares and dividends paid, with buy and sell buttons.

  A market tile shows its maker's state too.
- **Multiplayer:** every pilot holds their own shares. The host runs the markets.

**5. Market surges**
- **Demand spikes.** For a while (proposal 20 to 40 minutes) a good is badly wanted somewhere:
  - its buy price there jumps (×1.6 to ×2.5);
  - the station posts a standing order on the Jobs board ("Wanted at Glass Shallows: 40 torpedoes");
  - the galaxy's News and the market tile (↑) show it.

  They come from what is happening:
  - the war: munitions, plate and hull kits at the front;
  - a Brood surge: torpedoes and missiles at the target and its neighbours;
  - a power building a station or capital: frames and keels;
  - a comet: its ore floods the nearby markets and the price falls, the other way round.

  Proposal: one or two at a time.
- **A product craze.** A line that sells out again and again becomes the thing pilots want:
  - AI contractors and merchants buy it everywhere;
  - its price climbs;
  - its maker's treasury and share price boom.

  It ends after a while (proposal 40 minutes). Often a slump follows, prices easing and the shares sliding back.
- **A share boom.** A craze or a run of strong reviews sends a maker's share price up fast, and it can overshoot and fall back. Buying early in a craze pays; buying at the top doesn't.

**Balance and checks**
- The galaxy's credit flows change: makers' treasuries become wallets, and the powers spend on refits.
- The powers' spending on refits feeds the war check, which must still give the Brood about 20% and the powers about 25% each.
- A **galaxy economy check** (an AI-only run of several hours) should show some makers thriving, a few struggling, and roughly one failure and replacement in a long galaxy, not a collapse.

**Open questions:**
1. **Starting capital, running costs and market dues:** the numbers above are first guesses.
2. **The powers' refit buying** is the biggest piece of work here: AI ships drawing parts from their warehouse when built. Do it now, or start with merchants and AI contractors as the buyers and add it later?
3. **Your own brand:** should your Depot's brand be able to issue shares too, later, so other pilots can invest in you?
4. **Engines as products:** turn drives and reactors (and shields and armour) into fitted parts so makers can sell better engines? It's the larger "systems as parts" change, which would come first.

**Simulation, 5 Nov 2026** (report: https://claude.ai/artifact/TXz37kLRJcGkfqaoAiWQhC). A model of this proposal on the game's real makers, lines, traits, prices and component costs, with buyers choosing by stats per role (1a), 200 galaxies of 16 h per setting:
- **As proposed it fails:** 3.9 failures per galaxy, none free of them. A sale earns a maker only 30 to 60 cr, so the best maker clears about 350 cr an hour against 500 + 100 per line; the makers with the most lines (Coldwater Prospecting, Ember Wake Drives, Quicksilver Hullworks, Spirewright) run out first.
- **Calibrated (C):** start 3,000 cr; 80 cr an hour + 20 per active line; a line with no sale for 2 h and full shelves shuts down (no cost) until a spike or craze for its kind; the works keep 3 h of running costs in reserve; no price below 1.1× component cost after dues; 3 tweaks per line. Result: 0.17 failures per galaxy (only Coldwater Prospecting), busy makers double their money and share price, and the 11- and 16-line makers lose about half. 120 cr an hour gives 0.48.
- **Very high boosts without a limit:** unsold lines climb to the +25% cap in about 3 h; by 16 h, 59% (as proposed) to 76% (calibrated) of lines have a stat at +20% or more, many stack 4 or 5 stats at the cap (up to +150%), and they take about 30% of sales. A 15% cap still stacks; a 300 cr tweak cost bankrupts everyone. 3 tweaks per line keeps every tweak within +12 points.
- **Tweaks must be limited to the stats each kind of part really changes** (the model gave landing kits, jammers and cargo hooks +25% damage, and scanners +25% speed).
- The model is in `tools/corpsim/` (see its README); re-run it after any change to the numbers.

**Simulation v2, 5 Nov 2026 (the user's rules):** every upgradable system (Drive, Reactor, Shield Emitter, Weapons as fire control, Armor, Blast Rig, Cargo Hold) is a part makers sell; every maker part trades its strength for a weakness that makes sense for its kind (at least half the strength; no stat past +25%, counts past +2), and standard parts stay at zero; no sale below 15% over component cost after the station's cut and fees; demand moves only wanted parts' prices (sold out or bought 1.5x its fair share: +6%, up to 1.6x list; bought below its share with full shelves: -3%, down to the profit floor; unwanted parts keep their price); a part bought less than half its fair share over 2 h is disliked and gets up to 3 tweaks an hour apart (a strength +2 to 4 points with the weakness growing to match, or the weakness moved), then is replaced by a new product (300 cr) and its unsold stock broken back into raw ore. 200 galaxies of 16 h:
- Every sale clears 15%; end prices median 1.04x list (17% above 1.2x, 10% below 0.9x).
- System parts are 52% of sales and 62% of the makers' money; the six freeport makers outsell the six at the powers' homes (all three powers refit at the freeports).
- About 30 tweaks a galaxy on 18 of the 39 trait lines; 16 recover. 1.1 products replaced a galaxy, the first at about 11 h (mostly Refit's and Mirrorwater's guns, Spirewright's reactor, Ember's drive); about 4 parts, 73 units of raw ore, go back.
- Boosts stay low: 5% of maker parts reach +20% (only the Spirewright scanner, which starts at +25%), the average part is +4.8 points net of its weakness, the highest +13.
- 1.0 failures per galaxy (Spirewright, Hold Foundry) at 80 + 20 per line; 0.2 at 60 + 15.
- 14 of the game's 20 trait parts need a weakness added or raised (the report lists them); Coldwater Refit's gun and laser have only a weakness.
- Open: where the broken-down ore goes; Refit's weakness-only lines; system grades (makers sell Mk1 to Mk5, or upgrades stay); power-home makers at the freeports; Unbound buyers for Unbound gear.

**Simulation v3, 5 Nov 2026 (the user's next rules):** no upgrades at all: every system, weapon and utility is a part at one level, and products differ only in their trade-offs (a system part costs today's Mk2 recipe); the Unbound's gear (jammer, cargo hook, hidden container, cargo scanner) stays outside the corporations, bought and sold the old way; a replaced product's unsold stock goes back to raw ore in the station that holds it (the maker is not paid); each galaxy deals the makers a random line-up (2 to 3 trait lines and 1 to 2 standard lines per kind of part, a maker three times as likely to get the kinds its name suggests) with traits rolled afresh; each maker has a CEO trait (Penny-pincher, Premium, Innovator, Expansionist, Cautious, Generous, Discounter, Restless) kept until one of its products fails its three tweaks or its shares fall 40% below their peak under that CEO (2 h minimum), then the board brings in a new one. 3,000 cr start, 120 cr an hour + 30 per active line. 200 galaxies of 16 h (`tools/corpsim/run_v3.py`):
- 0.73 failures a galaxy (47% none), 141 of 146 at the powers' home stations; six different makers top the sales across galaxies, always one at a freeport (all three powers refit there); a maker's sales swing several-fold between galaxies.
- Freeport makers' shares end at a median 73 cr (from 30), the powers' makers' at 39, peaking in the first hour.
- 2.3 CEO changes a galaxy (1.8 after a failed product, 0.5 after a share fall); returns 1.3%/h (Restless) to 3.6%/h (Penny-pincher); Premium fails most.
- 15% of buyers find no part of the kind they want where they shop (random line-ups leave gaps).
- Every sale clears 15%; 2% of maker parts reach +20%; average +5.4 net.
- Open: freeport advantage (power makers also at freeports, or powers buy their own first?); standard parts at every station; CEO balance (Penny-pincher strong, Restless weak); the board's trigger (40% or 25%); a failed company's stock; free seed stock.

**Simulation v4, 5 Nov 2026 (the user's answers):** every corporation also sells at the three freeports; every station keeps standard parts (the old way) for respawns and for buyers who find no maker's part of the kind; random galaxy events so the CEOs and supply and demand don't control the market alone: a power's famine (refits halve, components at its home +25%, buyers there pay 10% less but never below a maker's profit floor), feast (refits +50%, contractors twice as likely to shop there, buyers pay 10% more) or plague (refits -40%, half the contractors stay away, works at half speed), and galaxy-wide war scares (refits +50%, more fighter parts), ore booms (components -15%) and shortages (components +30%); about one every 90 minutes, lasting 1 to 2 hours. The profit floor counts what each part cost to build. 160 cr an hour + 40 per active line. 200 galaxies of 16 h (`tools/corpsim/run_v4.py`):
- 0.80 failures a galaxy (40% none); every maker tops the sales in some galaxy; the powers' makers end at a median 63 cr a share, freeport makers at 54, and freeport makers now fail most (73%). Selling only at home: 2.5 failures.
- While they last, events move the affected makers' profits: famine -54% (sales -12%), shortage -44%, plague -9% (sales -12%), ore boom +22%, war scare +25% (sales +26%), feast +27% (sales +18%); over a galaxy they even out (0.76 failures without events).
- 4.5 CEO changes a galaxy, a little more often during events; Penny-pincher 3.3%/h best, Premium 1.2%/h worst, Restless ousted 56%.
- 7.5% of purchases fall back on a station's standard part; median price 1.12x list; every sale clears 15%.
- Open: a freeport home edge for freeport makers; event strength and more events (Brood surges, a pirate blockade); standard parts' price; CEO balance.

**Simulation v5, 5 Nov 2026 (the user's answers):** every maker sells at every station; no random line-ups: each maker makes the same products with the same starting traits in every galaxy (the game's lines with the trade-off fixes, plus v2's system lines; Unbound gear left out). CEOs and events stay random, and a product that fails its three tweaks is still replaced by a new one with new traits. 120 cr an hour + 25 per active line (9.2 lines a maker). 200 galaxies of 16 h (`tools/corpsim/run_v5.py`):
- 0.65 failures a galaxy (47% none); Spirewright 41, Hold Foundry 39 and Wakefire 29 of 129 failures in 200 galaxies.
- The line-up decides who leads: Archive Dynamics is top seller in 62% of galaxies, Marchgun 21%; the top four (Archive, Marchgun, Quicksilver, Ember) each own the only standard line of one or two systems. Without events (0.59 failures) or without CEOs (0.65) the same makers lead; v5 with random line-ups: 0.09 failures, all twelve lead somewhere.
- CEOs: Penny-pincher, Expansionist and Discounter 5.2-5.4%/h, Premium 3.3%/h and most failures; Restless ousted 56%.
- Every sale clears 15%; median price 1.14x list; 1% of purchases fall back on station standard parts; 8% of maker parts reach +20%, average +5.7 net, highest +14.9.
- Open: one standard line per system makes its maker the leader (two makers each, or stations sell standard systems?); the weak three (Spirewright, Hold Foundry, Wakefire); reroll starting traits each galaxy for variety; Premium CEO balance.

**Simulation v6, 5 Nov 2026 (the user's answer):** standard parts are no longer corporate items: every faction's stations stock the standard part of every kind (the old way), always in stock at list price, and makers sell only their 39 trait lines (about three each) at every station. Line-ups stay fixed; CEOs and events random. 120 cr an hour + 25 per active line. 200 galaxies of 16 h (`tools/corpsim/run_v6.py`):
- Standard parts take 45% of purchases (most for guns and cargo holds); 0.23 failures a galaxy (79% none), Coldwater Prospecting 38 of 46 (its mining lines sell 210 cr an hour).
- Leaders closer: Refit top seller in 29% of galaxies, Marchgun 27%, Brightline 20%, Archive 17%; median end share price 60 (Marchgun) to 30 (Wakefire).
- About 59 tweaks and 5.5 replaced products a galaxy; CEOs: Discounter 3.2%/h best, Premium 0.1%/h worst (a premium price loses to the standard part on the same shelf).
- 150 + 35 per line gives 0.77 failures but most makers shrink.
- Open: Coldwater Prospecting's line-up; standard part prices; Premium CEO; running costs.

### Corporate R&D: grades by invention, and corporate missions (proposal 5 Nov 2026; rules decided through simulation v17, 6 Nov 2026; not built)
The user's direction after the v6 simulation: every maker launches its products with minimal traits; a maker whose product can't compete invests in an upgraded part; grades come back, but only through R&D, to win market share; R&D takes time, materials runs, missions, sabotage and espionage; random galaxy events are removed; a finished project releases an upgraded product line.

**What it replaces**
- **Upgrades in place go.** No more Mk 1–5 system upgrades or part-grade upgrades at a dock. A better drive is a better *part*: a higher grade bought from the maker that invented it.
- **The random galaxy events (famine, feast, plague, war scare, ore boom, shortage) are dropped** from the corporate economy. Competition and R&D drive the market instead.
- **"Replaced after three failed tweaks" becomes "R&D after the tweaks fail".** A product that loses doesn't vanish; its maker tries to leapfrog it.
- **Unchanged from v6:** factions stock grade 1 standard parts; makers sell their trait lines at every station; trade-off rule; every sale clears 15% after the station's cut and fees; CEO traits.

**Launch:** every product line starts at **grade 1** with **small traits** (proposal: a 4 to 8 point strength, half that as its weakness), barely different from the standard part. Who wins at first is mostly price, position and the CEO.

**When R&D starts** (proposal):
- one of a maker's lines is losing: bought less than half its fair share over 2 hours, after its tweaks (proposal: up to 2 small ones), or
- a rival has released a higher grade of the same kind and is taking its share.

The maker opens a **project for that kind at the next grade** (grade 2 first, up to 5), if it can fund it. A maker that can't fund it keeps struggling, and may fail.

**A project's stages** (each shown on the maker's page and in the News):
1. **Funding.** Cost rises steeply with grade (proposal: G2 1,500 cr, G3 4,000, G4 9,000, G5 18,000). It comes from the maker's treasury, or from issuing new shares, which lowers the share price.
2. **Design.** Lab time at the maker's home works (proposal: G2 30 min, G3 60, G4 90, G5 120, game time). A progress bar; espionage can copy it, sabotage can set it back.
3. **Materials.** The prototype needs the grade's components plus rare inputs (lattice, cores, matrix, rare ore) delivered to the home works. They're posted as **materials-run contracts**; NPC haulers fill them slowly if players don't.
4. **Trials.** The prototype must be flown: a **test-flight mission** (fit it and fight, mine or haul until the data is logged). NPC test pilots do it more slowly. A sabotaged prototype fails trials and is rebuilt.
5. **Launch.** A new product line, "Ember drive G2", with traits rolled under the trade-off rule. A launch batch ships to the stations, and the News announces it. The old line is retired at once (decided below).

**What a grade does:** each grade raises the part's base stats by about 1.5 times today's steps (decided below). Price follows the grade's component cost. Contractor Rating still gates which grades a player may fit, and the powers' AI fleets buy up to the grade their tech allows.

**Rivals fight back.** AI makers run espionage and sabotage against each other through NPC agents, and post the same work as missions for players. It's a grey area (decided below): the powers don't treat it as a crime; the victim maker puts a bounty on agents it catches and remembers who they worked for.

**Corporate missions** (a Corporations filter on the Jobs board; paid from the posting maker's treasury):
- *R&D work:* **Materials run** (deliver components to a maker's works by a deadline); **Rare ore contract** (mine a specific ore for a project); **Prototype escort** (the prototype to a test range or another lab); **Test flight** (fly the prototype until the trial data is logged); **Data courier** (carry research cores between a maker's stations); **Launch delivery** (the first batch of a new line to several stations, fast).
- *Espionage:* **Data tap** (dock at a rival's home and hold a scan near its works without being caught); **Convoy read** (cargo-scan a rival's materials convoy to learn what it's building); **Lift the prototype** (raid a rival's prototype escort). Success advances the client's project and can expose the rival's.
- *Sabotage:* **Intercept materials** (destroy or steal a rival's shipment; its project waits); **Plant a fault** (dock and tamper with a rival's prototype; it fails trials); **Poach an engineer** (carry a rival's researcher to your client; your project speeds up, theirs slows).
- *Security:* **Works patrol** (scan and chase off saboteurs around a maker's home); **Convoy guard** (escort a materials run against raiders and agents); **Counter-intelligence** (hunt a rival's agent ship before it leaves the system).
- *Market:* **Fleet tender** (a power asks for, say, 40 shield emitters; makers bid; deliver the winner's batch); **Demo run** (take a demo unit to a power's station to win its refits for a while); **Market survey** (log price boards at several stations for a maker's planners).
- *Company life:* **Recall run** (haul a retired line's unsold stock to a scrapper to be broken into ore); **CEO transfer** (fly a new CEO to headquarters, maybe under threat); **Shareholder vote** (own enough shares and you vote on which kind a maker researches next).

**Simulation plan (v7, once the rules are agreed):** grade-1 launch with small traits; R&D projects with funding, lab time, materials and trials, filled by NPCs at measured rates; rival espionage and sabotage at proposed rates; no galaxy events. Measure how often projects start and finish, which grades the galaxy reaches by 16 hours, failures, share prices, and how many missions a galaxy offers players.

**Decided (user, 5 Nov 2026):**
- **A launch retires the old line at once.** Its unsold stock is broken into raw ore in the station that holds it.
- **Grade steps are bigger than today's, not quite double:** about 1.5 times (weapons and utilities per grade: damage +15%, rounds +37%, mining rate +22%, hold +7.5%, scan reach +30%; systems: today's Mk steps times 1.5).
- **Up to 2 small tweaks first;** R&D only if they don't work.
- **Espionage and sabotage are a grey area:** not crimes to the powers. Only the victim maker puts a price on you (its bounty, and its standing with you).

**Open:** can a player's Depot brand run R&D projects too?

**Simulation v7, 5 Nov 2026** (`tools/corpsim/sim7.py`, `run_v7.py`; report: https://claude.ai/artifact/TXz37kLRJcGkfqaoAiWQhC). v6's market, no random events, grade 1 launches with small traits (at most 6 points), up to 2 tweaks an hour apart, then an R&D project for the next grade (funding G2 1,500 / G3 4,000 / G4 9,000 / G5 18,000 cr with 3 h of running costs kept back; design 30 to 120 min; materials 20 to 60; trials 15 to 30), launch retires the old line (stock to ore); grades add about 1.5 times today's steps to the main stat (grade costs: the part-upgrade components); powers' AI buys up to G3; rivals sabotage about once every 8 h (works 60%, 30% against a Cautious CEO) and spy once every 10 h per rival. 200 galaxies of 16 h:
- 7.4 projects and 6.6 launches a galaxy, the first at about 6.5 h; a G2 project takes about 1.6 h; nothing passes G2 in 16 h; G2 is 5% of sales.
- Failures 0.65 a galaxy against 0.22 without R&D: weak makers spend their reserve and don't recover. At 32 h: 3.7 against 1.8.
- About 41 corporate missions a galaxy (materials runs and rare ore 7.2 each, prototype escorts and test flights 6.8, launch deliveries 6.6, sabotage and security 2.5, espionage 1.9); spying and sabotage barely change outcomes at these rates.
- Tuned (1 h judging, 30 min between tweaks, half-price R&D, 8 h reserve): 13.4 launches, first at 5.5 h, 0.50 failures, 83 missions; G3 in 71 of 80 32-hour galaxies.
- Recommended: the tuned rules plus a lifeline for weak makers (new shares, a power's sponsorship, or player investment). Open: which lifeline; stronger rival pressure; grade pace; Depot brands and R&D.

**Decided (user, 5 Nov 2026, evening):** shorten the timeline (judge products over 1 hour, tweak every 30 minutes, R&D at half price: G2 750 / G3 2,000 / G4 4,500 / G5 9,000 cr, funded only with 8 h of running costs spare); **the powers have tastes**: their refits favour the equipment and traits of their doctrines (Halcyon: shield emitters twice as often, lasers, drives; values shield capacity and recharge and speed, less hull. Varkesh: armour twice as often, guns, fire control, torpedoes; values hull and damage, less speed. Ostrova: reactors twice as often, fire control, scanners; values energy capacity and recharge and tracking, minds power draw less); makers weigh tweaks by all their buyers, the powers' tastes included; **spying speeds up the spy's own R&D** (a quarter off its current project, or a 30% head start on the next one's design); **sabotage only slows the target's** (design +20 min, materials restarted, or trials failed).

**Simulation v8** (`tools/corpsim/sim8.py`, `run_v8.py`), 200 galaxies of 16 h: 15.2 projects and 14.1 launches a galaxy (v7's timeline: 7.4 and 6.7), first launch 5.4 h (6.5), grade 2 at 13% of sales, about 88 corporate missions (5.5 an hour); failures 0.56 (0.22 without R&D); reactors, armour and fire control the most upgraded kinds; Varkesh buys 26% of its refits from Marchgun (21% without tastes), Halcyon 17% from Brightline (14%), Ostrova 15% from Archive (13%); about 4.3 spy successes and 2.8 successful sabotages a galaxy, barely moving totals. Over 32 h: 22 launches, grade 3 in 95% of galaxies, 3.7 failures. Open: shorter project stages; a lifeline for weak makers; stronger tastes; stronger rival pressure.

**Decided (user, 5 Nov 2026, evening): the first R&D launch at about 3 hours.** Simulation v9 (`tools/corpsim/sim9.py`, `run_v9.py`) gets there with: products judged on 45 minutes of sales and less evidence, tweaks every 15 minutes, stages of design G2 15 / G3 30 / G4 45 / G5 60 min, materials 10 to 20, trials 5 to 15, and 6 h of running costs kept back. 200 galaxies of 16 h: first launch 3.0 h (2.3 to 4.0), 19 launches, grade 3 in 26% of galaxies, grade 2+ at 24% of sales, about 104 missions; failures 0.84 (0.17 without R&D). 32 h: grade 3 in 98%, 4.0 failures (1.4 without R&D).

**Weak makers** (defined for the user): makers whose products earn barely more than their running costs, or less, because few buyers fit what they make. Measured without R&D (sales after the station's cut and fees, minus components, per hour, against running costs): Coldwater Prospecting 105 against 245 (mining gear), Wakefire 171 against 170 (missile and torpedo launchers), Spirewright 209 against 195, Hold Foundry 213 against 195; the rest clear 100 to 330 cr an hour. Without R&D only Coldwater Prospecting fails; with R&D the other three fail often too, spending their small savings on projects that don't win back enough. Options offered: better line-ups, a power's sponsorship, funding by new shares, player investment.

**Decided (user, 5 Nov 2026, evening): divide the goods more evenly, so every maker has at least one solid line.** Simulation v10 (`tools/corpsim/sim10.py`, `run_v10.py`) uses this fixed line-up of 39 trait lines (solid lines, the parts every hull fits, in caps; each system part, the gun and the laser made by 2 or 3 makers): Wakefire GUN, FIRE CONTROL, missile, torpedo; Teal & Corvane DRIVE, ARMOUR, cargo module, drone controller; Archive REACTOR, SHIELD, scanner; Spirewright REACTOR, FIRE CONTROL, mining laser; Marchgun GUN, FIRE CONTROL, missile; Brightline SHIELD, LASER, scanner; Ember Wake DRIVE, REACTOR, cargo module; Coldwater Refit DRIVE, SHIELD; Mirrorwater GUN, LASER, torpedo; Hold Foundry ARMOUR, CARGO HOLD, charge launcher, blast rig; Quicksilver ARMOUR, CARGO HOLD, cargo module; Coldwater Prospecting CARGO HOLD, mining laser, blast rig, drone controller. Lines a maker already made keep their traits; new ones get small traits rolled once and fixed.
- Without R&D, eleven makers clear 73 to 191 cr an hour after running costs (Prospecting -32, from -140); failures 0.02 a galaxy.
- With R&D: 0.66 failures (0.84 with v9's line-up), spread across makers; eleven makers top the sales somewhere (Wakefire most, 20%); first launch 3.1 h, 18.8 launches, 103 missions. 32 h: 3.7 failures, spread across every maker.
- Open: one fewer mining line for Coldwater Prospecting; a lifeline for makers that lose R&D races.

**Decided (user, 5 Nov 2026, evening): mining lines should be popular, especially for Varkesh; the powers' haulers and scouts buy parts too.** Simulation v11 (`tools/corpsim/sim11.py`, `run_v11.py`): the powers refit their whole fleets, parts an hour beside 18 for warships: Halcyon 9 mining, 15 hauling, 3 scouting; Varkesh 18, 6, 3; Ostrova 9, 7.5, 7.5. Tastes added: Halcyon favours cargo holds and modules and values hold; Varkesh favours mining lasers, charge launchers and blast rigs and values mining yield; Ostrova favours scanners more. All miners buy their mining gear three times as often as other parts. 200 galaxies of 16 h:
- Corporate sales nearly double (1,525 a galaxy against 813); mining gear 13% of sales (2% before); Varkesh's top suppliers Hold Foundry 20%, Marchgun 12%, Coldwater Prospecting 10%.
- Every maker clears 210 to 600 cr an hour after running costs (Prospecting +463); the leaders are now Spirewright, Hold Foundry and Teal & Corvane; pure weapon makers trail.
- R&D faster: first launch 2.6 h, 31.6 launches, grade 3 in 97% of galaxies, about 173 missions. Failures 0.08 a galaxy (1.1 over 32 h).
- Open: with the market doubled, running costs barely bite; roughly doubling them would bring back about one failure in a long galaxy.

**Decided (user, 5 Nov 2026, evening): raise running costs for the new market.** Simulation v12 (`tools/corpsim/sim12.py`, `run_v12.py`): running costs 240 cr an hour + 50 per active line (double v11), R&D funded with 3 h of running costs kept back (6 pushed the first launch to 6.6 h at the new costs). 200 galaxies of 16 h: 1.0 failures a galaxy (32% none; 0.05 without R&D); first launch 2.9 h (2.0 to 3.9); 24 launches; grade 3 in 64%; about 134 missions; 32 h: 4.1 failures. Every maker clears its running costs without R&D (Mirrorwater +23 cr an hour, Wakefire +84, up to Hold Foundry +374); the weapon makers fail most (Mirrorwater 48, Wakefire 34 in 200 galaxies); Hold Foundry, Spirewright and Teal & Corvane are top seller in 80% of galaxies. Open: give Mirrorwater and Wakefire a part every fleet buys, or leave the weapon makers as the riskier stocks.

**In progress (user, 5 Nov 2026, late): even out the products, then a realistic stock market.** Simulation v13 (`tools/corpsim/sim13.py`, `run_v13.py`): a fixed line-up where every maker has a solid line (without R&D every maker clears about 170 to 275 cr an hour after running costs; with R&D about 0.6 failures a galaxy, spread across makers). Share prices trade on a market: value per share = book + smoothed earnings x 8 h x (1 + half the sales growth) + R&D pipeline (and a fading launch premium) + dividends x 4 h; every 5 min the price moves 8% toward value x investor mood (market and company, drifting and reverting), with momentum, noise and news shocks; listed at the average value of the first hour. 100 galaxies of 16 h: value is about 56% book, 29% earnings, 7 to 10% pipeline, 7% dividends; news is priced within 30 min (launch +5.6%, project started -4.5%, new CEO -5.9% beyond the usual drift) with no follow-on; prices rise about 80% over a galaxy because earnings grow about 2.6 times; buying 20% under value wins 90% (only matters if players see the value); hourly swings 17 to 22% (still too jumpy). Open: what players see (analyst value, a rating, nothing); share issues as the R&D lifeline; payouts vs growth.

**Decided (user, 5 Nov 2026, late): players see a rough rating; R&D is absorbed; payouts grow with success; war moves the weapon makers.** Simulation v14 (`tools/corpsim/sim14.py`, `run_v14.py`), 200 galaxies of 16 h. R&D is paid from the maker's own money (no share issues). Dividends: 40% of profit at the galaxy's average earnings, scaled by earnings against the average between 10% and 80% (Generous x1.5, Cautious x0.6, nothing while struggling): top three sellers pay 54%, bottom three 27%; about 28,000 cr a galaxy. Politics (a stand-in for the game's relations, Hostile = tension): each pair of powers drifts peace -> tension (1 per 8 h) -> war (1 per 1.5 h, or back to peace 1 per 2 h) -> peace (1 per 2.5 h); 4.8 tensions and 2.6 wars a galaxy, each power at war 21 to 23% of the time. At war a power refits warships x2 (x1.3 under tension), buys weapons, armour and shields x1.5, miners and haulers refit x0.8, contractors take more fighter work; weapon makers earn 317 cr/h at peace, 368 in one war, 396 in two (civilian 270 to 285); news moves prices by war-gear share (tension +3%, war +6%, peace -5% for all-war-gear makers; civilian -2% on war, +1% on peace). Analysts rate every maker hourly (strong buy to strong sell) from their own value estimate, off by about 18% and slow to change; players see only the rating: a strong buy beats the market by 5% over 2 h (76% rise), a strong sell trails by 9.5%. Market tuning: investors' mood a third as fast and longer-lasting, sales growth smoothed, a 200 cr/h earnings prior until a record builds up: prices move 11% an hour (20% before), within 10% of value. News is priced within 30 min (launch +6.5%, project -3.7%, new CEO -4.6%). Buy at listing and hold: +66% on price, +104% with dividends (90% gain), because the corporate economy's earnings grow 2.4 times in 16 h as upgraded grades sell for more. 0.48 failures a galaxy (0.59 without wars). Open: whether the powers can bear a 2.4x growth in what they pay; CEO changes (about 26 a galaxy, nearly all from R&D launches replacing a line); market depth for players; reading the game's real relations and the Brood.

**Decided (user, 5 Nov 2026, late): growth is good; CEOs answer to falling shares; shares pay back with interest at 2 hours (reliably ahead, aim about 85%); players can buy and sell.** Simulation v15 (`tools/corpsim/sim15.py`, `run_v15.py`), 200 galaxies of 16 h. CEO rule: the board checks the share price every hour and replaces the CEO after it has fallen two hours running (each hour under the one before; 2 h grace for a new CEO); a replaced product line no longer counts. About 10 CEO changes a galaxy (3 falling hours gave 4, 4 gave 1.5, v14's rule 26). Steadier prices: R&D counts at cost while it runs (1.0, 1.2, 1.4 times its cost through design, materials, trials), the launch premium is used up as the new line's earnings come through (fading only 0.2% per 5 min otherwise), investors' mood and noise a third of v14's, earnings smoothed over longer (0.6% per 5 min), sales growth weighted 0.2. Prices move about 5.5% an hour, within 5% of value. A pilot's 2-hour round trip on one share (dividends included): +11.9% before fees, ahead 87%; with a 1% broker's fee each way and their own order moving the price 0.25%: +9.2%, ahead 82%; at 0.5% fee 84%; ten shares at once (0.5% a share of price impact): +4.4%, ahead 68%; bought before 8 h ahead 92%, after 8 h 83%. Held all galaxy: +78% on price, +117% with dividends. The rating has less edge (strong buy +2.7% over 2 h against the market, strong sell -4.2%). Failures 0.29 a galaxy, 27 launches. Open: the broker's fee and who takes it; whether a pilot's own order moves the price or trades are capped instead (each maker has 40 tradable shares); a sharper or rougher rating.

**Question (user, 6 Nov 2026): what if a wealthy pilot buys a lot of one product?** `tools/corpsim/whale_v15.py`, 100 galaxies, a pilot buying Marchgun Ordnance's machine guns from hour 4 to hour 8. At 30 an hour the works keep up (they build about 40 an hour), the price barely moves (+3% over list) and Marchgun's shares rise 95% in those 4 hours (23% without the pilot). Buying every gun made (196, 30,900 cr), the shelf empties, the price climbs toward the 1.6x cap (34% over list on average), sell-outs start a craze so other buyers want the gun more, rivals sell 20% fewer guns, Marchgun's other lines lose a little output, and its shares rise 248% in 4 hours and stay up (smoothed earnings fall slowly). Holding all 40 tradable shares would gain about 5,400 cr more than without the buying: a loss as a pure pump against 30,900 cr of guns, but free money to a pilot who needs the guns anyway. The simulation doesn't model the station's components draining. Possible guards, undecided: investors count one pilot's bulk buying as a one-off (cash, not lasting earnings); bulk buying as a commissioned production run with a lead time and premium; a per-pilot limit per visit. Effect on the other gun makers (`whale2_v15.py`, buying every gun Marchgun makes): only the same kind of part competes, so lasers and the rest are untouched. Quicksilver sells 24% fewer guns in those hours and Wakefire 17% fewer, not for want of supply but because Marchgun's sell-outs start a craze that steers buyers to it (fewer buyers fall back on the faction's standard gun: 21 to 14). Their prices don't move, their earnings dip slightly, their shares barely notice (about 1 point), and they tweak and start R&D on their guns a little more often, reading the lost sales as buyers disliking their guns. They recover once the buying stops. Marchgun is left with a hangover: its gun's price sits at 1.55x list and falls only slowly, so other buyers take 14% fewer of its guns in the next 4 hours and it more often starts R&D on the line. At 30 an hour the rivals lose 9 to 12% and Marchgun keeps the extra buyers afterwards.

**Decided (user, 6 Nov 2026): makers answer a rival that outsells them with an instant tweak.** Simulation v16 (`tools/corpsim/sim16.py`, `run_v16.py`), 200 galaxies of 16 h. When the best-selling rival maker of a kind of part has sold at least twice as many as a maker's own line in its review window (45 min), and at least 3 more, the maker tweaks that line, as often as every 30 minutes. A tweak is instant and changes every unit of that line already on the shelves (in the game: every stocked unit of the line takes the new stats). Being outsold never starts an R&D project by itself: tried, it sent makers into R&D early and lifted failures from 0.29 to 0.73 a galaxy; R&D still follows 2 tweaks of a line buyers pass by. Result: tweaks double (about 200 a galaxy, half of them answering a rival), failures stay at 0.31, launches 28. A line tweaked because it was outsold goes from 22% of its kind's sales in the hour before to 33% in the hour after (up in 65% of cases). How often one maker holds 60% of a kind's sales in a 2-hour spell doesn't change (44%): the lead moves around rather than shrinks, and most long leads come from grades, not stats. A maker that launches a higher grade retires its grade 1 line at once, so it leaves the buyers who can only afford grade 1 to whoever stayed behind: 46% of leaders sell a lower grade than their best rival. Open: keep the old grade on sale beside a new one (until its stock sells out, or for good)?

**Decided (user, 6 Nov 2026): buying is never purely by quality; the old grade stays on sale.** "If a new higher priced grade is selling well, that doesn't mean the discounted older item won't sell. Cash-strapped players and pilots should absolutely buy the cheap item; value is not always quality, sometimes it's availability and price." Simulation v17 (`tools/corpsim/sim17.py`, `run_v17.py`), 200 galaxies of 16 h:
- **Buyers weigh price against quality by their means.** Each buyer is cash-strapped, steady or flush (contractors 40/40/20%, the powers' refits half steady and half flush, other pilots 35/40/25%). A part's appeal is its quality (1 + its stats' worth + its grade's worth) divided by its price against the kind's grade 1 list price, raised to the buyer's price sensitivity (strapped 1.0, steady 0.5, flush 0.15). They choose among what is in stock, so a sold-out part sends them to whatever is there. The faction's standard part is always there at grade 1 list price.
- **A launch keeps the old grade as the maker's budget line**, 15% under list (still 15% over cost), built and sold like any line (it pays its running cost) but never tweaked and never the subject of R&D. At the next launch the old budget line's stock goes on clearance at 30% off (about cost; the one exception to the 15% profit rule) and is not rebuilt; clearance stock unsold for 2 hours is broken into ore as before.
- **Results against v16:** failures 0.31 -> 0.07 a galaxy (93% of galaxies have none); corporate sales +20% and fewer buyers settle for the standard part (1,300 -> 940 a galaxy); makers' profit +10%; R&D launches 28 -> 27, grade 3 reached in 54% of galaxies (78%). A maker that upgrades no longer hands the low end to a rival: leads held with a lower grade than the best rival fall from 47% of leading spells to 16%, and spells with no maker over 60% of a kind rise from 62% to 68%. Who buys what: strapped 38% standard, 40% grade 1, 20% budget line, 1% a new grade; steady 28/50/19/3%; flush 21/56/16/8%. On their own, price-minded buyers bring failures to 0.17, clearance only to 0.14, a budget line without price-minded buyers to 0.23.

### Bulk orders and freight contracts (proposal, user 6 Nov 2026; refunds, AI orders and rush orders decided; not built)
**The user's idea:** faction owners can place a bulk order for certain items with a company, which generates missions and hauling and mining tasks, plus escorts, raids and ambushes to deliver the products. They can also pay a premium to have stock hauled from another port or station to their own.
- **Who:** a faction menu item only (decided 6 Nov 2026): a pilot whose company has declared itself a faction (section 11), and the AI powers (see "AI powers' bulk orders" below). Not Station owners before they declare.
- **The order:** a kind of part, a maker, a grade (any the maker sells, its budget line included) and a number of units, at list price plus a 20% order premium. 60% is paid up front and held for the order (it pays for the components, so it can't go into the maker's R&D), the rest on delivery. The maker gives the order up to half its works until it is filled. The order is not a shelf sale: it starts no craze, makes no rival tweak, and counts for investors as a one-off (cash, not lasting earnings). This also closes the bulk-buying loophole found with the bulk-buyer test.
- **How long (simulation, `tools/corpsim/order_v17.py`, 100 galaxies):** 60 machine guns from Marchgun take about 2 hours (107 to 138 minutes), 120 about 4; 30 blast rigs from Hold Foundry about an hour. Other buyers barely notice (the maker's shelf sales, its other lines and its rivals' sales all within 3%) and the maker doesn't fail more. Paying more for a bigger share of the works (a rush order) is an option.
- **The work it makes**, all real goods moving under the ledger:
  - *Materials:* the maker's works use its station's components. If they run short, it posts hauling jobs to bring components from other stations and mining jobs for the ore its refinery needs (about one cargo-hold run per 10 units).
  - *Delivery:* finished units go from the maker's station to the buyer's station by real convoy, in batches (about one per 10 to 20 units). The buyer can post escort jobs, send their own AI pilots, or pay the maker to provide the escort.
  - *Threats:* the convoy is raidable. Rivals can post deniable raid jobs on the Faction jobs board, the Unbound ambush at gates, and a power at war with the buyer hunts it. Stolen units are tagged as the buyer's property (contraband in their space).
  - *News:* a big order is news ("Varkesh orders 120 Marchgun guns"), which tells rivals and pirates where the convoys will be.
- **Freight contracts** (a faction menu item, like bulk orders): pay a premium to have goods hauled from another port or station to yours: the goods' price plus a freight fee by distance and risk. It posts a hauling job (or uses your own AI haulers) and, if you choose, escort jobs; the cargo moves by real convoy and can be raided like any other.
- **If the maker fails before delivery (decided, user 6 Nov 2026):** the deposit is refunded out of the maker's coffers. Refunds are the first call on a failing maker's money, before anything else; if its coffers can't cover every refund, each buyer gets the same share of what is there. Units already built for the order stay with the failed maker's stock.
- **Rush orders (decided, user 6 Nov 2026):** offered at a CEO meeting (below): the order gets three quarters of the works instead of half, for a higher premium. Simulated: 60 machine guns from Marchgun in about 80 minutes (73 to 87) instead of 2 hours; the maker's other buyers get about 7% fewer of its guns meanwhile; no more failures.
- **AI powers' bulk orders (decided, user 6 Nov 2026): placed for a reason in the galaxy, shaped by the leader's traits** (events never feel random, section 11c). An AI power orders from the maker its tastes and influence favour (its own hosted makers first), sized at about 2 hours of its refits of that kind:

| Cause | What it orders |
| --- | --- |
| A war declared, or a war going badly (warships lost faster than replaced) | its doctrine's weapons, armour and shields |
| Tension with a neighbour | a smaller stockpile of the same |
| A station or depot under siege, or lost | shields and armour; a rush order if the leader is Ambitious or Ruthless |
| Ore or components short at its stations | mining gear and cargo holds |
| A trade pact signed | haulers' gear (cargo holds and modules, drives) |
| A rival's new grade outclasses its fleet's parts | a meeting with the maker of that kind to encourage R&D, then an order when it launches |

| Leader trait | How it orders |
| --- | --- |
| Mercantile | prefers its own hosted makers, bargains (premium 5% lower), orders haulers' gear more |
| Cautious | orders early, under tension, and defence first; never rushes |
| Ambitious | orders big (half as much again) and rushes when at war |
| Vengeful | orders weapons after any reprisal or loss |
| Scheming | orders quietly (no news), and posts deniable raids on its rivals' order convoys |
| Patient | stockpiles in peace; orders less in a war it is winning |
| Ruthless | rushes weapons orders; raids rivals' order convoys openly |
| Loyal | orders from its allies' makers as readily as its own |

  Each AI order makes the same work as a player's: hauling and mining for components, convoys with escort jobs, and raids and ambushes on them.
- **Open:** whether the order premium goes up with size; how much of an order a faction may place at once.

### Meetings with a CEO (proposal, user 6 Nov 2026; partly decided; not built)
**The user's idea:** a faction power calls a meeting with a maker's CEO. The CEO has to fly to the power's station, so they exist in the world for a time. At the meeting a menu lets the power encourage R&D, ask for a tweak to a product line, place a bulk order, rush it, or all of them. The CEO's trait shapes the answer.

**Decided (user, 6 Nov 2026):** corporations don't touch the victory conditions, so a power's influence with a maker has nothing to do with how close it is to winning. The CEO is a pilot, never a passenger: they fly their own ship or command a capital ship. Meetings, bulk orders, rush orders and freight contracts are faction menu items only: the AI powers and pilots whose company has declared itself a faction (not Station owners before that).

**Calling the meeting.** A faction menu item: from the faction's screen, on the maker's page, a faction power calls a meeting at one of its stations. One meeting per maker per power every 2 hours. The CEO can refuse to come: always if the power is at War with the maker's home faction.

**The CEO's flight.** The CEO is a pilot, like the faction leaders (section 11c): they fly their own ship, fitted with their maker's parts, or, for a rich maker, command a capital ship, always with the maker's escort (one or two AI fighters, more for a rich maker). Their traits lean the choice, as a leader's do: an Expansionist or Premium CEO at the helm of an escort-class capital ship, a Penny-pincher in a plain fighter. They fly the lanes from the maker's home station to the meeting, on the map by name ("Marchgun's CEO, en route to Talon Citadel"). After the meeting (about 10 minutes docked) they fly home, exposed again. While the CEO is out:
- the caller can post **CEO escort** jobs, or send its own AI pilots;
- rivals (other powers, and the maker's rival makers through their agents) can post deniable **Intercept the CEO** jobs; the Unbound ambush at gates;
- a CEO who arrives after an attack is **shaken** (influence needed +10 for this meeting) and remembers who failed to protect them;
- a CEO who is shot down is killed: the maker gets a new CEO (a CEO change, with its news) and the meeting is cancelled. Whoever killed them is remembered by the maker.

**The meeting menu.** Any of the four asks, or all of them; the CEO answers each with accept, a counter-offer, or no.
- **Encourage R&D:** pick a kind of part the maker makes. The power co-funds the next grade's project (25 to 75% of its cost, by the CEO's answer). The project starts at once (or, if one is running, the power's kind goes next), with its usual materials, trials and their jobs. The power gets the first batch of the launch at list price. An Expansionist CEO may offer to open a new line of a kind it doesn't make yet.
- **Ask for a tweak:** pick a line and the stat to strengthen. The maker chooses the weakness under the trade-off rule. The tweak is instant and changes every unit already on the shelves (the v16 rule), so everyone who buys that line gets it, not only the caller. A fee by the CEO's answer; it counts as the line's tweak (its cooldown applies).
- **Place a bulk order:** as in "Bulk orders and freight contracts" above. Influence lowers the order premium (20% at the threshold, down to 10%).
- **Rush the order (decided, user 6 Nov 2026):** the order (a new one, or one already running with this maker) gets three quarters of the works instead of half, for 15 points more premium. 60 machine guns take about 80 minutes instead of 2 hours. A Cautious CEO never gives an order more than a quarter of its works, rushed or not.

**Influence.** A number from 0 to 100, shown before the meeting. It never depends on victory (decided above):
- **A faction power:** 20 to start with.
- **Relations with the maker's home faction:** Allied +20, Friendly +10, Neutral 0, Hostile -15, War -30 (freeport makers: the power's standing with the Compact, halved).
- **Business:** +1 per 1,000 cr the power and its pilots have spent with the maker in the last 4 hours (up to +15); +5 for each delivered bulk order in the last 8 hours (up to +15).
- **Goodwill:** +10 if the power's pilots defended this maker's CEO or convoys in the last 8 hours; -10 if a CEO it called was attacked under its escort in that time; -30 if its pilots killed this maker's CEO in the last 16 hours.
- **This meeting:** -10 if the CEO was attacked on the way; +10 if the power's own escort fought off the attack.
Each ask needs influence over a threshold: bulk order 10, rush 30, tweak 25, R&D 40. Above the threshold the CEO accepts; up to 15 below it counters (a higher fee or premium, a smaller co-funding share refused, a tweak to a different stat); further below, no.

**CEO traits** shift the thresholds and terms:

| CEO | R&D | Tweak | Bulk order | Rush |
| --- | --- | --- | --- | --- |
| Innovator | -15, asks 25% co-funding | -10; tweak a third bigger | +5 (works are for new products) | +10 |
| Penny-pincher | +10, asks 75% | fee x1.5 | -10; deposit 80% | 0; premium +5 points |
| Premium | 0 | -5; fee x1.5 | premium +10% | -5; premium +10 points |
| Discounter | +10 | 0 | -15; premium -5% | -10 |
| Expansionist | -10; may open a new line | 0 | -5 | -5 |
| Generous | -5 | -5 | -5 | -5 |
| Cautious | +15 | +10 | +10; at most a quarter of the works | never |
| Restless | +5 | -15; may add a second tweak | 0 | -10 |

**AI powers call meetings too:** an AI leader calls one for the causes in "AI powers' bulk orders" above (when its doctrine's parts are scarce, it is losing a war, or a rival's new grade has outclassed its fleet), asking the way its traits lean. Its CEO flights make the same escort, intercept and ransom work for contractors, and pilots can sway which power a CEO favours.

**Open:** how long a maker remembers a failed escort or a killed CEO (8 and 16 hours proposed).

### Corporate economy: last pass (decided, user 6 Nov 2026)
A review of everything decided above for gaps and conflicts, and the user's answers. Where these differ from an earlier rule, these win.

**Where the money goes (the ledger):**
- A maker's running costs are paid to the owner of the station that hosts its works (wages and rent).
- R&D money is paid to the host station's owner too, and it buys something you can see: **a new grade needs a building.** The project's funding builds a lab on the maker's own R&D station (raised from real materials bought on the host station's market; see "A maker's R&D station" below), and only a maker with that lab can build the new grade.
- Storage is charged to the maker by the station holding its stock (below).
- The 40 tradable shares no pilot holds (trading is tabled) belong to the Compact; their dividends go to the freeports' treasury.

**Market surges:** demand spikes with real causes (the war front, a Brood surge, a power building, a comet) and product crazes stay. Share booms are dropped while share trading is tabled.

**A failed maker** is replaced 30 to 60 minutes later by a new company at the same home making the same kinds of part: grade 1, small fresh traits, a new name and a new CEO.

**Growth:** accepted. The powers pay for the corporate economy's growth out of their war treasuries, so a war check follows its build.

**Orders and memory:**
- The order premium rises with the order's size.
- One faction's orders with a maker are capped by what the maker can build and deliver in time: production time plus delivery time.
- A maker remembers a grievance until it is settled: a killed CEO until the new CEO is appointed, a failed escort until the refund is paid.
- Player brands don't run R&D or issue shares.

**Go broke or go home (no safety net):**
- **No reserve.** A maker spends down to its last credit on stock and R&D. (Penny-pincher and Cautious CEOs still keep their own 5 and 6 hours back: that's their character, not a net.)
- **Storage.** The station charges the maker for every unit on its shelves, every hour (a share of the unit's component cost), shut lines included.
- **Markdowns.** A station marks down goods that aren't moving, below the maker's profit floor if it has to (a step each review after an hour without a sale, down to half price), easing back as they sell. The 15% profit rule only holds for goods that sell.
- **Shut lines** stop being built and stop paying their line's running cost, but their stock stays on sale (marked down, paying storage) until it sells out.
- **No budget line.** A launch retires the old grade at once (its stock broken into ore at the station holding it). The low end goes to whoever still sells it: another maker's grade 1 can pick up the cheap buyers.

**Simulation v18** (`tools/corpsim/sim18.py`, `run_v18.py`, `dial_v18.py`; 200 galaxies of 16 h): all the rules above give 2.49 failures a galaxy (5% of galaxies have none; the first at about 11 h), against v17's 0.07. Almost all of it is the missing reserve: no reserve alone gives 2.10; the old grade retired alone 0.17; storage, markdowns and shut lines alone 0.02 (markdowns turn stale stock back into cash). Storage at 2% an hour 2.26, 5% 2.79; no reserve even for Penny-pincher and Cautious CEOs 3.02. Ember Wake Drives, Coldwater Prospecting, Teal & Corvane and Quicksilver fail most; Premium, Generous, Expansionist and Innovator CEOs. Grade 3 in 72% of galaxies (54%). The dial, with every other v18 rule: R&D alone keeping 1 h of costs 1.84; a 0.5 h reserve 0.75 (46% none); 1 h 0.28 (77%); 2 h 0.13 (88%). Over 32 h with no reserve: 7.75 failures a galaxy, none free of them.
**Decided (user, 6 Nov 2026, after v18): makers aren't stupid with cash; they fail when their products lose** (they don't keep up with upgrades, their tweaks don't win back sales, or their goods aren't cheap or available). **Simulation v19** (`sim19.py`, `run_v19.py`): v18's rules with prudent makers (build to their sales: a line's shelf target is 1 + what it sold in the last hour; an hour of running costs kept back from building; R&D only with 3 hours to spare), every failure diagnosed. 16 h: 0.03 failures a galaxy at 240 + 50, 0.03 at 300 + 60, 0.07 at 360 + 70, 0.35 at 420 + 80 (where makers can't afford to stock and fail out of stock, and grade 3 falls to 6% of galaxies). 32 h: 1.31 a galaxy at 240 + 50 (cash flow while selling a fair share 39%, out of stock 22%, tweaks failed 21%, too dear 11%, out-graded 5%), 1.07 at 360 + 70. About 40 to 50% of failures still come to makers selling their fair share: their kinds of part have small markets, and a fair share of a small market doesn't cover a flat running cost. Proposed: each line's running cost scaled to its market, so only losing share sinks a maker. **Decided (user, 7 Nov 2026): yes, running costs scale with the market**.
**Simulation v20** (`sim20.py`, `run_v20.py`; 200 galaxies): a maker pays a flat base plus, for each active line, a share of that line's *fair margin* (the margin every maker line of its kind earned in the last hour, divided by the kind's active lines; at least 10 cr an hour); v19's flat costs in the first hour. Failures a galaxy over 32 h: v19's flat 240 + 50 1.31 (21% of galaxies none); **base 60 + half the fair margin 0.82 (41% none; grade 3 in every galaxy)**; base 120 + half 0.77 (43%); 60 + 0.7 1.32 (grade 3 falls to 63%); 60 + 0.85 4.58. Over 16 h at 60 + half: 0.03. **Chosen: base 60 cr an hour plus half the line's fair margin.** About 38% of the remaining failures are still diagnosed as cash flow while selling a fair share (the median failed maker had about 1,000 cr of stock on its shelves, so it is cash tied up in stock and R&D, not the running cost); out of stock 22%, tweaks failed 26%.

**A maker's R&D station (decided, user 6 Nov 2026; replaces the grade works on the host station):**
- **Every maker keeps a small station of its own** in its home system, where it does its R&D. It isn't dockable.
- **Each product line the maker takes through R&D adds a lab**, physically added to that station in one of its four sockets, and the lab grows with the grade: G2 a lab pod with a lit window band, G3 a test gantry with a test cell and target ring, G4 heat radiators, G5 a sensor crown with a glowing core.
- **The CEO launches from it** when summoned to a meeting: a lit launch bay at the tower's foot.
- **Accents close to its home power's colour** (the Compact's gold at the freeports), so each maker reads as belonging to its power and still stands apart from its neighbour: Teal & Corvane #3fb8e6, Brightline #72efbe (Halcyon #4fd8d0); Hold Foundry #e8583a, Marchgun #ffa040 (Varkesh #ff7a3d); Spirewright #9b7bff, Archive #d6a4ff (Ostrova #b893ff); Mirrorwater #e9dc9a, Quicksilver #d2d4c6, Coldwater Refit #c6d28e, Coldwater Prospecting #e0b552, Ember Wake #f2a24e, Wakefire #e8803c (the Compact #e8c878).
- **Its logo is visible:** four lit boards round the tower's crown, one always facing you. Logos: Teal & Corvane a corvid's wings over a slipway; Brightline a beam and a burst; Hold Foundry a crucible and a drop; Marchgun three chevrons; Spirewright a spire; Archive an open book (user, 6 Nov 2026; was the stacks in their case); Mirrorwater a peak and its reflection; Quicksilver a drop; Coldwater Refit a broken hex mended by a bar; Coldwater Prospecting a cut gem on a seam; Ember Wake three flames; Wakefire a missile and its wake.
- **Styled by its home:** Halcyon a lens disc with a glass dome and spire, swept struts; Varkesh the Talon Citadel in small (user, 6 Nov 2026: more of the depots' and stations' claws, less like the freeports): two triangular spires on an armoured waist, three talons curling up and three down, three labs held out in pincer clamps from the upper faces and the fourth clutched under the lower spire by the lower talons, the CEO's bay a hangar slot in a waist face, the logo boards on the lower faces; Ostrova floating crystal segments in halos, labs joined by energy bridges; the freeports the company style (drum tower, trusses, containers, tanks).
- **It doesn't crowd existing buildings:** placed in its own clear spot in the home system, well away from the host station, its works, the gates, the beacon and the rocks (proposal: at least 4 km from the station and 2 km from anything else, the two makers of a home on opposite sides).
- **The money:** the R&D funding still goes to the host station's owner: the lab is built from materials bought on its market.
- **Attacks (decided, user 6 Nov 2026):** an R&D station can be attacked. It has sub-systems (the existing sub-target rules: shields first, then each part of the model a target of its own), and **each R&D lab is a sub-system**. Nothing on it can be destroyed; it **goes offline** instead.
  - **Offline, the maker can't process transactions:** it's in freefall until it comes back online. It can't influence the markets or its share price: no sales or purchases go through for it, no price moves, tweaks or orders, and its share price falls with nothing holding it up.
  - **A lab hit** adds time to the grade it is developing; if that grade already exists, it slows that grade's production.
  - **Decided (user, 6 Nov 2026):** the station goes offline when its **control centre** (a sub-system of its own) is knocked out; it comes back online after repairs (about 10 minutes, faster with a repair delivery); **while offline the shelves keep selling its goods, but the cash doesn't reach the maker: it goes into an escrow account until the station comes back online**, and nothing else goes through (no buying, price moves, tweaks, orders or R&D spending); attacking it is the same grey area as espionage and sabotage (the maker remembers, the powers don't treat it as a crime). **A station kept offline 2 hours costs its maker its CEO** (the share price falls those 2 hours): a deliberate tactic.
  - **Decided (user, 7 Nov 2026), the placeholders stand:** a disabled lab adds 10 minutes to its project's current stage, or halves that grade's production until repaired; its defence is the host power's garrison and patrols, plus two turret mounts of its own.
- **Preview:** `tools/previews/corp.py`, `corp_sheet.py` → `corp.png` (each style growing from no labs to four), `corp_makers.png` (all twelve, their accents and logos). **Approved by the user, 6 Nov 2026.** Not built yet: the stations go into the model pack and the game with the corporate economy.

**Decided (user, 7 Nov 2026): upgrades in place go.** R&D replaces the Mk upgrades: systems become parts, and a better grade comes only from the maker that invented it.

### The corporate economy, stage 1: money, buyers, tweaks, CEOs, failure (built 7 Nov 2026, `325_corp.js`)
The user (7 Nov 2026): "push the corporate code live". Stage 1 is the makers' money and lives; grades through R&D (replacing the Mk upgrades), the R&D stations, meetings, bulk orders and corporate missions are the next stages.
- **Treasuries:** each maker's money is a wallet (`S.econ.treasury['corp_'+m]`, so the ledger counts it), capitalised at the start with 3,000 cr (4,000 from stage 2) by its home (its power, or the Compact for a freeport maker).
- **Income:** every sale of its parts, on any market, less the station's 15% dues (kept by the station's owner). No maker's part sells below 15% over its component cost after dues (the profit floor raises some prices, most at the freeports).
- **Costs:** the works pay the host station's owner for the components they take, at that market's price. Running costs go to the host's owner: 60 cr an hour plus, for each line, half its fair margin (simulation v20), at least 10 cr; a line that hasn't sold in 2 hours is shut (no cost, not built, its stock still on sale). A Penny-pincher pays three quarters.
- **Prudent works:** a line is built to 2 more than it sold in the last hour (4 at most on the shelf), keeping the CEO's reserve (Penny-pincher 5 hours of running costs, Cautious 6).
- **The powers refit their fleets** (buyers besides you): every 5 minutes, 12 parts an hour at peace, 16 under tension, 24 at war, bought at their own stations and the freeports by taste (Halcyon lasers, cargo and scanners; Varkesh guns, torpedoes, mining lasers and charges; Ostrova scanners, lasers and missiles), the parts' traits and price, while their treasury keeps 3,000 cr. The parts go into the fleet's fitted parts (counted in the ledger), which wear out (half an hour) and fall as debris in its space.
- **Tweaks:** a maker reviews its trait lines every 15 minutes (Restless 10) over the last 45: a line bought less than half its fair share, or outsold two to one and by 3 by a rival's line, gets a tweak (strength +2 to 4 points, a launcher +1; the weakness grown to at least half the strength; caps +25%, launchers +2; 3 tweaks a line, 30 minutes apart; Innovator a third bigger). It changes the line for every unit, fitted ones too, and the part says it was revised.
- **CEOs:** Premium prices +15%, Discounter -10%, Innovator bigger tweaks, Restless faster reviews, Generous dividends x1.5, Cautious x0.6. The board replaces a CEO whose share price has fallen two hours running (2 hours' grace).
- **Shares** (not traded yet): worth (treasury + its stock on the shelves at cost + 8 hours of smoothed profit) / 100, valued hourly. **Dividends:** 40% of an hour's profit when in profit and not struggling, 60% to its home, 40% to the Compact.
- **Struggling** below 2 hours of running costs (News). **Failing** when it can't pay: its works close, its stock stays on sale. 30 to 60 minutes later a new company opens in its works, capitalised by its home, with a new name and CEO and small fresh traits on its trait lines (fitted parts of the old company take the new name: a simplification of "parts keep their maker's name").
- **The Company screen → Economy → Corporations:** each maker's state, CEO, share value with its last 12 hours, treasury, last hour's profit, running costs, dividends paid, and its lines with their traits, revisions and sales this hour.
- **Economy check (AI only, 2 galaxies × 16 h):** 1.5 failures and replacements a galaxy, about 28 tweaks and 3 CEO changes, about 5,700 cr of dividends; makers sell 1 to 5 parts an hour each; the ledger exact.
- **Not in stage 1:** grades and R&D (stage 2, below), R&D stations and their attacks, meetings, bulk orders, corporate missions, merchants carrying parts, storage charges and markdowns, demand spikes and crazes, pilot share trading.

### The corporate economy, stage 2: grades by invention (built 7 Nov 2026, `334_rd.js`)
The user (7 Nov 2026): "R&D replaces Mk upgrades", then "Publish next phase".
- **No upgrades in place.** A part or a system no longer goes up a grade at a dock (the Loadout's grade buttons and the hangar's upgrades are gone; training keeps them). A better part is a higher grade bought from the maker that invented it.
- **Systems are parts.** Drives, reactors, shield emitters, fire control, armour, blast rigs, cargo holds and payload bays are made by makers too (simulation v10's line-up: drives Teal & Corvane, Ember, Coldwater Refit; reactors Archive, Spirewright, Ember; shields Archive, Brightline, Refit; fire control Wakefire, Spirewright, Marchgun; armour Teal & Corvane, Hold Foundry, Quicksilver; cargo holds Hold Foundry, Quicksilver, Prospecting; blast rigs Hold Foundry, Prospecting; payload bays Wakefire, Mirrorwater). At a dock, Loadout → a system lists the system parts you hold for it with **Install**: the new one goes in, the old one goes to your hold or hangar as a part (the systems ships come with are unbranded). Its recipe is the system's components at that grade, so the ledger only moves goods.
- **Graded parts.** Every maker's part line comes in grades 1 to 5 (landing kits and beacons have none). A graded part fits as its line's part at that grade and comes out as itself.
- **Contractor Rating** gates the grades you may fit or install, as it gated upgrades.
- **Every line starts at grade 1; R&D raises it.** One project at a time per maker: a line bought less than half its fair share after its two tweaks (an untweakable line straight away), or one a rival's higher grade is outselling, gets a project for its next grade when the maker can fund it with 3 hours of running costs to spare (Innovator 1, Cautious 6). Funding (G2 750, G3 2,000, G4 4,500, G5 9,000 cr) builds the grade's lab, paid to the host station's owner; then design (G2 15, G3 30, G4 45, G5 60 minutes); materials (the prototype's components bought from the host's market, 10 to 20 minutes; a grade's Calibration Matrices, lattices and cores are made in the works from the station's stock); trials (5 to 15 minutes); launch: the prototype is the first unit on the shelf, the works build that grade only, and the old grade's unsold stock is broken back into raw ore wherever it sits. The Corporations view shows each line's grade, the project and its stage, and the labs.
- **The powers' refits** buy systems too (Halcyon shields, drives and cargo holds; Varkesh armour, fire control and blast rigs; Ostrova reactors), and graded parts up to one grade above their tech, valuing a grade at +35%.
- **Makers' parts can't be fabricated** (nor graded unbranded systems): only the maker builds them.
- **A new galaxy's markets carry systems too** (user, 7 Nov 2026), seeded like the parts: each lot three times as likely to be one of the station's own makers' systems (and bigger, 1 to 2 against 1); freeports 3 to 5 lots, the powers' core stations 3 to 4, their other stations 1 to 2; all grade 1.
- **Calibrated with stage 2 (economy check, 3 AI galaxies):** makers list their parts at 1.5 times component cost (the simulations' list price) or the market's price if higher; start with 4,000 cr (the game's makers carry more lines than the simulations); build a line to 1 more than it sold last hour, with an hour of running costs kept back (simulation v19). Result: about 0.3 failures in a 4.5-hour galaxy, 12 R&D projects and 9 launches, the first at about 80 minutes; grade 2 reached; the ledger exact. Before the calibration: 2.5 failures. **The user (7 Nov 2026): "I'm fine with multiple failings"**: failures are welcome, so these numbers needn't be pushed lower.
- **War checks with stage 2 (16 h; Ostrova / Halcyon / Varkesh / Brood / unfinished):** as built 35 / 25 / 22 / 13 / 2 (300 galaxies); refits buying at their own stations first (a freeport's parts weighted a third) and systems seeded 31 / 27 / 26 / 13 / 2 (300); with Brood grazing 1.9 bites a tick 32 / 29 / 19 / 19 / 0 (150); 2.2 bites 32 / 21 / 30 / 13 / 2 (150, so the noise is wide). Grazing set to 1.9. *(Superseded, 7 Nov 2026: the cause was the Hollow Relay's tolls, next bullet; the Relay is removed.)* **Open: Ostrova leads by about 6 points since stage 2** (it was about 4 over before the corporate economy). Measured: Ostrova keeps about 44 Conduit on hand against 4 to 5 for Halcyon and Varkesh, though its makers' works draw more of its stock (about 200 t an hour against 150); the cause isn't found yet.
- **The Hollow Relay is removed (user, 7 Nov 2026: "Remove hollow relay. We may revisit empty abandoned type stations in the future.").** Found while balancing stage 2: the Relay (Driftgate 1's gate-toll outpost in Hollow Verge, 22 cr every 10 s from each other power to its owner, about 7,900 cr an hour from each, plus network-wide strike warnings) sat one jump from Ostrova's home (5 from Varkesh's, 6 from Halcyon's); Ostrova held it almost every hour of every test galaxy, so it drained the other two powers' treasuries all game, and with the corporate economy spending their money too, Varkesh and Halcyon sank toward the 60,000 cr war-weariness line while Ostrova grew (230 to 310 thousand at 6 h against 110 to 220). Hollow Verge is now an ordinary hub system that anyone can build in; no relay, no tolls, no relay intercept. A saved galaxy with the Relay: its stores and fortification fall as debris in Hollow Verge and attacks on it are called off. Possible later: empty, abandoned stations of this kind to reclaim.
- **War checks without the Relay (16 h; Halcyon / Varkesh / Ostrova / Brood / unfinished):** grazing 1.9: 34 / 30 / 23 / 10 / 2 (300). Grazing 2.4: 33 / 25 / 25 / 14 / 1 (150). Grazing 2.8: 32 / 22 / 20 / 22 / 2 (300): the Relay's tolls had been hiding Halcyon's strength. Grazing 2.8 with the Trade Charter quartered: 26 / 29 / 26 / 15 / 3 (300); halved: 38 / 28 / 15 / 15 / 3 (150, noise). Grazing 2.8 and 6 a bite: Brood 12 at 155 galaxies (stopped). **Set: Trade Charter quartered (prospecting 0.0025, imports 0.001) and grazing 3.2 bites a tick: 27 / 28 / 22 / 17 / 3 (300).** Grazing more often gives less and less, since the Brood grazes only while it holds under 300 Ferrite or Cuprite.
- **Not yet:** the makers' R&D stations in space (the labs exist in the books only), lab hits and escrow, materials-run and test-flight missions for pilots (NPCs fill those stages), espionage and sabotage, meetings and bulk orders.

### Pilot share trading: designed, not built (tabled 6 Nov 2026)
Written so it can be picked up later; nothing here is in the game.
- **What pilots trade:** each maker has 100 shares, 40 of them tradable. Pilots buy and sell from the Company screen → Economy → Corporations, at the quoted price plus a broker's fee each way (0.5% to 1%; who takes it, the station or the Compact, is open). A pilot's own order moves the price (0.5% a share in the simulation), so big orders cost more.
- **What they see:** the price, its trend, dividends, the maker's CEO trait, the news, and an hourly analysts' rating (strong buy to strong sell, from an estimate off by about 18%). Never the value itself.
- **What sets the price** (v15): book value, smoothed earnings x 8 h, R&D at cost while it runs (1.0 to 1.4 times), a launch premium used up as the new line's earnings come in, dividends x 4 h; calm investors' mood; news (launches, projects, CEOs, tension, war, peace) priced within half an hour.
- **Target:** a pilot holding a share 2 hours is usually ahead with interest (v15: +9% after a 1% fee each way, ahead 82%; 84% at 0.5%).
- **Guards still to build:** one pilot's bulk buying of a product counts as a one-off for investors (cash, not lasting earnings) and doesn't start a craze or make rivals tweak on its own (see the bulk-buyer test above); possibly bulk buying as a commissioned production run with a lead time and a premium.

### Bug pass and fixes (7 Nov 2026)
Five sub-bots (war-sim, economy, mp-test, training-mission, visuals; `.claude/agents/`) read their areas, ran their tests and wrote probes, then fixed what they found, each in its own worktree. The report: https://claude.ai/artifact/DViUTYzwv4A24V63vZ8Pmx. Decisions by the user today: be ambitious and fix the bugs, including the ones that move balance; boost the Trade Charter if Halcyon needs it; keep Crimson and Magenta; a replacement maker keeps its hue and takes a new logo; AI pilots buy makers' parts as players do (being built).

**War and strategy**
- **Destroyers launch in live play.** `updateEvents` closed every event type it didn't know once its time ran out, so a destroyer in the slip was dropped (materials and all) before `dstTick` could launch it. The fast simulator ran the two in the other order and hid it. `dstbuild` is now left for `dstTick`, like the other slips.
- **Old saves aimed at the Hollow Relay** no longer crash the campaign tick: moves, plans and side ops aimed at it end, their held stock goes back to the faction's stores, and the campaign code copes with any missing outpost.
- **The practice galaxy never ends:** no victory clock, no win, nothing written to the save, legacy, legend or aces records in training.
- **The Brood's ramp is the right way round.** Its offensive and Seeder timers are intervals but were multiplied by its strength scale, so it attacked most often when smallest (every 16 to 26 s holding only the Bloom). They are now divided, as the design says. Base values retuned with grazing 3.2: `BR0.brOff` .16, `BR0.brBuild` .38 (an offensive every 49 to 77 s with the Bloom alone, every 13 to 21 s at twelve systems). Tune files set `BR0.*`: the ramp resets `BAL.br*` every tick.
- **Trade Charter:** quartered (prospecting .0025, imports .001), Halcyon fell to 12% once the ramp was fixed; it is now half its old strength (`halProsp` .005, `halImp` .0025).
- **A surge that digs in keeps its ships:** the old owner's roster drops its docked kits as debris and the surge starts a new Brood roster (before, the 12 ships were thrown away the next tick).
- **Capital ships need a war to besiege** a power's depot or outpost (`capSiegeAt`), as campaigns and offensives already did. The Brood and Unbound are always at war; a pilot's own capital goes where it is sent.
- **The last of the Hollow Relay is gone:** its tolls, intel, sensor reach, doctrine weights, dock and map text; the Unbound salvage only the Wrack now; comets drift into the four outpost systems.
- **Quick looks** (120 galaxies, 16 h; Halcyon / Varkesh / Ostrova / Brood / unfinished): 24 / 32 / 15 / 20 / 9 and 22 / 25 / 14 / 28 / 11. Open: Ostrova runs low since the Relay went, and unfinished galaxies rose from about 3% to about 10%. A 600-galaxy check follows below.

**Economy**
- **A maker's part costs a pilot what the station prices it at:** 1.5 times its component cost or the market price if higher, never below the profit floor, with the CEO's pricing, then the pilot's fee. The Market, the intel prices and the charge agree, and the maker earns its margin (before, a pilot paid the plain market price, often under half). A Supply job that buys a maker's part pays the maker too.
- **Makers' parts' local prices settle back** at the trade goods' rate (7% a tick); refits used to push them up for good (half as much again over 4 h).
- **A posted job's cargo is never lost:** a contractor whose job ends under it drops what it carries as debris where it is.
- **A buyer pays for what it can afford and takes only that:** a Haul job sells what the market can pay for, the rest rides back to your depot and the fee is scaled; a merchant whose freeport can't pay for the whole load delivers what was paid for and sends the rest home by convoy.
- **R&D leaves your goods alone:** a new grade's launch breaks the old grade's unsold stock into ore on the powers' and the Compact's markets only.
- **What the works make themselves:** only Calibration Matrices, Crystal Lattices and Resonance Cores from the station's stock (lattices and cores need a forge), and nothing before the maker has shown it can pay and keep its reserve.
- **Share prices count every grade** of shelf stock.
- **Soaks** (4 h, AI only): ledger exact, no maker failed; 10 to 11 of 12 makers lost 1k to 2.5k each, as before the fixes. Answered by the user: AI pilots buy makers' parts as players do (being built).

**Multiplayer**
- **A guest installs systems on the host** (the Loadout's Install button had its own path that ran on the guest's page).
- **A guest's makers follow the host's:** the guest applies the corporation books on joining and whenever an update changes them (a tweak, a grade, a new company, a new logo).
- **A guest flies with its fitted parts:** its stats were missing them (hold, speed, grades) because each host update replaced the record the fit was looked up by.
- **A tweak takes effect at once** on every ship already fitted with that line's parts.
- **Joint defence guards every pilot's own Station**; guests hear their own marque revocation, Bloom, Leviathan and fresh-rock news; a guest's crew ships fly their owner's colours.
- **Tests:** `mp_guest_kit.py` rewritten for grades by invention; new `mp_guest_corp.py`.

**Training**
- **Practice drones are the trainee's alone:** the freeport's guns were shooting them within nine seconds; no station, AI ship or turret takes a training drone as hostile now, and the targeting steps bring a fresh set if none are left.
- **Keys in the prompts come from the game:** dock-tab numbers from the live tab list (Allegiance is 5), weapon keys from the bindings.
- **A job is always waiting** at Flight step 17 (one guaranteed freeport request).
- **Lost cargo doesn't strand the Contracts lesson:** part deliveries count, and the lesson says how many you still have.
- **Mining:** the Medium Miner comes with its drones (docking no longer bills a full bay); a pilot shot down mid-lesson is put back in it; the detonate step needs a chunk of your own to appear; the scoop step says to blast again if nothing is left.
- Driftgate 1's lessons no longer mention the Hollow Relay.

**Visuals**
- **Models:** the Shrike's assault bay and shield generator sit in its hull and its dorsal plates lie on the spine; the shield and hull works, the frigate yard and the Wrack Salvage Yard have no floating parts. Unbound drones fly as Raiders and their destroyer as the Ravager; neutral and player frigates, drones and mites take their side's colour.
- **Your colour everywhere:** the galaxy map key, your capitals' names on the zoomed map, your capitals and Lairs in the sector view.
- **Company colours: Crimson and Magenta kept (user).** Forest and Bronze were tried for an hour (to clear the hostile red and the target highlight) and dropped; a save holding one reads as the colour it replaced.
- **Flight labels don't overlap;** edge arrows keep clear of labels and HUD panels. The gun line reads "600 ROUNDS"; the missile count shows once.
- **Small windows:** below 900 px wide or 600 px tall the Command panel folds to its header and the stats and radar shrink.
- **Makers' logos in the game.** A maker that fails and reopens keeps its accent (it still belongs to its home power) and takes one of 12 spare logos (an anvil, a gear wheel, a comet and its tails, a key, a lattice, a crane hook, a sextant, a swept wing of three feathers, a lightning bolt, a ringed planet, a turbine of three blades, a bridge span), never one another maker shows, preferring one not yet used in this galaxy; the News names it. Until the R&D stations carry their logo boards, logos show in the Corporations view (row and detail, on a dark board with an accent rim), the Market's made-by line and works list, and the Loadout. The art lives in `tools/previews/corp.py`; `tools/corp_logos_js.py` writes it into `src/js/328_logos.js`; review sheet `tools/previews/corp_logos.png`.

### Proposal: independent pilots (7 Nov 2026, for the user's OK; not built)
**Why:** the user (7 Nov 2026): "AI soaks should work just like player purchases", and asked for a new AI pilot population (option 1) over retuning the makers. Today the only buyers of makers' parts in a galaxy without players are the powers' refits; the contractors who fly posted jobs are one-off ships with no purse, and your depot's crews exist only once a player hires them. So in an AI-only galaxy 10 to 12 of 12 makers lose 1k to 3k each over 4 hours.

**The idea:** a standing population of independent AI contractors, living the player's life on a small scale. Each is a tracked pilot (live space rule: it belongs somewhere, has a job, is somewhere, carries its kit) with a name, a home freeport, a hull and its fitted parts, a purse, a Contractor Rating and standing with the powers.
- **How many:** about 4 per freeport at the start (12 a galaxy), up to 6 per freeport; a new one arrives at a freeport every 20 to 40 minutes while it has fewer than 4 (proposal).
- **Where they come from:** a newcomer is a Rating 1 pilot in a fully equipped light hull bought from its freeport's yard (real goods from its store, as your starting ship), with a stake of 1,500 cr moved from the Compact's treasury (credits zero-sum). If the yard can't build the hull, nobody arrives.
- **What they do (all real work, nothing made from nothing):**
  - **take posted jobs:** the AI contractors who take your Supply, Haul, Mine and Guard jobs become these pilots (the nearest free one whose hull fits), paid the fee into their purse;
  - **freeport requests and the powers' jobs:** they take some of the jobs on the boards you see (proposal: one in three of the jobs nobody takes within 10 minutes), flying them for real, paid by the issuer;
  - **trade:** a hauler between jobs buys at one market and sells at another where the margin beats its fees (the same prices, fees and stock as yours);
  - **mine:** a miner between jobs mines rocks in its freeport's system and sells the ore at the freeport.
- **What they buy, as you do:** on docking at a market with money above a reserve (proposal: 400 cr plus a rebuy of its hull), it fills empty slots and upgrades parts for its work (the crews' rule: the best value by traits, grade and price, up to its Rating), at the Market's price for its hull, off the shelf, with the maker paid. It replaces lost drones, missiles and ammunition at Rearm. At higher Rating it buys a bigger hull of the same line from a yard (Rating gates as yours).
- **Rating and standing:** they earn Rating points as you do (completed jobs, weighted by risk) and gain or lose standing with an issuer's power. They never declare a faction, build Lairs or depots, or fly for the Unbound (proposal; a later stage could let one turn pirate).
- **Risk:** they fly the lanes and can be raided, hooked or shot down like any ship. A pilot shot down loses its hull and hold (salvage, as always); if it has the money it rebuys a light hull at its home freeport, otherwise it retires and its purse goes to the Compact.
- **Live and off-screen:** live, they fly as tracked ships in the system (labelled "Independent · <name> · Hauling"); off-screen they move hop by hop and work by the clock, like the contractors today. Over the ship cap they wait docked.
- **Seen by you:** they appear in the Company screen's Jobs tab as the pilots who took your posted jobs; a freeport's Overview lists who is docked; the News carries a notable one (a pilot reaching Rating 6, one lost to the Unbound). Proposal: a short Independents list on the galaxy map's freeport panel.
- **Cost to run:** one pass a minute over the pilots for jobs and pay; buying only on docking; no more than 18 at once.

**Balance and checks:** the independents' fees, trade and purchases move credits between the issuers, the Compact and the makers, so the war check and the soaks change. Soak target (proposal): in an AI-only galaxy at 4 h, most makers within ±1,000 cr of their start, no more than one failure a galaxy (the corporate rules' own target). War check after it's built (16 h, 600 galaxies), and the freeport-request share retuned if they take too much work from players.

**Open questions for the user:**
1. Should independents compete for the boards' jobs you can see (freeport requests and powers' jobs), or only take posted jobs and trade and mine on their own? (Proposal: compete, but only for jobs left untaken for 10 minutes.)
2. Can they be attacked by you without penalty, or do they count as the Compact's (standing with the Compact falls)? (Proposal: they count as the Compact's.)
3. Could a later stage let an independent turn pirate, join the Unbound, or be hired as one of your crews?

**Build stages (once agreed):** 1. the population, purses, arrival and loss, taking posted jobs (replacing today's one-off contractors); 2. buying parts and hulls; 3. trading and mining between jobs; 4. the boards' jobs; 5. soak and war check, then tune.

### Independent pilots: agreed (user, 7 Nov 2026)
The proposal above is agreed, with the user's answers to its questions:
1. **Board jobs:** independents take the jobs on the boards (freeport requests and the powers' jobs) once a job has gone untaken for **8 minutes** ("AI bots should take jobs after 8 mins"). Until then a job is left for players.
2. **Attacking them is a free-for-all for now:** an independent is nobody's ship; shooting one down costs no standing with the Compact or anyone else (the usual rules for the cargo and wreck still apply).
3. Turning pirate, joining the Unbound or being hired as a crew: not answered; left for a later stage, not built now.
Build: stages 1 to 4 as listed, then the soak (target: AI-only galaxy at 4 h, most makers within ±1,000 cr, at most one failure) and a war check.

### Crews buy makers' parts; war check after the bug pass (7 Nov 2026)
- **Your depot's crews shop like a pilot** (`337_aipilots.js`, economy bot). Half of a crew's wage is its own pay, kept in its own purse (up to a cap); the rest goes to the Compact as before. A hauling crew docked at a market to sell your goods buys one part per slot its work uses (hauler: cargo module; miner: mining laser; guard: laser or gun), grades up to your Contractor Rating, at the Market's price (`mkPartPrice`), off the station's shelf, the maker paid through `ceSale` and the price moved as a player's buy moves it. An old part goes back to the shelf; a crew shot down drops its purse to the Compact and its parts as debris. Ledger exact (`econfix.py`). This only helps galaxies with players' depots; AI-only galaxies wait for the independent pilots (proposal above).
- **War check on merged main (600 galaxies, 16 h, neutral leaders):** Varkesh 26%, Halcyon 22%, Brood 22%, Ostrova 19%, unfinished 11% (65). Against the target (Brood 20, powers 25 each): Brood and Varkesh on target, Halcyon slightly low, Ostrova about 6 points low (it lost the Hollow Relay's tolls), and unfinished galaxies up from about 3% to 11% (the Brood ramp fix and capitals needing war to besiege both slow galaxies down). Not retuned yet.
- Tests on merged main: quick suite all pass after a test fix (`regent.py` now clears the Station's distress during its calm period: a live Unbound raid had rightly kept the crew on guard); multiplayer suite all pass (`mp_guest_build` failed once under load and passed alone).

### Mining rates stay equal; Ostrova needs a new perk (user, 7 Nov 2026)
- **Every power mines at the same rate** (`BAL.ext` 1.0 each): "Mining rates should all be standard for all faction outside of those levers." Balance comes only from each power's in-game perk (Halcyon: the Trade Charter, mercantilism; Varkesh: the Dominion hulls), the Brood's dials, or real game changes.
- **Ostrova needs a better perk**, in game and in character ("something in game and in context for their faction powers"). Its Archive fleet (third escort, carriers 8% cheaper, safer scouts) is too small to carry it since the Hollow Relay went (600-galaxy check: Ostrova 19%). Options put to the user: Deep Drive (faster jump spin-up and quicker convoys, supply runs and response wings), the Archive (earlier warning of attacks, offensives aimed at the weakest-held systems, intel for its sworn pilots), Lattice Forges (lattices and cores from less ore). Awaiting the user's choice.

### Ostrova's perk: Deep Drive (user, 7 Nov 2026; sizing by war check)
**Chosen by the user** ("Let's go with Deep Drive") from the three options above. Halcyon's edge is its economy (the Trade Charter), Varkesh's its hulls (Dominion); Ostrova's is **movement**: the drive-mystics' deep reactors (Archive Dynamics: reactors, drives) carry its ships across the galaxy faster. It works where Beyond's wars stall, on travel and supply lines.
- **What it does (proposal for the sizes; the war check sets them):** every Ostrova ship and fleet spends less time between systems: jump drives spin up faster (capitals and their escorts, AI ships live), and off-screen travel is quicker per hop for everything Ostrova sends: offensives and their staging, raids and prowls, response wings answering distress, supply and kit convoys, build fleets, merchants and haulers. One dial, `FPK.deep` (starting point 0.75: a quarter less time per hop and per spin-up), applied wherever a travel time or spin-up is computed for an Ostrova-owned token, fleet or ship.
- **For pilots:** a pilot flying an Ostrova design-line hull gets the faster spin-up too (as Varkesh's self-repair goes with its line); the fighter designs keep their approved numbers otherwise.
- **The Archive fleet stays** (third escort, carriers 8% cheaper, safer scouts) unless the war check says the pair is too strong, in which case its parts are trimmed before Deep Drive is.
- **Shown in the game:** Ostrova's trait text and the Allegiance tab's "The powers" table: "Deep Drive: jumps and travel a quarter faster" (the figure follows the dial).
- **Checks:** war check (600 galaxies, 16 h, neutral leaders): target Ostrova about 25% without pushing the others off target; watch the unfinished share (11% before). Mining rates stay equal.

### Pilot traits: every AI pilot has a personality, and the ones who come back learn from how they died (agreed, user 7 Nov 2026)
**The idea (the user):** every AI pilot carries one trait that guides how it flies and fights while alive. A pilot who dies and comes back takes a new trait chosen by how it died, which replaces the old one ("Just single traits"). This sits under **AI pilots fly like their leader** (section 11c): the leader's two traits still set the power's style, and a pilot's own trait leans it one way or another inside that style.

**Who (the user's answers, 7 Nov 2026):**
- **Every AI ship rolls a trait** when it launches: fighters, scouts, bombers, miners, haulers and capital captains, of the powers, the Unbound, the Compact, your crews and the independents. The Brood are a swarm and have none.
- **Pilots who come back learn from their death:** aces (who return after a while) and independent pilots (who rebuy a hull). **Losses stay final** for everyone else: a faction's ordinary ships, your depot's crews and capital ships keep the trait they launched with until they are lost.
- Persistent pilots keep their trait across live and off-screen: aces, independents, your crews, the powers' convoys, scouts and capital ships carry it on their record.
- **No friendly fire and no collision damage** in the game, so neither is a cause of death.

**How a trait is rolled:** from the role's own pool most of the time (about 4 in 5) and the universal pool otherwise, weighted so **Steady** and the milder traits are common and the extreme ones (Coward-like Skittish, Duelist, Lone Wolf, Kamikaze-ish, Glory Seeker) are rare. A squadron should feel mostly competent with a few standout personalities.

**Starting traits (agreed lists)**

| Role | Traits |
|---|---|
| Universal (any role) | **Steady** (baseline, the common roll), **Skittish** (flees at the first sign of hostiles, even weak ones), **Unpredictable** (changes routes or tactics at random now and then), **Loyal** (stays near friendly ships and turns back to help an ally attacked nearby), **Greedy** (takes extra risks for profit, kills or loot) |
| Fighters | **Hotshot** (closes fast, takes risks, slow to disengage), **Sniper** (engages at max range, avoids knife fights), **Opportunist** (damaged or distracted enemies first), **Duelist** (locks onto one enemy until one of them dies), **Guardian** (enemies attacking miners, haulers or capitals first), **Lone Wolf** (ignores formation, roams to hunt), **Rock Hopper** (fights near asteroids and debris for cover) |
| Scouts | **Ghost** (edge of sensor range, never engages), **Thrill Seeker** (pushes deep into dangerous or unexplored space), **Bait** (draws enemies toward friendly fighters), **Shadow** (picks a capital ship, ace or named pilot and tails it at a distance, reporting its movements), **Tripwire** (parks at chokepoints such as gates and watches the traffic instead of roaming) |
| Bombers | **Big Game Hunter** (only capitals and stations), **Patient** (waits for escorts or an opening before committing), **Kamikaze-ish** (presses the run whatever the damage), **Precision** (subsystems over raw hull), **Hit and Run** (drops the payload and bugs out) |
| Miners | **Prospector** (wanders farther for richer deposits), **Homebody** (mines close to base or protection), **Hoarder** (fills the hold before returning, even under threat), **Efficient** (the nearest decent rock, worked fast), **Rock Diver** (goes into dangerous space to mine rare materials) |
| Haulers | **Speed Demon** (the fastest route, even through dangerous space), **Safe Routes** (longer routes round known hostile space), **Convoy Lover** (waits for escorts or other haulers before departing), **Overloader** (max cargo, slower), **Smuggler** (avoids patrols and stations, even friendly ones) |
| Capital captains | **Admiral** (holds formation, coordinates, conservative), **Brawler Captain** (charges in to bring every gun to bear), **Bastion** (parks defensively by its assets, rarely advances), **Carrier Minded** (hangs back behind its launched craft), **Glory Seeker** (straight for the enemy flagship), **Cautious Commander** (retreats early to save the ship) |

**Death traits (agreed lists): the cause of death decides the new trait**

| Role | Died to → new trait |
|---|---|
| Universal | an ace or named pilot → **Vengeful** (combat roles: hunts that pilot) or **Haunted** (non-combat: flees whenever that pilot appears); unknown or unclassified → **Shaken** (more cautious, retreats a little earlier) |
| Fighters | an enemy fighter in a dogfight → **Cautious** (more distance, disengages sooner); a missile or torpedo → **Missile-Wary** (countermeasures early, no long straight runs); a capital ship's point defence → **Flak-Shy** (keeps away from capitals); outnumbered → **Pack Fighter** (engages only alongside wingmen) |
| Scouts | ambushed while scouting → **Jumpy** (retreats at the first contact); killed by its Shadow target → **Long Leash** (tails from much farther); killed deep in hostile space → **Edge Walker** (stays near friendly space) |
| Bombers | point defence during a run → **Long Launch** (releases from farther out, less accurate); intercepted by fighters before the run → **Escort Only** (no run without fighter cover); killed escaping after the run → **Quick Exit** (commits fully to the escape); caught in the target's explosion → **Blast-Aware** (breaks away the moment the payload lands) |
| Miners | pirates or raiders → **Watchful** (stops mining and flees as soon as hostiles show on sensors); killed with a full hold → **Light Load** (returns at half a hold); killed far from base → **Homebody** |
| Haulers | ambushed on a route → **Route Changer** (never the same route twice running); killed in hostile space → **Safe Routes**; killed travelling alone → **Convoy Only** (waits for escorts or other haulers before departing) |
| Capital captains | bombers or torpedoes → **Screen First** (fighters close as a bomber screen, bombers shot first); an enemy capital → **Outranged** (no capital duels without support); swarmed by fighters → **Point Defense Doctrine** (point defence first, stays near friendly fighters); killed advancing alone → **Fleet Anchor** (never ahead of the main fleet) |

Some death traits share a name with a starting trait (Homebody, Safe Routes): a pilot can learn its way into a personality another rolled at launch. With losses final, the capital, scout and bomber death traits only come into play for a pilot of those roles who comes back.

**Where it shows:** a ship's label in live space carries its trait (for example "Independent · Mara Venn · Hauling · Safe Routes"); the News carries a notable lesson ("Ace Kestrel came back Missile-Wary").

**Build:** with the independent pilots (agreed above), in this chat, 7 Nov 2026. **Publish first, war check after** (the user): traits change how ships fight, so faction strength moves; the 600-galaxy check follows the publish and any retune comes after it.

### The trait-check bot (7 Nov 2026)
**Asked by the user:** a new bot that tests the traits on every AI entity and makes sure none is bugged, as part of the pilot-traits work above. Tooling only: no game change.
- **`.claude/agents/trait-check.md`** checks both layers: the leaders' traits (the powers' 14, the Dread Pirate's 8, the stand-in's) and each AI pilot's own trait once built, entity by entity (the powers' ships of every role, aces and escorts, the Unbound, the Compact, your crews, independents; the Brood none). It reports and doesn't build pilot traits: that stays with the chat building them.
- **`tools/tests/traits.py`** (quick suite, under a minute): trait names in every table and call, each leader trait's pilot profile and every pair's blend, rolls and neutral mode, event weights, live targeting and break-off for every power, the Unbound and every combat role, successions, Continue from a save, an hour of strategy; it carries the agreed pilot-trait tables and checks all 60 names once they're in the code. FAIL lines are bugs; GAP lines are designed but not built.
- **First run (commit 0b90cc7): 74 passed, 4 failed, 23 gaps.** Failures: after **Continue** from a save, every side's pilots fly plain until a leader dies (`leadersInit` returns early on a saved galaxy and nothing else rebuilds `LEADP`); the profile's **`stay`** flag is never read, so Bloodthirsty's "stay and fight" does nothing. Gaps: break-off only for patrols, escorts and raiders; capitals, scouts, traders and drones never read a trait; Scheming, Wary, Loyal, Industrious and Kingmaker have no pilot effect; a founder's traits on declaring are not built. Not fixed: for the user's call.
- **Seen on the way (economy bot's):** saving in flight and pressing Continue adds 15 Vantium each time.
- **Fixed (user: "fix it"): Continue keeps trait behaviour.** `startWith` now rebuilds the pilot profiles from the saved leaders and the Dread Pirate (wrapper in `106_leaders.js`). `traits.py`: 77 passed, 1 failed (the unread `stay` flag, waiting on the user), 23 gaps; `relations`, `dread`, `regent`, `declare`, `start_screen`, `load` pass.
- **Break-off wins over Bloodthirsty (user, 7 Nov 2026).** Asked whether a Bloodthirsty Dread Pirate should never break off (like Vengeful) or let its other trait's break-off win: "break off wins". The unread `stay` flag is removed from both profile builders; Bloodthirsty keeps its longer chase (×1.3), and with Superstitious or Paranoid its hurt ships break off. Vengeful leaders' pilots still never break off. Finishing jammed ships and hitting escorts first remain a gap.
### Independent pilots and pilot traits: as built (7 Nov 2026, `340_indep.js`, `343_ptraits.js`)
**Independent pilots** (stages 1 to 4 of the agreed design):
- **Population:** 4 per freeport at the start (12 a galaxy), each with a name, home freeport, role (hauler, miner or fighter, weighted 4 : 3.5 : 2.5), a free light hull of its line, a 1,500 cr stake moved from the Compact (wallet `ind_<id>`) and its first part bought off its freeport's shelf. A newcomer every 20 to 40 minutes while a freeport has fewer than 4; at most 6 a freeport and 18 a galaxy. Credits and goods move exactly (ledger checked).
- **Posted jobs:** the nearest free independent whose role fits (Supply and Haul a hauler, Mine a miner, Guard a fighter) signs on, named on the job ("Mara Venn, an independent"); its route starts where it is; the fee is paid into its purse. The one-off Compact or power contractor only when no independent is free.
- **The boards' jobs after 8 minutes untaken:** a hauler buys the goods for a freeport request (or a blockade or containment run) at the market where it is docked (not at the requesting station) and delivers them; a miner takes a power's raw-ore order, cuts that ore and delivers it to the power's nearest station. Paid as a player is (share of the reward), with Rating points and standing. While an independent carries a job it is marked taken for other independents; a player can still deliver it first.
- **Between jobs:** a hauler trades raw ore and components (not makers' parts) between markets within 4 jumps where the margin beats the fees; a miner mines real rock (3, 5 or 7 t a minute by hull, more with a better mining laser) and sells the ore at home.
- **Buying:** one part per work slot (cargo module, mining laser, laser or gun) on every dock, the crews' rule, above a reserve of 400 cr plus a rebuy of its hull; the next hull of its line at a freeport or a power's core station once its Rating allows.
- **Risk:** live they fly and can be shot down like any ship (no standing lost for it). Out of sight a hop into a Brood-held system (6%), a pirate den (5%) or next to either (1.5%) can lose the ship. Shot down: hull, parts and hold lost as salvage; 5 minutes later it rebuys its lost hull if the purse covers it plus the reserve, else a free light hull with 300 cr or more, else it retires (purse to the Compact).
- **Seen:** live ships are labelled "Independent · name · what it's doing · trait"; a freeport's panel on the galaxy map lists its independents; Recent carries a loss to raiders, a return with a new trait, a retirement and a pilot reaching Rating 6.

**Pilot traits:** rolled at launch by role (25% Steady, 60% the role's pool, 15% the universal pool, weighted as agreed). Records keep theirs: aces, independents, crews, convoys, scouts and capital ships. Live behaviour:
- reach and break-off (`findHostile` range, a hull fraction where a patrol, escort, raider or pirate peels off); preferred fighting range (`fight`'s stand-off: Hotshot 260 m, Sniper 800 m, Cautious 650 m);
- first targets: Opportunist the most damaged, Greedy miners and haulers, Guardian whoever is near its side's miners, haulers and capitals, Big Game Hunter capitals only, Loyal whoever just hit a friend, Vengeful its nemesis, Flak-Shy never a capital, Pack Fighter only with a wingman near, Duelist sticks to one target;
- Lone Wolf leaves its group; Unpredictable changes range and target every 20 to 40 s; Rock Hopper wanders among the rocks; Missile-Wary flares like a pilot;
- miners: Prospector (rock far from base), Homebody (near base), Efficient (nearest), Rock Diver (richest in rare ore), Hoarder (back to work once the shooting stops), Light Load (home at half a hold), Watchful and Skittish (home at the first hostile);
- haulers: Speed Demon always on afterburner, Smuggler boosts away from the powers' ships, Overloader 10% slower; out of sight (independents) Safe Routes and Convoy Only route round danger, Route Changer avoids its last route, Convoy Lover and Convoy Only wait (5 and 15 minutes) for another independent leaving;
- scouts: Ghost (keeps 2.2 km off, never fires), Thrill Seeker (lets hostiles to 700 m, roams wide), Bait (closes to 1 km then runs for its side's fighters), Shadow (tails a capital, ace or named pilot at 2.2 km; Long Leash at 4 km), Tripwire (holds by a gate), Jumpy and Edge Walker (run early); beacon flips still come first;
- bombers: Long Launch (stands off at 2.1 km), Patient (waits up to 20 s for a fighter escort or a dropped shield), Escort Only (no run without a fighter within 1.8 km), Precision (subsystems 90% of the time), Hit and Run and Quick Exit (gone once the torpedoes are), Blast-Aware (breaks away 4 s after a launch);
- AI capital captains: Brawler Captain and Glory Seeker close to 1.2 km on an enemy capital (Glory Seeker prefers carriers), Carrier Minded and Outranged keep 3.2 km off, Bastion holds by its station, Admiral and Fleet Anchor keep with their fleet, Cautious Commander pulls away below 45% hull, Screen First and Point Defense Doctrine turn the guns on bombers and fighters.
- **Causes of death:** killed by you, another player, an ace or an independent is "named" (Vengeful or Haunted, with that pilot as the nemesis); otherwise by role from the killing shot and the scene (a missile or torpedo, a capital's or station's guns, three or more hostiles near, a full hold, far from home, hostile space, alone). Unclassified is Shaken.
- **Tests:** `indep.py` (arrival, an hour out of sight, a posted job, live flight, a live loss and return with Haunted, death traits by cause, rolls, an ace's lesson, Opportunist, Light Load, Tripwire; ledger exact).
- **Not yet checked:** the war check (600 galaxies, 16 h) and the 4-hour AI soak against the makers' target; published first, the user's call.

### Independents: supply runs only, and they spend like players (agreed, user 7 Nov 2026)
**Why:** the war check after independents and pilot traits went live (600 galaxies, 16 h, neutral leaders) gave Brood 48%, Varkesh 13%, Ostrova 11%, Halcyon 11%, unfinished 17%. Diagnosis (200 galaxies each): `main` before them Brood 19%; traits on, independents off 28%; independents on, traits off 56%; independents idle 20%; independents without trading 19%; without mining 48%. *(Superseded as the cause of the Brood's remaining gain, 8 Nov 2026: with trading cut to supply runs the Brood was still at 26%, and the mechanism trace in "Independents' supply runs: war check and tuning" found independent miners adding material that kept the powers even, so wars stalled; it was fixed by "No truce against the powers; the Containment Accord at 10". Not a warehouse drain.)* **Their trading caused it:** haulers bought plates, coils, conduit, drones and iridium out of the powers' own markets (the warehouses their fleets are built from) and sold them elsewhere, starving the powers' shipbuilding. Trading was paused in the live game the same evening.

**Decided (the user's choices):**
- **Supply runs only:** an independent buys goods and parts **only at the freeports**; it sells anywhere it may dock (a power's station or depot, or another freeport). So its trade carries goods into the powers instead of out of them. The same for the boards' delivery jobs: the goods are bought at a freeport. A hauler that has sold at a power's market heads for the nearest freeport to load again.
- **They spend like players** (all at freeports, credits to the Compact and the makers, goods taken off the shelves):
  - **every slot fitted:** a part for each weapon and utility slot its hull has (not only the one its work uses), upgraded as its Rating allows;
  - **system upgrades:** one grade a visit in the systems its work leans on (hauler: cargo, engine, armour, shield; miner: drill, cargo, armour, shield; fighter: weapon, shield, armour, engine), the recipe's goods bought off the freeport's market plus the station's 8% fee, as your own upgrades; the goods are in the ship (ledger) and fall as salvage when it is shot down;
  - **wear:** fitted parts wear out as the powers' fleets' and your crews' do, so they keep buying replacements;
  - the next hull of its line still when its Rating allows (it saves for it first).
- Then one war check (600 galaxies, 16 h) on the result before trading is switched back on in the published game.

### Independents' supply runs: war check and tuning (7 Nov 2026)
- **War check with supply runs and spending (600 galaxies, 16 h, neutral leaders):** Brood 26%, Varkesh 20%, Ostrova 19%, Halcyon 18%, unfinished 17%. Trading paused (200 galaxies): Brood 19%, Varkesh 28%, Halcyon 26%, Ostrova 17%, unfinished 11%. The warehouse drain is gone, but haulers paid by the powers for the goods they bring still move credits out of the powers' treasuries.
- **The user: ship it all, then tune** the haulers' margins until the Brood are back near 20%. Published with supply runs on; tuning follows.
- **Tuning tried (200 galaxies each, 16 h):** minimum profit 250 cr: Brood 24%; selling only goods a power is short of: 27%; a 15-minute cooldown between runs: 26%. None beat the live build's 26% by more than noise; dials left off (`IND.need`, `IND.cool`, `IND.minProfit` 60). Where it landed, live: Brood 26%, Varkesh 20%, Ostrova 19%, Halcyon 18%, unfinished 17%.
- **Where the shift comes from (600 galaxies each, 16 h, offline):** independents off (traits on): Brood 20%, Varkesh 26%, Halcyon 22%, Ostrova 21%, unfinished 11%, on target. Traits off (independents on): Brood 23%, unfinished 19%. So pilot traits are fine; the independents cause it. **Mechanism trace** (4 galaxies each way, 8 h): independents delivered no blockade runs, and the powers' imports from freeports fail more than 99% of the time with or without them, so neither is the cause. Hauler supply runs are small (about 1,350 units bought across four galaxies). **Independent miners** sold about 37,100 t of ore to the freeports (about 1,100 t an hour a galaxy); freeport plate stock ended near 2,100 (1,100 without), and the powers' warehouses swelled (Halcyon about 2,700 plate, Varkesh 4,100 at 8 h, against 1,000 and 400). The extra material lifts every power evenly, so wars stay even: two powers sat near 16 systems each instead of one breaking away, and more galaxies end unfinished; the Brood gain follows.
- **Brood grazing (user's suggestion; 300 galaxies each, 16 h, live build):** 2.8: Brood 22%, Ostrova 23%, Varkesh 19%, Halcyon 17%, unfinished 18%. 2.4: Brood 18%, Varkesh 23%, Halcyon 23%, Ostrova 19%, unfinished 17%. Grazing moves the Brood as expected; the unfinished share stays high (it comes from the independents' mining).
- **Brood grazing set to 2.6** (the user, 7 Nov 2026; was 3.2), between the tested 2.8 (Brood 22%) and 2.4 (18%), aiming at the 20% target.
- **Truce and Accord tests (user's questions; 300 galaxies each, 16 h, live build with grazing 2.6, offline):** live: Brood 22%, Varkesh 24%, Ostrova 18%, Halcyon 17%, unfinished 19%. **No truce against a power at 20** (only the Brood Accord left): Halcyon 26%, Brood 25%, Varkesh 23%, Ostrova 19%, unfinished 7%. **No truce + Accord at 10 (off below 8):** Brood 29%, Ostrova 22%, Halcyon 21%, Varkesh 21%, unfinished 7%. Not changed in the game; for the user's decision.

### No truce against the powers; the Containment Accord at 10 (the user, 8 Nov 2026)
**Why:** with independents, more galaxies stalled (unfinished 11% to 17–19%). The per-galaxy records showed the pattern: the Brood crushed early (about one system left), the powers evenly supplied (second power 12 systems against the leader's 16), and in 43 of 102 stalled galaxies a power reached 20 and was pulled back below it by the truce the other two formed against it, with about 15 wars and 15 ceasefires a galaxy. Tested offline (300 galaxies, 16 h): no truce cut unfinished to 7%.
**Decided (the user):**
- **No truce against a power (or your declared faction) at 20 systems.** The other powers no longer set aside their war to stop the leader; a power that reaches 20 and holds it for the win time wins. `TRUCE_POWERS=false` in `04_strategy.js`; a saved truce against a power is dropped on load.
- **The Containment Accord starts at 10 Brood systems (was 5) and ends below 8 (was 4).**
- **Brood grazing lowered to bring the Brood back to about 20%** (no truce plus Accord at 10 gave Brood 29% at grazing 2.6). Value from a 300-galaxy sweep, below.
- **Grazing sweep (300 galaxies each, 16 h, no truce, Accord at 10):** 2.2: Ostrova 28%, Halcyon 24%, Brood 21%, Varkesh 21%, unfinished 6%. **1.9: Ostrova 26%, Halcyon 26%, Varkesh 23%, Brood 20%, unfinished 4%.** 1.6: Halcyon 28%, Varkesh 26%, Brood 23%, Ostrova 20%, unfinished 3%. **Brood grazing set to 1.9** (was 2.6): on target, the powers 23–26%, and nearly every galaxy finishes.


### Bug sweep (8 Nov 2026)
The user: "A lot of changes have been made. Please run a bug sweep thoroughly through the code and double check guest in multiplayer."
- **Checks run:** every quick test (70: all pass), every multiplayer guest test (10: all pass, the convoy test after two fixes to the test itself, below), a soak (every dock tab, Loadout system panel, Company tab and view, every map panel, flying through all 46 systems, 6 hours of strategy: no errors, ledger exact), a scan for calls to functions that don't exist (none), and saves from the four builds published this week (v46 to v49) loaded in the current build and played an hour (ledger exact, screens fine).
- **New guest test** (`mp_guest_sweep.py`): the week's systems from a guest's side: every screen including the Corporations view, upgrades in place and fabricating a maker's part refused, a maker's sale, a grade 2 part fitted and taken out, a system installed, the map panels. All pass.
- **Fixed:** a ship's label (the target box, the scanner list) crashed for an Unbound capital (the Ravager, the Dread Pirate's ship: the Unbound aren't in the powers' table) and for a ship with no faction of its own (a guest saw it in the multiplayer tests); the News ticker crashed on a story filed under the Compact (a freeport maker's news) and an AI contractor's label on one of a pilot's own ships; a black-market run whose buyer's station had since been destroyed broke the freeport's Jobs list (it is no longer offered, and taking one that has just lost its buyer says the run is gone); taking out a graded part named it as its line's grade 1 part; the convoy messages and the Market's freighter list read a side's short name straight from the powers' table, so a pilot's own shipment home (it flies under the Compact) crashed them when it was destroyed or listed. Every such read now goes through `fShort(side)` (any side: a power, the Brood, the Unbound, the Compact, the player).
- **The convoy test** (`mp_guest_convoy.py`) failed its raid checks, alone as well as in the suite, for two reasons in the test, not the game: the host syncs a guest every 5 s of game time, which with two pages on one machine is half a minute or more, so the guest hadn't heard of the test's convoy yet (the test now sends a sync); and it chose its two warring powers before the first strategic tick had set up relations (until then every pair reads as at war), so by the time the guest shot the freighter the powers were at peace and nobody paid (it now waits for that tick). With both, it passes. The game's own board and bounty were right throughout (the host, acting for the guest, listed the raid).
- **Already fixed by the other chats' passes:** a guest's copy of the makers' names, traits and grades (`256_mpfix.js`); the Install button on a guest.

### Makers ship their systems; systems on the Loadout ship (8 Nov 2026)
The user: "I don't see drive, reactor, shield emitter, armor parts in the market … Cargo and payload bay either", and the systems "are just a list on the bottom of the layout, they should have a place in the image of the ship in the loadout screen".
- **Why they were missing.** A new galaxy seeded about 50 systems over 9 stations; after that only each maker's home works built them, a few at a time, and most homes stalled within the hour when their market ran out of wire. Payload bays never appeared: grade 1 is built into every hull and has no recipe.
- **Agreed: makers ship them** (`346_sysfreight.js`).
  - Out: every 1.5 to 2.5 minutes a maker with no freighter of its systems under way sends one from home to the market that lacks most of them (freeports and core stations first, where pilots dock most) (up to 4, aiming for one of each line on each shelf). A power's maker serves its own power's stations and the three freeports; a freeport's maker serves the freeports and each power's core station. The maker pays the carrier 40 cr + 10 a jump. It flies under the home's colours, so it is a real convoy (raided, escorted). What it lands goes on that market, and a sale there pays the maker as at home.
  - In: when the home lacks what its next systems take (wire, plate, coil, or what a Calibration Matrix, lattice or core is made of), the maker buys it at the nearest market with spare (keeping 8 there; never from a power at war with the home's owner), pays that market's price, and ships it home (up to 12 units a run).
  - A maker ships, and buys for its systems, only while it holds 1,500 cr above its reserve (in a first trial without that margin most makers sank to their reserve within three hours).
  - The home works build systems for the shelves they serve as well as their own (up to 4 of a line at home).
  - A maker's payload bay line starts at grade 2.
- **Loadout:** each system has its own place around the ship, like the weapon and utility slots. Fire control, shield emitter, reactor and drive (and the blast rig on mining hulls) sit on a dashed leader line to where they are in the hull. Armour, cargo hold and payload bay sit at the side with no line (the user: they "do not need a leading line"). Each shows its maker's system or "Standard", with grade pips; click it for its panel. The strip of systems under the ship is gone.
- **Bug found on the way:** an Unbound raid on a Compact freighter (a pilot's shipment home, now also a freeport maker's systems) crashed the raids tick: the Compact has no core system to keep raiders away from. `FAC_HOME` now gives null for a side without one.

### Makers' parts seek buyers; freight and materials are haul jobs; named test pilots (agreed, user 8 Nov 2026)
The user's design check: powers gather ore into components, then hulls, capitals and station works; makers turn components into parts that are "shipped all around to find buyers"; parts that don't sell are tweaked, then go to R&D, "a series of jobs". Found: only systems were shipped (since this morning), R&D stages were timers, and no haul jobs carried a maker's goods. **The user: "R&D stages should be jobs. All parts made by makers should seek buyers. Haul jobs should be made."**, then:
- **A job nobody takes:** an NPC takes it after a wait (5 minutes): the maker's own freighter flies it. Pilots get first pick.
- **Haul jobs: both kinds.** A *freight job* puts the goods in your hold: carry them to the destination by a deadline and deliver at its Jobs board. An *escort job* rides with the maker's freighter when nobody took the freight job.
- **R&D:** funding (and the lab time of design) stays in the back end; **materials are a haul job**; **trials are flown by named NPC test pilots in the world**, not a pilot job.

**As designed (built the same day, `346_sysfreight.js`):**
- **Every maker's line seeks buyers, not only systems.** A maker keeps one of each of its lines on the shelves it serves: a power's maker at its power's stations (systems) and core station (all lines) and the three freeports; a freeport maker at the freeports and each power's core station (all lines). A line that sold at a shelf in the last hour is kept at two there. A shelf holding a line that hasn't sold there for 2 hours sends one on to a hub that lacks it.
- **Freight jobs** are posted at the source station's Jobs board (paid by the maker, shown as its job): *Freight for Wakefire: 3 parts to Coldwater Station*.
  - **Pay:** 40 cr + 15 a jump + 4% of the goods' value.
  - **Collateral:** taking one puts the goods' value in escrow from your credits. It comes back with the pay when you deliver at the destination (Deliver on its Jobs board; part of the load pays and refunds pro rata).
  - **Deadline:** 5 minutes + 4 a jump. Miss it, or lose the goods (shot down, sold), and the maker keeps the collateral.
  - **Supply runs:** the maker's supply runs (components to its works) are freight jobs too. The maker buys the goods at the source as you take them.
- **Untaken after 5 minutes:** the maker's freighter flies the load, as in the morning's build, under the home's colours. It is listed as an **escort job** on the boards within 3 jumps, paid by the maker as the powers pay convoy escorts.
- **R&D materials:** after design, the prototype's components are bought at the nearest market other than the home that has them all (the home's own, if none has). They are posted as a materials freight job to the maker's works, with the same NPC fallback. Delivered, they become the prototype.
- **R&D trials:** a named test pilot (*Test pilot Mara Quill · Wakefire prototype*) flies the prototype out two jumps and home again in the maker's colours. The hull suits the part: a fighter for weapons and fire control, a miner for mining parts, a hauler for cargo, otherwise a light fighter. The flight is a real ship in live systems that can be raided or shot. Back home, the line launches. Shot down, the prototype is lost (half spills as salvage) and the project goes back to materials. Its flight is listed as an escort job too.
- **Checked:** `sysfreight.py` covers posting, taking and delivering a freight job, the NPC fallback, and an R&D project whose test flight is shot down once and then launches. A guest takes a freight job in `mp_guest_sweep.py`. The ledger stays exact.
  - **Six-hour AI galaxy:** 82 freight shipments and 19 supply runs went by the makers' own freighters (nobody took the jobs). Half the makers launched grade 2 lines (two reached grade 2 on two lines), and two projects were in materials at the end.
  - **Maker treasuries are lower** (73 to 1,119 cr against 137 to 2,703 with systems-only shipping), so expect more failures. The user is fine with failures.

### Makers start richer, with their own components (user, 8 Nov 2026)
**Why:** the war check after makers' goods went out by haul job gave Brood 31% (600 galaxies). The build from just before gave 20% (300). A trace of 8 galaxies a build over 6 hours found:
- makers spent most of their capital in the first hour (combined treasuries about 10,000 cr against 40,000), buying components off the powers' markets to stock every shelf they serve;
- the powers' warehouse Alloy Plate ran lower (86 against 206 at 6 h), while their Ferrite sits at the 80 they keep back in both builds.

**The user: "Double the makers' starting treasury. Give the makers some components to start with."**
- **Starting treasury 8,000 cr** (was 4,000), still capitalised by the maker's home; a reborn company gets the same.
- **A maker's own store of components:** each maker starts with 60 Alloy Plate, 40 Conduit and 20 Coil of its own, made with the galaxy. Its works use these before buying off the market, and pay only for what they buy. The ledger counts the store with the stations.
- **Supply runs land in that store**, not on the home market. Before, a power maker's supply run filled its power's warehouse, which the power could then spend.
- **War checks (16 h, neutral leaders):**
  - this build (600 galaxies): Brood 26%, Varkesh 24%, Halcyon 23%, Ostrova 22%, unfinished 6%;
  - the haul-job build with the makers' extra production for far shelves turned off (300): Brood 31%. That production is not the cause; the lower warehouse plate the trace showed doesn't explain the gain;
  - the build from before the day's maker work (300): Brood 20%.
  The remaining 6 points are not traced yet. The morning build (systems shipping only, no haul jobs) is being measured to split them.

### Brood grazing 1.3 (user, 8 Nov 2026)
**Why:** with the makers' shipping, the Brood stayed at about 26% after the richer-makers change. The cause is not traced. Ruled out: the makers' extra production for far shelves, supply runs, shipping to depots (no shipping to depots: 26%), and the `FAC_HOME` crash fix (old version back: 35%).
**Grazing sweep on the richer-makers build** (300 galaxies each, 16 h, neutral leaders; Brood / Halcyon / Ostrova / Varkesh / unfinished):
- 1.6: 25 / 21 / 24 / 25 / 6
- 1.3: 23 / 24 / 25 / 24 / 4
- 1.0: 20 / 29 / 27 / 23 / 1
**Set: 1.3.** The user: "Set it for 1.3 I like the even of it". The powers are even and the Brood is 3 points over its target.
**Note for tune files:** set `BR0.brGraze`, not `BAL.brGraze`. The Brood's ramp (`broodRamp`, `142_declare.js`) resets BAL's Brood dials from BR0 every tick, so a tune of BAL.brGraze does nothing.

### Economy test: do slow makers fail and leaders' shares climb? (user, 8 Nov 2026)
The user asked for a test: "Companies that do not react to the market fast enough or take too long with their R&D should fail due to cash flow or market stock price fall. Companies that react and have a high selling product or overtake the previous leader due to their R&D should see a surge and their stock price should climb."
**Run:** v59 (makers' haul jobs, 8,000 cr start, grazing 1.3), 8 AI galaxies × 12 h, neutral leaders. The tracer is `tools/ecotrace/ecotrace.py`, the analysis `tools/ecotrace/ecoan.py`.
**Result: it doesn't work that way yet.**
- **Failures are rare:** one in 96 maker-lives (0.12 a 12-hour galaxy), and only for want of cash; share price never causes one. The one failure (Marchgun, 4 h 54 min) had no R&D under way; its share price went 132, 56, 1, 1 first.
- **R&D is quick and constant:** 268 launches (33 a galaxy), a project's median length 26 minutes (90% under 51). From a line's first tweak to R&D on it takes a median 130 minutes. No maker is slow enough to be punished.
- **Share prices punish investment.** Price is (cash + its stock at cost + 8 × its smoothed hourly profit) / 100. R&D funding, components and freight all count as that hour's loss, so a launch is followed by a fall, not a surge.
  - Of 40 launches that made the maker the top seller of its kind, the price fell in the next 2 hours in 19 of the 27 with prices on both sides (median −33%). Other launches: median −55%.
  - The third of makers that launched most ended with the lowest prices (67 against 137 for those that launched none) and the least cash (1,846 against 9,358).
  - The top-selling third ended below the lowest sellers (78 against 109).
- **Prices swing wildly:** the median hourly move is 17%, makers sit at the 1.0 floor 13% of the time, and boards replace a CEO 14 times a galaxy (two falling hours in a row).

### R&D can fail its trials; R&D is investment; the leader's premium (user, 8 Nov 2026)
The user, after the economy test: "Add an R&D random roll for success in each launch window. And then we need to fix investment vs product launch." Built (`349_rdroll.js`, `ceHour` in `325_corp.js`):
- **The roll in the launch window.** When a project's trials end, it succeeds on 75% at grade 2, 65% at 3, 55% at 4 and 45% at 5. An Innovator CEO adds 10%, and each failed trial before adds 10% (the lab learns).
  - Failure: the prototype is broken back into its components (into the maker's own store) and the project goes back to a redesign (half the grade's design time), then new materials and another test flight. News: "… prototype failed its trials".
- **The lab costs money while a project runs:** 60 cr an hour at grade 2, 150 at 3, 300 at 4 and 600 at 5, paid to the host station's owner. A slow or unlucky project drains cash.
- **Investment, not loss.** The share price is now cash + stock at cost + the R&D put in + 8 × the smoothed *operating* profit (the margin on what sold, less running costs), all over 100.
  - Components bought for stock, R&D funding, the lab, prototype materials and their freight no longer read as losses.
  - The R&D put in fades 20% an hour after the project ends, or 5% while the maker leads a kind.
- **The leader's premium:** each kind of part a maker outsold every rival in over the last hour (2 or more sold) adds 15% to its price, up to 45%.
- **A CEO is replaced** after two hours of shares falling 5% or more each hour (it was any fall: 25 replacements a galaxy once prices steadied).
- **The test again** (`tools/ecotrace`, 8 AI galaxies × 12 h; before → after):
  - launches that took the lead of their kind: price 2 h later median −33% → +5% (rose in 23 of 44);
  - other launches: −55% → −14%;
  - top-selling third of makers ends at price 162 against 130 for the lowest sellers (was 78 against 109);
  - median hourly price move 17% → 12%; makers at the 1.0 floor 13% → 0%; CEO replacements 14 → 11 a galaxy;
  - failed trials 88 against 250 launches;
  - failures 0.1 → 0.5 a galaxy, all Archive Dynamics, a heavy R&D spender, for want of cash.
- **Checks:** quick suite all pass (71). War check (300 galaxies, 16 h): Brood 26%, Halcyon 24%, Varkesh 24%, Ostrova 24%, unfinished 2%. The powers are even; the Brood is 3 points above the 23% measured at grazing 1.3, within the noise of 300 galaxies.
- **Still not as the user described:** makers that never launch end with the highest prices (157), because they sit on their starting cash. Nothing makes a company fail when its share price collapses; only running out of cash does.

### Liquidation when the shares sit on the floor (user, 8 Nov 2026)
The user: "Yes if a company stock is on the floor long enough it's liquidated and a new maker created."
- **The floor:** a share price under 60% of the median of the live makers' prices. Prices no longer reach the old 1.0 floor, so the floor is the bottom of the market.
- **Three hourly valuations there in a row** (not counting a company's first two) and it is liquidated:
  - its cash goes to its shareholders as dividends do (60% its home, 40% the Compact);
  - its R&D project is scrapped (the prototype's components go to the works' store);
  - its works close and what it made stays on sale, as for a failure;
  - 30 to 60 minutes later a new company opens in its works.
  News: "… has been liquidated after 3 hours with its shares on the floor". The Corporations view shows "shares on the floor (N h)" as a warning.
- **Sizing** (`tools/ecotrace`, 8 AI galaxies × 12 h, before the two-hour grace):
  - under 60% of the median for 3 h gives 4 liquidations and 2 cash failures: 0.75 a galaxy, against 0.5 before;
  - the liquidated were makers whose lines kept losing despite their R&D (all in the third that launched most);
  - launches that took the lead: price 2 h later median +6% (rose in 21 of 34); other launches −7%;
  - top sellers end at 165 against 131 for the lowest sellers.
- **Checks:** quick suite all pass (71), the guest sweep passes. War check (300 galaxies, 16 h): Ostrova 28%, Varkesh 25%, Halcyon 23%, Brood 21%, unfinished 4%.
  Tried and dropped: a floor at 60% of the company's own opening price liquidated 1.5 a galaxy, many of them makers simply investing their starting cash.

### The Market: Ore, Components, Parts (user, 8 Nov 2026)
The user: "The market screen does not show all the new slots that can be filled", then "the main menu is Ore Components Parts". Systems used to fall under Components.
- **The Market's main menu:** Ore, Components, Parts.
- *(Superseded the same evening by the user's final list:)* **Parts opens a second row of filters:** Drives, Reactors, Shield emitters, Fire control, Armour, Cargo holds, Payload bays, Blast rigs, then Weapons, Utility parts, Payload (missiles, torpedoes, rounds, charges) and Beacons.
- **The user's final list of Parts filters: Drive, Reactors, Shields, Weapons, Armor, Cargo, Mining, Utility.**
  - Weapons: guns, lasers, launchers, payload bays and ammo (missiles, torpedoes, rounds), and the weapon system (fire control) parts.
  - Cargo: cargo holds and cargo pods.
  - Mining: blast rigs, mining lasers, charge launchers and charges.
  - Utility: every other utility part, and beacons.
- **Every filter is shown,** dimmed when nothing of it is on sale there.
- **Picking Parts** opens the first filter with stock.

### Contractor Rating as a graphic; Overview → News (user, 8 Nov 2026)
The user: "Put contractor rating on the allegiance screen as a graphic and just reference higher rating = bigger hulls. A subtab in the overview should be the news report which shows all the recent galaxy news while docked."
- **Contractor Rating on the Allegiance screens** (the Company's Allegiance tab and the dock's) is now a graphic: the rating, ten segments (earned ones filled, the next one filling with the points toward it), the points to the next rating, and "higher rating = bigger hulls". The list of which hull opens at which rating is gone from these screens; the hulls still say what rating they need where you buy them.
- **Overview → News** (a subtab beside Overview at a dock) lists the last 60 stories (since the same evening also the galaxy's chronicle: the user found the report blank in a galaxy saved before it, where only new stories were logged), newest first, each under its side's colour with how long ago it ran: the leaders' declarations, the galaxy's turns, the Unbound's and the makers' news (launches, failed trials, revisions, failures and liquidations). A maker's story now opens with its name ("Mirrorwater's mining laser G2 prototype failed its trials"); it used to start "'s …".

### The Jobs board opens on your hull's jobs (user, 8 Nov 2026)
The user: "Default the jobs to the hull type the pilot is currently in so filter fight/escort when in a fighter, mining when in a miner, haul when in a hauler. All still an option."
- The board opens filtered to the hull's kind of work: Fight (escorts are fight jobs) in a fighter or bomber, Mine in a miner, Haul in a hauler, Scout in a scout. The special hulls use their first kind: the Vesper Scout, the Bombard Mine, the Gannet Haul.
- All and the other kinds stay one click away. The default comes back each time you dock or change hull; a pick you make holds until then.

### The Claim Beacon is now the Control Marker (user, 8 Nov 2026)
The user: "Beacon a scout has to flip and a claim beacon are too confusing. Can we rename Claim beacon to something else?" Chosen: **Control Marker**.
- **Renamed everywhere the player reads it:** the item (Control Marker (Halcyon) and so on), the utility part, the Market and Jobs board lines ("Buy & fit a Varkesh Control Marker"), the intel and help text.
- **Unchanged:** the beacons scouts flip in each system keep their name. Internal ids (`beacon`, `bc_<power>`, the part `claim`) are unchanged, so saves carry over.

### No recharge while the afterburner burns (user, 8 Nov 2026)
The user: "my thruster isn't using any energy". Found: the afterburner burns 30 energy a second × the hull's factor (0.7 on the Interceptor: 21 a second), and a pilot's reactor recharges 22 a second at grade 1 (more with a better reactor or Ostrova's +12%). So on light hulls boosting never moved the energy bar. Plain thrust has never cost energy.
**Decided (the user): no recharge while boosting.** A pilot's reactor (yours, or another player's) doesn't recharge while the afterburner is lit. On a light fighter, a full bar now gives about 5 seconds of boost; it recharges as soon as you let go. Plain thrust stays free, and AI ships are unchanged.

### The Market compares a part with the standard one (user, 8 Nov 2026)
The user: "the parts don't show their strengths and weaknesses over a standard part … in the market."
- **A maker's part:** the detail panel has an "Against the standard machine gun" box. Each trait is a line: strengths in green (▲ +12% damage), weaknesses in red (▼ −15% rounds). A graded part adds what its grade gives ("grade 3: +10% damage a grade over grade 1").
- **A system:** the box compares it with a standard grade 1 system on the hull you're flying: drives give thrust, top speed and turning; reactors energy capacity and recharge; shields shield strength; armour hull and damage resisted; cargo the hold; blast rigs drilling; payload bays reload time; the weapons system gun and laser damage, laser energy per shot, missiles carried and lock time. Makers' systems carry no traits yet, so a grade 1 system says it is the same as the standard one.

### Proposal: four new components (user, 8 Nov 2026; not built)
The user: "Add 4 more components. This allows more flexibility with builds. Different parts require different components, different components require different ores. The goal is to add deeper economics."
**Today:** everything a pilot fits is made of Alloy Plate (Ferrite), Conduit (Cuprite) and Flux Coil (Conduit + Iridium), with Crystal Lattice and Resonance Core at grades 4 and 5. Aurorite and Vantium have almost no use (Aurora Tuning; Capital Keels), which is part of why the powers' warehouses fill with them.

**Proposed: one component per family of parts, each putting a neglected ore to work.**

| Component | Recipe | Family |
|---|---|---|
| Vantium Plating | 2 Vantium + 1 Alloy Plate | armour and mass: armour, cargo, guns, charges |
| Aurorite Cell | 1 Aurorite + 1 Conduit | energy: reactors, shields, lasers, mining lasers |
| Optic Array | 1 Xenocrystal + 1 Conduit | targeting and sensing: weapons system, launchers, scanners |
| Thrust Vane | 2 Iridium + 1 Alloy Plate | propulsion: drives, payload bays, landing kits |

**Parts (proposed recipes):**

| Part | Recipe |
|---|---|
| Machine gun | Plate 1, Conduit 1, Vantium Plating 1 |
| Laser | Conduit 1, Coil 1, Aurorite Cell 1 |
| Missile launcher | Plate 2, Optic Array 1 |
| Torpedo launcher | Plate 2, Coil 1, Optic Array 1 |
| Mining laser | Plate 1, Coil 1, Aurorite Cell 1 |
| Charge launcher | Plate 1, Conduit 1, Vantium Plating 1 |
| Landing kit | Plate 1, Thrust Vane 1 |
| Cargo pod | Plate 2, Vantium Plating 1 |
| Scanner | Conduit 1, Optic Array 1 |
| Drone controller | Conduit 1, Optic Array 1, Aurorite Cell 1 |

**Systems** (grade 1, and each grade's upgrade adds 2 of the slot's component on top of today's plate, conduit, coil, lattice and core):

| System | Component |
|---|---|
| Drive | Thrust Vane |
| Reactor | Aurorite Cell |
| Shield emitter | Aurorite Cell |
| Weapons system | Optic Array |
| Armour | Vantium Plating |
| Cargo hold | Vantium Plating |
| Blast rig | Vantium Plating |
| Payload bay | Thrust Vane |

**Who makes them:**
- the powers' home works, depots with production and the freeports, from ore, as they make plate and conduit;
- makers' works, from their station's ore;
- pilots, by Fabricate at a dock.

They are sold on markets under Components.

**Saves:** parts and systems already in a galaxy keep counting exactly. The ledger books the recipe change once on load.

**Checks:** ledger exact, economy trace, war check (the powers' ore now feeds more kinds of goods).

### Every maker's part and system has a strength and a weakness (user, 8 Nov 2026)
The user: "All non-standard parts should have a weakness and a strength."
- **Parts given the missing half:**
  - Corvane drone controller −10% drone damage;
  - Spirewright scanner −1% top speed;
  - Mirrorwater machine gun −4% damage;
  - Quicksilver cargo pod −1% top speed;
  - Coldwater Refit machine gun +15% rounds, laser −12% energy draw;
  - Prospecting mining laser +8% energy draw, charge launcher and scanner −1% top speed, drone controller −8% drone hull;
  - Wakefire missile and torpedo launchers +10% lock time.
- **Parts given both:**
  - Mirrorwater laser −8% energy draw, −3% damage;
  - Mirrorwater missile and torpedo launchers −12% and −10% lock time, each −1% top speed;
  - Coldwater Refit missile launcher +1 a launcher, +15% lock time.
  Landing kits have nothing to vary, and the makers' "standard" lines are standard by name.
- **Makers' systems carry a trait** (`352_systraits.js`, `SYS_TR`), acting on the pilot whose ship has the system installed:

| Maker | Drive | Reactor | Shield emitter | Weapons system | Armour | Cargo hold | Blast rig | Payload bay |
|---|---|---|---|---|---|---|---|---|
| Teal & Corvane | +8% thrust, −3% top speed | | | | +8% hull, −3% top speed | | | |
| Ember Wake Drives | +8% top speed, −4% turning | +10% recharge, −6% energy capacity | | | | | | |
| Coldwater Refit | +6% turning, −3% thrust | | +5% shields, −3% energy capacity | | | | | |
| Archive Dynamics | | +8% energy capacity, −4% recharge | +8% shields, −4% recharge | | | | | |
| Spirewright | | +6% recharge, −3% energy capacity | | +6% gun and laser damage, +8% laser energy a shot | | | | |
| Brightline | | | +12% shields, −2% top speed | | | | | |
| Wakefire | | | | −12% lock time, −3% damage | | | | −10% reload time, −3% hold |
| Marchgun | | | | +8% damage, +8% lock time | | | | |
| Hold Foundry | | | | | +12% hull, −5% turning | +10% hold, −4% top speed | +12% drilling, −4% recharge | |
| Quicksilver | | | | | +6% hull, −3% thrust | +6% hold, −3% turning | | |
| Prospecting | | | | | | +8% hold, −4% thrust | +8% drilling, −2% top speed | |
| Mirrorwater | | | | | | | | −6% reload time, −2% thrust |

  The Market's comparison shows a system's trait beside what its grade gives.

### Jobs → Black market (user, 8 Nov 2026)
The user: "Blackmarket jobs should have their own tab under jobs."
- At a freeport and at the Rusty Tankard, the fixers' runs (and the Tankard's rumours) move off the main Jobs board onto **Jobs → Black market**: the same rows and detail panel, with no kind filter (they are all hauls).
- The Company screen's Black Market tab still lists every offer galaxy-wide.

### Proposal, revised: four components as alternatives (user, 8 Nov 2026; built 9 Nov 2026, see "The four components, built")
The user, on the first proposal: "4 Components are there to add flexibility; maybe not all armor just needs alloy plates, maybe some use Vantium plating instead. Trying to add variety while still maintaining current economies. Also Vantium and Aurorite should be considered in R&D items or upgraded maker items."
- **Standard parts, standard systems and the AI fleets' kits keep today's recipes.** The economy the balance rests on doesn't move.
- **The four components** (made like plate and conduit: at the powers' works, depots with production and freeports, and by Fabricate):

| Component | Recipe |
|---|---|
| Vantium Plating | 2 Vantium + 1 Ferrite |
| Aurorite Cell | 1 Aurorite + 2 Cuprite |
| Optic Array | 1 Xenocrystal + 2 Cuprite |
| Thrust Vane | 1 Iridium + 2 Ferrite |

- **Makers' lines use them in place of a standard component, one for one,** by the maker's character, so the same kind of part draws on different ores from maker to maker:
  - Hold Foundry and Quicksilver armour, cargo and charges: Vantium Plating for a plate;
  - Brightline and Archive lasers, and Spirewright mining lasers: Aurorite Cell for a coil or conduit;
  - Spirewright scanners and Mirrorwater and Marchgun launchers: Optic Array for a conduit;
  - Wakefire launchers and Ember drives: Thrust Vane for a plate;
  - systems likewise by slot: drives Thrust Vane, reactors and shields Aurorite Cell, weapons systems Optic Array, armour, cargo and blast rigs Vantium Plating, payload bays Thrust Vane.
  - Coldwater Refit, the budget maker, stays on standard components.
- **R&D grades lean on Vantium and Aurorite:** each grade above 1 of a maker's line swaps one plate for Vantium Plating (structural kinds) or one coil for an Aurorite Cell (energy kinds), so invention draws on the two ores the galaxy has least use for.
- **Saves:** a maker's items already in a galaxy keep their old make-up; the ledger books the change once on load.

### Comms frees the cursor by itself (user, 8 Nov 2026)
The user: "Esc to close comms when it's what's used to get a cursor, probably not a great experience." In flight, Esc both freed the cursor and closed comms, so reaching for the mouse to click a comms option closed the menu.
- Opening comms in flight now frees the cursor by itself, so the options can be clicked at once.
- Closing comms (Esc, the comms key again, or picking an option) gives mouse steering back, if comms was what freed it.

### Escort pay, formation flying and guard jobs for miners (user, 8 Nov 2026)
The user: "Claim missions are like 1800, escort missions are like 180. Seems odd." Claim jobs pay a flat 400 cr fee plus 1,400 (unclaimed) or 2,600 (held); escorts paid 60 + 45 a jump + 4% of the cargo, a rate carried over from Driftgate 1 and never set against claims. Then: "Yes raise escort pay. Also when targeting the ship you're escorting there should be an autopilot that puts you in formation with that craft so that you both jump simultaneously and move across a sector together. Only breaking when there's enemy fighters or another mission you'd rather take." And: "Guarding a mining vessel it may not jump, so that pay should be in time increments", and "All miner pilots should be able to hire a guard/escort especially if they are going into deep space or unfriendly space." (`355_escort.js`)
- **Escort pay:** 150 cr a jump (was 45), plus the 60 cr base and 4% of the cargo. A 3-jump convoy with 2,000 cr of goods pays about 590; makers' escorts pay 60% of that. Claim jobs are unchanged and stay the best-paid single job (risk, a Control Marker, standing).
- **Formation:** the host marks for each pilot the ship it is escorting or guarding in its system (`P.fmE`, sent to a guest in its pilot record). Target that ship and press J: autopilot holds a slot 150 m off its side and 110 m back and matches its speed (the hint bar shows *J formation*). When it jumps (it reaches its gate, or vanishes at one) and you are within 1.6 km, you jump with it, and on arrival you fall back in on it within 25 s (unless you take the stick first). Steering or thrust breaks off; so do hostile fighters within 2.5 km of you or it, which are targeted for you. Press J on it again to fall back in. Works for convoy escorts, the makers' freighters and test pilots, and guard jobs.
- **Jumping together:** an escorted freighter that reaches its gate with its escort within 1.6 km jumps at once (it no longer waits for the galaxy's next 10 s tick), so the two arrive together and the jump counts for the escort.
- **Guard jobs for independent miners:** an independent miner setting off to mine in, or through, deep space, a Brood or pirate border, or a power's space where it isn't welcome, hires a guard if it can set aside at least 400 cr above its reserve (the trip's estimate: 150 cr a jump each way and 50 cr a minute of mining, capped by its purse). Pilots within 3 jumps get a feed line, and the job is on Jobs (fight jobs) at stations within 3 jumps of the miner, issued by the miner. It pays **150 cr for each jump it makes with you in the system it leaves or enters and 50 cr for each minute you are within 2.5 km while it mines**, as you go, from its own purse, up to what it set aside. With a pilot within 3 jumps it waits at its freeport 90 s for a taker, and up to 4 minutes for a guard who has signed on to reach it; otherwise it goes alone and the job stays open while it is out. The job ends when it docks again (or is shot down). One escort or guard job at a time: signing on to one ends the other.
- **Not in this version:** the powers' own AI miners don't post guard jobs (they aren't pilots with purses), and AI pilots don't take guard jobs, so in a galaxy without players the miners go alone as before (no wait without a pilot near, so the war check is unaffected except near the idle contractor).
- **Tests:** `tools/tests/escort.py` (in the quick suite).

### Lair, Depot and Station kits (user, 8 Nov 2026)
The user: the bases' recipes "should still be needed to create the kits, but they should be purchaseable on the market and be able to be slotted into Cargo slots. They should require a certain tonnage cargo space (large)." Answers: carried in the hold; "Constructor is not a player ship. So they should all only fit in the heavy hauler; it's end game stuff"; any ship that can carry one deploys it; "They are freely stocked at all stations." (`358_kits.js`)
- **Items:** Lair Kit (1 Depot Frame, 6 Alloy Plate), Depot Kit (2 Depot Frames), Station Kit (1 Capital Keel, 2 Depot Frames, 1 Compact Seal). They weigh **150, 180 and 220 t**, and only a **Heavy Hauler's** hold takes one: an upgraded Medium Hauler's hold can pass 200 t, so the hull is the rule, not only the tonnage. Bought in another hull, a kit goes to your hangar and won't load. A Heavy Hauler (230 t) carries one kit at a time until its hold is upgraded. Kits are also fabricated at a dock from the recipe, like any component, and they are listed under Market → Components.
- **Stocked at every market:** every power's and freeport's market has one of each kit while a pilot is docked there. Each is assembled from that market's own store, from the recipe's components or, where those run short, from what they are made of, down to ore. A bought kit is replaced. When no pilot is docked, unsold kits are broken back into exactly what they were made from, so the stock is never tied up and the AI economy is untouched. A kit the store can't make isn't shown: at the start the powers hold no Nullite, so their markets have no Station Kit until they do, while the freeports do. Prices follow the market's usual pricing at its value (about 1,600 cr for a Depot Kit at a power's core).
- **Deploying:** a kit in the hold (or in the base's store, for an upgrade) stands in for the loose materials. It builds a Lair beside a rock, builds a Depot here (any hull: no Constructor), upgrades a Lair to a Depot, and upgrades a Depot to a Station. It is unpacked into its components at that moment and used as they would be. The loose materials still work as before.
- **Tests:** `tools/tests/kits.py` (in the quick suite).

### Your company profile before a Depot or Station Kit (user, 8 Nov 2026; agreed, being built)
The user: "When a player is going to buy a depot or station kit they have to first fill out their faction screen. Name of faction. Choose a logo. Choose a depot / station design from a list of six possible pre-created designs. Asteroid bases are one of the choices. Deposit $100k into their faction's treasury to buy initial stock, pay for jobs etc. Set fee rates. Choose a color hue." Answers: the treasury pays for **all base business**; the designs are **looks only**; the screen is **your company's profile** (declaring a faction stays a separate step once you own a Station); colour is a **hue slider**.
- **When** (the user: "before you can build a depot or station in any way"): buying a Depot or Station Kit, and building a Depot or Station any way (from a kit, from loose frames, a Lair raised to a Depot, a Depot raised to a Station), need a saved profile. The Market sends you to Company → Profile (the Company screen's first tab). Lair Kits and Lairs don't need it. A base made some other way (a Legend start, the developer tools) gives its owner a default profile with no deposit. It is filled in once, and everything on it except the deposit can be changed later (the colour and name are fixed once you declare a faction, as now).
- **Name:** your company's name, used everywhere `coName` is (the Company screen, your brand's parts, your bases' names, your faction's name when you declare).
- **Logo:** one of twelve new marks drawn for players only (the user: "new only"), in the makers' logo style, shown on the Company screen, your bases' labels and your brand's parts.
- **Base design:** one of six designs for your Depots and Stations, the asteroid base among them. Looks only: stats, turrets and buildings are the same. Today's company-style base is one; the other five are new models (the visuals bot builds them, with a preview sheet to approve). Changeable later; your bases redraw.
- **Treasury:** a company wallet (`co_<pilot>`, in the ledger's credits like every treasury). Opening it takes a **100,000 cr deposit** from your credits. From then on all base business runs through it: your crews' wages, jobs you post, your markets' buys and running costs come out of it; docking and service fees and your markets' sales go into it. You move credits between it and yourself by hand (Company → Economy). If it runs dry, wages and posted jobs wait, as they do now when you are short.
- **Fees:** the four fee rates (sell price, buy offer, services, docking fee) set here are the defaults for every new base, with "apply to all my bases".
- **Colour:** a hue slider (any hue at full brightness), kept at least 25° from the powers', the Brood's, the Unbound's and the Compact's hues. It replaces the eight-colour palette; an old save's palette colour carries over.
- **Multiplayer:** each pilot has their own profile and treasury; a guest fills it in on the host through the usual `{t:'act'}` actions.
- **Built (8–9 Nov 2026):** `361_profile.js` (profile, gate, treasury swap around the base business: depTradeTick, crewHire, crewTick, the posted jobs and their runs, crew runs, capBuild), the Profile tab, `coDefault(P)` for tests and old paths. The twelve logos (`CO_LOGO`, `coLogoSvg`) and the five new designs (`BM_DESIGNS`, `bmDesignOf`) come from the visuals bot; until they land the tab shows numbered placeholders and the six names. Tests: `tools/tests/profile.py`; the tests that build Depots call `coDefault` first.
- **Kits always stocked** (the user: "every station should always carry one of each kit"): a market whose store lacks an ore for a kit draws it from the other markets' stores, the freeports first, and gives it back there when an unsold kit is broken up. So the powers' markets carry a Station Kit from the start.

### War check after escorts and guard jobs (9 Nov 2026)
600 galaxies, 16 h, `PPORT=mw`, neutral leaders, build `ae0e432`: **Halcyon 27%, Varkesh 27%, Brood 22%, Ostrova 21%, unfinished 3%**. The last check (Brood grazing 1.3, 8 Nov) had Brood 23, Ostrova 25, Varkesh 24, Halcyon 24, unfinished 4. The Brood holds its place. Ostrova is 4 points down, a little past the usual ±2 of noise. The only AI-side change is that independent miners near a pilot wait up to 90 s for a guard; in the war check that is the idle contractor at Mournwater. Not tuned: reported to the user.

### The profile's art: six base designs and twelve player marks (visuals bot, 8 Nov 2026; preview for approval)
Built for "Your company profile" above; the profile screen itself is the main session's. Preview sheet: `tools/previews/base_designs.png` (`tools/previews/base_designs_sheet.py`).
- **Base designs** (`BM_DESIGNS` in `160_bases.js`; models in `tools/previews/base_designs.py`, in the pack as `by_d<N>_depot1-3` and `by_d<N>_core`): 1 Company standard (today's), 2 Wheel (a standing habitat wheel on an axle; the Station's wheel rides a keel that holds the pads), 3 Spire (a tall stepped tower with balconies and a needle), 4 Truss cluster (modules bolted into open cube frames, deliberately uneven), 5 Disc (a flat lens with a lit rim and docking slots), 6 Asteroid (built into a large rock: glass hab domes, docking arms, lights; the Station a bigger rock with the pads on its rim). Same company style and units as today's set; each Depot grows the same way (1 storage; 2 production and a hangar; 3 turrets, armour, a life-support ring) and every core keeps the five hardpoints, so the buildings attach unchanged.
- **Hooks:** `bmDesignOf(R)` (returns `R.design||1`; the main session wraps it to read the owner's profile), `bmDesign(R)` (the record, falling back to the standard set when a model is missing), `bmModel(R)`. The mesh cache key carries the design; a design change re-seats the turrets. Designs 2-6 carry their turret seats in the pack (`tp`: 6 on each Depot, 8 on each core), so the guns sit on the model.
- **Marks:** twelve heraldic marks for player companies only, apart from every maker's and spare mark: a crown, an anchor, a spiral, a watchtower, a hawk with its wings spread, a star in a ring, crossed hammers, three waves, a shield and chevron, a trident, an hourglass, a fox's head. `CO_LOGO[i]` and `coLogoSvg(i,size,col,board)` in `src/js/331_cologos.js`, written by `tools/corp_logos_js.py` from `tools/previews/cologos.py`; the profile stores the index.
- Test: `tools/tests/basedesigns.py` (every design builds as a Depot 1-3 and a Station with buildings, seats on the model, re-seating, fallback, the marks; screenshots to `DG_OUT`).
- **Default profiles (9 Nov 2026):** a profile made by `coDefault` (a Legend start, the developer tools, tests) passes the gate but has no treasury, so its base business runs on the pilot's own credits until the treasury is opened from the Profile tab with the 100,000 cr deposit. Found when the Regent test's crew couldn't be hired from an empty treasury.
- **Art approved** (the user, 9 Nov 2026: "Approved"): the six base designs and twelve logos on the preview sheet.

### Ore requests, Riftstone, and the black market's spy, sabotage and assassination work (user, 9 Nov 2026; agreed, being built)
The user asked whether the powers mine Vantium and Aurorite. They do, up to 300 each, then their miners pass over them (`mineSkip`); about 6 h in, each holds about 330–360 Aurorite and 290–330 Vantium (one galaxy). Then: "Makers need to request it be mined. Job creation. Also espionage, sabotage and assassination missions should go to black market missions. If a power or maker is short an ore, Riftstone black market missions should go live since it's a wild card ore and can make anything." Answers: makers ask "whenever they're short" (no recipe change); a delivered Riftstone "stands in for one ore unit"; the black market gets **sabotage of another maker's R&D, spying on another maker's R&D, mining Riftstone to cover any shortage, and assassinations of the Dread Pirate, power leaders and maker CEOs**; "Spy: place a limpet on the maker's station. Sabotage: combat with a maker's R&D subsystem on their station." The powers' espionage and sabotage orders (beacon flips, limpets on capitals, disrupting mining, convoy raids) stay where they are.
- **Makers' ore requests (Jobs, mining):** each maker keeps 40 Aurorite and 40 Vantium in its store. Below 20, it posts "Mine N Aurorite for <maker>" (N = the gap) on the Jobs board (mining) at stations within 3 jumps of its works. You deliver at its works' Jobs board, part loads allowed, for 1.5 × the ore's base value a unit from the maker's purse. Open 30 minutes, then posted again while still short.
- **Riftstone (Jobs → Black market):** a power whose warehouse holds under 50 of an ore, or a maker whose ore request has gone unfilled for 10 minutes, has a quiet buyer ask for Riftstone at its station: "Bring N Riftstone to <station>". Riftstone is cut from rift rocks, as now. It is contraband in Halcyon and Varkesh space (Heavy, Severe at a core) and legal for Ostrova (None); a freeport buyer is Light. On delivery each Riftstone stands in for one unit of the short ore: the rift pulls that unit out of the outer drift into the buyer's store, and the Riftstone's own makings go into the drift (as the Rift Shard does), so the ledger stays exact. A Riftstone the drift can't cover stays in the buyer's store as Riftstone.
- **Spy on a maker's R&D (Black market):** while a maker runs an R&D project, a rival maker posts the job. Plant a limpet on the station that hosts the target's works (a scout, hold the limpet key within 600 m, as on a capital). Pay comes from the client. The client's next trial gets +10% (it learns from the rival's work), and the target hears of it. Heat: Light with the station's owner.
- **Sabotage a maker's R&D (Black market):** while a maker runs an R&D project, its host station shows an **R&D lab** system (Shift+T picks it). Unlike the station's other systems it is an outside annex that can be hit with the shields up. Destroying it sets the project back: the stage it is in starts over. It is repaired when the project ends. A rival maker posts the job. Heat: Heavy with the station's owner (Severe at a core), and the station's turrets answer.
- **Assassination (Black market):** the Dread Pirate hunt moves here from the main board. A power at war with another posts a contract on the enemy leader's flagship (Severe heat with that power; the usual succession follows). A rival maker posts a contract on a maker's CEO, who now flies a shuttle now and then between the works and a freeport. Shot down, the maker gets a new CEO and its share price takes a 10% knock.
- **Built so far (9 Nov 2026):** ore requests and Riftstone buyers (`364_orejobs.js`, `tools/tests/orejobs.py`); Jobs → Black market now lists any job marked `bm` (the Dread Pirate hunt and its rumour moved there). Neither touches the AI economy (only a pilot's delivery moves goods), so no war check.
- **Changed (the user, 9 Nov 2026):** "Makers don't store those ores; they go to the powers to make the new components that makers need." A maker's request is delivered into its host's store (the power whose station holds its works, or the Compact at a freeport), paid by the maker, and posted when that store is under 40 (brought up to 60; one maker per host and ore at a time). Riftstone buyers are the powers (under 50 of an ore) and freeports whose makers' requests have gone unfilled for 10 minutes; makers no longer have buyers of their own. "Rift stone causes light heat everywhere if caught": Riftstone is contraband in every power's space, Ostrova included, at Light heat. "Spying is +20%." "Remove corporate station shields. They are defended by their own garrison and the powers' garrison": each maker's works becomes its own structure beside the host station (no shields, with the R&D lab), defended by the maker's security wing and the host's garrison.
- **Built (9 Nov 2026):** the assassination contracts (`367_bmops.js`, `tools/tests/bmops.py`): leader contracts 4,000 cr from the client (on top of the existing bounty), Severe heat; CEO shuttles every 30–60 minutes to the nearest freeport and back, a rival's contract 3,000 cr, a new CEO and a 10% knock at the next valuation. Spying and sabotage wait for the makers' R&D stations (the user, 9 Nov 2026: build the approved stations of 6–7 Nov, with no shields, defended by the maker's own security and the host's garrison).

### The makers' R&D stations: models and drawing (visuals bot, 9 Nov 2026)
The approved stations of 6 Nov 2026 (`tools/previews/corp.py`) in the model pack and the renderer, with no shield (the user, 9 Nov 2026). The gameplay (placement, sub-systems, offline and escrow, spy and sabotage jobs) is the main session's.
- **Pack** (`tools/rdstation.py`, read by `tools/build_models.py`; kind `base`, so each part keeps its centre and half-extent): `rds_halcyon`, `rds_varkesh`, `rds_ostrova`, `rds_free` (the tower: the CEO's launch bay at its foot, socket struts or Varkesh's pincer clamps, blank logo boards, two turret seats); `rdl_<style>_g2`..`g5` (a lab at its grade, built in its socket's frame, +z outward; Ostrova's brings its energy bridge back to the tower); `rdp_<style>` (an empty socket's lit pad; Ostrova a glowing node; Varkesh only under the lower spire, as approved).
- **Points in each tower's entry** (packed like `tp` and `sub`): `tp` the two turret seats; `sub.cc` the control centre (Halcyon the glass dome, Varkesh the upper spire's window band, Ostrova the great middle segment, the freeports the drum's crown); `sub.bay` the launch bay; `sub.sock` the four sockets; `sub.lab` each lab's centre; `sub.logo` the boards (Varkesh has three, on its lower faces, as approved; the others four). Unpacked: `sk` [yaw, pitch, scale, pad] per socket, `lg` [yaw, pitch, size] per board, `bd` the bay's facing, `rr` the radius with four labs.
- **Drawing** (`src/js/370_rdsdraw.js`): `RDS_STYLE(m)`; `rdsMesh(m,labs,offline)` builds and caches the station in the maker's accent (`MK_ACC`) over its home's hull colour, with its current mark (`mkLogoOf`, from `MK_LOGO`'s paths) lit on the boards; offline the accent, lights and windows dim. `rdsPoints(m)` gives the points in metres in the station's frame ({sockets:[{p,yaw,pitch,c}], cc, bay, bayDir, tp, logo, r}); `rdsAt(e,p)` puts one in the world. Entities `{type:'rds',x,y,z,q,m,labs,offline}` in `W.ents` draw in the world pass (a wrapper on `drawWorks`), with a flash when `e.lastHit` is recent. Scale `RDS.K` = 13 m a tower unit: about 50 m in radius with four labs, half a power depot.
- **Model check fixes:** parts the preview left hanging in space are held on: spokes for the rings round the masts, a rail under each row of the bay's guide lights, the test cell a back plate and its rails run on to the target ring, a mount for the test piece, a root for the freeport lab's radiators, Halcyon's crown mast down to its pod and a strut to each of its logo boards, the freeport socket trusses down to the drum. Ostrova's pieces float by design (its islands in `mdlcheck.py` are the floating segments, halos, bridges and guide lights).
- Preview of the game's drawing: `tools/previews/rds_game_sheet.py` → `tools/previews/rds_game.png`.

### The makers' R&D stations in play (built 9 Nov 2026)
The approved stations of 6–7 Nov (models and drawing by the visuals bot, above) are now in the galaxy (`373_rdstation.js`, `tools/tests/rdstation.py`), with the user's change of 9 Nov: no shields.
- **Where:** in the maker's home system, 4.5 km from the host station, on its own side of it (the two makers of a home opposite each other), clear of the gates. Not dockable. Its labs are the product lines it has taken through R&D, highest grade first, with the current project's lab always shown (up to four).
- **Systems:** control centre (1,600), a lab per socket (700), two turret mounts (450). Shots and lasers hit the system they pass through; the target panel lists them. Untouched for 90 s, a system mends 5% every 10 s.
- **Defence:** its two turrets fire on anyone hostile to the host; when it is hit, its security wing (three fighters of the host's side) launches (once every 5 minutes), the host's garrison gets a distress call, and a contractor who fires on it is fair game for the host's ships for a minute. A grey area, not a crime: no standing lost.
- **A lab knocked out:** the project it is developing loses 10 minutes (each time it goes down). The design's "halves that grade's production" is not built yet.
- **Control centre knocked out:** offline for 10 minutes. Its sales go into an escrow wallet (`rdsx_<maker>`, counted by the ledger) and are paid over when it comes back; the R&D clock stops; no tweaks. Kept offline two hours in one stretch, its board replaces the CEO.
- **Black market:** while a maker runs a project, a rival posts **Spy on <maker>'s R&D** (2,000 cr: a scout targets the station and holds the limpet key within 600 m; the client's next trial +20%; Light heat with the host) and **Sabotage <maker>'s R&D** (2,500 cr: knock out the lab of the current project; Heavy heat with the host).
- **Not yet:** ships don't collide with it; the turret guns aren't drawn on their seats; repair deliveries; production halved by a downed lab.
- **Pay and heat (the user, 9 Nov 2026):** "All black market jobs should pay well and cause heat except the ones affecting the Unbound." Assassination of a leader 8,000 cr (Severe heat with its power), of a CEO 5,000 (Heavy heat with the maker's home power), spying 3,000 (Light), sabotage 4,000 (Heavy) with the host power, a Riftstone sale 3.3 × the Riftstone's value a unit (was 2.2) and Light heat with the buyer's power on delivery (more if a patrol scans it). Where the power is the Compact (a freeport), its standing falls instead (heat ÷ 5). The Dread Pirate's hunt and its rumour bring none. Smuggling runs keep their heat-if-caught. A client posts a contract when it can pay it (was 1.5–2× the pay).

### The Smuggler's hold (user, 9 Nov 2026; built)
The user: "Is there a cargo hold part that makes your cargo size smaller but harder to scan?" — "Add it at Scrapheart." (`376_smughold.js`, `tools/tests/smughold.py`)
- A cargo hold system, installed on the Loadout in place of the standard or a maker's hold: **−20% hold**, and **a customs scan that finds contraband comes out clear half the time** (before the hidden cargo container's own chance).
- Unbound gear: made at Scrapheart from the Unbound's stores (a standard hold's makings, so the ledger counts it like any fitted hold) every 15 minutes while fewer than two are on its market; 3,500 cr (1,750 back). Not itself contraband.

### A guest's Lair order, and a guest's spy limpet (9 Nov 2026)
The guest build test failed now and then at "Lair built": the guest saw a good spot and sent the order, and the host dropped it without a word. The host checks the spot against its own copy of the guest's ship, which lags just after a jump or a move, and it ignored the order outright when the guest's ship hadn't been respawned on the host yet. Now the order carries the guest's system and position; the host takes a reported position within 2.5 km of its copy, builds in the guest's system even before its ship is respawned there, and always answers (the build, or why not, or "the host has not caught up with your jump yet"). A guest's spy limpet on a maker's R&D station now reaches the host too.
- **Docking too:** the same test then failed now and then at "docked at the Lair": docking at a Lair moves the guest's ship onto it before the host hears, and the host checked the distance from its lagging copy. Dock orders now carry the guest's position too (taken within 2.5 km of the host's copy), and a dock order with no ship copy on the host is refused openly instead of ignored.

### Finding Riftstone (user, 9 Nov 2026)
"How does a pilot know if Riftstone exists in a sector?" It was only told by the rock's look (dark, pink rift light), its place out beyond the gates, and pink dots on the map's sector view with no key. Now:
- **Targeted, a Riftstone rock says so:** "Riftstone rock" in pink, its content as Riftstone, and a warning (discharges, a flickering mining ring, chain reactions, contraband everywhere).
- **The map's sector view** (M, click a system) has a key under it when the system has Riftstone: "Pink: Riftstone (n rocks, out beyond the gates)".
- **The Riftstone buyer job** names the nearest three systems with Riftstone left, with their jumps.
Every deep and quiet system has two Riftstone rocks (the two richest in Xenocrystal), as before.

### The four components, built (user, 9 Nov 2026: "Push the new components")
Built as the revised proposal says (`379_components.js`, `tools/tests/components.py`):
- **Items:** Vantium Plating (2 Vantium, 1 Ferrite), Aurorite Cell (1 Aurorite, 2 Cuprite), Optic Array (1 Xenocrystal, 2 Cuprite), Thrust Vane (1 Iridium, 2 Ferrite). Traded on every market (Market → Components) and made by Fabricate.
- **Who makes them:** the powers' works, keeping 80 Ferrite and 80 Cuprite (as their plate and conduit making does), up to 30 of each; freeports with production; and a maker's works from the station's ore when the market has none (like matrices). A maker whose host is short of Aurorite or Vantium asks for it to be mined, as before, so those requests now feed real parts.
- **Where they go:**
  - characterful maker parts by the table in the proposal;
  - maker systems by slot;
  - each R&D grade above 1 swaps one more plate (structural kinds) or coil (energy kinds, conduit where there is no coil);
  - Coldwater Refit and the makers' plain lines (mq_) at grade 1 stay standard.
  - Each swap uses less Ferrite and Cuprite than the standard component it replaces (the galaxy's tight ores) and more of Vantium, Aurorite, Xenocrystal and Iridium (the plentiful ones).
- **Ledger:** a fitted maker system counts as the item it is (not as a standard system); a fitted graded maker part as its graded item; stripping a ship's grades gives back what a maker system's grades really hold; a save from before is rebased once on load.
- **Not changed:** standard parts, standard systems, the AI fleets' kits, hulls, capital ships and stations.
- **Independent miners fill ore requests (9 Nov 2026):** the galaxy check after the components showed every R&D project stuck at materials by hour 3 (launches 10 against 18 before, sales 66 an hour against 97): grade 2+ prototypes need Vantium Plating or Aurorite Cells, and the freeports hosting half the makers don't mine those ores; only pilots filled the requests. Now a request open 8 minutes with nobody on it is taken by an independent miner who can reach the ore; it mines it, delivers it at the works into the host's store, and the maker pays its purse the unit price.

### War check and galaxy check after the four components (9 Nov 2026)
- **War check** (600 galaxies, 16 h, `PPORT=mw`, neutral leaders, build `8de4169`): **Halcyon 28%, Varkesh 27%, Ostrova 25%, Brood 18%, unfinished 2%**. Ostrova back to 25 from 21 (escort check); the Brood 2 points under its 20% target, within the usual ±2. Not tuned.
- **Galaxy check** (4 h, with independent miners filling ore requests, `e345d46`): R&D launches 17 (10 without the miners, 18 before the components), graded parts on the shelves 44, about 86 parts sold an hour, every market with all three kits, the ledger exact.

### Standard parts and systems at every station (user, 9 Nov 2026)
"I'm docked at Mirrorwater and standard parts aren't available. Standard parts should start at all stations with all systems with some stock." Simulation v6 (5 Nov) had settled that every station keeps the standard parts, but the corporations' conversion (`corpConvert`, after 3 Nov's "markets sell only corporations' parts") had turned them into makers' plain parts, so freeports such as Mirrorwater had none. Built in `382_stdparts.js`:
- Every power's and freeport's market starts with 3 of each standard part and 2 of each standard grade 1 system (drive, reactor, shield emitter, weapons, armour, cargo hold, blast rig); a power's depot keeps 1 of each. The makers' parts stay beside them.
- Every 10 minutes a station short of one builds it from its own store (turning its own ore into plate, conduit or coil when needed); a power's depot that can't falls back on its power's warehouse, which spends ore only above the 80 Ferrite and 80 Cuprite the powers keep. Depots built during the game start empty and fill as goods allow (about three quarters of the kinds on the shelf two hours in).
- A save from before gets the starting stock once on load (the ledger is rebased then, as at a new galaxy's start). The ledger stays exact otherwise.
- Test: `tools/tests/stdparts.py`.

### Names and the Jobs sort (user, 9 Nov 2026)
- The systems ships come with are called "Standard Drive G1", "Standard Reactor G2" and so on ("remove (unbranded), just call it standard").
- The weapons system is called **Fire Control** ("'Weapons' part should probably be Fire Control"); makers' versions follow (e.g. "Hold Foundry Fire Control"). The Market's Weapons category (guns, lasers, launchers) keeps its name.
- Jobs: the Sort button sits at the top of the job list, above the pay column, instead of at the far end of the kind filters.

### The Allegiance tab, pilot tags and your jobs in flight (user, 9 Nov 2026)
- **Allegiance (dock tab), reorganised** ("move all of the 'you' items to the top, reorganise the Powers, Leaders and Standing side by side in two columns, rework the bonuses to be more concise"): at the top, everything about you: an audience or letters of marque where the dock offers them, your Contractor Rating, your standing with each power and the freeports with that power's heat on the same row, the Dread Pirate's bounty on you, your faction, your regent. Below, two columns: left, each power with its leader (title, name, traits, where it flies) and its bonuses in three short lines (Ships, Perk, Career), and the Unbound; right, the standing between the powers and the chronicle. `385_allegiance.js` (replaces the old chain of wrappers).
- **Pilot tags** ("rather than saying Independent, use [I] [H] [O] [V] [U] [B]"): the contacts list tags every ship by side: [I] independents and the freeports' ships, [H] Halcyon, [O] Ostrova, [V] Varkesh, [U] the Unbound, [B] the Brood (your own ships none). An independent's label reads "[I] Name · what it's doing · trait", and a job it posts is issued by "[I] Name". `388_tags.js`.
- **The jobs you're on, in flight** ("I can't see the job I'm currently on while in flight"): the HUD's orders card showed only a job picked with Select job. Freight, escorts, guard jobs, black-market runs and black-market contracts taken with their own button now each have a row there while they last: kind, what, where and how far, pay or progress. `391_myjobs.js`, test `myjobs.py`.
- The Jobs detail's first button (e.g. "Buy & fit a Halcyon Control Marker") wraps instead of running past the panel's edge.

### Convoy raids by issuer, order keys for the sworn, Varkesh's perk (user, 9 Nov 2026)
- **A convoy raid offered by several powers is one job per power** ("it clicks all of them ... I should have to choose who I'm earning standing with"): each offer's id names its issuer (`cv:<convoy>:<power>`), so selecting one selects only that power's; the bounty and standing go to the one you picked. (The Rusty Tankard's rumours keep `cv:<convoy>`.)
- **The order keys** (Join operation, Take order, Next order, Drop order) in the Command card's quick keys are Driftgate 1's sworn-pilot orders: they show only once you fly for a power or have declared your own faction. A contractor with a selected job sees Drop job.
- **Varkesh** on the Allegiance tab: Ships "Speed −10% · Hull +25%", Perk "Dominion hulls: self-repairing armour" (user, 9 Nov 2026).
- The guest convoy test now renders the board once before picking a job (the board's first render on a new dock resets its filter and pick).

### Proposal: reasons to stop at a depot (user, 9 Nov 2026: "1, 2, 5 write up the designs"; not yet agreed)
*Answered and built: see "Depot missions and salvage: agreed and built" (9 Nov 2026). Shortage buy orders (2) were turned down.*
Today a power's depot is a smaller copy of its core: repairs, vault, a small market, the Jobs board, standard parts, Fabricate and hulls if it has the works. Nothing draws a pilot to a depot rather than the core except supply hauling. Three proposals, all paid in credits from the depot's power's treasury (the ledger is untouched: goods only move between holds and stores, and salvage is a mark on real goods, like the stolen tag).

**Shared: how close a depot is to the front.** Each power's depot has a front level, worked out every minute:
- **Front:** an enemy power or the Brood holds a neighbouring system, or the depot was raided or attacked in the last 30 minutes. Pay ×1.5.
- **Border:** it borders a system its power doesn't hold (`edgeDepot`). Pay ×1.25.
- **Interior:** neither. Pay ×1.0 (and it posts none of the work below).
The map shows Front and Border depots with a small marker, so a pilot can see where the work is.

#### 1. Front-line work, posted at the depot
A Front or Border depot posts up to three jobs at a time. They are listed only on that depot's Jobs board (marked "Posted here"): to take one, you dock there.
- **Defend the depot:** posted when a raid (the Unbound, the Brood, or an enemy power's strike or siege) is on its way to the depot or there. Pays a sign-on fee if you're in the system when the attack lands, each kill's bounty ×1.5, and a hold bonus if the depot still stands when it's over.
- **Sweep:** hostile ships seen within one jump (a Brood swarm, an Unbound prowl, an enemy patrol). Kill N of them in the named systems within 20 minutes. Pays per kill on top of the normal bounty, plus a bonus at N.
- **Picket:** hold station near the depot's gate into enemy or Brood space for 10 minutes. What you see goes onto the power's map. Pays per minute (scouts +50%), and stops if you leave.
- **Convoy in:** the depot's own inbound supply convoy, for its last two jumps (today's escort job, posted here with the front pay).
- **Who can take them:** pilots sworn to the power, and contractors who stand Neutral or better with it. Standing rises as with any of the power's work.

#### 2. Shortage buy orders, shown on the map
- **What a depot is short of:** whatever its own needs call for and its store lacks: its next upgrade, its garrison's and miners' kits, the standard parts it keeps, missiles and charges. When the warehouse can't send it soon (the warehouse is short too, or no convoy can be under way within 10 minutes), the depot posts a buy order.
- **The order:** the item, the quantity (its shortfall, at most 40 t), and a price fixed for the order's 30 minutes: list price ×1.3 (Interior), ×1.5 (Border) or ×1.7 (Front). Sold at the depot's Market, up to the quantity, while it lasts. It ends early when the power's own convoy delivers.
- **Where it shows:**
  - an amber "buying" badge on the depot on the galaxy map, with its orders in the tooltip and the system's side panel;
  - a Haul job ("Supply order: 20 Flux Coil to Tessellate Depot") on every Jobs board within 4 jumps, with Set course.
- **Who else answers:** the AI's merchants and independent haulers see the orders too, so a depot gets filled whether or not a pilot comes, and pilots race them.
- **Who can see them:** depots of powers you aren't hostile with, in systems on your map.

#### 5. Salvage buyers
- **What counts as salvage:**
  - goods you scooped from a crate (a ship's spilled cargo);
  - goods you cut from a wreck (capital hulks, Brood hulks).
  They carry a salvage mark naming where they came from (`P.salv[item][source]`, like `P.stol`). The mark wears off when the goods are sold, stored or used.
- **Enemy salvage pays a premium at Front and Border depots:** +40% over the market price for salvage from the power's enemies (their convoys and capital wrecks, the Unbound's ships), paid by the power on top of the market price. Brood salvage pays +80% at any depot (the powers study the Brood). The depot's Market shows a Salvage line listing what you carry that qualifies.
- **Returning a power's own lost cargo:** goods marked stolen from this power are refused at its markets today. At its depots they can be handed back for a finder's fee (25% of their value), which clears the mark and the heat it brings, and raises your standing a little.
- **Recover the wreck:** when a capital ship or a convoy dies within one jump of a Front or Border depot, the depot posts a job to cut N t from the hulk and bring it in before it breaks up or the Brood eat it. Pays per tonne on top of the salvage price.

#### Balance and checks
- Every payment comes from a power's treasury, so a power fighting on many fronts spends more keeping its depots supplied and defended. That works as a drag on the leader, but it needs a war check once built.
- AI merchants filling buy orders moves goods toward the front, and that may help powers at war. Also checked by the war check.
- Tests: front levels; each job kind posted, taken only at its depot, and paid; buy orders on the map and the Jobs board, filled by a pilot and by a merchant; salvage marks on a crate and a wreck, the premium paid, and a stolen return clearing heat. The ledger is checked throughout.

#### Open questions for the user
1. Should front-line jobs be visible on other boards (but takeable only at the depot), or listed only at the depot?
2. Should independents (AI fighters) take Defend and Sweep jobs too, or are they for players only?
3. Who sees buy orders: everyone in charted systems, or only pilots with Neutral-or-better standing with that power?
4. Are the premiums right (buy orders ×1.3/1.5/1.7; enemy salvage +40%; Brood salvage +80%; a finder's fee of 25%)?
5. Should the finder's fee for returned cargo exist at all, or should stolen goods stay a black-market matter?

### Depot missions and salvage: agreed and built (user, 9 Nov 2026)
The user's answers to the proposal above: "1 should have their own category called 'Depot missions' and it tells the pilots they have to fly there to take them. 2 No. 5 salvage is fine." So front-line work and salvage are built, and the shortage buy orders are not. The proposal's other open questions go with what it proposed: only players take depot missions, and the premiums and the finder's fee are as written. `394_depotwork.js`, test `depotwork.py`.
- **Front levels** (every 30 s, `S.dpf`):
  - Front: an enemy power or the Brood holds a neighbouring system, or the depot is damaged, raided, or was hit in the last 30 minutes.
  - Border: it borders a system its power doesn't hold.
  - Interior: neither.
  - Pay ×1.5 / ×1.25 / ×1. On the galaxy map a Front depot's square is ringed red and a Border depot's amber. A system's side panel says which it is and lists its open depot missions.
- **Depot missions** (`S.dpm`), a Jobs category of their own ("Depot missions"):
  - **Where they show:** a Front or Border depot posts up to three at once. They are listed on every Jobs board within 6 jumps, saying "Fly to <depot> to take this mission" with Set course, and taken only while docked at that depot.
  - **Who:** one at a time per pilot; pilots sworn to the power, or contractors at Neutral or better.
  - **Pay:** from the power's treasury, with +2 standing each payment.
  - **Defend:** posted while a raid or an enemy strike is coming for the depot. 60 cr a minute while you're in its system, half again of each kill's bounty, and 1,500 cr if the depot still stands when the attack ends (all × front).
  - **Sweep:** Front only. Kill 4 of the power's enemies in the depot's system or an enemy-held neighbour within 20 minutes: 250 cr a kill and 1,200 cr at the fourth (× front), on top of bounties.
  - **Picket:** hold within 2.5 km of the gate into the next system that isn't the power's, 10 minutes in all: 900 cr × front (scouts ×1.5). While you hold, the power sees into that system.
  - **Convoy in:** the depot's inbound supply convoy within 3 jumps. Taking it signs you on as its escort, and when it docks you get the escort pay plus 50% × front.
  - **Recover the wreck:** a capital wreck in the depot's system or next to it. Sell N t of its chunks (10–40 t) at the depot's Market: 25 cr a tonne × front, on top of the salvage price and premium.
  - **On the HUD:** the mission shows on the orders card in flight.
- **Salvage marks** (`P.salv[item][source]`, a mark on real goods like the stolen tag):
  - **What carries one:** goods scooped from a ship's spilled cargo (crates now record whose ship it was), and chunks blasted off a wreck (marked with that wreck).
  - **The premium:** at any power's depot, Brood salvage sells for +80%; at a Front or Border depot, salvage from the power's enemies or the Unbound sells for +40%. The power pays the premium.
  - **On the Market:** the depot's Market has a Salvage box listing what qualifies.
- **Handing stolen cargo back:** goods marked stolen from a power can be handed back at its depot from that box. They go into the depot's store, the power pays 25% of their value as a finder's fee, the mark is cleared, the theft heat eases, and standing rises a little.
- Not yet checked with a war check: the payments come from treasuries.

### Control Markers always on the shelf (user, 9 Nov 2026)
"Control markers should always be available, especially at the start of a galaxy there should be 2 control markers available for every faction." Markers used to be built at the moment of purchase from the station's plate and conduit, so a station short of either sold none. Now:
- **Starting stock:** every station that sells a power's markers keeps 2 of each on its shelf from the galaxy's start. That's its own power's markers at a power's station or depot, and all three powers' at a freeport. The Market tile shows how many are in stock.
- **Restocking:** like the standard parts (`382_stdparts.js`): from the station's own store, and at a depot from its power's warehouse.
- **Buying:** takes a shelf marker first, and builds one from plate and conduit only when the shelf is empty.
- **Old saves:** a save from before gets the markers once on load (the ledger is rebased then).
- **Test:** `stdparts.py`.

### Your charge targeted for you (user, 9 Nov 2026)
"When taking guard missions [or escort] it would be helpful to target the ship being guarded when you're in the same sector as a friendly target." In the same system as the ship you guard or escort (`P.fmE`, set by the host), it becomes your target as you arrive, undock or take the job there, with a note that the autopilot key flies in formation. A target you picked yourself, or a hostile you're fighting, is left alone; whenever you have no target (the hostile is dead), your charge is targeted again. Host and guests alike (`355_escort.js`; test in `escort.py`).

### The mining ring turns with its rock; scouts' beacon rigs; parts only on their hulls (user, 9 Nov 2026)
- **The mining laser's ring** ("targeting doesn't work, ring seems to go wherever it wishes"):
  - **Cause:** the ring was a fixed circle in space around a sphere. The rock itself tumbles (`astPose`) and is squashed (`astScaleY`), so the ring slid over the rock's surface as it turned, and the beam's on-ring test used that same sliding circle.
  - **Fix:** the ring is now a great circle in the rock's own frame. It is drawn and tested there: the beam is traced into the rock's frame with its height unsquashed, and the assist that swings the beam onto the ring works in the same frame. Where you see the ring is where the beam cuts.
  - **Multiplayer:** every rock's tumble now runs on the galaxy clock `S.T` rather than each client's sector clock, so the host, which cuts for its guests, and the guests see a rock turned the same way. Landing on rocks uses the same pose.
  - **Test:** `mlring.py`.
- **Beacon rigs are never used up** ("it should not be used up when claiming a beacon"): fitted, a rig flips beacons as often as you like. Without one there are no flips (it used to hold one device a grade, restocked on docking).
- **Every scout comes with a beacon rig** ("scout should come with a beacon rig"): taking up a scout hull (Scout, Pathfinder, the Unbound's skiff) at a station fits one, from your vault if you keep one there, else from the station's shelf with the hull. Once per hull: taken out by hand, it stays out (`397_scoutrig.js`).
- **Parts only on their hulls** ("only scouts should be able to equip them, similar to mining lasers and blast chargers only on mining vessels"):
  - **Already true when fitting:** beacon rigs and limpet racks on scouts, mining lasers and charge launchers on mining hulls.
  - **The gap closed:** a new hull used to carry utility parts across into any empty slot, so a scout's rig could end up on a fighter. Now a new hull keeps only the utility parts that fit it (`utilOK`: rigs and racks on scouts, drone controllers on miners and haulers, Control Markers on fighters and bombers), and the rest go to the vault.
  - **Test:** `scoutrig.py`.

### Haulers and miners never launch without drones (user, 9 Nov 2026)
"My hauler launched without drones, that shouldn't happen."
- **Causes:**
  - A new hull carried across only the parts the old ship had, so a hauler or miner bought from a fighter had an empty Drone controller slot. No controller means no drones.
  - The drone bay refills at the automatic rearm when you dock, which runs before a hull bought, or a controller fitted, at that same dock.
- **Fixes** (`397_scoutrig.js`):
  - Every miner and hauler comes with a Drone controller, the way scouts come with a beacon rig: from your vault if you keep one, else from the station's shelf with the hull. This happens once per hull taken up.
  - The bay is filled straight away when a hull is taken or a controller fitted.
  - Launching tops up a bay that isn't full (host, single player, and a guest's launch on the host), on the same terms as the rearm: your own drones from hold or vault first, then drones the station builds, at their price.
  - If the station can't build them, you're told the bay is short.
- **Test:** `scoutrig.py`.

### The Lair build order says what it does (user, 9 Nov 2026)
Asked "what key is it to use a Lair Kit": a contractor builds a Lair from Comms (I) → Command → the order on yourself, or from the Company screen (0) → Holdings → Build a Lair here. For a pilot not sworn to a power, that Comms order was labelled "Request a depot here" although it builds a Lair. It now reads "Build a Lair here (Lair Kit or its makings in your hold)".

### A contractor's O and P keys (user, 9 Nov 2026)
"O is engaging autopilot." For a pilot who neither flies for a power nor has declared a faction, O joined the top "friendly operation" (Driftgate 1's sworn-pilot operations; for a contractor these were mostly Brood Seeders), which set a course and engaged the autopilot. In line with hiding the order keys for contractors (above):
- O and P / Shift+P now only say that operations and orders are for pilots who fly for a power or their own faction, and that contract work is on the Jobs board.
- The operations list is empty for a contractor.
- Backspace still drops a selected job.
- The training courses keep the keys.
- Code: `400_contractor.js`.

### O builds Lairs, Depots and Stations for a contractor (user, 9 Nov 2026)
"I need O to work for establishing lairs, depots and stations. The comms command isn't working." *Supersedes the O part of "A contractor's O and P keys" above.*
- **Why the Comms command didn't work:** Comms' Command page offered a contractor the distress call only, so the build order shown to sworn pilots never appeared.
- **What O does now:** for a pilot who neither flies for a power nor has declared a faction, O opens that Command page in flight. It lists:
  - Build a Lair here;
  - Build a Depot here (Depot Kit or 2 Depot Frames in your hold);
  - Upgrade your Depot here to a Station (Station Kit in your hold or its stock);
  - the distress call.
- **When it can't be done yet,** each entry says why: too far from a big rock, a system with a station or in a power's home space, no kit. A Depot or Station without a company profile asks you to fill it out first.
- **The quick keys** show "O: Build here: Lair, Depot, Station". P still says orders are for sworn or declared pilots.
- **Code and test:** `400_contractor.js`, test `ctrbuild.py`.

### Your Lair: a target, and a prompt while it builds (user, 9 Nov 2026)
"The menu should just say O Build here", "I cannot dock at my Lair" ("it worked after a bit"), "it's not targetable though."
- **Quick keys:** they read "O: Build here".
- **Building:** a new Lair takes 60 s to build. Near your own Lair the prompt now says so with the seconds left, and once it's ready reads "E — dock at your Lair" (or "fly closer to dock").
- **Targeting:** your own Lairs in the system are targets: in the target cycle, with a panel (level, stash, building or ready, hull, which powers have found it, how to dock). The autopilot flies you there.
- **Code and test:** `400_contractor.js`; test `ctrbuild.py`.

### Your company on the Allegiance tab (user, 9 Nov 2026)
"Need a set up my company screen added in the Allegiance menu, or am I missing something to be able to see the company screen?"
- **Where the profile was:** on the Company screen (key 0) → Profile, which nothing on the dock pointed to.
- **The new section:** the dock's Allegiance tab now has a "Your company" section among the items about you.
  - Before the profile is set, it explains what the profile is for (building Depots and Stations; name, logo, base design, colour, fees, a 100,000 cr treasury), names the key, and offers **Set up my company**.
  - Afterwards it shows your logo and name with a **Company profile** button.
- **The button:** opens the Company screen on its Profile tab, over the dock. It acts on your own screen only.

### Typing on the Company screen (user, 9 Nov 2026)
"I can't type in the name box, it keeps stealing the cursor."
- **Cause:** the Company screen redraws itself every second (`127_holdings.js`), which replaced the text box being typed in.
- **Fix:** while a text box, list or slider on the Company screen has the focus, the redraw waits. It resumes the moment you click a button or anywhere else.
- **Covers:** the profile name, the brand designer and any other box there.
- **Checked:** typing a full name at a normal pace, with the screen open for several seconds, keeps every letter and the cursor.

### The base design shown on the Profile tab (user, 9 Nov 2026)
"On the base design need to show the selected design (and spin it animation) on the right side."
- **The preview:** the Company screen's Profile tab shows the chosen base design on its right, turning slowly, in the chosen colour, with the design's name and description.
- **Station or Depot:** a toggle shows it as a Station (with five buildings) or a Depot.
- **How it's drawn:** by the game's own renderer, into a corner of its canvas at the start of each frame. It is copied to the preview and then painted over by the frame, so nothing shows on the main view.
- **Code:** `403_coprev.js`.

### Base fees reworked: transaction %, services cr, docking cr (user, 9 Nov 2026)
"Fees screen doesn't make sense, should be a per transaction fee, services fee (credits not percentage) and docking fee (default 0)"; asked, the transaction fee is a percent of each trade. *Supersedes the four fees of "your base's fees" (3 Nov).*
- **Transaction fee** (0–20%, default 5%): a cut of every trade at your market.
  - Traders buying from you pay it on top of the price; traders selling to you have it taken off what you pay them.
  - A higher fee means smaller lots: 30% smaller per 10 points above the default, up to 1.4 times bigger below it.
  - It replaces "your sell price %" and "your buy offer %".
- **Services fee** (0–500 cr, default 100 cr): what a visiting pilot pays for repairs and rearming.
  - Visits thin above the default (a fifth as many at 500 cr) and grow below it (1.4 times at 0).
  - It replaces "services %"; the old 60–180 cr times a percentage is gone.
- **Docking fee** (0–100 cr, default 0): as before.
- **Old saves:** fees saved under the old scheme convert once: the transaction fee at its default, the services % times 100 cr, sell and buy dropped.
- **Where it shows:** the profile's defaults for new bases, each base's Fees in Holdings, the map line and Economy all show the three.
- **Tests:** `fees.py`, `profile.py`.

### No centre line in the cockpit (user, 9 Nov 2026)
"No cockpit view should have a line down the middle." The Freighter's and the Heavy Hauler's cockpits had a centre mullion (`mull` in the cockpit table, 12_render.js); every hull's is now 0, so no cockpit draws one. Checked on the Light Fighter, Freighter, Heavy Hauler, Bomber, Scout and Dredger.

### One purchase for a Depot or a Station; dev resources where you're docked (user, 9 Nov 2026)
- **One purchase** ("why do I need two depot frames to build a depot, it should be everything in one purchase, same with stations"):
  - The Depot Kit and the Station Kit already were the single purchase (each holds all the makings and unpacks itself when used), but the game's text still asked for "2 Depot Frames" or "a Capital Keel, 2 Depot Frames and a Compact Seal".
  - Every prompt, button, note and refusal for building or upgrading now asks for the kit alone: one purchase on a station's Market, carried in a Heavy Hauler. That covers the O menu, Holdings, a Lair's upgrade and the Station upgrade.
  - The loose makings still work if you have them.
- **Dev resources** ("the developer menu add 10 of each resource says it goes to my hold but that isn't accessible in a station I own"):
  - Docked, "+10 of each resource" now goes into this dock's storage: your vault at a station that keeps one, or the store of a base you own.
  - In flight it goes to your hangar (vault) as before. The button says which.

### Post jobs from your base's own screen (user, 9 Nov 2026)
"Under the station menu we should be able to create jobs using the company treasury to pay for them."
- **Where:** docked at a Depot or Station you own, its Station tab ends with **Post a job here**.
- **What you set:** the posted-job kinds (Supply, Haul, Mine, Guard; `190_posted.js`), the good and amount, the bid (Low, Medium, Fast), and one Post button for this base. The button shows the fee and how soon a taker should come.
- **Paying:** fees come from the company treasury once your company is funded (`coRun` around `pjPost`, `pjTick` and `pjFinish`); the tab shows the treasury.
- **This base's jobs:** listed below with their status, and Withdraw on the open ones. The same jobs remain on the Company screen's Jobs tab.
- **Code:** `406_dockjobs.js`.
- **Checked:** with a funded company, docked at a new Depot, a Mine job posted from the tab appears in the list.

### Your Depot's miners (user, 9 Nov 2026)
"Depots should not automatically mine; they should come with a few miners that then begin mining in that sector, and they have to be rebuilt if destroyed."
- **Before:** a Depot (or Station) you own filled its store from the system's rocks at a flat rate, with no ships.
- **Now:** it keeps a roster of 3 miners like the powers' depots (289_miners.js).
  - Live, they fly out to the rocks and home to unload. Off-screen they mine at their share of the old rate.
  - No miners, no mining.
  - A miner shot down is gone with its kit. The depot builds another from its store (plate, conduit, any drones it can spare) every 4 minutes while the store holds the makings.
- **It comes with them:** the Depot Kit now also carries the makings of 3 miners (8 Alloy Plate, 6 Conduit). These go into the new depot's store and the 3 miners are built at once. The build message says so.
- **On screen:** the depot's Station tab shows its miners.
- **Hired crews:** your hired crews' miners work as before, on top of the roster.
- **The ledger:** stays exact. A save from before (its kits hold the old recipe) is rebased once.
- **Code and test:** `409_depminers.js`; test `depminers.py`.
- **Not yet checked with a war check:** the Depot Kit's recipe grew, and the powers' stores build the kits.

### No depot mines without miners (user, 9 Nov 2026)
"All depots, even faction depots, should not auto mine; they should use miners to get ore."
- **Already true:** the powers' depots (and cores, the Brood's hives and held outposts) already mined through their rosters off-screen, and only by their flying miners live (289_miners.js).
- **What was left:** a depot's store modules added a flat amount of ore every tick on top, miners or not. That bonus now also goes through the roster (scaled by its work), so a depot with no miners gets no ore at all.
- **Your own depots:** see "Your Depot's miners" above.
- **Not changed:** the freeports (not depots) still keep their flat extraction.

### Dev menu: fly any faction's hulls (user, 9 Nov 2026)
"On the cheat menu you should be able to select a faction and then a hull, so you can fly all the ships in the game as a developer."
- **The picker:** the dev menu's ship row has a faction picker (Halcyon, Varkesh, Ostrova, the Unbound) before the hull list.
- **What each lists:** a power lists every hull a yard builds and the Wraith, in its design, plus its signature hull (Gannet, Bombard, Vesper). The Unbound lists the Raider, Corsair, Plunderer, Skiff and Wraith.
- **Flying one:** sets your ship's faction (its look, its design's stats and its names) to the one picked.
- **Multiplayer:** works for guests too (the host applies it).
- **Code:** `412_devhulls.js`.
- **Checked:** the Bombard, Corsair, Gannet, Vesper, Ostrova Heavy Hauler and Unbound Skiff each fly, and the ledger stays exact.

### Your base's Station tab: Works, Jobs, Company (user, 9 Nov 2026)
"Make the jobs and the works two different tabs under Station. Also need access to the company profile tab, just call it Company."
- **The sub-tabs:** docked at a Depot or Station you own, the Station tab has:
  - **Works:** the base's modules and its miners;
  - **Jobs:** "Post a job here", paid from the company treasury;
  - **Company:** the company profile, as on the Company screen: name, logo, base design with the chosen design turning beside it, colour, fees, Save, and the treasury.
- **Under the hood:** the profile's buttons run here and redraw the dock.
- **Typing:** the dock's once-a-second redraw waits while you type in a box, as the Company screen's does.
- **Checked:** typing a name and picking a design on the Company tab.

### Company from the Station tab opens the Company screen; four crews to start (user, 9 Nov 2026)
- **Company** ("I wanted the company profile screen, not the setup screen"; asked: the full Company screen):
  - The Station tab's Company now opens the Company screen itself (key 0: Profile, Allegiance, Holdings, Economy, Jobs, Black market) over the dock.
  - It opens on Holdings once your company is set up.
  - The profile form is still on that screen's Profile tab.
- **Crews** ("once I hire a pilot I can't hire a second pilot"):
  - A base's hangar held one crew until you added a hangar module. It now holds 4 to start (`DEP.hangar0`).
  - Each hangar module level adds one more, and a Station's Hangar building two more.
  - **Checked:** four crews hired at a new Depot; the fifth is refused with the hangar note.
  - **Not yet checked with a war check:** more crews mean more player-side miners and fighters.
### Shield bubbles on centre (user, 9 Nov 2026: "several stations' shield bubbles are off centre"; visuals bot)
- **Cause:** every station's bubble was drawn at the entity's origin at one size (165 × 150 × 165 m; an outpost's 132 × 110 × 132), and shots met the shield on a 165 m sphere round the origin. Player Depots and Stations are built round their hub with the buildings to one side (the mesh's box up to 65 m off the origin, and a Station with five buildings reaches 282 m), and the freeports (226–260 m), the Haven (282 m) and the powers' stations (178–223 m) outgrow the old bubble: 12–15% of a power station's mesh, 36% of a freeport's, 56% of the Haven's and 41–56% of a player Station's stood outside it. The powers' depots, forward depots, the Bloom Heart and the outposts already fitted.
- **Fix:** the bubble's centre and radii come from the mesh the game draws (`meshBub` in `12_render.js`): the centre of its box, an ellipsoid with no axis under 3/4 of the longest, scaled to take in every vertex with 6% to spare, never smaller than the old bubble; a spun mesh (a station's ring, an outpost) is taken round its y axis. `stBub` (stations, depots, freeports, the Haven, the Brood, all six player base designs including the Asteroid) and `opBub` (outposts) place it in the world, turned with the station. Cached on the mesh, so it follows a Station as buildings are added.
- **Hit test = bubble:** shots (`shotsUpdate`), lasers and rails (`laserRay`), missiles (detonation and blast), the maw beam (`mawFire`) all test the same ellipsoid (`bubSeg`) while the shield is up, so a shot stops where the bubble is drawn (checked: shots and lasers from ten directions on seven kinds stop at 0.97–1.03 of the shell). An outpost's shots and lasers also meet its bubble now (before, a 95 m or 80 m sphere inside the 132 m bubble). With the shield down the old hull spheres are unchanged. The host and guests build the same mesh from the same record, so they agree. Hit volumes grew with the bubbles (a freeport's 165 m sphere is now about 230–300 m).

### Turrets with more shape (user, 9 Nov 2026: "slightly too boxy for the aesthetic we're doing"; visuals bot)
- **The live turret** on stations, depots, freeports, the Haven, player bases, outposts and the Bloom Heart was a grey box with a box barrel (`GEN.turret`). Now `turretMesh(fac)` in `12_render.js`, in the owner's palette: a turntable ring with an accent band and a trunnion yoke, and a chamfered housing with a tapered glacis, a faceted glass sensor dome, a mantlet, twin barrels in recoil sleeves with muzzle collars and accent bands, accent strips on the roof and flanks and a lit sight. About 550 triangles, cached per palette. Same envelope (housing 16 × 12 × 18, barrels to +48), same seats and scale; the head aims exactly as the box did, with its roof toward the mount, and the base turns only about the mount's outward direction (`drawTurret`).
- **The pack turret** (`stations.turret`, on Depot 3, the defence platform and the Depot 3 of designs 2–6) gets the same treatment in the pack's style, about 440 triangles (was about 100): `by_depot3`, `by_defence`, `by_d2…d6_depot3` rebuilt. Preview `tools/previews/turrets_sheet.py` → `tools/previews/turrets.png`.
- **The R&D stations' turret seats** (`tools/rdstation.py`) were bare drums; each now carries the pack turret, added after the windows are lit (the towers' windows are unchanged). `rds_halcyon/varkesh/ostrova/free` rebuilt; the seats (`tp`) are where they were.
- The capitals' and faction stations' `main_turret` and the Kenney kit turrets on the older models are unchanged.

### Running a base from its own screen; who can run it (user, 9 Nov 2026)
"Just add hire a pilot to the depot jobs screen and make sure the black market is on the depot screen as well. The company profile screen should select what Depot/Station/Lair you're trying to hire for or create jobs for or modify. Company profile is an overview of multiple stations and lairs and depots, while the main depot needs enough options to run it. Guests for example with the right access should be able to create jobs, hire/fire pilots etc. But maybe not have access to the company tab for now."
- **Station → Jobs at your base:**
  - The base's pilots, with their job (Mining, Hauling, Guarding, Idle) and Let go.
  - **Hire a pilot**, by hull, paid from the company treasury.
  - Then Post a job here.
- **Black market:** Jobs → Black market is open at your own base too.
- **Company screen:** it stays the overview of all your bases, and its Jobs tab already picks the base to hire for and lists every base to post for.
- **Who can run this base** (Station → Works, the owner only):
  - The owner lets other pilots run the base. Let in, a pilot docked there gets Works and Jobs, but not Company.
  - They can hire, set jobs, let go, post and withdraw jobs and set fees, all on the owner's behalf and paid from the owner's treasury. The owner gets a note of each.
  - A pilot without access is refused.
- **Wording:** Holdings' "Upgrade to a Station" asks for the Station Kit alone.
- **Test:** `baserun.py`.

### Dev menu: jump to any system (user, 9 Nov 2026)
"Add to the developer menu a 'jump to system' choice so I can instantly teleport anywhere on the map."
- **The control:** the dev menu has a system picker (every system, with who holds its station) and **Jump to system**.
- **What it does:** undocks you if docked, then puts you in that system at once: 500 m from its station if it has one, else just inside a gate.
- **Multiplayer:** a guest teleports on its own screen and the host moves its ship there.
- **Code:** `412_devhulls.js`.

### Why a base is "under threat" (user, 9 Nov 2026)
"Why is my depot considered under threat?" On the Company screen a base reads "under threat" when a power's, the Brood's or the Unbound's strike is aimed at it (an offensive event against its station), or "damaged" when its hull is under 60%. The label now says which: "under threat: Varkesh strike inbound (lands in 1:10)" or "…attacking", or "damaged (hull under 60%)".

### Black-market jobs off the in-flight list; a Black market tab at the powers' stations (9 Nov 2026)
The user: "Riftstone for Halcyon is listed on my jobs screen but it should be a blackmarket job." The dock's main board
already left black-market jobs off, but the in-flight jobs list (`cjList`) didn't, and a power's station had no Black market
tab, so a Riftstone buyer or a Dread Pirate hunt posted there was only on the in-flight list. Now `cjList` drops every
black-market job (`j.bm` or `bmr:`), and Jobs → Black market is also on a power's station. The tab's note covers all of it:
a fixer's runs, quiet buyers (Riftstone), bounties. Test: orejobs.py.

### Crews in heavy hulls (9 Nov 2026)
The user: "why can't we hire heavy fighters? Is that a limitation somewhere for a depot?" It wasn't a rule, just a
hard-coded list of 8 hulls in three hire screens. Now one list, `CREW_HULLS` (130_depots.js): the three miners, the three
haulers, Light, Medium and Heavy Fighters, Bombers and Heavy Bombers. Your Contractor Rating gates each as before (Heavy
Fighter and Bomber 4, Heavy Bomber 6). Combat hulls start as guards. Scouts stay off: no crew job uses them. Test: baserun.py.

### The Station line says what's missing (9 Nov 2026)
The user: "I have a station kit but cannot build a station, I have setup my company properly." A Station Kit works (checked:
company set, a Depot, the kit in the hold, O → Upgrade → done), but the build menu only said "fly to your Depot's system".
The three things that stop it are now named on the line (`ctrStaWhy`, `kitWhere` in 400_contractor.js):
- no Depot yet: "you need a Depot first: a Station grows from one" (a Lair becomes a Depot with a Depot Kit);
- the kit waiting in a hangar: a kit bought outside a Heavy Hauler goes to that station's hangar, and the line names the
  station and says to carry it in a Heavy Hauler;
- elsewhere with the kit: "fly to <your Depot>".
Test: ctrbuild.py.

### Declare works from the dock; a Station reads as a Station (9 Nov 2026)
- The user: "Declare my faction doesn't seem to work either." The dock's Allegiance tab draws Declare and the alliance and
  tribute answers as Company buttons (`data-co`). The dock passed those to `coClick` only inside its Company tab, so the
  click did nothing. They now go through on the Allegiance tab too (406_dockjobs.js). Test: baserun.py.
- The user: "I upgrade a depot to a station it says it did it, but I'm still looking at a depot." The model does change
  (`bmModel` follows `R.pst`; checked in a test). The dock line for your own base said "Your depot" either way and now
  says "Your Station".

### Your base's miners are labelled as miners (9 Nov 2026)
The user: "AI miners at my depot are listed as Your Wingman." A base's own miners (the station roster, `e.mrKey`) had no
label of their own and fell through to the player side's "Your wingman". They now read "<base>'s miner (<hull>)".
Test: depminers.py.

### The Brand screen: every buildable part, systems included (9 Nov 2026)
The user: "For 'My brand' you're going to have to move that into a separate screen and list all the parts that can be
built. Might do a similar screen to the market where you select the type of parts and then a menu from there." Asked which
parts it covers, the user chose everything buildable, systems included.
- **Screen:** Company → Brand (its own tab; Holdings no longer carries it).
  - At the top: the company name and the points rule.
  - Then the Market's part filters as orange boxes: Drive, Reactors, Shields, Weapons, Armor, Cargo, Mining, Utility.
  - Pick one: its parts are listed on the left, each with its shape or "standard".
  - Pick a part: its trait editor (− and + for each trait, the points it costs or pays back), what it's called once
    branded, and where and in which grades it's built.
  - Set the brand / Reshape (1,500 cr) and Undo, as before.
- **Parts covered:** the 8 kinds as before (gun, laser, missile and torpedo launchers, charge launcher, mining laser,
  cargo pod, scanner), and:
  - drone controller (drone hull, drone damage, top speed);
  - the name-only parts, which have no trait to shape and carry your name only: landing kit, beacon rig, launch rack,
    cargo scanner, hidden hold;
  - the eight systems, each with its own traits (step per point):
    - drive: thrust 3%, top speed 2%, turning 3%;
    - reactor: capacity 3%, recharge 3%;
    - shield emitter: strength 3%, reactor recharge 2%, top speed 1%;
    - fire control: damage 2%, lock time 4%, shot energy 3%;
    - armour: hull 3%, top speed 1%, turning 2%;
    - cargo hold: hold 3%, top speed 1%, thrust 2%;
    - blast rig: blast power 4%, reactor recharge 2%, top speed 1%;
    - payload bay: reload 3%, hold 2%, thrust 2%.

  As before, each step is ±1 point up to ±3 and every part's points net to zero. So a brand system is a trade: at its
  best +9% for −6% to −9%, a little behind the makers' (Tycho drive +8% thrust for −3% speed).
- **Grades:** branded parts and systems come in grades like the makers', with the same recipes (part: its recipe plus each
  grade's upgrade parts; system: `compInv(slot, grade)`), so the ledger is untouched and fitting or installing only moves
  goods. Parts are graded where the makers grade them (not the landing kit or the name-only kinds). Your workshop's top
  grade:
  - a Depot: G2 (G3 at Depot level 3);
  - a Station: G4 (G5 at three buildings).

  Fitting still follows your Contractor Rating (`gradeCap`).
- **Building:** Station → Fab → Your brand, at your own base (the owner only). Pick a grade, then each of your brand's
  parts and systems at that grade with its recipe and Make 1 / Make max, into the base's store. Making a standard part
  there still turns it into your brand's (unchanged).
- **Code:** 415_brand2.js.
  - Items: `bp<N>_<kind>` and `bp<N>_<kind>_g<g>`; systems `sy_bp<N>_<slot>` and `sy_bp<N>_<slot>_g<g>`. They carry
    `brand:N`, never `maker` (no corporation's sales or R&D touch them).
  - An installed brand system is recorded as `P.sysm[slot]='bp<N>'`, and `sysTr` reads its traits from the brand.
- Player-only stats (AI ships' systems are unbranded), so no war check.

### Allegiance → Your company in the company's colour (9 Nov 2026)
The user: "Under 'Your Company' the logo shows but it's not in the hue that was selected." The box read `P.co.hue` and
`P.co.name`, but the colour and name live on the brand record (`S.brands`). It now uses `coCol` and `brName`, like the
rest of the game. Test: profile.py.

### A regular Jobs board at your own base (9 Nov 2026)
The user: "The Halcyon riftstone jobs are still showing in my station's jobs screen." At your own base the Jobs group had
only the Black market tab (a player base posts no contract board), so the Black market tab, with Halcyon's quiet buyer
from up to 3 jumps away, was the whole Jobs screen. The user chose to add the regular board: your base now has Jobs →
Jobs (the system's jobs, as in flight: guards, escorts, freight, posted jobs), and Riftstone stays on Jobs → Black market.
Test: baserun.py.

### Holdings: a strike in transit shows jumps out (10 Nov 2026)
The user: "it says it lands in 1666666666666666666666666662.20." A strike flying the lanes as a real fleet parks its event's
`eta` at 1e12 (the fleet, `S.raids` with `.strike`, carries the timing), and the label printed it. Now
`coThreatEta` (217_company2.js) reads the fleet: "N jumps out · about m:ss" (the next jump's time plus `RAID.hop` per jump
left). Without a fleet it shows the event's eta only when it's a real time. Test: baserun.py.

### Brand R&D: your lines rise a grade by invention, like the makers' (10 Nov 2026)
The user: "Under brands do I also have an R&D section to create upgrade grades of parts?" There wasn't one (any grade up to
the base's cap could be built). Then: "Add the R&D panel that follows the code we set up for other makers. Should cost the
same as the corps."
- Every brand line starts at grade 1 (a payload bay at 2, like the makers'); the name-only parts have no grades.
- One project at a time per brand, for a line's next grade, from Company → Brand → (a part) → R&D. Following the makers
  (334_rd.js `RD`):
  - **funding:** G2 750, G3 2,000, G4 4,500, G5 9,000 cr from the company treasury, to the Compact's yards for the lab. The
    lab goes up at your base with the highest workshop cap.
  - **design:** 15, 30, 45 or 60 minutes.
  - **materials:** 10 to 20 minutes, then the prototype takes its components from the lab base's store. If they're not
    there it waits, and says once what it needs.
  - **trials:** 5 to 15 minutes.
  - **launch:** the line's grade rises, and the prototype is the first unit, in the lab's store.
- The workshop (Station → Fab → Your brand) builds any grade up to the line's researched grade and the base's cap (Depot
  G2/G3, Station G4/G5). Older grades aren't retired: what you build is yours.
- The prototype's components are counted by the ledger while they sit in the lab (as the makers' are).
- Guests can start R&D for their own brand while undocked (`brrd` is in `CO_REMOTE`).
- The screen shows the running project across the top, and each part's researched grade in the list.
- Code: 415_brand2.js (`brRdStart`, `brRdTick`, `brResG`). Test: brand2.py.
### Your bases' turrets sit on the hull (visuals bot, 10 Nov 2026)
The user: "the turrets are out of position, at least on the Disc station I just created." Three causes, on every design:
the live turret's origin (where its head pitches) sat on the seat, so its turntable (13 units below the origin, 15 m at the
1.15 scale) was sunk into the hull; its mount faced straight out from the base's centre rather than along the hull there
(on the Disc's flat deck it lay on its side, up to 76° off); and the Depot 3 models carried guns of their own on the same
seats, so two turrets stood in one place. Some seats also cut into parts (the Disc's deck seats into its containers, the
Spire's balcony seats under its level-3 ring, the Truss cluster's into its frames; tools/previews/base_seats_check.py).
- Every base model (all six designs, by_depot1-3 and by_core included) now carries no guns; each seat is (point, outward
  normal) in tools/previews/base_designs.py, snapped onto the hull in the pack, with a turret plinth there (a drum whose
  skirt reaches the hull all round, a dark deck, an amber edge, four marker lamps) on the four live seats. The pack keeps the
  plinth top as `tp` and the normal as `tn`.
- The game (160_bases.js `bmSeats`) stands each live turret on its plinth: origin `BM.tuLift` (13.2 x 1.15) up the normal,
  `tu.n` the normal, and draw3D turns the mount along `tu.n` (12_render.js; other stations still face out from the centre).
  Hits on turrets (subLocal) use `tu.p`, so they match what's drawn; a re-seat clears the cached sub-system points.
- Seats moved: the standard Depot's to the dome's shoulders, the hub's flank and the tank top; the Disc's between its
  containers and the Station's on the lens deck over each hardpoint; the Truss cluster Station's two on its deck, two under.
  The Spire Depot 3's life-support ring is raised from 2.0 to 2.2 to clear its balcony guns.
- Check: base_seats_check.py, every live seat on every design, Depot 1-3 and the Station with every building on every
  hardpoint: 0 out of place (was 80). Preview: tools/previews/base_turrets_game.py (in game, three angles). Test: basedesigns.py.
### Stations look unlike Depots; ports and modules on your base (visuals bot, 10 Nov 2026)
The user upgraded a Wheel Depot to a Station and "it was the ring and looked just like the depot": a new Station has no
buildings, and each design's bare core was its Depot's shape at about the same size (153 m against 110-146 m).
- **A Station draws at 40 units per model unit (was 32)**, so even bare it is 1.5-2 times its Depot (192-266 m half-size
  against 94-146 m), and each design's core has its own Station feature: Company standard a command tower with a lit command
  deck and a second habitat ring below the hub; Wheel twin wheels round a lit command sphere on a long axle; Spire three
  lesser spires on bridges round the tower; Truss cluster a lattice tower to a lit command pod with a dish and two big lit
  hab spheres outside the frame; Disc stacked saucers (a second lens on a tall column); Asteroid a habitat ring round the
  crown dock and a moonlet on a lattice bridge. Buildings still attach at BM_HP (they draw 25% bigger with the core).
- **Docking ports are the model's own collars** (pack `pt`, 163_basemods.js wraps portName and mdlPorts): one on each
  Depot, 2-5 on each Station. Before, every player base used the Driftgate 1 depot's three ports, rings hanging 124 m out
  (inside the bigger cores). base_seats_check.py checks each port sits on its collar and its lane keeps 40 m off the turrets.
- **Development modules stand on the base** (the coordinator, after Job 1's report: "a player Depot's development modules
  draw as a separate row floating beside the base"). The works (storage vaults, production, habitat, shield works, fighter
  hangar, defence platform) used `wkLayout`'s Driftgate 1 ring 400 m out. On a player base each kind now has a berth from
  the pack (`wb`: hull point and stack centre, found by base_designs.berths clear of the turrets and their barrels,
  the docking lanes, every hardpoint's building and each other), its units stacked on it at half size (BM.wkS; their hit
  spheres too) and joined to the hull by a truss strut (and a spine up a stack). The defence platform's turrets stand on its
  deck and keel along its normal. A Station's shipyard works sit in its Shipyard building (no second slipway drawn).
  worksSync now takes a layout's scale, hidden model and strut point (05_freeports_campaigns.js); other stations unchanged.
- Sheet: tools/previews/base_station_game.py (every level with its modules, one scale). Test: basedesigns.py.

### Your company's logo on your bases (visuals bot, 10 Nov 2026)
The user: "The company logos should show somewhere on the company depots and stations." Every player Depot and Station now
carries its owner's mark (the profile's logo, `P.co.logo` into CO_LOGO) on boards lying on its hull, in the company's colour
(`coCol`), lit: a dark plate with a coloured rim and the glyph in lit tiles (166_baselogos.js). The glyph is rasterised once
per mark from its SVG path (a canvas, Path2D, 40x40, runs merged into rectangles); the board mesh is cached per mark and
colour, so two companies' bases differ and a change of mark or colour shows at once. Each base model has its board spots in
the pack (`lg`: centre, normal, half-size; base_designs.logo_spots): the model seen along 74 directions as a depth map,
a board wherever the hull is nearly flat with nothing in front of it, clear of the turrets, the docking lanes and the module
stacks; two on a Depot (13-20 m half-size), three on a Station (15-24 m), facing well apart. Looks only.
Sheet: tools/previews/base_logos_game.py. Test: basedesigns.py.

### The profile preview shows the Depot and the Station (10 Nov 2026)
The user: "The preview should include the station model as well so depot and station." The base design preview (Company
→ Profile, and the dock's Company tab) now draws both side by side, each turning: a full Depot (level 3) and a Station
with its five buildings. Each carries the company's logo boards in its chosen colour, placed as on a live base. The
Station/Depot toggle is gone. Code: 403_coprev.js (`coPrevOne`).

### Station buildings on the Works tab; Holdings tells buildings and modules apart (10 Nov 2026)
The user: "In the company screen under holdings my station shows buildings open all across the board but I've already built
5 buildings." A Station has two separate things to build:
- its five buildings (`R.bld`: they set its level), which could only be built from Holdings;
- the development modules on its Works tab (storage, production, defence, armour, hangar: `R.dev`).

Five of the latter read as "5 buildings" while every building slot stayed open. Now:
- a Station's Works tab opens with "Station buildings · level N of 5": the slots, the cost, and a Build button for each
  building not yet there; then "Development modules" as before;
- Holdings' Buildings heading says they set the Station's level, with a line under it counting the development modules
  (Works tab) by kind.

Test: baserun.py.

### The Unbound raid near the Wrack; a player's Depot weighs like a power's (10 Nov 2026)
The user: "Why do the Unbound almost immediately send a raid on my new depot in Saltmoor?" The Unbound's strike planning
(`planOffensive`, 04_strategy.js) came from Driftgate 1:
- a player Depot weighed 1.4 against 0.5 for a power's, since there the player ran a whole faction;
- distance didn't count;
- a new base had no grace period.

So one contractor's new Depot drew strikes from across the galaxy.

The user chose:
- a player's Depot or Station weighs 0.5 like a power's;
- every Unbound target (outposts and Depots, not the Wrack's own outpost) is weighed by its distance from the Wrack:
  `pirNear` = 1.2 − 0.1 per jump, floored at 0.5. That's 1.2 at the Wrack, 1.1 next door, 0.7 at 5 jumps (Saltmoor),
  0.6 at 6 (the far edge).

Saltmoor's Depot went from 1.4 to 0.35. A grace period for new bases was offered and not taken. The powers' and the Brood's
targeting is unchanged. War check below.

### Standard stock: stocked once, rebuilt only when sold (10 Nov 2026)
The war check after the Unbound change found the Brood winning 83% (target about 20%). A 120-galaxy look at the build before
that change gave 75%, so the Unbound change didn't cause it. The war bot's bisect pointed at `c09db15` (standard stock).

The drain: in a 2.8 h galaxy no one bought a standard part, but `stdTick` rebuilt 410 parts and systems (about 2,000
Ferrite and 2,000 Cuprite), all at Depots the powers built or took during the war. Each new Depot filled its empty shelf
from its power's warehouse, which starved the powers of exactly the ores they run short of.

The user: "They just need to start with standard stock, they don't need to keep replenishment going unless something is
draining standard stock." Now:
- the shelves are stocked once (`stdSeed` at the start or an old save's first load), and noted (`stdNote`, `S.stdHave`);
- every 10 minutes a station rebuilds only what left its shelf since the last look;
- a Depot built or taken later starts with an empty shelf and stays so.

Test: stdparts.py (depots built later keep an empty shelf; only what raids took is rebuilt). War check on the fix: Brood 26%, Varkesh 26, Halcyon 25, Ostrova 21, unfinished 2 (see "War check on the standard-stock fix").

### War check on the standard-stock fix (war bot, 10 Nov 2026)
600 galaxies, 16 h, `PPORT=mw`, neutral leaders, no tune file, no page errors.
- **Build `dc36ad2` (the fix): Brood 26%, Varkesh 26%, Halcyon 25%, Ostrova 21%, unfinished 2%.**
- Compared with the last recorded check (`8de4169`, 9 Nov: Halcyon 28, Varkesh 27, Ostrova 25, Brood 18, unfinished 2), the Brood is up 8 points and Ostrova down 4. Both are outside the ±2 noise. The Brood is 6 points over its 20% target and Ostrova 4 under its 25%. Halcyon and Varkesh are on target.
- Before the fix, at `9be351a` (the Unbound change): Brood 83%, Varkesh 5, Halcyon 4, Ostrova 2, unfinished 6. The Brood's median peak was 21 systems, against 4 at `8de4169`.
- Bisect, 60 galaxies a step, "bad" meaning Brood over 50%:
  - `e345d46`: Brood 23%, good;
  - `c09db15` (standard stock): Brood 83%, bad;
  - `4c903d5`, `294d16d`, `6e0d0a4`, `5535a44`: bad (80 to 90%);
  - 120-galaxy looks: `2762212` (before the Unbound change) Brood 75%; `8de4169` Brood 13%, the powers 26 to 30%.
  First bad: `c09db15`.
- Still not separated: the Unbound's `pirNear` targeting, depot store modules mining only through their miners (`5535a44`), the Depot Kit recipe, four crews, and the fees all landed together with the fix. Any of them could account for the remaining Brood +8.
- Not tuned. Brood grazing is the dial the Brood is balanced on (`BAL.brGraze` 1.3 in `02_state.js`; the 8 Nov sweep found 1.0 about 3 points lower for the Brood than 1.3).

### Brood grazing 1.0 (10 Nov 2026)
After the standard-stock fix, the war check gave Brood 26%, Varkesh 26, Halcyon 25, Ostrova 21. The user: "Lower grazing to
1.0 and simulation." `BAL.brGraze` 1.3 → 1.0 (02_state.js; `BR0.brGraze` takes it from there). The 8 Nov sweep had 1.0 at
Brood 20%, Halcyon 29, Ostrova 27, Varkesh 23, before the standard-stock and depot-miner changes.
War check (war bot; build `c7c21f3`, 600 galaxies, 16 h, `PPORT=mw`, neutral leaders, no tune file, no page errors):
**Varkesh 25%, Ostrova 25%, Brood 25%, Halcyon 24%, unfinished 1%** (151 / 150 / 150 / 144 / 5).
- Against grazing 1.3 at `dc36ad2` (Brood 26, Varkesh 26, Halcyon 25, Ostrova 21, unfinished 2): the Brood fell only 1 point,
  within the noise. Ostrova rose 4 points (21 to 25), outside it. Halcyon and Varkesh did not move.
- Against the 8 Nov sweep at 1.0 (Brood 20, Halcyon 29, Ostrova 27, Varkesh 23): the Brood is 5 points higher and Halcyon 5 lower.
  Grazing 1.0 no longer puts the Brood at 20% on the current build.
- Target: all three powers are on 25% (within ±2). The Brood is about 5 points over its 20%, outside the noise.
  Brood wins come early (median 3.7 h, against 6.3 to 7.5 h for the powers' wins). The Brood's median peak is 4.5 systems.

### Incoming raids on your base's Overview (10 Nov 2026)
The user: "incoming raids should also be in the overview of a depot or station." Docked at your own Depot or Station, the
Overview tab now opens with a red line when a strike is on its way ("Raid incoming · a strike from <who> is on its way to
<base> (N jumps out · about m:ss)") or attacking ("Under attack"). It uses the same `coThreat` / `coThreatEta` as Holdings
(217_company2.js, a `homeHtml` wrapper). Test: baserun.py.

### Rift Shard on a part with no trait (10 Nov 2026, review)
Found in review. Since the Brand screen gave the name-only parts (landing kit, beacon rig, launch rack, cargo scanner,
hidden hold) an empty entry in `BR.step`, a Rift Shard used while upgrading one of them picked a trait from an empty list
and threw. It now says the shard burned out, as it did before (199_small.js `pupr`).

### Proposed, not agreed: onboarding, war length and system texture (11 Nov 2026)
The user, after the review and rating: "Design the onboarding, suggest how long a war would need to last, not all 46 need
something special but we could add more texture to some of the systems, create a design doc." The full proposal is a Claude
Doc: https://claude.ai/artifact/3dWyL8BohLaVZ38SELR1Gx. Nothing here is built or agreed yet. In short:
- **Onboarding:** a paid five-step first contract for each role (shakedown, first work, first jump, first upgrade, your
  choice), an Overview "Ready now" that always names a next step, a "Your path" panel (contractor to faction, with each
  rung's rule and cost), day-one controls hidden until they matter, one Jobs row per target with Recommended first, a
  rewritten manual.
- **War length:** wars end at a median of 5.8 h today (war check of 10 Nov: 26% before hour 4, 51% before hour 6; the
  Brood's wins at a median of 3.7 h). A hauler earns 14,300 to 24,900 cr an hour, so the 100,000 cr company deposit takes
  6 to 9 h. Proposed: a median of about 14 h and no win before hour 6, by a quiet opening for the Brood, an earliest-win
  hour, a 30-minute final hold with a galaxy-wide countdown, and a coalition against a leader at 16 systems; a host
  setting Short / Standard / Long. The medians are targets, not measured.
- **System texture:** 12 of 46 systems get one rule each (The Dark, The Glass, The Ash, The Flare Star, The Iron Belt,
  The Graveyard, The Ice Shoals, The Hush, Truce Water, The Lanes, The Lanterns, The Hollow Relay), in five kinds of rule.
  Rules apply in live systems only, so the off-screen war is unchanged; nothing creates or destroys goods.
- **Decisions open:** Standard length, the hour-6 floor, the 100,000 cr deposit, whether the first contract is offered to
  everyone, which systems, the Hollow Relay derelict, whether AI obeys Truce Water and The Hush.

### Decided: onboarding as a Training option, a 12 to 14 hour game, systems one at a time (11 Nov 2026)
The user, on the proposal above: "Stick the onboarding section as an option in the training menu. War length or rather
game length needs to extend to 12-14 hours with the option to go longer. System texture: some of the ideas are good but not
all of them, we'll need to go step by step through that." Then, asked:
- **Onboarding:** a guided real start. A top entry on the Training menu, "Guided start: your first contract", launches a
  real galaxy with the five paid steps, the next-step Overview and the Your path panel on for that pilot. Not built yet.
- **For every pilot** (all four chosen): rewrite the manual; one Jobs row per target; the small bug fixes; the Overview's
  next step.
- **Game length:** 12 to 14 hours as Standard, with a Long option; built after the graphics pass, so its 30-hour war
  checks don't share the machine.
- **System texture:** each system reviewed with the user one at a time before any is built.

### The first hour, for every pilot (11 Nov 2026)
Built from the decision above (418_firsthour.js, 223_jobs2.js, 13_hud_dock_map.js). Test: firsthour.py.
- **The starter ship arrives armed.** A new pilot (and a joining guest) starts with rounds, rack and charges full, so the
  first dock no longer bills "Rearmed: 600 rounds for 90 cr". A new pilot starts with the full 1,800 cr.
- **The Overview's next step.** Where "Ready now" had nothing, it shows one step with a button (`nextStep`):
  - a job under way: open Jobs;
  - else the best job for the hull, within 2 jumps if there is one, else the nearest: "Show me the job" opens Jobs with it
    selected;
  - else 100,000 cr and no company: Set up my company;
  - else a company and no base: buy a kit (and that a Heavy Hauler carries it);
  - else a Depot and no Station: what's missing (`ctrStaWhy`);
  - else Trade → Best runs.

  Not in training or for the Unbound.
- **One Jobs row per target.** Jobs whose ids differ only in a last `:<power>` that is their issuer (claim an outpost for
  Halcyon, Varkesh, Ostrova) are one row (`jbGroup`). The row names the powers; the detail panel has "For which power"
  with a button each (`jpow`). The row shown is the power picked, else the one you stand best with. The in-flight list is
  unchanged.
- **Shipyard:** the card for the class you fly shows your own hull's name and "current", not the yard's design for that
  class (at a freeport the yard sells a random design per class).
- **Overview standing line:** each power's name and standing stay together when the line wraps.

### The Pilot's Manual, rewritten for Beyond (11 Nov 2026)
The user: "Rewrite the manual" (decided above, for every pilot). The manual (H; `src/page.html`, `#help`) still described
Driftgate 1: 7 systems and a two-hour deadline, the Hollow Relay's tolls, fabricated markers, four ores, Mk upgrades,
faction command and a faction chosen at the start. It is now written for Beyond, at about half the length (2,600 words
against 5,200), in short paragraphs under fourteen headings:
- left column: Starting out, Controls (the key list, unchanged), Instruments, Flying and jumping, Fighting, Mining, Hauling
  and trade, Jobs standing and heat;
- right column: The dock, The closed economy, How bases work, The powers the Brood and the Unbound, The war and winning,
  Playing with friends.

**The rule it was written to:** every statement was checked against the code or the newest design note; an old claim
stayed only if it is still true, and nothing planned is described. So the manual says nothing about swearing to a power
(not built), Ostrova's perk (being redesigned) or a truce of the powers against a leader (off since 8 Nov).

**How bases work** states the rules pilots have hit as surprises: kits ride only in a Heavy Hauler, and one bought in
another hull waits in that station's hangar; O builds; the company and its 100,000 cr treasury come before a Depot or
Station Kit; a Station is upgraded from a Depot; a Station's five buildings set its level and are separate from development
modules; a Depot mines only through its miners; R&D raises a brand line one grade at a time and the base caps the grade.

Text only: no game behaviour changed. One CSS rule gives a heading room above it when it follows a paragraph. No test reads
the manual's text (keys.py reads the key list, which is unchanged). Checked: start_screen.py, load.py, dock.py, keys.py, and
screenshots at 1440×900 and 900×700.

### Stale wording fixed alongside the manual (11 Nov 2026)
Found while the manual's statements were checked against the code:
- the declare message no longer says "lead, and the powers will unite against you" (`TRUCE_POWERS` is off); it says what
  ends a faction;
- the brand hint reads "Fabricate → Your brand" (at your own base Fabricate isn't under Station);
- mining training says Riftstone is contraband in every power's space (it's legal nowhere);
- the key list calls the Company screen "Company screen";
- the Overview's "Build your first base" step sends you to Trade → Market → Components, where kits are sold.

Left as found: Mirrorwater showed 3 Control Markers per power at a galaxy's start, not the 2 agreed (one more is harmless).

### Decided: the Compact flies the powers' designs in sand (11 Nov 2026)
The graphics audit found the freeport (Compact) ships are still the old box-built kit models with no Beyond design. Asked
whether to rebuild them or drop them, the user: "Sand colored same as the powers." So freeport security, independent
pilots and freeport traders fly the three powers' hull designs in the Compact's sand colour; the old kit ship models go
once nothing draws them. With the graphics pass (stage 4); gameplay sizes and stats stay each class's own.
### The guided start, built (11 Nov 2026)
Built from "Decided: onboarding as a Training option" above. Code: `421_guide.js` (new), with one line each in
`13_hud_dock_map.js` (the dock's tab list asks `gdHide('bm')`), `340_indep.js` (`indNew(sid,role)`), `223_jobs2.js` and
`14_save_start_legend_training.js` (the two lesson fixes below). Test: `guide.py` (in the quick suite).
- **The entry.** First in the Flight school list: "Guided start: your first contract". It presses Launch for you (same
  callsign check, freeport, role, hull, welcome and first save) and puts a guide on the pilot: `P.guide` (step, role, home,
  what each step paid, skipped steps, the step's own notes), saved with the game. Solo pilots and hosts. A guest who picks
  it joins as a normal pilot and is told so. Not offered to the Unbound. A pilot who uses Launch has no `P.guide` and
  nothing changes for them.
- **Where the step shows.** In flight: the training panel (top left), with Skip step and End guide (End asks twice). Docked:
  a card at the top of the Overview (what to do, why, the pay, a button that opens the right tab or job), and a strip above
  every other tab. `nextStep` returns the guide's step while one is on, and the Next step card gives way to it.
- **Pay.** Each step is paid by `transfer` from the Freeport Compact's treasury (`S.econ.treasury.neutral`, the one wallet
  all three freeports pay from: a freeport has no treasury of its own). A skipped step pays nothing.
- **The five steps as built** (departures from the decided table marked *changed*):

  | Step | Combat | Mining | Hauling | Pays |
  | --- | --- | --- | --- | --- |
  | 1 Shakedown | Fly to a marker 2 km out (on the clearest of twelve bearings from the freeport) and dock again | same | same | 150 cr |
  | 2 First work | Guard an independent miner for one short trip in this system: within 2.5 km for 30 s while it is out, paid when it docks | Mine 5 t here and sell it at the freeport | *changed:* a Freeport request bought here and delivered to the nearest freeport (3 jumps) | 400 cr |
  | 3 First jump | *changed:* guard a miner (not a hauler) to the system next door and back; you jump when it jumps | Mine 8 t in the system next door, sell it at home | *changed:* a Freeport request bought at another freeport and delivered home | 700 cr |
  | 4 First upgrade | Buy a part on the Market and fit it (Ship); the guide names one that suits the ship | same | same | *changed:* the price paid for the part, up to 1,250 cr (what steps 1 to 3 paid); a part already owned completes the step and pays nothing |
  | 5 Your choice | Take any job the pilot wasn't already on | same | same | *changed:* 250 cr |

  Why: a freeport's system has one dock and both systems next to every freeport are deep space with no dock at all (the
  nearest docks are 3 jumps off), so a hauler's first work can't be local or one jump, and no hauler flies "one jump and
  back" to escort. Every new pilot is already Contractor Rating 1 (Rating 2 needs 150 points), so step 5 pays credits.
  A Rating-1 pilot can't raise a grade, so "fit a part" means a maker's part swapped in for the stock one.
- **Jobs the guide makes** when the board has none that fits, the way the game makes them:
  - *Guard:* a guard hire (`I.hire`, 16zzzi) on an independent miner of the home freeport: one in port; else, for step 2,
    one already mining the system; else a newcomer staked 1,500 cr by the Compact as every independent is (once a guide,
    below the port's cap of 6). The hire's trip is short (6 t, 8 t), the Compact pays the flat fee and nothing comes from
    the miner's purse. It shows on the Jobs board as the Compact's, only to that pilot. Untaken for 5 minutes, or the pilot
    gone from the system, the miner is let go; a trip that goes wrong (raiders, the miner lost, the guard not there) posts
    the job again.
  - *Hauling:* a Freeport request already on the board that the pilot can buy in full and afford, else a new one posted as
    the freeports post theirs (4 to 6 of a made good sold at this dock, 3 times its value, an hour to run). It is kept from
    the independents while the step is on.
- **Your path.** A panel under the Overview's usual content while the guide is on (Hide leaves one line with the next
  rung): first contract, Contractor Rating 2, a better hull, a company, a Lair, a Depot, a Station, a faction. Each row has
  Needs, Costs and Opens, read from `RATING`, `HULL_RATING`, `hullPrice`, `COP.deposit`, the kits' recipes and tonnage,
  `LAIR_B`, `DEP`, `STA`, `VIC_NEED` and `WIN_TIME`. It carries the three rules: kits ride only in a Heavy Hauler; a Station
  is upgraded from a Depot; a Station's buildings are separate from the development modules.
- **Fewer controls on day one** (`gdHide`, guided pilots only; each appears with a one-line note): the intel-work picker
  until a scouting job is selected; Build here (and O) until the pilot owns a kit or has a company; both Black market tabs
  until Contractor Rating 2 or goods tagged stolen; the Company key (and 0) until the first contract is done. End guide
  gives everything back at once.
- **Left out:** "Practise this first" (a link from a step into a Flight school section). A section replaces the running
  galaxy and ends in a page reload; it wasn't built or tested, so the real galaxy's save was not put at risk.
- **Two lesson fixes found on the way** (Flight school, sections 1 and 2): the Jobs board opens on All in a lesson (it opened
  on the hull's own kind, Fight, so "pick a job from the list" showed an empty list); and the pause between lesson steps
  no longer waits for a new system's clock to catch up after a jump (each system's world counts from 0).
- Also fixed: the Next step card's "Launch (—)" now names the launch key.
### Graphics pass, stages 1 and 2: thrusters, guns and turret seats (visuals bot, 11 Nov 2026)
- **The user's ask (11 Nov 2026):** "do a graphics pass over the game: make things look better, sleeker, less boxy. Make sure parts are oriented right and mounted correctly. Make sure visual textures aren't overlapping. Make sure thrusters and guns all have shape and visual acuity." And, on seeing the audit: "Careful on the turrets, some of them are floating above their hulls."
- **Audit (stage 1).** Every one of the 175 pack models was drawn in the built game with what the game attaches to it (`tools/previews/audit_game.py`). The main findings:
  - Every ship's shots started at one fixed pair of points (0.336 of the half-length either side, 0.8 ahead), on no model's guns; 30 hulls fired with no gun modelled.
  - Every nozzle was a flat glowing disc; 42 of 96 ship models drew their engine flares off their nozzles (one flare between two nozzles, one for a whole engine block, or flares on anything that glowed: the Loom's threads, the Ward's gun tips, the Halo's energy bridges, the Bombard's flank vents).
  - The live turret of Bomber and Heavy Bomber hulls was drawn at one fixed point for every model: 0.09 to 0.12 of the half-length clear above the Condor and Harrier, 0.12 to 0.16 sunk into the Maul and the Brood Sporemaw, and on top of a turret already modelled on the Harrier, Warhound and Sentinel.
- **Nozzles (stage 2).** `brood.Mesh.vent` now builds a nozzle in the builder's design language, inside the old disc's envelope so no model's box moves: a Halcyon bell, a Varkesh chamfered square drive with louvres (`hulls.drivebox` makes the housing and the nozzle one part), an Ostrova ring round a crystal core, a Brood pore. Each has a lip, a dark throat and the glow recessed in it. `Mesh.out()` opens whatever hull face lies across a throat (`open_nozzles`), so a housing's back plate or a stern cap no longer hides it. `brood.styled` sets the language per builder.
- **One flare per nozzle.** Builders record their nozzles; the pack carries them as the model's engine points with `ex` set, and `engFix` leaves those alone. Glowing parts that are not drives no longer draw thrust.
- **Guns.** `hulls.barrel` is a gun with a mount, a barrel and a muzzle per language (Halcyon faired, Varkesh breech and muzzle brake, Ostrova lance with a crystal point). Hulls that fired with no gun have a modest pair (`cheek`), kept short on the work ships; the Varkesh haulers get stub guns, not fighter barrels. Fixed on single hulls:
  - the Osprey's guns were one behind the other on one line;
  - the Wisp's port lance stood on its crescent's aft tip, pointing into it;
  - the Mote's top lance ran through its canopy;
  - the Kite's, Osprey's and Mote's guns hung clear of the hull;
  - the Bombard's cannon was an open pipe.
- **Shots leave from the muzzles, in the drawing only.** The pack carries each model's muzzles (`g`), mining heads (`ml`) and turret seat (`ts`). A shot is simulated from the point it always was; its drawing starts at the muzzle and eases onto the true path in 0.15 s, its tail growing out of the muzzle (`gfxShot`, `gfxShotPos` in `424_gfx.js`), with a short muzzle flash. Mining beams are drawn from the mining heads. Aim, hits and balance are untouched.
- **The live turret.** `gturretMesh` is a smaller, shaped turret (a turntable and yoke that only turn, a trunnion block and twin guns that pitch on it; the Brood's is grown). It stands on the model's own seat: a plinth on the Condor, Maul, Obelisk and Wrecker, a fairing or pod on the Warhound and Sentinel, the tail spine on the Harrier, a mound of flesh on the Sporemaw and Thresher. The turrets modelled into the Harrier, Warhound and Sentinel are gone (a tail boom and a tail sensor block keep those two hulls' boxes). **The turret mount point moved** (`turMount`: where turret shots start and the gunner sits): from (0, 0.2 or 0.28, -0.38) for every hull to each hull's seat plus the trunnion height.
- **Point-defence turrets on capitals** (`capital_designs.pd`) are shaped too, on the same seats, and `Mesh.seat_parts` builds a pedestal under any whose foot ended above the hull (the Ironclad's stood 0.027 clear of its belt).
- **Missiles and torpedoes** have a finned body (`mslMesh`), drawn along their flight in front of the old streak and glow.
- **Checks.**
  - `tools/mountcheck.py` measures every recorded nozzle (glow seen from astern, joined), gun (muzzle clear, root joined), turret seat (gap under the base, lean) and point-defence turret (foot on the hull); `--seats-old` gives the turret seats as they were.
  - `tools/bboxcheck.py` with `DG_BBOX` proves no model's box moved: all 96 ship boxes are unchanged.
  - `DG_ONLY=names` rebuilds only those models.
- **Still to come in this pass:** the hulls themselves (stages 3 and 4), the Compact's ships (the user, 11 Nov 2026: "Sand colored same as the powers": they will fly the powers' designs in sand), structures and station turret seats (stage 5), effects (stage 6).

### Graphics pass, stage 3: the powers' hulls (visuals bot, 12 Nov 2026)
The hulls players fly most, looked over part by part after the nozzles and guns of stage 2. Nothing was rebuilt; parts that hung in space were joined, parts that stood off their surface were set onto it, and the plain boxes left on the Varkesh hulls were chamfered.
- **Joined:** the Plover's forward hoops (four struts each; they stood off the booms where they taper), the Delve's halo spokes (out to the halo; they stopped 0.13 short, so the spire hung loose inside the ore holds), the Condor's outer torpedo pylons (they stood ahead of the swept wing's leading edge, holding nothing) and its bomb bay (a shallow fairing with dark doors; it was a flat plate under the belly), the Kite's tail (a root fairing to the engine nacelle), the Halberd's pod ribs, mast and boom rings on the scouts (crossbars), lights and hatches on the miners and haulers.
- **Chamfered:** Fang pods and blocks, Talon drive block, Halberd pods, every Varkesh drive housing (one shared part, `drivebox`).
- **Checks:** `tools/mdlcheck.py` on all 66 `dz_` ship models: no coplanar faces of different colours; one island left on purpose (the Vesper's slug, which floats between its rails by design). `tools/bboxcheck.py`: no ship's box changed, so no ship's drawn size, hit size or gameplay point moved.
- **Not changed:** Ostrova drives stay small (their look); the Wraith is still coarse; escorts' torpedoes still drop from under the hull rather than from a tube.

### The Compact's ships fly the powers' designs, in sand (visuals bot, 12 Nov 2026)
The user, 11 Nov 2026: **"Sand colored same as the powers."** The fifteen Driftgate 1 kit ships are not rebuilt. Every ship that drew one (freeport security and traffic, independent pilots, anything on the neutral side) now draws its class in one of the three powers' designs, painted in the Compact's sand (`src/js/424_gfx.js`: `meshFac`, `czLine`, `czPick`).
- **Which design:** the one its home freeport's Shipyard sells for that class (`S.yardRoll`, rolled once per freeport and kept in the save): an independent pilot's home port; otherwise the freeport of the system the ship is in; otherwise a freeport picked by the system's name. No dice: the same ship draws the same design every frame, and the design is found again the same way after a save and load (nothing new is saved). Checked in the built game: 12 of 12 independents draw `S.yardRoll[home port][class]`, and a fresh copy of every neutral ship in the system picks the same design as the live one.
- **Gameplay unchanged:** class, stats and hit size are the class's own. The powers' Swift and Fang are 0.95x and 1.04x the Light Fighter's radius when a power flies them; a Compact ship drawn as one keeps the class's radius. One thing follows the drawn hull: `shipBelly` (how low a landed ship sits on a rock) reads the drawn model, so it now reads the power's design.
- **Every place the old models were used:** the world draw, engine flares, wrecks (`mf`), `shipBelly`, and any other side that asks for one of these classes with no model of its own (it gets a power's design too). The Unbound keep their own designs for every class (art test). Hull names and tags on a Compact ship still give the class ("Light Fighter"), not the design's name.
- **The pack:** the fifteen kit ships (`interceptor striker heavy bomber scout scout2 picket gunboat skiff prospector dredger courier freighter bulker constructor`) are no longer packed: 175 models to 160, the page about 72 KB smaller (8,952,388 to 8,880,037 bytes at that build). Kept: the kit `carrier` and `escort` (the fallback for a capital with no design line) and the old kit `bombard` and `vesper`.
- **Also in this stage (AI-only hulls):** the capitals' main guns have a rim and a dark bore, and their shots are drawn leaving the muzzle (the Ironclad's twin gun, the Peregrine's and Ravager's rail cannons, the Prism's lens); the Ravager's accelerator rings are held by struts; the Wrecker's outer torpedoes have pylons and its patch sits on the hull. The Brood and the escorts were looked over and left as they are.
- **Sheet:** `tools/previews/compact_sheet.py` (one of each class in each design, in sand, through the game's own `shipMesh` call).

### Graphics pass, stage 5: turret seats on stations, depots, freeports, the Haven and the defence platform (visuals bot, 12 Nov 2026)
The user, 11 Nov 2026: **"Careful on the turrets, some of them are floating above their hulls."** Stage 2 seated the ships' turrets; this is the stations'.
- **What was wrong:** the powers' stations and depots, the three freeports and Scrapheart Haven had no seats. The game put each live turret at the middle of whichever face lay furthest out in a fixed direction, with its up pointing away from the station's centre. Measured (`tools/stseats.py --old`): 60 of 60 fail. Every turntable was sunk 15.2 m into what it found; most stood on an edge (0 to 7 of 12 rim points over hull); leans up to 47 degrees. The defence platform's turrets (a station's Defence works) were worse: 12 of 12 hung 8 m over the gun deck upside down, their up pointing at the platform from the station above.
- **Seats:** each of the ten models now carries a barbette for every live turret it can have (6 on a station and the Haven, 4 on a depot, 12 on a freeport): a low drum with a chamfered rim and an accent band, its foot let into the hull. `tools/stseats.py` finds each spot: rays are sent at the hull from all round; a spot is kept if the hull is solid under the whole turntable, nothing stands in or close round the turret's space, the guns have open sky (most of 24 rays out to 75 degrees run 70 m clear), and it is 38% of the station's size (never under 55 m) from every docking port, the rule since `241_ports.js`. Each of the directions the game used to spread the turrets in takes the best spot near it, so the turrets are spread round the station as before. The pack keeps each seat's deck point and normal (`sp`); the game stands the turntable on the deck, upright to the hull (`stSeats`, `424_gfx.js`).
- **A forward depot** is a depot drawn at 80/105 of its size with two of its four turrets: they take two opposite seats and are drawn at 80/105 too, so they fit the seats.
- **The defence platform:** its turrets stand upright on the gun deck's top, at the same places round the deck but 0.60 of the platform's size out instead of 0.74 (8.7 m nearer the middle), where all two, four or six clear both the deck's kerb and the fire-control block. The drum stacks moved to the deck's corners; the braces hang from the deck's underside and the keel block reaches the deck (both had hung loose).
- **Measured now:** 90 of 90 pass (78 station seats, 12 on the platform): gap 0.0 m, 12 of 12 rim points on the deck, tilt 0. Docking ports: the same before and after on all ten models (to 0.1 m); nearest turret to a port 61 m (Varkesh forward depot) to 176 m. No model's box changed.
- **Gameplay points moved, and why:** a station turret's shots leave from its pivot, so those points moved with the turrets (onto the seats; on the platform 8.7 m inward and 7 m down). Count, damage, range and aim are untouched.
- **Not changed:** the Ostrova stations' floating segments and the freeports' hanging hoops (their look); the dummy guns modelled into the Halcyon, Varkesh and Haven hulls stay beside the live ones; the old kit `station` (loose corner pods) is not what the powers' stations draw any more; on the defence platform the dish still stands a little off its mast, and the habitat works' lower dome still hangs under the upper one (kit parts; moving them would change the models' boxes).
- **Sheets:** `tools/previews/station_turrets_sheet.py` (each station whole, then every turret from the side and three-quarters, drawn by the game).

### Graphics pass, stage 6: effects and parts drawn in code (visuals bot, 12 Nov 2026)
The parts the game draws without a model. Stage 2 already gave the live turret a turntable and yoke, missiles and torpedoes a finned body, every gun a muzzle flash, and shots, beams and mining beams an origin at the drawn muzzle or lens. This stage:
- **Jump gate** (`GEN.gate`, `12_render.js`): it was a plain hoop with twelve lit cubes. Same size and place; now a main hoop with a dark inner liner and a thin outer rail, and twelve emitter pylons, each a housing astride the hoop with a lit band through it (the lights stay where the cubes were), a fin outside and an emitter horn with a lit tip pointing into the ring. A gate that is down still tints red.
- **Cargo crate** (`GEN.crate`): it was a plain cube. Same size; now a body with corner posts, two dark bands and a hatch plate. Its outline, which carries its colour (a derelict's is the player's), is drawn as before; a torn-off hull section uses the same mesh, flattened and darkened, as before.
- **Not changed, and why:** a ship's shield hit flash is still a flat-shaded bubble and the thrust streak a thin line (both need a change to the shader, not to a shape; left for a pass on shaders); the Bloom Heart, rocks and beacons were looked over in the stage 1 audit and read well. No gameplay value is touched: both meshes keep their size, so the gate's jump range and the crate's pick-up range look the same as they are.

### Game length: the dials are in, at today's values (12 Nov 2026)
The user (11 Nov): "game length needs to extend to 12-14 hours with the option to go longer"; built after the graphics
pass. Step one is the dials, with no change in play yet (427_length.js; test length.py):
- A galaxy carries `S.glen`: 'std' for every new galaxy, 'long' as the option; a save from before has none and keeps the
  old rules ('legacy').
- `LEN_SET[glen]` holds the setting's dials, read into `LEN` every strategic tick:
  - `quiet`, `full`, `bq`: the Brood's quiet opening. Its growth dials (`brBuild`, `brOff`, `brGraze`, `hiveRegrow`) run at
    `bq` of full strength until `quiet` seconds, rising to full strength by `full`.
  - `floor`: no side's hold on the galaxy starts before this many seconds; pilots are told once per would-be winner.
  - `hold`, `need`: the hold time and the systems to win. `WIN_TIME` and `VIC_NEED` are now variables set from these.
  - `tempo`: the wait to any side's next offensive is multiplied by this.
- All three settings start at the old values (20 systems, 10 minutes, no floor, no quiet opening, tempo 1). The Standard
  and Long values come from war checks: a tune file sets `LEN_SET.std.*`.
- Not built, on purpose: the coalition against a leading power from the proposal. The user turned truces against a power
  off on 8 Nov ("no truce against a power at 20 systems"); it comes back only if the other dials can't reach the target
  and the user agrees.

### Game length: the galaxy clock dial (12 Nov 2026)
*Superseded: the clock is removed; see "Game length: no galaxy clock".*
Eleven quick looks (120 galaxies, 30 hours each) showed that the win-rule dials cannot reach 12 hours on their own:
- **Offensive tempo** did nothing for length. With twice the wait between offensives the powers still won at a median of 7.1 h (7.3 h before), and the Brood rose to 43%, because the tempo dial did not slow its building. A war's pace is set by what the warehouses and industry produce, not by how often a side attacks.
- **The Brood's quiet opening** only delayed the Brood (13% at 30%-strength for two hours), and the powers then won sooner (6.7 h).
- **More systems to win, a longer hold and no win before hour 6** helped most: 24 systems, a 30-minute hold and the hour-6 floor gave a median of 7.7 h (the powers' wins 9.6 h) with 5% unfinished. But every Brood win then landed exactly at 6.5 h (the floor plus the hold), and pushing further (26 systems, a 45-minute hold) left 16% unfinished.
- **A truce against a power on the win clock** made things worse (the Brood 28 to 33%, up to 15% unfinished). It stays off.

So `LEN` gets one more dial, **`clock`**: the strategic turn (mining into the warehouses, industry, every side's decisions, the makers and the rest of the off-screen galaxy) runs once every `clock` beats of 10 s, and each side's waits for its next offensive and build stretch to match. Battles, sieges, convoys and the hold keep real time. It is 1 in every setting until the war checks choose a value and the user agrees what a slower galaxy means for a pilot (shelves restocking, job boards and rock regrowth run on the same turn). Test: `length.py`.

### Game length: the clock's first looks, and a diplomacy-pace dial (12 Nov 2026)
*Superseded: the diplomacy guess was disproved and both dials are removed; see "Game length: no galaxy clock".*
Quick looks, 120 galaxies each (clock 2.2 run for 40 hours):

| Tune | Median | Earliest tenth | Powers' median win | Unfinished | Brood |
|---|---|---|---|---|---|
| baseline | 5.8 h | 3.1 h | 7.3 h | 0% | 26% |
| `clock` 1.5 | 7.1 h | 4.0 h | 10.0 h | 0% | 38% |
| `clock` 2.2 | 12.8 h | 5.8 h | 15.5 h | 1% | 40% |
| `clock` 2.2, the Brood's growth at two-thirds | 12.8 h | 6.4 h | 16.1 h | 1% | 39% |
| `clock` 2.2, the Brood's growth at half | 12.5 h | 7.0 h | 16.0 h | 2% | 38% |

The clock stretches the whole spread about 2.2 times and galaxies still finish, but the Brood's share rises to about 40% and does not respond to its own growth dials. The powers declare 13.2 wars a galaxy under clock 2.2 against 9.0 at baseline: the leaders' waits and a war's shortest and wearying lengths are real-time timers, so against halved production the powers fight each other more. Whether that is the cause is being tested, not settled.

For that test `LEN` gets a dial **`dip`**: the leaders' waits between decisions (`REL.leadCool`), a pair's wait between dealings (`REL.pairCool`), the wait between proposals (`DECL.propEvery`), and the shortest and the wearying length of a war (`REL.warMin` 600 s and `REL.warLong` 2,400 s, which were bare numbers in `weary` and the leaders' options) are multiplied by it. It is 1 in every setting, so nothing changes in play.

### Game length: no galaxy clock (12 Nov 2026)
**The user's rule (12 Nov 2026):** "I'd like the simulation to stay as realistic as possible, as if a pilot was in those sectors. So don't deviate too far from that baseline." A system nobody is watching behaves as it would with a pilot in it. A galaxy clock breaks that (at 2.2 an unseen system mines and builds at under half the speed of one a pilot sits in), so the `clock` and `dip` dials and the off-screen stretch are taken out again. `LEN` keeps `quiet`, `full`, `bq`, `floor`, `hold`, `need`, `tempo` and `truce`.

What the clock looks found, for the record (120 galaxies each, clock 2.2, 40 hours):

| Tune | Median | Brood |
|---|---|---|
| baseline (no clock) | 5.8 h | 26% |
| clock alone | 12.8 h | 40% |
| clock, the Brood's growth at half | 12.5 h | 38% |
| clock, diplomacy timers stretched to match | 12.9 h | 40% |
| clock, diplomacy, and the Brood's surge gap, node growth and Leviathan minute stretched | 8.7 h | 53% |
| clock, diplomacy, and every off-screen duration stretched (flights, builds, capitals, raids, surge gap, node growth) | 9.1 h | 48% |

The clock reached the length but always raised the Brood, and nothing tried brought it back. **The cause is not traced.** Disproved: the Brood's growth dials (no effect), the powers' diplomacy pace (wars per galaxy returned to 8.5 from 13.2, the Brood stayed at 40%), and real-time off-screen durations (stretching them made it worse). An instrumented run did show the powers' attacks on the Brood succeeding less often under the clock (33% and 28% in the first two stretched hours against 44% and 37%).

Still standing from the earlier looks: 24 systems to win, a 30-minute hold and no win before hour 6 give a 7.7 h median (the powers' wins 9.6 h), the Brood 24%, 5% unfinished at 30 hours. Reaching 12 to 14 hours needs a rule that works the same in view and out of view, to be agreed with the user.

### Decided: settle near 8 hours (12 Nov 2026)
Asked which rule change to test next toward 12 to 14 hours (overstretch, tougher bases, costlier warships, or settling), the user chose **"Settle near 8 hours"**: the win rule alone, no new war rules, the 12 to 14 hour target dropped.

- **Standard** (`LEN_SET.std`, every new galaxy unless Long is picked): 24 systems held for 30 minutes, and no win before hour 6. Quick look (120 galaxies, 30 h): median 7.7 h, the powers' wins 9.6 h, none before hour 6, the Brood 24%, Halcyon 22, Varkesh 28, Ostrova 20, 5% unfinished.
- **Long** (`LEN_SET.long`): 24 systems held for an hour, and no win before hour 10. Quick look (120 galaxies, 40 h): median 11.0 h, the Brood 22%, Halcyon 19, Ostrova 26, Varkesh 27, 6% unfinished. More than half of the galaxies end at exactly hour 11 (the floor plus the hold): the leader has usually already won and waits the floor out.
- **A galaxy saved before the setting** has no `S.glen` and keeps 20 systems for 10 minutes.
- **Start screen:** step 6, "Game length", under the ship choice (`#glens`, built by `427_length.js` after the start layout); the choice is kept in `dgbeyond.glen` and stamped on the galaxy by `newGame`. A guest reads the host's setting from the galaxy it is sent.
- **Wording:** the map's "Galaxy control" line adds the length and "no win before hour N" until the floor passes; the start screen and the Pilot's Manual state the rule.
- Test: `length.py`. The 600-galaxy war check on Standard is recorded below when it finishes.

### Game length: Standard's war check (12 Nov 2026)
600 galaxies, 30 hours, `PPORT=mw`, the build's own Standard setting (24 systems, a 30-minute hold, no win before hour 6), no tune file:

| | Brood | Halcyon | Varkesh | Ostrova | Unfinished |
|---|---|---|---|---|---|
| Share of galaxies | 24% | 20% | 27% | 23% | 5% |

Median 8.2 h; a tenth over by 6.5 h, a quarter by 6.5 h, three quarters by 11.7 h, nine tenths by 16.1 h. None ends before hour 6; 46% end before hour 8. The Brood's wins come at a median of 6.5 h (the floor plus the hold), the powers' at 9.6 h. No page errors. The quick suite passes on the same build. Published.

### Graphics pass, stage 7: shield flash and thrust plume (visuals bot, 12 Nov 2026)
The two effects stage 6 left for a pass on shaders. Purely visual: no gameplay value, hit size, shield strength, timing, ledger or save is touched.
- **Thrust plume** (`plume`, `plumeStrip`, `12_render.js`): a thrusting ship's engine no longer draws the thin `streak` line. Each engine point draws three tapered strips through the billboard batch (no new draw call): a body in the engine's colour, a near-white hot core about two fifths as long, and under afterburner a long faint haze. Each strip's texture coordinates run along and across it, so the billboard shader's round falloff makes it brightest at the nozzle's centre, soft at the edges and gone at the tail. Length is set by the nozzle and the hull (`rr*5 + sc*.5`), 1.75 times under afterburner, with a small flicker in length and brightness per engine. Seen end-on a strip has no width, so as the camera comes round astern the strips fade and a halo and a white core at the nozzle (pulled towards the camera like `engGlow`'s) take over. Coasting is unchanged; engine colours and engine points are as before. `streak` itself is unchanged, so star streaks, missile trails and the jump streaks look the same.
- **Shield-hit flash** (shader `PSH`, `shHitRec`, `shHitShip`, `shHitU`, `useShieldFx`, `drawShieldFx`, `12_render.js`): the flat-shaded bubble on a hit is replaced by an additive shader on the same bubble, one draw call per flashing shield: bright toward the rim as the camera sees it and nearly clear in the middle, with up to three hit spots, each a hot spot that spreads as a ripple ring and fades over the flash's existing 0.35 s. Normals come from the bubble's radii, so stretched bubbles are right. Ships keep the shield colour they had (pale blue); stations and outposts keep their faction colour, and their hit flash (previously a 0.15 s brightening of the whole bubble) is now this rim flash over 0.35 s. The shield sphere has more facets (18 x 28, was 12 x 18) so the rim's outline is smooth.
- **Where a hit is recorded:** `shHitShip(e,at)` wherever a ship's shield flash is set (`damageShip`'s three branches including capitals, and `jamHit`), from the shot's position; `damageStation` records a hit on the open system's station from the shooter's side. The direction is kept in the bubble's own frame in `e._shh` (visual state, three slots, oldest replaced); nothing in play reads it. Outposts get the rim flash only (their damage has no hit position).
- **Multiplayer:** no network field. A guest runs the host's shots locally, and their hits go through `damageShip`'s guest branch and `damageStation` before its guest return, so a guest sees the hot spots on other ships and on the station where its local shots land; where only the snapshot's hit flag arrives (its own ship, and any hit its local shots missed) it sees the rim flash without a hot spot.
- Review sheets were rendered in the real game (`draw3D`, the simulation stopped) before and after; the existing impact spark sprite (`e.hitPt`) is kept.
### Capital bridges: overlapping faces at the door and floor (visuals bot, 12 Nov 2026)
The walkable bridge (`bridgeMesh` in `src/js/08_world.js`; one interior for carriers, destroyers and escorts, recoloured per power only) had faces lying in the same plane with different colours, which shimmered as the pilot moved. Found with a mesh check (dump `bridgeMesh(fac).data` for every power, find coplanar triangle pairs that overlap in area and differ in colour, keep only those a ray from the walkable room can see). Before: 27 visible overlapping pairs (7.35 square units); after: 0. The mesh is the same for every power's finish (only colours differ), so one result covers all.
- **Hatch door:** the seven hazard stripes sat at the same depth as the door panel (and 0.02 in front of the frame below it), so each was bitten away in patches. They are now raised decals (`bridgeDecal`, a box with no back face) 0.03 proud of the door, lifted 0.03 off the floor tile.
- **Side walls and front wall corners:** the full-height solid fore/aft wall sections overlapped the dark upper trim band in the same plane. The sections now stop at the band (y 9.25 on the sides, 9.6 on the front posts).
- **Floor:** the crew-row walkway plate lay over the aisle plate (same height, both with grooves). It is now two plates either side of the aisle plate, so no plate overlaps another. The dais side strips stop at the front nosing instead of sharing its top face.
- **Console frame:** the foot bar's back face shared the screen bezel's plane and was 4.0 wide like the bezel; it is now inset (3.9 wide, back inside the bezel). The key-row lip is 0.04 narrower than the desk.
Console, seat, table and door positions, `BRIDGE.cons`, `BR_SOLID` and the overlay labels are unchanged. Near-coplanar pairs up to 0.012 apart were also checked; faces hidden behind another face (a decal's back, a glass pane's back behind its bezel) are not drawn over, so they were left.

### Gate jump sounds from the user's two clips (14 Nov 2026)
The user supplied two sound files: "one is the countdown for jumping one is the sound effect of jumping."

- **The clips.** The countdown file is three 420 Hz beeps a second apart and a 720 Hz beep at 3.0 s. The jump file is 11.4 s: a quiet charge, the blast at 4.80 s, a tail to about 9.5 s. `tools/snd_add.py DIR` cuts them into the pack as `cdBeep`, `cdGo` and `hjump` (9.6 s), encoded like the rest (mono, 22.05 kHz, 48 kbit MP3); the pack grows from 353 to 430 KB. The source files are not in the repository: their names follow Pixabay's pattern, whose licence allows use in a game without credit but not passing the files on by themselves. `build_snd.py` would not carry them, so rerun `snd_add.py` after any full rebuild of the pack.
- **In play** (`430_jumpsnd.js`; the gate countdown in `11_player.js` calls `gjCount`, `gjCharge` and `gjGo`):
  - The charge starts 4.85 s before the jump (0.15 s into the 5-second hold), so the blast lands as the ship jumps. 4.85 s is where the blast starts in the clip once a browser has decoded it.
  - The low beep sounds at 3, 2 and 1 seconds to go, and the high beep with the blast, as in the user's file. The counts at 5 and 4 are silent under the rising charge.
  - Leaving the approach, losing alignment or being jammed fades the charge out in a quarter of a second.
  - The arrival 1.3 s later no longer plays a second jump sound; the blast's tail carries through it.
  - Every other `SFX.jump` (a formation jump with a capital, a gunner's seat, a guest's hops) plays the clip from just before the blast.
  - The clips play at their own pitch (the pack's other clips are lowered to 0.75).
  - With the clips not loaded, the old beeps and warp play as before. Other ships' jumps and capital jumps (`fjump`) are unchanged.
- **Levels** are set by calculation, not by ear (`HJ.vol` .3, `HJ.beep` .13, `HJ.go` .15): the blast sits near an explosion's level and the beeps near the old countdown's. They are the first thing to adjust if the user finds them loud or quiet.
- Test: `jumpsnd.py` (timing logic with recorded stand-ins). A separate check with a running audio context confirmed the three clips decode and play in Chromium.

### Gate jump: the gate powers up, the jump lasts as long as its sound, and the countdown follows the sound's clock (14 Nov 2026)
The user, on the first version of the jump sounds: "timing on the jump sounds is a little off, the build up needs a visual at the gate showing that powerup and the 'jump' animation doesn't last long enough with the sound".

- **The gate powers up with the charge** (`gateFx`, `gateChK`, `gateDiscA`, `gateDiscC` in `430_jumpsnd.js`; drawn from `12_render.js`). The level runs from 0 as the charge sound starts to 1 at the jump: the twelve emitters light one after another round the ring, each throwing a beam toward the centre that reaches further as the charge builds; a core of light grows at the centre and pulses faster; sparks are drawn inward; the ring's film brightens. At the jump the core flashes and a ring of light is thrown outward. Only the gate the pilot is using shows it.
- **The jump is longer:** 2 s out through the ring (was 1.3) and 2.2 s of streaks on arrival (was 1.1), 4.2 s in all against the sound's 4 s of blast and tail. The streaks come up in 0.4 s (was 1.1 s after a 0.25 s wait). `JUMP_OUT` and `JIN.d` are used only by the pilot's own jump and its picture.
- **The ship lunges with the blast.** It used to drift to the ring's centre for 0.55 s after the jump began, so the blast sounded and nothing moved. It now leaves at 320 m/s in the first frame (through the ring's centre while the ring is ahead, then along the axis) and builds to about 6 km/s. This is my reading of "a little off"; the user did not say which part.
- **The countdown follows the sound's clock while the charge plays** (`gjCharge`). The game's clock can run behind real time when frames are slow, and the sound cannot, so the beeps and the jump could land late against the clip. A gap of over a second (the game was paused) restarts the clip at the right place.
- Not checked by ear: I cannot hear the result. Staged pictures of the power-up, the jump and the arrival were looked over; the peak was toned down after the first pass whited out the view.
- Test: `jumpsnd.py` (the power-up level, the jump's lengths and the first-frame lunge added); `train_flight.py` and `escort.py` still pass.

### Gate power-up: every beam completes, at the pace of the sound (14 Nov 2026)
*Superseded: the beams no longer light in turn or follow the clip's loudness moment by moment; see "Gate power-up: one smooth movement".*
The user: "The lasers that make the jumpgate never quite complete and speed of them should match the sound effect but the jump sound is now aligned." So the sound's timing stays as it is; only the beams change.

- **Why they never completed:** each emitter lit in turn across the whole charge and its beam's reach was tied to how long it had been lit, so the last three reached only three quarters, a half and a quarter of the way by the jump.
- **Now** (`gateBeam`): the twelve light in turn over the first 60% of the power-up and each beam takes 40% of it to reach the centre, so the last one arrives as the power-up reaches 1. Each beam has a bright head where it has got to, and the core grows with the number of beams that have arrived.
- **The pace comes from the sound** (`hjEnv`, `gateChP`, `hjLv`): the decoded charge clip's loudness is measured 30 times a second up to the blast, and the power-up's progress is the share of that loudness heard so far. It moves slowly through the quiet opening (14% at a quarter of the time, 38% at half, 68% at three quarters), quickens with each surge, and reaches 1 exactly at the blast. The loudness at each instant drives the beams' flicker. If the clip is not decoded, progress is the plain share of the time.
- Test: `jumpsnd.py` (all twelve beams complete at full charge and only then; progress runs 0 to 1 and never backward).

### Gate power-up: one smooth movement (14 Nov 2026)
The user, on the beams that lit in turn at the pace of the clip's loudness: "ok now they all reach but they aren't all drawn in even lines they jump and skip and complete. Needs to be one smooth animation." and "they complete a little too early before the jump".

- **All twelve beams are drawn together, the same length at every moment** (`gateBeam`). The emitters no longer light in turn, which had most beams finished well before the jump.
- **One smooth curve sets the pace** (`gateChP`): the share of the charge's time raised to 1.4. That is the shape of the sound's build (measured on the clip: 14%, 38% and 68% of its loudness heard at the quarter points; the curve gives 14, 38 and 67) without its surges, which made the beams lurch. The measuring code (`hjEnv`, `hjLv`) is removed, and the beams' flicker with it; a slow 6% shimmer is left.
- **They meet with the blast, not before it.** The heads stop 93% of the way to the centre at the end of the countdown and close the rest in the first 80 ms of the jump, with the flash. Sound leaves the speakers slightly after it is started, so beams that met on the frame the jump begins would still look early.
- The core grows smoothly with the beams' reach instead of with the count of beams that had arrived.
- Test: `jumpsnd.py` (all twelve the same length at every moment and short of the centre until the jump; the curve's values at the quarters).

### Gate burst: at the ship's crossing, not at the start of the jump (14 Nov 2026)
The user: "Very close the burst from the gate is just slightly before the actual jump."

- **Cause:** the burst (the core's flash and the ring of light thrown outward) started on the frame the jump began, but the ship was still 60 m or more short of the ring and took 0.2 to 0.4 s to reach it, so the gate fired before the ship went through.
- **Now the burst starts as the ship crosses the ring** (`J.tx` set in `gateTransit`, read by `gateBurstT`). The ring's film flashes from the same moment.
- **The crossing comes at a fixed 0.12 s into the jump** (`JUMP_X`), whatever distance the field left: the ship's first speed is that distance over 0.12 s (`J.v0`), and it never drops below it. So the crossing, the burst and the sound's blast (started at the jump, heard a little later through the speakers) fall together.
- **The beams** close their last 7% over those 0.12 s and meet as the ship crosses.
- Test: `jumpsnd.py` (from 60 m and from 240 m short the crossing comes 0.10 to 0.15 s in; no burst before it). `escort.py` and `train_flight.py` still pass.

### Gate burst: a touch later, and it allows for the sound's output delay (14 Nov 2026)
The user, on the burst at 0.12 s: "just a touch early. very very close". The crossing (and with it the burst) now comes `jumpX()` seconds into the jump: `JUMP_X` 0.17 s plus the delay the browser reports between starting a sound and its leaving the speakers (`outputLatency` + `baseLatency`, capped at 0.25 s), so the picture holds its place against the blast on wireless headphones too. Each jump keeps its own value (`J.x`). Test: `jumpsnd.py`.

### Gate burst: the middle of early and late (14 Nov 2026)
The user, on 0.17 s plus the output delay: "the flash is just a touch late now". With 0.12 s a touch early and 0.17 s plus the whole delay a touch late, `jumpX()` is now the midpoint of the two on any machine: `JUMP_X` 0.145 s plus half the reported output delay. Test: `jumpsnd.py`.

### AI ships through a gate: a lunge, a streak and a small flash (14 Nov 2026)
The user: "ai npcs jumping through a gate while pilot is in sector I dont' need to see all the beams and the flash but they should do something rather than blink out of existence".

- **Before:** an AI ship charged at the gate for 5 s with a growing glow, then was removed with one flash where it sat, 60 m short of the ring (a trader was removed 260 m short, with no charge at all).
- **Now** (`gateOutFx`, `gateGhostMesh`, `gateGhostFx` in `430_jumpsnd.js`): the ship is still removed from the world at once, so nothing in the game changes (tokens, cargo, tests of who is where). What stays for 0.6 s is a picture of it (`W.gouts`): the hull lunges to the ring's centre in 0.16 s and on through it, stretching along its line of flight, with a streak of its side's colour behind; as it crosses, the ring gives a small flash and its film pulses. No beams and no burst: those stay the pilot's own.
- **Where:** `npcGateJump` (flights, haulers, ships leaving, contract and crew runs, independents) and traders reaching a gate (`traderThink`). A ship more than 700 m from a gate, or one that warps out away from a gate (a sortie called home), keeps the old flash.
- **Arrivals:** a ship that appears beside a gate still has its own flash; the gate's film now pulses with it (`fxWarp` wrapper, within 650 m of a gate).
- **Not done:** a guest pilot does not see the picture, because the host runs the AI and a guest only sees the ship vanish from the snapshot. No sound was added.
- Test: `jumpsnd.py` (the ship is gone at once; the picture starts where it was, reaches the centre at 0.16 s, runs on through; cleared within a second).

### Traders hold the count of five at a gate, and leave at once (14 Nov 2026)
The user, on the AI ships' new lunge: "The animation is good, but the npc ship stays in place a little too long so its looks like its still blinking. Remember they can't jump for a count of 5 either."

- **Cause:** traders (the freighters, convoys and supply haulers that `traderThink` flies) were the one kind of ship that did not use the gate rule. A trader was marked arrived 260 m short of the ring with no count, then sat braking until the galaxy's 10-second turn removed it. With the new picture, its ghost lunged through the ring while the real ship stayed where it was for up to ten seconds, then vanished.
- **Now** a trader jumps like every other ship: `npcGateJump` takes it onto the gate's axis, holds the count of five (with the charging glow, and held longer if it is jammed or tethered), then removes it on the spot and leaves its picture lunging through. The galaxy's turn finds it gone and moves the trader on at its usual time, exactly as when it removes one itself.
- **Escorted freighters:** the formation jump still fires as the freighter jumps (`trHopNow`), now after the count.
- This is a small change to play as well as to the picture: a trader spends about five seconds on the axis at each gate instead of up to ten braking beside it.
- Tests: `escort.py` (a freighter at its gate does not jump before the count and does after it), and `freight`, `sysfreight`, `raiders`, `myjobs`, `stores`, `mp_guest_convoy` still pass.

### The Cairn's canopy sits on its hull (14 Nov 2026)
The user: "the cockpit on the cairn is off the hull". The Ostrova medium hauler's canopy (`cairn()` in `tools/previews/work.py`) was placed at height .14 over the nose's taper, where the spire's ridge is only .08 high, so it floated clear of the hull, further at its tip. It is now further aft, where the spire is thicker, and sunk into the ridge (centre height .098, a little shorter). Triangle count, box and gameplay points are unchanged (the pack's index entry for `dz_cairn` is identical). Rebuilt with `DG_ONLY=dz_cairn`, then checked against a full build.

### Title picture: the ship has its own show (14 Nov 2026)
The user: "on the title screen separate the animated ship from the station. Two different animations, leave the station where it is and have the ship model spin through the various axis so you can see it fully".

- **Before:** the chosen ship sat at the lower left of the title picture, swaying a little and bobbing, under a station that turned slowly; the two read as one scene and the ship only ever showed one side.
- **Now** (`stShowQ`, `ST_SHOW` in `229_start2.js`): the station is where it was, with its slow spin. The ship has its own place, centred under it and a little larger, and its own animation: from its three-quarter pose it makes one full turn about each of its axes in turn (round to either side, a loop nose over tail, a roll), 5 s each with eased starts and stops and 0.7 s still between. A full turn ends in the starting pose, so the three follow on without a jump, and every face of the hull comes round in about 17 s.
- With reduced motion set in the browser the picture is still, as before.

### Title picture: the ship in its own panel, under the station's title (14 Nov 2026)
The user: "move the ship animation further down below the title of the station animation so there's a clean break between the two animations". The one 400 px canvas is now two: `#stPic` (262 px) holds the station at the same place and size as before, with the freeport's title under it; then a rule; then `#stShip` (190 px, `stShipPic`) with the ship's show, larger than it was, and the ship's title under that. The start screen test passes.

### Title pictures drawn by the game's renderer (14 Nov 2026)
The user: "cockpit on the fang overlaps with the hull from some angles".

- **Cause:** not the model. `mdlcheck.py` and `mdlgaps.py` are clean on `dz_fang`, and in flight the canopy stands clear of the hull. The title screen's pictures were painted triangle by triangle, back to front, onto a 2D canvas (`stDraw`). That has no depth buffer, so a thin part lying on a large face is painted over by the face from some angles: the Fang's slit canopy on its flat-topped hull is the plainest case. It only showed once the ship began turning through every axis.
- **Now** the station and the ship on the title screen are drawn by the game's own renderer (`stGL` in `229_start2.js`): the models go into a corner of the 3D canvas at the start of the next 3D frame, before that frame clears it; the corner is read back, the background colour is made clear, and the result is laid over each panel's 2D backdrop of glow and stars. Same poses, places and sizes as before; the light is fixed from the upper left front. The ship's rim mesh is drawn too, as in flight.
- **Fallback:** if the 3D canvas is smaller than a panel, the old painter is used.
- Tests: `start_screen.py` and `load.py` pass. Checked by eye on the Fang at twelve moments of its turn, old against new.
### Floating parts seated across the ship models (visuals bot, 14 Nov 2026)
The user, after the Cairn's canopy: "check the other models". `tools/mdlcheck.py` calls anything within .012 touching and reports gaps over .02, so a hair of air (.01 to .04 of a model's half-size) went unseen. New `tools/mdlgaps.py [model ...] [min=0.008] [json=OUT.json]` lists every group of parts not within .003 of the rest. `mdlcheck.islands()` now measures the gap exactly (every vertex, every triangle of the hull; before it looked at every few vertices and at hull triangles that had a vertex nearby, which made a part buried in a hull read as far from it).
- **How it is fixed.** `Mesh.seat_floaters()` in `tools/brood.py`, run from `out()` when `Mesh.AUTOSEAT` is on (`build_models.py` turns it on for every ship and for a short list of structures, `SEAT_STRUCT`; `DG_NOSEAT=1` turns it off, `DG_SEATLOG=1` prints what moved). A part that hangs .003 to .05 clear of the hull proper moves straight toward the nearest point of it, by the gap plus .008 of sink. The model's box is kept exactly: a part that is one of its extremes is stretched toward the hull instead (far end fixed), and one that cannot be is left and listed. Assemblies (more than one piece, wider than .6) are not moved as one; a builder can list `M.keep_clear=[(point,radius)]` for what floats on purpose (the Vesper's slug). `model_view.py` seats the same way.
- **By hand, in the builders:** Cairn spokes start at .06 (the diamond spire is .095 out on their lines); Obelisk halo spokes .08 (was .13); Lantern halo spokes .3 (was .38); Vesper halos .245/.235 (were .26/.25); Harrier torpedo pods up .025 under the wing; Architect depot cradle struts start at -.1 (were -.2); Plunderer boom pylons go down into the hull; Wraith edge lights .02 above the wing (were .045); Heron and Sledge launcher racks get a pylon into the hull (`launcher(..., pylon=)`); Varkesh bridge mast starts inside the top tier; Lumen mining lenses x .09 (were .13); Brood Watcher's drive lip z -.96 (was -.99).
- **Left as meant:** the Vesper's slug between its rails; the Ostrova stations' floating segments, the freeports' hanging hoops, the R&D labs and sockets, the Riftstone's rocks; the dish on the defence platform and the habitat works' lower dome (kit parts, a move would change the box). Left for being under .006: Rampart, Foundry, Halo, Hive.
- **Checks:** `bboxcheck.py` before and after a full build: 0 boxes changed. `mdlcheck.py` on every ship: only the Vesper's slug. `tools/tests/art.py`: ALL OK. Old kit models still drawn: `forge` (three outposts) and `yard` (one); `bombard`, `vesper`, `carrier`, `escort`, `station`, `depot`, `relay`, `rockbase` are replaced by `dz_*`/`by_*` models or only a fallback and were not touched.

### The Wraith's model, redrawn in its own box (14 Nov 2026)
The user: "Check the wraith and update it's model." The graphics pass had left it as "still coarse": 404 triangles, one body, two flat plates for wings, a canopy and four slits of light, and one gun each side although the hull is described as carrying quad cannons and two swarm-pod batteries.

- **Check:** `mdlcheck.py` and `mdlgaps.py` were clean on it (the edge lights were seated earlier the same day). The fault was the lack of form, not a broken part.
- **The new model** (`wraith()` in `tools/previews/brand.py`, 1,238 triangles), the same faceted stealth wing:
  - a chined body in seven sections with a raised spine, a hood behind the canopy and a dark frame round the canopy's foot;
  - cranked wings, thick at the root and thinner outboard, with a saw-toothed trailing edge; the leading edge, the tips and the edge lights are where they were;
  - two canted tail fins;
  - quad cannons: a faired housing in each wing root with two muzzles (the pack now records four muzzles, so shots leave from all four);
  - the two swarm-pod batteries as a recessed panel of six cells on each wing root;
  - dorsal intake slits, a thin light down each flank of the spine, and dark shrouds over the slit exhausts.
- **Unchanged:** the box (`bboxcheck.py`: same box), so the drawn size and hit size; the two engine points; class and stats.
- Checks: `mdlcheck.py` clean, `mdlgaps.py` no part clear at 0.003, `art.py` and `load.py` pass. Looked over in the builder preview and as the game draws it on the title screen.

### Title pictures: no GL pixel read-back (21 Nov 2026)
The title pictures' renderer (`stGL`, 14 Nov) read its corner of the 3D canvas back with `G.readPixels` on every picture. Chromium's driver logs "GPU stall due to ReadPixels" for each such call, which filled the console and turned up in the multiplayer tests' error lists (noticed by the mp-test bot during the co-op audit). The corner is now copied out with `drawImage` into a small 2D canvas and keyed there; the picture is the same and the warning is gone (2 warnings in 4 s on the old build, none on the new).
### Co-op audit against the Ace of the Airways lessons (mp-test bot, 21 Nov 2026)
The user: "read coop lessons from Ace of Airways and make sure to run through your own code and fix anything that may occur." Beyond's multiplayer was gone over line by line against the fifteen lessons from a night of co-op playtesting on Ace of the Airways. New test `tools/tests/mp_coop.py` (in `run.sh mp`): every check in it fails on the code before this pass except the four marked fine.

**Verdicts**
1. *Flags set after an object is announced:* **bug, fixed.** A guest built its copy of a ship from the first full row and only rebuilt it when its class or side changed; names, role, grade and weapon set later never arrived, and NPC names were never applied at all (`mkPup` set a name only for pilots), so guests saw no names on aces, leaders, the Dread Pirate, crews, independents or gate locks. Every full row (every 31 snapshots) now refreshes them, and a role change rebuilds the copy (`applySnap`).
2. *A copy of your own ship:* **fine.** `netTick` leaves the guest's own row out of its snapshot; `applySnap` skips its own shots and beams; missiles exist only on the host.
3. *Host-only side effects:* **bug, fixed** for gate departures: `gateOutFx` (the half-second lunge through the ring) ran only where `npcGateJump` runs, the host, and because it replaced the old `fxWarp` the guests got nothing: AI ships and traders blinked out. The host now sends the departure (event `go`: ship and gate) and the guest draws the same picture from its copy. **Left for the user:** many world feeds are written for the host's side only (`killShip`'s "scout shot down", `traderLost`, freighter losses: `friendSide`/`W===LW` read the host), so a guest in the same system doesn't get them.
4. *Per-player checks on the host's ship only:* **fine** for what was checked: salvage pickup, mining and blast charges (`netWorld`), spotting, limpets, the cargo scanner, Brood scouting (`hostRecv`). The feeds in 3 are the gap.
5. *A shared step spawning things twice:* **fine.** A guest's step runs only `clientWorld`; drones and missiles come from the host (`mp_guest_jump` checks drones are not doubled).
6. *Positions on a reliable channel:* **bug, fixed.** Snapshots and flight input go on the unordered, no-retry channel `u`, but nothing dropped an older one arriving after a newer one: a late snapshot put every ship back, a late input put the guest's stand-in back on the host. Snapshots now carry an order number (`n`, reset at each welcome) and the guest drops older ones; flight input carries one too and the system it was sent from, and the host drops older ones and ones from a system the pilot has left (a last input from before a jump). A message too big for `u` (15,000 characters) still goes reliable and in pieces, but is now counted: `MP.nst` = {old, sec, big, err} (dropped as old, dropped as wrong system, too big for the fast channel, send threw).
7. *Drawing by guessing ahead:* **needs the user.** `clientWorld` draws other ships at the last snapshot plus velocity times its age, eased in, with no cap on the age; the host's stand-ins (`netWorld`) do the same capped at 0.25 s. So a ship that turns is drawn overshooting and snaps back, and during a stall every ship keeps coasting. Smallest change: cap the age in `clientWorld` at 0.25 to 0.5 s; the full fix (drawing 0.1 s in the past between two real snapshots, as Airways does) is a new scheme.
8. *A guest's hits judged on the host:* **needs the user.** A guest's own shots are drawn locally but do nothing; the host fires the guest's guns from its stand-in (`netWorld`, `fire(e)` when the input says the trigger is down), a ping and the stand-in's lag behind what the guest aimed at. Smallest change, as Airways: the guest reports its hits (target id, damage, weapon) and the host checks them (alive, hostile, in range, damage capped per second) and applies them through `damageShip` under `runAs`, its own copies of that guest's bullets ignoring ships.
9. *A silent cap:* **partly fixed.** Transport drops are now counted (`MP.nst`, above). Rate guards (flares one per 4 s, fire only with input under 0.6 s old) are deliberate and not counted.
10. *State inherited by a new game or system:* **bug, fixed.** The Jobs-here count on the quick-keys line (`cjCnt`, `253_cjobs.js`) was keyed on the world's clock only; a new system's clock starts at zero, so after a jump it kept the last system's count until the new clock passed the old one (a guest makes a new world at every jump). It is now also keyed on the world. The module-level caches keyed on `S.T` (`BSC`, `CE_FAIR`, `SYF_W`) compare for equality and `BSC`/`SYF_W` also on `S`: fine.
11. *Between "over" and the debrief:* **two bugs, fixed.** (a) `galaxyWon` deleted `dgbeyond.save.v1` on every pilot's browser; in a shared galaxy that key is the pilot's unrelated solo save (`save()` never writes it online). It is now kept, except for a host whose shared galaxy came from that save. (b) After a win the host's step stops, so a guest who joins or reconnects gets no `won` message and sat in a frozen galaxy with no word why. A guest now shows the win screen when it is welcomed into a won galaxy, without counting the win twice in its record (`433_coop.js`).
12. *Back into the session:* **fine.** A downed guest respawns (`rpDeath`, `clientRespawn`); a docked one undocks into the running world; one who left rejoins with the same pid (`hJoin`); a repeated hello replaces the old link's record and respawns its ship; the host leaving hands over (`hostGone`, `takeOver`); `quitGame` is the clean way out.
13. *Same spot / names:* **bug, fixed** for gates: every pilot came out of a gate at the same point on its axis, so two pilots through together arrived inside each other. In a shared galaxy each pilot's arrival is now set 70 m off the axis by its place on the roster (the first, normally the host, on the axis as before; `doJump` wrapper). Names: **fine** (the callsign goes with the hello; a taken name is refused).
14. *Spoiling another's content:* **fine** as far as checked: kills pay by damage share (`payKill`), boards are open to all, the Guided start is host-only and refuses a guest with a message. **Unsure:** an order (escort, guard) from a guest sworn to the same power can be given to another pilot's hired wingman (`hostRecv` 'order' checks only the side).
15. *Controller input:* **not applicable** (no `getGamepads` anywhere).

**The leads.** The jump sound, countdown and gate beams run on the jumping pilot's own screen, a guest's too; other pilots see the jumping ship's real lunge through its pose. The shield-hit hot spot is now also drawn on a guest's own ship where a replayed shot strikes it (`damageShip`; the flash itself came from the host already). The game length reaches the guest with the galaxy and is now applied the moment it joins (it waited for a 3-second timer). The title-picture hook in `draw3D` does nothing once a game runs (`stWant` is set only by the start screen). The "next step" card, brand screens, job grouping, raid alerts, miner labels and the Station kit read synced state or go through `dockAction`/`CO_REMOTE`; no host-only path found.
### Controller support (21 Nov 2026)
The user asked for controller support ("Also add controller support"). Built in `src/js/436_pad.js` (wrappers on `frame`, `steerInput`, `kb`, `fmMan`); small edits: the roll line in `11_player.js` (`PADIN.roll`), `keysNow` in `13_hud_dock_map.js` (`kb('subCycle')`), the Controller section and `#padList` in the manual (`page.html`). Test: `tools/tests/pad.py` (fake pad), in the quick list.
- **Mapping** (one table, `PAD_MAP`; Xbox names, PlayStation names follow the pad). Buttons alone / LB held / Back held (Back tapped alone = galaxy map):
  RT fire, fire, fire; LT thrust, brake, thrust; RB afterburner, track, pick a system (Shift+T); A act, nose target (G), comms; B missile, swarm, distress; X nearest hostile, cycle hostiles, join operation; Y mine, nearest rock, sign on to order; D-up switch gun, detonate, next order; D-down flares, cancel charges, drop order; D-left previous target, mining tool, stealth; D-right next target, jam mode, target attacker; L3 autopilot, flight assist, none; R3 camera, auto-level, sound; Start manual, company, touch buttons. Left stick steers, right stick rolls (X) and zooms the chase camera (Y).
- **Every action goes through the key handler:** a button sends the physical key bound to the action as a synthetic key event, so rebinding and all the keyboard path's rules apply; only steering and roll are fed in analog (`steerInput`, which the bridge and gun seat also use). Triggers are digital (threshold with hysteresis), not analog thrust: thrust has no throttle to scale.
- **Screens** (any sheet, comms, sound pop-up or the on-screen keyboard open): left stick moves a pointer, A clicks (full pointer, mouse and click events, so every existing button works; range sliders set by position, selects step on), B is Esc (or the sheet's Close where Esc does nothing), D-pad jumps to the nearest button in that direction (or picks comms options 1 to 4), right stick scrolls (or zooms the galaxy map), LB/RB step the top tabs, LT/RT the sub-tabs, Start toggles the manual. A on a text box opens an on-screen keyboard (the callsign is required on the title screen).
- **Lessons from the airplane game:** stick rest points learned from steady readings, never the first frame; untouched axes read 0; axes parked at +-1 on a non-standard layout ignored; round deadzone 0.21 with a slider (manual); live raw axes and buttons in the manual; the mouse steers only after it has moved since the pad was last used (`mouse.aim` cleared on any pad use); the first pad press tries to wake the audio and tells the player once if the browser still blocks it. A stick left off centre for 2 s is re-centred, so letting go of it afterwards deflects the other way for 2 s (as in the airplane game).
- **Prompts:** `kb(id)` names the pad button while the pad was used last, keys after a key, mouse or touch.
- **Not done:** rebinding pad buttons, rumble, typing in the multiplayer chat, analog thrust. Tested only with the fake pad, not a physical one.

### The Varkesh hulls' sterns (26 Nov 2026)
The user, after flying every hull from the chase camera: "Its just the varkesh, the halberd, the pick, the gouge, the sledge, the runner, the bulwark the bombard all have somewhat boring backsides." Each of the seven ended in a blank hex plate with equal square drives in it. Their sterns are rebuilt (the builders in `tools/previews/hulls.py`, `work.py`, `brand.py`; shared parts `vanes`, `sternhatch`, `reactor` in `hulls.py`); the front and sides, the guns, mining heads and every model's box are as they were (`tools/bboxcheck.py`: no box moved), so sizes, radii and mounts are unchanged.
- **Halberd:** the core steps in to a fifth, main drive in its own square housing with an amber collar; a heat-sink bank on the spine, twin kinked tail fins with amber tips, a keel fin, an amber frame round each pod's drive.
- **Pick:** one main drive in a stepped housing where the twin drives sat, a small drive in each sponson's tail, heat sinks either side of the main drive, the ore bin's discharge chute with a framed gate, kinked amber tail fins.
- **Gouge:** a main drive between two small ones (it had four equal drives), an amber collar, heat sinks over the small drives, a framed discharge gate on each ore bin's back face, a fin on each bin.
- **Sledge:** two main drives with two small drives stacked outboard of each (it had eight equal drives in a row), the reactor's heat sinks between the mains, a gate on each hopper's tail, kinked amber tail fins.
- **Runner:** a framed cargo door over the drives, a heat-sink bank under them, a tail fin on the spine.
- **Bulwark:** each hold has a main drive low and a small one over it (two equal drives), a ribbed reactor column out of the body's stern with a glowing core, kinked braces from it to the holds.
- **Bombard:** the cannon's ribbed breech out of the aft section between the drives, heat sinks over each drive, twin kinked tail fins with amber tips.
The drive flares follow the recorded nozzles (`ex`), each sized by its nozzle, so a main drive burns larger than the small ones beside it.

## The Freehold line and player-faction production (decided 28 Nov 2026)

- **Freehold hulls** (previews in `tools/previews/freehold*.py`, sheets `freehold*.png`): a declared player
  faction's own design line. Fighters Quill, Spur, Warden; scouts Outrider, Pathfinder; bombers Ram, Breaker; miners Spade,
  Quarry, Bedrock; haulers Packet, Drover, Caravan; capitals Marshal (escort), Arbiter (destroyer), Homestead (carrier);
  signature bomber Lodestar (five arm emitters whose beams meet at a focus ahead and merge into one heavy beam, its
  "torpedo": near torpedo damage, no torpedoes carried, the ship can barely turn while it fires). Panels in the founder's
  company colour.
- **Stats:** each Freehold hull has the standard stats of its class plus the founding company's brand trait.
- **Weapons:** any Freehold hull that would start with a gun starts with a laser instead.
- **A company pays its pilots** (crews' wages, as now). **A declared faction works like the AI powers:** its ships are
  kits drawn from its stores at its tier, with no wages, garrisons on its sites and strike groups mustered from its stores.
- **Option C:** automatic garrisons like the powers', plus a war room where you order strikes (how many, which classes,
  which target) and set standing orders (defend these systems, raid this power). It keeps running while you are away.
- **Officers:** every officer of the company can use the war room. To build: ranks, and ways to promote, demote, kick,
  ban and lower the standing of members.
- **AI overseer:** you can appoint one. It takes over running the company or faction, including while you are out flying.
- **A declared faction's own standing** (built 28 Nov 2026, `538_facstand.js`): seeded from the founder's standing when
  declared; the founder's actions and the faction's ships count in full, a member's at 35%; proposals, tribute, audiences,
  docking and hostility read it; the founder's personal record is kept beside it. Members are pilots with `P.fmem` (joining a
  player faction is still to be built).
- **Declaring a faction** (decided 28 Nov 2026): the founder chooses the faction's brand trait for its hulls as part of
  declaring, and every ship of the faction changes to the Freehold designs.
- **Joining a player's declared faction** (built 28 Nov 2026, `541_facjoin.js`): a pilot who isn't sworn to a power or
  the Unbound, doesn't lead a faction and isn't barred applies from the Allegiance tab; the founder accepts or turns it down
  (applications last 30 minutes). A member (`P.fmem`) joins as a Recruit, its actions move the faction's standing at 35%,
  the faction's enemies are its enemies, and it can't declare, take a power's flag or declare for the Unbound until it
  leaves. The founder can remove a member, or remove and bar; a member can leave and apply again at any time; a faction
  that falls or is dissolved frees its members. Rank ladder on the roster: Recruit, Pilot, Officer, Commander, Founder
  (what each may do comes with the war room and the AI overseer).
- **The Freehold line in the game** (built 28 Nov 2026, `544_freehold.js`, models packed as dz_*): declaring takes a
  brand trait (one strength +12%, one weakness -12% among hull, shields, reactor, speed, agility, weapons; older declared
  factions set it on the Allegiance tab). Founder and members fly the 'freehold' design line (a design line only, never a
  side or power); a hull bought anywhere is built to it; leaving or the faction falling puts the old line back. Every
  Freehold hull's slot list has lasers for guns. The faction's AI ships, carriers and destroyers take the Freehold models.
- **The Lodestar** (Bomber conversion, 6,500 cr, at a Station shipyard of yours): no torpedoes; left click fires its lasers;
  with a lock (as a torpedo needs) right click (or C) fires the composite beam: five emitter beams meet at the focus and run
  on as one for 2.4 s, 90% of a torpedo's damage in all with torpedo multipliers on capitals and stations, a 14 s cooldown,
  and turning cut to 12% while it fires.

## The Corvette (decided 29 Nov 2026; built 29 Nov 2026, see src/js/559_corvette.js and after)
The biggest ship a pilot flies directly: about three fighter lengths, half an escort. One hull per line (Halcyon, Varkesh,
Ostrova, the Unbound, the Brood, the Freehold line), always **three module sockets** (top and both flanks), no fourth: no
upgrade adds one (user: "Keep it always at three"). Modules are real parts (built from components, bought, sold, kept in the
vault), swapped only at a station shipyard, ledger exact; each but the Engine Booster adds mass. Two of a kind may stack;
one Intel Suite and one Stealth Suite at most; stealth breaks on firing, launching or boosting and can't sit with a Hangar,
Troop or Weapons Bay. Modules are visible pods on the hull.
- Hangar Bay: 2 fighters or 4 drones, launched and recovered; a guest's fighter can dock and ride.
- Weapons Bay: a turret (flak, heavy cannon or laser): a guest crews it, or a paid AI gunner. Three bays: a crew of four.
- Troop Bay: marines to take planet-war ground sites, capture outposts and board disabled ships.
- Cargo Bay: hold space.
- Payload Bay: a rack of torpedoes, missiles or mines.
- Intel Suite: long-range scan, reveals stealth, signal intercepts, intel jobs. It also works as a mobile claim beacon: while
  the corvette is in a sector, the power it does intel work for (intelFor: a sworn pilot's faction, else its intel job's
  power or its "Intel work for" pick) gets that sector's intel as if its beacon there were flipped, and the pilot is paid as
  a beacon flip's owner would be. The sector's real beacon is untouched (user, 29 Nov 2026).
- Stealth Suite: a cloak like the Wraith's.
- Smuggling Bay: a hidden hold cargo scans miss.
- Engine Booster: speed, boost and turn.
- Tender Bay: repairs and rearms nearby friendly ships from its own stores.
- Prospector: scans for gas bands (rigs) and extraction sites on planets (user, 29 Nov 2026). Not ruins: finding ruins stays
  the Scout's job (user: "Let's leave that as scout"). Eleven modules in all.
- Mining Bay (user, 29 Nov 2026, built): four mining drones, racked in the drone bay apart from the Hangar's guard drones.
  Pick the ore in the console's Mining tab (any, or one of the ores in this system's fields) and Deploy: they fan out to rocks
  within 6 km, cut the ore with mining lasers (not charges), carry 6 t each home into the hold, and run from hostiles. Recall
  racks them. Twelve modules in all.
- Troop Bay = Assault Bay (user, 29 Nov 2026, built): "The troop bay should be able to do whatever an assault bay does. The rest
  will stay unique to those hulls." Its companies (3 a bay) are the pilot's companies, as an Assault Bay's: it storms gates,
  boards hostile stations, depots and outposts with their shields down, lands at colony drop zones, and loads or buys
  companies at colonies. Crippled capital ships stay its own landing (the ship joins your fleet). Companies are replaced at
  stations and depots, not colonies, and can't be put ashore as colony stock.
- Slightly worse than the specialists (user, 29 Nov 2026): "I think it should do roles slightly worse than dedicated ships. So
  not quite fitting all those troops, not being able to charge blast mining, not being able to scan for ruins, it can do most
  of the other ships but not some specialty roles." So: 3 companies a Troop Bay, and Troop Bays stack (user: "Reset the troop
  bay to 3 companies per module"; one bay is under every Assault Bay hauler: 5, 8 and 19 at grade 1); one Mining Bay a ship, its drones at .15 units/s each (.6 together, under a Heavy Miner's blast
  rate of about .69/s at grade 1 once their flying is counted), lasers only, no charges; no ruin finding (the Prospector
  finds wells and deposits only). Blast mining, ruins, beacons, limpets, seeder spotting, convoys and the pilot's own siege
  torpedoes stay with their hulls.
- Corvette jobs, multi-step and lucrative (user, 29 Nov 2026, built): "Corvette jobs should be multi-step jobs, so you buy the
  modules you need to accomplish a few tasks, and the pay is for partial and total completion of that job." ... "they should
  be lucrative" ... "Not per job, but after a few the corvette should be net profit." A job is two or three tasks (Market
  report, Neighbour recon, Lair hunt, Extraction survey, Capture contract, Troop landing, Faction orders, Claim, Ore delivery;
  Roadside assistance at freeports), shown whatever is fitted, with the modules it asks for marked fitted or not. Each task
  pays its share when done (data and ore when reported at any of the issuer's stations); all of them pays half as much again.
  A typical three-task job is about 7,500 to 9,000 cr in all (a fighter's job 1,400 to 2,600), so three or four jobs pay off
  the ship (about 21,000 cr with three modules) and its running costs. Dropping a job keeps what finished tasks paid. Claim
  jobs tell a corvette pilot to claim with the Intel Suite (corvettes don't carry Control Markers).
Crew on foot (user, 29 Nov 2026): the pilot or any gunner has a Leave seat button; they stand up and walk to a console at
the centre of the craft, where they work the modules that have no seat (Hangar launch and recovery, Tender service, Intel
and Prospector scans, Stealth, Payload loads, Troop orders). While the pilot is out of the seat the ship holds its course (or
the AI helm flies it if a crew is aboard); a gunner who leaves leaves the turret to its AI gunner if one is hired.
Hull designs, chosen 29 Nov 2026 (tools/previews/corvette.py, sheets corvettes.png and
corvette_pods.png). Each line carries its pods in its hull's own structure, every hull has a small raised bridge
with narrow windows, and the hulls are built at one scale with one pod size on every line (the user: "All lines use one size"):
- Halcyon Egret (the user picked option A, the "Avocet", without its neck rings; the old Heron name is the heavy miner's): a
  slender lens cruiser in the Shrike's family. A full faired lens bow flowing out of the body (not a needle neck); one flowing lens sponson down each flank, waisted
  amidships, the flank pod lying in the waist on a faired plinth (no shelves or sills: the user, "smoothed over"); the spine pod in a trough between two dorsal ridges; short swept winglets with shield nodes on the after sponsons,
  a dorsal sail, three drives; a small lens bridge pod on a pedestal ahead of the trough.
- Varkesh Mastiff (approved): a gun monitor in three armoured blocks: one smooth faired wedge bow tapering to a blunt
  chisel, a heavy gun set into each cheek, a narrow waist where the flank pods sit on a sill (walled in astern, open ahead
  for a hangar door or a turret's arc), a broad engine block with four square drives; a small conning bridge on a pedestal
  aft, looking over the spine pod.
- Ostrova Chancel (the user picked option A and asked for crystals; it replaces the Reliquary): a slender eight-faceted
  spire through two equal halos; four rails span the halos round it. The top and side rails carry the three pods, which
  lie between the halos like the haulers' crystal holds; the bottom rail holds the reactor crystal. Crystal blades stand
  on the spire's diagonals in the gaps between the pods, a large crystal rides each halo at the diagonals, a crown
  of three great crystal fins off the spire ahead of the fore halo (one each side and a keel; nothing stands up off the
  spine: the user, "remove sail"), and the prow is one long crystal; two lower crystal tail fins, a small spire bridge. Drives (the user: "needs engines"): a main ring drive in the
  spire's tail inside a drive ring, and three slim drive spires round it on swept struts, each with a lit vent. The after halo is the reactor's, lit.
- Freehold Yeoman (reworked from the user's reference: a long deep flat-sided hull tapering to a narrow wedge, heavy
  surface detail, a raised command deck toward the stern, a cluster of round engine pods; an original layout in the
  Freehold language): a slab hull in layered worn plating with recessed panels, trenches and sparse company panels,
  ending forward in a small round nose pod; the flank pods lie in trenches down its flanks between an eave and a sill, the
  spine pod in a well in its back between two coamings; a deckhouse aft carrying a small square, raked bridge block with a narrow band of glass
  under an angled brow (the user: "square and angled ... not circle"); the hull's own big ribbed drive collar inside a ring of six long, large collared drive pods on
  short pylons (the user: "longer, bigger thrusters"), the dominant feature of its stern.
The earlier Egret, Reliquary and Yeoman builders (egret_old, reliquary, yeoman_old) and the nine options
(corvette_options.py, corvette_options.png: Avocet, Shearwater, Ibis; Chancel, Stele, Orrery; Teamster,
Wainwright, Longrider) are kept for reference.
The Unbound and the Brood are the exception to the three-module rule (the user, 29 Nov 2026: the Unbound corvette "doesn't
use the modules, just has assigned config"; the Brood's likewise): no sockets, no pods, a built-in configuration.
- Unbound Brigand (built at Scrapheart Haven; working name was Magpie): the boarder, cargo raider and fighter tender,
  "fearsome in the lanes", welded from all three powers' parts as every Unbound hull is. A dark Varkesh slab body whose bow
  is a boarding clamp: two toothed mandibles and a dorsal hook round a boarding tube with a lit docking ring, two cargo
  claws slung under it. Jammers: an Ostrova halo round the tail, a rod array, a forked emitter on each jaw root. Regular
  munitions: twin Varkesh guns, a chin gun, a six-tube rocket rack. A hold for plunder and boarders on its back under a
  maintenance gantry. Tender to the Unbound's own fighters: a cradle on each flank (two pairs of clamp arms, a docking
  plate with guide lamps, a fuel boom, a hose reel) where a Raider or Skiff latches on belly-in to rearm and refuel. A
  stolen Halcyon drive section with a strapped-on Varkesh drive and an Ostrova crystal boom engine, ragged forward-swept
  wings, a small slit-windowed bridge aft and off-centre.
- Brood Matron (suggested name): a brood-mother, the hive's mid-size hunter-shepherd that leads and feeds a swarm. Grown: a
  swollen segmented abdomen under carapace plates and bone arches; four brood sacs down each flank, each with a birthing
  pore, where it gestates and releases mites (its hangar and tender); a long barbed ovipositor under the head between two
  clasper limbs, to latch onto a ship and infest it (its boarder's clamp); spitter polyps on its shoulders and back (acid
  and spores, its guns); a cluster of eyes under a sensory crest in place of a bridge; fins, tail tendrils, three drive pores.
Capital detail passes, 29 Nov 2026 (tools/previews/capital_designs.py; before/after sheets escorts_detail.png,
destroyers_detail.png, carriers_detail.png). The powers' escorts (Shrike, Vanguard, Lantern), destroyers
(Peregrine, Ironclad, Prism) and carriers (Sovereign, Bastille, Cathedral) were plain beside the corvettes and the
Freehold capitals; each now has plating seams and panels, port rows, bands, masts, drive collars and ventral bay doors in
its line's language (Halcyon swept winglets and fins; Varkesh bolted armour plates, casemate guns, heat-sink banks;
Ostrova crystal panels, fins and ring glows), and the carriers' flight decks are dressed (deckwork(): lines, lifts,
catapult rails, edge lights, all flush). Silhouettes, lengths and every recorded game point (turret mounts, drives, gun
muzzles) are unchanged; the model pack has not been rebuilt.
Varkesh exhaust stacks are gone (the user: "I really hate the 'smokestack' part, just turn those into vents"): both
stacks() helpers now lay low louvred heat vents (heatvent() in hulls.py) where the stacks stood, on the Vanguard,
Ironclad, Mastiff, Foundry, Bombard, Pick, Gouge, Sledge, Runner, Bulwark and Rampart; the Bastille (which had none) gets
vents on its quarters. Sheet varkesh_vents.png. Where a stack was a hull's highest point its box is now lower.
Every pod rides a pallet larger than the socket's cradle, so a fitted pod always hides its socket.
Freehold drone, first pass (tools/previews/freehold_drone.py, sheet freehold_drone.png): the Rowel Drone, a
stubby round pod with the drive collar, a sensor eye in place of a canopy, forward blades, a chin prong and gun; the size of
the powers' drones. Not in the model pack or the game yet.
AI corvettes fly preset fits by role (Escort, Raider, Assault...) in fleets and garrisons. Build order: designs per line and
pod sheet for review; hull, sockets, yard fitting and module economy; modules in batches; AI fits, dev menu, manual, a story step.

**Corvette designs APPROVED by the user, 29 Nov 2026:** Egret (Halcyon), Mastiff (Varkesh), Chancel (Ostrova), Yeoman (Freehold),
Brigand (Unbound, assigned config), Matron (Brood, assigned config), the eleven shared pods, and the Freehold Rowel Drone
(tools/previews/corvette.py, freehold_drone.py; sheets corvettes.png, corvette_pods.png,
freehold_drone.png). Next: build them into the game.

## Corvette modules: the full spec (decided with the user, 29 Nov 2026; built 29 Nov 2026)
**The corvette** (every line, before small line differences): hull ~600, speed .75, turn 1.0, hold 40 t, radius ~53 (40 +20% then +10%, user 29 Nov 2026), twin
forward guns (lasers on the Freehold line), no rack; one pilot seat plus one seat per Weapons or Payload Bay; ~20,000 cr; from
Pilot level 8. Sold at the powers' shipyards, freeports and a player's own station (Orbital Shipyard); the Brigand only at
Scrapheart Haven. Escorts are never sold to pilots.
**Travel: gates only, no jump drive** (user, 29 Nov 2026: "Corvettes have to use gates and do not get to jump. Sounds right to
me."). A corvette moves between systems as a fighter does, through the jump gates with the gate countdown; it has no drive of
its own to spin up and jump, as escorts, destroyers and carriers do. The Engine Booster's "faster jump" is a 30% shorter gate
countdown, nothing more. The Intel Suite's recon drones make one jump to a neighbouring system on their own; the corvette stays.
A corvette on autopilot while its pilot is out in a berthed ship follows that pilot through the gates.
**Modules** are a new item category, **Corvette Parts** (market group, fabrication tab, company filter); they fit only corvette
sockets and nothing else fits a socket. **No grades**: each module is one fixed item. Mass: each point costs ~3% of speed,
turn and boost. Two of a kind may stack; at most one Intel Suite and one Stealth Suite per ship.
**Seats and crew:** every seat is always crewed. A player who takes a seat displaces its AI gunner, who fades into the
background and resumes the seat when the player leaves. No wages for AI crew. Any crew member, the pilot included, can leave
their seat and walk to the central console (it runs the Hangar, Tender, Intel drones and claim, and the Prospector scan); with
the pilot out of the seat the AI autopilot flies the corvette. A **Hold Fire** control (console and key) stops every launch
and all AI fire aboard.
1. **Weapons Bay** (mass 2, ~3,500 cr, a seat): Cannon turret (kinetic, ammunition), Laser turret (energy), or Point Defence
   (choose a fast machine gun or a fast laser; 600 m; shoots missiles and torpedoes first). Each turret keeps to its own arc.
2. **Payload Bay** (mass 2, ~3,000 cr, a seat): a magazine loaded at any dock: 4 torpedoes, 10 missiles or 6 swarm volleys
   (no mines). Fired by its crew or AI gunner, never by the pilot from the helm.
3. **Hangar Bay** (mass 3, ~5,000 cr): two berths, each 2 drones (the line's drone, rebuilt at docks) or 1 fighter: a guest's
   fighter (docks, rides, is serviced), a hired wingman (hired separately: you choose the ship they fly; not included with
   the bay), or one of your own ships transferred into a berth, dormant until you leave your seat to fly it (the AI flies the
   corvette meanwhile). Commands: launch, recall, attack my target, guard.
4. **Tender Bay** (mass 2): stores of Repair Stock and Munitions bought at docks (real goods); within 400 m it repairs hull,
   rearms, recharges shields and restores energy; faster for fighters berthed in a Hangar Bay aboard. Free between players;
   neutral ships (traders, freelancers) can be serviced for a fee. AI services the most damaged friend when nobody directs it.
5. **Troop Bay** (mass 3): 3 marine companies per bay (recruited at stations), +25% assault strength each; the AI handles the
   landing (as F today) once in range. A declared faction may capture and keep a crippled capital ship, up to its limits
   (1 carrier, 2 destroyers, 3 escorts); otherwise prize-and-scuttle.
6. **Cargo Bay** (mass 2, ~2,000 cr): +80 t per bay (three bays: 280 t, more than a Heavy Hauler).
7. **Smuggling Bay** (mass 2, ~4,500 cr): a 30 t hidden hold that gate scans miss ~70% of the time (each bay rolls); looks
   like a Cargo Bay; sold only at Scrapheart Haven and freeport black markets.
8. **Intel Suite** (mass 2, ~8,000 cr, one per ship): long-range radar; reveals cloaked ships within 3 km and hidden Lairs in
   the system; intercepts enemy fleet movement; scans every station and depot market in the system (prices and stock); a
   reusable claim marker (hold ~8 s in an unclaimed or breached outpost's ring; claims for your sworn power, else your declared
   faction, else your intel power; a cooldown between claims; pays like a Control Marker); two recon drones (one jump to a
   neighbouring system, ~90 s on station feeding live intel incl. markets and Lairs, ~2 min recharge, can be shot down, rebuilt
   at docks). Its findings reach a power ONLY through an intel job that asks for them (no new intel product).
9. **Stealth Suite** (mass 1, ~7,000 cr, one per ship, freeports and Scrapheart only): K cloaks; hidden beyond 900 m (about
   1,500 m with a Troop Bay fitted); no shields while hidden; breaks on being hit, firing (you or the AI crew), any fighter
   interaction (launch, recovery, a guest docking), boosting or a landing; drains the reactor (~2 minutes from full); seen by an
   Intel Suite within 3 km. Works with every other module. Every cloaked ship (the Wraith too) slips through gates unscanned.
10. **Engine Booster** (mass 0, ~3,000 cr): +20% speed, +25% boost, +15% turn, and faster jump charging; two give ~+35%.
11. **Prospector** (mass 1, ~4,000 cr): a scan started from the console finds the system's gas bands and planet extraction
   sites (contents, grade, rough yield), not ruins (the Scout's job); results are private, shared only through an intel job.
**Capital ships:** every side keeps at most 1 carrier, 2 destroyers, 3 escorts (built). Escorts, destroyers and carriers are
a declared faction's right, laid down at a station with an Orbital Shipyard (escort station level 3, destroyer 4, carrier 5);
company stations lose capital builds (to build).
**Jobs to add when the corvettes are ready** (user, 29 Nov 2026): Intel: Market report (scan a system's markets), Neighbour
recon (scout a named system's fleets), Lair hunt (find hidden Lairs), Extraction survey (a planet's extraction sites); Fight:
Capture contract (board and take a crippled capital), Troop landing (companies ashore at a drop zone), Faction orders
(command orders posted by a declared faction); Haul: Roadside assistance (a stranded trader asks a Tender for repair); and
the Story's gold timed jobs (Phase 2).
**Dev menu (Ctrl+Alt+D) for corvettes** (user, 29 Nov 2026): spawn enemy and friendly corvettes of any line (the Brigand and
Matron too), choosing the three modules for each (Weapons variants, Payload loads, Hangar contents...), fully armed and
loaded; and fly one yourself with a chosen fit. Built with the hull (stage 1-2), so every later stage can be tested at once.

### The Armour Bay: a thirteenth corvette module (the user, 9 Dec 2026; built 9 Dec 2026)
The user: "Create a new module for the Corvette that improves the armor hull and shield." Starting values, open to tuning:
- **Armour Bay** (`cv_armour`, mass 3, a Corvette Part like the others): +25% hull, +25% shield capacity, and 4 points of
  damage reduction on hull hits (hull damage taken x0.96). No seat, no console use. Stacks like Cargo Bays (two of a kind may
  stack): each bay adds the same again. Mass 3 costs about 9% of speed per bay, like a Hangar or Troop Bay.
- **Numbers on a grade-1 Halcyon Egret** (bare: 1,164 hull, 710 shield, 160 m/s): one bay 1,455 hull, 887 shield, 4% less hull
  damage, 146 m/s; two 1,746 / 1,064 / 8% / 131 m/s; three 2,037 / 1,242 / 12% / 117 m/s. Three bays stay under an escort's
  2,522 hull and 1,656 shield (a corvette does other hulls' roles slightly worse, never better), and a triple-armoured corvette
  has no Weapons or Payload Bay, only the pilot's forward guns.
- **Recipe:** 6 Alloy Plate, 1 Lattice, 1 Coil (base value about 405 cr, beside the Weapons Bay's 356 and the Stealth
  Suite's 484). Fabricated at any dock and stocked now and then by the powers' home stations and the freeports, like the
  other modules (no exception to the economy rule: built from their own stores).
- **No grades** (corvette modules have none; the persistent copy's slot points don't apply to sockets).
- **Its pod** (`cvp_armour`, 9 Dec 2026, the user: "Do both"): a squat citadel of stepped chamfered armour slabs, lapped skirt
  plates down the flanks, a sloped glacis fore and aft, the company band, and a glowing shield-projector dome on the roof with
  four emitter studs. Lower than the Troop and Cargo Bays. Preview: `tools/previews/armour_bay_sheet.py`; in game:
  `tools/previews/armourbay_game.py`. mdlcheck clean.
- **The other twelve pods restyled to match** (the user, 9 Dec 2026: "Looks good, have Fable graphically update the other modules
  to match"): chamfered stepped slabs, lapped skirts with bolt heads, sloped glacis with a company panel, the company band and
  small glow lamps, each pod keeping its own silhouette (the Smuggling Bay still looks like the Cargo Bay; the Stealth Suite
  stays a bare faceted wedge). Footprints and the Hangar's roof door unchanged. Sheets: `tools/previews/modpods_sheet.py`,
  `tools/previews/modpods_game.py`.
- Test: `tools/tests/cvarmour.py` (fabricate, fit three, stats, pod, an AI corvette with the fit, ledger exact).

### Pay by activity and risk (decided and built, 29 Nov 2026)
The user: "Early hauling should be just under mining. Mid game mining and hauling should be about equal, late game hauling
should clearly be more profitable than mining." ... combat "is the most fun activity so we need to incentivize the other two
over it in credits per hour ... combat needs to close the gap but be less than the other three. Hauling needs to be a bit
better once you get that medium hauler ... Mining should be our average baseline economic activity." ... "Corvette jobs could
include combat jobs. Those would be the highest. Reduce the payout on the jobs with lower risk." ... "The higher the risk the
better the pay. For example a deep band scan in a gas giant should pay way more than a common band scan." ... "Hauling across
deep space is more risk than mining close to home. Mining in deep space or for black market materials is higher risk." On
hauling: "Both" (freight contracts and a lighter market retune). Targets agreed: deep work about 1.6 times its safe version.
- **Measuring:** `tools/income/income.py` (mining and hauling in live galaxies: real ore cut, real buys and sells through the
  dock in the right hull, the galaxy advanced by measured flight times; several galaxies averaged) and
  `tools/income/combat.py` (the pilot's hull against a war-zone mix in the game's own world update; a pilot loses 40% of the
  fights the AI hunter loses and breaks off rather than dying; repairs and a lost ship every two hours charged).
- **Measured, thousand cr an hour (Light grade 1 / Medium grade 2 / Heavy grade 3 / Heavy grade 5):** safe mining 16 / 22 /
  27 / 28 (the baseline); deep mining 22 / 36 / 46 / 51; safe hauling 13 / 29 / 36 / 42; deep hauling 28 / 48 / 41 / 61;
  combat 12 / 18 / 20 / 23. Before: safe hauling 1 to 3, deep mining 2.5 to 3 times safe, combat about 5 to 7.
- **Mining:** rare ores are hard: the pilot's mining laser cuts Xenocrystal at .35 and Aurorite and Nullite at .3 the rate.
- **Hauling:** Freight jobs (Haul on the Jobs board): a power's (or the Compact's) real goods carried to another of its stations,
  what the destination is short of and the origin can spare, paid per jump (24 × t^0.8 a jump, loads over 100 t counting as
  their square root), 1.6 times through deep or contested space; can't be sold; several at once; dropped only at the origin.
  The Light and Medium Haulers' market fees and price impact are lower (courier .025 and .85, freighter .01 and .45).
- **Combat:** bounties pay 2.2 times (kill payouts only); claim jobs a quarter more (1,800 to 3,300 cr).
- **Corvette tasks by risk:** low-risk tasks (market report, recon, survey, ore delivery, Lair hunt, roadside) about 35k an
  hour with the completion bonus; combat tasks (capture 8,000, troop landing 1,600 a company, faction orders 3,300, a held
  outpost's claim 3,400, and the new Strike: destroy five of an enemy's ships in a system it holds, 5,400, Weapons Bay) about
  60k; jobs with any combat task show as Combat contracts. Estimated from task times, not yet measured in play.
- **Survey data by risk:** gas wells pay by band (upper 450, middle 1,125, deep 2,250 cr), and any site in deep or contested
  space 1.6 times more.
- **Found and fixed while measuring:** freight that dumped a full hold of the origin's most plentiful goods into a small depot
  crashed its price, and the hauler could buy it back and sell it at the core; consignments now carry only what the
  destination is short of.
- **Black-market runs and intel work (user, 29 Nov 2026):** measured first: black-market runs about 5k cr an hour (expected
  value after the catch chance; a fixed 6 to 16 units whatever the hold), steady intel work about 5k, and a survey sweep of
  every planet sold to all three powers about 160k an hour while it lasted. The user: black-market runs "~3x safe hauling";
  intel "Steady below mining", the sweep capped. Built:
  - Black-market runs are sized to your hold when you take them (as much of the goods as the fixer's freeport holds) and pay
    5.2 × t^1.4 a jump over the chance of getting through: about 39, 64 and 102k cr an hour in the Light, Medium and Heavy
    Hauler (the fixers' stocks cap a run at about 40, 55 and 85 t). This puts the Heavy Hauler's black-market work above
    corvette combat tasks (about 60k).
  - Steady intel work about 14k cr an hour, just under combat: beacon flips 250 cr (was 60), their residual 12 cr a minute
    (4), beacon missions 250 (80), anomaly finds 450 (120), limpet bounties 1,500 on a carrier and 900 on an escort (500,
    300), a Seeder spotted 700 (250).
  - Survey data: 200 cr a deposit and 250 a well (upper band; middle ×2, deep ×3.5), ×1.6 in deep or contested space, in
    full only to the first power to buy a site and a quarter to the others: a sweep of every planet now comes to about 31k cr
    an hour while it lasts.

## Where pilot pay comes from (29 Nov 2026)
User: "Planet colonies earn powers incomes. Fees, upkeeps, pricier ships also feed treasuries. Increase starting treasuries if
both of those are not enough." Black-market funding: "The buyer pays."
- Colony tax is new money (`coMint`, ledger counts it as minted): CO.tax 1200 per 1,000 people an hour (Town ~18k/h, City
  ~60k/h, Metropolis ~170k/h), paid to the owner. Trade-role tax mints the same way. About 70k/h galaxy-wide at the start.
- Hulls cost 2.5× (`HULL_K`); the corvette 50,000 cr.
- Powers start with 500k (was 250k); old saves get the extra 250k once (`S.payV`).
- Black-market runs and corvette smuggling legs are paid by the destination power's treasury; the Compact (the fixer) takes
  a tenth on top from that power (`BM_CUT`).
- tools/income/cashflow.py, 8 h, pilots spending 30% back (SPEND=.3): 1 to 4 mixed pilots paid in full, faction treasuries
  ~330–640k at hour 8; 1 black-market corvette paid in full (buyers ~310–365k). 4 smugglers drain the buyers in ~4 h
  (34% unpaid), which is the market running dry, not a bug. Corporations fall from 96k to ~10–35k in the first two hours
  in every scenario, pilots or not, and hold there: they live on their trade and aren't touched by pilot pay.

## Brood retune and galaxy outcomes (30 Nov 2026)
The economy changes of 29 Nov had lifted the Brood from about 13% of galaxies to about 40%: two bugs (a cancelled merchant
run teleported its cargo to its power; worn parts fed the Brood's surge), then a stalemate (dearer parts and hulls leave the
independents less productive, so no power breaks away). User: "we overtuned the brood. Reduce grazing and surges until they
are down to at least 20%." Grazing 0.35x (BR0.brGraze), surge bar 60,000 -> 300,000, surge wave 2.2x -> 1.4x. 100 galaxies
(tools/fastsim_diag.py): Varkesh 38%, Halcyon 24%, Ostrova 23%, Brood 15%; median win 7.2 h, 90% within 19.8 h, none undecided.

## Varkesh brought in line (30 Nov 2026)
After the Brood retune Varkesh won 38% of galaxies (Halcyon 24, Ostrova 23). The balance lever is the powers' perks (3 Nov);
Varkesh's Dominion hulls count in battles nobody watches through `FACTIONS.varkesh.tough`. 100 galaxies each: 1.06 gave
Varkesh 33%, Halcyon 24, Ostrova 23, Brood 18; 1.0 gave Ostrova 31%, Varkesh 27, Halcyon 22, Brood 17, none 3. User: "Go
with 1.0". Varkesh's perk now shows only in fights you're in (hull +25%, self-repair), not in off-screen battles.

## Varkesh hull +25% -> +12% (30 Nov 2026)
User: "Reduce Varkesh back down to 12% hull." Live (300 fights each, tools/calib_fights.py): Varkesh against perk-less ships
58% (was 59%), its trait alone 58% (was 64%), against Halcyon 60% (was 64%), against Ostrova 62% (was 60%), the Brood
against Varkesh 51% (was 56%). 100 galaxies: Halcyon 31%, Varkesh 28%, Ostrova 24%, Brood 15%, none 2%; median 6.6 h.

## Perks rebalanced: traits only, designs at baseline (30 Nov 2026)
User: "Halcyon Shields +12 -12 hull, Varkesh +12 Hull -12 Reactor, Ostrava +12 reactor -12 shields", "faction powers stats across
light medium and heavy should not vary outside of their faction stats and parts", then (option 3) Ostrova's strength swapped
from reactor to weapons. Designs keep their model, name and parts (weapon slots, utilities); their stat multipliers are gone.
Bug fixed: a class with a design was built without its faction's trait (shipStatsBase called with fac=null), so the traits never
reached interceptors, strikers or heavies. New trait key `dmg` (weapons) on the powers' base stats.
Live, 400 fights each (tools/calib_fights.py, 4 v 4 tier 2): against perk-less ships Halcyon 49%, Varkesh 51%, Ostrova 47%
(control 48%); Varkesh v Halcyon 54%, Ostrova v Halcyon 56%, Varkesh v Ostrova 52%; Brood v Halcyon 49%, v Varkesh 42%, v Ostrova 51%.
Ostrova at reactor +12% (before the swap): 45% against perk-less ships, lost 55% to Halcyon and 58% to Varkesh.

## Shields +10% for every ship (30 Nov 2026)
User: "Can we globally strengthen shields by a small margin?" `SHK.k` 1.1 (01_core.js, every ship's shield capacity). Live, 400
fights each: against perk-less ships Halcyon 45%, Varkesh 52%, Ostrova 51% (control 49%); Varkesh v Halcyon 54%, Halcyon v
Ostrova 49% (was 44%), Varkesh v Ostrova 50% (was 52%); Brood v Halcyon 41%, v Varkesh 42%, v Ostrova 48%.

## Halcyon's Charter dividend (30 Nov 2026)
User: "give Halcyon aligned players a credit bonus". A pilot sworn to Halcyon earns 5% more on every credit paid to it by a
power, the Compact, the pirates or a maker (jobs, bounties, contracts, sales), paid from Halcyon's treasury (HAL_DIV,
385_allegiance.js); its own company's payments don't count. Offsets Halcyon's ships being the slightly weaker line live
(Varkesh beats Halcyon 54%).

## Trade Charter halved; Unbound scavenged ships (30 Nov 2026)
Halcyon's Trade Charter at half rate (BAL.halProsp .005 -> .0025, halImp .0025 -> .00125). 150 galaxies on the build with
every change of 30 Nov (traits only, shields +10%, Ostrova weapons, halved Charter): Ostrova 34%, Varkesh 23%, Brood 22%,
Halcyon 19%, none 1%; median 7.2 h, 90% by 22.3 h.
User: "The unbound. Each ship when built gets a random +12% strength and random -12% weakness ... scavenged together ships."
unbScav (514_unbjoin.js): one strength and one different weakness from hull, shields, reactor, weapons, speed, agility,
kept through refits (docFit). Live, 400 fights: the Unbound still win 4% against perk-less ships (was 3%): their scrap hulls,
not their perks, make them weak.

## RULE: off-screen battles come only from live combat (30 Nov 2026)
User: "Off-screen battles are not allowed to simulate EVER NOT EVER ALLOWED to simulate without the LIVE combat simulations."
An off-screen battle may only be resolved by numbers measured in live combat simulations (tools/calib_fights.py,
tools/calib_siege.py; the combat design doc, claude.ai artifact 6a37a7d1-8f35-45d1-aef5-3991e79b758b). Every off-screen
formula is fitted to and checked against those live means; a fight type with no live measurement can't be resolved off-screen
until it has one. Galaxy simulations (fastsim) that resolve battles with an uncalibrated formula are not evidence for balance
changes. Changes tuned on such galaxy runs so far: Brood grazing/surges (30 Nov), Varkesh tough 1.12 -> 1.0, Trade Charter halved.

## Trade Charter 62.5% (30 Nov 2026)
User: "Increase the trade charter by 25% of the 50": halProsp .003125, halImp .0015625 (62.5% of the original .005/.0025).
Not tested in galaxy runs (off-screen battles are uncalibrated; see the rule above).

## VOID: every galaxy win rate and game length above (30 Nov 2026)
User: "I want a real live combat simulated galaxy ... without this everything else was trash, please delete or forget it."
Every galaxy figure recorded before this note (win percentages, Brood share, median game length, from tools/fastsim.py and
fastsim_diag.py) came from battles resolved by uncalibrated off-screen formulas and is void. Don't cite them. The live fight
and siege measurements (calib_fights.py, calib_siege.py) stand. Replacement: galaxies where every battle is fought live.
User (same day): "You can use the formulas derived from the live combat in your simulations after we complete the live
simulations, but they should never revert to the previous formula." The old resolvers (resolveAbstract, resolveSiege, loseInv
losses, raidOdds, prwSkirmishes, resolveCapHit token rolls) are to be deleted once the fitted model replaces them.

## Balance to the baselines (overnight 30 Nov - 1 Dec 2026)
The user set baselines for every area of combat (combat design doc, "Baselines" table) and asked for the game to be tuned
to them overnight, then a galaxy run for winner shares. Live fights only; levers in `src/js/613_bal3.js` plus:
- Torpedoes: no damage to fighters (TORP_SMALL 0, user); per-class multipliers TORP_VS escort 45, destroyer 3, carrier 11
  (were 5/4/4); escorts' own torpedoes x25 on escorts, x0.6 on destroyers; carrier wing torpedoes x1.75. TORP_K (base, which the
  Lancebreaker follows) stays 1; stations', outposts' and works' torpedo damage unchanged.
- Destroyers: 4 point-defence guns (others 6), 25% wider spread (user). Escorts: 70% hull, PD shot x0.85.
- Carriers: wing bombers carry 3 torpedoes and, on a hunt, go for hostile capitals first; a carrier closes on a hostile
  capital within 6 km (reverted 1 Dec 2026, user: carriers are distance fighters and should not close; their wings do the
  fighting). Carriers have no lance (BAL3.lance unused).
- Part grades: one kit at every grade (the tier-1 kit's missing missile made a grade worth 78-85%); MK_LV .07/.15/.28/.41.
- Bombers' guns x0.35, Heavy Bombers' x0.3 (no better than a Light Fighter against fighters).
- Perks: weakness 3% (user: shrink the weakness first), strength Halcyon 25%, Varkesh 20%, Ostrova 12%. Declared factions
  take the same 3% weakness (FH.kd).
- Brood: every ship x0.9 hull and shields; the Leviathan x1.2 on top. Unbound hulls x1.75 guns and hull. Merchants x0.6 hull.
- Capital station: hull 15170, shields 5945, guns x2.52 (were 8200, 4100, 1.8).
- Boarding per company: escort 22%, destroyer 15%, carrier 10% (user).
- tools/nodegame.js, simfast.js, galaxyfast.js: the game in Node with no browser (verified against Chromium on 7 matchups at
  400 fights each), all cores, early stop, per-build cache. About 6x faster per fight.
Not reached: destroyer v escort (destroyer still wins every time; baseline 75%), escort v escort resolves only about 60% of the
time in 400 s (baseline: a coin flip in 2-3 min), a lone raider catches a freighter 5-18% (baseline 33%), the Unbound 1 on 1 about
7-13%, freeports (nothing takes one), danger to lone ships (needs the systems' populations changed, not touched), corvettes
(never measured).

### Directions after the overnight run (user, 1 Dec 2026)
- Carriers are distance fighters and do not close on capitals (reverted); their wing bombers carry torpedoes and hunt.
- Destroyer main cannon slower (cooldown 6 s, was 4); escort torpedo reload 8 s (was 12); the x0.6 cut on escort torpedoes
  against destroyers is removed. (Why escorts could never win: about 290 a hit against about 6,200 hull and shields, 10 shots
  a minute at best, dead in about 60 s.)
- The Unbound build up to 3 forward lairs (616_unblairs.js) at least 3 jumps from the Wrack, where hostile convoy
  routes pass, paid from their stores (LAIR.cost); each launches raids and prowls with the haven's reach. No model in open space
  yet and nothing attacks them: open question.
- Constructor parties fly with four fighters, weighted to Medium and Heavy (was three patrol picks).
- Capital ships come late: every side's first launch from hour 3 (CAP_GATE 10800, was minute 45 with the Brood and the
  Unbound exempt).
- Bombers are built for a purpose: offensives against outposts carry none (stations still half bombers), and depot hangars
  hold fighters only.
None of these has been measured yet; every live result before them is out of date for the classes they touch.
- (1 Dec 2026, user) Lairs are the in-game answer to the Unbound spreading from the Wrack (rather than placing Unbound in the
  shipping lanes at random, which the user doesn't want unless lairs fail). Each lair now tries for its own raid (1% a check)
  or prowl (2%), and each raises the Unbound's cap on parties out at once by 2. Bombers keep striking depots (half of every
  offensive on a station, depots included).
- (1 Dec 2026, user) Torpedoes 15% faster (speed 506, was 440; acceleration with it). The powers keep the Brood in check:
  once the Brood holds 8 systems, or more than the planning power, Brood targets weigh x4 in its offensive picks and other
  powers' x0.4 (BROOD_CHECK, 04_strategy.js). A power's new depot goes in with a level-1 fighter hangar; the construction
  party carries the hangar's materials (DEV.hangar[0]) when the stores have them, and they go into the depot's fort.
  (Galaxy logs before this: the Brood built 15 and razed 14 power depots a galaxy; each power razed under 2 Brood stations
  while capturing 5-7 depots from the other powers.)
- (1 Dec 2026, user) Escorts get a main battery (DST.esc: 300 a shot, 1 s charge, 6 s cooldown; half the destroyer cannon), on
  top of their torpedoes and point defence. More Unbound patrols in deep space: prowl rate .04 (was .02), up to 8 out (was 5),
  deep systems weigh 6 in their pick (was 3), and each lair tries for a prowl at 4% a check (was 2%).
- (1 Dec 2026, user) Escort main battery removed again: it is the fallback if faster torpedoes don't fix escorts against destroyers.
- (1 Dec 2026, user) Scout before you strike (619_intel.js): a side attacks only on intel no older than 15 minutes
  (sensors: covOf; the Brood: its space and neighbours, its swarms, its own scout; completed recon orders). Without it the powers
  post a recon order on the jobs board (at most 2 at a time) and send a scout; the Brood sends its scout. With it, planOffensive
  sizes the strike by the live-fitted model to an expected 65% win, from 4 up to 10 ships (the Brood up to 16), and passes the
  target over for the next if it can't field that. Fighters are always at least half of a strike (offensives, campaign moves,
  hunter groups; was up to 60% bombers), bombers only against stations. (Why: 129 logged power attacks on Brood depots averaged
  4.6 ships, mostly bombers, into about 3.6 docked Brood fighters, and won 18%.)

### Depots measured by level; the Brood depot its own key; every strike scouted and sized (1 Dec 2026)
- Live depot fights at levels 1-4 with full garrison and hangar bays (tools/calib_jobs/dep_lv.json, the siege harness now
  takes a level / garrison / bays option and records the defenders as the model sees them). A power's level-1 depot falls to
  6 fighters and bombers every time; from level 2 it beats strikes of up to 14 outright, even with no garrison (hull ~98%
  left). A forward depot falls at once. A Brood depot (levels 1-3) falls to 8 power ships 93-100% of the time, to 4 never.
- The fitted model now has the depot by level and the Brood depot (bdepot) as its own key; drift 224 of 236 within tolerance.
- Campaign strikes and the Brood surge now go by the intel rule: a fresh look first (campaign waits up to 10 min for one),
  then the smallest winning group; a target none can win is dropped for another.
- Destroyer point defence back to normal accuracy (4 guns kept) now torpedoes are faster.

### Planetfall: the hotel room (1 Dec 2026)
The user: "On planets. Add a 'Hotel room' choice when docked on a planet dock. If someone chooses that for 100cr they get to go relax in a hotel room." Built the way the bridges are (`607_hotel.js`, after the bridge modules).
- **Where:** docked at any pad of a colony, the Overview carries a card, **Hotel room · 100 cr**. It is refused with a note if you hold less than 100 cr.
- **The fee:** 100 cr, once per stay, by `transfer()` from the pilot to the colony's owner (the Freeport Compact at a colony of your own). Counted credits; `ledger()` is unchanged by a stay.
- **The room** hangs in a tower beside the pad you docked at (112 m off, 62 m up, moved clear of any building), its glass corner turned to the colony's centre. It is drawn in two passes: the world as always with the camera in the room, then depth is cleared and the room is drawn with a 7 cm near plane, relative to the camera in double precision. So the view through the glass is the game's own surface: the colony's mesh and skylanes, the sky at the planet's real hour, the fog of a real storm.
- **What the hotel adds outside:** the pad's apron (light masts, fuel tanks, containers, approach lights, service carts, parked craft), your own ship on the pad, red warning beacons on the roofs within 1.5 km, about thirty detailed craft (an air taxi on four fans, a cargo lifter with a slung container, a sky yacht) on lanes past both glass walls, on loops round the tower and working the pad, and the storm itself: rain in a cyclone, blown dust, snow in a whiteout, drifting spores, lightning bolts over a gas giant.
- **Two plans,** picked by a hash of the planet and the colony's name, so a colony always has the same room, each in five finishes by world type: the **Corner Suite** (two full storeys, a fire bowl under a hung hood, stairs along the back wall) and the **Gallery Loft** (a mezzanine bedroom over a double-height window wall, a hearth in a stone wall two storeys high).
- **In every room:** glass along two whole walls on both storeys, with a terrace outside; a trophy wall (one place for each Pilot achievement, and each Unbound Deed for a pirate: a bronze, silver or gold trophy by the achievement's own tier, a Legendary one gold with a jewel, an empty plate for one not yet earned; look or point at one for its name); a sectional by the fire (E sits, E stands); a table with a console (E: the company screen, or the dock's news report); stairs to the one bedroom, with a bed, a stove, your ship turning over a projector plinth (the game's own mesh) and a status board of its real hull, shield, energy and hold; the door (E: back to the dock).
- **The bed:** E lies down. In a single-player galaxy the clock runs 4 times faster (`step()` is run four times a frame, so the strategy, the events and every live world stay in step, nothing is skipped). Heat cools 3 times faster per game second: customs heat (`SM.cool`) and the Unbound's (`UNB_HEAT.cool`).
- **Saves and multiplayer:** you stay docked (`'col'`) throughout and nothing of the room is in `S` or `W`, so the world runs as at any dock and a save made in the room loads at the dock. Multiplayer: the room is local to the screen; guests can't dock at colonies, so only the host can take one, and the bed's clock does not run fast in a shared galaxy (its heat bonus still applies).
- **Not done:** no touch or controller walking (keyboard and mouse only); no story objective yet in The Silent Gates.

### 2 Dec 2026: Brood back near 20%; economy and perks
- Unbound toll target: 2% of convoys (user; was 20%). Any frontier world, a power's home frontier included, is fair game for
  Unbound raids; only the powers' cores and the hive stay off limits (PIR_OK0).
- Brood on its biomass economy (625_biomass.js): depletion, colony grazing, a biomass build clock, a 5000 t store
  with rot; upkeep 4.5 t a system as a steady tax (starvation dropped as a goal: at 0 upkeep the Brood won 59%, at 35 it won 0%).
- Containment: Brood check at 7, Containment Accord at 8 (off below 6). 100 galaxies: Brood 18%, Halcyon 33%, Ostrova 25%,
  Varkesh 20%.
- Reseed 50/50: half a wreck's raw ore stays where it fell, half heads for the nearest capital (not the hive) and reseeds
  outward. Ore fields: copper 1.5x, iridium, iron and xenocrystal 1.2x (natural rock, applied once).
- Economic perks: Varkesh Deep Drills (its mining sites +20%), Ostrova Patient Research (one grade beyond its forges from 90
  min); Halcyon keeps its Trade Charter. Player-faction economic perks agreed (to build): Lean Workshops (all fabrication 10%
  less ore), Salvage Rights, Convoy Guild, Colonial Charter, Market Makers, Shipwright Guild, Gas Harvesters, Crew Academy;
  one pick, permanent, chosen with the brand trait.

### Project reserves, funded projects and supply contracts (2 Dec 2026)
- A power wanting a shipyard, carrier, destroyer, escort or station works (in that order) takes it on as its project. Every
  minute what its warehouse holds above 15 minutes of normal operations (its running spend on finished goods) moves into the
  project, off the market (ledger line Projects); the progress is the funded share of its value; at 100% it is laid down. Until
  then the power is in saving mode and each of its stations and depots works one extra miner. The yards and devTick no longer
  start a power's projects from its warehouse (628_reserve.js).
- Supply contracts: for the raw ore its shortfall is made of, a power posts orders (delivered to any of its docks, paid from its
  treasury). Price by supply and demand: base value x (1 + how short, + 10% per 10 min unfilled), up to 2.5x. Independents mine
  them, the player delivers, freeports sell into them from their shelves when the price beats their own.
- A declared player faction can queue capitals, buildings and station works at its stations; the queue is funded in order from
  that station's store, orders go up for the missing parts, and a funded project is laid down there. Station works now sit on
  the station screen with buildings and capital ships, with the queue and progress bars.

### Docking bays (Planetfall, 2 Dec 2026)
The user: "Graphics work on docking bays. Should be glowing transparent blueish doors that allow you to see the internal hangar bay slightly as you approach. These would apply to stations, carriers, the corvette module, destroyers, escorts (they allow players to dock). The ships disappear once 'docked' and they launch from the same bay when they depart."
- `src/js/643_bays.js`, presentation only. A bay at every docking port of a station, depot or outpost (seated on the drawn model's arm tip), two bow bays on each carrier (the models' own `bay` points), a belly bay on each escort and destroyer, one on the Ravager, membranes on the Brood's capitals, and one on each Hangar Bay pod of a corvette.
- Each bay: a collar on the hull, a translucent field across a recessed mouth (ripple, shimmer, bright rim; it thins with distance and angle), and a lit hangar behind it drawn only through the mouth (a stencil portal: the WebGL context now asks for a stencil buffer; without one the field is drawn opaque with no hangar). A fighter of the line is parked on the deck.
- Looks: Halcyon rounded and pale with teal light; Varkesh a chamfered armoured jaw with amber lamps; Ostrova a pointed arch with a halo ring and crystal pylons; the Unbound a patched scrap frame with a flickering field; freeports and the Freehold a plain work bay; the Brood a veined membrane in a fleshy rim, no field.
- Flows (state and timing unchanged): docking at a port ends inside the bay and undocking starts inside it; a capital ship's berth is its bay (no ship stays clamped to the hull; leaving the bridge flies out of the same bay); a carrier's craft launch from the bow bays in turn and landing craft are drawn flying in; AI ships removed beside a dock are drawn flying into the nearest bay, and AI ships that appear beside a dock in the viewed system start in its nearest bay; a corvette's drones, your own fighter and a guest use its hangar.
- Previews: `tools/previews/bays_game.py` writes `tools/previews/bays/*.png`.

### Carriers built round their hangars; the bay mouths are the docking points (2 Dec 2026)
The user: "the carriers probably don't need the decks anymore so we can rework their graphics." Then, the same day: "On the corvettes the hangar module should be facing outward as if in top of the module."; "Varkesh destroyer has two annihilation cannons remove one. Ostrava annihilator should be the large crystal the arms are holding. And the batteries should either all be on pylons or all on hull." ("The pylon hull comment was just for ostrava."); "Halcyon destroyer hangar bay opening move to the back and ostrava destroyer move to the bottom."; "These are the docking points for ships to land on these vessels and stations." Graphics and where docking happens only: no damage, timing, cost or permission changes.
- **Carriers** (no flight deck, no deck spots; `bayat()` in the builders records each bay mouth as the model's `bay` points, `BAY.car` in `643_bays.js` gives each mouth's facing; launches and landings take the bays in turn):
  - (Revised the same day; the user: "Carriers are too bulky on top and the halcyon looks dumb with a point sticking out." The hangars are inside the hull and along the flanks; nothing stands tall where the deck lay.)
  - Halcyon Sovereign: a low fairing with roof lights in the hull's own line where the deck lay, a hangar gallery down each flank running aft into its engine boom, four bays in a row across the bow (two in a clean rounded bow plate, one at the head of each gallery; no beak), the bridge on the centreline.
  - Varkesh Bastille: a low armoured spine with heat sinks on the roof; the blunt bow is a gatehouse of three gates side by side under one brow, piers between them.
  - Ostrova Cathedral: a low pitched crystal roof with rafters and flying buttresses; a west front with two arched portals under a small prow spire and corner pinnacles; a low transept on each flank with a portal in its gable end (four bays).
  - Brood Hive Ship: a brood gallery down each flank with three birthing wombs (six membranes), tusks round each; the bone arches root above the galleries.
  - Unbound Ravager: a salvaged hangar hull under the keel, cut open forward into a jaw under the prow (one bay) and through its belly aft (a drop bay).
  - Freehold Homestead: the wedge's back plated over with a low roof and roof lights where the deck lay; its two bays are the side hulls' hangar mouths, as before.
- **Corvette Hangar Bay module:** the pod's door is its roof, opening away from the hull along its socket's own way out (`BAY.pod`; pod model `cvp_hangar`).
- **Destroyers:** the Ironclad carries one giant gun (a magazine house where the second stood); the Prism's held crystal is its Annihilator (the shot already left its tip; the charge now glows in the crystal, `mgChargeDraw`); the Prism's three batteries ride its three spars; the Peregrine's bay is a hangar block under the stern opening aft, the Prism's a gondola under the keel spar opening downward. The Ostrova Lantern's two batteries were both on the hull already. Batteries moved clear of bays: the Ravager's third (it stood before the jaw) and the Gullet's ventral cannon (it stood on the belly membrane's rim).
- **Docking goes by the bay mouth** (`646_baydock.js`): in range means near a mouth (320 m at a capital ship, 260 m at a station or outpost, 340 m at a corvette's Hangar Bay; it was a distance from the host's middle or hull, any side), the docking takes the nearest of all a host's bays, the autopilot comes round to stand off the mouth, a carrier's craft are taken aboard at a mouth, and the HUD marks the mouth. The 5 s docking, its speed limits and who may dock are as they were. Check: `tools/tests/bay_dock.py` (batteries against bays on every escort, destroyer and the Ravager; docking, leaving and the autopilot at the Peregrine, the Prism, the Sovereign and the Bastille; a carrier's craft; a station).
- Previews: `tools/previews/carriers/` (`tools/previews/carriers_game.py shots before|after`, then `sheets`).

### Bays on station hangar works and planetary gates (2 Dec 2026)
The user: "Did you update hangar bays for station works and hangar bays on planetary gates as well?" They were not; now they are (`src/js/649_bays2.js`, on top of the docking bays). Graphics and launch and landing positions only.
- **Hangar works (depots):** every hall has a bay in its owner's style. The outermost hall's bay is the mouth in its outward end over the launch deck: `hgLive`'s fighters start inside it and fly out at the same 90 m/s; a returning fighter (`hgReturn`) comes round to the front of the mouth and is taken in within 70 m of it as before, drawn flying in through the field. A hall closed off by the next hall out has a bay on each flank; on a player base (halls stacked) each hall has its end bay. The hall's old lit door frame is removed. No other works launch or take in ships.
- **Planetary gate station:** twelve bays, three on each face of each stadium hangar section, in the top tier between its ribs (radius 670 m). `pfGateLaunch`'s three fighters start one to a bay, in the bays facing the pilot, at the same 120 m/s; no jump flash in open space. Nothing docks at a gate station, so its bays are launch points only. Gate fighters still retire by leaving the system.
- **Brood gate:** a membrane over each vent of the three hive masses (nine). `pfBroodSwarm`'s swarm in space comes out of the membranes facing its quarry. The swarm at the exit ring over a surface is unchanged.
- Checks: `tools/tests/bay2_launch.py`; previews `tools/previews/bays2_game.py` → `tools/previews/bays2/`.

### A hangar bay on each maker's R&D station (Planetfall, 9 Dec 2026)
The user, asking "What happened to the corporate stations?", then: "The corporate stations will need the hangar bay treatment instead of just the black block." Nothing had removed them (all twelve still stand 4.5 km from their host station and draw as before); their launch bay was still the model's plain dark recess. Now (`src/js/650_rdsbay.js`, on top of the docking bays) the CEO's launch bay at each tower's foot is a bay like a station's: the collar, the glowing field and the lit hangar seen through it, in the tower's own style (Halcyon, Varkesh, Ostrova, the freeports' plain work bay), the size of the model's recess (about 6.5 m across; Ostrova 5.5). Offline, the field and hangar dim. Graphics only: the station's systems, hit points and rules are unchanged, nothing docks there, and the security wing still launches round the tower (its fighters are about twice the bay's width).
- Check: `tools/tests/rdsbay.py`. Preview: `tools/previews/rdsbay_game.py` → `tools/previews/rdsbay/` (`DG_GAME=` an older build for the before shots).
- **Halcyon's bay moved clear of the lens (the user, 9 Dec 2026: "The halcyon bay is cut off by the hull"):** the lens disc's underside overhung the recess and hid the bay's top; its mouth is drawn 1.3 m lower and 1.3 m further out (`RDSB.sh`).
- Not yet: the R&D stations are still missing from Contacts, radar and the map, so they are easy to miss (offered to the user).

### The cockpit view, rebuilt (Planetfall, 2 Dec 2026)
The user: "the cockpit interior view rarely gets used because it lacks information" and "Fable can completely rework the cockpit view. It wasn't awesome to begin with." Code: `src/js/874_cockpit.js` (`ckDraw`); previews: `tools/previews/cockpit_game.py` → `tools/previews/cockpit/`.
- **What V shows.** A full cockpit interior for every hull in its line's style (Halcyon smooth alloy and rounded glass; Varkesh angular gunmetal, hazard paint, segmented gauges; Ostrova ribbed violet lacquer, arched lens displays, diamond gauges; the Freehold line plated slab with corner-bracketed displays in the company colour; the Unbound welded scrap with crooked salvaged screens). The hull sets the frame (`CK_CLS`: strut weight, canopy bow, bubble canopy for scouts, bridge windows for the corvette) and its own instruments.
- **Dashboard (five displays):** scope (the game's own radar picture), contacts, own ship (shield and hull gauge with hit wedges, reactor, speed, gun and rounds, rack, seeker lock, cooldowns, the status chips, and the hull's instrument boxes: drill, hold, manifest, depot frames, launch cells, shell cannon, railgun, neighbour report, corvette sockets), target, navigation with the comms feed (an Unbound pilot's infamy, false colours and heat are here). On the coaming: warning lamps (missile, lock, shield, hull, reactor, jam, storm, hold, terrain; heat for the Unbound), a master caution window (the chase view's "hull critical / shields down" lines; advisory lamps otherwise) and a comms ticker.
- **Head-up glass:** speed and reactor tapes, thrust/boost and assist, target name, range and closure, the gun and the seeker. The game's own sight, lead marker, brackets, lock ring, threat arrows and markers are drawn through the canopy only (clipped at the coaming); the threat ring is smaller there.
- **No new state.** The text displays mirror the flight HUD's own elements (`#contacts`, `#hTgt`, `#hShip`, `#hWpn`, `#hMsl`, `#hCds`, `#hML`, `#hChips`, `#cEv`…), which every later system writes to, so both views always agree; gauges read the player's ship. With the dashboard up those floating panels are hidden (`#hud.ckd`); the buttons, credits, prompts and key hints stay. With the cursor free (Esc), clicking a row of the contacts display targets it.
- **Cost:** frame and dash are painted once per layout into a canvas, the displays about six times a second into another; a frame draws two images, the radar picture and the glass.
- **Small screens** (under 900 × 520, and touch): the canopy frame over a low dash only; the flight HUD stays as it is.
- Not shown in the cockpit (press V for them): the Command panel's quick-key list and the story panel's full objective list (its current line is on the navigation display).

### Walk-around interiors: the Depot, the Station, every power's stations, the colonies; fast mode (Planetfall, 5 Dec 2026)
The user approved a four-stage build on the Lair's walk (uncommitted for review; this note says what was built and decided).
- **The kit** (`…za_interior.js`): a place is a PLAN (rooms, doors between rooms that share a wall, stairs, props, stations,
  kiosks, signs, screens, people) built into one mesh with baked lamps, in a STYLE SET (`IW_SETS`: company, companyHi,
  halcyon, varkesh, ostrova, freeport, unbound). A new style is one more entry. The Lair's walk hands any place that is not a
  Lair to a "site" (`LR.site`); nothing of a walk is in `S` or `W`, and every screen is one of the dock's own tabs or actions.
- **Fast mode** (every walk-around interior, the hotel too): **Q** or the on-screen "Quick menu" button lists every station
  the pilot may use (shut ones are left off); picking one stands you at it, facing it, its screen open. A kiosk in every room
  (E) opens the same list and the screen opens where you stand. The plain dock screen is unchanged. The controls hint and the
  entry message name Q.
- **Depot** (`…zb_depotroom.js`): hangar (your ship, stored ships on cradles, the Fighter Hangar's racks showing `R.hg`, so a
  fighter `hgLive` launches leaves its rack; ship and shipyard terminals; cargo area whose crates follow the store's tonnage
  live), tavern (job board, posting, hire corner, news, the bar), workshop (fabricate, Works), office and quarters (company
  desk, the bed: heat cools as at the Lair), command centre over the hangar (live map, map table for the neighbours, defence
  board, upgrade console with "Raise to a Station"). Rooms follow the modules: outlines until a module is built.
- **Station**: the same core behind a door only the owner and officers pass, the tavern doubled, and a public concourse with
  a wing per building (shipyard overlook over the slip with the hull laid down at true size, market wing, external storage,
  defence gun deck, hangar wing with the extra crews' ships); the Forge makes the workshop a hall. Finishes, garden and
  people rise with the level. No fees for visitors.
- **Who may use what**: owner everything; an **Officer** (a member of the owner's declared faction at rank Officer or above,
  or a pilot the owner let run the base) everything but the Company screen (name, brand, colour); other guests the tavern,
  jobs, news, fabricating from their own hold and vault, their own ship, the map. The host checks every dock action against
  the same roles. *Decision:* ranks existed (`FJ.ranks`) but nothing set them, so the founder's roster (Allegiance) now has
  Promote and Demote (`fjrank`), and each member's rank is stamped on its own record (`P.frank`).
  *Changed behaviour:* a pilot docked at another pilot's Depot used to see and use the owner's store and modules; a plain
  guest now has its own vault there and the owner's actions are refused.
- **Every power's stations, freeports and Unbound havens** are walkable as visitors in their own style set (the Brood has no
  interiors). **Colony exteriors** follow the owner in architecture, not just colour (`facTop` in `451_colonyart.js`):
  Halcyon domes, Varkesh bastions and stacks, Ostrova spires, freeport billboards and containers, Unbound welded plates.
- **Colonies** (`…zc_colwalk.js`): one district at a time under the real sky, weather and air traffic, on a spot of the real
  colony; tram stops (stations, so on the quick menu) reach the others. Outpost: pad yard and prefab modules. Town: terminal
  hall, main street (cantina, hotel, market hall and stalls, colony hall, biodome park where the colony has domes), square.
  City: + the Exchange district (trading floor, Shipyard gallery over its slips). Metropolis: + the Heights (two-level plaza,
  sky bridge, garden). Every colony is walkable; the colony hall opens only to its owner and their officers.
- Not done: the storyline objective for these features (the Pilot XP design doc) is still to be written.

### Boarding on foot: companies of four, the whole garrison at its posts (user, 6 Dec 2026)
- **A company is four soldiers** (user: "Each company should be four soldiers and they arrive as reinforcements if all four
  fall"). One company is aboard with you at a time, split into the two fire teams (Alpha two, Bravo two). Each soldier lost is a
  quarter of a company off your real count. When all four are down, the next company comes through the breach
  `BRD.co.nextT` seconds later (untuned, 6 s), until your companies run out. Coming home (falling back, or what is left after
  a win) counts whole companies only: a company with any soldier lost is not counted, as before.
- **The defending garrison is all aboard at once** (user: "Defense however should have all companies available, spread across
  their compartments and rooms"): garrison companies x 4 defenders, split between the compartments by `BRD.gar.w` (breach .8,
  mess 1, engineering 1.15, bridge 1.4). The officer with the key is always in engineering. The garrison's strength is now
  counted: defenders standing / 4, times the robot's loss (x .8) and the alarm's rally (x 1.1). A cleared compartment counts
  through its dead, no longer as a separate 15% share.
- **Already in defensive positions** (user: "They should already be in defensive positions since we're boarding"). Each
  compartment's defenders take, in order: the cover that hides them from the doorway in (crouched behind a low crate), posts
  either side of that doorway, overwatch at the far end (`BRD.gar.over`), then the rest of the room. Every one faces the way
  in, ready. The robot faces the engineering door. An unalerted defender who has left his post walks back to it.
- **Alarm reinforcements come from the garrison**: up to `BRD.reinf.size` defenders from the nearest other compartments that
  have a way through to you. None are created. If every way is sealed, none come.
- **Frame rate**: only defenders near you are simulated: your compartment, compartments open to it, any your soldiers are in,
  alerted defenders near you, and any on the move, up to `BRD.gar.live` (16; the nearest first). The others stand at their
  posts, counted and real, until you come near. Same rule planned for your own Lair, Depot or Station when boarded (not built).

### Boarding on foot: grenades that throw people about, guards' weapon states, smoother walking (user, 6 Dec 2026)
- **Bigger blasts** (user: "Grenades need a bigger blast radius and reaction by those hit"). Frag reach 6 m (was 3.6),
  damage falling from full at the centre to a quarter at the edge; flash 11 m (was 9); EMP 8 m (was 6); gas cloud 4.5 m (was
  3.4). All untuned, in `BRD.breach`, `BRD.gren` and `BRD.blast`.
- **Reactions** (`BRD.blast`). Within 3.4 m of a frag a guard or soldier is knocked down: thrown away from the blast (sliding),
  lying 1.2 s, getting up 1.5 s. Out to 8 m he staggers (0.8 s). A single hit of 40 damage or more staggers too. Any hit makes
  him flinch. A flash or gas leaves him blinded. A body in any of these neither moves of its own accord nor fires. A wall or
  crate between him and the blast spares him. You: the view is shoved (a roll and a dip); within 3.4 m you are thrown back and
  stumble (slower for 0.7 s); a flash close by makes you stumble too.
- **EMP**: shuts down robots and drones (yours too) for 18 s, sparking; empties your personal shield.
- **Guards' weapons** (shown by Fable's animation states): ready at their posts; raised in the moment between seeing you and the
  first shot (`BRD.g.react`); aimed and firing after that, aiming up or down at you, beams leaving the drawn muzzle; after
  `BRD.g.vent` bursts (3) they lower the weapon for `BRD.g.ventT` (2.2 s) to vent. Untuned.
- **Smoother walking**: walkers no longer slow at every corner of a route, only at its end; they turn for the next leg up to
  0.9 m before a corner when the way is clear; turning is limited to 5 rad/s (was 8). The figures take speed and turning from
  the movement itself.

### Boarding on foot, step 2 stage 2: armour, the personal shield, two utility slots, the loadout locker (6 Dec 2026)
- **Armour, light to heavy** (`BRD.armorT`): light 35 points, takes 40% of what gets past the shield, +6% pace; medium 60, 50%,
  normal pace; heavy 100, 60%, -10% pace. It wears: its condition (per tier) is kept with the pilot. A real boarding leaves it as
  worn as it came out; the drill and the exercise do not wear it. It is repaired at the loadout locker in your own quarters,
  free for now (no cash moves, so the ledger is untouched; once vendors exist a repair may want parts).
- **The personal shield is a utility item** (`BRD.util.shield`). A pilot without it has no shield at all, only armour and
  health; the shield bar is not shown. Health never mends by itself; medkits (a utility item, 2) or later the medic drone do.
- **Two utility slots**, one item each, never the same item twice (so grenades are one stack of one type): grenades, medkits,
  personal shield, plasma torch (cuts 2.5x faster; a slow torch is always carried), hacking kit (+2 tries), key ring (opens the
  crew bulkhead), disguise (guards know you only within 4 m until you fire; not robots), silencer (for any weapon: unheard, 10%
  less damage), card cloner (U beside an officer who has not noticed you: his key), breaching charges (2; T at a door: a 2 s fuse,
  loud), deployable turret (1; U sets it where you aim, 60 s).
- **The loadout locker** stands in your quarters in your Lair (owner only), your Depot and your Station (a guest in someone
  else's base cannot use it). It sets the main weapon, the drone (the combat drone or none until the other drone types come),
  the armour (with its condition and a repair), the two utility slots and the grenade type. The choice is saved with the pilot
  and every boarding (drill, exercise, real) uses it. Everything is on issue for now: vendors (cash only) are the next stage
  and wait on the user's decision about where their stock comes from.

### Boarding on foot: calling the next company (user, 6 Dec 2026)
- (user: "Need a call for reinforcements key.") **N** calls your next company aboard now rather than waiting for those aboard
  to fall. It comes through the breach `BRD.co.callT` (8 s) later as team **Charlie**, a third fire team on the same orders
  system (Tab now cycles Alpha, Bravo, Charlie, all). Limited by the companies you have left; `BRD.co.callCd` (40 s) between
  calls. Untuned. When everyone aboard is down, the next company still comes by itself (unless a call is already on its way).
  Each soldier lost is still a quarter of a company. The HUD shows the companies left, the soldiers aboard, and the call on its way.

### Boarding on foot, step 2 stage 3: the drone types (6 Dec 2026)
- One drone at a time, chosen at the loadout locker (or none). Each has storage slots (a spare cell, a medkit or a grenade
  per slot, set at the locker) that it hands you when you run out, if it is within 8 m; and two upgrades of three levels:
  plating (+25% health a level) and one of its own. Untuned, in `BRD.drones`. Placeholder looks: the combat drone's, in a
  colour of its own.
  - **KESTREL, combat** (2 slots): as before; marks, fires on alerted guards (B holds fire), Z scouts. Upgrade: damage.
  - **BULWARK, shield** (1): Z raises a wall of force where you aim (up to 7 m) for 10 s, 14 s to recharge. It stops sight and
    fire from its far side, not yours from behind it. Upgrade: wall (longer, wider).
  - **SALVE, medic** (3): heals you from an 80 point pool once nobody has shot at you for 2 s, else the most hurt soldier near
    it; once a boarding it brings you back up (35 health) a moment after you go down. Upgrade: pool (bigger, faster).
  - **CIPHER, hacker** (1): every lock is a try easier with its first symbol shown; Z hacks the lock or the security console
    you aim at from up to 12 m; Z on the security robot turns it on the guards for 25 s (there are no enemy turrets aboard yet,
    so the robot is what it turns). Upgrade: reach.
  - **MAGPIE, scout** (2): sees 48 m, marks guards through walls within 9 m, picks out the officer with the key and a dropped key
    (there are no traps aboard yet). Upgrade: optics.
  - **TINDER, saboteur** (2): Z flies to the door you aim at and plants a breaching charge (2 a boarding); B makes a noise where
    it is that draws guards who do not know you to come and look (12 m, 10 s between). Upgrade: charges (+1 a level).

### On-foot gear vendors (user, 6 Dec 2026)
- **Economy exception** (CLAUDE.md, the user: "Vendors stock it from nothing and you pay for it. We may tie it into the economy
  later."): vendors stock on-foot gear from nothing; you pay cash, and every credit goes through `transfer()` to the vendor's
  owner (the station's or colony's power, the Unbound, or the freeports' purse `neutral`), so the ledger stays exact.
- **Owning ends "on issue."** A new pilot owns a starter kit (`BRD.starter`): the carbine, light armour, the KESTREL combat drone, a
  medkit slot and 4 medkits. The locker offers only what you own. Weapons, armour, tools (personal shield, torch, hacking kit, key
  ring, disguise, silencer, card cloner) and drones are bought once; weapon and drone upgrades a level at a time; supplies
  (medkits, each grenade type, breaching charges, turrets) are counted stock. A real boarding takes supplies out of your stock
  and what you use is gone; the drill and the exercise use training stores. Armour repair is now paid, at a gunsmith (6 cr a point).
- **Where**: stalls on a station's concourse (and cantina) and in a colony's market, square, streets or cantina; none in your own
  bases or the Brood's. Each place has a **Gunsmith** (weapons, weapon upgrades, armour, repairs) and an **Outfitter** (tools,
  grenades, supplies, drones, drone upgrades); a lawless place (the Unbound's, the freeports') also has a **back-room dealer** in
  its cantina who sells anything, rare gear included, at 1.45x. (Black-market dealers found through rumours: later.)
- **Stock and prices** (`VND`, untuned): each house always stocks its own kind of gear, 15% cheaper: Varkesh heavy armour,
  rifles, shotguns, frags, charges, turrets, the combat and shield drones; Halcyon medium and light armour, the personal shield,
  medkits, the medic and scout drones; Ostrova hacking and stealth kit, the pistol and sword, the hacker and saboteur drones, EMP
  and gas. The Unbound and the freeports sell cheap salvage (0.8x). Other gear turns up by chance, more at bigger places (a
  Station or a big colony is grade 3, a Depot or outpost grade 1). Upgrades go up to the grade of the place (Halcyon one better).
  Rare gear is only sold by its house or on the black market. A war puts prices up 1.25x, a siege 1.6x with half the stock; a boom
  (the owner's treasury over 60,000 cr) takes 10% off and adds stock. Stock is fresh every 30 game minutes; what you buy is gone
  until then.
- Multiplayer: a guest's purchase runs on the host like other dock actions; on-foot kit is single-player for now (boarding on foot is).

### Boarding on foot, step 4: layouts by target type, bases, the corvette's troop bay, co-op squads (6 Dec 2026, built by Opus; to be agreed and tuned live by the user)
- **Layouts** (`src/js/16…db_bdlayout.js`, `bdLayout`): every boarding interior is a layout (compartments in route order,
  doors with kinds: `bulk` opens when the compartment before it is clear, `lock` is hacked, `key` wants the officer's key or a
  harder hack, none is an open doorway; cover, posts, robots, the security console, the objective, the officer's compartment).
  The fight's code reads the layout; nothing names a room. The escort's layout is the hand-built one, unchanged.
- **Destroyer** (6): breach, crew quarters, armoury, engineering (robot, console, officer), gun deck, bridge; bulkhead, two
  locks, the bridge's key door. **Carrier** (8): breach, crew mess, hangar deck (30 x 38 m, parked fighters in the owner's
  design as cover, a robot), flight control, engineering (robot, console, officer), magazine, CIC, bridge. "Go with them" works
  on any crippled hostile capital ship (not the Brood's); keeping her needs a berth by the capital limits (1 carrier, 2
  destroyers, 3 escorts).
- **Depots and Stations** (the Assault Bay's choice at a hostile base with its shields down; an unsworn pilot only at their own
  fallen base, as today): hangar -> service passage (tavern off it) -> workshop (a Depot) or the concourse and its wings
  (market, storage, defence, hangar wing, yard overlook by level; a garden promenade from level 4) -> the private passage
  (key door) -> office -> command passage (level 3+) -> command centre, whose command console takes it. A Depot is 7
  compartments, a level 5 Station 14 (the longest). Taken: your own fallen base comes back to you, any other goes to your sworn
  power, which pays for it, exactly as when companies take it (`asbBaseWin`). **Keep it for your company** (the user, 6 Dec
  2026): at the command console the choice is keep it (it becomes your company's Depot or Station with its level, buildings,
  modules and store, its old owner's standing hit as when it goes to a power, nobody pays; a power's capital core becomes a level
  5 Station: storage, defence, hangar, market, forge) or, when sworn, hand it to your power (paid, as today). Unsworn pilots can
  now storm any hostile base (to keep it). Your own fallen base comes back to you either way.
- **Reach**: a base's Assault Bay reach is already measured from its radius (240 m: max(120, 0.6 x 240) beyond it), well
  outside its collision (55 m + your hull); a core station boards from 77 m of its centre (tested). The earlier note of an
  unreachable core was the test rig's (its shields came back).
- **Garrisons** (`ASB.gar`, one constants object): today's values per type (escort, destroyer, carrier 5, the old 'frigate'
  value; core 12; depot 6; `station[level]` 6 each, a Station counting as a depot today), x (0.4 + hull left). The proposed
  ladders (escort 3 / destroyer 5 / carrier 8; Station 8 to 16 by level) wait for the user's live battles.
- **Corvette troop bay** (`16…dc_bdcorv.js`): on the bridge walk the troop module's socket is the troop bay hatch; E there
  with a target in reach brings the Assault Bay's choice (1: the troop bay's own landings on a capital, the eight-second
  fight at a base; 2: on foot with the troop bay's companies).
- **Co-op squads** (`16…dd_bdcoop.js`): the host boards; guests in the same system are told and join at the hull (F, then 2),
  each in their own body with their own loadout (the locker's changes now reach the host), in a copy of the same interior.
  Host-authoritative: the host's game runs every guard and soldier; a guest sends their place, aim, shots, grenades and
  medkits, the host shoots and hurts for them and sends back the fight about 8 times a second. Each pilot's companies are
  their own (a guest's soldiers come aboard four at a time and take the host's orders; a loss is a quarter of the guest's
  company); each pilot's kit comes from their own stock; the prize is the host's call and the host's. The host works the
  doors, hacks, orders and drone; guests fight, throw grenades, use medkits and can fall back. A downed guest is carried out
  if it is won; if the host goes down and the companies lose, guests' companies are lost and a downed guest pays the ransom.
- **Exercise**: the dock's exercise button now cycles the hull (escort, destroyer, carrier, depot, Station 1 to 5).
- Tests: `boardlayouts.py`, `boardmore.py`, `mp_board.py`.

### Boarding on foot, step 4 follow-ups (6 Dec 2026, the user's playtest and decisions)
- **A power's home core is never owned** (the user: "If you assault a power's home core you can disable it for an amount of
  time but never own it"). Taking its command centre (on foot or by companies) disables it for `BDK.disT` (2,700 s, untuned):
  no docking (the owner's ships too), market, jobs or shipyard; guns silent, shield down; no garrison wing or miner launched;
  capital builds on its slip paused; its upgrade stock not refilled; haulers bound for it hold a jump short. Nothing moves or
  is lost (ledger exact); it relights by itself. Shown on the dock line and the map's sector panel ("Disabled: n min"). Not
  yet locked: the power's production elsewhere still draws on its warehouse (a full lock would touch every economy path).
  Other cores, Depots and Stations keep the keep / hand-over choice.
- **The destroyer's heavy laser emplacement** (user: "the destroyer needs a gun emplacement"): on the gun deck, facing the way
  in behind an armoured barrier; a wide arc (`BRD.emp.arc` either side), heavy hits; silent without its crew (a guard at its
  side); an EMP or the security console shuts it down, a hacker drone turns it on its crew; with the crew down you man it
  (F at its breech: its heavy laser, `BRD.wpn.emp`). Untuned (`BRD.emp`). Placeholder looks (plinth, shield plate, barrel).
- **One blocker for every shooter, partial sight and cover** (user: "the enemy is firing right through them"): a hangar's
  parked craft block as the hull does, from its belly (0.95 m) to its top. Every look and shot tests six body points
  (`BRD.parts`: head, chest, arms, hips, legs); a body is seen if any shows; guards, robots, the emplacement and your soldiers
  aim at a part that shows, their chance scaled by how much shows (from `BRD.seenMin`); a hit does its part's damage (head
  1.6, chest 1, arms 0.8, hips 0.9, legs 0.7); a body partly hidden takes `BRD.coverDR` (0.35) less, by the share hidden.
  Your shots hit the part they strike. The guards' crouch accuracy factor (`accCrouch`) is kept and now overlaps partly with
  partial sight (a crouched player behind a low crate shows less too): both apply.
- **Pilot → Loadout**: a dock tab with the locker's loadout (owned items only) and what you own; not while on foot in a fight.
- **Corvette troop bay**: walk through the hatch into the bay (Fable's compartment) and board from inside it (E).
- **Carrier flight control**: its window band onto the hangar deck is open glass (seen through; it stops walking and beams).

### Walk around step 5: rumours, assignments, ruins and wrecks (7 Dec 2026, built by Opus overnight; to be agreed and tuned by the user)
Files: `src/js/16…g_rumours.js`, `16…h_assign.js`, `16…i_wrecks.js`. Tests: `tools/tests/rumours.py`, `tools/tests/walkruins.py`
(`ruins.py` was already the laser-dig test). Every number is untuned (`WK`, `WKA`, `WKW`).
- **The galaxy seed** (`S.gseed`, made once per new galaxy, saved, sent to guests with the galaxy): the ruins' placement (`ruSeed`
  now hashes it; before, every galaxy with the same station count had the same ruins), which ruins are traps (`wkFate`: trap 30%,
  else "real" when it holds a relic, blueprint or log, else "picked over"; the Vault never a trap), the roaming dealers (names,
  rounds), the black market's stock (only black-market vendors: the houses' stalls keep their own rules, coordinator 7 Dec), the
  cartographers' stock and which codes and routes are fake, the layouts and traps inside each site.
- **Rumours** (reading taken: a rumour never invents a place). Every lead is a real ruin or wreck, a dealer, or a freighter on the
  lanes; a false one misjudges it (calls a picked-over or trapped site untouched) or is stale (where a dealer or freighter was).
  So a false lead still ends at a site with loot. Sources and how reliable they seem: two spacers you overhear in a tavern or
  cantina (free, "drunk talk" 35% or "hearsay" 55%, once an hour per place), the barkeep (60 cr to the place's owner, "fair"
  75%, once a shift), the back-room dealer's "Heard anything?" and the roaming dealers (250 cr, "good" 90%), contacts (150 cr,
  free from tier 2; "good", "solid" at tier 3), a cartographer's chart ("solid"), a data core in a wreck ("good"). A true ruin lead
  from a dealer, contact, chart or core marks the site for you (as a Scout's find does).
- **The journal of leads** (J on foot, the dock's Overview): each lead with where you heard it, from whom, how reliable it seems,
  the system and how far, its age; Mark or Drop. The galaxy map's sector panel names marked leads (`wkMarks()` is the hook for a
  map marker). Assignments are listed above the leads.
- **Roaming black-market dealers** (three per galaxy): each keeps a table in the cantina of a lawless place (freeports, Unbound
  havens) for 25 minutes, then moves on round three of them. Talk to them: their wares (a fourth, black-market vendor) and their
  rumours.
- **Assignments** (accept or decline only, face to face; 3 at a time): the givers are people standing in the rooms. Contacts (one
  per patron: each power, the Compact, the Unbound; a name and home cantina from the seed; tier 1 to 3 with work done: more pay,
  wider reach, rival crews), a power's duty officer and its liaison officer (the liaison briefs only its sworn pilots), a maker's
  fixer at its home station, a colony governor's aide, and a stranger who is a real independent pilot in the system. Kinds:
  salvage (go into a real ruin or wreck on foot and bring out its flight recorder or survey record; some with a rival crew),
  capture (at war: board and take any capital ship or base of the enemy; the boarding's own win completes it), courier (a sealed
  packet carried in person to a named receiver who waits in another station's tavern or concourse, within 60 minutes). Payment
  always from the giver's real purse (power, Compact, Unbound, maker `corp_*`, colony owner, the stranger's `ind_<id>`), capped
  at offer by 12% of it (a stranger half); paid on reporting back in person (courier: on delivery), whatever the purse then
  holds. Officials and liaisons add standing (`standWork`). The Halcyon Charter dividend applies to Halcyon pay as everywhere.
- **Ruins and wrecks on foot**: every found ruin (Small, Large, gas-giant wrecks, capital wrecks fallen on a world, ancient wrecks)
  and every capital wreck drifting after a real battle (anyone's, your own losses too). Come close and slow (on a world: low beside
  it) and press the mining key; you go in alone with your drone, your ship held and unhurt outside. Layout by size: 3 compartments
  for a small site (about 2 minutes), 6 for a large one, 7 for an ancient wreck; lights out; locked doors (hack, torch, charge,
  or a bought code), old security robots and a console; scavengers on half the space wrecks; a trapped ruin has mines and
  tripwires (alarm, sealed doors, robots wake) and more robots, which a scout drone marks; a rival crew comes in behind you after
  45 s when there is one, hostile on sight, making for the last chamber. Caches hold the site's own contents (the ruin's loot,
  the wreck's salvage points), the valuable ones in the last chamber, which always holds something. You carry 12 t and your drone
  6 t a storage slot (blueprints and logs weigh nothing); the rest stays for next time. Out the way you came, your finds go by a
  Compact freighter (raidable, fee to the Compact) to your Lair's stash, else your Depot's or Station's store, else your home vault;
  with no route, into your hold as far as it fits. Go down and your drone drags you out; what you carried drops back into the
  site. A site emptied on foot is spent; a wreck stripped to nothing breaks up; a wreck holds together while you are inside.
- **The cartographer** (a colony's public rooms, a freeport's concourse): locations (a lead, the site marked), access codes (open
  every lock of that site once) and safe routes (disarm its traps once), priced by size; a fifth of codes and routes are fake.
- Not built yet / flagged: co-op joining a ruin or wreck walk (bags are per pilot already; the walk itself is single-pilot);
  rivals taking loot (they only fight); stolen blueprints for sale (the makers' blueprint system is a separate design); the story
  objectives for these features in the Pilot XP doc's storyline; mystery cases (step 7); the ancient-vault hunt chain (step 8).

### Walk around step 5, round 2: storyline steps, co-op walks, rival crews that take loot, stolen blueprints (7 Dec 2026, Opus; for the user to agree and tune)
Files: `src/js/16…l_wkstory.js`, `16…m_wkcoop.js`, `16…n_wkrival.js`, `16…o_wkbps.js`. Tests: `rumours.py`, `walkruins.py`,
new `mp_wreck.py`. Untuned: `WKC`, `WKR`, `WKB`.
- **Storyline** (CLAUDE.md's rule; added to the game's own acts, the design doc untouched): Act I hear a rumour on foot, take an
  assignment face to face; Act II buy from a cartographer, walk a ruin and carry a find out; Act III board a wreck on foot; Act IV a
  contact who trusts you (tier 2); Act V an official's or liaison's assignment paid face to face, buy from a roaming dealer. Act
  II's Getting-ready cash 2,500 -> 3,300 (a chart). A finished act stays finished.
- **Co-op walks**: the host's walk of a ruin or wreck is announced to pilots in the system; a guest within 1.5 km of the host's
  ship presses the mining key and follows in (in a shared galaxy a guest never walks a site alone). Built on co-op boarding: the
  host runs the fight; each guest their own body, shots, medkits. Each pilot their own bag: a guest's take (F at a cache) is done
  by the host in their name, into their bag, up to what they carry; their own salvage record and data core. Leaving (the tube, a
  lost link, or the host's walk ending) sends a guest's finds to their own base (down: back into the site); their armour wears and
  supplies are spent. Traps fire under a guest's feet too. Not yet: guests can't see packs a rival drops after they joined.
- **Rival crews that take loot**: the crew is a real independent pilot's (one in the system; else its take is held in the site,
  `S.wkRiv`). Each rival races for the nearest cache still holding something that no other has claimed, cuts through a locked door
  in 6 s, strips a cache in 5 s (everything, out of the site into the captain's hold) and goes on. Put one down: he drops his pack
  (a cache of its own, `S.wkDrops`, counted under Ruins) with what he took, moved back out of the hold. Packs nobody takes go back
  into the site when the walk ends; a rival still standing gets away with his take (in his captain's hold, to sell as any cargo).
- **Stolen blueprints**: the only blueprint system is the builders' relic Patterns (bp_ builds a Pattern at your own Station), so a
  stolen blueprint is a copy of one, lifted from a power's archive: `bps_<relic>`, one at a time from a black-market vendor (back-room
  or roaming dealer) 40% of restocks, which and from whom by the galaxy seed, 3,800 cr to the dealer's patron. It builds the Pattern
  as bp_ does; each build brings 15 heat with that power. **Flag for the user:** the copy is made from nothing (a blueprint has no
  material, so the ledger is untouched, but no economy exception covers it); and there is no makers'-part blueprint system yet
  ("legal blueprints at makers' offices" and maker heat need that design first).
  *Update 7 Dec 2026: the user added the economy exception for stolen blueprint copies (CLAUDE.md).* Trapped sites now always get
  at least one trap (a small trapped ruin could roll none: the walkruins flake).

### The playtest menu (the user, 7 Dec 2026: "I need shortcuts to test all this stuff")
File `src/js/16…p_playtest.js`, test `tools/tests/playtest.py`.
- **Open it:** load the game with `?playtest=1` added to the address (e.g. `index.html?playtest=1`), start a galaxy, then press
  **F8** (or click the PLAYTEST · F8 button at the bottom of the screen). Without `?playtest=1` none of it exists.
- **The sandbox** (the cleaner of the two options): a playtest tab writes nothing to the browser's storage for the life of the
  page (the game's own keys: the save, Pilot XP, Legend points, settings, keys), so the player's save is exactly as it was. The
  jumps make what each test needs (gear, credits, companies, a crewed emplacement, a wreck) through `devLedger`, so the in-game
  ledger stays exact; none of it can reach a save. Reload for a fresh sandbox.
- **Jumps:** Boarding: Station L5 hangar beside the parked ships; destroyer gun deck with the emplacement crewed; storm a power's
  home core (a short 2-minute timer option), its command console with the way cleared, relight every disabled core now; carrier
  flight control at the window; the corvette bridge at the troop bay hatch. Freeport: the cantina's talkers, the bar, a roaming
  dealer (forced present), the back room (a stolen blueprint forced in stock), the gunsmith's and outfitter's shops, the
  cartographer. Givers: a maker's fixer, a stranger (a real independent pilot moved to the freeport), a duty officer, a liaison
  (sworn to Halcyon, at war with Varkesh), a contact, a colony governor's aide, a courier receiver. Ruins and wrecks (scout and
  combat drones owned, the scout set): a small trapped ruin, a large ruin, a space wreck with scavengers, a wreck whose rival crew
  arrives in 6 s. Loadout: the Loadout tab with everything owned. Co-op: explained (two players, or `tools/tests/mp_wreck.py`).
  Storyline: each step 5 storyline step with its state and a Go to the jump where it is done.

### The breach: every boarding opens in your troop bay (the user, 7 Dec 2026)
(user: "For capture should start on a troop bay screen about to blow a hole in the hull then set off breaching charges and you all
charge in.") File `src/js/16…q_breach.js`, test `tools/tests/breach.py`, playtest jumps "The breach" and "The breach from a
corvette's troop bay". Untuned (`BRH`).
- Every boarding on foot (Assault Bay and corvette troop module; capital ships, Depots and Stations; the exercise too; not wreck
  walks) opens in your own bay (Your assault bay or Your troop bay, by how you came) docked against the hull, your first squad
  stacked either side of the breach point. "Charges set": F or G blows them, or they fire by themselves after 6 s; a 3 s countdown;
  the blast opens the hull door (the boarding ring is the hole), shakes the view and flashes; defenders within 9 m of the hole
  stagger, within 13 m are blinded for 2.4 s, and all of them know you are coming; every team is ordered to clear the first
  compartment (the old entry point), and you go in. From the second boarding on, holding Space skips straight to the blast.
- The bay is added to the boarding's own copy of its layout (bdLayout is unchanged) and is not one of the target's compartments
  (no garrison, never in the route order); the hull door is its own kind ('hull': only the charges open it; no hack, torch or key);
  your way back is the bay's hatch. A save made mid-boarding resumes past the breach. Co-op guests share it: the host's stage goes
  out with the snapshot, the hull door opens with the host's, and their screen shakes and flashes with the blast.
- Hooks for Fable: the bay is the layout room 'bay' (`P.lay.bay.via` 'asb' or 'cv'; Fable's `16…l_breachart.js` dresses it);
  `IW_ART.breachFx(H,stage,info)` at 'set' (charges on the hull), 'blow' (blast, flash, smoke, debris) and 'after' each frame
  (info.age: smoke and the hole's edge); the shake is the boarding's own shove (`B.shoveT`/`shoveK`), the flash `H.flash`.

### Alarm panels and runners (the user, 7 Dec 2026)
(user: "one of the guards in the first room will run to the alarm trigger near the door... make sure he's stunned by the first
breach so the player has time"; "each compartment should have a certain time limit before someone runs for the alarm... as soon as
shooting starts in their compartment"; "you can also hack an alarm panel to shut it off".) File `src/js/16…r_alarm.js`, test
`tools/tests/alarm.py`, playtest jump "Alarm runners". Untuned (`BRD.alarm`).
- Every compartment of a boarding (not wreck walks) has an alarm panel on the wall by its way on (the last, by its way in).
- A compartment's clock starts the moment fighting starts in it (a beam fired from or landing in it, either side; a blast there),
  not from noise elsewhere: 9 s, x1.25 basic / 1 / 0.8 / 0.65 elite by the boarding's guard tier, x0.6 for a bridge, command centre or
  the room with the security console. When it runs out (and no ship-wide alarm is on), the guard nearest its panel (not the officer
  with the key) breaks for it: no cover, no shooting, a pace that takes about 3.5 s. Down him (dead, blinded or stunned, knocked
  down) and no alarm: the clock restarts while guards remain. If he reaches a live panel the alarm goes off then (the boarding's own:
  reinforcements, sealed doors, the siren). The breach: the first compartment's runner is caught in the blast's stun (1.8 s), then
  runs: the stun window plus his run.
- A panel can be hacked (the hacking puzzle, by the boarding's tier; a hacker drone with Z from range): before an alarm it is dead
  (a runner pulls nothing); after one, hacking the panel that raised it (or any panel when the alarm is ship-wide: a failed hack, a
  robot, a tripwire) shuts it off: the siren stops, no new waves (those aboard stay), sealed doors unseal. A failed hack raises the
  alarm as before. An EMP blast by a panel kills it. Your drone marks a runner it can see: a small HUD cue and a mark over him.
- Hooks for Fable: `P.alarmPanels` ({room,x,z,yaw}) for the wall panels; `f.alrRun` (and `f.n.alrRun`) on a runner for his run
  animation; `IW_ART.alarmFx(H,ev,info)` on 'run', 'pull', 'dead' and 'off'.
- (Fix found on the way: the boarding site's `use` and `plan` are the functions captured when the site was made, so wrapping the
  global `bdShipUse`/`bdShipPlan` alone did not reach it; the breach and the alarm wrap the site's own.)

### More than one door between compartments (the user, 7 Dec 2026)
(user: "In some compartments add more than one door.") File `src/js/16…s_doors.js`; checked in `breach.py`; playtest jump "Two or
three doors". Some neighbouring compartments get a second doorway, a wide pair sometimes a third, on the other side of their shared
wall: loops to flank, split teams and reinforce or fall back by. Seeded by the layout's own seed (co-op pilots see the same). Odds
per pair (untuned `BDX.p`): destroyer 0.35, carrier 0.45, Depot 0.4, Station 0.5, never an escort (its hand-built layout). Pacing
holds: an extra door is the same checkpoint as the first of its pair (bulkhead, lock with its own hack, key door with its own key
lock, or open). Cover, dressing and parked craft are cleared from the new doorway; alarm panels keep clear of every doorway.
Orders, breaches, guards' paths and reinforcements use any open door. Hook for Fable: the extra doors are `L.doors` with `x2`.

### The hotel room: Hit the street (the user, 7 Dec 2026)
File `src/js/16…t_street.js` (and the hotel's station list). Beside the room's door (back to your ship), "Hit the street" drops
you into the colony walk at the hotel's door (its desk or pod), facing the street; the desk takes you back into the room (the stay
already paid). Checked in `colwalk.py`; playtest jumps "The hotel room" and "The street at the hotel's door".
- Playtest menu, this batch: the breach (Assault Bay, corvette troop bay), the breach-room alarm runner, alarm runners (a
  compartment and its panel), a raised alarm to shut off, two or three doors, the hotel room and the street; all in `playtest.py`.

### Decks: boardings over more than one floor (the user, 7 Dec 2026)
(user: "For the larger builds go up and down floors, side compartments not always forward. Etc.") Files `src/js/16…u_decks.js`
(the deck sequences, lifts, dead ends, heights) and `16…db_bdlayout.js` (the layout strip now turns and climbs); checked in
`decks.py`; playtest jumps "stairs", "branch" and "armoury". Opus's reading, for the user to agree and tune (untuned `BDECK`):
- **Which builds.** Carriers, Depots and Stations get the full treatment; a destroyer gets one stairwell and one dead end; escorts
  and corvettes' boarding stays one deck (and wreck walks stay flat). Every layout is seeded by its own name, so co-op pilots and
  later visits see the same ship.
- **The shape.** A carrier: breach and crew mess (an Armoury off it as a dead end), a stairwell with a lift beside it up or down
  one deck (4.5 m) to the hangar deck and flight control, a cross passage that turns the route back alongside the way you came,
  engineering (the Security office off it, with the security console), the magazine, a second stairwell (up, down or back to the
  breach's deck), the CIC and the bridge. A Depot: hangar, service passage (tavern and Armoury off it), workshop, a stairwell to
  the private deck, a cross passage, the office (a Strongroom off it) and the command centre. A Station: as before to the
  concourse and its wings, a stairwell and lift to a Lift lobby (Security office and Armoury off it), the promenade and its wings
  on the higher levels, the private passage, the cross passage, the office (Strongroom), the command passage, a second stairwell,
  the command centre. The objective is 0, 1 or 2 decks from the breach (seeded: about 60% the first stair goes up).
- **Checkpoints and pacing.** A stairwell takes over the door of the compartment after it (its kind: bulkhead, lock, key door,
  or open), and that compartment's door becomes an open doorway, so there are no more shut doors than before. A lift beside a
  stairwell has its own door of the same kind (a second way through, like a second doorway): hack or key it, then ride.
- **The lift.** A shaft from the compartment before the stair to the one after it. F in the car takes it up or down (1.6 m/s);
  a call panel by each landing brings it. Whoever stands in the car rides (your squad too); its doorways only meet the floor
  at the car's own deck, so nobody walks out into the shaft. Guards and soldiers never path through it: they take the stairs.
- **Dead ends.** The Armoury's arms locker refills your weapon's cells and your shield pack, once (per-fight supplies only: no
  goods are made, nothing goes into your stock). The Security office holds the security console. The Strongroom's safe is a hack
  (a tier up); cracked on a real boarding it moves the owner's pay chest from the owner's own treasury to you (`BDECK.loot`:
  destroyer 900, carrier 1,600, Depot 1,200, Station 2,200 cr, or what the treasury holds if less): credits between real owners,
  the ledger stays exact. On an exercise the safe is empty. **For the user to agree:** stealing from a power's treasury on a
  boarding is a new flow (it follows the economy rule, but the amounts are a guess).
- **Heights everywhere.** Compartments have real deck heights (they never stand over one another in plan, so paths, walls and
  rooms stay exact). Everything goes by the floor under it (`bdFY`): guards, soldiers, the drone (it hovers over the floor it is
  over), grenades (they land on the floor where they fall, down a stairwell too), cover and props, stations, the shut-door slabs,
  co-op pilots (their height reaches the host; the lift state reaches the guests). Shots and sight between decks pass only where
  the decks open onto each other (a stairwell, a lift shaft): a wall between two decks stops them as any wall does.
- **The route on screen.** "DECK n OF m" at the top right where a layout has more than one deck, and the objective line adds
  "· the bridge is a deck up" (or "2 decks down") while you are on another deck. No deck map yet (a map is a graphics job).
- **Garrison.** Unchanged in size (the user's rule): the same defenders spread over more compartments, so a stairwell, a lift, a
  cross passage or a dead end may be empty. AI paths use a heap now (long doubled-back routes need it), with the same results.
- **Fable's door audit (folded in):** the boarding ring's dark disc (the old sealed tube) no longer stands in the hull doorway when
  your own bay is behind it; flight control's window band is cut round every doorway onto the hangar (an extra doorway included).
- **Hooks for Fable (graphics):** stair rooms are layout rooms with `stair:{y0,y1,rise}` (the plan's `P.stairs` steps are drawn as
  plain boxes now; a stairwell wants rails, landings and deck signage); lifts are `P.lifts[id]` `{x0,x1,z0,z1,y,y0,y1,to,cx,cz}`
  with `IW_ART.liftDraw(H,rel,lift,t)` called every frame in place of the stand-in platform; `IW_ART.deckFx(H,ev,info)` on
  'lift' (it starts), 'liftStop', 'arms' (the locker used) and 'safe' (cracked, `info.got` credits); dead ends are layout rooms
  with `dead:'armoury'|'secoff'|'strong'` and `L.deads` (the locker's and safe's place); rooms on the doubled-back run carry
  `back:1` (their far wall is +z, so a bridge's screens and consoles face the other way); every room's `y` is its deck height.
- **Tests.** `decks.py` (new); older tests that count compartments exactly set `BDECK.on=false` (`boardship.py`, `boardmore.py`);
  `boardlayouts.py` checks stations on their own floor and the garrison on the route.
- Playtest menu, this batch: the stairs and the lift (a carrier), a side branch (a level 3 Station's lift lobby with its security
  office and armoury), a dead-end armoury (a carrier); all in `playtest.py`.

### The alarm locks every door (the user, 7 Dec 2026)
(user: "Active alarms shut and lock all doors. So they have to be hacked or cut through unless you shut down the alarm.") File
`src/js/16…w_lockdown.js`; checked in `alarm.py`; playtest jump "lockdown". Opus's reading, for the user to agree (untuned `BLD`):
- Every doorway aboard is now a door (a layout's open doorway is a door standing open, kind 'open'), so the alarm can shut all
  of them: compartment doors, extra doors, stair and lift landings. Your own bay's hull is never locked. Wreck walks are unchanged.
- While the alarm is on, each locked door is hacked at the door (F, the puzzle; a key door a tier harder) or cut with the torch
  (T, the slow frame cut), or blown with a charge. A key, a key ring or a cleared compartment no longer opens it.
- The guards are locked in too (their paths, the reinforcement waves and the runners all go by the shut doors). The lift stops: a
  car already moving finishes at the nearer landing, then it will not move till the alarm is off.
- A door your company stands in (you, your soldiers, a co-op pilot), or a body lies in, is held open and jammed (`H.gates[id].jam`,
  which Fable's lockdown art reads) while they are in it; once it is clear it shuts and locks like the rest.
- Shutting the alarm off (the panel that raised it, or the security console) unlocks every door at once, **back as it was before
  the alarm**: a doorway that stood open opens again, a checkpoint not yet passed is its own lock again (so silencing the alarm is
  no way round a checkpoint), a bulkhead whose compartment was cleared meanwhile opens. A door hacked, cut or blown during the
  alarm stays open. (Reading: "unlocks every door" taken as "lifts the lockdown"; flag it if every checkpoint should open too.)
- Never unwinnable: every locked door has its hack at the door, and the torch cuts any door.
- `IW_ART.deckFx(H,'lockdown',{shut,jam})` and `(H,'unlock',{n})` for the art.
- Storyline (CLAUDE.md, in code as `l_wkstory.js` does it): Act V gets three steps: take the stairs or a lift to another deck in a
  boarding; crack a strongroom's safe; get through an alarm lockdown (hack or cut a locked door, or shut the alarm off). A real
  boarding or the station's exercise counts; no hull or cash beyond boarding's own, so Act V's "Getting ready" is unchanged.
  Playtest jumps "strongroom" (new) with "stairs" and "lockdown" stand for them in the menu's storyline list.

### Charts from the black-market dealer (the user, 7 Dec 2026: "Cartographer and black market dealer should be merged. Keep the back room aesthetic.")
No cartographer any more (no stall, no person). The back-room dealer ("Charts? Codes? A quiet way in?", the fourth line of his
talk) and every roaming black-market dealer sell what the cartographer sold: ruin and wreck locations, access codes and safe routes
(one in five codes and routes fake), seeded per galaxy as before, alongside their wares, rumours and stolen blueprints. Paid to the
back room's owner, or to a roaming dealer's patron. **Where:** only where there is a back room (a lawless place: a freeport, an
Unbound station, a lawless colony) and wherever a roaming dealer is. Opus's choice (the cleaner of the two): a power's colony gets
no back room, since a power's places sell only their own house's gear (the coordinator's ruling on black markets), so a power's
colony no longer sells charts. The storyline step is now "Buy a chart from a black-market dealer". The cartographer's art
(`npc.chart`, its stand, in `k_ruinart.js`) is unused now (Fable may retire it). Checked in `vendors.py`, `walkruins.py`;
playtest jump "Charts from the back-room dealer".

### Random layouts, the objective a fixed number of rooms away (the user, 7 Dec 2026)
(user: "Randomize layouts of assaults but make sure the bridge is x rooms away from the entry point always (based on size).")
`bdLayRandom` in `16…db_bdlayout.js`. Every boarding's layout is drawn afresh: which compartments and in what order, the side
branches and dead ends and where they hang, where the stairwells and the cross passage fall, which way each stair goes, the doors'
kinds, the extra doorways. Seeded per boarding: a real boarding's target record carries the seed (`st.seed`), so a reload and
every co-op pilot get the same ship (the host sends it); an exercise draws a new one each time.
- **The route is exactly N rooms** from the entry compartment to the objective, the objective counted and the entry not;
  stairwells, lifts and cross passages are connectors and do not count. Untuned `BDR.N`: escort 3 (corvettes board as escorts),
  destroyer 5, carrier 7, Depot 6, Station levels 1 to 5: 6 to 10. Branches and dead ends hang off the route and lead nowhere, and
  extra doorways only join neighbours on it, so nothing shortens it (`bdLayRoute` measures it; `boardlayouts.py` checks 80 draws
  of every type).
- **Kept on every draw** (the art, the jumps and the tests rely on them): an escort's crew mess and engineering (in either
  order; a store room off one sometimes); a destroyer's gun deck; a carrier's hangar deck with flight
  control right after it (the window) and a stairwell with a lift just before the hangar, a cross passage after flight control,
  an armoury and a security office; a Station's stairwell and lift to a lift lobby (security office and armoury off it), its
  private core at the end (private passage, office, command passage from level 3, command centre; a strongroom off the office),
  its concourse and wings; a Depot's private core.
- The garrison is unchanged in size; it now sees that every compartment on the route holds at least one defender when there are
  two more defenders than compartments (one is taken from the most crowded compartment).
- Every compartment, side rooms and dead ends too, has its alarm panel by its door.
- `BDR.on=false` keeps the fixed layouts (the older tests that walk them by name: `boardship.py`, `boardmore.py`).

### Walk around step 6: sabotage and heists, the user's decisions (7 Dec 2026)
Asked before building (Opus); the user's answers, which this step is built on. Every number is untuned and lives in one
constants object per stage, listed for the user after each stage. No off-screen battle or tuning simulations without the user's go.
- **Entry: dock and walk in only** (the user). Only places you can dock and walk (power stations and cores, freeports, Unbound
  havens, Depots, Stations, colonies) are sabotage and heist targets; a run starts in the public rooms and goes through a service
  door into restricted rooms run on the boarding engine (guards, locks, lockdown, alarm panels). No hull breach, no companies.
  Capital ships are not targets for now.
- **Squad: you, your drone and co-op pilots** (the user). No companies. If the base locks down, it is you against the garrison.
- **Sources: assignments and freelance** (the user). Givers, contacts and rumours offer paid runs on a named target (pay from the
  giver's real purse, as assignments do today); any target may also be hit freelance: heist loot is the pay, sabotage is unpaid.
- **Targets and what they do in the galaxy** (no off-screen battle; every effect is a timer or a real move):
  reactor (the place disabled for a time, as a stormed home core is: `BDK`), shipyard slip (its builds paused for a time),
  weapons array (guns silent and shield down for a time), Depot store (its stock goes to the **Outer drift (recycling)**, the
  user's choice: ledger exact, not salvageable at once), **comms relay** (new; the user: "blind its system": for a time its owner
  cannot see that system on the map or in intel, cannot call reinforcements there, and its scans and customs stop).
- **Heat only if identified** (design doc, Decided). Masked or unseen runs leave no trace; a witnessed or caught run costs heat
  (`smHeat`) and standing, and marks you a **known face** with that side. Non-lethal (stun, knockouts) earns less heat and
  better standing.
- **Known faces** (the user): at that side's places guards are hostile on sight and move to arrest you; passes and bribes no
  longer work there (only a disguise or a hack); at high heat its stations refuse you docking. **A transponder change** (the user:
  a black-market service): a back-room or roaming dealer re-registers your ship for cash (to the dealer's owner or patron) and that
  side's stations let you dock again; on foot you are still a known face unless masked or disguised, and being identified again
  burns the new ID.
- **Mask and uniform** (the user): the suit has a free mask you raise (masked in public rooms looks suspicious); a uniform is
  taken from a downed guard or bought on the black market and fools guards at range (not robots). The Disguise utility item stays.
- **Capture** (the user): go down or get caught and you wake in a cell at the target. The ransom goes to the captor (the target's
  owner). The gear you carried is lost and turns up in a black-market dealer's stock, where you can buy it back (on-foot gear is
  the vendors' exception, so the ledger is untouched). Escape, pay, or **wait: everyone is released after a set time** (sworn or
  not), with a standing loss with the captor. Your ship stays impounded where it docked until you are out. Co-op partners get a
  jailbreak assignment to free you.
- **Heist loot** (the user; every unit and credit moves between real owners):
  - **Bank and account codes:** credits from the owner's treasury to you (as a strongroom safe, bigger and harder to reach).
  - **War intel:** a power's fleet and warehouse picture, sold to its enemy (paid from that enemy's treasury); the buyer sees that
    power's systems on its map for a time.
  - **Maker R&D data** (the "blueprint" half of a prototype heist): a copy of a maker's R&D project; a rival maker buys it (its
    credits to you) and skips its design stage; the victim's project goes back a stage.
  - **Prototypes, at a corporation** (the user: both in the corporation): the R&D lab's prototype parts (`S.corp[m].rd.proto`,
    real goods) and the works' top-grade components from the maker's own store; real goods with weight, to sell or fit.
  - You carry out only what you and your drone can carry (the wrecks' 12 t + 6 t a drone storage slot); finds go to your stash as
    wreck walks' do. Each co-op pilot gets their own loot.
- **Build order:** 1 stealth core (sight cones, patrols, noise by floor, the alert ladder, bodies, cameras, the witnessed
  tracker); 2 sabotage; 3 heists; 4 capture, cell and jailbreak; 5 disguises, the mask, restricted areas, known faces.

### Proposal: the persistent galaxy (user, 7 Dec 2026; agreed in chat, NOT built)
The user: "I'm looking to change to a persistent server complete with rebellions and the like and not a winner per se. The win
condition would still hold for pilots anytime a power reaches it, but it wouldn't stop the galaxy." Built on what exists: colony
loyalty and breakaway (`499_loyalty.js`), the Brood's biomass upkeep (4.5 t a system), the Containment Accord, boarding on foot.
All numbers below are starting values, untuned. Nothing here creates or destroys goods: every drain moves real credits, goods or
biomass, and every rule works the same in view and out of view.

**1. Overreach (the three powers).**
- **Strain** starts low (from about 6 systems) and climbs gently with each system past that, more for systems far from the power's
  capital and for recent conquests. It is a cost that keeps rising, never a wall: a hegemon must be able, in theory, to hold every
  system outside the home systems.
- **Garrison pay:** each strained system costs credits an hour from the treasury, paid as wages to its colonies (the ledger stays exact).
- **Loyalty pressure:** colonies in strained systems lose loyalty an hour, capped at about 7 an hour even at full size, so that a
  colony with every need stocked and guards at the gate (+8 an hour today) always holds. Good government beats strain; neglect,
  blockades and raids don't.
- **Rebellion:** when most of a system's colonies are Rioting, its station's garrison declares for the **Freeport Compact** (owner
  'neutral', as a colony's breakaway does). Ships, stores and credits there change hands, nothing is made or lost; the rebels defend
  with what the station holds. Powers or a pilot's faction win it back by courting (deliveries, as with Compact colonies) or by force.
- **Contractor work:** rebellions post jobs on both sides (arms to rebels, suppression, courting supplies).

**2. Ascendancy (replaces the galaxy win).** Holding the win count for the hold time still pays pilots: the win screen, the legacy
count and Legend (a full point to pilots sworn or declared to that power, **half a point to every other pilot**). The galaxy goes
on and the save is kept. The power becomes the **Hegemon**: more strain, and the other powers may truce against it again (today
`TRUCE_POWERS` is off at 20). No second Ascendancy until it has fallen below about 14 systems and climbed back.

**3. The Brood thins out.** Its biomass upkeep a system steepens past a size; when biomass runs short, its nodes farthest from a hive go
**feral** (stop spreading, attack anything near, wither over time), freeing their systems.

**4. The Devouring (the Brood at 20 for the hold time).**
- The Containment Accord is forced (every power drops its wars), big bounties go up on Brood ships and nodes, and no power can reach
  Ascendancy while it lasts. Pilots who fight the Brood earn Legend credit.
- **The chrysalis:** the Brood spends about 2,000 t of biomass (40% of its 5,000 t store) to grow a Queen at its strongest hive.
  It hatches in about 20 minutes and shows on every map; as tough as a level 5 Station without a defence platform, unmoving,
  launching nothing. Destroy it in time and the Queen never hatches (the biomass is lost to the Brood).
- **The Queen:** as powerful as a level 7 Station would be: a fully built level 5 Station (defence platform and every development
  module) plus two more defence platforms' worth, about 2.25 times its hull and guns. No shields (Brood); the shield's hit points
  go into **armoured bladders** (about four) over her core, cracked by torpedoes and bombers. Slow, bigger than any capital; she
  jumps toward the systems with the most colonies, **grazes biomass as she goes** (a stripped, blockaded system starves her), roots
  creep on planets she orbits and speeds Bloom Node growth in her system. She launches broodlings from her own biomass, fires a
  **Great Maw** (the Gullet's beam, larger, with a long visible charge) and has a ring of spitter point defence. With her bladders
  gone she grows desperate (faster charge, more broodlings).
- **Out of view** her strength resolves as a Station's does, so the powers' fleets can kill her without pilots (slowly and at great
  cost: a power's doom-stack, or two powers under the Accord). Pilots speed it greatly.
- **Health scaling (a dial, to be decided in play):** +10% a pilot online when she hatches, up to +50%, fixed for her life.
- **Killed from outside:** her biomass falls as wreckage; her far nodes go feral at once; Legend to everyone who damaged her, a bonus for
  the killing blow, a rare **Queen's Heart** trophy. One Queen at a time; no other until the Brood falls below 14 and climbs to 20 again.
- **The Devouring ends** when the Queen is dead and the Brood is below 14.
- **Scars (a little of the "loss" option):** a colony the Brood takes during the Devouring is consumed, its world a creep world that can
  be settled again from nothing. If the Queen lives for a long time (a few hours) the galaxy logs a Brood triumph: no Legend for
  that Devouring, and the galaxy goes on.

**5. Boarding the Queen (the one exception to "the Brood's living ships can't be boarded").**
- Only with her bladders broken (the torn bladders are the way in): Assault Bay, corvette Troop Bay, co-op squads as today. The
  route is the longest boarding in the game, her chamber always at the far end.
- She is alive: no locks, keys, robots or consoles; doors are **membranes** cut with the torch or blown with charges. Disguises fail
  (the Brood know you by scent); the hacking kit, key ring and card cloner are useless. Creep floors slow you; acid pools eat armour.
- **Defenders by skill:** **Mites** (swarms, weak, fast, melee), **Spitters** (ranged acid that strips armour, hold back in cover),
  **Warriors** (heavy carapace, scythe charges, shrug off grenades), **Royal Guard** (elite, only near her chamber; flank, fall back
  when hurt and return). She regrows defenders from her biomass, so pilots starving or shelling her outside thin the garrison inside.
- **The Queen on foot:** a boss in her chamber with phases (acid, calling the Royal Guard, a last phase that floods the chamber).
- **AI companies** may board (resolved off screen as today's company fight) and **clear** defenders, and what they clear stays
  cleared until she regrows it, but they never reach or kill the Queen.
- **Killed on foot by pilots:** the Devouring ends at once and **every Brood ship and Bloom Node withers and dies**, galaxy-wide, over a
  few minutes (their biomass and ore fall as wreckage). Creep withers; consumed worlds stay scarred. The hive goes **dormant** (dark,
  silent, indestructible) for much longer than any other recovery (starting value 12 hours of game time), then reawakens as at a
  galaxy's start with its starter grazers (the free starter miners exception). The biggest Legend reward in the game and a
  **Queenslayer** trophy for the hotel wall.
- **Recovery ladder:** the Brood pushed below 20 by fleets recovers fastest; the Queen killed from outside leaves its core; the Queen
  killed on foot wipes it out and puts the hive to sleep.

**6. Measuring balance.** Win rates mean little in a galaxy without an end. War checks would report each side's average share of systems,
rebellions an hour, time spent as Hegemon, Devourings and how they ended.

**Still to do before building:** the storyline objective for the Queen and rebellions in The Silent Gates; tuning every number above.

### The dedicated galaxy server (user, 7 Dec 2026; built, `server/`)
The user: "build the server so I can run it on my PC and outside people can connect to it", then "Don't change the existing game
at this time". So the server changes no game file: `server/server.js` (Node + Playwright) opens the game in headless Chromium,
hosts one galaxy code through the normal multiplayer path, parks its own pilot ("Server", an idle contractor at Mirrorwater) and
steps the galaxy from the game's own background timer with drawing switched off. What it needs is added only to its own page at
run time: its feed goes to the server window, it never adopts a checkpoint from a different galaxy (gid), and a status call for its
watch loop. Saves: `data/<code>/latest.json` every minute, on every join or leave and on Ctrl+C; hourly snapshots; a won galaxy's
last save kept and a new galaxy started on the same code. By default it loads the published page, so it always runs the build the
pilots load. Tested here with a local signalling server: start, a guest joining, stop and restart from disk with the guest's pilot
kept, the guest reconnecting, a won galaxy archived and restarted.
- **Known gap (needs a game change, not made):** while the server is down a pilot's browser can claim the host role, as the game
  allows; the server retries every minute and takes the code back once that pilot leaves. Making guests wait for the server
  instead is a small change to `15_multiplayer_dev.js` (written and tested once, then taken out at the user's request).
- Usage and settings: `server/README.md`.

### Proposal: the server is the master, and every clock reviewed for a persistent galaxy (user, 7 Dec 2026; design only, no code)
The user: "It's not Beyond, it's Planetfall. I should have forked it." This repository is **Driftgate Planetfall** (its storage
keys and host ids are already `dgplanetfall`); the "Beyond" name in `CLAUDE.md` and in older headings here came over with the fork.
"Yes, the server should become the master in the new architecture. You will need to look at all the timings and clocks for
everything and see if they need to be extended or shortened on a persistent galaxy. Add that to the design doc only, no code changes."

#### The server is the master
- **The dedicated server is the only host.** Guests never take over hosting; when the server is down the galaxy is down, and pilots
  see "the galaxy server is offline" and wait (the small change to `15_multiplayer_dev.js` that was written, tested and taken out on
  7 Dec). Guests stop keeping galaxy checkpoints they could host from; the server's disk saves are the only copy.
- **Pilot records live on the server**, not on each device: Legend, Pilot XP, achievements, perks, credits. A pilot proves who they are
  with a secret token the server issues on first join (today any browser can claim any callsign and its device-held Legend).
- **Solo play stays as it is** (a local galaxy in the browser); a persistent galaxy is always a server galaxy.
- **The server pins the game version** and turns away a browser on a different build (today `MPV` is always 1).
- **Admin from the server window:** a message to all pilots, kick, ban, restore an hourly save.
- **Up to 10 pilots on a server** (the user, 7 Dec 2026: "we should allow up to 10 pilots for now"). The code has no hard cap
  today (only the text says "up to four", in the multiplayer status and the training's friends lesson); the server turns away an
  eleventh pilot with a "galaxy full" message. To check before opening it up: the server's upload (each pilot is sent snapshots
  of their system 15 times a second, so 10 pilots spread over 10 systems means 10 live systems simulated and streamed at once),
  the host's CPU with that many live systems, and the features built and tested for four (co-op boarding squads, turrets and
  bridges shared between pilots, the multiplayer tests).

#### Clocks: the principles
1. **On the server, game time is real time** (measured 7 Dec: 30 game seconds every 30 seconds) and it never stops. Today a galaxy
   pauses with nobody online (`RG.catchUp` off); a persistent galaxy runs about 24 hours for every 1 to 3 a pilot plays.
2. **Two kinds of clock.** *Galaxy clocks* (wars, the Brood, colonies, economy flows) run all the time, the same in view and out of
   view, as the settled finding on off-screen play requires: they are changed rule by rule, never by a global speed. *Pilot clocks*
   (a pilot's own job deadlines, heat, holds, cooldowns, XP caps) should run **only while that pilot is online**, so logging off neither
   fails a job nor wipes a pilot's heat.
3. **Anything that can take a pilot's property should take longer than a normal day away** (24 to 48 hours), or give that pilot warning
   and a way to protect it while away.
4. **Galaxy-wide crises should last long enough for every time zone to see them** (6 to 24 hours), and their warnings should come hours
   ahead, not minutes.
5. **Anything that piles up while nobody is looking needs a cap** (unclaimed riches, logs, history notes), and anything used up needs
   to come back (ore, biomass, ruins), or a galaxy run for months runs dry and its save grows without end.

All times below are game seconds (1 s on the server = 1 s of real time). "Today" values are from the code on 7 Dec 2026. The proposed
values are starting points for a week-long test run, not tuned.

#### Galaxy ending and Ascendancy (`427_length.js`, `04_strategy.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Win floor (no claim before) | Standard 21,600 (6 h), Long 36,000 (10 h) | Becomes the time **between Ascendancies**: none within 24 h of the last, and none before the galaxy's first 24 h. |
| Hold to win (`LEN.hold`, `WIN_TIME`) | 1,800 (Standard), 3,600 (Long) | **Extend to 6 to 12 h,** so pilots in every time zone can join the fight to stop or finish it; announce at the start and every few hours. |
| Systems needed (`VIC_NEED`) | 24 | Keep for Ascendancy; the Hegemon's re-arm line (below 14) as in the proposal. |
| Truce against the leader | Standard: forms at 20, ends at 18 or fewer | Keep, aimed at the Hegemon (proposal). |
| Galaxy length setting (Standard / Long) | chosen at the start | Not used on a server: a server galaxy has one persistent setting. |

#### War, diplomacy and leaders (`04_strategy.js`, `106_leaders.js`, `142_declare.js`, `265_audience.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Time between a side's offensives (`LEN.tempo`) | 1 | **Raise to about 2 to 3,** so a war runs for days rather than hours, and a pilot who plays an evening sees its fronts move rather than settle. Check with a war check. |
| War weariness decay (`WE.tau`) | 1,200 | Extend to a few hours, to match longer wars. |
| Relation drift (`REL.drift`) | 0.004 a tick | Slow by the same factor as tempo, so alliances last days. |
| Leader ousting (`LEAD_OUST`) | tenure 1,800, grace 3,600 | Tenure 6 h, grace 24 h: a leader should rule for days. |
| Declared factions' proposals (`DECL.propEvery`) | 600 | 1 to 2 h; while the founder is offline their stand-in answers (the regent). |
| Audiences (`AUD`) | open 300, cool 600, refuse 180 | Keep: these are pilot actions. |
| Home core dark after a storming (`BDK.disT`) | 2,700 | Keep: a raid's payoff, short enough not to cripple a power for a day. |
| Leaders and stand-ins | the regent takes over after 15 min idle (`RG.idle`) | Keep. On a server every faction founder is "asleep" most of the time, so the regent's choices matter more; give the founder a standing-orders screen. |

#### The Brood (`02_state.js` BAL, `625_biomass.js`, `100_expansion.js`, `319_surge.js`, `466_creep.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Brood level ramp (`BAL.brLevT`) | 3,300 | Keep (growth pace is balanced; persistence adds the overreach drain instead). |
| Hive regrowth (`BAL.hiveRegrow`) | 240 | Keep. |
| Biomass rot (`BIO.rot`) and upkeep (`BIO.sys` 4.5 a system) | 2%, 4.5 t | Upkeep steepens past a size (proposal); rot keeps a store from piling up while nobody plays. |
| Overgrowth (`OG`) | start 1,200, gap 480 to 720, mature 600 | Keep. |
| Brood surges (`SURGE`) | gap 1,800, warning 120 s | Keep the gap; **warning about 15 min** so pilots can log in or reach the system. |
| Creep on planets (`CRP.grow`) | about 3% of a surface per 10 min | A world is covered in about 5.5 h, so in one night unseen. **Slow to about a day for a world** (half on jungle worlds), with wither matching. |
| The Devouring's chrysalis | 20 min (proposal) | **1 to 2 h,** shown on every map, so a response can gather. |
| The Queen's "Brood triumph" | "a few hours" (proposal) | **24 h.** |
| Hive dormancy after the Queen dies on foot | 12 h (proposal) | **3 to 7 days**: "much later than any other method" in real days. |
| Hegemon re-arm and the Queen's re-arm (below 14, back to 20) | proposal | Keep; add a floor of 24 h between Devourings. |

#### Colonies, planets and overreach (`499_loyalty.js`, `448_colonies.js`, `460_planetwar.js`, `508_weather.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Loyalty per hour (`LOY`) | stocked +6, guards +2, short −5, blockaded −4 | Keep the hourly rates; a colony with a supply route stays loyal on its own. |
| Breakaway after under 10 loyalty (`LOY.breakT`) | 1,800 | **12 to 24 h**, so a pilot who owns a colony can see it rioting and save it the next day. Warn the owner when it first riots. |
| Strain and garrison pay (proposal) | per hour | Keep hourly; tune over a week-long run. |
| Planet siege and regen (`PW.siege`, `PW.regen`), a dark gate (`PW.dark`) | 0.002/s, 0.004/s, 1,200 | Sieges should take hours, not minutes, against a pilot's own colony; powers' colonies keep today's pace. |
| Domes (`DOME.wait`) | 1,200 | Keep (pilot-started building). |
| Day and weather (`WX.day`, `PF.DAY`) | 2,400 (a 40 min day), storms 2 to 5 min | Keep: atmosphere, not balance. |

#### Pilots' companies while the pilot is away (`130_depots.js`, `487_colcrew.js`, `157_crews.js`, `127_holdings.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Running a company or faction while its pilot is away | the **AI overseer** (designed: "it takes over running the company or faction, including while you are out flying"), the stand-in leader for a declared faction (`274_regent.js`, after 15 min idle), and a declared faction draws kits from its stores with no wages | **The overseer is how a pilot's holdings live through the 24-hour day:** it runs the company or faction, earns, pays and defends while the pilot is offline, so wages (`DEP.wage` 300 cr an hour) and running costs carry on as today. On a server it is handed over at logout as well as when idle; the pilot reads its report at login. (Corrected by the user, 7 Dec 2026: an earlier draft here proposed a "mothball" order instead; it is dropped.) |
| Depot, Station, Lair attacked while the owner is offline | as now | **Warn the owner** (a message waiting at login, and in the server log); garrison rebuilds as today (`GR.build` 180). No invulnerability: the economy and the war stay real. |
| A pilot who logs off in flight | today: "left the galaxy", the ship leaves the world | Keep: an offline pilot's ship is not in space. |

#### Jobs, contracts and posted work
| Clock | Today | Persistent galaxy |
|---|---|---|
| Offers on the boards (contracts every 20 to 35 s, events 45 to 80 s, `PJX.life` 1,800, `GJ.life` 1,800, `CAR_JOB.life` 1,800, `UJOB.life` 240, `RES.life` 1,800) | as listed | Keep: boards refresh for whoever is online. |
| A pilot's accepted job (`PJX.run` 3,600, `TJ.hold` 3,600, `GJ.hold` 3,600, `PXC.jobFall` 1,800) | runs on galaxy time | **A pilot clock:** counts only while the pilot is online, so a job taken before logging off is still there next time (or is handed back with no penalty after 24 h). |
| Contracts a pilot posts (`PJB.wait` 180, `guardT` 1,200) | galaxy time | Keep: they are filled by whoever is online. |

#### Heat, crime and bounties (`121_smuggling.js`, `01_core.js` UNB_HEAT, `148_piracy.js`, `181_dread.js`, `178_haven.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Customs heat cooling (`SM.cool`), Unbound heat (`UNB_HEAT.cool` 1/60 a second) | about 60 heat an hour | **A pilot clock:** logging off for an hour would otherwise wipe a wanted pilot clean. |
| Jammer memory (`PG2.jamMem`) | 3,600 | A pilot clock. |
| Dread Pirate season and cooldowns (`DP.season` 1,200, `cool` 240 to 480, `back` 900) | as listed | **Extend the season to a day**, so a whole community can hunt it. |
| Scrapheart Haven knocked out (`HAVEN.down`) | 1,800 | Keep. |

#### Progression (`145_legend.js`, `529_pilotxp.js`)
| Clock | Today | Persistent galaxy |
|---|---|---|
| Legend points | earned when a galaxy is won; carried by the device | Earned at Ascendancy (full or half, proposal), at a Queen kill and at milestones; **held by the server.** |
| Pilot XP hourly cap (`PXC.hour` 3,600, `cap` 600) | galaxy time | A pilot clock (online time). |
| Veteran time (`LEGB.vetT`) | 7,200 | Count online time. |
| Exploration firsts | reset each galaxy | Never reset on a server; add new firsts when the map changes (rebellions, creep worlds). |

#### Things used up, and things that pile up
**Resources don't run dry** (the user, 7 Dec 2026): everything destroyed recycles into the galaxy. A wreck's salvage stays where it
fell, half its raw ore re-forms there and half heads for the nearest capital and reseeds outward (`622_reseed.js`, the
50/50 split of 2 Dec 2026); the Brood's biomass and ore fall as wreckage the same way. So unless all fighting stops and everything
has been built, ore keeps coming back, and the ledger stays exact. (An earlier draft here said ore and deposits needed a new regrowth
rule; that was wrong.)

| Clock | Today | Persistent galaxy |
|---|---|---|
| Ore regrowth and reseeding (`ECO.resT` 5,400, `RS`) | the recycling loop above | Keep. The week-long run only confirms the loop keeps turning when wars are quiet (a long peace is the one case where ore could pile up in stores and thin out in the rock). |
| Rich fields (`RICH.every` 3,600, `cap` 70), comets, ruins (`RU` lifetimes), Unbound lairs (`ULR.cool` 900), artefacts | appear on timers | Keep the timers; **cap how many wait unclaimed**, so a pilot logging in at 3 a.m. finds some, and a week of nobody looking doesn't fill the map. |
| Corporations (`CE.shut` 7,200, `reborn` 1,800 to 3,600) | as listed | Keep. The makers sell to the AI as well as to pilots, so they don't depend on pilots being online and won't go broke on a quiet server (the user, 7 Dec 2026). |
| Feeds, chronicle, history notes, upgrade news, logs (`UPN.keep` 40, `RG.logMax` 80, `NEWS`) | some capped | **Cap everything kept in the save**; a months-long galaxy's save must not grow without end. |

#### Combat and building cadence (unchanged)
Capital and yard build times (`YARD_TIME` 180, `FRIGATE_TIME` 150, `ESCORT_TIME` 90), garrisons (`GR.build` 180), miners (`MR.build` 240),
hiring (`HIRE.T` 1,800), raids (`RAID.wait` 240, `cool` 150), sorties, retreats, boarding, weapons and every flight clock work at the
pace of a fight. They stay as they are; persistence changes nothing about a single battle.

#### How to check it
A **week-long run** of one galaxy with no pilots (the server's own simulation, or `fastsim.py` extended past 16 h) that reports, each
day: each side's share of systems, wars started and ended, rebellions, Ascendancies, Devourings, ore in the rock against ore in
stores, and the save's size. Any of these drifting steadily one way is a clock to fix.
### Walk around step 6, stage 1: the stealth core (7 Dec 2026, Opus; for the user to tune live)
File `src/js/16…y_stealth.js`, test `tools/tests/stealth.py`, playtest jumps in a new **Stealth** group. Every number is untuned, in
`STL`. It acts only on a **stealth run** (`H.mis.stealth`), so boardings and wreck walks are unchanged, with two exceptions that work
on every boarding: **X** switches your weapon between lethal and stun, and **J** knocks out an unaware guard from behind with any
weapon (it was the sword's alone).
- **A stealth run** is a boarding layout with no soldiers, no breach bay and the garrison at ease: guards face into their rooms (not
  at the way in), nobody crouched at a post, some walk a beat (`STL.patrol.p`, 40%). Bulkheads are locks (no room to clear by force).
  The objective's console is used unseen; then out the way you came. Stage 2 puts it behind a service door off the public rooms.
- **Sight:** guards (`STL.g`), robots (`STL.r`) and cameras (`STL.cam`) see in a cone, through nothing solid. What they see fills
  their **suspicion**: faster close in and in full view (the boarding's six body points), slower crouched, still, or on the edge of
  the eye; at once within 1.8 m in front; right behind him, crouched or still, nothing. Calm guards glance either side as they stand.
- **The alert ladder:** unaware, **suspicious** (he stops and stares, then walks over to look), **searching** (works through points
  round a body, a loud noise, a camera's report, or where he lost you after a fight), **spotted** (the boarding's own fight takes him
  over; he calls his compartment), **alarm** (the boarding's alarm, runners and lockdown). The HUD shows the run's level, a mark over
  each guard who has noticed you that fills as he grows sure (an arrow at the edge if he is out of view), and your noise.
- *Superseded (numbers): see "Playtest: slower stealth detection".* **Noise:** footsteps by the floor (carpet 3.5 m, tile 5.5, plate 6.5, grating 9; running x1.9, crouched x0.3), shots (24 m; silenced
  4), the torch while it cuts, a door you open. Heard within its reach (x0.75 through an open doorway, x0.4 through a shut door, nothing
  beyond the next compartment): suspicion, and he comes to look where it was; a shot sends him searching there.
- *Superseded (timing): see "Playtest: stealth round 2".* **Bodies:** anyone down, dead or knocked out. The first guard or camera to see one sends that compartment searching; the second body
  found starts that compartment's alarm clock (its runner). Bodies can't be moved yet (flag: dragging a body away is a natural next step).
- **Non-lethal:** X, the stun setting (your shots put a man down unconscious: 85% damage, robots 30%, a little more heat, a blue beam);
  J, a knockout from behind (any weapon; the sword's takedown on the stun setting). The knocked out wake after 240 s and go searching.
- *Superseded (numbers): see "Walk-around tuning, round 1".* **Cameras:** on the walls of some compartments by guard tier (35, 50, 65, 80%), in the far corner from the way in, sweeping. Full
  on you: recorded, and the nearest two guards sent to look. Seen a body: the same. Loop one at its junction box (F, the hacking puzzle;
  a hacker drone's Z from range), EMP it for 30 s, or loop them all and wipe their recordings at the security console.
- **The witness tracker:** a guard who spots you is a witness while he lives (out cold counts); a robot or a camera records you.
  `stlIdent`: identified while a witness lives or a recording stands. Stage 2 turns it into heat and standing; stage 5 adds the mask.
- **The stealth exercise:** a dock button beside the boarding exercise (the same hull choice). Storyline: Act IV, "Run a stealth
  exercise at a station: reach the console and get back out unidentified" (no hull or cash: Getting ready is unchanged).
- **Playtest jumps (Stealth):** the exercise at the way in; a camera sweeping a compartment; a body in a patrol's path; a guard with
  his back to you (knockouts and the stun setting).
- **Hooks for Fable (graphics):** `IW_ART.camDraw(H,rel,cam,t)` replaces the stand-in camera (cam.yaw is its sweep, cam.st 0 idle,
  1 suspicious, 2 recording, -1 off); `IW_ART.stlFx(H,ev,info)` on 'spot', 'body', 'ko', 'wake', 'camOff', 'obj'; a guard's `f.n.stl`
  (0 to 3) and `f.n.ko` for poses (a knocked-out guard falls as the dead do today; cause 'stun' or 'melee').
- **Not yet:** co-op on a stealth run (stage 2: guests' perception and HUD); the mask and uniforms (stage 5).
### The boarding planning screen (the user, 7 Dec 2026)
File `src/js/16…y_plan.js`; checked in `plan.py`; playtest jump "plan". P during a boarding opens it (P, E or Esc closes it).
- **The fight goes on at full speed** behind it (the user's decision, for co-op): you can be shot while it is open; the map's edge
  flashes red and says UNDER FIRE when you are hit. While it is open you stand still (it is a panel, like the hacking puzzle).
- **The map:** every deck's compartments as plain polygons (an iso view; R turns it a quarter). Fog of war: only compartments you,
  your soldiers, a co-op pilot or your drone have been in or had a clear look into are drawn; doors (open, shut, sealed, jammed),
  alarm panels and their state in them; guards where last seen (a mark that fades over 45 s); your squads and you as they are.
- **Orders per team** (Tab or the tabs: Alpha, Bravo, Charlie when called), chained: click a compartment (a point in it), a door or
  an alarm panel, then pick: move here, clear the room, defend here or cover an angle (a second click sets the facing), stack on a
  door, breach it (flash, frag or plain), cover this door, cut it, hack its lock (not a bulkhead), hack an alarm panel. "Next step
  waits for" gives the step a GO code (A, B, C or ALL); a plain "wait for go" step is a code alone. A breach's code holds the throw,
  not the stacking, so two teams stack on two doors and go in together on one GO. GO A, GO B, GO C, GO ALL on the screen; G in the
  fight is GO too (the team picked, or all). Backspace drops the last step; each step has its own ✕.
- **It drives the old order system:** each step issues the order 1 to 7 would (a move, a clear, a door stack and go); a manual order
  to a team drops its plan. Editing a team's plan reissues the step it is on. Soldiers cut a door in 14 s and hack a lock in 9 s (a
  key door 16 s, an alarm panel 7 s): UNTUNED `BPL`. A cut is heard by the guards near it, as yours is.
- **Co-op:** the host plans; guests open the same screen read only (the host's plan, fog and guards, once a second).
- **Hook for Fable:** `IW_ART.planDraw(H,ctx,data,view)` is called every frame the screen is open, in place of the plain polygons
  if it returns true. `data` (`bdPlanData(H)`): rooms `{id,name,x0,x1,z0,z1,y,h,known,deck}`, doors `{i,x,z,y,w,ns,known,state,
  kind}`, panels `{room,x,z,y,dead}`, guards `{x,z,y,age,dead,robot}`, men `{x,z,y,team,mine}`, me `{x,z,y,yaw}`, plans per team
  `{pi,state,steps:[{k,x,z,y,go,face,nade}]}`, `hurt` (shot just now), `go` (the codes given), `sel`, `pick`. `view.P(x,y,z)`
  projects to the canvas, `view.inv(X,Y,y)` back (keep the same projection so clicks still land, or replace `H.planV`).

### Walk around step 6, stage 2: sabotage (7 Dec 2026, Opus; for the user to tune live)
File `src/js/16…yb_sabotage.js`, test `tools/tests/sabotage.py`, playtest jumps in a new **Sabotage** group. Untuned: `SAB`.
- **The way in:** every station you can walk as a visitor (a power's, a freeport, an Unbound haven, another pilot's base; never your
  own, nor your sworn power's) has a **service door** on a wall of its service passage or hangar deck (`P.sabDoor`, for Fable's door).
  F lists the targets there and what each does. Going in is a stealth run (stage 1) on the place's own layout, seeded by the place
  (the same back rooms each visit), its real garrison at ease (`ASB.gar` x (0.4 + hull left), as a boarding), guards by the place
  (Depot basic; Station advanced, elite from level 4; a power's capital elite; its home core the top tier). Stage 5 puts a pass,
  bribe, disguise or hack on the door.
- **Targets** (the route's last compartment, renamed for it): **reactor** (charges; the place goes dark 30 min, as a stormed core:
  `S.coreDark`), **shipyard slip** (charges, where a slip is building; its builds stop 40 min), **weapons array** (a virus, the
  hacking puzzle a tier up; guns silent and shield down 20 min), **store** (charges, a Depot or Station with goods; 35% of every good
  to the Outer drift, ledger exact), **comms relay** (a virus; the system blind for its owner 25 min: no garrison wing launched
  there, no customs scans, the map says so). Charges take 4 s at the console (walk off and it stops) and blow when you leave or 90 s
  after, whichever first; blown while you are inside, they raise the alarm. A virus works at once and quietly.
- **Out** through the door, back on the public deck. Identified (stage 1's tracker): heat with the owner 25 + 6 a kill + 1 a
  knockout, standing −8 − 2 a kill − 0.3 a knockout, and a known face there (`P.known[owner]`; stage 5 acts on it). Unseen: nothing.
  **Caught** (down inside): +20 heat, −6 standing on top, and for now ransomed back to your ship (`BRD.ransom` to the owner) until
  stage 4 brings the cell.
- **Assignments:** a power's duty officer (its enemies' stations, at war) and contacts from tier 2 (any station not their patron's)
  *Superseded (numbers): see "Walk-around tuning, round 1".* offer **Sabotage**: a named station and target, 2,200 cr plus the target's share, from the giver's purse; done when that target
  is hit; paid in person. A target that changes hands calls it off.
- **Storyline:** Act V, "Sabotage a target in the galaxy: through a station's service door, hit it, and get back out".
- **Flag for the user:** sworn pilots can dock only at their own side's, allies' and freeports' stations, so sabotage is a
  contractor's trade for now (the liaison offers none). Forged papers or the transponder change (stage 5) could open enemy stations
  to sworn pilots; your call. Colonies have no service door yet. Co-op on a sabotage run is not in yet (next, with heists).
- **Hooks for Fable:** `P.sabDoor` {x,z,yaw,room}; `IW_ART.sabFx(H,ev,info)` on 'set', 'blow', 'virus'; the target console is the
  boarding's objective console (a reactor, slip control, fire control, a store vault, a relay want their own looks).

### Stealth on the map: sight cones, patrols and cameras (the user, 7 Dec 2026)
(user: "Should incorporate the planning we set up for boarding into stealth as well but with vision arcs and motion. Cameras etc")
On a stealth run the deck map (K; large mode shows the full reach) draws, for every guard you know: his **sight cone** (clipped to
his compartment, coloured by his state: green unaware, amber suspicious, orange searching, red spotted), his **patrol beat** (a
dashed loop), and a line to where he is headed when suspicious or searching; robots as squares, the officer with the key ringed;
bodies as crosses (blue knocked out, red dead). **Cameras** you have seen: a square and their sweeping cone (grey when looped).
You know a guard while you or your drone have seen him in the last 20 s (`STL.plan.mem`); a camera once seen. The drawing is one
function, `stlMapDraw(H,c,X,Y,deck,k,dOf,yAt,big)`, taking the map's own transform, so **the boarding planning screen (P) can
call it** too. **The planning screen (P) shows the same** on a stealth run: each known guard's cone laid on the floor of his
compartment and cut at its walls, his beat, where he is headed and which way he is moving, and seen cameras' cones, in the
screen's own projection (Fable's wireframe or the plain one), only in compartments the screen already shows. Checked in `stealth.py`.

### Walk around step 6, stage 3: heists (7 Dec 2026, Opus; for the user to tune live)
File `src/js/16…yc_heist.js`, test `tools/tests/heists.py`, playtest group **Heists**. Untuned: `HST`. The same service door and
back rooms as sabotage; the door lists **Heists** below the sabotage targets. The target console takes the hacking puzzle a tier up.
- *Superseded (numbers): see "Walk-around tuning, round 1".* **Vault** (any place with a treasury behind it: a power's, the Compact's at a freeport, the Unbound's at a haven): 6,000 cr at a
  capital, 4,000 a Station, 3,500 a freeport, 2,500 a Depot, or 8% of the treasury if less; moved to you at once (credits weigh nothing).
- **Archive** (a power's station): its war picture, a copy you carry (`P.hsData`); sell it to a duty officer of a power at war with
  it (3,000 cr from that treasury, capped as assignments are; +4 standing). The buyer's sight is recorded (`S.hsIntel`, 45 min).
  **Flag:** the AI powers already see the whole galaxy, so the intel changes nothing for them yet; an AI fog of war is its own design.
- **R&D lab** (a maker's home while it runs a project): copy the design; their project goes back a stage (trials to materials,
  materials to design, design starts over). Sell the copy to another maker's fixer (3,500 cr from its purse); a buyer in its own
  design stage skips it.
- **Prototype lab** (the same): the project's prototype parts (`S.corp[m].rd.proto`) and the maker's own components in its store,
  taken in a panel up to what you and your drone carry (`WKW.carry`: 12 t, +6 a drone storage slot), into your bag (in the ledger),
  and out by a Compact freighter to your stash as wreck finds go.
- **Caught:** everything taken goes back (credits to the treasury, goods to their store, the copy torn up), then the sabotage
  rules for being caught. Out unseen: nothing known; identified: the sabotage heat and standing.
- **Storyline:** Act V, "Pull a heist: through a service door, take a vault, a design or a prototype, and get it out".
- **Not yet:** heist assignments and rumours pointing at a rich vault (sabotage has assignments; heists are freelance); co-op on a
  stealth run (each pilot's bag is already their own).

### Heists: cutting the lab's lock, and clues to the codes (the user, 9 Dec 2026)
(user: "For the prototype lab you should be able to cut the lock besides hacking it and maybe give a clue for a 4 digit and 5
digit code") File `src/js/789_hslock.js`, checked in `tools/tests/heists.py`. Untuned: `HSL`.
- **Cut the lock (prototype lab):** at the lab, F still hacks the lock; **T lights the torch** on it instead. Stay within 2 m and it
  cuts through in 18 / 26 / 34 s by guard tier (the Plasma torch utility 2.5× faster), then the lab opens as a hack would. Every
  second of cutting is a 12 m noise (a door's torch is 9): guards in reach turn suspicious and come to look. Step away or go down
  and the torch goes out, but the cut so far stays; T lights it again. The trade: a hack is quiet and quick but a run of bad
  guesses sets off the alarm; the torch can't fail, but it is slow and loud. Only the lab (the vault, archive and R&D lab are left
  to the puzzle; extending the torch to the vault is an easy follow-up if wanted). In co-op the host cuts (guests' T is the host's).
- **Clues to the code (every heist target):** the target's code is drawn when the run is built (`H.mis.hs.code`), and the staff
  keep it written down: **cabinets with a note** stand in the back rooms (offices and crew rooms first; never the first room, the
  lab itself or a stairwell). F at one reads it: some of the code's symbols in their places. The notes together leave **two
  symbols to work out**: a 4-symbol code has one note with 2; a 5-symbol code has two notes, one with 2 and one with 1 (a 3-symbol
  code, one note with 1). What you have read shows on the lock's panel ("From the notes you found: ■ ? ? ? ■"), with how many notes
  are still out there; before any, the panel says where to look (and, at the lab, that T cuts it). The hacker drone's first
  symbol still comes on top.
- **Storyline:** no new objective; the Act V heist step ("Pull a heist ...") covers both ways in.
- **Hooks for Fable:** the notes are a plain `cabinet` prop with station `hsclue<i>`; the cut has no sparks yet
  (`H.bd.hs.cut` {on,d,need,x,z} while it burns), so a visual pass could add sparks and a glowing seam.

### Walk around step 6, stage 4: capture, the cell, escape and jailbreak (7 Dec 2026, Opus; for the user to tune live)
File `src/js/16…yd_cell.js`, test `tools/tests/cell.py`, playtest group **Capture**. Untuned: `CELL`.
- **Caught** on a sabotage or heist run (down inside): you wake in a cell at that station (`P.cell`). The weapon, armour, drone and
  tools you carried are taken (gone from what you own); the supplies you carried in are gone. Heat and standing as for being caught.
- **Your seized gear** turns up in black-market stock (back rooms and roaming dealers) as "your seized gear", to buy back at 60% of
  its price (on-foot gear is the vendors' exception, so the ledger is untouched; the credits go to the dealer's owner as any purchase).
- **The cell page:** pay the ransom (1,500 cr, or all you have, to the captor's treasury) and walk out; **try to escape**; or
  **wait**: released after 20 game minutes, standing −5 with the captor. The ship is impounded meanwhile (no undocking, no walking).
- **Escape:** a short stealth run of the cell block (3 compartments, a light guard), a lifted sidearm (the dual pistols), light
  armour, no drone or kit; reach the way out. Free, +15 heat and a known face. Caught again: back in the cell, 10 minutes longer.
- **Jailbreak:** while a pilot is held, every other pilot gets a Jailbreak assignment; the service door at that station offers
  "the cell block"; open the cells and they walk free (no ransom, no wait). **Flag:** guests can't run stealth runs yet (co-op on a
  stealth run isn't built), so for now only the host (or a single player) runs a jailbreak.
- **Storyline:** Act V, "Get out of a cell without paying: escape, or break a friend out".
- **Flag:** losing your only weapon leaves the locker on the carbine as before (it can't be empty); a cheap issued sidearm on release
  could replace it, your call.

### Walk around step 6, stage 5: the mask, uniforms, restricted areas, known faces, the transponder change (7 Dec 2026, Opus)
File `src/js/16…ye_access.js`, test `tools/tests/access.py`, playtest group **Restricted**. Untuned: `ACC`. The user's answer (7 Dec
2026, "Yes"): forged papers, the transponder change, let a sworn pilot dock at an enemy's stations, so sabotage is not only a
contractor's trade.
- **The mask:** O raises or lowers it (free, kept with your kit; on a run and on a public deck). Spotted masked: no witness and no
  recording of your face (not identifiable); but suspicion fills 25% faster. Masked on a power's public deck: +2 heat a minute.
- **Uniforms:** F at a downed guard takes his uniform for the rest of the run; or buy one of a side's on the black market (900 cr,
  worn on your next run through that side's door). In it, that side's guards (not robots or cameras) make you out only within 3 m,
  until you fire or are spotted. The Disguise utility counts as a uniform at the door.
- **The service door wants a way through**, picked each time: standing 25 with the owner; a service pass (black market, 600 cr,
  one use); a bribe (400 cr, +60% a guard tier, to the owner's treasury; refused a quarter of the time: +15 heat); a uniform; or the
  lock (you go in and the first door inside is shut and locked: the hacking puzzle or the torch). A known face can't use a pass or
  a bribe.
- **Known faces** (identified by a side): on its public decks, unmasked and out of uniform, security recognises you in 6 s and
  warns you; still there 20 s later, you are arrested (the cells, stage 4; +20 heat). On a run its guards make you out 60% faster.
  At Hot heat (35) its stations refuse you docking.
- **The transponder change** (black market, 2,500 cr a side): that side's stations let you dock again, a known face or a sworn
  pilot at an enemy's; identified by that side again, it burns.
- **Storyline:** Act IV, "Get past a service door without picking its lock: standing, a pass, a bribe or a uniform".
- **Hooks for Fable:** `bdFoot().mask` (a mask edge in first person, the suit's look in co-op), `f.n.stripped` on a guard whose
  uniform you took, `IW_ART.accFx(H,ev,info)` on 'mask', 'uniform', 'arrest'.

### Walk around step 6: co-op on stealth runs (the user, 7 Dec 2026: "Yup")
File `src/js/16…yf_stcoop.js`, test `tools/tests/mp_stealth.py`. Built on the co-op boarding, as the wreck walks are: the host's
game runs every guard, camera and door; each guest walks their own body in a copy of the same back rooms.
- **Joining:** the host's sabotage, heist or jailbreak run is announced to pilots docked at that station; a guest's own service
  door there shows "Follow <host> in" (the host's way through covers them). In a shared galaxy a guest doesn't go through a door
  alone: the host leads, as on wreck walks.
- **Seen by the same rules:** guards, robots and cameras see guests as they see the host (cone, fill, mask, uniform). Each pilot
  has their own witnesses (`f.witM[pid]`) and recordings, so identified or not is per pilot. A guest's footsteps and shots are
  heard; their X (stun), J (a knockout from behind) and O (the mask) work through the host. The guest's screen shows the stealth
  HUD (the ladder, the marks, their own tally) from the host's word.
- **Loot, each their own:** a vault's credits are shared between the pilots inside when it is cracked; a copied design or war
  picture is copied for each; at a prototype lab a guest's F takes what is left, up to what they carry, into their own bag.
- **Out:** a guest who leaves by the way in, or is inside when the run ends, settles their own armour, supplies, goods (to their
  stash), heat, standing and known face. Down inside when it ends, or the host caught: that guest is caught too (their own cell).
- A guest held in a cell can now be broken out by the host's jailbreak run, with other guests following.
### Black markets in the powers' colonies, behind a hidden way in (the user, 7 Dec 2026)
(user: "Powers colonies should absolutely have black markets." and "The black market should have a secret entrance you have to
learn about.") File `src/js/16…z_bmway.js`; checked in `vendors.py`, `rumours.py`; playtest jump "bmway". *Superseded: the note
under "Charts from the black-market dealer" that a power's colony has no back room.*
- Every colony now has a back room and its dealer (wares, rumours, stolen blueprints, charts, codes and routes, seeded per galaxy);
  roaming dealers visit the powers' colonies too (60% of them add one power colony's system to their round; at a colony in a
  system with no station the dealer is still there). A power's stations keep the house rule (no black market there).
- No standing cost for dealing on a power colony's black market (the user, 7 Dec 2026: no).
- Every back room is behind a hidden way in: a maintenance panel, a false wall, the stockroom door behind the bar or a service
  hatch (seeded per galaxy and place). Until you have learned it there is no door at all: no prompt, no label, a whole wall.
- Learning it: a rumour (the barkeep's paid one, 45%; the talkers you overhear, 20%; a dealer's, 15%; a contact's, 40%, where it
  comes through the rumour system) about this place or another in reach ("The back way into the black market at X: ..."), a lead
  in the journal; or, occasionally, a drone scan: walking within 6 m of it with an on-foot drone in your kit (the drone you would
  take aboard), the drone's sweep finds the hollow, at the places the galaxy seed allows (25% of places; 60% with a scout drone;
  UNTUNED `BMW.drone`). There is no drone flying on the walk-arounds: the scan is the kit's, not a drone you see. Known for that
  place in this galaxy (`P.bmKnown`, saved with the pilot).
- Co-op: each pilot learns it for themselves (their own pilot record: a guest's rumour or drone find is done by the host in its
  name, act `bmway`); or the host shows it: a host who knows the way in, walking the same place as a guest who does not, shows
  the guest (checked once a second on the host; both are told). A guest does not show the host (not asked for).
- Storyline: Act II's chart step is now "Learn the hidden way into a black market, and buy a chart from a black-market dealer";
  its playtest jump ("chart") and the "bmway" jump pre-learn the freeport's way in.
- Hooks for Fable: the plan's `P.bmHid` `{x,z,y,ax,c,w,host,kind,known,pk}`; kinds 'panel', 'falsewall', 'stockroom', 'hatch'.
  Before it is learned (`known` false) there is no door in the plan and the wall is whole: the art may show a seamless or
  barely-there panel there. Learned, it is an unlabelled doorway: the art shows the panel, false wall, stockroom door or hatch
  standing open. `IW_ART.bmFx(H,ev,q)`: 'learn' (learned while you are in the place: a reveal), 'open' (you come within 2.2 m of a
  known way in: the open animation; once per approach).

### Step 6 graphics: cameras, the service door, targets, bodies, the mask (8 Dec 2026)
Graphics only, in `src/js/16…yg_stealthart.js` (after `…yf_stcoop.js`); nothing here decides anything, and every size and time is in `STX` (untuned).
- **Cameras** (`IW_ART.camDraw`): a corner bracket and arm, a hooded head on a knuckle that turns with the sweep, a lens, a lamp under it (green idle, amber suspicious, red recording, a slow blue pip when looped, dark with the head hanging and sparking after an EMP). What it watches is drawn on the deck: a faint sector out to its range, cut at its compartment's walls, brighter along its two edges, with a thin scan beam from the lens to the deck; the sector takes the lamp's colour. Recording lasts one beat of the run's clock, so the red is held 2.5 s on screen (`STX.recT`; display only).
- **The service door** (`P.sabDoor`): a staff door in the owner's metal built out past the wall's ribs (frame, slab, a slit of wired glass, a hazard band, STAFF ONLY / NO ENTRY, a lever), a keycard reader beside it with a winking red lamp. Not solid.
- **Targets**: the run's objective console is marked `a.stx` by what it stands for and drawn as that, inside the console's own footprint or flat against the wall behind: reactor core column, slip control desk under a turning frame of a hull, fire-control rack round a scope, the store's blast door, comms rack and mast, a bank vault's cog door (it rolls aside when cracked), the archive's data stacks, an R&D bench, a caged prototype rack (its bars drop when opened), the cell block's board and master lever, the barred way out. `IW_ART.sabFx`: charges go on one by one while planting and wink faster as the fuse runs down; the blast (flash, fireball, sparks, smoke, soot, fires that burn on, the eye shaken); a virus breaks its screen up and leaves it wrong.
- **Bodies**: a guard out cold folds at the knees and rolls onto his side (toward where there is room), breathing slowly, with stars over his head for a few seconds (sparks first after a stun shot); a dead man still falls flat. Waking, he comes up off his side. A guard whose uniform was taken lies in a grey undersuit, bare-headed.
- **The mask**: on a run, the visor's edge round the screen, under the HUD's own lettering; it slides on and off.
- **Touches** (`IW_ART.stlFx`, `accFx`): a red mark and ring at whoever (or whichever camera) spots you, amber rings where a body is found, a ring up a man as he wakes, sparks at a camera looped or EMP'd, a green pulse when an objective is done, a ring where a uniform is taken.
- Found while doing it: the boarding's first-person view clears the depth buffer before it draws the weapon, so anything drawn from a `post` hook has no depth against the room; these are drawn from `live` instead. Not done: a visor on co-op pilots' figures, anything for `accFx('arrest')`, and guests do not see the host's charges, blast or opened vault (those records are the host's).

### Wreck traversal: vault, climb, ladders, crawl, drop (the user, 7 Dec 2026)
File `src/js/16…zz_trav.js`; checked in `trav.py`; playtest jumps "t_vault", "t_climb", "t_crawl", "t_drop", "t_ladder". Contextual
moves only, no free jump. Seeded per site in wrecks and ruins (large sites most); in a boarding's random layout, about a third of
draws get one buckled bulkhead to vault. UNTUNED `WT`.
- **Vault:** waist-high debris across a compartment (1.1 m, a marked edge both sides). It blocks walking and low shots (cover),
  not a standing shot. Space, facing it within 1.5 m: over it. The AI clambers over it, slower.
- **Climb:** a collapsed deck (a steep slope of wreckage a whole deck up or down, the multi-deck stair data). Walked by everyone.
- **Ladder shaft:** half the deck holes (seeded) have a ladder up the ledge: Space at its foot (facing the ledge) climbs you up,
  Space on the ledge (facing the hole) climbs you down; walking off the ledge still drops you. The AI takes the slope beside it.
- **Drop:** a deck hole beside the slope: walk off the ledge, down a deck with a jolt (6 damage); one way; no AI path through it.
- **Crawlspace:** a 1.1 m side passage off a compartment, its mouth 1 m high: inside you are forced to crouch and slow; a cache
  waits in there sometimes (moved there: the same goods, nothing made). Soldiers and guards crawl it too.
- **Hooks for Fable:** `P.vaults`, rooms with `climb`, `crawl`, `drop` (`P.drops`, a ladder's `lad {x,z,up}`), `P.vents` (each
  crawlspace's mouth: a grille knocked out of its frame), `IW_ART.travFx(H,ev,info)` on 'vault', 'drop', 'crawl', 'ladder';
  each unit's `.trav` and the pilot's `H.trav` ('vault', 'climb', 'crawl', 'ladder'), `H.lad` while on a ladder.

### Zero-g compartments in breached wrecks (the user, 7 Dec 2026)
File `src/js/16…zzz_zerog.js`; checked in `zerog.py`; playtest jump "zerog". Space wrecks (not ruins) have up to two compartments
with dead gravity plating (40% each candidate, seeded per site; never a stairwell, hole, crawlspace, slope or debris line).
UNTUNED `WZ`.
- **Floating:** walking in you lift off. Space pushes you off a wall, the deck or the ceiling within 0.8 m, at 3.6 m/s along your
  look; nothing in reach, nothing happens. The suit's jets (W, A, S, D along your look) nudge you at 0.9 m/s², only up to 2.2 m/s
  (Opus's addition, so a pilot can't be stranded mid-room; the user asked only for pushing off). You bounce off walls, keeping a
  third of your speed. Drifting low (under 0.6 m) out through a doorway into gravity you land.
- **Recoil:** each shot fired afloat pushes you back along your aim (0.18 to 0.9 m/s by weapon).
- **Mag-boots (X):** take hold within 1.5 m of the deck; you walk it at 60% speed with no recoil push; X again and you float.
- **Debris** (3 to 7 pieces a room) drifts and folds back off the walls; where each piece is comes from the clock and the seed,
  so every co-op pilot sees the same. It is not solid.
- **The AI** (guards, scavengers, rivals, your soldiers) walks a zero-g deck on mag-boots at 65% speed; scavengers and rivals
  aboard a wreck wear zero-g gear (art flag `n.zgGear`).
- **Grenades** you throw in zero-g go straight with no lob or drop, bouncing off what they hit until the fuse. The AI's thrown
  grenades are unchanged (they land at a point, as before).
- **Co-op:** each pilot floats on their own machine; the others see a guest's figure on the deck (the host has its position, not
  its height).
- **Hooks for Fable:** `P.zg`, `P.zgDeb` with `wzDebAt(H,d,t)`, `IW_ART.zgDeb(H,rel,list,t)` (stand-in cubes otherwise),
  `IW_ART.zgFx(H,ev,info)` on 'float', 'land', 'push', 'mag', 'bump'; `H.zg {f,h,vx,vy,vz,mag}`; units' `.zg`, `n.zg`, `n.zgGear`.
### On-foot art drawn after the weapon showed through walls: the weapon is now drawn last (8 Dec 2026, graphics only)

**The fault.** The room's draw (`lrDrawRoom`) ends by calling the site's `post` hook. For every combat site that hook is `bdView`, which finished by clearing the depth buffer and drawing the weapon in your hands. The art passes chain onto `post` and call the older hook first, so everything they drew came after that clear with no room depth: it showed through walls and decks. The same happened on public decks once a weapon had been drawn or holstered (`bdPubPost` runs `bdView` first, then the vendors' art).

**What was drawn after the clear** (all of it 3D, placed in the room): the breach (`IW_ART.breachDraw`: plate, charges and lamps, the hole, thrown plate, smoke, the glowing edge, drips, sparks, fireball, flash), the alarm panels (`IW_ART.alarmDraw`), the lockdown's door bars and signs (`IW_ART.lockdownDraw`), the deck art (`dkPost`: arms lockers, safes and their effects), the vendors' racks and smoke on Stations and colonies (`IW_ART.vdPost`) and the service door (`16…yg_stealthart.js`, on `DR_SITE`'s `post`). The concept rooms' fires (`cnPost`) have no weapon and were never affected.

**The fix.** None of those draws moved. `bdView` now stops before the weapon: it sets the lights as it always did and leaves `H._bdHands`; the new `bdViewHands(H,t)` clears the depth buffer and draws the weapon, the cooking grenade and the grenade line-up, and `lrDrawRoom` calls it once, after the site's `post` hooks and `bdPubPost`. So every `post` hook, present and future, draws against the room's depth (opaque parts write depth; the light and smoke are blended with depth test on and depth write off, as they already set themselves), and the weapon still lies over everything. **A `post` hook may draw in the room freely; nothing in the room may be drawn after `bdViewHands`.** The lights each hook sees are unchanged, so nothing looks different except that walls now hide what is behind them.

**Left as they were:** the 2D HUD, the hurt and down washes, the mask's visor edge and the deck map are drawn on the HUD canvas, not in the room, and still lie over the weapon.

**Checked:** before and after screenshots in `/tmp/fable_depth/` (an alarm panel, the blown breach, a strongroom safe and an arms locker: in plain view, behind a wall, and close up with the weapon raised).

### Walk around step 6: heist jobs, payday rumours, dragging bodies (8 Dec 2026, Opus; for the user to tune live)
File `src/js/16…yh_more.js`, test `tools/tests/heistjobs.py`. Untuned: `MOR`.
- **Heist jobs:** a maker's fixer offers a Heist for a rival maker's design (a rival running an R&D project, copied at its home
  lab); a contact from tier 2 offers one for a power's war picture (copied in its archive). Pay: the sale price x1.25 (more by
  contact tier), from the giver's purse, capped as assignments are. Done when you hold that copy; paid in person, and the copy is
  handed over then. Sell it elsewhere first and the job reopens.
- **Payday:** each place's garrison is paid from its vault for one hour in a few (18% of hours, seeded per galaxy and place). On
  payday a cracked vault gives 2.5x (still the owner's treasury, at most 20% of it). Rumours point at vaults ("the pay chest is in
  the vault at…"), true or not by the source's reliability; the service door's vault line says "payday" while it is.
- **Dragging bodies:** on a stealth run G (no companies to order there) picks up the nearest body and drags it behind you at 55%
  pace; G puts it down; taking a hit, going down or firing lets go. A body out of every guard's and camera's sight isn't found.
  Host only for now (a guest's G does nothing yet).
- **Storyline:** Act V, "Pull a heist for someone: a fixer's design or a contact's war picture, delivered".

### Stealth exercise fixes from the user's playtest (8 Dec 2026, Opus)
The user: "I took out the two guards in the main room but my only option was to torch the bay door. A camera's junction box should
not be directly underneath the camera, it just sets the camera off. Once the alarm was triggered the door behind me was stuck
partially open and I could not torch through it."
- **Door labels:** on a quiet run a bulkhead is a lock (`bdGK`), but its label still said "opens when this compartment is clear ·
  T: torch". It now reads "Door lock · F: hack it · T: cut it with the torch" (`stlDoorLabels`).
- **Junction boxes:** a camera's box now stands in the room before the camera's door, on the wall beside the doorway on the
  camera's side, out of the camera's sight through the door (`STL.cam.box`, untuned distances), so you loop it before you step
  in. A room with no door in falls back to the far wall of its own room.
- **Jammed doors:** a body (or you) in a doorway when the alarm goes holds that door jammed open (the lockdown's rule). It was
  passable but looked stuck, and T or F said nothing useful. Its label now says "Door (jammed open): walk through the gap", and
  F or T there says the same. The jammed leaves' art (a 1 m gap) is left for a Fable pass if it still reads as shut.

### Walk around step 6: colony service doors (8 Dec 2026, Opus; for the user to tune live)
The user's answers: at a colony you can hit "its storehouse, its power plant, its treasury vault, its ground defences"; who stands
watch: "Colonists' militia". File `src/js/16…yi_colony.js`, test `tools/tests/colsab.py`. Untuned: `CSAB`.
- **The door:** every colony you walk as a visitor (not your own, nor your sworn side's) has a service door in its Spaceport
  district (the spaceport hall, else the market hall or the pad yard). F lists the four targets; Go in starts a stealth run
  through the colony's back rooms (seeded by the colony). The service door art from stations shows here too.
- **Militia:** basic guards, more of them than a station's garrison (12 at a Town), slower to make you out (65% of a guard's
  suspicion rate).
- **Storehouse** (charges): 35% of every good in the colony's store goes to the Outer drift (troops and colony kits stay).
- **Power plant** (charges): the works stop for 30 min (`c.sabDark`): no farming, no specialty output, no workshop plate and
  wire, no tax, no troops raised. People still eat. The colony screen says so.
- *Superseded (numbers): see "Walk-around tuning, round 1".* **Treasury vault** (the hacking puzzle): a cut of the owner's treasury (1,200 / 2,000 / 3,200 / 4,500 by stage, at most 6% of
  it). Only where the owner has a treasury. Caught inside, it goes back.
- **Ground defences** (a virus): the planet's gate goes dark for 20 min (the planet war's own dark state): no scans, no defence
  fighters, and a power at war there may land and bombard.
- *Superseded: see "Colony cells and colony jobs" below.* **Out:** identified costs heat and standing as at a station. **Caught:** the militia fines you (`BRD.ransom`, to the owner)
  and walks you back to the spaceport. A colony has no cells (flag).
- **Flags:** no door way (pass, bribe, disguise) is needed at a colony; co-op pilots don't follow you in there yet; no
  assignment names a colony yet; the militia wear the garrison's look (a look of their own is Fable's).
- **Storyline:** Act V, "Hit a colony through its service door". Playtest jumps: cs_door, cs_power, cs_def, cs_run.

### The mouse and the interact key on foot (the user's playtest, 8 Dec 2026)
(user: "My cursor isn't aligned in the screen, I can leave the window and it's difficult to control." and "Change F to be the
interact key in all the code please and not E.") Files `src/js/16…zzzz_plock.js`, the walk-around, hotel and boarding key and
mouse handlers; checked in `onfoot_input.py`.
- **Pointer lock:** on foot the view turns only while the pointer is locked. Before, a free cursor turned the view too (by its
  movement, 1.4 times as fast), so the cursor drifted off the crosshair and out of the window. Now a free cursor turns nothing and a
  "Click to look around · the mouse is free" line shows mid-screen. A click anywhere on the view (not on a button or a screen) asks
  for the lock and does nothing else (no shot, no order). When a screen over the view closes (a panel, the dock, the company
  screen, the map, the manual, the playtest menu) the lock is asked for again at once; if the browser refuses (it does for a
  second after Esc), the line shows. Losing the lock clears held keys and the trigger. The first movement after a lock is dropped
  if it is a jump (over 300 px).
- **F is the interact key on foot,** everywhere: the walk-arounds (stations, Depots, colonies, the Lair), the hotel room, boardings,
  wrecks and ruins (which used F already). E no longer uses anything on foot; F also closes a panel (with Esc). In a boarding Q and
  E still lean. Every prompt, panel button, station text, hint and comment on foot says F.
- Left as it was: the corvette's own bridge and crew seats (`cvbridge.js`, `cvcrew.js`: E at the helm, E to leave a seat), a
  capital ship's bridge and not this job's; flight keeps E (dock, land, board).

### Colony cells and colony jobs (8 Dec 2026, Opus)
The user: "Colonies have cells. Just work it in. Jobs do send you to colonies quite frequently in fact." This supersedes the
earlier colony note's fine-and-walk-out and its "no assignment names a colony".
- **Caught at a colony:** you wake in the colony's cell, under the same rules as a station's: pay the ransom, try to escape
  (the cell block, its militia), or wait (released after the set time, standing lost). Gear is seized to the black market.
  While held you can't walk the colony's streets or lift off. (`P.cell.col`; `cellPlace`, `cellIsCol`, `cellFrame` in the cell
  file.)
- **Jailbreak:** a friend held at a colony gets the usual Jailbreak; the colony's service door lists the cell block (no door
  way needed there, as for the other colony targets).
- **Jobs:** a sabotage job from an officer or a contact picks its target among the colonies and stations in reach together, so
  colonies come up in proportion to how many there are. Done when that target at that colony is hit; off if the colony changes
  hands. The colony's service door marks the job's target.
- Playtest jumps: cs_cell, cs_jail. Test: `tools/tests/colsab.py`.
### Interact on F and mining on E, in flight too (the user, 8 Dec 2026)
(user: "Nope, touch both. Switch them all to F." and, on the clash with mining: swap them.) The interact key is F everywhere: on
foot (see above), on the corvette's deck and gunner seats, on a frigate's bridge, and in flight (dock, launch, land on a rock or a
planet, lift off, board a ship, take a turret, hook a jammed ship). Mining moves to E: blast charges, scoop (right-click still
scoops), limpets, the mining laser, the gate lock, ruin digs. Both stay rebindable in the key screen.
- How: the game's logic still reads `act` as KeyE and `mine` as KeyF (`KEY_DEF`); the keys a pilot presses by default are
  `KEY_PHYS` (act F, mine E), and `keyOf` maps a pressed key to its logic code, as it already did for a rebound key. `keyPh(id)` is
  the key pressed for an action (rebound, else `KEY_PHYS`, else `KEY_DEF`); `kb(id)` names it; the gamepad uses it too.
- Opus's judgement on the keys that used "the mining key" for something else: **F (interact)**: boarding a ship with your
  companies (the assault boarding and a co-op guest joining it), walking into a wreck or a ruin on foot (in space and on a planet),
  following the host into a wreck, and the planet war from space (a bombardment run, storming the gate with troops). **E
  (mining / work on the ground)**: ruin digs, core samples and resource rigs, founding a colony, setting down the Hidden Market
  Kit, and landing troops and supplies at a drop zone on the surface: on the ground F lifts you off, so these stay off it.
- Every prompt, hint, flash, lesson and the manual now say F for interact (most through `kb('act')`), E for mining.

### The playtest menu: reachable everywhere, and a loadout (the user, 8 Dec 2026)
(user: "I need the F8 test menu restored, and I need to be able to choose a loadout for that test menu.") File
`src/js/16…pb_ptlo.js`; checked in `playtest.py`. Not found: a cause that hid the menu in the code (the playtest test passed);
the likely causes are F8 being a media key on many laptops and the address losing `?playtest=1`. So:
- **Backslash (\\)** opens it too (the backquote was taken: it shows or hides the touch buttons). The PLAYTEST button is kept on
  top of every overlay (a timer puts it back), shows "F8 or \\", and a click on it frees the mouse.
- **The title screen** has a "Playtest" button beside Launch that reloads the page with `?playtest=1` (in the sandbox it says
  the mode is on instead).
- **The loadout:** the main weapon and its upgrade level (every upgrade of it), the armour and its condition, the two utility
  slots, the grenade type and how many, the medkits, breaching charges and turrets carried, the drone and its upgrade level.
  Presets: starter, everything maxed, stealth kit, breacher; "Jumps' own kit" turns it off. It goes on your on-foot kit before
  every jump (the jump's own drone pick yields to it) and sets the counts at every boarding's start; "Apply now" runs the last
  jump again. The menu shows the loadout in a line. Sandbox only. There are no upgrade levels for armour or utilities in the game
  (armour has its condition; utilities have none).

### Proposal: secret traits and schemes behind the on-foot jobs (user, 8 Dec 2026; agreed in chat, NOT built)
The user: the faction leaders and CEOs are the ones "assigning out these jobs through a broker", and each needs a secretive trait.
Every hidden job on foot (sabotage, heists, colony sabotage, capture, courier, salvage, design theft) is ordered by someone powerful:
a power's leader, the Dread Pirate, or a maker's CEO. The giver a pilot talks to (contact, duty officer, maker's fixer, governor's
aide) is only **the broker** and never names the client. Each of these bosses keeps their public traits (the powers' 14, the Dread
Pirate's 8, the CEOs' 8) and rolls **one secret trait**, which decides what hidden work their brokers post and adds a twist. A new
leader (ousting, succession) or a new CEO rolls a new secret. All numbers to be set when built.

**Schemes (replaces "war plans", the user: "Change war plans to schemes. It's the way another faction leader can learn what his
opposition is scheming to do.")** A boss's **schemes** are the hidden jobs it has out right now (targets, kinds, timing) plus its
secret trait. The ARCHIVE heist (`16…yc_heist.js`, today a power's "war picture") becomes a copy of that leader's schemes, and the
tier-2 contact's heist job asks for schemes too. Sold to a rival leader's broker, the copy tells that leader what its opposition is
plotting, and the AI acts on it: guards doubled at the targets named, the scheming power's relations with the victim fall
(`REL`), or a counter-scheme. This fixes the flag in `16…yc_heist.js` (the AI powers see the whole galaxy, so a war picture changed
nothing): schemes are the one thing an AI leader can't see.

**Secret traits: the powers' leaders**
- **Spymaster:** archive heists for rivals' schemes, intel courier runs; will order a heist on its own ally's archive.
- **Wrecker:** reactor, slip and defence-array sabotage, even in peacetime. Deniable: a pilot caught on its job is disowned (no
  ransom help, standing lost).
- **Embezzler:** vault heists, timed by payday rumours; now and then hires a pilot to rob its own colony's vault and splits the take.
- **Starver:** storehouse and power-plant sabotage in rivals' colonies to make them riot (feeds the rebellions of the
  persistent-galaxy proposal).
- **Hardliner:** capture jobs and viruses on colony defences; its jobs come just before it declares war (a tell).
- **Collector:** salvage from ruins and ancient wrecks; pays extra for relics; buys stolen blueprints.
- **Agitator** (replaced Double-dealer, the user, 8 Dec 2026): stirs rebellion in rivals' systems. Courier runs carrying credits
  and weapons to Rioting colonies, sabotage of the garrison station that holds a restless system, and jobs that keep a system that
  has broken away to the Compact free (its defences hit when its old owner comes to take it back). Its schemes are the rebellions it
  is feeding, so a stolen copy tells the victim which of its systems are being worked on.
- **Clean Hands:** rarely posts hidden work, but pays the most and protects its pilots (pays the ransom or posts a jailbreak).

**Secret traits: the makers' CEOs**
- **Industrial spy:** design theft from rival makers' R&D labs.
- **Saboteur:** a rival maker's slip or store.
- **Fence:** buys stolen designs and blueprints; courier runs to move them.
- **Scrapper:** salvage of battle wrecks, for parts.
- **Squeaky clean:** no hidden work; turns in pilots it catches.
- **Pattern Hunter** (the user, 8 Dec 2026): hunts the builders' relic blueprints (`517_ruins.js`: a blueprint builds a
  Pattern copy of a relic; the Vault's builds the real relic).
  - Its broker posts salvage jobs to ruins, ancient wrecks and Vaults for their blueprints, and **buys blueprints from pilots well
    above any other buyer**.
  - Every blueprint it gets goes into a **pattern vault** in its home station's lab. Its works build Pattern copies from it (from
    real components, like any part; the blueprint itself is information, no material), sold as its own premium line. With a Vault
    blueprint it builds the real relic.
  - **Heist it:** the pattern vault is a heist target at its home station (a hack a tier above a treasury vault). A pilot who cracks
    it takes one blueprint, **the original**: the maker's Pattern line stops, and the pilot keeps it to build Patterns at their
    own Station, or sells it to another Pattern Hunter or a fence. Heat with that maker, as with stolen blueprints.
  - Its schemes are the sites it is hunting, so a stolen copy is a set of leads to where relic blueprints still lie.
  - It competes with a Collector leader for the same finds.

**Secret traits: the Dread Pirate**
- **Jailbreaker:** jailbreaks for captured Unbound crews.
- **Fence:** buys any loot, no questions.
- **Kingmaker:** pays for sabotage against whichever power is winning.

**The Freeport Compact orders no hidden jobs** (the user, 8 Dec 2026: "They are tied into the black market in wheeling and dealing
those jobs though."). It has no secret trait and is never the client. Its freeports are where the trade happens: the black-market
dealers in the freeports deal in the other bosses' hidden work.
- They sell **leads to hidden jobs** (a boss's broker, where to find them and what they're offering), so a pilot can reach jobs
  from bosses they have no contact with.
- They **buy and sell stolen goods of the trade:** copies of schemes, stolen designs and relic blueprints, at a markup.
- The Compact takes **a cut of every hidden job paid out inside a freeport** (a fee from the client's payment to the Compact's
  treasury through `transfer()`, so the ledger stays exact).
- **It stays neutral** (the user, 8 Dec 2026): a pilot caught on a hidden job is never turned in by the Compact, and **its freeports
  are never a hidden job's target**. This changes what is built: today a freeport has a service door with sabotage targets and the
  Compact's vault (`16…yb_sabotage.js`, `16…yc_heist.js`), and payday rumours can point at it; when this is built those go, and
  vault heists point only at the powers' and the Unbound's treasuries.

**Learning a secret:** the pattern of a broker's jobs hints at it; rumours carry it (sometimes wrong, by the source's reliability);
a broker at the top tier of trust tells it; a schemes heist shows it outright. A known secret is worth money: sold to a rival, it costs
the exposed boss standing with the power it schemed against.

**Still to do before building:** the storyline objective (The Silent Gates) for brokers and schemes; every number.

### Proposal: grades in a persistent galaxy (user, 8 Dec 2026; agreed in chat, NOT built)
The user: "The makers were built with a limited galaxy in mind. With an unlimited run everything will eventually be expensive and
grade V." Why: grades only go up (a launch retires the old grade and breaks its stock into ore), ambition raises lines on the galaxy's
age (`RD_AMB`: grade 3 from 2 h, grade 5 from 8 h) with grants from the home power, and a higher grade's recipe costs more. A second
problem: Contractor Rating gates the grades a pilot may fit, so a galaxy selling only grade V would shut new pilots out.

The user's decisions: "What about having a slot count, so a grade I and grade V laser have different slot counts on a ship and you can
only slot certain things? I don't like maintenance fees. I'm fine with a range of goods. I think if the faction's main station falls
the corporations tied to it start over as well. That could make certain parts ultra-rare: they may not get the same tweaks or
upgrades in future runs."

**1. Slot points.** A ship's weapon and other slots become a budget of **slot points**, and a part costs more points the higher its
grade. Starting values: grades I and II cost 1 point, III and IV cost 2, V costs 3. A hull's points start from today's slot counts
(Light Fighter 3, Medium 3–4, Heavy 4–5, miners 2–3, haulers 1–2, bombers 2 plus the torpedo launcher), so a Light Fighter can carry
three grade I lasers or one grade V. High grades become a choice, not an upgrade everyone takes, and low grades keep selling.
- **Only certain things fit:** a hull class also caps the grade it can take (starting values: light hulls up to grade III, medium up
  to IV, heavy hulls and capitals up to V), and the systems (drive, reactor, shield emitter, fire control, armour), which have one
  slot each, follow that cap.
- To settle when built: whether points replace the slot count outright or sit beside it, and each power's design line.

**2. No maintenance fees.** Rejected by the user: no hourly cost for holding a high grade.

**3. A range of grades.** A maker keeps building the lower grades of a line alongside its top grade while they still sell, splitting
its works by sales; a grade is retired only when it hasn't sold for a long time. Freeport makers always keep grades I and II as
standard issue, so a new pilot can always buy and fit something.

**4. A fallen main station resets its makers.** The makers tied to a power's main station (`CORP_HOME`: Halcyon's `tcy` and `bl`,
Varkesh's `hf` and `mg`, Ostrova's `sw` and `ad`) **start over** when that station falls: every line back to grade I, every tweak
gone, new traits rolled. Parts already made keep their grade and tweaks, so a lost maker's grade V parts and tweaked lines become
**ultra-rare**: the restarted maker may never produce the same ones again.
- **"Falls" means stormed or shut down** (the user, 8 Dec 2026): the station goes dark either way, by a storming of its command
  centre (`16…de_bddark.js`) or by sabotage of its reactor (`16…yb_sabotage.js`).
- **The freeport makers reset too** (the user): `mw`, `cw` and `ew`'s makers start over when the Brood knocks their freeport out
  (`271_fpdark.js`).

**Open:** ambition still raises lines on the galaxy's age; with slot points, a range of grades and resets it may need nothing more, or
it may follow demand instead (a maker goes up a grade only when buyers want it and can pay). To check over the week-long run.

### Walk around step 7: mysteries (the user, 8 Dec 2026; building)
The user's answers: cases are **made up by the givers** for now ("Givers make them up"; secret traits will feed AI acts into cases
later); first types **murder, missing pilot, sabotaged ship**; a case spreads over **two or three places** (stations or colonies
near the scene); confrontations **talk-down, arrest, fight and chase**, the chase **in flight too** (a getaway ship made from
nothing: an exception in CLAUDE.md); a missing pilot can end **held captive, found dead, hiding or ran off**; cases come from
**officials, contacts, strangers and fixers** (and governors' aides). File `src/js/16…yj_mystery.js`, test `tools/tests/mystery.py`.
Untuned: `MYS`.
- **The case:** an assignment (kind `case`) built from the giver's seed: a victim, three suspects (a name, a trade, where they
  are), one culprit (none for a missing pilot who is hiding or ran off), a motive, and clues at the scene and one or two places
  near it. Suspects: the culprit; a red herring who shares the culprit's trade, was at the scene and had a reason; a third who
  was elsewhere. A murder from an official, a liaison or a governor's aide may be an agent of another power: exposing it costs
  those two powers relations with each other (Decided: faction-on-faction murders).
- **Clues on foot:** the scene (how it was done: points at a trade), the scene's dock log (who was docked then), talk at the
  scene's bar (the herring's quarrel with the victim), a witness who vouches for the herring, each suspect's own account of where
  they were (ask them), the dock log at the place the culprit claims (it gives the lie), and a record at a lead place (the motive,
  in the culprit's hand). Clues are things to examine and people to talk to, placed in the walk-arounds while the case is open.
  No hacking for clues yet (the puzzle is the boarding's).
- **The case board:** the journal lists each case: the victim, the places, the suspects with a tick box each (suspect /
  cleared, your own marks), and every clue found with who it touches.
- **Accusing:** talk to a suspect and accuse them. *Lay out the evidence:* the culprit confesses if you have found at least
  `MYS.talk` clues against them; otherwise they deny, and by temper walk off, draw, or run. *Call security* (any place with an
  owner): they are held if you have at least `MYS.arrest` clues against them. *Draw on them:* a fight. Accuse the wrong person
  (talk-down or security) and the real one strikes again: a second victim, the pay cut to `MYS.wrongK`; a second wrong accusation
  and they get away (the case fails).
- **Fight:** a short fight on foot in the place's back rooms (the boarding engine), the culprit and `MYS.fight.n` hired guns;
  win and the case is solved (the culprit dead or knocked out). Go down and they get away.
- **Chase:** they run through the back rooms for the hangar; catch them (get close, or drop them) before they reach it. If they
  get there, they launch: undock within `MYS.flee.t` and their ship is breaking for a gate; destroy it, or knock its hull under
  `MYS.flee.give` and they give up. Through the gate, they are gone (the case fails).
- **Missing pilot:** the trail leads from the scene's dock log to a lead place. *Held captive:* solve it, then go in through a
  locked storeroom at the culprit's place (a short stealth run) and bring them out. *Found dead:* a clue at a lead place finds the
  body and the case becomes a murder. *Hiding:* find them and talk them into coming back. *Ran off:* find them; they won't come,
  and the giver pays `MYS.ranK` of the fee for the answer.
- **Pay and standing:** the giver's purse, as every assignment (capped by it); officials' and aides' cases raise standing. A
  failed case costs `MYS.failStand` standing with the giver's power.
- **Host only** for the fights, chases and the storeroom run (co-op guests can examine clues, talk and accuse).
- **Storyline:** Act V, "Solve a case". Playtest jumps: case_offer, case_scene, case_accuse, case_fight, case_chase,
  case_flight, case_free.

### Playtest fixes, batch 2 (the user's playtest, 8 Dec 2026; Opus, untuned)
- **Alarm net down after a hack** (`16…r_alarm.js`, `BRD.alarm.net`): shutting an alarm off (hacking the panel, or the security
  console) takes the whole alarm net down for a while: 75 s, x1.15 basic / 1 / 0.9 / 0.8 elite by guard tier, +3% for each
  compartment, held to 60-90 s. While it is down no compartment clock runs, no one breaks for a panel and a panel pulled does
  nothing (message: dead panel). The HUD shows "ALARM NET DOWN m:ss". When it comes back a compartment's clock starts again only on new
  fighting there; a failed hack, a robot or a tripwire can still raise the ship-wide alarm. Co-op snapshot carries it (`m.anet`).
  Hooks for Fable: `IW_ART.alarmFx(H,'netdown'|'netup',info)`.
- **The emplacement's gunner stays on his gun** (`16…zzz_empcrew.js`): he holds his post (no cover-seeking, no repositioning),
  is not picked as an alarm runner while anyone else in the room can run, and is never pulled into a wave. He leaves only when
  the gun is out of action (wrecked, EMP'd, captured, turned) or you have been out of its arc for `BRD.emp.crewOut` (25 s).
- **Parked craft block shots only where the hull is** (`16…d_boarding.js` `bdHullCover`/`bdHullHit`): the parked craft in a
  hangar (L5 stations, carriers) used to be one big box (up to 6.4 x 9.6 m, 2.7 m tall) that stopped shots through empty air
  around the hull. The box now stays only as a broad test; a shot or a step is stopped only in 0.5 m cells the hull's triangles
  cover, at their real heights. The hangar's craft are drawn at the deck's own height too (`16…z_lairroom.js`: a carrier's
  hangar at -4.5 m drew them at 0; graphics-adjacent, for Fable to look at).
- **Invisible blockers sweep** (`tools/tests/shots.py`): sweeps the shot lines across the big rooms of an L5 station, a carrier and
  the stealth exercise, and names what stops each one (wall, crate, hull, prop); nothing unnamed is allowed. In the stealth
  exercise only the drawn crates block. Not covered: blockers that move (doors mid-swing, bodies, robots).

### One job at a time from each giver (the user's playtest, 8 Dec 2026)
(user: a fixer should have only one assignment until that one is completed.) `16…h_assign.js` (`wkHeld`, the talk) and
`16…zzz_wkone.js` (the offer guard, ordered after every system that adds offers: heists, sabotage, colony, step 7's cases).
- While you hold a giver's job (open, or done and not reported back) he offers nothing new. His talk is about that job: "Done
  with that job yet?", what it is and the time left, with "Still on it." and "I'm dropping it." (the job fails as a failed job
  does: no pay, a step back in his trust); a contact still sells rumours. Once done, his talk is the report back (your pay).
- A stranger gives one job and is gone once it is over (done and reported, failed or run out).
- The three-assignments-at-once limit across givers is unchanged. Checked in `rumours.py`.

### Finding your way to a job, a lead or a chart (the user's playtest, 8 Dec 2026)
(user: given a mission by a fixer to go to a ruin, "no idea how to get there".) File `src/js/16…zzzz_wknav.js`, test
`tools/tests/wknav.py`. The places you want to reach are your assignments (a salvage site, a courier's receiver, the nearest
holding of a capture target's power; a done job points back to its giver for the pay) and your marked or found leads (a bought
chart's site included).
- **Journal:** a "Where to go" section (docked home screen and on foot) lists each with its system and jumps, **Show on map** (the
  galaxy map opens on that system) and **Set course** (the jump route; launch and press J).
- **Galaxy map:** a ring on each target system (assignments cyan, leads amber); the system's panel names them.
- **HUD waypoint** in the target system: a marker with distance and the job's name, pinned to the screen edge when off screen. For
  a ruin on a planet: the planet's landing ring with "fly down to the surface", then over the surface the site itself with "land
  near the marker" until you are down beside it (then the walk-in prompt takes over). Space ruins, wrecks and stations: the place itself.
- Hooks for Fable: `navTargets(P)`, `navHud()`; `IW_ART.navMap(ctx,list,mapXY)` and `IW_ART.navHud(ctx,list)` draw instead of the
  plain markers when present and returning true.
### Step 6 fixes (8 Dec 2026, Opus)
The user: "after you push step 7 do the fixes for step 6 outside of the intel war issue" (war intel waits for the server changes).
File `src/js/16…yk_s6fix.js`, tests `tools/tests/s6fix.py`, `mp_colstealth.py`, and a drag check in `mp_stealth.py`. Untuned: `S6F`.
- **Released with nothing** (the user: "Nothing"): no issued pistol. With no weapon of your own you can't start an on-foot run
  (sabotage, heist, boarding, jailbreak, a case's fight); the message says to buy one from a vendor or buy back your seized gear.
  With no armour of your own you go in with none. A boarding exercise (the station's issue) and an escape (the lifted sidearm)
  are not blocked. Released, the feed says so.
- **Only those on watch** (the user: "Only those on watch"): a stealth run meets a third of the garrison (`S6F.watch`), the rest in
  their bunks: about 11 at a basic Depot instead of 34. A colony's militia is cut the same way (still more on watch than a
  garrison). The cell block and the mystery storeroom keep their own fixed crews.
- **Co-op at colonies:** a guest landed at the same colony follows the host through its service door (as at a station's). A
  station's door in the same system doesn't offer a colony run. Caught there, a guest wakes in that colony's cell.
- **Guests drag bodies:** a guest's G picks up the nearest body; the host moves it behind the guest, and the guest walks at the
  drag pace (`MOR.drag.spd`).
- **The lockdown playtest jump** now stands you at the locked door itself (a random layout could put another station nearer).
- `boardreal.py` passes again (fixed upstream); `walkruins.py` passed on repeat runs.
- **Left for Fable (graphics only):** a look of their own for the colony militia, and a wider gap on a door jammed open.

### Step 6 graphics: the colony militia and the jammed door (8 Dec 2026, Fable; graphics only)
- **Militia** (`16…yg_stealthart.js`, `MIL_ART`, `milLivery`; wrappers on `iwCast`, `iwPart`, `IW_ART.kit`): guards on a run with
  `H.mis.militia` wear colonists' work clothes and improvised armour: a quilted vest, a taped-on scrap plate or pouches, a hard
  hat, cap with scarf, goggles or an open steel pot, tool belts, gloves, mismatched pads; eight outfits dealt so neighbours
  differ; the colony's colour as an armband. Their poses and animations are the guards'. Mystery storeroom runs use it too. A
  co-op guest's copy carries the flag (Opus: `militia` in the `bdin` message).
- **A door jammed open** (`16…l_breachart.js`, `IW_ART.doorLeaves`): the leaves pull back to about 1.6 m clear (from 1 m), one
  leaf leans bent and shudders, amber flickering edge strips, an amber failing bar on the lintel instead of the red lockdown bar,
  a lit sill line through the gap.

### Walk around step 8a: assassinations on foot (the user, 8 Dec 2026; building)
The user's step 8 answers: assassinations first; then colony wars ("One fight per drop zone"), then a new on-foot ancient-vault
hunt ("A new on-foot chain"). For assassinations: a leader or CEO can be hit on foot **"When they're home"**; **"Freelance too"**
(no contract needed); framing: **"Plant a rival's token"**; the guard: **"Elite, scaled by power"**; the way out after the kill:
**"An escape hatch"** (not the way in, no lockdown on the kill). File `src/js/16…yl_assn.js`, test `tools/tests/assn.py`. Untuned:
`MAS`.
- **Who is home:** a power's leader is in the throne room at the home station (`FAC_HOME`) while the flagship is there or not
  flying (a new leader's ship not yet out); a maker's CEO is in the corporate office at the works' host station (`mkAtHome`)
  while no shuttle run is out.
- **The way in:** the station's service door (a way through the door as at any service door) lists the throne room or the
  office when the target is home. A stealth run (the garrison on watch), the target in the last room with an elite detail.
- **The guard:** elite guards beside the target (`MAS.elite`: tougher, alert), their number growing with the power's share of
  the galaxy's systems; for a CEO, the maker's security (fixed `MAS.ceo`) plus the host's watch. The target does not fight.
- **The kill:** shot, cut or a knockout (on the target a knockout is a silent kill). Then the way in is closed to you: the
  **maintenance shaft** beside the target (F: hack it, tier by the place; T: blow it, loud) takes you straight out.
- **What follows:** as in flight: the leader's succession (`succession(f,'killed')`, the new leader's ship out later) or a new
  CEO and the share knock; a black-market contract you hold is paid. Heat only if you were identified (Severe with the power,
  Heavy with the maker's home power), as the decided rule "Heat when caught: only if identified".
- **Framing:** a rival power's **agent token** from a black-market dealer (`ft:<power>`, `MAS.token` cr; on-foot gear, under the
  vendor exception). F at the body plants it. If you leave unidentified, the dead leader's power blames that rival: relations
  fall (`MAS.frame`) and its grudge goes on the framed power; nobody hunts you. Identified, the framing fails and the heat is yours.
- **Caught:** the cell, as on any quiet run.
- **Storyline:** Act V, "Kill a leader or a CEO on foot, and get out".

### Walk around step 8b: colony wars on foot (the user, 8 Dec 2026; building)
The user's answers: "One fight per drop zone"; beside you, "Your side's companies there"; "Objectives shift the numbers"; "Both"
sides; drawn in "The colony's own streets". File `src/js/16…yn_cwar.js`, test `tools/tests/cwar.py`. Untuned: `MCW`.
- **Going in:** in a colony's ground war (the existing planet-war rules), set down at a drop zone as a side's pilot (your
  colony, your sworn side's, or a side that hired you). F lands your troops and supplies as before; with nothing aboard, F
  takes you in on foot.
- **The fight:** the boarding engine's combat in that colony's own district streets (the drop zones are dealt round the
  districts), your side's companies at that zone beside you (one squad at a time, the next following when it falls), the other
  side's companies at that zone holding the district. No civilians; barricades for cover. Losses come off the zone's real
  counts when you come out.
- **Objectives** (a few per fight, seeded): **an artillery post** (F: spike it; the other side loses `MCW.art` of its
  companies at the zone), **a shield generator** (F: charges; their fortification down, `MCW.shield`), **a supply drop** (F:
  take it: their food and medicine at the zone move to your side's: a real transfer, nothing made), **the wounded** (F: get them
  out; `MCW.wounded` of the companies your side lost in this fight come back), **a mounted gun** (F: take it; the other side
  loses `MCW.gun` companies). **The district's key building** (the colony hall or the spaceport): with the district clear of the
  other side, F takes the zone for your side.
- **Out:** back to your lander (the way you came) at any time; losses count. Go down: your companies carry you out if any are
  left, else you are taken (the colony's cell if the colony's side took you; else you wake at your ship).
- Host only for now (co-op guests fight on in the abstract).
- **Storyline:** Act VI (colonies), "Fight at a drop zone on foot".

### Walk around step 8c: the ancient-vault hunts (the user, 8 Dec 2026; building)
The user's answers: "A new on-foot chain" (separate from the Vault); inside a vault: "Unique on-foot gear, An ancient blueprint, A
big haul, A bigger mystery"; "Rare: the full chain; small: short"; the rival: "They take some, you can still go"; where: "Deep
places". File `src/js/16…yo_hunt.js`, test `tools/tests/hunt.py`. Untuned: `MHU`.
- **The ships:** placed with the galaxy (like the ruins and the Vault, so their hauls are real from the start; an older save gets
  them when loaded, the ledger's base reset as the ruins' was): **one rare** ancient ship in a gas giant's Deep band, and
  `MHU.small` **small** ones drifting in deep space (systems with no station). Each is an ancient wreck walked on foot (the
  wreck walk: dark, locked, ancient robots), hidden from scans and probes until its hunt shows it to you.
- **Small hunt:** a lead (a rumour) → a hunt chart from a black-market dealer's charts → one key fragment (the last chamber of
  a named trapped ruin, or an archive heist at a named station) → the ship. Its vault: a Pattern blueprint, ancient parts, and
  **a bigger mystery**: the lead to the rare hunt.
- **Rare hunt (one per galaxy):** a lead (a rumour, rarely, or a small hunt's vault) → the chart → the chart's log decoded by a
  **hacker drone** you own (the journal) → **a collector** in a Halcyon station's public rooms (`MHU.collector` cr) names where the
  two fragments are → **an Ostrova archive heist** and **a trapped ruin's last chamber** → the ship, in a gas giant's Deep band.
  Its vault: **unique on-foot gear** (the Builder's lance, a rifle with an odd trait, or Gate-weave armour: one each per galaxy;
  given straight to you), **an ancient blueprint** (it builds the real relic, like the Vault's), relic parts and ancient
  components, and **a bigger mystery**: an Archivist's log (the existing Vault's trail).
- **The vault:** the ship's last chamber is sealed. Your key fragments open it; without them, T cuts it open (6 s): the alarm
  sounds and the ship's robots wake. A **rival crew** (the existing wreck-walk rivals, a real independent's crew) boards behind
  you on every hunt ship and strips caches; they can't get into the sealed vault before you open it, and what they carry off is
  theirs unless you put them down.
- **The journal** lists each hunt you are on: the step you are at and where to go next.
- Unique drones are not built (a drone needs its own behaviour); Fable draws the unique gear's look.
- **Storyline:** Act VII (the Vault), "Open an ancient vault".

### Rival vault hunters fight (9 Dec 2026, Opus)
The user, after a playtest: "Unless the other Vault hunters are going to engage in a firefight there's not much point in having
them in the race." The cause: a rival on his way to a cache took the boarding drill's "on the move" step, which comes before its
fight, so he walked past you without firing; and he and the ship's robots ignored each other. Now (`16…n_wkrival.js`, applies to
every rival crew on a ruin or wreck walk, hunt ships included):
- **He fights:** a rival with you (or a co-op pilot, or one of your soldiers) in sight stops on his way and fights with the guards'
  own drill (cover, aim that tightens, bursts, venting). He strips no cache while he fights. He spots you by the guards' sight
  (`BRD.g`: 45 m, his facing, 14 m by ear, all round once the alarm sounds); he no longer knows where you are the moment he comes
  aboard (the old "hostile on sight"). The stealth runs' own sight (`STL`) is untouched: rivals were already outside it.
- **He holds his ground:** a moment out of sight of whoever he fights (into cover, a robot behind a crate), he stays in the
  drill for `WKR.hold` (3 s) before walking on, rather than drifting back to the caches mid-fight.
- **He comes after you:** out of sight for `WKR.hold` (3 s), he goes to where he last saw you (within `WKR.chase`, 25 s, of losing
  you), then back to the caches.
- **The vault:** when a hunt ship's vault opens (fragments or torch), every rival standing hears it and makes for it; once it is
  open they can strip it like any cache, so you hold it or lose its haul.
- **Rivals and robots:** a robot fights a rival it notices, by the sight it uses on you; a rival fires on a robot that is awake (or
  one you have turned) and slips past dormant ones. Rivals are always thought for, and so is an awake robot in a rival's
  compartment. A rival or robot put down by the other is not your kill (`B.kills` unchanged); a rival's pack drops as before.
- Untuned: `WKR.hold`, `WKR.chase`. Test: `tools/tests/rivfight.py`; `walkruins.py` now expects rivals not to know where you are
  as they come aboard.
### Mission music (Matt, 9 Dec 2026)
Matt sent four tracks: "Vault hunting music", "Stealth missions", "Colony defense and assault missions" and "Heist music". Each
kind of mission on foot now has its own track (`889_mismusic.js`, `MUS_MIS`), on the existing recorded-music system: streamed from
`music/` beside the game (not embedded; the four add about 7.4 MB to the folder, nothing to `index.html`), loaded when first
wanted, faded in over `MUS_FADE` (4 s) as you go in and out as you leave, replayed from the top after its end, on the Sound panel's
music switch and volume. The first match wins:
- `vault.mp3`: a hunt ship walked on foot (a co-op guest too, by the ship's site).
- `heist.mp3`: heists.
- `colony.mp3`: a colony war's drop zone on foot, either side (attack or defence).
- `stealth.mp3`: every other quiet run (sabotage, assassinations, colony sabotage, cell break-ins, a mystery's quiet way in).
While a mission track plays, the short boarding clip stays quiet. Ordinary ruin and wreck walks and boardings keep what they had.
The tracks are re-encoded to 128 kbps and matched in loudness to the others (about -20 LUFS; the war track -18, like battle);
credits in `CREDITS.md`. **Adding one:** an mp3 in `music/` and a line in `MUS_MIS`. Test: `tools/tests/mismusic.py`.

### Assassinations end in Fable's concept rooms (8 Dec 2026)
The user: "Fable already did corporate office and throne rooms for assassinations." The run is now two stages. Stage 1 is the back-room stealth run on the station's own plan; it ends at "The throne room doors" (or "The chair's office doors"), where F slips through (`asStage2`). Stage 2 is a new `BD_SHIP` mission on Fable's room from `x_concept.js` (`cnPlan`, `H.cn` = the power or 'ceo', `H.cnM` = the maker): the antechamber, then the hall. Stage 1 ends with `M.asNext` set, so `asDone` waits for stage 2; being seen in either stage counts (`A.ident1`). In stage 2 the target takes the seated figure Fable put on the throne or behind the desk (`P.cn.target`), the elites stand at Fable's guard posts, the plan's other people are cleared away, and the plan's flames are drawn (`cnPost`). The retreat is back at the antechamber; the maintenance shaft stands by the target. `cnPlan` now takes the maker from `H.cnM` (it used the first maker). The `as_kill` jump stands you on free floor beside the seated target. Test: `tools/tests/assn.py`.

### The vault drone (8 Dec 2026)
The user: the rare vault's unique drone is "One of these random per discovery", "Rare vault only". When the rare vault opens (`huOpen`), it gives a Builder drone as well as its unique gear; the drone's job is drawn then (`vdPick`, `h.vd`). Four, each built on an ordinary drone so its usual abilities still work (`BRD.drones.<vk>.base`; in a run `B.drone.k` is the base and `B.drone.vk` the vault drone; `bdDK` gives the base's numbers with your upgrades, then the vault drone's `mul`/`set`):
- **GHOSTLIGHT** (`vphase`, a scout): Z sends it straight through walls and doors up to 26 m where you look; it marks through any wall at its full sight.
- **HALO** (`vward`, a shield drone): Z raises a ward around you for 8 s that soaks 140 damage, then 16 s to recharge (instead of the wall).
- **KEYSTONE** (`vkey`, a hacker): the first three hacks each run open at once; it still hacks from range.
- **SPINDLE** (`vlance`, a combat drone): a lance beam, 5× damage, 0.4× fire rate, 95% accuracy.
Untuned numbers in `MVD`/`BRD.drones`. Black markets never sell the unique gear or these drones (a `vdStock` filter; before it, they could list the lance and Gate-weave at no price). Fable draws the four drones, the ward and the beam. Jumps `hu_rare`, `vd_try`. Test: `tools/tests/vdrone.py`.

### Gate-metal art for the vault's things (8 Dec 2026; Fable)
`yp_gateart.js` (wrappers only, no logic): the Builder's lance's own view model (two tines, a lit channel, turning broken rings that whirl on a shot) and beam (blue-white in a violet sheath, rings along it); Gate-weave on the pilot seen by others (scale-weave, lit seams, a chest ring, a broken halo) and on your own sleeves; HUD marks for both; the four Builder drones (GHOSTLIGHT a one-eyed shard drawn as flickering light while phasing, HALO a lens in a gold ring with the gold ward bands around you, KEYSTONE a lit wedge stone, SPINDLE a small lance using the lance's beam), all riding four broken rings. Co-op: `bdcSnap`/`bdcApply` carry `m.ga` (who carries the lance or wears the weave; looks only). The lance's sound is still the rifle's.

### Leaving Beyond's names behind, phases 1 and 2 (9 Dec 2026)
The user chose phases 1 and 2 of the fork plan (https://claude.ai/artifact/2kqYL9SvjCqa5PEwTvGcw1). No gameplay change; the built game differs only in comments, one dev-panel heading and three storage keys.
- **Design file:** `BEYOND_DESIGN.md` is now `PLANETFALL_DESIGN.md`; every reference in CLAUDE.md, the agents, `src/` comments and tools follows.
- **Storage keys:** `dgb_touchOff`, `dg_comms_min` and `dg_sttrack_fold` are now `dgplanetfall.touchOff`, `dgplanetfall.commsMin` and `dgplanetfall.sttFold`. `01_core.js` copies an old key's value to the new key once at load, so no pilot loses the setting.
- **Two tests fixed:** `mp_coop.py` read `dgbeyond.legacy` and `length.py` read `dgbeyond.glen`, keys the game no longer writes; they now read the `dgplanetfall.*` keys.
- **Dev panel:** its "Beyond" section is now "Powers and kits".
- **Tools:** the `beyond_` prefix is gone from the 67 preview tools and sheets (`tools/previews/`, imports in `build_models.py` updated); `dev_beyond.py` is `dev_powers.py` and `mp_beyond.py` is `mp_ships.py`; the browser lock is `/tmp/dgplanetfall-browser.lock`; `fastsim.py`, `fastsim_diag.py` and `duel.py` default to `/tmp/dgplanetfall_sim/` (still `FS_DIR`) instead of another machine's scratch folder.
- **Comments:** the "Beyond:" prefixes and "(Beyond, date)" tags in `src/` are gone, dates kept; "Beyond stage N" reads "design stage N". A few historical notes ("Beyond's saves", "rewritten for Beyond") stay, since they describe where code came from.
- **Root clutter** (`hv*.png`, `esc.json`, `live_out/`, three `run_*.py`) moved to `tools/old/root/`.
- Phases 3 (plain source file names) and 4 (untangling the most-wrapped handlers) are not started.

### Walk-around tuning, round 1 (9 Dec 2026, Opus; for the user to agree)
The walk-around's dials (steps 6 to 8c) were placeholders. This round sets each one against what the game measures, not by feel.
File `src/js/16…yq_vempty.js` (the vault rule), test `tools/tests/vempty.py`; the values sit in each step's own dial object.
- **Measured** (`/tmp` probe on a real galaxy after 3 h of strategic time; every non-player station walked through its service door):
  a Depot, freeport or haven run is 12 to 13 compartments, 9 on the route to the target, about 137 m from the door to the target
  console, 11 guards on watch and 1 robot, 3 to 6 cameras; a home capital (tier 3) is 24 compartments, 14 on the route, about
  270 m, 22 guards, 2 robots and 18 to 21 cameras. The median compartment is 14 to 16 m across, the largest 44 m. Walking on
  foot is 3.3 m/s in back rooms, 1.65 crouched, 5.6 running. Treasuries at 3 h: the powers 380 to 430k, the Compact 285k, the
  Unbound 49k, the makers 20 to 50k, independents 0.3 to 16k.
- **Time model:** door to door, a basic run (out and back, half crouched, about 25 s a compartment waiting or taking a guard,
  20 s a camera on the route, 3 min at the door and dock) is about 10 minutes; a home capital about 17.
- **Pay targets** (the pay ladder, "Pay by activity and risk": mining 16 to 28k cr an hour is the baseline, deep work about 1.6
  times, combat below; "the higher the risk the better the pay"): a stealth run at basic guards pays about the mining baseline
  (about 21k an hour), rising to deep-work rates against a home capital's (about 42k an hour), since being caught costs the kit
  you carried (a rifle, medium armour and a drone: about 5,000 cr, bought back at 60%) and the ransom. Case work is steady and
  safer, like intel work (about 14k an hour, "steady below mining").
- **Decided (the user, 9 Dec 2026): a cracked vault stays "Empty until its next payday".** A station's vault or a colony's
  treasury vault, once cracked, gives nothing until a payday hour of that place begins (18% of hours, so about 5.5 h on
  average); the door says "cracked lately: empty until its next payday" and going in for it is refused. Caught inside, the money
  goes back and the vault is full again. A colony's payday is seeded the same way on its own key; it refills the vault but gives
  no 2.5x bonus. Before this a pilot could crack the same Depot vault every ten minutes. Playtest jumps find every vault full.

| Dial | Was | Now | Why |
|---|---|---|---|
| `SAB.pay` (a sabotage job's base) | 2,200 | 2,600 | with a reactor's 900, a basic run pays 3,500: about 21k an hour at 10 min |
| `SAB.tierK` (new: the job's pay by the place's guard tier) | none (flat) | 1, 1.5, 2.2, 3.4 | a home capital's reactor was paid like a Depot's; now 11,900 for a 17 min run against 22 elite guards: about 42k an hour |
| `HST.vault` Depot / freeport / Station / capital | 2,500 / 3,500 / 4,000 / 6,000 | 3,500 / 3,500 / 6,000 / 12,000 | the same ladder as sabotage (a capital's 12,000 is about 42k an hour); `HST.vaultK` 8% still caps a haven's at about 3,900 (the Unbound hold 49k) |
| `HST.intel`, `HST.rd` (a war picture, a design, sold) | 3,000, 3,500 | 4,500, 5,000 | a run and a trip to a buyer at war is about 15 min: about 18 to 20k an hour |
| `HST.dupK` (new) | none | 0.25 | a buyer who bought that power's picture (or that maker's design) within `HST.intelT` (45 min) pays a quarter: before, one archive could be copied and sold over and over |
| `CSAB.vault` by colony stage | 1,200 / 2,000 / 3,200 / 4,500 | 2,000 / 3,000 / 4,500 / 6,000 | a little under a station's (the militia are slower to make you out); `CSAB.vaultK` 6% still caps it |
| Colony sabotage jobs | the station job's price | `SAB.pay` + the colony target's own (storehouse 600, power plant 900, vault 500, defences 700) | the colony job kept whatever the station job beside it had been priced at |
| `MYS.pay`, `MYS.perPlace` (a case) | 1,600, 300 | 4,000, 1,500 | a case over two or three places with jumps between takes about 25 to 30 min: 5,500 to 7,000 is about 13 to 14k an hour, intel work's rate; before it was about 4.5k |
| `STL.cam.p` (a compartment's chance of a camera, by guard tier) | 35, 50, 65, 80% | 30, 40, 50, 60% | a home capital had 18 to 21 cameras, about 11 on the route, each a junction-box puzzle (over 3 minutes of puzzles a run); now about 14, 8 on the route; a Depot keeps 3 to 4 |

**Kept, and why** (each still in its object):
- *Superseded (numbers): see "Playtest: slower stealth detection".* **Stealth sight and noise (`STL`):** a guard sees 30 m (the median room is 16 m, the biggest 44 m, so a long hall still has a
  blind end), a cone of about 104 degrees, at once within 1.8 m; suspicion fills in 0.7 s point blank, about 2.7 s at the edge
  of sight, which leaves time to duck back. Footsteps reach a third of a median room on tile (5.5 m), half on grating (9 m), and
  crouching cuts them to under 3 m. A knockout lasts 240 s: a basic run is about 6 minutes inside, so a guard dropped early
  wakes as you leave (pressure without a lockdown). These need the user's hands to judge further.
- **Sabotage (`SAB`):** charges 4 s, fuse 90 s (the route back from a Depot's target is about 80 s crouched, so walking out
  beats the fuse easily and crouching all the way only just does); heat 25 for being identified (Hot is 35, so identified with
  two kills shuts that side's docks to you); the darkness timers (20 to 40 min) are the in-flight core-dark rule's scale.
- **Heists and payday (`HST`, `MOR`):** payday 2.5x, at most 20% of the treasury: with the vault empty until the next payday a
  pay chest is a rare jackpot (a capital's 30,000 on its payday), announced by rumours. Heist jobs pay the sale price x1.25.
- **The cell (`CELL`, `BRD.ransom`):** the ransom 1,500 against a 20 minute wait (5 to 9k of the baseline's income): paying is
  the sensible choice unless you are broke, which is what waiting is for. Seized gear back at 60%.
- **Access (`ACC`):** the bribe (400 cr, +60% a tier: 1,100 at a capital) against a pass (600, one use) and a bought uniform
  (900, one run) or the Disguise utility (1,500, kept): the reusable kit costs most. Masked on a public deck, 2 heat a minute
  reaches Hot in about 17 minutes. The transponder change 2,500 is half a Depot vault run.
- **Assassinations (`MAS`):** the agent token 2,500 (the transponder change's price); a frame costs relations 25 (war is -50,
  so a framed murder takes a cool pair half way).
- **Mysteries (`MYS`):** 3 clues against the culprit for a confession and 2 for security to hold them (of about 5 that touch
  the culprit), a wrong accusation 0.6 of the pay, ran off 0.5, a failed case 4 standing, the getaway 300 s to undock.
- **Colony wars (`MCW`) and the vault hunts (`MHU`, `MVD`):** not changed. Their effects (a quarter of the companies at a zone,
  charts at 900 and 2,500, the collector's 2,000) move ground wars and the hunt chain, which need a war check or a playtest to
  judge; flagged for the user.
- *Not in this round:* step 5's assignment pay (`WKA`: salvage 900, courier 300 + 150 a jump) is far below these and the pay
  ladder too; it is outside steps 6 to 8c, flagged for the user.
### Walk-around missions that move the galaxy: agreed (the user, 9 Dec 2026; building)
The user's thread "Tie walk-around missions to the galaxy". Design doc: https://claude.ai/artifact/Fq7zAB4QdV5RAVDr4B4kLu. The user
took every recommendation on its six questions (decision cards, 9 Dec 2026):
1. **A case's verdict moves the place's loyalty and the powers' relations** ("Place's loyalty and power relations"): solved +5
   loyalty at the scene and the exposed boss loses relations with the place's owner; a wrong accusation −5; a failed case −8.
2. **AI pilots take broker jobs out of view, at a low rate** ("Yes, at a low rate"): independents take a broker's job and it
   resolves as the same real effect (a timer, a transfer, a relation), so schemes play out with no player; war check after.
3. **Every case comes from a real scheme** ("Every case from a real scheme"): the culprit works for a real leader, CEO or the
   Dread Pirate; givers no longer make cases up.
4. **On-foot work changes colony loyalty directly** ("Yes, at starting sizes", untuned): a blown storehouse or power plant −10,
   solved case +5, wrong accusation −5, failed case −8.
5. **Freeports are neutral** ("Yes, freeports are neutral"): their service-door targets and the Compact vault heist come out.
6. **The storyline map as in the doc** ("Yes, as in the doc"): v_dealer → III; v_decks, v_safe, v_lock, v_case → IV; v_colsab →
   VI; v_assn → VII; new steps: hotel and street (I), on-foot vendor and locker (II), colony tram (II), courier (III), walk your
   Depot (IV), board and take a ship or base (IV), hidden work from a broker (V), learn a boss's secret (VI), steal and sell a
   boss's schemes (VII). A finished act stays finished.
The mission-by-mission effects are the doc's table: the secret traits and schemes proposal above (8 Dec) as agreed, plus: a caught or
identified pilot names the client (a Wrecker disowns), relations fall between client and victim; the archive heist copies schemes;
courier packets act on delivery (Agitator arms, Spymaster intel, Fence goods); a flight recorder names the killer (relations); a
killed boss's schemes die with it; Clean Hands pays ransom, a Jailbreaker Dread Pirate posts jailbreaks. Build order: 1 secret
traits and brokers; 2 schemes and the AI's use of them, AI pilots taking broker jobs; 3 mission effects; 4 the Compact's dealing,
freeport targets out; 5 learning and selling secrets; 6 storyline; 7 checks (ledger, mp, war check). Constants in `WKG`, untuned.
- **A declared player faction is a target of schemes** (the user, 9 Dec 2026: "Schemes need to include a player faction once
  declared meaning the ai will take actions against it."). Once a pilot declares, the AI bosses' schemes can name that faction's
  Depots, Stations, colonies and treasury as targets (sabotage, heists, colony unrest, captures, cases at its places), and AI
  pilots take those broker jobs out of view as they do against the powers. A stolen copy of a boss's schemes warns the player
  faction what is aimed at it. Relations effects use the declared faction's own standing with each power (its row on the
  Allegiance tab) where the powers would use `REL`.

### Stage 1 as built: secret traits and brokers (9 Dec 2026, `16…yq_secret.js`, test `tools/tests/secret.py`)
- Every boss has a secret trait, `scSecret(boss)` (a power id, 'pirate', or 'corp_<maker>'): rolled from a hash of the galaxy seed
  and the boss's identity (leader name and number; the Dread Pirate's; the CEO's maker, generation, appointment time and public
  trait), so the host and guests agree without sending it, and a new leader, Dread Pirate or CEO rolls again. Kept on the leader
  (`L.sec`), the Dread Pirate (`D.sec`) and the corporation (`c.sec`).
- **Name clash:** the Dread Pirate already has a public trait "Kingmaker", so its secret of that kind is **Kingbreaker** (pays for
  work against whichever power is winning). Rename if you prefer.
- Brokers (`scBossOf(g)`): contact → its patron (none for the Compact's), duty officer and liaison → their power, fixer → its maker's
  CEO, a governor's aide → the colony's owner (a power or the Unbound; none at a Compact world), a stranger → none. Their role line
  ends "a broker"; the client is never named.
- The secret weights the broker's hidden offers (`SC_W`, untuned: each offer kept with `WKG.keep` × weight): Clean Hands keeps
  35% and pays 1.5x; Squeaky clean offers no hidden work; Collector and Pattern Hunter pay 1.4x for salvage. Cases are never filtered.
- An assignment taken records `a.boss` and `a.sec` for the later stages. The older on-foot tests switch `WKG.on` off so the kinds
  they test are always on offer.

### Stage 2 as built: schemes (9 Dec 2026, `16…yr_schemes.js`, test `tools/tests/schemes.py`)
- **S.sch[boss]**: up to `WKG.schN` (3) open schemes, topped up every `WKG.schPer` (15 min), lapsing untaken after `WKG.schLife`
  (1 h), all dropped when the boss changes (new leader, Dread Pirate or CEO). Made by the secret trait from real targets
  (`scMake`): Spymaster archive heists or intel courier runs (its ally's too); Wrecker reactor, slip or array sabotage (even at peace);
  Embezzler vault heists; Starver colony storehouse and power-plant sabotage; Hardliner captures against its worst enemy or relay
  and array sabotage; Collector and Pattern Hunter ruin salvage, Scrapper capital wrecks; Agitator arms runs to a restless rival
  colony's system or its ground defences; Clean Hands one now and then; Industrial spy R&D heists, Saboteur a rival maker's slip,
  Fence and Jailbreaker courier runs; Kingbreaker sabotage on the strongest power. Squeaky clean schemes nothing.
- **Victims include a declared player faction** (`pf:<founder>`): its Depots, Stations and colonies are targets like a power's.
- **Brokers offer schemes** (within `WKG.schReach` 6 jumps of where you meet them) as ordinary assignments with the scheme's target;
  never against your own power or faction. Taken, the scheme is yours; paid, it is done (`scDone`, stage 3's hook); failed or dropped,
  it reopens. A broker's vault heist is done when you crack that vault and get out.
- **The archive copy is schemes** (the player-facing "war picture" wording is now "schemes" throughout): the boss's open schemes,
  its secret and its name. Sold to a duty officer of a power it names (or, as before, one at war with the schemer): guards doubled
  at the named places for `WKG.guardT` (45 min, `sabGar` x2), relations −`WKG.relSold` (8), and a counter-scheme (sabotage) from the
  buyer against the schemer. The journal lists copies you hold, in red where aimed at your own faction.
- Not yet: AI pilots taking schemes out of view (the user's answer on the 30 Nov off-screen rule is pending); a player faction
  acting on a copy beyond reading it; colony militia doubled (only station garrisons are).

### Stage 3 as built: what on-foot work does to the galaxy (9 Dec 2026, `16…ys_schfx.js`, test `tools/tests/schfx.py`)
All numbers untuned, in `WKG`.
- **Caught or identified on a broker's job** (station or colony sabotage, a heist): the victim learns the client. Relations
  between victim and client −6 (`relCaught`; a declared faction's standing with that power if the victim is a player faction); a
  maker's CEO exposed is replaced by its board (new CEO, new secret, its schemes die); a Wrecker disowns you instead (the client
  hidden, −4 more standing with the victim); a Clean Hands client pays your ransom from its own purse and you walk out ("Your
  client paid …"). Nothing for freelance runs.
- **Colony loyalty:** storehouse or power plant blown −10 at once; a saboteur caught by the militia +3; a case solved +5 at the
  scene, a wrong accusation −5, a failed case −8 (a station scene: its owner's colonies in that system).
- **Cases from schemes:** every case with a culprit has `cs.boss` (the old agent power if any; else a power other than the scene's
  owner or the Dread Pirate; a sabotaged ship prefers a Saboteur CEO). The record clue adds "a credit chit traced to <boss>". Solved,
  the boss is exposed as above (relations −`MYS.rel`, 12, as the old agent murders; a CEO replaced).
- **Scheme courier packets:** an Agitator's arms run, delivered, −6 loyalty at its colony; a Spymaster's sealed report gives the
  client the receiving power's schemes, acted on as a sold copy (guards, relations, counter-scheme).
- **Flight recorders:** a capital wreck records who killed it (`s.lost`); its recorder handed in on any salvage assignment drops
  relations between the wreck's power and the killer by 4 (once per wreck).
- **A leader killed** (`succession(f,'killed')`, on foot or in flight): its home system's colonies −3 loyalty; its schemes die.

### Stage 4 as built: the Compact deals and stays neutral (9 Dec 2026, `16…yt_compact.js`, test `tools/tests/compact.py`)
- **Freeports are neutral ground** (the user's "Yes, freeports are neutral"): their service door lists nothing ("The Compact keeps
  its freeports clean: no work here."), no vault heist, payday rumours never point at a freeport vault, no broker's sabotage or heist
  names one. Compact colonies (not freeports) can still be hit. *Superseded:* the freeport targets and Compact vault of "Walk around
  step 6, stage 2/3". `mp_stealth.py` (which ran its co-op sabotage at a freeport) turns `WKG.on` off.
- **A dealer's "Any work going? Anything you'd buy?"** (back room or roaming; key 4, "Never mind" is now 5): up to 3 schemes of
  bosses whose broker is more than a jump away, with where the broker stands; buying a name costs 300 cr (to the dealer's owner)
  and holds that scheme for you 30 min; that broker (any of the boss's duty officers for a power) offers it to you however far
  the target is. Journal: "Names you bought".
- **Copies:** a dealer buys a copy of schemes or a design for 60% of the official price (from its owner's purse) and sells it on:
  schemes to the first power they name (that power pays the dealer's owner, `HST.intel` capped as assignments are, and acts on it:
  guards, relations, counter-scheme), a design to a random rival maker (which skips its design stage, as a fixer's purchase does).
  Dealers don't yet sell copies to pilots.
- **The cut:** a hidden job (an assignment with a client) paid in a freeport pays the Compact 10% of the fee, out of what you get.

### Stage 5 as built: learning and selling a boss's secret (9 Dec 2026, `16…yu_secknow.js`, test `tools/tests/secknow.py`)
- **For certain:** a copy of a power's schemes (the archive heist) shows its leader's secret; a contact at tier 3 answers "Who are we
  really working for?" with the client and its secret. Kept in `P.secKnown[boss]` while that boss lasts.
- **A hint:** after 3 paid jobs for one boss (`WKG.hintN`), the journal says what kind of work it favours (`SC_HINT`), without the name.
- **Rumours:** up to 2 bosses whose home is in reach join a place's rumour pool (`WKG.rumN`); true by the source's reliability,
  false ones name another trait from the same list. Journal: "The bosses behind the work".
- **Selling:** a duty officer of another power buys a known leader's (or the Dread Pirate's) secret for 1,500 cr from its treasury,
  and relations between buyer and that leader −5 (`WKG.secRel`); a fixer buys a rival CEO's. Once per boss per buyer.

### Stage 6 as built: walk-around work in the storyline (9 Dec 2026, `16…yv_wkacts.js`, test `tools/tests/wkacts.py`)
- **Moved** to the act where a pilot first meets them: the dealer (III); deck walking, safe, lock and the first case (IV);
  colony sabotage (VI); the assassination (VII).
- **New steps:** I a street walk (`street`); II buying from a vendor (`ok:vdbuy`) and a tram ride (`tram`); III a courier job for
  a contact (`ok:wkgive`); IV walking your own base (`ownqm`) and winning a board game (`bdwin`); V a broker's job (`brokerdone`);
  VI learning a boss's secret (`seclearn`); VII selling a scheme copy (`schsold`).
- Act II's "Getting ready" cash is 4,800 (2,500, about 800 for a dealer's chart, about 1,500 for on-foot gear).

### Walk visuals: a polish pass on every on-foot place (graphics, 9 Dec 2026; approved by the user 8 Dec 2026)
A graphics-only pass on the walk-around layer (the Lair, Depots and Stations, power stations and freeports, colony streets, boarding decks, the hotel). Nothing in it touches where you stand, what blocks you, a store, the ledger or a multiplayer message. All of it is in `src/js/16…_walkfx.js` (tunables in `WKFX`; `WKFX.on=false` draws the frame as it was), with three small hooks elsewhere: new uniforms in the mesh shader (`12_render.js`), one line in `lrDrawRoom` that draws the shadows, and one line in `iwBots` that notes where each robot was drawn.
- **Lighting (the grade).** The mesh shader takes a few more uniforms, every one neutral at zero, which is how flight leaves them: `uHS`/`uHG` add to the ambient on faces that look up/down along `uUp` (a cooler sky above, a darker, warmer floor bounce below), `uKey` lifts the key light where it is weak (a room's .2 nearly doubles; a hull's .62 is left alone), `uRoll` is the knee of a soft highlight roll-off on lit surfaces (glows are not touched), so pale walls stop clipping to white. The walk sets them round `lrDrawRoom` and `htDrawRoom` and zeroes them after. Each site's own ambient and sun values are unchanged, so the wreck's dark, the breach flash and the alarm still work as they did. Tunables: `WKFX.sky`, `.ground`, `.key`, `.roll` (indoors) and `.skyOut`, `.groundOut`, `.keyOut`, `.rollOut` (under the open sky).
- **Depth haze.** `uFog` (colour, the most it hides) and `uFogD` (per metre): indoors the haze is the style set's wall colour tinted by its lamp colour; on colony streets it is the sky's horizon colour (so it follows the hour and the weather); it eases between the two as you pass a door. Glows cut through it; see-through and added-light surfaces fade out with it. Tunables: `WKFX.fogIn`, `.fogInMax`, `.fogOut`, `.fogOutMax`, `.fogLamp`, `.fogLum`, `.fogDark` (wrecks).
- **Contact shadows.** Soft dark patches multiplied onto the floor after the room is drawn: a rounded rectangle under every solid prop (built once per room from the plan's own list of solids, `Pl.sol`), a disc under each person and robot (a drone's is fainter the higher it flies), an oval under each hull on its cradle. They fade out with distance. Tunables: `WKFX.sh` (`prop`, `person`, `bot`, `hull` darkness, `soft` edge, `fade`, `max` solid size).
- **The eye.** Movement itself is unchanged (same speeds, same collision, still instant). Only the camera eases: it follows your feet with a 60 ms lag (an eased start and stop; none on a boarding deck, where the aim must stay exact), the head bob fades in as you move and out when you stop (it used to freeze mid-step), a slight sway and a 1 degree lean on a sidestep, and 5 degrees more field of view at a run. A jump of more than 1.6 m (a quick-menu hop, a tram, a test) snaps. The hotel gets the same. Tunables: `WKFX.cam` (`lag`, `bob`, `run`, `sway`, `lean`, `fov`, `snap`).
- **Cuts.** A 0.4 s fade up from black when a walk starts or ends, on a tram ride, and between the hotel and the street: an overlay over the 3D view only; nothing waits for it (`WKFX.fade`, off with reduced motion).
- **Not done:** a true fade out before a cut (it would need the state change delayed), shadows in the hotel room, walls' base darkening (walls are not in the solids list), and the people's walk cycle (no clear jank seen).
- **Checks.** Flight is identical: one paused flight frame drawn with the new shader and the old one, 4,816,000 bytes read back, none differ. `lairwalk_shots`, `people_shots`, `colwalk`, `depotwalk` pass with the ledger exact. Before and after screenshots: `/mnt/project-files/walkvisuals/`.

### AI broker jobs: the live stealth bot, and two fixes to a quiet run's start (9 Dec 2026)
The user: AI pilots do take broker jobs out of view ("Yes they do. Commit"), on the recommended "calibrate from live runs first".
- **The bot** (`tools/calib_stealth/bot.js`, `runner.py KIND N OUT.json`, KIND sab|hs|cs): a scripted pilot that runs real quiet
  runs through the game's own stealth engine. It walks crouched along `bdPath`, backs off along its trail when a guard or camera
  grows suspicious, knocks out an unaware guard from behind (J), hacks door locks with a Mastermind solver (4 s a guess, an
  assumption), plants or cracks at the target, and walks out; once spotted it runs for the way out.
- **First result:** spotted within 4 to 40 s at every tier (6 runs, depots and home cores), the target never reached. It does not
  stand in for a pilot yet, so its numbers are not used. Asked the user how out-of-view jobs should be measured instead.
- **Two bugs it found, fixed** (`stlInit` in `16…y_stealth.js`; test `tools/tests/stlstart.py`): a quiet run's first frame is the
  boarding's own tick, before the stealth rules start. (1) A guard within earshot of the way in could be marked as having seen you,
  so the run began spotted. (2) Your companies (taken off for a quiet run, but present on that frame) could fire, which started the
  first compartment's alarm clock: a guard ran for the panel and pulled the alarm about 15 s into the run. `stlInit` now clears
  every guard's sight, the frame's beams and every alarm clock and runner. The test checks ten entries start unseen with no clock
  running (in its galaxy it did not reproduce the old fault; the bot's runs did, on two of three entries at one station).

### AI pilots take broker jobs out of view: as built (9 Dec 2026, `16…yw_aibroker.js`, test `tools/tests/aibroker.py`)
The user chose "From pilots' own live runs" (the measuring bot above could not stand in for a pilot): nothing out of view is
resolved by a number that was not measured live (the 30 Nov rule).
- **The record:** every real quiet run a pilot finishes is counted by kind and guard tier: `sab:<tier>` (a station's service
  door), `hs:<tier>` (a heist) and `cs:<stage>` (a colony's service door). Each count keeps the joint outcome (done, identified,
  caught) and the time inside. It is kept in the galaxy (`S.stlRec`) and pooled in the browser (`dgplanetfall.stlrec.v1`), so a new
  galaxy starts from every run played there before. Playtest pages, training, jail breaks and guests' copies don't count.
- **The take:** every `WKG.aiPer` (300 s), an open scheme that no pilot holds or has reserved is taken, at `WKG.aiTake` (0.25) per
  check, by the nearest docked independent within `WKG.aiReach` (6) jumps. The scheme must be a sabotage at a station or colony
  (not a colony vault) or a vault heist, and its record needs `WKG.aiMin` (5) live runs. The independent flies the lanes as on any
  run. If it is shot down or retires, the scheme opens again.
- **The run:** the independent stays inside for the record's mean time, and the outcome is drawn from the record's own outcomes.
  - Done: the pilot's effect (`sabApply`, `csApply` with its loyalty loss, or a vault's cut into its purse), and the boss pays the
    broker's fee (`scPay`).
  - Identified or caught: `scExpose`, unless the boss is a Wrecker.
  - Caught: the ransom goes from its purse to the owner (a Clean Hands boss pays it).
  - Not done: the scheme opens again.
  - A chronicle line names the independent when it is done or caught. Credits only move by `transfer`, so the ledger stays exact.
- **Until pilots have played enough quiet runs of a kind and tier, no AI pilot takes that kind of job.** A war check (`fastsim`)
  has no player runs, so it is unchanged by this. Its effect on balance shows only in played galaxies.
- *Not here:* archive and R&D heists, colony vaults, courier, capture and salvage schemes for AI pilots.
- `indep.py` fails two checks ("upgrades its systems", "systems fall as salvage": `GATES[sid] is not iterable` in `openWorld`).
  The same checks fail on main without this change, so they are not caused by it. Flagged.

### Labels over people and stations on foot (the user, 9 Dec 2026)
"That duty officer label is a bit much." The floating label over a person on foot (a duty officer, liaison, fixer, contact,
governor's aide, stranger) now shows only their name; their role line ("Halcyon · Lumen Exchange · a broker") is no longer drawn
over their head. It stays in the F prompt at the bottom of the screen and in their talk window, so a broker still reads "a broker"
there as agreed. Every other station's grey second line shows only while you are near it and not standing at it: once you stand at
it, the F prompt already says the same thing. (`682_interior.js`, the walk-around overlay; the Lair's own overlay is unchanged.)

### Plain source file names, phase 3 of the fork plan (9 Dec 2026)
The user asked for phases 3 and 4 of the fork plan (https://claude.ai/artifact/2kqYL9SvjCqa5PEwTvGcw1). Phase 3: the 260 add-on files `16…_name.js` (load order once set by ever-longer z-chains, up to 34 z's) are now `NNN_name.js`, numbered 100 to 877 in steps of 3 in the order of `src/ORDER.txt` (`16_expansion.js` is `100_expansion.js`, `16f_factions.js` is `103_factions.js`, the last walk-around file is `877_walkfx.js`). Driftgate 1's core files (`01_core.js` to `15_multiplayer_dev.js`, `17_main.js`) keep their names. Every reference in comments, docs, agents and tools follows (559 in 235 files). `ORDER.txt` alone sets the order, so a new file takes a free number between its neighbours and a plain name. Check: the built game is byte-identical to the one before once old names are mapped to new. `onfoot_input.py`'s audit, which picked the on-foot files by their z-count, now takes every file numbered 670 or later except `874_cockpit.js` (the same 69 files plus the hotel).

### Door signs stay inside their room (the user, 9 Dec 2026)
Matt saw a "…RIVATE" sign poking through the wall of the Forge hall beside the Service passage door. It was the stairwell's
locked-door sign ("Service passage · PRIVATE"): door signs are sized to their text (up to 6.4 m), and a door near a corner of a
narrow room (the 5.8 m stairwell, passages, the Combat information centre, boarding hangars) slid the sign through the side wall
into the room next door. An audit of 360 boarding layouts found such a sign in about one in three, and every freeport and station
walk had three (stairs, office, upper passage). Fixed in `iwBuild` (`682_interior.js`): a door sign is clamped to its own room's
wall (0.15 m clear) and slid along the lintel away from the corner; the lettering shrinks to fit when it must.

### Wanted in space: on-foot heat follows you out (the user, 9 Dec 2026)
(user: "Not sure my gained heat on foot is following me in space?") Heat was already one number per power (`P.heat`), shared on
foot and in flight, but in flight it only made customs scans a little likelier (which matter only with contraband aboard), it
cooled 3 a minute (25 heat from being seen on a sabotage run was gone in about 8 minutes), and ships turned hostile only after
you ran from a scan. The user chose **Wanted in space** (`880_wanted.js`):
- **Hot (35 and up):** a patrol, escort, picket or frigate of that power within 900 m in its space stops you at once (a 3 s scan,
  shorter than customs' 5 s), contraband or not. **Pay** a fine of 20 cr a point of heat (to that power's treasury by
  `transfer()`, standing −3, heat drops to 15, Warm), **bribe** (half the fine; refused as any bribe can be, and a refusal adds
  heat; if it works heat drops to 30, Warm) or **run** (the usual run: heat ×2 +40, hunted). Contraband found on a wanted pilot is
  handled as before, with the wanted fine added to the surrender fine. No answer in 15 s pays the fine. After a stop the same power
  leaves you be for 90 s.
- **Burning (70 and up):** that power's ships attack on sight, whether or not you ran from a scan.
- **Cooling:** heat cools at half its usual rate while you are out flying (docked or on foot it cools as before; the Lair, the
  hotel and the beds still speed it up).
- Sworn pilots are not scanned, as before. Credits only move, so the ledger is unchanged. UNTUNED: `WNT`.
- Test: `tools/tests/wanted.py` (in the quick suite): a clean pilot at Warm is not stopped, at Hot is; paying, a bribe and running;
  Burning hostile without a run; flying cools at half speed; a live patrol stops a hot pilot once and not again at once; ledger
  exact throughout.
### Throne room playtest fix: the ruler seated, the pilot free to walk (9 Dec 2026)
Matt: in the playtest "In the throne room, the target in front of you" the leader wasn't on the throne and he couldn't move.
- **The seat:** the target was seated by `asSetup`, then stealth's first frame (`stlInit`) stood every guard up ('ready') and the decks' floor snap (`bdDeckTick`) put every foe's figure on the floor, so the ruler stood sunk in the throne. The target now keeps a `v.seat` (height and pose), put back after both (`asSeat` in `823_assn.js`) until it is knocked out or killed. This held in a real run's stage 2 as well, not only the playtest.
- **The walk:** `ptAsAtTarget` placed the pilot 1.8 m in front of the ruler, which the nav grid called free but is inside the throne's solid, so every step was refused. It now tries 1.3 to 4 m on each side and takes the first spot the walker's own collision (`lrFreeAt`) allows.
- Test: `tools/tests/assn.py` checks both (fails before the fix, passes after).

### Playtest: slower stealth detection, frags hurt robots more (9 Dec 2026, Opus)
The user: "Frag grenades need to do a little more damage to robots, stealth detection is a little to fast I can't even assassinate
guards atm." Test `tools/tests/stlsneak.py` (a calm guard at his post; you come up from 8 m, five times each at a different point
of his glance).
- **What was wrong, measured:** walking up behind a calm guard made him suspicious every time (once he saw you outright): each
  footstep he heard added 0.3 suspicion, so two steps on plate were enough; and his glance (±31°) with a 7 m edge-of-eye zone left
  only a narrow wedge behind him. From 70° to the side or the front at a walk he saw you outright.
- **Now** (`STL`): `sus.rate` 1.5 → 1.1 (full view point blank fills in about 0.9 s, at the edge of sight about 3.6 s);
  `g.peri` 7 → 5 m and `g.peripK` 0.3 → 0.15 (the edge of the eye is slower and shorter); `g.glance` 0.55 → 0.35 rad (±20°);
  `noise.stepSus` 0.3 → 0.12 a heard step, with a running step `noise.runSus` x2.5 (0.3, as before: running behind a guard still
  turns him); `noise.crouch` 0.3 → 0.25 (a crouched step on plate carries 1.6 m, inside knockout reach 1.9 m).
- **Result:** from behind, crouched or walking, you reach knockout range 5 times in 5 without him turning (his suspicion peaks at
  0.15 walking, 0.04 crouched); before, walking failed 5 of 5. From the side at a walk he turns suspicious (stares, then comes to
  look) instead of spotting you at once; from the front the same. Running behind him is still heard.
- **Frags on robots** (`BRD.blast.robotK`, new, 1.75): a blast does 1.75 times its damage to a robot (the boarding's robots and
  emplacement guns; mines too). Three frags in a robot's lap leave it with no armour and 96 of 300 hull (before: 61 armour and
  208 hull), so a stack of frags plus some fire finishes one.
### Cockpit canopies seated into their hulls (9 Dec 2026)
The user, with two hangar pictures of the Halcyon Swift and Kite: "That cockpit still sits too high on the hull" and "That cockpit also sits too high on the hull". The glass canopy domes were placed at a fixed height over hulls that taper under them, so they sat on top of the hull with half or more of their height showing (the Swift 54%, the Osprey 63%, the Heron 93%, the Pelican's clear of the nose it slopes down to), and on the nose's slope their front ends stood off it. Close up on foot in a hangar that read as a dome perched on the ship.
- **Fix, one rule for every ship:** `Mesh.seat_canopies()` in `tools/brood.py`, run from `out()` before `seat_floaters` on ships (`AUTOSEAT`). `blob()` notes every canopy (a glass blob drawn long and low). For each, rays straight down at its middle and near each end find the hull under it; a canopy showing more than `CANOPY_VIS` (0.28) of its height is lowered until it shows that share, and pitched (up to 15°) to follow the hull's slope under it. A canopy with no hull close under its middle is left (the Rampart's); the move may lower the model's box top only where height is not its longest side (the pack scales by the longest side), so sizes are unchanged. The capitals' bridge glass is left alone (`CANOPY_ON` off for the Sovereign, Bastille and Cathedral). `M.canopy_keep=True` keeps a builder's canopies; `DG_NOCANOPY=1` turns the rule off; `DG_SEATLOG=1` lists each move.
- **Seated (35 ships, 38 canopies):** Swift, Kite, Osprey, Wren, Plover, Heron, Tern, Albatross, Pelican, Lark, Skylark, Condor, Harrier, Architect, Gannet (Halcyon); Foundry, Bombard (Varkesh); Mote, Wisp, Vigil, Glim, Lumen, Delve, Drift, Cairn, Monolith, Oracle, Obelisk, Sentinel, Loom, Vesper (Ostrova); Raider, Skiff, Corsair, Plunderer, Wrecker (Unbound). Only the Wren's, Wrecker's and Albatross's pack entries moved (their points shift by up to .013 with the box centre); every other index entry is identical. `mdlcheck.py` is clean on all of them; `mdlgaps.py` shows only the Vesper's slug, as meant.
- **Flight unchanged otherwise:** the cockpit view (V) does not use the model, and stats, hit sizes and mounts are the class's own. Before/after sheets: `cockpits/all_ships_1.png`, `all_ships_2.png` and the Swift in a freeport hangar and in flight (`cockpits/swift_*.png`) in the project files.
### On foot, your ship is out of the world (Matt, 9 Dec 2026; built)
Matt hit a "Hull breached" screen in the playtest jump "On foot at a drop zone: your side's companies beside you", pressing F in "At a drop zone in a ground war" landed him on the merchant pads, and flight prompts ("F — dock at …") showed during every on-foot action. His rule: "Ship technically shouldn't exist in the world while I'm on a walk around."
- **Cause of the crash:** the jump set `p.landed=true` instead of a real ground landing (`{pfg:1,…}`), so the landed tick read it as an asteroid landing, "the rock broke up", the ship lifted off in hover and flew on with nobody at the helm until it hit a hill (`pfCrash`). The jump also left the colony pad's take-off animation running, which held the ship at the merchant pads, 900 m from the zone. Both fixed in `ptCwar` (`826_cwar.js`).
- **F at a drop zone:** the zone answered only the mine key (E) on a planet, while every prompt says F. Now F (act), set down or low and slow at a zone of a ground war you fight in, lands troops and supplies or, with nothing aboard, takes you in on foot. Anywhere else F is unchanged.
- **The ship out of the world** (`883_footship.js`): on foot (LR) or in a hotel room (HT) and not docked, `ghostSync` takes the ship out of space as it does for a docked one (not seen, targeted, hit or rendered), and `playerUpdate` does not run for it, so it cannot fly, fall or crash. The HUD shows no flight prompt while on foot, and the act key never reaches the ship. Back aboard, the ship is where you left it.
- Test: `tools/tests/cwar.py` (F at the zone goes in; on foot the ship is out of the world and not hit; back aboard it is set down, no crash).

### Playtest: stealth round 2, no all-round vision, bodies take a moment (9 Dec 2026, Opus)
The user: "Stealth seems very hard still, things have almost 360 degree vision and detect bodies etc very quickly." Measured in
`tools/tests/stlsneak.py` (you standing still 6 m from a calm guard at 24 bearings for 6 s; bodies placed in front and behind him).
- **Found:** a body was found the instant it was in a guard's or camera's cone (anywhere within 20 m), and any body within 3 m
  in any direction. A suspicious guard looking round swung his head ±52°, a searching one ±63°, on top of his 104° cone: about
  230° covered, and a search walks him round, so a searching guard noticed you at every bearing. A calm guard at his post covers
  about 120° of the circle (unchanged since the first playtest fix).
- **Now** (`STL`): a body takes a moment to make out: `body.t` 1.6 s up close, longer further off (x(0.5 + distance/see));
  `body.see` 20 → 14 m; all-round only within `body.near` 1.5 m (was 3); what he had made out fades when it leaves his view.
  Cameras use the same rule. The guard's cone `g.fov` cos 0.62 → 0.7 (about 92° wide, was 104°); a suspicious guard's look round
  `sus.lookAmp` 0.5 rad (was 0.9), a searching guard's `search.lookAmp` 0.6 (was 1.1); a searcher's fill `sus.search` x1.5 →
  x1.2, a wary guard's `sus.waryK` x1.25 → x1.1; a robot's sweep `r.sweep` 0.9 → 0.6 rad.
- **Result:** a body 8 m in front of a guard is found after 1.75 s (was 0.1), 3 m in front 1.15 s; behind him at 3 m, never (it
  was found within 3 m whatever way he faced). Sneaking up from behind still works 5 in 5. A searching guard who walks his search
  points still turns all the way round over a few seconds: keep out of his sight while he searches.

### The lag spike on "Walk around" (Matt, 9 Dec 2026; built)
Matt: "There's a lag spike when I hit walk around". Profiled entering a Station on foot (headless Chromium, software GL): not a
shader compile (no shader is compiled on the way in). The place is built on its first frame on foot, and two parts of that build
were slow: **the lamp bake** (`lrBake`, every vertex against every lamp: 767,000 vertices and 485 lamps at a Station, about
2.4 s there) and **the walk-through audit** (`iwAutoSolid`: `iwGeoAudit` and `iwReach` asking `lrFreeAt`/`lrFloorAt`, each a
scan of every solid and floor zone, about 0.9 s). Meanwhile the dock menu stood frozen on screen.
- The bake bins the lamps on a grid over the floor plan; each vertex reads only the lamps whose reach (3 radii, as before)
  covers its cell, in the same order. Colours are identical to the old bake (checked on a real Station mesh: no difference);
  about 5x faster (2.4 s to 0.5 s there).
- While the audit runs, the solids and floor zones are binned on a 2 m grid (`lrSolWith`, `LR_SG`); results identical (same
  audit, same reach, same solids); about 4x faster. Walking and every other caller use the plain scans as before.
- `886_walkveil.js`: "Walk around" (Station, Depot, colony, Lair) puts up a dark veil at once, shows it for one frame, builds
  the place on the next and fades the veil off (0.35 s), so the moment reads as stepping off, not a freeze.
- Total first frame at a Station in the test machine: about 4.2 s before, about 1.4 s after (a real GPU machine is faster still).
- Not changed: a place is rebuilt whole when its people change, e.g. an independent pilot arriving in the system adds a
  "stranger" at the bar (`wkGiversAt` is in the site key). In a brand-new galaxy that happens a few seconds in, as the first
  independents spawn. That rebuild is now about a third of its old cost too.

### Registered layers for the eight most-extended functions, phase 4 of the fork plan (9 Dec 2026)
The eight functions with the most wrappers no longer get reassigned: each is a base (`dockActionBase`, `strategicTickBase`, ...) plus a list of layers that systems register, and the named function composes them. `dockAction` (`DOCK_ACT`, 105 layers), `strategicTick` (`TICK_H`, 98), `ledger` (`LEDGER_H`, 33), `worldUpdate` (`WORLD_H`, 29), `jobsList` (`JOBS_H`, 29), `dockClick` (`DOCKCLICK_H`, 28), `hudUpdate` (`HUD_H`, 25), `renderDock` (`RDOCK_H`, 25): 372 wrappers in 159 files. `hookable()` in `01_core.js` holds them.
- **Same behaviour:** each layer's body is the old wrapper's, word for word, with `o` the next layer in, and the layers run in the old order (the last loaded outermost). The conversion was done by a script on the parsed source, not by hand.
- **The dock's actions:** a `dockAction` layer lists the actions it handles, and a call composes only the layers for its action (cached per action). 91 of the 105 layers were proven by the script to do nothing for any other action (they only test `act` against fixed names, after side-effect-free declarations), so a dock action now walks about 14 layers instead of 105. The other 14 (guards such as a Lair visitor's limits, the guide's progress, story and pay checks) still see every action.
- One wrapper kept an unused copy of the chain (`dockActionBase` in `109_loadout.js`, never read); it is gone, and the name now belongs to the base.
- A difference only on a crash path: a keyed layer that began `const P=S.player` would throw when no game was running; it now isn't reached for other actions.
- The other 1,950-odd wrappers (on 886 functions, most wrapped once or twice) stay as they are.
- **Checks:** build and syntax ok. Quick suite: the 11 tests that fail (basedesigns, baserun, components, ctrbuild, econfix, guide, kits, mlring, orejobs, profile, regent) fail the same way on main `f93f532` before this change. Multiplayer: mp_coop, mp_guest_build, mp_guest_corp, mp_guest_kit pass; mp_guest_trade fails the same way on main. War check, 600 galaxies, 16 h, `PPORT=mw`, neutral leaders: this change **Ostrova 30%, Halcyon 24, Varkesh 23, Brood 14, unfinished 10**; main before it **Ostrova 30, Halcyon 24, Varkesh 22, Brood 13, unfinished 10**. No difference beyond noise. The Brood at 13–14% is under its 20% target on main too: a balance question for later, not this change.

### Building the persistent galaxy: the test copy (the user, 9 Dec 2026; plan, building)
The user: "Ok let's build the persistent server and game state. I'd like to do this as a separate test copy at first", including
everything from the persistent server chat (the user: "they are all in the design doc"): "Proposal: the persistent galaxy",
"Proposal: the server is the master, and every clock reviewed" and "Proposal: grades in a persistent galaxy" above.

**How the test copy is kept apart from the live game.**
- **One source, two builds.** The persistent rules live in their own files, `src/persist/*.js`, listed in `src/persist/ORDER.txt`.
  `python3 tools/build.py` builds `index.html` exactly as today (the live game never sees them). `python3 tools/build.py --persist`
  builds `test/index.html`: every live file, then the persist files, with the game's identity renamed in the output only.
- **Its own identity** (so the two never share a save, a galaxy code or a tab): storage keys `dgpftest.*`, host ids `dgpftest1-…`,
  relay topics `dgpftest1/…`, tab channel `dgpftest`, title "Driftgate: Planetfall (persistent test)". The live identity in
  CLAUDE.md is unchanged.
- **Published at** `https://mbyrtus-maker.github.io/Driftgateplanetfall/test/` (lowercase p: the Pages path is the repo name, case-sensitive) from the same GitHub Pages site: merging adds a
  folder beside the live page and changes no byte of the live `index.html` (a check in the build refuses a persist PR that does).
- **The server** gets `"game": "test"` and keeps that galaxy's saves under `server/data-test/`.

**Order of work (each step a PR that leaves the live game unchanged):**
1. The split build and the test page (above), and the server pointed at it.
2. The server is the master: guests wait while it is down; game version pinned; pilot tokens and pilot records (Legend, XP,
   credits, achievements) held by the server; up to 10 pilots; admin commands (message, kick, ban, restore).
3. Ascendancy instead of a galaxy win, and the clocks table (galaxy clocks re-timed rule by rule; pilot clocks count only online
   time); caps on everything kept in the save.
4. Overreach and rebellion; the Brood thinning out.
5. The Devouring: the chrysalis, the Queen in flight, boarding the Queen.
6. Grades: slot points, a range of grades, makers reset when their station falls.
7. The week-long run ("How to check it") and the first-ascendancy test (project instructions).

**Step 1 built (9 Dec 2026):** `tools/build.py --persist` (also refuses to run while the live `index.html` is stale), `src/persist/`
(`900_persist.js`: `PERSIST`, the test copy's settings), `test/index.html`, the server's `game: test | test-local` and `chrome`
settings and `data-test/`. Test: `tools/tests/persist_server.js` (with `tools/tests/sigserver.js`, a bare local matchmaking server):
the server hosts a test galaxy, a guest joins on the test identity, a restart continues from disk with the guest's pilot kept. Every
`src/` change now needs both builds; the live `index.html` is byte-identical to a build without the persist files.

**Step 2 built (9 Dec 2026): the server is the master** (`src/persist/903_master.js`, `server/server.js`).
- Only the galaxy server hosts (`MP.server`). A pilot's browser that finds the galaxy's name free lets it go at once, says "the
  galaxy server is offline" and checks again every 20 s (`PST.wait`); one whose server goes away mid-flight shows the same banner and
  waits for it (`PST.regone` 15 s between tries) instead of taking over. Guests keep no galaxy checkpoints; the server adopts none.
- **Build pinning:** `PERSIST.build` is a hash of the test build (filled in by `build.py --persist`); the server turns away a
  browser on another build ("reload the page").
- **Pilot tokens:** on a pilot id's first join the server issues a token, kept on that device per galaxy code
  (`dgpftest.tok.<code>`); the same pilot id without it is turned away. `release <callsign>` lets the next device claim it.
- **Pilot records on the server:** `PERSIST.srv` (tokens, records, bans; never in `S`, so never sent to guests), saved by the
  server as `data-test/<code>/pilots.json` with every backup. A new pilot starts from the server's record (Legend 0 until step 3
  awards it), never from the device's own Legend. Credits, Pilot XP, perks and achievements already live in the galaxy save.
- **Up to 10 pilots** (`PERSIST.max`); an eleventh is told the galaxy is full.
- **Admin console** (type in the server window): `who`, `say <message>`, `kick`, `ban`, `unban`, `release <callsign>`, `saves`,
  `restore <hourly save>`.
- Test: `tools/tests/persist_server.js`, 19 checks (offline wait, join on server start, token issue and refusal, build refusal,
  server stop and restart with the pilot waiting and reconnecting, say, ban, banned rejoin refused, records on disk).
### Walk look: richer sci-fi textures and chunkier forms (graphics, 9 Dec 2026): PROTOTYPE, off in play
The user, after a retro sci-fi shooter's longplay: "I still want a scifi look I just liked the textures and forms better". So no
low resolution, no reduced palette and no change to the lighting; this is our own take on textured plating and heavy architecture.
All in `src/js/892_walklook.js` (switch `WKLOOK.on`, default off; `.tex` and `.forms` each on their own), plus one uniform in the
mesh shader (`12_render.js`). Try it on the page with `?walklook=1`, or `wlSet(true)` in the console (the room is rebuilt).
- **Textures.** `uTx` (amount, texels per metre, grain, grime) paints the room meshes only (`drawMesh` turns it on for the room's
  own mesh and off for people, robots and hulls; glowing parts stay clean). Worked out in the shader from the mesh's own
  coordinates, picked by the face's main axis: floors in 1.2 m plates with dark seams, a lit lip, corner rivets and about one plate
  in eight a grating; walls in staggered 1.3 m rows of panels with a lit top edge, a shadowed foot, a few vent panels and darker
  skirting; ceilings in 2 m panels; a chunky texel grain and soft grime over all. No texture files.
- **Forms** (through the `IW_ART.walls`, `.truss` and `.door` hooks of `iwBuild`, so every station, depot, freeport and colony
  building gets them; the Lair, boarding decks and the hotel get the textures only): a deep plinth, ribs every ~3 m with a foot,
  a collar and a lit slot, a 45 degree haunch where wall meets ceiling, a conduit pair under it, heavy ceiling beams, and a
  stepped surround on every door. All within 0.3 m of a wall (you walk 0.4 m off it), above head height or round a door's own
  frame, so collision and the solids list are unchanged. Long pieces are cut to 2.9 m so the prop-art pass chamfers them.
- **Checks.** Flight: one flight frame drawn with the look off and on, 2,400,000 bytes read back, none differ (`uTx` reads 0 in
  flight). `load.py` and `colwalk.py` pass (ledger exact). Before/after shots: `tools/tests/walklook_shots.py`
  (`DG_OUT=<folder>`), copies in `/mnt/project-files/walklook/`.
- **Asked the user** before making it the default.

### Walk look: the people and their animation (graphics, 9 Dec 2026): PROTOTYPE, same switch
The user, on the walk look's shots: "I like those but do a pass on the people and their animations. The background looks good
in these tests." In `892_walklook.js`, behind `WKLOOK.on` and its own `.people` (figures) and `.anim` (animation) switches.
- **Figures** (added to each part by wrapping `iwPart`; the look's figures cache under their own key): the old dark band over
  the eyes is taken out and a face put in (eyes, brows, nose, ears, mouth, jaw); a neck seal, shoulder yokes, chest seams and
  a raised chest plate, side panels; a belt buckle and pouches; cuffs, a knuckle ridge and a thumb; shoulder and elbow
  patches; thigh pockets and knee pads; booted feet with a sole, toe cap, strap and laces. Civilians and bar staff get the
  lighter set (buttons, no armour). The suit is painted by the shader (`uTx` negative): a fine weave, faint seams, light wear.
- **Animation** (shaping each pose after `iwPose`, eased through `iwAnim` as before): the walk gets a hip drop, more
  counter-twist of hips against shoulders, a level head that looks ahead, a straightening knee at heel strike and a push-off,
  a little more elbow follow-through; standing figures breathe and run through habits on their own clock (look over the
  shoulder, check the wrist, cross the arms, hands on hips, shift the weight, stretch); talkers nod, turn and gesture with
  both hands; a figure turning on the spot steps its feet; seated figures glance round and lean back. Armed figures keep
  their weapon hold (only the head and legs take the habits). What anyone does, where they go and how fast is unchanged.
- **Checks.** Flight frame identical with the look on and off; `load.py` passes; shots and GIFs from
  `tools/tests/walklook_people.py`, copies in `/mnt/project-files/walklook/people/`.

**Step 3 built (9 Dec 2026): Ascendancy and the clocks** (`src/persist/906_ascend.js`, `909_clocks.js`; all values untuned).
- A new length setting, `persist` (the only one in the test copy): 24 systems held for **6 hours** is an **Ascendancy**, never
  before hour 24 of the galaxy nor within 24 h of the last one (`ASC`). The ascended power is the **Hegemon** (`S.hegemon`); it can't
  ascend again until it falls below 14 systems and climbs back. Pilots sworn to it (or a declared faction's owner) earn a full Legend
  point, every other pilot half, kept in the server's pilot records. The Brood completing the hold is logged as a **Devouring**
  (step 5 adds the chrysalis and the Queen) and is disarmed the same way. The galaxy never ends; `S.asc` records each one.
- The truce against the leader stays on (forms at 20). War tempo 2 (`LEN.tempo`).
- **Galaxy clocks:** relation drift halved, war weariness `WE.tau` 3 h, leader tenure 6 h and grace 24 h, declared-faction proposals
  hourly, Brood surge warning 15 min, creep a day a world (grow and wither x0.23), colony breakaway 12 h, Dread Pirate season a day.
  Not yet: slower sieges of a pilot's own colony; caps on unclaimed riches (the week-long run decides).
- **Pilot clocks** (server only): while a pilot is offline their heat stays where it was, jammer memory doesn't age, their XP
  diminishing-returns record doesn't age, and every job they hold (any record with `until` and `taker`/`taken` = them) has its
  deadline pushed on by the time away.
- **The long-run tool:** `tools/persist_sim.js GAMES HOURS [WORKERS] [OUT] [CHROME]` plays test-copy galaxies strategic-only (as
  `fastsim.py`) and reports the first Ascendancy and second place.
- **First run (1 galaxy, 60 h):** Varkesh ascended at hour 30 holding 40 of 44 systems, then nothing moved for 30 hours (it held
  37 to 40, the others 1 or 2 each, the Brood 1). Without overreach a persistent galaxy freezes under its first Hegemon: step 4 is
  what keeps it moving. Save size 0.67 MB at 6 h, 0.79 MB at 60 h, growing slowly.

**Step 4 built (9 Dec 2026): overreach, rebellion, the Brood thinning out** (`src/persist/912_overreach.js`; numbers in `OVR`,
untuned). The user (9 Dec 2026), asked whether garrisons should rebel too because a sim at hour 12 had only 5 colonies in 46
systems: "Colonies only, more colonies". On who rebels rejoin: "Not the Hegemon or old master".
- **Strain** for a power over 6 systems, on each system it holds outside its home systems: 0.25 per system over, up to double far
  from its capital, x1.5 for a conquest under 2 h old, x1.5 for the Hegemon.
- **Garrison pay:** 150 cr an hour per point of strain from the power's treasury, to the Freeport Compact's treasury (the wages are
  spent at the freeports; colonies have no purse of their own). **Colonies** in strained systems lose min(strain, 7) loyalty an hour.
- **More colonies:** a power may keep one colony for every 3 systems it holds (at least the game's 2) and tries to found one three
  times as often. (Built first with garrisons rebelling on their own too; the user chose colonies only, the same day.)
- **Rebellion:** most of a system's colonies rioting: the station declares for the Freeport Compact (`R.rebel`, owner 'neutral'),
  with what it holds. After 2 h the powers next to it court it (2,000 cr an hour each, to the rebels; +10 favour an hour); at 70
  favour it joins that power. **Rebels never rejoin the Hegemon or the power they left**, so freed systems go to the others.
- **The Brood thins out:** past 12 systems its upkeep per system rises 10% for each system over, so a big Bloom starves and its
  outermost nodes wither (the existing starvation in `625_biomass.js`). The feral stage of the proposal (nodes that stop spreading and
  attack before they wither) is not built: withering is at once.
- Not yet: rebellion contract work (arms to rebels, suppression, courting supplies); pilots courting rebel stations; powers taking
  rebel stations by force (the AI's offensives skip Compact stations).
- **First runs (3 galaxies, 60 h; garrison rebellions on, rebels free to rejoin anyone):** 19 to 35 rebellions a galaxy, mostly where colonies riot. Galaxies move more than without
  overreach (in one, Halcyon held 38 to 40 systems from hour 12, ascended at hour 30, fell to 17 by hour 42, and Ostrova rose to
  ascend at hour 60), but each still settles under one power holding 32 to 39 systems, the other two powers on their home systems
  (1 to 2.5) and the Brood on 1. Rebels are mostly won back by the dominant power, which borders them all. Tuning is step 7.
- **Runs with the user's choices (3 galaxies, 60 h; colonies only, more colonies, rebels shun the Hegemon and old master):** 9 to 39
  rebellions a galaxy, and the lead changes hands: in one, Ostrova held 40.5 systems at hour 24 and was down to 17.5 by hour 30,
  then Halcyon rose to ascend at hour 44; in another Ostrova held 41 at hour 18 and was on its home systems by hour 30 while Varkesh
  rose to ascend at hour 37. Each galaxy still ends its 60 h under one power holding 34 to 38 systems. First Ascendancy: Halcyon 2,
  Varkesh 1, at hours 31 to 44.

**Step 6 built (9 Dec 2026): grades in a persistent galaxy** (`src/persist/915_grades.js`; numbers in `GRD`, untuned; test
`tools/tests/persist_grades.js`).
- **Slot points, settled as beside the slots:** the slots stay, and their parts must also fit a points budget: grade I and II cost 1
  point, III and IV 2, V 3; a hull has one point per weapon slot for weapons and one per utility slot for utilities. A Light
  Fighter (3 weapon slots) carries three grade I or II weapons, or one grade III and one grade I, or one grade V. **Grade caps by
  hull class**, parts and systems alike: light hulls (interceptor, skiff, courier, scout, raider, Unbound skiff) III, heavy hulls
  (heavy, gunboat, dredger, bulker, plunderer) V, the rest IV. Each power's design line: not yet. Checked on pilots' fits only:
  the AI's refits and a hull swap that leaves a fit over budget are not checked yet.
- **A range of grades:** launching a grade no longer breaks the old grades' stock into ore; it stays on sale. Every other works pass
  builds the lowest kept grade of a line whose shelf is short, so a maker splits its works between its top grade and the grades
  below. A lower grade is retired (no longer built; what's left stays on sale) when its shelf hasn't moved for 12 h. Freeport makers
  never retire grades I and II. In a 14 h galaxy, 43 of 64 lines above grade I had more than one grade on the shelf.
- **A fallen main station resets its makers:** when a power's capital goes dark (stormed, or its reactor sabotaged: both set
  `S.coreDark`) or a freeport is knocked out (`fpDark`), the makers in `CORP_HOME` for it fail (the game's own `ceFail`), and new
  companies take over their works 30 to 60 minutes later, every line back to grade I, tweaks gone, new traits (`ceReborn`). What
  they made keeps its grade.
- Ambition (`RD_AMB`) is unchanged: to watch over the week-long run.

**Step 5a built (9 Dec 2026): the Devouring, strategic layer** (`src/persist/918_devouring.js`; numbers in `DEVQ`, untuned; test
`tools/tests/persist_devour.js`, which also checks the ledger stays exact minute by minute).
- The Brood completing the hold starts a **Devouring**: the Containment Accord is forced and held, and no power can ascend while it lasts.
- **The chrysalis** at the hive holds 2,000 t of the Brood's biomass (taken from its stores; less if it has less) for 1.5 h. Powers'
  ships within a jump wear it down (1 a minute a ship, 8 a capital; 1,500 to destroy). Destroyed: its biomass falls as wreckage
  and the Queen never hatches.
- **The Queen** (out of view): hull 3,000 under four armoured bladders of 300 (the shield's share), +10% for each pilot online at the
  hatch, up to +50%. Every 20 minutes she jumps a system toward the one with the most colonies; she grazes the colonies where she is,
  pays 6 t a minute of upkeep from her own store (to the drift) and starves (5 hull a minute) with nothing to eat; she kills half a
  garrison ship a minute where she is (their kits fall as wreckage); ships within a jump wear her down, bladders first.
- **Her death:** her store falls as wreckage, and Bloom Nodes more than 3 jumps from the hive wither at once (the feral stage is not
  built). The Devouring ends once she is dead and the Brood is below 14. Alive for 24 h: a Brood triumph is logged.
- **Not built yet:** the Queen in flight (a new model: graphics work for Fable, then her guns, bladders, broodlings and Great Maw),
  boarding her, bounties and Legend for damaging her, creep and node growth around her, consumed colonies, map markers.

**Step 7, the first week-long run (9 Dec 2026):** `tools/persist_sim.js 6 168` on the test copy with steps 3 to 6 (6 galaxies, a week
each, strategic-only, neutral leaders, no pilots).
- **The galaxy keeps moving:** the lead changed hands 8 to 39 times a week; 5 of 6 galaxies had 2 to 4 Ascendancies (the sixth one);
  40 to 120 rebellions a galaxy (one galaxy had none: its colonies never rioted); 3 to 9 colonies standing at the end.
- **But long lock-ins remain:** stretches of 2 to 3 days with one power on 34 to 39 systems and the other two on their home systems
  (1 to 1.5 each), before a collapse (for example Halcyon 36 to 39 from hour 48 to 96, then down to 3 by hour 120).
- **The Brood never matters after hour 24:** its average was 1.0 to 1.2 systems, its peak 4 to 6 in five galaxies. In the sixth it
  reached 36 systems before hour 24, when no claim can stand, and was beaten back; so no Devouring happened in any galaxy.
- **The save does not grow without end:** 0.65 to 0.70 MB at hour 6, 0.77 to 0.85 MB from hour 48 to the end of the week, flat.
- **First-ascendancy test on the test copy:** Halcyon 3 of 6, Varkesh 2, Ostrova 1; at hour 30 in five galaxies (the leader at hour 24
  plus the 6 h hold), 48 in one. Second place at that moment held a median of 1.5 to 2.5 systems.

**Brood trials after the week-long run (9 Dec 2026; the user chose "No 24-hour wait for the Brood"):** `src/persist/921_broodclaim.js` lets the Brood's
hold start a Devouring before hour 24 (the 24-hour wait keeps only the powers back).
- With it (24 galaxies, 36 h): **Devourings in 4 of 24 (17%),** all from early surges (the Brood on 35 or 36 systems by hour 6,
  the Devouring at hours 8.5 to 9.5). But in 3 of the 4 the Brood then sat on 32 to 36 systems to the end with the powers on 2 to
  2.5 each: the chrysalis or Queen died, yet the Devouring can't end while the Brood holds 14 or more, and the upkeep steepening
  (`OVR.brSteep` 0.1) didn't thin it. In the fourth the Queen was killed and the Brood fell to 2 by hour 24.
- With `OVR.brSteep` 0.4 as well (20 galaxies, 30 h): no Devouring. The Brood still surged to 26 to 35 in 3 galaxies but starved
  (2 to 3 nodes withered) and swung below 24 before completing a 6 h hold, then collapsed to 1 or 2 by hour 16 to 22.
- So the steepening needs a value between 0.1 and 0.4, or the Brood's hold a shorter clock; to settle with the user.
- **Set to 0.2** (24 galaxies, 48 h, with the no-wait rule): Devourings in 3 of 24 (12.5%), from surges at hours 8 to 21. In two the
  Queen died and the Brood fell to 1 by hour 17 to 25, and a power ascended later (hour 38 and 42); in the third the Brood still held
  27 to 36 systems at hour 48. First Ascendancy: Halcyon 38%, Ostrova 29%, Varkesh 21%, none by 48 h 13%. A Brood that keeps 30+
  systems after its Queen dies remains possible: to watch.

### The first-ascendancy test, baseline (9 Dec 2026; project instructions: "who reaches first ascendancy and what % of the time,
and what second place looks like")
Today's live build (before any persistent rule), 150 galaxies, 16 h, PPORT=mw, neutral leaders: the first side to complete the
24-system hold, i.e. who would reach the first Ascendancy. **Ostrova 31%, Halcyon 25%, Varkesh 17%, the Brood 15%, none by 16 h 12%.**
Median time: powers 8.7 to 9.3 h, the Brood 6.5 h. **Second place at that moment is far behind:** the runner-up held a median of 4.5
(Varkesh), 6.5 (Ostrova) or 7.5 (Halcyon) systems, never more than 13.5; the winner led by a median of 26 systems. Runner-up was
Varkesh 43% of the time, Ostrova 30%, Halcyon 27%, the Brood never. So galaxies snowball: by the time one power claims the galaxy
the others are nearly gone. To run again on the test copy (with the persistent rules) once overreach is in (step 7).

### The journal as a pilot's datapad, in flight and on foot (Matt, 9 Dec 2026; built, `887_journal.js`)
Matt: "The journal doesn't look sci-fi. ... the journal needs to be accessible in flight and on foot. Decode what from the
flight screens belong there and combine them. Also it needs to be less wordy somehow. Maybe a separate log with all the
conversational clues" and "Clues should be in the journal, maybe another tab".
- **One datapad everywhere.** **J** on foot, in flight and docked, or the top bar's **Journal** button; on the dock's Overview
  whenever anything is in it. Number keys 1 to 5 pick a tab while it is open (in flight they don't fire weapons then); Esc
  closes it in flight. *Superseded the same day: it first opened on Shift+J in flight because J was the autopilot.*
- **The autopilot moved to Shift+F** (Matt, 9 Dec 2026: "Remap autopilot so j can universally call up the journal", then
  "Move autopilot default to shift f"; for a few minutes it was ;). Its logic code is Semicolon; the default key is the
  pseudo-code `Shift+KeyF` in `KEY_PHYS`, read by a capture handler in `09_input.js` ahead of every other key handler, so
  Shift+F never also interacts (F while boosting no longer docks: let go of Shift). Rebinding the autopilot in the manual
  keeps Shift when it is held. Journal is its own action in the key list (Screens). Every "press J" hint names
  `kb('autopilot')`.
- **The knockout is the right mouse button** (Matt: "Knockout should just be right click so it's either sword or
  knockout"): right-click already swung the sword; with no sword it is now the knockout from behind, and J on a boarding
  or stealth run opens the journal (a guest's right-click goes to the host as `stko`).
- **The look:** dark navy glass with scan lines, a cyan edge with cut corners and lit corner bars, the display face for the
  title, mono type for tags and numbers, segmented tabs with counts. It replaces the paper-ledger look of 7 Dec (`721_folkart.js`'s
  `.wkbook` no longer wraps it).
- **Five tabs**, and what came in from the flight screens:
  - **Active**: the story act's next steps (the HUD's Story box), the jobs you are on (the HUD's orders card: freight,
    escorts, guard jobs, runs, contracts), assignments and cases one line each (a case shows clues found and suspects
    marked), hunts, and **Where to go** with Map and Course buttons.
  - **Leads**: one line per rumour: a kind tag (Ruin, Wreck, Dealer, Convoy, Vault, Back way, Secret, Hunt), the words cut to
    one line (the full words on hover), the system and jumps, a reliability chip, the age, ☆ mark and ✕ drop. Names you bought,
    schemes and the bosses' secrets sit below.
  - **Clues** (the conversational log Matt asked for): the case board (suspects, clues, alibis) and **What you heard**, every
    rumour word for word with who told you, where, when and how reliable.
  - **Story**: the current act in full (the Pilot page's story section).
  - **Log**: the galaxy news (the HUD's News box, the last 60 stories) and the ship's Recent feed, newest first.
- The HUD keeps its News, Recent and Story boxes for now (glanceable while flying); taking them off the HUD is a one-line
  change if Matt wants the screen clearer.
- Every action is the one the systems already had (`wklead`, `mysmark`, `hudec`, `wknav`, `ststay`); in flight a guest's go to
  the host like any dock action (added to `CO_REMOTE`). Test: `tools/tests/journal.py`.

### Walk look: people from the Quaternius packs (prototype, 9 Dec 2026)
The user chose "Quaternius base + animations" after the hand-made people pass didn't land. Behind the same walk-look switch (`?walklook=1`, `wlSet`; default look and flight view unchanged, flight frame checked pixel-identical), walk-around people are now skinned bodies:
- **Assets (CC0):** Quaternius Universal Base Characters (male and female bodies) and the Universal Animation Library (standard rig), in `tools/kits/quaternius-people/` with their licences.
- **Build:** `python3 tools/people.py` (reads glTF with `tools/gltf_read.py`) cuts the 65-bone rig to 23 bones, resamples 27 clips at 30 fps, and writes `src/data/pplbin.html` (gzip + base64, about 1.1 MB). Outfits are shells made from the body's own faces: jacket and pants (smoothed, pushed out per bone), with hair, long hair, vest, shoulder pads, belt, knee pads and boots added by role and faction.
- **Game:** `src/js/895_walkpeople.js` draws them with GPU skinning that reuses the room shader, colours 12 body regions from each person's faction livery, and puts the old helmet on the head bone and the gun in the right hand. What a person is doing picks the clip: walk or jog, idle, talk, sit, drink, work, crouch, aim (up, level, down), shoot, stagger, knockdown and get up, and death.
- **Rough parts:** heroic proportions from the base bodies, some jagged edges on gear, and long guns held with pistol poses. Not the default: ask the user before making it so.

### Walk look on by default; guns from the Kenney Blaster Kit (9 Dec 2026)
- **Default (the user, 9 Dec 2026: "Ok these for the people and your work on the backgrounds. Go."):** the walk look (rooms, forms, the Quaternius people) is now on by default. `?walklook=0` on the page, or `wlSet(false)`, turns it off. The flight view is unchanged (checked pixel-identical).
- **Guns (the user: "Going to need to do a pass on guns and small props/drones as well"):** with the walk look on, people's guns and your own first-person guns are Kenney Blaster Kit models (CC0, `tools/kits/kenney-blaster-kit/`, packed by `python3 tools/guns.py` into `src/data/gunpk.html`; `src/js/898_walkguns.js`). Each is slimmed and painted from the kit's colour map in four regions: light metal, mid metal, dark, and accent mixed 45% toward the faction colour (`WGUN.acc`). Your guns: carbine g, rifle e, shotgun p, pistols h, pistol-and-sword k. People's guns by livery: Halcyon a, Varkesh q, Ostrova l, Unbound r, company j, others n. The heat glow is now a small emitter at the muzzle. `WGUN.on=false` brings back the old guns.
- **Robots, drones, turrets and grenades** are painted with the rooms' panels and grime at a finer scale (`WKLOOK.px`) wherever the walk look paints a room. No CC0 drone pack that fits was found (Quaternius's Ultimate Space Kit enemies are cartoon blobs), so their shapes stay the hand-made ones approved on 5 Dec 2026.
- Tests: the quick suite's failures (regent, kits, profile, orejobs, mlring and others) fail the same way on `main` without this change.

### Walk look: guns combine both looks; green circles over people you can use (9 Dec 2026)
- **Guns (the user: "For guns combine your look with the new look"):** the Kenney shapes keep their forms but take the old guns' pale shell (the kit's accent panels only 15% toward the colour, `WGUN.acc`) and the old guns' lit strips down each side, in the faction colour on people's guns and amber (cyan on the pistol-and-sword) on yours. The heat glow lights the strips and the muzzle.
- **People you can use (the user: "Replace the billboards above people's heads with a small green circle if they can be interacted with"):** with the walk look on, a use point where someone stands (not someone walking a route) loses its name board, and a small green circle floats over that person's head, brighter within 2.6 m. The prompt at the foot of the screen still names them. Other pilots' name tags and boards on objects are unchanged (`wlPersonAt` and the `iwOverlay` wrapper in `892_walklook.js`).

### Walk look: the ring replaces the boards; guns in your hands; crowds keep the near people (9 Dec 2026)
- The user: "The point of the green circle was to remove the large boards above people's names. Also don't fill in the green circle." Over a person you can use, the room's holo label pane (built into the room mesh, `iwBuild`, for every use point) is now left out as well as the overlay name, and any sign board hung over them is hidden. The ring is an outline, not filled. Use points without a person keep their panes.
- "Your hands aren't holding the gun in the new shots": each of your five guns has a shift (`WGUN.fp`) that puts its grip in your right glove and its fore-end on your left.
- Found while checking: a room with more than `WKP.cap` people (the freeport cantina has 66) dropped the people at the end of the list, which could be the one beside you. Now the farthest are dropped, and the cap is 80.
- The user, later on 9 Dec 2026: "Your silenced pistol and shotgun are better muzzles. The new rifle and carbine are good. The new pistol needs more work." The shotgun and the pistol-and-sword are back to their own models (and their heat glows). The dual pistols are now kit gun a, a little wider (`WGUN.fp` entry: slim .85), with a muzzle in the old guns' style (a shroud, dark rings and a lit emitter).
- Corrected the same morning (the user: "I said the muzzles were good the guns need more details silenced pistol and shotgun. And the hands look misaligned on new pistol"): the shotgun and the pistol-and-sword use kit bodies again (p and k) with the old guns' muzzles fitted (`wgMuzzle`): the shotgun's emitter block with three lenses and side vents sleeves the kit gun's barrels, and the silenced pistol carries the old ringed suppressor. The dual pistols sit lower and further back, with the grip in your glove.

### The Brood Queen's model (9 Dec 2026, persistent-server thread)
- **Approved by the user (v2, "Approved"):** after a first pass that read as a giant Gullet (the user: "Make her more unique"),
  Fable redesigned her as an upright crowned figure, taller than long: four armoured bladders set round her head like a crown
  between bone tines (torn, they are the boarding way in), a Great Maw of three hooked jaws on her breast, a girdle of twelve
  spitter polyps at her waist, eight birthing wombs and an egg cluster at her hips, and a gown of webbed bone ribs behind.
  The chrysalis is an upright ribbed pod rooted on the hive's crown. Proposed sizes: the Queen 650 tall, the chrysalis 240 tall.
- **Test copy only:** the models are `b_queen`, `b_queen_t1` to `b_queen_t4` (bladders torn in order) and `b_chrysalis`, packed by
  `tools/queen_pack.py` (from `tools/queen.py`) into `src/persist/924_queenmdl.js`, which appends them to the model pack at load.
  The live pack is unchanged. `sub` points: bladder 4, maw 1, pd 12, bay 8, eng 3. `QPACK=tools/queen python3 tools/mdlcheck.py`
  checks them (clean). Previews and in-game shots: `tools/previews/queen_sheet.py`, `tools/tests/queenmdl.py`.
- **Not wired in yet:** nothing spawns her; the Queen in flight (guns, bladders, broodlings, Great Maw) and boarding come next.

### Walk look: ship bridges get the room textures (9 Dec 2026)
The user: "Ok now improve the [bridges] in the same manner" (they meant "the bridges of ships", not helmets). With the walk look on, the capitals' bridges (`capBrMesh`: carrier, frigate and escort in every line) and the corvette's bridge on foot (`cvBrMesh`) take the rooms' panels, plates, gratings and grime (`WKLOOK.tx`). They are drawn in flight, so their meshes (flag `_wlBr`) turn the texture on for their own draw only. The flight frame is unchanged (checked pixel-identical). Boarded ships' bridges were already walk-around rooms and had the textures.

### The Queen in flight (9 Dec 2026, persistent-server thread; test copy only)
The user: "Go". Built in `src/persist/927_queenfly.js` (and a small refactor of `918_devouring.js`: `dvqDie`, `dvqChrysDie`, `qvLive`).
- **One truth:** `S.dev` stays the Devouring's state. When a pilot's system holds the chrysalis or the Queen, she is spawned there as a
  live capital ship (a token in `S.frigates` with `t.chrys` or `t.queen`, never given orders or jumps); what happens to her in view is
  written back to `S.dev`, and when the system closes (or a save loads) the token is taken out and anything aboard goes back to her
  store. Out of view, `dvqMinute` skips its abstract fighting while she is live in a system (no double counting).
- **The chrysalis:** rooted on the hive's crown, still and unarmed, hull 1,500 x 4.8 = 7,200 (a level 5 Station without its defence
  platform). Destroying it in view is the Devouring's chrysalis death. It hatches in place.
- **The Queen:** hull 3,000 x 8 = 24,000 (about 2.25 level 5 Stations), radius 260, slow and slow to turn. Her four bladders (300 x 6.67
  = 2,000 each in view) take every hit while any holds, the nearest one to the hit: torpedoes, bombers and capital guns at full
  weight, other guns at 30%. Her hull is untouched until the last tears; the model shows each torn bladder (`b_queen_t1..t4`). Then
  she is desperate: the Great Maw charges in 5 s instead of 8 and reloads in 13 s instead of 20, and broodlings come twice as fast.
- **Her guns:** twelve spitters on her girdle (capital point defence at her model's own points; they are her `pd` systems and can be
  shot out) and the **Great Maw**, the Gullet's beam scaled up: 9,000 a hit, 3,600 long, 110 wide, an 8 s charge that glows at her
  breast and warns pilots within reach. She turns her body onto capitals and stations first, else onto the nearest ships.
- **Broodlings:** every 24 s (12 s desperate; slower with her wombs damaged) she grows a mite, interceptor or striker from 6 t of her
  own store, up to 10 at once. They fly as a carrier's wing; their goods go home to her store when the system closes.
- **Killed in view:** the Devouring's death (`dvqDie`): her biomass falls as wreckage and far Bloom Nodes wither. No boardable wreck
  (boarding her is the next step).
- **Test:** `tools/tests/persist_queenfly.js` (spawn, chrysalis damage, hatching, bladders first, desperation, broodlings, leaving and
  returning, killing her; the ledger exact at every step). Screenshot: `queen_fly.png` in the project files.
- **Not yet:** boarding her; creep and node growth around her; bounties and Legend for damaging her; a guest's view is untested
  (guests read her token and `S.dev` from the host's sync).

### Server resets (9 Dec 2026, persistent-server thread)
The user: "Server will need a reset galaxy function. And separately a reset pilot or reset all pilots button." Built as server
console commands (the server has no other screen):
- `resetgalaxy confirm`: the galaxy is saved and archived (`finished/<gid>-reset-<date>.json`) and the server restarts on a brand-new
  galaxy on the same code. Pilot records (logins, Legend, bans) carry over.
- `resetpilot <callsign>` / `resetpilots confirm`: the pilot is **retired, not deleted** (`P.retired`): it stays in the galaxy offline
  for good with everything it owned, so nothing vanishes and the ledger is untouched. Its device is told to forget its pilot id and
  token and joins next time as a brand-new pilot (Legend from nothing); a device still using the old id is refused with the same
  message. Test: `tools/tests/persist_server.js` (31 checks).


### Boarding the Brood Queen (9 Dec 2026, persistent-server thread; test copy only)
The user approved Fable's art for her defenders, her insides and her on foot, and the boss phases ("Approved"), then "Go". Built in
`src/persist/930_queenboard.js` on the boarding (`691_boarding.js`), as the other on-foot missions are: `mis.queen` on `BD_SHIP` and
wrappers that act only for it. Numbers are in `QB` and untuned.
- **The way in:** only through a torn bladder (one or more of her four), at her hull with your companies, on foot (key 2). Sending
  companies in alone (key 1) and a corvette's troop landings are refused: she is killed, not captured. No assault-bay breach: you
  start in the torn bladder. A guest asks the host (`qbask`), which checks her, takes their companies and answers (`qbok`); the guest
  fights her in their own game and reports the end (`qbend`), and the host settles it. No co-op joins aboard her yet.
- **Her insides (`BDL.queen`):** torn bladder, acid gut, Brood nursery, spinal passage, guard cells, throne chamber (42 m long, 14 m
  high). Four living membranes, opened only by the torch or a breaching charge: nothing to hack, and the hack kit, key ring, disguise
  and cloner do nothing in her.
- **Her defenders (`QB.k`):** mites (30 hp, fast biters), spitters (keep their distance; acid that also eats armour), warriors (heavy;
  blasts do 30%), the Royal Guard (elite; fall back to their cells when badly hurt; blasts do 50%). Her garrison is 5 companies plus
  one per 1,500 t of the Brood's biomass (at most 9), x (0.4 + her hull left), as every boarding's is; a company is four slots and a
  mite fills half of one. The dead regrow in rooms you have cleared and left (one every 30 s, up to half as many again).
- **The throne chamber:** (1) Her four crown sacs (300 each) are the targets; her Maw sprays acid where one of you stands (a pool after
  a 1.2 s warning, 14 a second, 6 s) and four spitters guard her. (2) Six Royal Guard step out of the walls and mites drop from her hips
  (three every 9 s, up to 12). (3) Her cisterns tear and the chamber floods with acid (5 a second on the floor); two ribs stand clear of
  it (walk up their ends), and her heart (1,500) is bare. Its death wins.
- **Her death on foot (`qbWin`):** she dies as in flight (`dvqDie`, her store falls as wreckage) and the Devouring ends at once. The
  Brood wither galaxy-wide: every Brood ship in an open system dies as if shot down, every Brood capital token, garrison and miner
  dies with its kit falling as wreckage, every Bloom Node is razed, and the Brood's stores fall as wreckage at the hive. The hive goes
  dormant for 3 to 7 days (`S.brDorm`): it cannot be razed, and its stores are swept to wreckage while it sleeps. It wakes with six
  grazers (the free starter miners' exception). Every pilot aboard earns Queenslayer (Legendary) and 3 Legend points (an
  Ascendancy gives 1). The ledger is exact throughout.
- **Art (Fable, 9 Dec 2026):** `src/persist/933_queenart.js` with the model pack `932_queenfootmdl.js` (from `tools/queen_foot_pack.py`; *moved to the live build as `src/js/905_broodfootmdl.js` the same day for Brood wrecks: see "Brood wrecks on foot"*):
  the approved creatures animated (walk, lunge, collapse), the Queen on a root mound over her cover block with her heart in her
  throat, the crown sacs on stalks, the ribs, guard cells that open, the acid spray and pools, the flood, living membranes, and an
  organic interior style for her missions only. Screenshots `board_*.png` in the project files. Fable found that the decks
  (`760_decks.js`) dropped every unit to the floor, so her sacs and heart sat inside her body where no shot could reach them; fixed
  by keeping their heights (`f.y0`) each tick, and the test now checks they can be shot from the floor and a rib.
- **Test:** `tools/tests/persist_queenboard.js` (32 checks: no way in until a bladder tears, the layout, membranes, defenders, the three
  phases, acid and flood damage, the ribs, her death and the withering with the ledger exact, dormancy and waking, a guest's ask and
  end through the host).
- **Not yet:** a guest's side end to end through the server (the host's handlers are tested; the guest's entry is not); co-op aboard
  her; tuning.

### Guests and every listed feature, through the server (Matt, 9 Dec 2026; checked, one plan agreed, built)
Matt: "Before we launch the persistent server we should make sure guests can do all the features we have listed for the game."
- **How it was checked.** `tools/tests/pkit.py` runs the co-op tests with the guest joined to the real galaxy server on the test copy
  (`server/server.js` on `test/index.html`, the local matchmaking server, WebRTC over loopback, the server's pilot token): `DG_PERSIST=1
  python3 tools/tests/mp_<x>.py` for the mpkit tests, `python3 tools/tests/pkit_legacy.py mp_<x>` for the older two-page tests.
  The server answers the test through a test-only console command (`__ev`, only with `DG_TEST_EVAL=1`). `persist_guestfeat.py` covers
  what the older tests don't (on foot, vendors, rumours, the journal, the Armour Bay, the ways into on-foot runs).
- **The gap found:** every on-foot run is host-led in co-op: a guest only follows a host pilot in. On the server the host is the
  parked Server pilot, which never goes in, so a guest can't walk a ruin or wreck, board a vault hunt ship, go through a station's or
  colony's service door (sabotage, heists, jailbreaks, assassinations), board from the Troop Bay or the Assault Bay, confront a
  mystery's culprit or fight a colony war on foot. Matt chose (decision card): **the server runs many runs at once**, cheat-proof
  as co-op is now, instead of each guest's browser running its own or one run at a time.
- **The plan.** The server keeps a list of runs. Each is an ordinary run object (what `LR` holds), started for a guest inside
  `runAs(pid)` so the run's pilot, world and rewards are that guest's. Every step the server swaps each run in (`LR` = that run, inside
  `runAs`), steps its fight without any screen work, sends its snapshot to the pilots in it, and swaps it back out. The server's own
  pilot is in none of them. The guest who starts a run leads it: their body is the run's main body (their position and keys arrive
  as today's co-op input), and the host-only actions of co-op (doors, consoles, hacks, the drone, squad orders, the helm, the prize)
  come from the leader as requests the server carries out in their name. Other guests can follow the leader in, as they follow a
  host today. The guest's screen is today's co-op guest copy, with the leader's controls added.
- **Stages:** (1) the run list and the swap, and wreck and ruin walks (vault hunt ships included) led by a guest; (2) the leader's
  controls (doors, consoles, hacks, drone); (3) stealth runs through service doors (sabotage, heists, jailbreaks, assassinations,
  colony doors, the planning screen); (4) boarding from the Troop and Assault Bays, mystery confrontations and chases, colony wars on
  foot; (5) a cap on runs at once, and runs ended cleanly (settled, loot home) when the server restarts.

### Server-run on-foot runs: as built (9 Dec 2026, test copy only)
All in `src/persist/936_srvruns.js` (the persistent test copy; nothing in the live build). Tests: `tools/tests/persist_srvwalk.py`
(two guests' wreck walks at once, the core, a lock puzzle, the way out, a guest dropping out), `persist_srvstealth.py` (a service
door: the way through, a sabotage run, J knockout, G drag, the reactor blown), `persist_srvboard.py` (Assault Bay: go aboard, the
prize, scuttle; send companies), `persist_srvmys.py` (a mystery's fight, the storeroom rescue, the getaway in flight, the server
going down mid-run), `persist_srvcwar.py` (a drop zone on foot, an objective, back to the lander; landing troops). All pass, ledger exact.
- **Runs.** `SRUN[pid]` holds each run the server runs for a guest (`k`: `wk` walk, `door` service door, `bd` boarding, `mys`
  mystery, `cw` ground war). `srvIn(R,fn)` swaps it in (`LR`, `runAs(pid)`, the world's `wkOn`/`bdOn`); the server's step steps
  every run (`srvTickAll`) and sends the leader a co-op snapshot. A guest's link lost for `BDC.drop` seconds ends their run.
- **The leader's controls.** Their body's place, aim, shots, medkit and grenades come as co-op input (`bdu`); F at a door,
  console or the helm is `sruse`; a screen the run opens on the server (a lock puzzle, the prize) is drawn there and shown on the
  leader's screen (`srpanel`), their clicks and keys go back (`srpact`); squad keys, G, the drone, the torch (`srkey`, `srtr`); J
  knockout (`stko`).
- **Ways in for a guest** (each was host-only or refused in co-op): a wreck, ruin or vault-hunt ship (`srun wk`); a service door's
  ways through (a pass, a bribe, a uniform, standing, the lock: `srun acc`) and its runs (sabotage, heist, assassination, jailbreak,
  colony door: `srun door`); the Assault Bay or Troop Bay choice at a hull (`srbd`: go aboard is a run, send companies is the short
  fight worked by the server for that pilot, `SASB`); a mystery accusation that turns into a fight or a chase (the server works
  `mysacc` as the solo game and starts the run), the storeroom (`srun mys`), and the getaway in flight (launched when the guest
  undocks in that system; caught, destroyed or lost for that guest); a planet in a war (`srun pw`: storm the gate, a bombardment run,
  land troops and supplies, or on foot at a drop zone).
- **Others follow** a guest's run as they follow a host in co-op (`bdjoin` is sent to the run they join).
- **Limits.** At most `SRV.max` (10) runs at once; past that a guest is told to try again in a minute. When the server shuts down,
  restarts or resets, `srvEndAll()` ends every run first as a walk out does (finds home, companies home; companies sent across in a
  short fight still going come home), then the galaxy is saved. A crash mid-run loses the run itself, not the pilot's bag (it is on
  the pilot record) nor the ledger.
- **Not covered by a test yet:** heists, assassinations, jailbreaks and colony service doors (same path as the sabotage run), the chase
  on foot (same end path as the fight), the Troop Bay hatch (same path as the Assault Bay), a second guest following a guest's run.
- **A guest through the real server (9 Dec 2026, the user: "Yes you should run that test"):** `tools/tests/persist_server_queen.js`
  (20 checks) runs the galaxy server, a guest asks to board, fights her in their own game and wins, and the server settles her death,
  the withering, Queenslayer and the Legend points. It found two gaps, now fixed in `930_queenboard.js`: a guest's ship rode her hull
  unprotected on the server while they were aboard (it is now kept from harm while their companies are aboard, as the host's own ship
  is), and a guest who dropped out mid-boarding left their companies marked aboard (they come home when the guest rejoins). A guest's
  copy of her can be replaced by the host's sync: the boarding follows whichever copy is alive. The server takes a test-only `eval`
  command when `DG_TEST_EVAL` is set (the tests set it; it is off otherwise).
- **Not yet:** co-op aboard her; tuning.


### Walk look: people fixes and terminal names on screens (9 Dec 2026)
The user's notes on the walk look's shots: "This guy is probably supposed to be holding a box", "These people are missing their midsections and constantly talking with robot hands", "Also missing wrists", "move the banners down on to the screens, probably need to use a different font or screen color", "shipyard should be on the terminal screen not floating above it".
- **Waist and wrists** (`tools/people.py`): the body keeps the waist and cuff region of the Quaternius outfit meshes (it used to drop region 5 with the bare-skin parts), so no gap shows between shirt and trousers or at the wrists. Clothing whose colour comes out close to the skin tone is darkened toward the outfit's dark colour (`wpCloth`), so a shirt never reads as bare skin.
- **Hands**: the bind-pose fingers are curled a little toward the palm (`CURL` in `people.py`), so open hands no longer look like stiff robot hands.
- **Talking**: the talking loop plays only now and then (`WKP.talk`: 3.2 s out of every 11 s, offset per person); the rest of the time a talker stands in the idle loop.
- **Carrying**: a carrier holds the crate in both hands at chest height (two-bone IK on each arm, `wpIK`, targets `WKP.carry`), and the crate is drawn between the hands; the old figure's crate and a drinker's cup are replaced by ones at the new hands.
- **Terminal names on the screen** (`892_walklook.js`, `WKSCR`): a use point whose anchor is a console has no holo pane or floating name any more; the console's own screen shows the name, large light text on a dark screen in the station's colour (gold while you stand at it, grey when it is shut to you), with its line under it. Stations with a person at them keep the green ring instead. Applies to every console terminal (Shipyard, Ship terminal, Crew roster, Cargo, Trading desk, Warehouse, Works, Upgrade, Defence, Gunnery, Hire, Slip and the boarding consoles). The flight view is unchanged (checked frame by frame).

### The Pages address: a lowercase p (9 Dec 2026, persistent-server thread)
GitHub Pages serves the repository's own name, `https://mbyrtus-maker.github.io/Driftgateplanetfall/`; the capitalised
`DriftgatePlanetfall` returns 404. The galaxy server, its README and the test copy were fixed first (PR 45); the user chose to fix the
live game too: `MP_HOME` (invite links and "Multiplayer runs from" in `15_multiplayer_dev.js`) and the full-screen hint in
`13_hud_dock_map.js`. No identity changes (storage keys, host ids and topics are untouched).

### Crew at the capitals' bridge stations (9 Dec 2026)
The user: "On the bridges of capital ships have npcs sitting at each station", "not in the command chair though".
- `901_bridgecrew.js`: a crew member sits at Helm, Weapons, Engineering and Comms on every capital's bridge (carrier, destroyer, escort; every line), drawn with the walk look's skinned people in the line's own uniform (officers and pilots, no helmets). They sit in the sitting loop with both hands on the console's desk (two-bone IK, `wpIK`) and a little typing (`BRCREW.tap`). The command chair stays empty: it is the player's.
- Helm and Weapons already had seats; Engineering and Comms each get one, 2.9 m out on the line the console faces (as the forward seats are), with a solid circle in `BR_SOLID` so you walk round it. The consoles are still in reach from beside the seat.
- Drawn only while you are aboard (right after the bridge mesh, in its frame), only with the walk look on; nothing else in flight changes (the flight frame is identical with it on and off). The bridge test's triangle cap went from 15,000 to 15,500 for the two new seats (Halcyon's bridges were 15,004 and 15,128).

### People: straight hems and cuffs, crew sitting in their seats (9 Dec 2026)
The user, after the bridge crew: "They are sitting on top of the chairs rather than sitting in their chairs, and the people models are still missing wrists and waists."
- **Sitting:** the sitting loop keeps the hips 0.34 m behind the body's root and 0.56 m up; the crew were placed with the root on the seat, so they sat on the chair's back. The root now sits 0.3 m forward of the seat's centre and low (`BRCREW.fwd`, `BRCREW.y`), which puts the hips on the cushion and the back against the backrest.
- **Waist and wrists** (`tools/people.py`): the gaps were the clothing's edges. Each region (sleeve, cuff, glove, collar, torso, belt band, trousers, boots) used to be decided per vertex by the bone that moves it most, a border that wanders vertex to vertex; the jacket and trousers, smoothed and stood off the body, then frayed along those borders into saw teeth that showed the body (or nothing) through them. Now the regions are straight cuts on the rest pose (`prule`): faces that cross a cut are split along it (`pcut`, after the suit is smoothed), each face takes one region, and a corner shared by two regions is split. A garment's edge keeps to the body, with the smoothing coming in over three rings of points; the stand-off push is blended between bones instead of stepping at each bone's border. The body stays whole under the clothes (set 8 mm in), so a lifted hem shows the body in the same colour, never a hole. The separate belt shell is left off (its edge frayed over the band; the waist band is the belt).
- Pack size: about 1.58 MB of text (was 1.13 MB) for the extra cut faces.

### The menus in the journal's datapad look (Matt, 9 Dec 2026; built, `899_menulook.js`)
Matt: "Compared to the journal, the menu system of standard docking now looks dated. Please update the menus in the game to
reflect the journal type look and feel."
- **Looks only.** One style sheet, loaded last (`899_menulook.js`); no markup, action, tab or key changes. Every button, tab,
  number key and Esc works as before.
- **Where:** every console sheet (the dock, the Galaxy map, the Company screen, the Pilot's Manual, the leaderboard, the start
  and win screens, the capital bridge consoles), the on-foot panels (`#lrMenu` unless it holds the journal, `#htMenu`, the
  news panels) and the Comms menu.
- **The look, taken from the journal (`887_journal.js`):** dark navy glass with scan lines, a cyan edge with cut corners and
  lit corner bars; the title glows; the subtitle and the header figures' labels in mono capitals; the dock's seven tabs and
  the company and bridge tabs as the journal's segmented, slanted tabs (the lit one cyan, the number key a cyan badge);
  the dock's second row of tabs and the view switches inside a tab (market Table, company Summary/Income, job filters) as a
  quieter mono strip; section heads (`.h3`) in mono cyan capitals over a fading rule; outlined cyan buttons; cards and job
  rows as glass rows with a lit left edge; tables with mono heads and a lit row on hover; cyan-edged inputs and scrollbars.
- **Kept:** faction colours on titles and names, amber for credits, pay and the main action (Launch, Show me the job, buy
  buttons), red for danger, any colour a card sets on itself.

### The server follows new builds (9 Dec 2026)
The user: "As we will still be rolling out changes for awhile". The dedicated server used to keep the build it loaded until someone restarted it, so every Pages deploy left it on an old build and the persistent test copy refused pilots ("The galaxy server is running a newer build"). Now `server.js` fetches the game page every `updateMins` (default 2; `0` turns it off) past every cache and hashes it. When the hash differs from the one it loaded on two checks in a row (so a half-finished deploy doesn't trigger it), it warns every pilot online ("restarts on a new build of the game in one minute"), waits 60 s, saves ("before restart") and restarts on the new page, continuing the same galaxy from the backup. The page is loaded with its hash as a query parameter, so the browser never serves an old copy. Pilots on the old build are asked by the build check to reload, as before. Test: `tools/tests/persist_server_update.js` (8 checks: no restart on an unchanged page, the change noticed, the warning, the save, the restart, the same galaxy, no second restart).

### The persistent copy's trimmed screens (9 Dec 2026)
The user: "remove the boarding drill section on the overview", and of the start screen's step 6 "Game length": "Can remove this on the persistent server". `src/persist/939_overview.js` (persistent copy only; the live game keeps both) strips the "Boarding drill" card from a station's overview and hides step 6 (its heading, the never-ending-length note and the line under it). Only the cards go: the drill and the exercises still run through `dockClick`, the weapon and grenade choices are on the Loadout tab, and a persistent galaxy still takes its never-ending length (`906_ascend.js` sets `LEN_NEW`). Checked in the browser against the live build, which still shows both.

### People: fingers that bend whole, hair over the brow (9 Dec 2026)
The user: "Fingers need to be fixed", "this hairstyle blocks the eyes", "This hairstyle looks like a helmet".
- **Fingers** (`tools/people.py`, `CURL`): the relaxed curl moved each finger vertex with its strongest knuckle alone, so vertices on a knuckle tore from their neighbours and the fingers hung off the palm in pieces. Each knuckle's turn is now a matrix (child first, then parent) and every vertex moves by the blend of its own joints' matrices by its original skin weights, as skinning does: the fingers bend whole.
- **Hair**: the hairline sits 5.5 cm over the eyes at the brow and falls toward the nape, and clears the ears (it used to reach the brows, with a cut-out on the forehead). The hair has volume (thicker toward the crown, in soft lumps) and strands (its normals combed in streaks from the crown, so the light catches it in lines), so it no longer reads as a smooth helmet.

### Journal as a sub-tab of the docked Pilot tab (Matt, 9 Dec 2026; built, `887_journal.js`)
Matt: "Add a journal button to the pilot tab 7", then "put Journal next to Loadout - Pilot Loadout Journal". The docked menu's Pilot tab (key 7) has three sub-tabs: Pilot, Loadout, Journal. Journal shows the datapad in the dock (the same view as the Overview's copy, its five tabs clickable); J still opens the sheet over the dock as before. Not in training. Test: `tools/tests/journal.py` ("the Pilot tab reads Pilot, Loadout, Journal"). (A first try put a Journal bar at the top of the Pilot sub-tab; Matt moved it to the sub-tab row.)
### Mining prompts show E; scan rings last longer (Matt, 9 Dec 2026)
- Matt: "The keys for mining are messed up because they say to use F when you should use E." Since the 8 Dec remap (interact on F, mining on E), several in-flight mining texts still said F. They now read the pilot's own key (`kb('mine')`, so a rebind shows too): the charge launcher's on-point label (`ON POINT · FIRE (E)`), the mining-tool switch message, a mining contract's hint (target key from `kb('cycle')`), the limpet detail in the intel panel, and the welcome line in a new game and a hosted game (launch on `kb('act')`, target a rock on `kb('ast')`). Static texts that load before the key map (the Scout's limpet line in the hull list) and the manual's mining section say E. On-foot prompts stay on F (that is the on-foot use key).
- Matt: "mining scanning disappears too fast, have the rings last a little longer." Every scan lasts 1.5 times as long: the base scan 20 → 30 s (`BL.scanT`), the scanner part 40 → 60 s (`LOAD.scanT`), the Survey rig refit 60 → 90 s.
- `train_mining.py` sticks at step 10 (dock at the freeport) both before and after this change: not caused by it.


### Helmets redesign (9 Dec 2026, approved)
The user: "The scifi helmets being used all look like diving bells", with pictures of angular, panelled sci-fi helmets for
inspiration. `src/js/904_helmets.js` replaces the head part of every sealed helmet on foot (crew, guards, helmeted pilots,
the Unbound's scrap helmets; not the militia's hats) with plated helmets: a squarer shell (a superellipsoid, `HELM.p` 2.6),
plates wrapped onto it with a lip (brow ridge, crown spine, cheek guards, temple plates, a flared neck guard with vents),
comm pods at the ears and a jaw with a breathing grille. The face by role: crew a wide EVA visor, a work lamp and a breather;
pilots an angular goggle visor over a breathing mask with a comm boom; guards a sealed faceplate with a visor lit in the
power's colour (a T, a slit with twin lenses, a chevron or a split brow by variant). Each power's mark: Halcyon swept fins,
Varkesh horn plates and a heavier jaw, Ostrova a tall crest and round violet lenses, the Unbound mismatched plates and one big
lens. Looks only. `helmSet(false)` or `?helmets=0` shows the old helmets; `tools/tests/helmets.py` renders before/after.
### Start screen fits without scrolling (9 Dec 2026)
The user: "A lot of repeating information in these, can we consolidate it all so we don't have to scroll on the starting screen?"
Built (live and persistent copies, `229_start2.js`, `14_save_start_legend_training.js`, `page.html`):
- Freeport cards: the name, a small ship of the design line beside "Halcyon design", and where it lies. The two lines every card
  repeated ("Freeport · starter hulls in the X design line", "Standing: Neutral with every power") are said once under the cards.
- Step 5 (ship): no second ship picture or name (the right-hand picture and the step's header show them) and no hull list when
  only one hull can be started in (the Unbound's two still show). What's left: the description and the six stat bars in a 3x2 grid.
- The callsign box sits on its step's line; steps, role and freeport cards are tighter.
- Play with friends and the controls line moved to the right column under the pictures (below 900 px wide they stack under the
  steps, without the pictures). Its help line is one sentence now.
- On short screens (under 860 px tall) the pictures and title shrink.
- Persistent copy: the "persistent test" tag goes under the title instead of being cut off, and the line that pointed to the
  removed step 6 now says how a persistent galaxy is won (24 systems for 6 hours makes the Hegemon; play goes on).
Result: both copies fit with no scrolling at 1920x1080 and 1920x941 (a 1080p screen with browser bars); the persistent copy also
fits at 1366x768. The live copy at 1366x768 scrolls about 130 px (its Game length step).

### Between the powers on the dock Overview (the user, 9 Dec 2026)
"This needs to be on the overview page right below 'The war'; you can shorten Upgrades and Coldwater-freeport on foot if needed." Every dock's Overview now has a **Between the powers** card in its right column, directly under **The war**: the same three-by-three table as Allegiance → Between the powers (War, Hostile, Neutral, Friendly, Allied, with *pact* and *embargo* tags), compact rows, hidden in an Unbound game. To make room: the **Upgrades** card shows the newest three grades on one line each (was five), and with none yet it is a single title line ("no new grade yet"); a visited station's **on foot** card (a freeport's or a power's) is one line with the Walk around button beside it. Code: `13_hud_dock_map.js` (homeHtml), `475_upgnews.js`, `685_depotroom.js` (drCardHtml). Looks only; no rule changes.
### The persistent copy's start screen: no "Play with friends" (9 Dec 2026)
The user: "Remove 'Create a galaxy for friends' from the persistent server menu and actually that entire section since you'll just be joining the server". `939_overview.js` hides the section's heading, the create / code / Join row and the invite row on the persistent copy (the live game keeps them). The status line under the pictures stays, because it carries the invitation and the server's "offline" and "reload" notices. The galaxy code comes from the server's invite link (and is remembered from the last visit); without one the line says to open the invite link. Launch joins the server as before.

### Start screen: the hull line's strength and weakness (9 Dec 2026)
Matt: "the racial strength and weakness that follows that hull should be displayed in the (bars) as text below them." Step 5's ship card now ends with one line under the stat bars: the design line's name in its colour, ▲ its strengths and ▼ its weaknesses. They are read live from `FACTIONS[f].trait` (after `613_bal3.js` retunes it, so today Halcyon shows Shields +25% / Hull −3%, Varkesh Hull +20% / Reactor −3%, Ostrova Weapons +12% / Shields −3%), plus Varkesh self-repair, any extra weapon slots the line's design of that class has (the Fang and Halberd), and the Ostrova scouts' deeper, slower shields. Nothing is shown for the Unbound or the Brood. `hullLineHtml()` in `14_save_start_legend_training.js`.
Same change, also Matt: the start screen no longer stretches to the window's full height (`#start .console{height:auto}`), so on a tall window there's no empty band between step 6 and the launch bar; step headers are a little tighter, and the compact header (smaller title and pictures) now applies up to 1000 px tall instead of 860. At 1920x941 everything fits without scrolling; at 1366x768 the left column still scrolls for step 6, as before.

### Bounty and Defend contracts (the user, 9 Dec 2026; built, for the user to tune)
The user: "New mission type called Bounty: destroy x number of targets. When powers are at war or to hunt the Brood, or thin
out the Unbound." And: "Also add Defend missions (Space Depot, Space station, Outpost) from x for y amount of time."
Built in `src/js/907_bountyjobs.js` (`BTY`) and `src/js/910_defendjobs.js` (`DEF_J`); both are contracts on the Jobs board
(Fight filter), taken and dropped like gas jobs, shown on the HUD orders card and the journal's Active tab with their count.
**Bounty: destroy N ships of one side, anywhere, within an hour of taking it.**
- Who posts: a power at war with another power (`warWith`) posts a *War bounty* on its enemy (4–7 ships, 220 cr each); every
  power posts a *Brood hunt* (6–10 ships, 160 cr each); every power, and the Freeport Compact, posts an *Unbound cull* (4–7
  ships, 240 cr each). Plus 300 cr on completion. One open bounty per issuer and kind; a new one may appear every 2 minutes
  (35%) if the issuer's treasury holds 1.5 times the pay. Untaken, it lapses after 40 minutes.
- Seen at the issuer's own stations; freeports show every issuer's. Each names the target side's nearest ground to the
  issuer's home as a course (kills count anywhere).
- What counts: a kill where the taker fired the kill shot or did at least 25% of the damage (the ordinary kill-bounty shares).
  Drones, limpets, Mites and Overgrowth don't count; a capital ship counts 3.
- Taking one makes the issuer the job you fly (`P.job`), so the issuer also pays the ordinary kill bounty on each target and
  the war effort is theirs. A pilot holds at most 2 bounties. Dropping or running out costs only the reward.
**Defend: hold an attacked depot, station or outpost for 3–6 minutes.**
- Posted the moment an offensive (an `offensive` event: a warring power, the Brood or the Unbound) is launched at a power's or
  the Compact's station (core or freeport), depot or outpost, if the owner can pay: 900 (outpost), 1,400 (depot) or 2,200
  (station) plus 150 cr a minute held. Seen at the owner's stations and at freeports within 5 jumps. Untaken, it closes when
  the attack is over or after 15 minutes.
- Time counts while the taker is in that system (flying or docked there), sampled each strategic tick (10 s). Done when the
  minutes are served and the target is still the owner's; if it falls, the contract fails and pays nothing. Taking it sets
  the course and makes the owner the job you fly (its kill bounties on the attackers). One Defend contract at a time.
**Both:** the issuer's treasury pays (credits move, nothing is made: the ledger stays exact, no economy exception needed); a
finished contract is job work for the issuer (`standWork`: standing, the usual war-standing cost with its enemies, Pilot XP).
**Multiplayer and the galaxy server:** take and drop run on the host through `dockAction` (drop works in flight too,
`CO_REMOTE`); kills and time held are counted on the host from its records of the guest; `S.bty` and `S.dfj` reach guests with
the state. Tests: `tools/tests/bountyjobs.py` (solo: posting, counting, pay, ledger) and `tools/tests/persist_bounty.py` (a
guest through the real galaxy server: board, take, kills, HUD count, pay, Defend time held, drop in flight).
**Storyline:** Act V (Offers, which asks for a combat hull) gets "Finish a Bounty or Defend contract from the Jobs board" (700
XP); no hull or cash beyond Act V's own, so its "Getting ready" is unchanged.
### Developer tools on the galaxy server (9 Dec 2026)
The user: "My ctrl-alt-d cheats aren't working on the persistent galaxy", then "where are the reset galaxy and reset pilot functions? ... Yes please add them to the cheat menu". The cause: a guest's developer panel sends its requests to the host, and the host runs them only while its own panel is open; the server's headless page never opens it, so every request was refused ("the host has to open the developer panel"). `src/persist/942_devadmin.js` (persistent copy only): the server keeps a list of developer pilots (`PERSIST.srv.dev`, saved in `pilots.json`), set with the server commands `dev <callsign>` / `undev <callsign>` (`dev` alone lists them). Their requests run as if the host's panel were open; everyone else's are refused with a note. The panel gains a "Galaxy server" section, for developer pilots only (the host checks): Reset pilot (by callsign), Reset all pilots (all but you) and Reset galaxy (handed to `server.js` through `PERSIST.req`, which archives it and starts a new galaxy on the same code, as the `resetgalaxy confirm` command does). Each asks for a second click. Test: `tools/tests/persist_server_dev.js` (20 checks).

### Brood wrecks on foot (Matt, 9 Dec 2026; built, `913_broodwreck.js`)
Matt's playtest: "Had the wreck of a gullet brood ship. Boarded used the wrong tileset should've been a brood tileset, failed the hack and the torch didn't work."
- **Found:** a wreck walk took its look from the wreck's owner, and a Brood wreck's owner read as neutral, so a Gullet's insides were a freeport's (panels, deck plates, door signs), with human door locks, the hacking puzzle, security robots and a console.
- **Found (the torch):** a door lock at the top of a collapsed deck (or a stairwell, in any boarding) stood at the slope's foot height, 3.5 to 4.5 m below where you stand by it, so neither F (hack) nor T (torch) found it: that door could not be opened at all. In a sweep of 12 wrecks before the fix, 4 had such a door. Fixed where the boarding places its door locks (`691_boarding.js`): a lock stands at its door's own floor. After the fix, 16 wrecks swept (Brood and Varkesh), every lock reached and every door cut through.
- **A Brood wreck now** (a wreck with side `brood`: Gullet, Hive Ship, Prowler): the Queen's insides, Fable's approved art (flesh and chitin set, each compartment dressed with the nearest of her room models stretched to fit, rib arches, veins, hanging sacs as its only dim light, cysts for cover, a bone collar on each doorway, the torn hull as the way out); no human art. Every shut way is a **living membrane** (her `qf_door` models: whole, cut, or torn by a charge): no lock, no hacking puzzle (F says so), T torches it (always the short line, even after an alarm) or a breaching charge blows it; a bought access code still opens every way. **No security robots and no security console** (the Brood build neither). Scavengers and rival crews, caches, loot, traps and traversal are unchanged.
- **The model pack moved:** `src/persist/932_queenfootmdl.js` is now `src/js/905_broodfootmdl.js` (live and test copy; `tools/queen_foot_pack.py` writes it there). The test copy's Queen art is unchanged (`persist_queenboard.js` all pass). The live page grows by about 0.5 MB.
- Test: `tools/tests/broodwreck.py`.

### The corvette's lock names Pilot level (9 Dec 2026)
Matt: the shipyard refused the Egret with "needs Contractor Rating 1 (you're 8)". The corvette is gated by **Pilot level 8**, not the Rating (`HULL_RATING.corvette` is 1 only as a placeholder), but the yard's tag, its locked button, the dock error and the crew-hire lists all printed the Rating gate. Every one of them now asks `hullNeed(P,k)` (`124_rating.js`) for the words, and `559_corvette.js` wraps it to say "Pilot level 8 (you're level N): earned by XP from any work". The check itself was right; only the message was wrong. Test: `tools/tests/corvette_gate.py` (both builds).
### Developer panel: raise a named pilot's level (9 Dec 2026)
The user: "Add to the Cheat menu the ability Name Pilot and increase their level". The developer panel's "Galaxy server" section (persistent copy, developer pilots only) gains Pilot level +1 and +5 for the callsign typed in its box. Each level's XP is added through `xpAdd` as if earned, so the pilot banks a token per level and gets the usual "Pilot level" notice; the developer is told the new level. No second click. Test: two checks added to `tools/tests/persist_server_dev.js` (22 in all).
