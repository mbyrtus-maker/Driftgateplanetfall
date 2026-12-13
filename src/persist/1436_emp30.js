// ============================================================ An EMP lasts 30 seconds (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "Extend an emp's effect to 30 seconds so people have more time to play the deactivate puzzle". The EMP grenade's knockdown
// (BRD.gren.empT, 18 s in the main game) now lasts 30 s: a security robot or heavy laser emplacement it downs stays down 30 s, so
// the relay puzzle (1172_robothack.js) has time to be played; a drone caught in it (yours too) is offline 30 s, as cameras already
// were (STL.cam.empT). Every message, the sparks and the server's hack window read the same constant, so nothing else changes.
BRD.gren.empT=30;
