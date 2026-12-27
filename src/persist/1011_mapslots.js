//@src 1011_mapslots.js
// ============================================================ galaxy map: markers in fixed slots, tags that avoid each other (Matt, 11 Dec 2026)
// "Several keys are overlapping on the map." Each marker was drawn at its own offset by its own file (the depot square and the
// planet both at the node's top right, COMET/STORM tags and the VAULT tag at the same spot on its right, SCOUT on its left,
// capitals under it), so on a busy system they sat on each other, and the names were placed without knowing the markers.
// Now (persistent copy only) the galaxy map is drawn here in one pass:
// - icons sit in fixed slots on a ring round the node, one slot per kind (beacon NW, lead pin N, story/assignment star NE,
//   planet E, wreck SE, capital row S, scouts SW, depot W), so two icons of one system never meet;
// - every text tag of a system (events, VAULT, YARD, wreck timers, SEEDER/ROOTING/FEED, campaign plans, outlaws, other pilots)
//   joins one stacked block, placed after the names like a name: beside the node, clear of every node, icon, name and other
//   block, with a thin leader line when it has to stand off;
// - names avoid the icons and capital rows too.
// The zoomed sector view, Unbound play and training keep the old drawing (the old chain runs untouched for them), and if this
// pass ever throws, the old chain draws the map instead.
const MKS={on:true,
  // slot angles in degrees, screen y down (-90 is straight up); the four corners sit 35 degrees off the horizontal so a name
  // straight under or over the node clears them
  ang:{beacon:-145,pin:-90,nav:-35,planet:0,wreck:35,cap:90,scout:145,depot:180}};
function mkSlotXY(x,y,r,k,fk){const a=MKS.ang[k]*Math.PI/180,R=r+10*fk;return[x+Math.cos(a)*R,y+Math.sin(a)*R]}
function mkFont(px,wt){return`${wt||600} ${px}px "Saira Semi Condensed",sans-serif`}
{const o=drawMap;drawMap=function(){
  if(!MKS.on||!S||!S.player||S.unb||S.training||(typeof mapZoom!=='undefined'&&mapZoom))return o.apply(this,arguments);
  try{capSightTick()}catch(e){}
  try{coSync()}catch(e){}
  try{mkDrawMap()}catch(e){console.error('mapslots',e);return o.apply(this,arguments)}
  try{mapKeySync()}catch(e){console.error(e)}}}
