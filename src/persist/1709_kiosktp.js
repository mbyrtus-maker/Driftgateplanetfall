//@src persist/1709_kiosktp.js
// ============================================================ Kiosks are teleporters (Matt, 15 Dec 2026; persistent galaxy only)
// Matt: "Change the kiosk terminals, add a teleporter and have it take you to different areas of your walk around. But not
// directly to conversations or hidden rooms or locked areas."
// A kiosk (Stations, Depots, colonies, the Lair) now opens with a Teleport list above its screens: every area of this walk you
// could walk to from where you stand, and at a colony with a tram the other districts. Picking one takes you there at once.
//  - Which areas: the rooms a flood over the floor reaches from you, as you walk (lrFloorAt and lrFreeAt), so a door locked to
//    you (an office, quarters, the command centre, a colony hall for a visitor) and a shut gate keep their rooms off the list.
//    Hidden rooms never show, even once you know their door: the back rooms (black market), their passages (ids ending _c), and
//    the stairs. Corridors ("… passage") and the room you are in are left off as not worth a jump.
//  - Where you land: inside the room, about 2 m past its first doorway on your way in, on clear floor at least 2.4 m from
//    anyone standing or sitting (a barkeep, a dealer, a suspect, a drinker, another pilot) and 1.8 m from every station, facing
//    into the room (in a small shop, where the keeper stands by the door, 1.6 m from them). So the kiosk never drops you into a conversation or onto a screen; you walk the last steps.
//  - Districts go by the tram's own rule (the district's arrival point).
// The jump is on your own screen, as walking is; nothing is held, paid or stored. The kiosk's screens (opened where you stand, as before) are one
// press away under the areas ("Show the N screens here"), so the panel fits the window. The pad drawn in front of each kiosk is 1712_kioskpad.js.
// See PLANETFALL_DESIGN.md, "Kiosks are teleporters".
const KTP={step:.5,inK:4,npcR:2.4,stR:1.8,gR:2,cap:250000,skip:/^(backroom|stair)|_c$/,skipName:/passage/i};
// the room names of the place (a Lair has no room list)
function ktpRoomName(H,id){const R=H.Pl&&H.Pl.rooms&&H.Pl.rooms[id];if(R&&R.name)return R.name;const RN=(H.site&&H.site.rooms)||{hangar:'The bay',gallery:'The bay',ctl:'Control room',bed:'Quarters',bunk:'Crew bunk room'};return RN[id]||''}
// every area you can walk to from here, each with its landing spot
function ktpDests(H){return lrSolWith(H,()=>ktpDests0(H))}
function ktpDests0(H){const Pl=H.Pl,st=KTP.step,seen=new Map(),key=(x,z,y)=>Math.round(x/st)+','+Math.round(z/st)+','+Math.round(y*2);
  let sx=Math.round(H.x/st)*st,sz=Math.round(H.z/st)*st,f0=lrFloorAt(Pl,sx,sz,H.y);if(!f0){sx=H.x;sz=H.z;f0=lrFloorAt(Pl,sx,sz,H.y)}if(!f0)return[];
  const Q=[[sx,sz,f0.y,0]];seen.set(key(sx,sz,f0.y),1);const byRoom={};let qi=0;
  while(qi<Q.length&&seen.size<KTP.cap){const[x,z,y,d]=Q[qi++];for(const[dx,dz]of[[st,0],[-st,0],[0,st],[0,-st]]){const nx=x+dx,nz=z+dz,f=lrFloorAt(Pl,nx,nz,y);if(!f||!lrFreeAt(H,nx,nz,f.y))continue;const k=key(nx,nz,f.y);if(seen.has(k))continue;seen.set(k,1);Q.push([nx,nz,f.y,d+1]);
      const r=f.room;if(!r)continue;(byRoom[r]||(byRoom[r]={d0:d+1,c:[]})).c.push([nx,nz,f.y,d+1])}}
  const people=[];for(const n of Pl.npc||[])if(!n.path&&n.x!==undefined)people.push([n.x,n.z,n.y||0,KTP.npcR]);for(const g of H.guests||[])if(g&&g.x!==undefined)people.push([g.x,g.z,g.y||0,KTP.gR]);
  const sts=(H.st||[]).map(s=>[s.x,s.z,s.y||0,KTP.stR]),clear=(c,L)=>L.every(p=>Math.abs(p[2]-c[2])>1.4||hyp(p[0]-c[0],p[1]-c[1])>=p[3]),
    // the spot must also have floor all round it (not a doorway's edge or against a wall)
    roomy=c=>[[.6,0],[-.6,0],[0,.6],[0,-.6]].every(([a,b])=>{const f=lrFloorAt(Pl,c[0]+a,c[1]+b,c[2]);return f&&f.room===lrFloorAt(Pl,c[0],c[1],c[2]).room&&lrFreeAt(H,c[0]+a,c[1]+b,f.y)});
  const out=[];for(const id in byRoom){if(id===H.room||KTP.skip.test(id))continue;const R=Pl.rooms&&Pl.rooms[id];if(R&&(R.nozone||R.hid||R.secret))continue;const name=ktpRoomName(H,id);if(!name||KTP.skipName.test(name))continue;
    const B=byRoom[id];let C=B.c.filter(c=>clear(c,people)&&clear(c,sts)&&roomy(c));
    // a small shop: its keeper stands close wherever you come in, so 1.6 m from them is enough
    if(!C.length){const sh=L=>L.map(p=>[p[0],p[1],p[2],Math.min(p[3],1.6)]);C=B.c.filter(c=>clear(c,sh(people))&&clear(c,sh(sts))&&roomy(c))}if(!C.length)continue;
    // about 2 m past the first doorway, else the nearest clear spot to that
    let best=null,bs=1e9;for(const c of C){const s=Math.abs(c[3]-(B.d0+KTP.inK));if(s<bs){bs=s;best=c}}
    const cx=R&&R.x0!==undefined?(R.x0+R.x1)/2:best[0],cz=R&&R.z0!==undefined?(R.z0+R.z1)/2:best[1],yaw=hyp(cx-best[0],cz-best[1])>.5?Math.atan2(cx-best[0],cz-best[1]):H.yaw;
    out.push({id,name,x:best[0],z:best[1],y:best[2],yaw,up:best[2]>2.5,dn:best[2]<-2.5})}
  out.sort((a,b)=>a.name.localeCompare(b.name));return out}
