//@src 996_cvline.js
// ============================================================ a guest's ship follows its design line (Matt, 11 Dec 2026)
// "I bought the Mastiff, but I'm in an Egret when I launched." A freeport yard sells another power's corvette (the Mastiff);
// buying it moves the pilot's design line (P.faction) to Varkesh on the host, and the guest's page learns it from the sync.
// But a guest's own ship (W.player) kept the line it was made with: only the host's buy set W.player.fac, and the guest's
// W.player is its own, so the guest drew and statted an Egret (Halcyon's trait) while the host flew a Mastiff (Varkesh's),
// and each sync knocked hull and shields between the two caps. The Freehold already had this check; now every line does.
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player;
  if(P&&p&&P.faction&&p.fac!==P.faction&&!S.unb){p.fac=P.faction;refreshPlayerStats()}}catch(x){frameErr('cvline',x)}return r},'996_cvline');}
// "My shields and hull are flickering up and down" (Matt, 11 Dec 2026, Armour Bay fitted): refreshPlayerStats scales hull
// by the new cap over the old one, but it does so in 08_world.js against the bare hull's cap, before 562_cvfit.js adds the
// Armour Bay's +25%. So every refresh cut an armoured corvette's hull by a fifth and clamped its shield to the bare cap, and
// the next sync from the host put them back. Here the scaling is redone against the fitted caps, once all layers have run.
{const o=refreshPlayerStats;refreshPlayerStats=function(){const p=W&&W.player,old=p&&p.st,h=p&&p.hull,s=p&&p.shield;const r=o.apply(this,arguments);
  try{if(p&&old&&p.st&&p.cls==='corvette'&&old.hull>0){p.hull=Math.min(p.st.hull,h*(p.st.hull/old.hull));p.shield=Math.min(p.st.sCap,s)}}catch(x){console.error(x)}return r}}