function mkDrawMap(){
  const w=mcv.clientWidth,h=mcv.clientHeight;if(!w||!h)return;mcv.width=w*DPR;mcv.height=h*DPR;const c=mctx;c.setTransform(DPR,0,0,DPR,0,0);
  const fk=Math.max(.82,mapK(w,h)),t=performance.now()/1000,P=S.player;
  c.fillStyle='#070b16';c.fillRect(0,0,w,h);
  c.strokeStyle='rgba(54,67,95,.35)';c.lineWidth=1;for(let x=0;x<w;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  const onRoute=new Set();if(P.route){let cur=P.sector;for(let k=0;k<12&&cur!==P.route;k++){let nx=null,bh=1e9;for(const n of NEIGH[cur])if(HOP[P.route][n]<bh){bh=HOP[P.route][n];nx=n}onRoute.add(gateKey(cur,nx));cur=nx}}
  for(const[a,b]of LINKS){const[x1,y1]=mapXY(DEF[a],w,h),[x2,y2]=mapXY(DEF[b],w,h),down=S.gateDown[gateKey(a,b)];if(onRoute.has(gateKey(a,b))){c.strokeStyle='rgba(240,178,74,.9)';c.lineWidth=5;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}c.strokeStyle=down?(ogSealed(a,b)?FACTIONS.brood.col:'#ff5d4f'):'#5a647c';c.setLineDash(down?[5,5]:[]);c.lineWidth=2;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([])}
  // gathered per system: what goes in the slots, the tag block, and the obstacles the names and blocks must clear
  const N={},LBL=[],OB=[],ring=(x,y,R,col,lw,dash)=>{c.strokeStyle=col;c.lineWidth=lw;c.setLineDash(dash||[]);c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.setLineDash([])};
  for(const d of SECTOR_DEFS){const[x,y]=mapXY(d,w,h),r=Math.round((d.kind==='core'?22:d.kind==='void'?13:18)*mapK(w,h));N[d.id]={d,x,y,r,ic:{},tags:[],cap:null}}
  const tag=(sid,t,col)=>{const n=N[sid];if(n&&t&&!n.tags.some(q=>q.t===t))n.tags.push({t,col})};
  // ---- the nodes, their rings, and what each system holds
  for(const d of SECTOR_DEFS){const n=N[d.id],{x,y,r}=n,own=sectorOwner(d.id),col=own==='player'?coColAt(d.id):sideCol(own);
    c.fillStyle='#0c1222';c.beginPath();if(d.kind==='core'||d.kind==='frontier'||d.kind==='void')c.arc(x,y,r,0,TAU);else{for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath()}c.fill();c.strokeStyle=col;c.lineWidth=mapSel===d.id?4:2;c.stroke();
    if(d.kind==='core'){c.fillStyle=col;c.beginPath();c.arc(x,y,6,0,TAU);c.fill()}
    if(d.kind==='deep'){c.fillStyle='#6ff2cf';c.font=mkFont(10,700);c.textAlign='center';c.fillText('Au',x,y+4)}
    if(d.kind==='hive'){c.fillStyle=hexA(FACTIONS.brood.col,.7);for(let i=0;i<7;i++){const a=i/7*TAU+t*.3;c.beginPath();c.arc(x+Math.cos(a)*7,y+Math.sin(a)*7,3,0,TAU);c.fill()}}
    {const Rs=S.stations[d.id];if(Rs&&!d.home&&Rs.kind==='depot')n.ic.depot={col:ocSys(d.id,Rs.owner),fl:(S.dpf||{})[d.id]||0};
      if(!Rs&&d.home&&d.kind==='frontier'){c.strokeStyle='#ff5d4f';c.lineWidth=2;c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x+6,y+6);c.moveTo(x+6,y-6);c.lineTo(x-6,y+6);c.stroke()}}
    mkBrood(c,n,t,tag);
    const oid=OUT_BY_SECTOR[d.id];if(oid){const o=S.outposts[oid];c.fillStyle=col;c.font='800 13px "Big Shoulders Display",sans-serif';c.textAlign='center';c.fillText(o.type==='forge'?'F':'Y',x,y+5);if(o.owner==='player')ring(x,y,r+6,coCol(o.pid||o.opid||'me'),1.5)}
    if(!covered(d.id)){c.fillStyle='rgba(7,11,22,.55)';c.beginPath();c.arc(x,y,r+3,0,TAU);c.fill()}else ring(x,y,r+21,'rgba(122,217,167,.25)',1,[2,4]);
    {const fs=(S.frigates||[]).filter(q=>q.sector===d.id&&(capFriendly(q)||covered(d.id)||capTracked(q,P.sworn)));n.cap=mkCapList(d.id,fs);
      if(S.yards&&Object.keys(S.yards).some(k=>S.yards[k].sector===d.id&&k!=='brood'))tag(d.id,'YARD','#ece4cf');
      capMapLines(c,d,x,y,w,h)}
    {const V=vaultList(P).find(v=>v.sid===d.id&&v.m>0);if(V)tag(d.id,'▣ VAULT',V.open?PLAYER_COL:'#9a8f7a')}
    {const ns=(S.scouts||[]).filter(q=>intelSide(P,q.side)&&q.sector===d.id).length;if(ns)n.ic.scout=ns}
    if(isFreeport(d.id)){c.fillStyle=NEUTRAL.col;c.beginPath();c.arc(x,y,5,0,TAU);c.fill()}
    {const B=S.beacons&&S.beacons[d.id];if(B)n.ic.beacon=B}
    {const wr=(S.sectors[d.id]&&S.sectors[d.id].wrecks)||[];if(wr.length&&(d.id===P.sector||intelSectors(P).has(d.id))){n.ic.wreck=1;tag(d.id,'✕ WRECK '+fmtT(Math.max(0,Math.min(...wr.map(q=>q.until-S.T)))),'#ffb066')}}
    if(P.sector===d.id)ring(x,y,r+10+Math.sin(t*3)*2,PLAYER_COL,2);
    if(NET.on)MP.roster.filter(q=>q[0]!==MP.pid&&q[3]===d.id).forEach(q=>tag(d.id,'▲ '+q[1]+(q[4]?' (docked)':''),sideCol(q[2])));
    {const q=d.kind==='void'&&!FREEPORTS.some(f=>f.sid===d.id);LBL.push({x,y,r:r+2,name:d.name.toUpperCase(),q,sub:isFreeport(d.id)?'FREEPORT':null,sid:d.id})}
    for(const e of S.events.filter(e=>e.sector===d.id)){let lab=null,cc='#f0b24a';if(e.type==='storm')lab='STORM';else if(e.type==='comet'){lab='COMET';cc='#c99cff'}else if(e.type==='derelict')lab='SALVAGE';else if(e.type==='build'&&(e.att===P.sworn||evKnown(e))){lab=(e.att==='brood'?'SEEDER ':'BUILD ')+(e.stage==='building'?Math.round((e.prog||0)*100)+'%':Math.max(0,Math.round(e.eta-S.T))+'s');cc=sideCol(e.att)}
      else if(e.type==='offensive'&&(e.att===P.sworn||evKnown(e))){const as=!!P.sworn&&e.att===P.sworn,df=!as&&friendSide(evOwner(e));lab=(as?'ASSIST · ':df?'DEFEND · ':e.att==='brood'?'BROOD · ':'')+(e.stage==='engaged'?'BATTLE':e.hold?'HOLDING':'STRIKE '+evEtaTxt(e));cc=as?'#7ad9a7':df?'#ff5d4f':sideCol(e.att);
        if(as||df)ring(x,y,r+15+(df?Math.sin(t*5)*2:0),as?'rgba(122,217,167,.8)':`rgba(255,93,79,${.55+.35*Math.sin(t*5)})`,2,as?[6,5]:[])}
      if(lab)tag(d.id,lab,cc)}}
  // ---- what later files drew on top: campaign plans, planets, lead pins, story/assignment stars, tagged outlaws
  mkCamp(c,N,t,tag);
  try{for(const sid in PLANETS){const n=N[sid];if(n)n.ic.planet={pl:PLANETS[sid],col:pfLookOf(sid).sp}}}catch(e){}
  try{if(typeof IW_ART==='object'&&IW_ART.on){const M=wkMarks();for(const sid in M){const n=N[sid];if(!n)continue;ring(n.x,n.y,n.r+6,'rgba(240,178,74,.55)',1,[2,3]);n.ic.pin=M[sid].length}}}catch(e){}
  try{const L=navTargets(P);let art=false;if(L.length&&typeof IW_ART==='object'&&IW_ART&&IW_ART.navMap){try{art=!!IW_ART.navMap(c,L,mapXY)}catch(e){}}
    if(!art)for(const q of L){const n=N[q.sid];if(!n)continue;const asg=q.k==='asg'||(n.ic.nav&&n.ic.nav.asg);n.ic.nav={asg}}
    for(const sid in N){const n=N[sid];if(n.ic.nav)ring(n.x,n.y,n.r+10,n.ic.nav.asg?'rgba(89,199,255,.9)':'rgba(240,178,74,.75)',2)}}catch(e){}
  try{if(S.outl)for(const C of olwLive()){if(!olwTagSees(C,P))continue;const n=N[C.sector];if(!n)continue;c.save();c.globalAlpha=.5+.4*Math.sin(t*4);ring(n.x,n.y,n.r+10+2*Math.sin(t*4),TAG.col,2);c.restore();tag(C.sector,'☠ '+olwShort(C),'#ff8a7a')}}catch(e){}
  // ---- the slots
  for(const sid in N){const n=N[sid];for(const k in n.ic){const[sx,sy]=mkSlotXY(n.x,n.y,n.r,k,fk),hb=mkIcon(c,k,n.ic[k],sx,sy,t);OB.push([sx-hb[0],sy-hb[1],sx+hb[0],sy+hb[2]])}
    if(n.cap&&n.cap.length){const b=mkCapDraw(c,n,fk);OB.push(b)}}
  mkLabels(c,N,LBL,OB,w,h,fk);
  c.font='500 11px "Saira Semi Condensed",sans-serif';
  mapKeyBox={x:w-70,y:h-30,w:60,h:22};if(!mapKey){c.strokeStyle='rgba(236,228,207,.35)';c.lineWidth=1;c.strokeRect(w-70,h-30,60,22);c.fillStyle='#b8bfcf';c.textAlign='center';c.fillText('KEY ▸',w-40,h-15);return}
  c.strokeStyle='rgba(236,228,207,.6)';c.lineWidth=1;c.strokeRect(w-70,h-30,60,22);c.fillStyle='#ece4cf';c.textAlign='center';c.fillText('KEY ▾',w-40,h-15)}
