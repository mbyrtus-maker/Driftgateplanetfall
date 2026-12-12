// ==== Docking ends hover (Matt, 12 Dec 2026: "afterburner isn't working after hover flight and neither are the w keys to speed
// up"; persistent test copy only)
// The autopilot leaves you hovering off a colony's bay or pad, and docking from there kept the hover switched on. The take-off
// then ended in hover, not wing flight: W climbed instead of speeding up and the afterburner did nothing (hover turns it off),
// until X was pressed. Docking or undocking anywhere now switches hover off, so every launch leaves in wing flight as designed;
// lifting off the bare ground still starts in hover.
function hcOff(){const p=W&&W.player;if(p&&p.pfHover){p.pfHover=false;p._hv=null}}
{const o=coDockNow;coDockNow=function(){hcOff();return o.apply(this,arguments)}}
{const o=undock;undock=function(){hcOff();return o.apply(this,arguments)}}