// the other districts a colony's tram runs to
function ktpDists(H){try{if(H.site!==CW_SITE||!H.c)return[];return cwDists(H.c).filter(d=>d!==H.dist).map(d=>({dist:d,name:CW_DN[d]}))}catch(e){return[]}}
function ktpGo(H,arg){if(!H)return;const a=String(arg);
  if(a.startsWith('d:')){const d=a.slice(2);if(!ktpDists(H).some(o=>o.dist===d))return;lrPanel(null);H.dist=d;H.x=2e9;H.y=0;H.flash=.45;try{SFX.ping&&SFX.ping()}catch(e){}flash(`The teleporter takes you to the ${CW_DN[d]}.`);return}
  const o=(H.ktpL||[])[+a];if(!o)return;
  // still reachable from where you stand (a door may have shut since the list was drawn)
  const now=ktpDests(H).find(q=>q.id===o.id);if(!now){flash('That area is closed to you now.',true);H.ktpL=ktpDests(H);lrPanelDraw();return}
  lrPanel(null);H.x=now.x;H.z=now.z;H.y=now.y;H.room=now.id;H.yaw=now.yaw;H.pitch=-.05;H.keys={};H.flash=.45;cam.snap=true;try{SFX.ping&&SFX.ping()}catch(e){}flash(`The teleporter takes you to ${now.name}.`)}
function ktpHtml(H){const L=H.ktpL||[],D=ktpDists(H);if(!L.length&&!D.length)return`<div class="note" style="margin:0 0 10px">Teleport: nowhere else to go from here.</div>`;
  let h=`<div class="rt" style="margin:0 0 6px"><span><b>Teleport</b></span><span class="note" style="margin:0">&nbsp;· pick an area: you are taken there</span></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;text-align:left;margin-bottom:12px">`;
  L.forEach((o,i)=>{h+=`<button class="btn sm pri" type="button" data-lr="ktp" data-arg="${i}" style="text-align:left;white-space:normal"><b>${esc(o.name)}</b>${o.up?'<br><span style="font-size:11px">upstairs</span>':o.dn?'<br><span style="font-size:11px">below</span>':''}</button>`});
  D.forEach(o=>{h+=`<button class="btn sm pri" type="button" data-lr="ktp" data-arg="d:${o.dist}" style="text-align:left;white-space:normal"><b>${esc(o.name)}</b><br><span style="font-size:11px">another district</span></button>`});
  return h+`</div><div class="rt" style="margin:0 0 6px"><span><b>Screens</b></span><span class="note" style="margin:0">&nbsp;· opened where you stand</span></div>`}
// a kiosk works out its list as you use it
{const o=lrFast;lrFast=function(kiosk){const H=LR;if(H)H.ktpScr=false;if(H&&kiosk){try{H.ktpL=ktpDests(H)}catch(e){lrErr(e);H.ktpL=[]}}return o.apply(this,arguments)}}
{const o=lrFastHtml;lrFastHtml=function(H){let h=o.apply(this,arguments);if(!H||!H.fastK)return h;try{h=h.replace('Quick list','Kiosk · teleporter').replace('This kiosk opens any screen here, where you stand.','Teleport to another area of this place, or open any screen here where you stand. Back rooms, private rooms and spots where people are talking are not on the list.');
    const i=h.indexOf('<div style="display:grid');if(i>=0){let tail=h.slice(i);
      // the screens stay one press away, so the areas lead and the panel fits the window
      if(!H.ktpScr){const j=tail.indexOf('<div class="act"');tail=`<div style="text-align:center;margin-bottom:4px"><button class="btn sm" type="button" data-lr="ktpscr">Show the ${lrFastList(H).length} screens here</button></div>`+(j>=0?tail.slice(j):'')}
      h=h.slice(0,i)+ktpHtml(H)+tail}}catch(e){lrErr(e)}return h}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){const H=LR;if(H&&a==='ktp'){try{ktpGo(H,arg)}catch(e){lrErr(e)}return}if(H&&a==='ktpscr'){H.ktpScr=true;lrPanelDraw();return}return o.apply(this,arguments)}}
// the kiosk's own label and F prompt say what it is now
{const o=iwPlan;iwPlan=function(){const P=o.apply(this,arguments);try{const k0=P.kiosk;P.kiosk=function(){const r=k0.apply(this,arguments);const s=P.st[P.st.length-1];if(s&&s.kiosk){s.name='Kiosk · teleporter';s.sub='teleport to another area, or open any screen here'}return r}}catch(e){}return P}}