// one icon in its slot; returns its half-size [half width, up, down] for the obstacle list
function mkIcon(c,k,v,x,y,t){
  if(k==='depot'){const s=9;c.fillStyle=v.col;c.fillRect(x-s/2,y-s/2,s,s);c.strokeStyle='#070b16';c.lineWidth=1.5;c.strokeRect(x-s/2,y-s/2,s,s);if(v.fl){c.strokeStyle=v.fl>1?'#ff5d4f':'#f0b24a';c.lineWidth=2;c.strokeRect(x-s/2-3,y-s/2-3,s+6,s+6);return[8,8,8]}return[5.5,5.5,5.5]}
  if(k==='beacon'){const B=v,col=B.owner?sideCol(B.owner):'#6b7186',me=B.by&&isMe(B.by),q=7;c.beginPath();c.moveTo(x,y-q);c.lineTo(x+q*.75,y);c.lineTo(x,y+q);c.lineTo(x-q*.75,y);c.closePath();c.fillStyle=B.owner?col:'#0c1222';c.fill();c.strokeStyle=me?PLAYER_COL:B.owner?'#070b16':col;c.lineWidth=me?2.2:1.4;c.stroke();
    const st=bcnState(B);if(st==='locked'){c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.arc(x,y,q+2.5,-Math.PI/2,-Math.PI/2+TAU*bcnLeft(B)/BCN_LOCK);c.stroke()}else if(st==='fading'&&bcnLeft(B)<BPK.soon){c.strokeStyle=hexA(col,.35+.35*Math.sin(t*5));c.lineWidth=1.4;c.setLineDash([2,2]);c.beginPath();c.arc(x,y,q+2.5,0,TAU);c.stroke();c.setLineDash([])}
    if(me){c.strokeStyle=hexA(PLAYER_COL,.45+.3*Math.sin(t*4));c.lineWidth=1;c.beginPath();c.arc(x,y,q+4,0,TAU);c.stroke()}return[6,7,7]}
  if(k==='planet'){const col=v.col;c.fillStyle=`rgb(${col.map(q=>Math.round(q*255)).join(',')})`;c.beginPath();c.arc(x,y,4.5,0,TAU);c.fill();c.strokeStyle='rgba(5,7,13,.9)';c.lineWidth=1;c.stroke();if(v.pl.type==='gas'){c.strokeStyle='rgba(236,228,207,.7)';c.beginPath();c.ellipse(x,y,8,2.4,-.3,0,TAU);c.stroke();return[8,4.5,4.5]}return[5,5,5]}
  if(k==='wreck'){const q=5;c.strokeStyle='#ffb066';c.lineWidth=2.4;c.beginPath();c.moveTo(x-q,y-q);c.lineTo(x+q,y+q);c.moveTo(x+q,y-q);c.lineTo(x-q,y+q);c.stroke();return[5.5,5.5,5.5]}
  if(k==='scout'){c.font=mkFont(12,700);c.textAlign='center';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='rgba(7,11,22,.92)';c.strokeText('◇',x,y+4);c.fillStyle='#7ad9a7';c.fillText('◇',x,y+4);
    if(v>1){c.font=mkFont(9,700);c.textAlign='left';c.strokeText(String(v),x+5,y+1);c.fillText(String(v),x+5,y+1);return[10,7,7]}return[6,7,7]}
  if(k==='nav'){c.font=mkFont(11,700);c.textAlign='center';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='rgba(7,11,22,.92)';const g=v.asg?'◆':'★';c.strokeText(g,x,y+4);c.fillStyle=v.asg?'rgba(89,199,255,.95)':'rgba(240,178,74,.95)';c.fillText(g,x,y+4);return[6,6,6]}
  if(k==='pin'){
    // the journal's lead pin (721_folkart.js): shaft, notched ribbon and its star, standing on the slot
    const px=x-4,py=y-4+Math.sin(t*2+x)*1.2;
    c.strokeStyle='#070b16';c.lineWidth=3;c.beginPath();c.moveTo(px,py+8);c.lineTo(px,py-2);c.stroke();c.strokeStyle='#e9dfc6';c.lineWidth=1.4;c.beginPath();c.moveTo(px,py+8);c.lineTo(px,py-2);c.stroke();
    c.beginPath();c.moveTo(px,py-13);c.lineTo(px+17,py-13);c.lineTo(px+12.5,py-7.5);c.lineTo(px+17,py-2);c.lineTo(px,py-2);c.closePath();c.fillStyle='#f0b24a';c.fill();c.strokeStyle='#070b16';c.lineWidth=1.3;c.stroke();
    c.fillStyle='#1c1408';c.font=mkFont(9,700);c.textAlign='center';c.fillText(v>1?String(v):'★',px+6.5,py-4.3);return[13,19,6]}
  return[6,6,6]}
