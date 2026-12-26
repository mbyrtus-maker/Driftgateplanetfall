// ============================================================ Company and faction colours: a fixed set of tiles (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "Faction powers shouldn't be allowed to use the green you use for brood. You should give a tileset of allowed player
// faction colors to choose from And none of them should be 'shades' away from the other factions." The Profile's colour was a
// hue slider (361_profile.js) that kept only 25 degrees from each side's hue, so a bright green 30 degrees past the Brood's
// (#47e154, hue 124) passed, and gold, lemon and sky sat a shade from the Compact, the Unbound and Halcyon. Now a company
// picks one of six tiles, each 30 degrees of hue or more from every side (Pearl is near-white; Forest, added the same evening at
// Matt's ask "Need a shade of forest green for the player factions as well", is a dark green 48 degrees past the Brood's bright one): Halcyon teal (177), Varkesh orange (19), Ostrova lavender (261), the
// Brood's green (92), the Unbound's khaki (50) and the Compact's gold (43). No two companies hold the same tile. A colour
// already chosen off the set (the old slider or palette) moves to a free tile on its own, and that company may pick again
// once, even after declaring. The picker in Holdings (CO_PAL, 280_colour.js) offers the same tiles.
// (Matt, 12 Dec 2026: "Erase rose give me a brown and a black") Rose is gone; Brown and Black join. Brown's hue sits near
// Varkesh's orange, but it is a dark earth brown at about half Varkesh's brightness, so the two never read as shades of one
// another. The h of a tile with its own colour (c) is only its id on the form.
const CPAL=[{n:'Crimson',h:348},{n:'Magenta',h:298},{n:'Cobalt',h:222},{n:'Forest',h:140,c:'#2e8049'},{n:'Brown',h:30,c:'#6b4226'},{n:'Black',h:60,c:'#1d1f24'},{n:'Pearl',h:120,c:'#e6ebf2'}];
function cpCol(t){return t.c||hslHex(t.h,COP.sat,COP.lit)}
function cpOf(col){if(!col)return null;const c=String(col).toLowerCase();return CPAL.find(t=>cpCol(t)===c)||null}
function cpOfHue(h){h=Math.round(+h);return CPAL.find(t=>t.h===h)||null}
// which company holds a tile (its brand slot), other than the slot N given
function cpHolder(t,N){const B=S&&S.brands||{},c=cpCol(t);for(const k in B)if(String(k)!==String(N)&&B[k]&&String(B[k].col||'').toLowerCase()===c)return B[k].name||'another company';return null}
// a free tile for a company whose colour must be set for it (an old save's colour, a company made without the form): never the first
// on the list by default, Crimson, unless it is the only one left (Matt, 26 Dec 2026: "do not default to the crimson anywhere")
function cpFree(N){const L=[...CPAL.slice(1),CPAL[0]];return L.find(t=>!cpHolder(t,N))||L[0]}
CO_PAL.splice(0,CO_PAL.length,...CPAL.map(t=>({n:t.n,c:cpCol(t)})));
{const o=coHueCol;coHueCol=function(h){if(+h<0)return CO_DEF;const t=cpOfHue(h);return t?cpCol(t):o.apply(this,arguments)}}
{const o=coHueClash;coHueClash=function(h){if(+h<0||cpOfHue(h))return null;return o.apply(this,arguments)||'another faction'}}
// (Matt, 26 Dec 2026) a pilot or company with no colour chosen stays the plain gold (CO_DEF): it used to read as the first tile, Crimson
// a new company takes the first free tile
{const o=coDefault;coDefault=function(P){const had=!!(P&&P.co),r=o.apply(this,arguments);try{if(!had&&P&&!NET.cl){const N=brSlot(P,true);if(N!=null&&!cpOf(S.brands[N].col))S.brands[N].col=cpCol(cpFree(N))}}catch(e){console.error(e)}return r}}
// the form starts on the company's tile; a new company starts with none picked (hue -1) and can't be saved until one is
{const o=coFormOf;coFormOf=function(P){if(coForm)return coForm;const F=o.apply(this,arguments);try{const N=brSlot(P),B=N!=null&&S.brands?S.brands[N]:null,t=cpOf(B&&B.col);F.hue=t?t.h:-1}catch(e){console.error(e)}return F}}
// saving: only a tile, only one no other company holds; a colour moved off the old set may be picked again once after declaring
{const o=coSave;coSave=function(P,arg){try{const m=/(?:^|;)hue=(-?\d+)/.exec(String(arg||'')),t=m&&cpOfHue(m[1]);if(!t)return'Pick one of the colour tiles.';
  const N=brSlot(P,true),B=N!=null&&S.brands[N];if(!B)return o.apply(this,arguments);const who=cpHolder(t,N);if(who)return`${who} already flies ${t.n}. Pick another colour.`;
  if(P.decl&&B.cpRe&&B.col!==cpCol(t)){const c0=B.col;B.col=null;const r=o.apply(this,arguments);if(String(r).startsWith('✓'))delete B.cpRe;else B.col=c0;return r}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=coSet;coSet=function(P,i){try{const C=CO_PAL[+i],t=C&&cpOf(C.c),N=brSlot(P);if(t){const who=cpHolder(t,N);if(who)return`${who} already flies ${t.n}. Pick another colour.`}
  const B=N!=null&&S.brands&&S.brands[N];if(t&&P.decl&&B&&B.cpRe&&myDepots(P).length){B.col=cpCol(t);delete B.cpRe;return`✓ Your faction's colour is now ${t.n}.`}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// a colour off the set (older saves, the slider's greens) moves to a free tile; that company may choose again once
function cpMigrate(){if(!S||!S.brands||NET.cl)return 0;let n=0;for(const N in S.brands){const B=S.brands[N];if(!B||!B.col||cpOf(B.col))continue;B.col=cpCol(cpFree(N));B.cpRe=1;n++}
  if(n){try{for(const k of Object.keys(MESH))if(k.includes('player')||k.includes('freehold')||k.startsWith('bm')||k.includes('co:'))delete MESH[k]}catch(e){}try{if(typeof fhRefresh==='function')fhRefresh()}catch(e){}}return n}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.T>=(S.cpT||0)){S.cpT=S.T+5;cpMigrate()}}catch(e){console.error(e)}return r},'1316_copal');
// the Profile: tiles in place of the hue slider
function cpTiles(P,F){const N=brSlot(P),B=N!=null&&S.brands?S.brands[N]:null,lock=!!(P.decl&&!(B&&B.cpRe));
  return`<div class="lab">Colour</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0 4px">${CPAL.map(t=>{const c=cpCol(t),on=F.hue===t.h,who=cpHolder(t,N),off=(lock&&!on)||(!!who&&!on);
    return`<button class="btn sm" type="button" data-co="cof" data-arg="hue:${t.h}" aria-pressed="${on}" ${off?'disabled':''} title="${esc(who?`${t.n}: ${who} flies it`:t.n)}" style="display:inline-flex;gap:6px;align-items:center;padding:4px 10px;border-color:${on?c:'var(--line)'};${on?`box-shadow:0 0 0 1px ${c} inset;`:''}"><span style="display:inline-block;width:22px;height:22px;border-radius:5px;background:${c}"></span>${t.n}${who?' <small>(taken)</small>':''}</button>`}).join('')}</div>`+
    `<div class="note" style="margin:0 0 12px">${lock?'Fixed now that you have declared a faction.':B&&B.cpRe&&P.decl?'Your old colour was too close to another side\'s, so it moved to a free tile. You may pick once more.':'Seven colours, each well clear of the powers\', the Brood\'s, the Unbound\'s and the Compact\'s. No two companies share one.'}</div>`}
{const o=coProfHtml;coProfHtml=function(P){let h=o.apply(this,arguments);try{const a=h.indexOf('<div class="lab">Colour</div>');if(a<0)return h;const n1=h.indexOf('<div class="note"',a),e1=n1>=0?h.indexOf('</div>',n1):-1;if(e1<0)return h;
  h=h.slice(0,a)+cpTiles(P,coFormOf(P))+h.slice(e1+6);
  const N=brSlot(P),B=N!=null&&S.brands?S.brands[N]:null;if(P.decl&&B&&B.cpRe)h=h.replace(/(data-co="cosave")\s*disabled/,'$1')}catch(e){console.error(e)}return h}}
{const o=coClick;coClick=function(act,arg){if(act==='cof'&&String(arg).startsWith('hue:')){const F=coFormOf(S.player),t=cpOfHue(String(arg).slice(4));if(t)F.hue=t.h;return o.call(this,'cof','logo:'+F.logo)}return o.apply(this,arguments)}}
// on every screen: when your colour changes, the Freehold meshes (painted in it) are rebuilt too
{const o=coSync;coSync=function(){const c0=PLAYER_COL,r=o.apply(this,arguments);try{if(PLAYER_COL!==c0)for(const k of Object.keys(MESH))if(k.includes('freehold')||k.startsWith('bm'))delete MESH[k]}catch(e){}return r}}
