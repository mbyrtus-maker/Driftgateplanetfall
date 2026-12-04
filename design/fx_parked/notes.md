# High-graphics faction effects: mockup notes

Mockups only. Nothing in `src/` or `src/ORDER.txt` was touched and no simulation was run. The sheets are drawn by a
scratch Python renderer (`/tmp/fxmock/work/`) that reads the game's real packed models (`tools/models_idx.json`,
`tools/models_gz.b64`) and copies the game's palette and mesh lighting (ambient + sun + back fill, as the mesh shader in
`12_render.js`). It is an approximation of the game's look, not a capture from the game: nothing here has been tried in
the WebGL engine yet, so the costs below are estimates.

Two facts about the engine that shape the build:

- The mesh shader has no specular term and no object-space inputs today (`vN`, `vC` only). Halcyon and the player pulse
  each need one extra varying (object-space position) and a few uniforms.
- The particle pass (`W.fx`) is additive (`blendFunc(ONE, ONE)`). Additive particles cannot be dark, so Varkesh smoke
  needs a second, small alpha-blended sprite batch. Everything else fits the existing additive pass and line batch.

## Per effect

| Faction | How it is built | Cost per ship (near) | Limits |
|---|---|---|---|
| **Varkesh: vent smoke** | Alpha-blended point sprites (new small batch: `SRC_ALPHA, ONE_MINUS_SRC_ALPHA`, depth test on, depth write off). Emitters: the model's engine points (already in the pack as `e`) plus 2 to 4 vent-grille points per hull (new pack list, recorded by the builder the way gun muzzles `g` are; the mock hand-picks them). Each puff: starts at the vent, takes most of the ship's velocity, drifts back, grows about 3x, fades over 1.6 s; colour grey-brown, slightly lighter toward the sun. Boosting or hull under 50%: double rate, 2 s life, more jitter, a few orange ember sprites in the additive pass. | About 4 puffs/s per emitter: 20 to 40 live sprites at cruise, up to 60 boosting or damaged. No extra draw calls beyond the one batch. | Full within 900 units, half rate to 1,800, none beyond. Nearest 12 smoking ships only. Global pool of 400 smoke sprites; oldest dropped first. |
| **Ostrova: halo lightning** | Additive line arcs in the existing line/beam batch. Each halo needs centre, radius and plane (new pack list recorded by the builders' `ring`/`arc`/`xring`; the mock takes them from the builder calls). Halo arcs: 1 to 3 jagged polylines (8 to 16 segments, midpoint displacement) from the halo's inner rim to the spire, re-rolled about 8 times a second. Hull arc: every second or two one arc walks a pre-baked path of surface points from the halo toward the nose (3 or 4 paths per hull baked once at load), with a small spark sprite at its head. Shield hit or afterburner: triple the arc count for 0.5 s. | 30 to 60 line segments most frames, up to about 150 in a burst; 1 to 6 spark sprites. CPU: one re-roll per ship 8 times a second. | Arcs on the nearest 10 Ostrova ships within 1,200 units. From there to 2,500: one flickering glow sprite at the halo's centre. None beyond. |
| **Halcyon: sheen and glints** | A shader term, on for Halcyon hulls only (a uniform, 0 for everyone else): specular from a softened normal (the flat face normal blended toward a smooth one taken from the object-space position), so the highlight slides across the panels as the ship turns instead of popping face by face; stronger on glass. Glints: 2 or 3 baked points per hull (canopy, a wing edge); when the reflected sun lines up with the eye at one of them, an additive four-point star sprite flashes for about 0.15 s, then a 0.6 to 2 s cooldown. | Roughly 8 extra fragment operations on the hull; 0 to 2 sprites. No extra draw calls. | Sheen on every Halcyon ship drawn (it is nearly free). Glints within 2,000 units. |
| **Player faction (Freehold line): cycling charge** | A shader term, on for player-faction hulls: a band of light at a station along the hull's length that runs bow to stern and back (about 2.4 s a lap, each ship out of step), with a short afterglow behind it. Brightest on trim, lit ports and conduits, softer on plating; takes the company's colour. Needs the object-space position (shared with the Halcyon term) and a way to tell trim from plating (the vertex's emissive value plus one new per-vertex flag, or a second colour set). Boosting: two bands, 1.5x speed, brighter. | Roughly 6 extra fragment operations. No particles, no extra geometry, no extra draw calls. | None needed. Fade the band out beyond 2,500 units so distant ships do not shimmer. |
| **Brood: venom** | Drip points per hull (spine and fang tips, maw teeth, a few seams: a new pack list recorded by `Mesh.spine`; the mock does exactly this). Each point runs its own cycle: a bead swells (one glossy sprite with a highlight), stretches on a thinning neck (3 or 4 sprites, or one stretched quad), lets go, and the globule becomes a world-space particle that keeps most of the ship's velocity and trails back for 2 to 3 s. Wounded (hull under 50%): faster cycle, bigger beads, extra drip points at hit locations. | 8 to 12 beads plus about 10 to 20 trailing globules: 20 to 35 sprites, up to 60 wounded. | Beads are tiny: full within 700 units, trailing globules only to 1,400, none beyond. Nearest 12 Brood craft. Global pool of 300. |
| **Unbound: a patchwork** | Each salvaged part keeps its maker's effect. The builders already know every part's origin (`hal_pod`, `var_slab`, `ost_spire`, `hal_wing`, `var_gun`, `sq_drive`, `crystal`, the vent `style`). The pack would store that as runs of triangles with a maker tag, plus each part's own points (a Varkesh part's vents, an Ostrova part's halo or crawl path). In the engine the tag becomes one per-vertex byte: the shader turns the Halcyon sheen or the player pulse on by it, and the smoke and arc emitters walk the part list and use only the parts tagged for them. Weld seams, scrap patches and spikes are untagged and stay quiet. | The sum of its parts, usually less than a pure-faction ship of the same size because each effect covers only part of the hull: about 10 to 25 smoke sprites, 20 to 60 arc segments, the shader terms. | Each part follows its own faction's limits above; the Unbound ship counts once against each cap it uses. |

Player-faction parts on Unbound hulls: the packed Unbound models are welded from the three powers' parts only. Column C
of `sheet_unbound.png` re-tags their Halcyon parts as Freehold salvage to show the pulse on a part; that is a mock, not a
model. Whether the Unbound ever salvage Freehold hulls is a design question for the user.

## Keeping a 40-ship battle smooth

- All of it is High only, drawing only: nothing reads or writes combat or flight state beyond what drawing already reads
  (position, velocity, boost, hull and shield fractions, last hit). Not synced in multiplayer; each client draws its own.
  The effects should use their own random stream so they cannot disturb anything the simulation rolls.
- The two shader effects (Halcyon, player) add no draw calls and no particles, so they cost the same at 40 ships as at 4.
- The three particle and line effects are capped three ways: by distance (tables above), by nearest-N per faction, and by
  global pools (about 400 smoke, 300 venom, about 1,500 arc segments). Worst case with every cap full is roughly 700
  extra sprites and 1,500 line segments in three batches, which is in the range the current explosion effects already
  reach briefly (46 particles each).
- A frame-time guard: if frames run over about 20 ms for 2 s on High, halve the particle rates and N; if still over,
  drop to the shader effects only.
- New pack data needed (tools side, small): vent-grille points for Varkesh, halo descriptions for Ostrova, drip points
  for the Brood, glint points for Halcyon, a trim flag for the pulse, maker tags for Unbound parts. The mock derives all
  of these from the existing builders, so no model has to be redesigned.

## What the mock does differently from the engine plan

- Smoke in the mock is many soft overlapping blobs (about 16 a second per vent) to look smooth in a still; the engine
  figure above (about 4 a second, larger sprites) is the budgeted version and will look slightly grainier.
- The mock's shield flash on the Ostrova "shield hit" panels is a stand-in ellipse, not the game's shield shader.
- Sizes are exaggerated a little for readability at sheet size, most of all the venom beads.

## Files

- Sheets: `sheet_varkesh.png`, `sheet_ostrova.png`, `sheet_halcyon.png`, `sheet_player.png`, `sheet_brood.png`,
  `sheet_unbound.png`
- Loops (one ship each, 2 s or so): `loop_varkesh.gif`, `loop_ostrova.gif`, `loop_halcyon.gif`, `loop_player.gif`,
  `loop_brood.gif`, `loop_unbound.gif`
- Scratch scripts: `work/fxlib.py` (model loading, renderer), `work/effects.py` (the six effects), `work/sheet_*.py`,
  `work/gifs.py`. Run with `python3 work/sheet_varkesh.py` etc. from `/tmp/fxmock/work`.

## Change noted for when this is unparked (user, 3 Dec 2026)
Player faction: the energy pulse does not wash over the whole hull. It travels only along the ship's lit energy-bar strips (the
light bars on the hull), as a bright segment running down each bar and back. The rest of the hull stays as it is. The mock in
sheet_player.png / loop_player.gif shows the old whole-hull band and needs redoing this way.