// the capital marks of a system (as capMapMarks: up to three friendly chevrons, ×n, enemy diamonds, fading sightings), as a list
function mkCapList(sid,fs){const L=[],fr=fs.filter(capFriendly).sort((a,b)=>(fMine(b)?1:0)-(fMine(a)?1:0)),en=fs.filter(q=>!capFriendly(q));
  for(const q of fr.slice(0,3))L.push({k:'fr',q,wd:17});if(fr.length>3)L.push({k:'n',n:fr.length,wd:22});for(const q of en)L.push({k:'en',q,wd:13});
  try{for(const g of capSightList())if(!g.vis&&g.sid===sid)L.push({k:'seen',g,wd:30})}catch(e){}return L}
// the capital row, centred in the slot under the node; returns its box
function mkCapDraw(c,n,fk){const L=n.cap,now=performance.now(),tot=L.reduce((s,m)=>s+m.wd,0),[sx,sy]=mkSlotXY(n.x,n.y,n.r,'cap',fk),cy=sy+5;let fx=sx-tot/2;
  for(const m of L){const mx=fx+m.wd/2;
    if(m.k==='fr'){const q=m.q,col=fMine(q)?PLAYER_COL:sideCol(q.side);c.fillStyle=col;c.strokeStyle='#ece4cf';c.lineWidth=1.3;c.beginPath();c.moveTo(mx,cy-8);c.lineTo(mx+7,cy+5);c.lineTo(mx,cy+1);c.lineTo(mx-7,cy+5);c.closePath();c.fill();c.stroke();
      if(capFightNow(q)){c.strokeStyle=hexA('#ff5d4f',.5+.4*Math.sin(now/180));c.lineWidth=2;c.beginPath();c.arc(mx,cy-1,11,0,TAU);c.stroke()}}
    else if(m.k==='n'){c.fillStyle='#ece4cf';c.font=mkFont(10,700);c.textAlign='center';c.fillText('×'+m.n,mx,cy+4)}
    else if(m.k==='en'){const q=m.q;c.fillStyle=sideCol(q.side);c.strokeStyle='#070b16';c.lineWidth=1.5;c.beginPath();c.moveTo(mx,cy-6);c.lineTo(mx+6,cy);c.lineTo(mx,cy+6);c.lineTo(mx-6,cy);c.closePath();c.fill();c.stroke();
      if(capPinged(q,S.player.sworn)){c.strokeStyle=hexA('#ffcf5a',.55+.35*Math.sin(now/250));c.lineWidth=1.4;c.beginPath();c.arc(mx,cy,10,0,TAU);c.stroke()}}
    else{const g=m.g,a=Math.max(.3,1-(S.T-g.T)/CAP_SIGHT_T*.7),col=sideCol(g.side),gx=fx+7;c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=1.5;c.setLineDash([2,2]);c.beginPath();c.moveTo(gx,cy-6);c.lineTo(gx+6,cy);c.lineTo(gx,cy+6);c.lineTo(gx-6,cy);c.closePath();c.stroke();c.setLineDash([]);
      c.fillStyle=col;c.font=mkFont(9);c.textAlign='left';c.fillText(Math.max(1,Math.round((S.T-g.T)/60))+'m',gx+8,cy+3);c.globalAlpha=1}
    fx+=m.wd}
  return[sx-tot/2-2,cy-11,sx+tot/2+2,cy+11]}
