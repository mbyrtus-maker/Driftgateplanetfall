//@src persist/951_outlawsrv.js
// Outlaws on the galaxy server (PLANETFALL_DESIGN.md, "Outlaws: criminal aces and bounty hunting"; 922_outlaws.js). A lair is a
// wreck walk, which the server already runs for a guest (936_srvruns.js: the mining key at the hulk sends 'srun' 'wk' with the
// hulk's id, and wkWreckOf finds the hulk). An outlaw's quarters at the station that harbours it are a service-door run: the
// door's pick ('olwgo') goes to the server, which starts the solo game's run inside runAs(the guest) and leads the guest's copy.
SRV_DOOR.olwgo=(R,c,a)=>R?olwQEnter(R,a):'Not here.';
SRV_DOOR_A.push('olwgo');
