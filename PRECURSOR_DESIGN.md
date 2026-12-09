# Precursor sites: the gate builders' models

Five models for the ancient sites left by whoever built the gates: `ruinS`, `ruinL`, `vault`, `pwreck`, `pcore`.
Source: `tools/previews/precursor.py`. Previews: `tools/previews/precursor/*.png` (made by `tools/previews/precursor_sheet.py`).

## The visual language

One language for all five, unlike any power's, the Brood's or the Unbound's:

- **Five-fold.** Every section, ring and plan is a pentagon. The powers build in pairs, fours, sixes and eights, so a
  five-sided outline reads as "not ours" from any distance.
- **Monoliths.** Battered prisms that taper upward, cut across the top by one sloping plane, standing in rings of five.
  Nothing is bolted on: no guns, windows, dishes, pipes or drives.
- **One seam to a face.** A single line down the middle of a face, faintly lit, laid in dashes. On the ruins and the
  wreck many dashes have gone dark with age; on the Vault every one is alight.
- **The socket.** A stepped pentagonal recess that closes, through five door leaves, on the bore where the core sits.
  The same part is the ruins' well, the Vault's door and the wreck's core chamber, so a site's centre always reads as
  "the core goes here", and the mining laser has an obvious thing to cut into.
- **Weathered against intact.** The surface ruins are stone (the rock roles); the wreck is dark alloy with a few pale
  plates left; the Vault alone has all its pale facing, tarnished lock studs and every seam lit.

## Roles and palette

The models use the pack's usual role per triangle, so `mdlTris(name, fac, s, g, pal)` draws them. They are meant for
their own palette, as the Riftstone has `RIFT_PAL`. The previews use this one (seam colour `#7fb0ff`, a cold blue no
power uses):

```js
const PREC_PAL=(()=>{const F=hexRGB('#7fb0ff');return{
  c:[[.6,.62,.6],[.34,.36,.38],[.11,.12,.14],[.5,.44,.3],[.1,.16,.24],F,mixC(F,[1,1,1],.65),[.38,.37,.35],[.21,.21,.21]],
  e:[0,0,0,0,.15,.9,.95,0,0]}})();
```

| role | used for |
|---|---|
| 0 LIGHT | pale facing: the Vault's plates and collars, a few wreck plates, the core's shell |
| 1 MID | sound alloy: door leaves and treads, keepers, wreck plating and longerons |
| 2 DARK | shadow: risers, bores, wreck ribs, seam dashes that have gone dark |
| 3 ACC | tarnished inlay: the Vault's lock studs |
| 5 GLOW | the seams (emissive) |
| 6 WIN | the core's inner seed (the brightest emissive) |
| 7, 8 | weathered stone and its broken faces (the two surface ruins) |

Role 4 (glass) is unused. With no palette of their own the models still draw sensibly in `mdlPal('neutral')`.

To draw the core "glowing while it is cut", draw `pcore` with a palette whose emissive values are raised (for example
`e` of .5 on roles 0 and 1), or pulse role 5 and 6's colour.

## Units, origin and the pack

- Authored in **metres**, y up, with the origin each site wants (below). They are packed as kind `base`, so the index
  keeps each model's box centre `c` and half-extent `h` in metres: **a packed point `v` stands at `v*h + c`** in the
  model's own metres. `stMesh()` in `172_models.js` shows the pattern (scale `size/h`, shift by `-c`); here `size` is
  `h` itself, so `mdlTris(name,fac,M.h,g,PREC_PAL)` shifted by `+M.c` gives the model at true size about its origin.
- Each entry also carries, in the packed frame (multiply by `h`, add `c` for metres):
  - `cc`: where the core sits, the centre of the socket's bore. Draw `pcore` here.
  - `gy` (the two ruins only): ground level.
  - `s`: the half-extent in metres, rounded.
- `pcore` fits the bore: the bore's inscribed radius is 10.9 m and the core's is under 9.
- No engine glow, mounts, ports or sub-targets.

## The models

