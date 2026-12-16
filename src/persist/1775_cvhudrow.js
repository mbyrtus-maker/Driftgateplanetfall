// ==== A corvette's flight row says Drones, not the launcher pick (Matt, 16 Dec 2026; persistent test copy only)
// Matt, with a screenshot of the flight HUD reading "▸ SWARM PODS 0/4" while the Loadout showed the Payload Bay full: the
// number was never the swarm pods. On a drone hull the flight row shows the drones flying (109_loadout.js: out / bay size,
// here 0 out of the Mining Bay's 4), and 930_wpncycle.js then wrote the key-2 pick over the row's label, so it read as
// "Swarm pods 0/4". The launchers' real counts are on the cooldown row below it (the pick marked ▸): replayed on the server,
// with full launchers the row still read "▸ Swarm pods 0/4".
//  - On a corvette the row is labelled Drones and reads "N out · M in the bay": the drones flying, and the ones racked aboard.
//    The pick stays marked on the cooldown row; a corvette with no drone bay hides the row.
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player,el=$('hMsl'),lb=$('hMslL');
    if(P&&p&&el&&lb&&!P.docked&&P.cls==='corvette'){const box=el.parentElement,cap=cvDroneCap(P);
      if(!cap){if(box)box.style.display='none'}else{const out=(p.drones||[]).filter(d=>d.alive).length,bay=(P.bay&&P.bay.drone)||0;
        lb.textContent='Drones';el.textContent=`${out} out · ${bay}/${cap} in the bay`;if(box)box.style.display=''}}}catch(e){}return r},'1775_cvhudrow');}
