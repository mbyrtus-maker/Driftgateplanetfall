// ============================================================ your own Freehold hulls in your company's colour (21 Dec 2026; persistent galaxy only)
// Found testing Smaggler and GMan together on a copy of the server's galaxy (Matt: "make sure they can see each other ... and
// visuals are correct"). Smaggler owns Harbingers (Cobalt) and has not declared a faction. On GMan's screen his Yeoman corvette
// was Cobalt (1859_fhpaint.js paints another pilot's Freehold hull in that pilot's company colour), but on his own screen it was
// Gold: every Freehold-line ship of your own is painted in fhCol() (544_freehold.js), which knows only declared factions and
// otherwise falls back to the first declared faction's colour or the default Gold. His crews (side 'player') were already Cobalt,
// so his own screen mixed the two.
// Now, for a pilot in no declared faction, fhCol() is the colour of the company they fly for: the company they joined as a member
// (1112_comembers.js), otherwise their own company, when it has a colour. A declared faction's founder and members, and a pilot
// with no company colour, are unchanged. The cached Freehold meshes are rebuilt when the colour changes. Graphics only: nothing
// here touches the ledger or the server's simulation.
function owcKey(P){try{if(!P||facFounder(P))return null;const me=pkeyOf(P),m=typeof cmMemberOf==='function'?cmMemberOf(me):null;
  const k=m&&xPilotOfKey(m)?m:me;return S.brandOf&&S.brandOf[k]!=null?k:null}catch(e){return null}}
{const o=fhCol;fhCol=function(){try{if(!(typeof FHP!=='undefined'&&FHP.c)&&S&&S.player){const k=owcKey(S.player);if(k)return coCol(k)}}catch(e){}return o.apply(this,arguments)}}
// the cached Freehold meshes were painted in the old colour: drop them when it changes (a company picked, joined or left)
const OWC={c:null};
setInterval(()=>{try{if(!S||!S.player||typeof MESH==='undefined')return;const c=fhCol();if(c===OWC.c)return;const first=OWC.c===null;OWC.c=c;
  if(!first)for(const k of Object.keys(MESH))if(k.includes('freehold')&&!k.includes('fhc:'))delete MESH[k]}catch(e){}},1500);