| name | size (x, y, z) | triangles | origin | orientation |
|---|---|---|---|---|
| `ruinS` | 102 x 69 x 108 m | 1,467 | ground level, centre of the socket | y up; any yaw |
| `ruinL` | 279 x 138 x 251 m | 4,290 | ground level, centre of the socket | y up; any yaw |
| `vault` | 364 x 346 x 224 m | 3,690 | centre (the core's bore) | door axis z: one door faces +z, one -z; a corner of the pentagon up (+y) |
| `pwreck` | 93 x 93 x 255 m | 4,717 | centre (the core chamber) | nose +z, torn end -z, a longeron along the top |
| `pcore` | 18 x 18 x 17 m | 300 | centre | long axis y |

### `ruinS`: small surface ruin
A ring of five stones, 46 m out, about a sunken socket. One stands whole (54 m, three seams still partly lit), one
leans, one is a stump with its top lying beside it, one lies flat across the ring and one is gone but for a nub.
The socket's dais has settled to one side, so part of its rim is under the ground. Chips of stone lie about.
The stones and the dais run 8 to 12 m below ground level, so uneven ground doesn't show their feet. Core at (0, 3, 0).

### `ruinL`: large surface ruin
A five-ribbed dome, 128 m in radius and 118 m high, fallen in over a two-tier dais and its socket. Two ribs still meet
a piece of the crown and carry a few shell panels between them; one is snapped with its top lying beside the dais; two
are stumps. A broken spire (74 m) stands off to one side with its top fallen outward, and a half-buried arch on the
other. Five low marker stones stand on the dais' corners. The socket is open to the sky and from every side between
the ribs. Core at (0, 6, 0).

### `vault`: the Vault
The Seal. A great five-sided boss, 96 m thick at the middle and 20 m at the rim, with the same stepped door let into
both faces: three steps down, a pale frame with fifteen lock studs, lit pentagons on the treads, and five leaves
closing on the bore that runs right through the centre. Five keepers, long monoliths, stand on the rim's corners
parallel to the door axis and lean in over both doors. Each face carries ten pale plates with a lit seam in the
channel between each pair. It is the only site with nothing broken and nothing dark.
The core sits in the bore at the origin and shows from in front and behind; from the side the boss hides it.
It has no ground: if it is ever stood on a surface, sink it to taste (the lowest point is 155 m below the origin).

### `pwreck`: precursor ship wreck
The fore part of a long five-sided hull, torn off aft. Five longerons run its length, each broken at its own length
and bent there; a rib (a pentagon frame) stands every 22 m; plates lie between them forward and aft, and are gone
amidships, so the ribs and the core chamber show from every side. The chamber is the socket again: a ring across the
hull at the origin, held by five struts, with claws reaching fore and aft round the core, its seams still lit. Round
the prow stands a crown of five blades (three whole, one snapped, one a stub), as the Vault's keepers stand over its
doors. A conduit runs down the axis, parted at the chamber. Two plates and a length of rib drift just off the torn end
(they are part of the mesh, inside its box). Reads the same drifting in space or half-hidden in a cloud band.

### `pcore`: the core
A ten-faced seed (a pentagonal trapezohedron) of light, role 6, inside a shell of ten separate plates, each with one
seam. The light shows in the gaps between the plates and at the two points.

## Building

- `cd tools && DG_ONLY=ruinS,ruinL,vault,pwreck,pcore python3 build_models.py` rebuilds just these (seconds); a plain
  `python3 build_models.py` rebuilds the whole pack. Then write `src/data/mdlidx.html` and `src/data/mdlbin.html` as
  `CLAUDE.md` says.
- `python3 tools/previews/precursor_sheet.py [NAME ...]` redraws the previews.
- `python3 tools/mdlcheck.py ruinS ruinL vault pwreck pcore`: the ruins' separate stones and the wreck's drifting
  pieces are listed as islands; that is by design. No z-fighting is reported.
- A seam stands at least .0025 of its model's half-size off its surface (`PROUD` in `precursor.py`), or the pack
  takes the two faces for one plane and lifts one.
