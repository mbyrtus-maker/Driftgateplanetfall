//@src persist/1535_labbonus.js
// ==== Lab world: R&D 20% faster at City, 40% at Metropolis (Matt, 13 Dec 2026; persistent test copy only). Matt: "Lab improve to
// 20%." Was 15% (30%) in 505_roles.js; the doubling at Metropolis is kept. roleK reads ROLE.lab.k, so the makers' R&D tick and every
// screen that shows the bonus follow; the role's line in the colony screen (1520's ROLE_D) is reworded here.
ROLE.lab.k=[.2,.4];
ROLE_D.lab='R&D at nearby makers 20% (40%) faster';