// the Brood's marks (as brMapMarks): the truce hatching and the seeder's ring stay on the node; their lines become tags
function mkBrood(c,n,t,tag){const{d,x,y,r}=n,bc=FACTIONS.brood.col;
  if(truceAt(d.id)){c.save();c.beginPath();c.arc(x,y,r-1,0,TAU);c.clip();c.strokeStyle=hexA(bc,.4);c.lineWidth=1.2;for(let k=-r*2;k<r*2;k+=6){c.beginPath();c.moveTo(x+k-r,y+r);c.lineTo(x+k+r,y-r);c.stroke()}c.restore()}
  const ev=S.events.find(e=>e.type==='build'&&e.att==='brood'&&e.sector===d.id&&e.stage!=='done');
  if(ev){const pu=.5+.5*Math.sin(t*4);c.strokeStyle=hexA(bc,.5+.4*pu);c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.arc(x,y,r+9,0,TAU);c.stroke();c.setLineDash([]);
    tag(d.id,ev.stage==='inbound'?`SEEDER ${evEtaS(ev)==null?'EN ROUTE':fmtT(evEtaS(ev))}`:'SEEDER PLANTING',bc)}
  const Rs=S.stations[d.id];if(Rs&&Rs.owner==='brood'&&Rs.kind==='depot'&&Rs.built!=null&&S.T-Rs.built<CONTAIN.youngT)tag(d.id,`ROOTING ${fmtT(CONTAIN.youngT-(S.T-Rs.built))}`,bc);
  const sc=S.sectors[d.id];if(sc&&(covered(d.id)||(S.fgSeen&&S.fgSeen[d.id]))){const m=fgMass(sc);if(m>=20)tag(d.id,`◆ FEED ${fmt(m)} t`,'#7ad9a7')}}
