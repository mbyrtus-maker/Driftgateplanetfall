// ==== Hanging lamps keep above head height (Matt, 15 Dec 2026; the persistent test copy only)
// Matt's screenshot from a service passage at Scrapheart Haven: "these lights hang a little low". The Unbound style (and any
// style with hang set) hangs each ceiling lamp on a wire 0.9 to 1.7 m long (682_interior.js, iwBuild's lamp), whatever the
// room's height, so in a 3 m passage the lamp's glowing box hung at about 1.2 to 1.4 m, level with the pilot's eye (1.66 m),
// and filled the view as you walked. The drop now stops so that the lamp's foot stays at least IW_HANG.clr above the room's
// floor (a short wire of at least IW_HANG.min still hangs it in a low room); a lamp that already hung high is unchanged.
// Its light moves up with it. 682_interior.js is frozen (main game), so this works while a plan is built: the lamp's three
// boxes (wire, glowing box, dark cap) are recognised by their sizes and moved, and the lamp's light is moved before it is
// baked. IW_HANG.off=1 puts the old drop back (for a before-and-after); P._hl counts the lamps raised.
const IW_HANG={off:0,clr:2.5,min:.3};
let IW_HL=null;
{const o=iwBuild;iwBuild=function(P){if(P)P._hl=0;if(IW_HANG.off||!P||!P.S||!P.S.hang)return o.apply(this,arguments);
  const was=IW_HL,bx0=GB.prototype.box;IW_HL={P,pend:null,moved:[],box:bx0};P._hl=0;GB.prototype.box=iwHangBox;
  try{return o.apply(this,arguments)}finally{GB.prototype.box=bx0;if(IW_HL)P._hl=IW_HL.moved.length;IW_HL=was}}}
// the room whose ceiling a lamp hangs from: (x,z) inside it, its ceiling at yc (lamp() is given the ceiling less 4 cm)
function iwHangRoom(P,x,z,yc){for(const id in P.rooms||{}){const R=P.rooms[id];if(!R||R.sky)continue;
  if(x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1&&Math.abs(R.y+R.h-.04-yc)<.02)return R}return null}
function iwHangBox(w,h,d,col,em,vary){const L=IW_HL,t=this.T,box=L?L.box:iwHangBox.o;
  if(L&&t&&!t.q.x&&!t.q.y&&!t.q.z){
    // the wire: 3 cm square, 0.9 to 1.7 m long, black
    if(w===.03&&d===.03&&h>=.89&&h<=1.71&&col&&col[0]===.05&&col[1]===.055){L.pend=null;const yc=t.py+h/2,R=iwHangRoom(L.P,t.px,t.pz,yc);
      if(R){const dl=Math.max(IW_HANG.min,Math.min(h,yc-.24-(R.y+IW_HANG.clr))),s=h-dl;
        if(s>.005){L.pend={x:t.px,z:t.pz,s,n:2};L.moved.push({x:t.px,z:t.pz,gy:yc-h-.6,s});t.py=yc-dl/2;h=dl}}}
    // the glowing box (26 cm) and its dark cap (40 cm) under that wire
    else if(L.pend&&t.px===L.pend.x&&t.pz===L.pend.z&&((w===.26&&h===.24&&d===.26)||(w===.4&&h===.07&&d===.4))){t.py+=L.pend.s;if(--L.pend.n<=0)L.pend=null}
    else L.pend=null}
  return box.call(this,w,h,d,col,em,vary)}
iwHangBox.o=GB.prototype.box;
// the lamp's light, at the lamp's old height less 0.6 m: moved up with it before it is baked into the room
{const o=lrBake;lrBake=function(d,glow,amb){const L=IW_HL;if(L&&L.moved.length&&glow)for(const g of glow)for(const m of L.moved)
    if(g[0]===m.x&&g[2]===m.z&&Math.abs(g[1]-m.gy)<1e-6){g[1]+=m.s;break}
  return o.apply(this,arguments)}}
// the layout check: every hanging lamp in a plan, its foot's height above its room's floor (after this pass)
function iwHangAudit(P){const out=[],L0=IW_HL,bx0=GB.prototype.box;let low=0;
  GB.prototype.box=function(w,h,d){const t=this.T;
    if(t&&w===.26&&h===.24&&d===.26){const R=iwHangRoomAt(P,t.px,t.pz,t.py);if(R){const f=+(t.py-.12-R.y).toFixed(2);out.push(f);if(f<IW_HANG.clr-.01)low++}}return bx0.apply(this,arguments)};
  try{iwBuild(P)}finally{GB.prototype.box=bx0;IW_HL=L0}return{lamps:out.length,low,min:out.length?Math.min(...out):null,raised:P._hl|0}}
function iwHangRoomAt(P,x,z,y){for(const id in P.rooms||{}){const R=P.rooms[id];if(R&&x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1&&y>R.y&&y<R.y+R.h)return R}return null}
