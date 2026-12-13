//@src persist/1351_brhands.js
// ============================================================ bridge crew's hands on the keys (Matt, 13 Dec 2026; persistent galaxy only)
// Matt, on an Escort's bridge: "They aren't reaching the keyboards with their hands." The crew at Helm, Weapons, Engineering and
// Comms (901_bridgecrew.js) sat 2.9 m from their console, and the arms' reach (two-bone IK, .52 of a body ahead of the chest) ended
// about a metre short of the desk, so the hands hung in the air in front of it. Now every crew seat (and its chair, and the
// solid circle you walk round) stands BRHD.d nearer its console, and the hands' target is the desk's key rows. Every capital class
// and line uses the same plan (BRIDGE.cons), so this covers the Escort, Destroyer and Carrier of every line, the Freehold's and the
// Unbound's included. The command chair is yours and stays where it is.
const BRHD={d:.8,ik:{L:[.2,-.12,.6],R:[-.2,-.12,.6]}};
(()=>{for(const s of BRCREW.seats){const c=BRIDGE.cons.find(q=>q.id===s[0]);if(!c)continue;const dx=c.x-s[1],dz=c.z-s[2],l=Math.hypot(dx,dz)||1,nx=s[1]+dx/l*BRHD.d,nz=s[2]+dz/l*BRHD.d;
  for(const b of BR_SOLID)if(Math.abs(b[0]-s[1])<.01&&Math.abs(b[1]-s[2])<.01){b[0]=nx;b[1]=nz}
  s[1]=nx;s[2]=nz}
  BRCREW.ik=BRHD.ik})();
// the bridge's seats as capBrSeats draws them, with the crew's chairs where the crew now sit (the original put Helm's and
// Weapons' chairs at a fixed 8.7; 901 added Engineering's and Comms')
capBrSeats=function(K){const{g,T,L,rn,bx}=K;
  for(const s of BRCREW.seats)cvBrChair(capFr(g,[s[1],0,s[2]],cvRy(s.yaw),BRCREW.k),T,rn);
  const f=capFr(g,[0,.56,-6.2],cvRy(0),2.9);cvBrChair(f,T,rn);
  for(const a of[-1,1]){bx(a*.9,2.56,-5.7,.3,.06,.7,a<0?T.GL:T.AM,.8);
    const c=a<0?T.GL:T.GR,p=capFr(g,[a*2.9,.56+CBS_ARM.lift,-5.1],cvRy(-a*CBS_ARM.yaw));
    if(L==='halcyon')p(0,1.22,0).cyl(.5,.34,2.45,12,T.PN);else if(L==='ostrova')p(0,1.22,0,cvRy(Math.PI/6)).cyl(.62,.4,2.45,6,T.MD);else if(L==='pirate')p(0,1.22,0).box(1.2,2.45,.9,T.mix[a<0?2:4]);else p(0,1.22,0).box(1.4,2.45,.9,T.MD);
    const sc=p.sub(0,CBS_ARM.scrY,0,cvRx(CBS_ARM.tilt));sc(0,0,0).box(1.3,1.05,.12,T.TR);sc(0,0,.07).box(1.15,.9,.03,mixC(T.SC,c,.15),.4);sc(0,.38,.09).box(1.15,.07,.03,c,.9);
    if(L==='varkesh')p(0,1.45,-.5).box(1.6,2.7,.16,T.RB);if(L==='ostrova')p(0,2.85,-.45).cyl(.14,0,.8,4,T.CR,.85);if(L==='freehold')p(0,2.1,.47).box(1.2,.06,.06,T.MT)}};