// the powers' campaign plans (as campMapDraw): the dotted ring and haul line stay; the words become a tag
function mkCamp(c,N,t,tag){if(!S.plans)return;for(const f of FAC_IDS){const C=S.plans[f],m=C&&C.mv;if(!campKnown(m))continue;const sids=m.kind==='haul'?[m.from,m.to]:[m.kind==='mine'?m.obj:m.sector],me=f===S.player.sworn;
    for(const sid of sids){const n=N[sid];if(!n)continue;const r=24+(me?Math.sin(t*3)*2:0);c.strokeStyle=hexA(sideCol(f),me?.9:.5);c.lineWidth=me?2.5:1.5;c.setLineDash([2,6]);c.beginPath();c.arc(n.x,n.y,r,0,TAU);c.stroke();c.setLineDash([]);
      tag(sid,(me?'NEXT · ':FACTIONS[f].short.toUpperCase()+' · ')+(m.kind==='haul'?(sid===m.from?'LOAD':'DELIVER'):m.kind==='mine'?'MINE FOR':m.kind==='build'?'BUILD':'TAKE'),sideCol(f))}
    if(m.kind==='haul'&&N[m.from]&&N[m.to]){const a=N[m.from],b=N[m.to];c.strokeStyle=hexA(sideCol(f),.45);c.setLineDash([5,5]);c.lineWidth=1.5;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.setLineDash([])}}}
// names first, then each system's tag block. Each tries the spots round its node and takes one that clears every node, icon,
// capital row, name and block already placed, and lies nearer its own node than any other. They are placed in rounds: first
// every label that has a spot straight under, over or beside its node, then the diagonals, then a ring further out, then a
// spot further still with a leader line, so a crowded system can't take a neighbour's easy spot. A label with nowhere clear
// takes the near spot that overlaps least. Drawn over a dark halo, as before.
function mkLabels(c,N,L,OB,w,h,fk){const box=OB.slice(),nodes=Object.values(N);
  const e=1.5,hit=(b)=>{if(b[0]<2||b[1]<2||b[2]>w-2||b[3]>h-2)return true;for(const q of box)if(b[0]<q[2]-e&&b[2]>q[0]+e&&b[1]<q[3]-e&&b[3]>q[1]+e)return true;
    for(const n of nodes){const cx=clamp(n.x,b[0],b[2]),cy=clamp(n.y,b[1],b[3]);if(Math.hypot(cx-n.x,cy-n.y)<n.r+5)return true}return false};
  const amb=(n,b,f)=>{const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,d0=Math.hypot(cx-n.x,cy-n.y);for(const m of nodes)if(m.d.id!==n.d.id&&Math.hypot(cx-m.x,cy-m.y)<d0*f)return true;return false};
  const cost=(b)=>{let k=(b[0]<2||b[1]<2||b[2]>w-2||b[3]>h-2)?1e5:0;for(const q of box)k+=Math.max(0,Math.min(b[2],q[2])-Math.max(b[0],q[0]))*Math.max(0,Math.min(b[3],q[3])-Math.max(b[1],q[1]));
    for(const n of nodes){const cx=clamp(n.x,b[0],b[2]),cy=clamp(n.y,b[1],b[3]),dd=Math.hypot(cx-n.x,cy-n.y);if(dd<n.r+5)k+=400+(n.r+5-dd)*40}return k};
  // an item's spots, each with its round: 0 straight and hugging, 1 diagonal and hugging, 2 a ring out, 3 and 4 further with a leader
  const spots=(it)=>{const{n,W2,H,dirs}=it,out=[],at=(cx,cy,tier,far)=>out.push({b:[cx-W2/2,cy-H/2,cx+W2/2,cy+H/2],tier,far});
    [6,10+10*fk].forEach((g,ri)=>dirs.forEach(([ax,ay],di)=>{const R=n.r+g,dg=ax&&ay?.85:1;at(n.x+ax*(R+(ax?W2/2:0))*dg,n.y+ay*(R+(ay?H/2:0))*dg,ri?2:(ax&&ay?1:0),false)}));
    for(const k of[1.5,2.1,2.8])dirs.forEach(([ax,ay])=>{const R=n.r+6,dg=ax&&ay?.85:1;at(n.x+ax*(R+(ax?W2/2:0))*dg*k,n.y+ay*(R+(ay?H/2:0))*dg*k,3,true)});return out};
  const run=(items)=>{for(const it of items)it.S=spots(it);
    for(let T=0;T<=4;T++)for(const it of items){if(it.pick)continue;const f=T===4?.8:it.f;const s=it.S.find(q=>Math.min(q.tier,3)<=T&&(T<4||q.far)&&!hit(q.b)&&!amb(it.n,q.b,f));if(s){it.pick=s.b;it.far=s.far;box.push(s.b)}}
    for(const it of items){if(it.pick)continue;let bk=1e9;for(const q of it.S)if(!q.far){const k=cost(q.b);if(k<bk){bk=k;it.pick=q.b}}it.far=false;box.push(it.pick)}};
  const lead=(n,b)=>{const ly=clamp(n.y,b[1],b[3]),lx=clamp(n.x,b[0],b[2]),dx=lx-n.x,dy=ly-n.y,l=Math.hypot(dx,dy)||1;c.strokeStyle='rgba(236,228,207,.6)';c.lineWidth=1;c.beginPath();c.moveTo(n.x+dx/l*(n.r+2),n.y+dy/l*(n.r+2));c.lineTo(lx-dx/l*3,ly-dy/l*3);c.stroke()};
  const halo=()=>{c.textAlign='center';c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle='rgba(7,11,22,.92)'};
  const F1=Math.round(11*fk*10)/10,F0=Math.round(10*fk*10)/10,FS=Math.round(9*fk*10)/10,FT=Math.round(Math.max(8.5,10*fk)*10)/10,LH=Math.round(11.5*fk*10)/10;
  const D8=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]],DT=[[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,-1],[1,1],[-1,1]];
  const NI=L.map(l=>{const n=N[l.sid];c.font=mkFont(l.q?F0:F1);const wt=c.measureText(l.name).width;let ws=0;if(l.sub){c.font=mkFont(FS,700);ws=c.measureText(l.sub).width}
    return{l,n,W2:Math.max(wt,ws)+2,H:l.sub?Math.round(24*fk):Math.round(13*fk),dirs:D8,f:1}});
  run(NI);
  c.font=mkFont(FT);const TI=Object.values(N).filter(n=>n.tags.length).map(n=>({n,W2:Math.max(...n.tags.map(q=>c.measureText(q.t).width))+4,H:n.tags.length*LH+2,dirs:DT,f:1.1}));
  run(TI);
  for(const it of NI){const{l,n,pick}=it;if(it.far)lead(n,pick);const cx=(pick[0]+pick[2])/2;let y=pick[1];halo();
    if(l.sub){c.font=mkFont(FS,700);c.strokeText(l.sub,cx,y+8*fk);c.fillStyle=NEUTRAL.col;c.fillText(l.sub,cx,y+8*fk);y+=11*fk}
    c.font=mkFont(l.q?F0:F1);c.strokeText(l.name,cx,y+10*fk);c.fillStyle=l.q?'#9aa0b4':'#ece4cf';c.fillText(l.name,cx,y+10*fk)}
  c.font=mkFont(FT);
  for(const it of TI){const{n,pick}=it;if(it.far)lead(n,pick);
    // a block left of its node lines up on its right edge, one right of it on its left edge, one above or below on its centre
    const cx=(pick[0]+pick[2])/2,al=cx<n.x-n.r?'right':cx>n.x+n.r?'left':'center',tx=al==='right'?pick[2]-2:al==='left'?pick[0]+2:cx;halo();c.textAlign=al;
    n.tags.forEach((q,i)=>{const ty=pick[1]+1+LH*i+LH*.78;c.strokeText(q.t,tx,ty);c.fillStyle=q.col;c.fillText(q.t,tx,ty)})}}
// the map key says where each mark sits
{const o=mapKeyRows;mapKeyRows=function(){const r=o.apply(this,arguments);try{if(!MKS.on)return r;let ic='<circle r="5" fill="#0c1222" stroke="#9aa0b4" stroke-width="1.6"/>';
    for(const k in MKS.ang){const a=MKS.ang[k]*Math.PI/180;ic+=`<circle cx="${(Math.cos(a)*9).toFixed(1)}" cy="${(Math.sin(a)*9).toFixed(1)}" r="1.8" fill="#f0b24a"/>`}
    r.unshift(['Around each system',[[ic,'Each mark has its own spot round the system: beacon top left, lead pin on top, story or job star top right, planet right, wreck bottom right, capital ships underneath, scouts bottom left, depot left. Words (COMET, VAULT, STRIKE, …) stand together in one block beside the system, with a thin line to it when they have to stand off.']]])}catch(e){}return r}}
