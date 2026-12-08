//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_bmway.js
// ============================================================ black markets: in the powers' colonies too, behind a way in you must learn
// (the user, 7 Dec 2026: "Powers colonies should absolutely have black markets." and "The black market should have a secret entrance
// you have to learn about.")
// - Every colony now has a back room with a black-market dealer (the power's colonies too, not only lawless places): wares, rumours,
//   stolen blueprints, charts, codes and routes, seeded per galaxy as before. Roaming dealers visit the powers' colonies too. The
//   powers' stations keep the house rule (no black market).
// - Every back room, everywhere, is behind a hidden way in (a maintenance panel, a false wall, a stockroom door behind the bar or a
//   service hatch: which, seeded per galaxy and place). Until you have learned it there is no door at all (no prompt, no label: the
//   wall is whole). You learn it from a rumour (the barkeep's paid one, the talkers you overhear, a dealer's or a contact's word:
//   "the back way in at X", a lead in your journal), or, now and then, from a drone scan: walking past it with an on-foot drone in
//   your kit, the drone's sweep finds the hollow (some places only, seeded; a scout drone more often). Once learned it is known for
//   that place in this galaxy (saved with your pilot). Co-op pilots learn it for themselves (a guest's learning is done by the host
//   in its name), or the host shows it: walking the same place as a guest, a host who knows the way in shows it to them.
// Hooks for Fable: the plan's P.bmHid {x,z,y,ax,c,w,host,kind,known,pk} (the hidden entrance: where, how wide, which wall, its
// kind 'panel', 'falsewall', 'stockroom' or 'hatch'; known false: the wall is whole, no door in the plan, so draw a seamless or
// barely-there panel; known true: an unlabelled doorway, so draw the panel/false wall/hatch standing open or ajar).
// IW_ART.bmFx(H,ev,q) on 'learn' (learned while you are in the place: a reveal) and 'open' (you come within reach of a known
// way in: the panel slides, the false wall swings, the hatch lifts; once per approach). Nothing is drawn by this file.
const BMW={kinds:['panel','falsewall','stockroom','hatch'],names:{panel:'a maintenance panel',falsewall:'a false wall',stockroom:'the stockroom door behind the bar',hatch:'a service hatch'},
  learn:{bar:.45,over:.2,contact:.4,dealer:.15},drone:{p:.25,scout:.6,r:6},openR:2.2,reach:5};
function bmPlaceHas(pl){return!!pl&&(!!pl.lawless||String(pl.k).startsWith('col:'))}
function bmwKind(pk){return BMW.kinds[Math.floor(wkRng('bmway|'+pk)()*BMW.kinds.length)]}
function bmKnown(P,pk){return!!(P&&P.bmKnown&&P.bmKnown[pk])}
function bmLearn(P,pk,how){if(!P||!pk)return false;P.bmKnown=P.bmKnown||{};if(P.bmKnown[pk])return false;P.bmKnown[pk]=how||1;try{stEv(P,'bmway')}catch(e){}return true}
// ---- the back room in every colony; roaming dealers in the powers' colonies too (never on a power's station)
{const o=vdVendors;vdVendors=function(pl){const v=o.apply(this,arguments);try{if(!pl)return v;const col=String(pl.k).startsWith('col:');
    if(col&&!v.some(x=>x.i===2))v.push({i:2,kind:'black',name:'Back-room dealer',sub:'anything, no questions, at a price'});
    if(!bmPlaceHas(pl))return v.filter(x=>x.i!==3);if(col&&!pl.lawless&&!WK_NOROAM&&!v.some(x=>x.i===3))for(const d of wkDealerAt(pl.sid)){v.push({i:3,kind:'black',name:d.name,sub:'whatever you need, if you can pay',dl:d.id});break}}catch(e){lrErr(e)}return v}}
{const o=wkChartPlace;wkChartPlace=function(pl){return bmPlaceHas(pl)}}
{const o=wkPlaceFolk;wkPlaceFolk=function(H,P){const pl=wkPlaceH(H);if(pl&&!bmPlaceHas(pl)){const d0=wkDealerAt;wkDealerAt=()=>[];try{return o.apply(this,arguments)}finally{wkDealerAt=d0}}return o.apply(this,arguments)}}
{const o=wkDealers;wkDealers=function(){const L=o.apply(this,arguments);try{if(L&&!L.bmx){L.bmx=1;const cols=(S.cols||[]).filter(c=>c&&c.sid&&['varkesh','ostrova','halcyon'].includes(c.owner)).map(c=>c.sid).sort(),r=wkRng('dealers-cols');
      for(const d of L)if(cols.length&&r()<.6){const sid=cols[Math.floor(r()*cols.length)];if(!d.route.includes(sid))d.route.push(sid)}}}catch(e){lrErr(e)}return L}}
// a roaming dealer on his round at a power's colony is there even where the system has no station (the original asks for one)
{const o=wkDealerAt;wkDealerAt=function(sid){const L=o.apply(this,arguments);try{if(L.length)return L;const c=coOf(sid);if(c&&['varkesh','ostrova','halcyon'].includes(c.owner))return wkDealers().filter(d=>wkDealerSid(d)===sid)}catch(e){lrErr(e)}return L}}
// ---- the hidden way in: no door until it is learned (the back room's door from its host room is taken out of the plan)
let BM_CTX=null;
{const o=vdStalls;vdStalls=function(H,P){const pl=vdPlace(H);BM_CTX=pl?{pl,known:bmKnown(S.player,pl.k)}:null;try{return o.apply(this,arguments)}finally{BM_CTX=null}}}
{const o=vdBackRoom;vdBackRoom=function(P,v,bar,pref){const C=BM_CTX;if(!C)return o.apply(this,arguments);const d0=P.door;let hid=null;
  P.door=function(a,b2,c,w,opt){const r=d0.apply(this,arguments);try{if(!hid&&(b2==='backroom'||b2==='backroom_c')&&a!=='backroom_c'){const D=P.doors[P.doors.length-1];hid={x:D.x,z:D.z,y:D.y,ax:D.ax,c:D.c,w:D.w,host:a,kind:bmwKind(C.pl.k),known:C.known,pk:C.pl.k};
        if(!C.known){P.doors.pop();const A=P.rooms[a],B=P.rooms[b2],op={e:'w',w:'e',s:'n',n:'s'}[D.ax];A.gaps[D.ax].pop();B.gaps[op].pop();for(let i=P.zones.length-1;i>=0;i--){const Z=P.zones[i];if(Z.room===a&&Z[0]<=D.x+.01&&Z[1]>=D.x-.01&&Z[2]<=D.z+.01&&Z[3]>=D.z-.01&&Math.abs(Z.y-D.y)<.01){P.zones.splice(i,1);break}}}}}catch(e){lrErr(e)}return r};
  try{const r=o.apply(this,arguments);if(r&&hid)P.bmHid=hid;return r}finally{P.door=d0}}}
// the plan is rebuilt when you learn it (the site's key)
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const pl=vdPlace(H);if(pl)k+='|bm'+(bmKnown(S.player,pl.k)?1:0)}catch(e){}return k}}
{const o=CW_SITE.def.key;CW_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const pl=vdPlace(H);if(pl)k+='|bm'+(bmKnown(S.player,pl.k)?1:0)}catch(e){}return k}}
// ---- learning it: a rumour ("the back way in at X"), a lead in the journal
function bmWayCand(P,pl,src,relI){const per=Math.floor(S.T/WK.per),r=wkRng('bmr|'+pl.k+'|'+src+'|'+per);if(r()>=(BMW.learn[src]||0))return null;
  const here=bmPlaceHas(pl)&&!bmKnown(P,pl.k)?pl:null;let tgt=here;
  if(!tgt){const L=[];for(const R of Object.values(S.stations))if(R&&R.hull>0&&(R.owner==='neutral'||R.owner==='pirate')&&R.kind!=='hive')L.push('st:'+R.sid);for(const c of S.cols||[])if(c&&c.owner!=='player'&&c.owner!=='brood')L.push('col:'+c.id);
    const cand=L.map(k=>wkPlaceAny(k)).filter(q=>q&&bmPlaceHas(q)&&!bmKnown(P,q.k)&&(!HOP[pl.sid]||(HOP[pl.sid][q.sid]!=null&&HOP[pl.sid][q.sid]<=BMW.reach)));if(!cand.length)return null;tgt=cand[Math.floor(r()*cand.length)]}
  const kind=bmwKind(tgt.k);return{key:'bm|'+tgt.k,k:'bmway',sid:tgt.sid,ref:{pk:tgt.k},txt:`The back way into the black market at ${tgt.name}: ${BMW.names[kind]}.`,tru:true,relI:Math.max(relI|0,2),claim:'now'}}
{const o=wkRumour;wkRumour=function(P,pl,src,relI){try{if(pl){const c=bmWayCand(P,pl,src,relI);if(c&&!(P.leads||[]).some(L=>L.key===c.key))return c}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=wkLeadAdd;wkLeadAdd=function(P,c,src,pl,exact){const L=o.apply(this,arguments);try{if(c&&c.k==='bmway'&&c.ref&&c.ref.pk){bmLearn(P,c.ref.pk,'rumour');L.found=1}}catch(e){lrErr(e)}return L}}
// ---- or a drone scan: an on-foot drone in your kit sweeps as you walk; near the hidden way in, at some places, it finds it
function bmDroneP(){try{const F=bdFoot(),d=F.drone;if(!d||!F.own.d[d])return 0;return d==='scout'?BMW.drone.scout:BMW.drone.p}catch(e){return 0}}
function bmFx(H,ev,q){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.bmFx)IW_ART.bmFx(H,ev,q)}catch(e){lrErr(e)}}
// learn here: the host (or a single pilot) at once; a guest asks the host, who does it in its name (the pilot record comes back)
function bmLearnHere(pk,how){if(NET.cl){if(BM_ASK[pk])return false;BM_ASK[pk]=1;dockClick('bmway',pk+'|'+how);return true}return bmLearn(S.player,pk,how)}
const BM_ASK={};
function bmDroneTick(H){const q=H.Pl&&H.Pl.bmHid;if(!q||q.known||bmKnown(S.player,q.pk)||H.panel)return;const p=bmDroneP();if(!p||wkRng('bmdrone|'+q.pk)()>=p)return;
  if(Math.hypot(H.x-q.x,H.z-q.z)>BMW.drone.r||Math.abs((H.y||0)-q.y)>1.5)return;
  if(bmLearnHere(q.pk,'drone')){try{flash(`Your drone's sweep finds a hollow behind ${BMW.names[q.kind]}: the back way into the black market.`)}catch(e){}if(!NET.cl)H.key=null}}
// the host shows it: a host walking the same place as a guest, knowing the way in, shows the guest (done here, on the host)
function bmShowTick(H){const q=H.Pl&&H.Pl.bmHid;if(!q||!NET.on||NET.cl||!bmKnown(S.player,q.pk))return;if(S.T-(H.bmShT||-9)<1)return;H.bmShT=S.T;const me=drKey(pkeyOf(S.player));
  for(const r of MP.roster||[]){if(r[0]===me||r[3]!==H.sid||!r[4])continue;const Q=S.pilots&&S.pilots[r[0]];if(!Q)continue;const here=H.site===CW_SITE?(Q.docked==='col'&&Q.colId===H.cid):(Q.docked&&Q.docked!=='col');if(!here||bmKnown(Q,q.pk))continue;
    if(bmLearn(Q,q.pk,'shown')){try{netMsg(r[0],'flash',`${S.player.name||'The host'} shows you the back way into the black market: ${BMW.names[q.kind]}.`);flash(`You show ${Q.name||'your wingmate'} the back way in.`)}catch(e){}
      try{const c=readyCl().find(x=>x.pid===r[0]);if(c)sendPR(c,false,true)}catch(e){}}}}
// the way in opening as you come to it (the art's cue), and a way learned while you are here (the plan is rebuilt by its key)
function bmOpenTick(H){const q=H.Pl&&H.Pl.bmHid;if(!q)return;const was=H.bmWas;H.bmWas=!!q.known;if(!q.known)return;if(was===false)bmFx(H,'learn',q);
  const near=Math.hypot(H.x-q.x,H.z-q.z)<BMW.openR&&Math.abs((H.y||0)-q.y)<1.5;if(near&&!H.bmOpen){H.bmOpen=1;bmFx(H,'open',q)}else if(!near)H.bmOpen=0}
for(const ST of[DR_SITE,CW_SITE]){const d=ST.def,o=d.tick;d.tick=function(H){const r=o?o.apply(this,arguments):undefined;try{bmDroneTick(H);bmShowTick(H);bmOpenTick(H)}catch(e){lrErr(e)}return r}}
// the act: 'bmway' arg placeKey|how (a guest's drone find; done by the host in the guest's name)
{const o=dockAction;dockAction=function(act,arg){if(act==='bmway'){const[pk,how]=String(arg).split('|');if(!vdPlaceK(pk)||!bmPlaceHas(vdPlaceK(pk))){dockErr='';return}bmLearn(S.player,pk,how==='drone'?'drone':'rumour');dockErr='';return}return o.apply(this,arguments)}}
try{if(typeof CO_REMOTE!=='undefined')CO_REMOTE.add('bmway')}catch(e){}
// ---- the storyline: learning a way in is part of buying a chart from a black-market dealer
try{const st=ACTS.flatMap(a=>a.steps).find(s=>s[0]==='ii_chart');if(st){st[1]='Learn the hidden way into a black market (a rumour, a lead, a drone scan), and buy a chart from a black-market dealer';st[3]=P=>stCt(P,'chart')>=1&&stCt(P,'bmway')>=1}}catch(e){}
// ---- the playtest menu: a freeport's back room, its way in learned for you, standing at it
if(typeof PT_J!=='undefined')PT_J.push(['bmway','Freeport','The hidden way into the back room (learned for you)','the black market\'s secret entrance, open now you know it; the dealer inside sells wares, rumours, blueprints and charts',()=>{ptCash(30000);const pl=vdPlaceK('st:mw');if(pl)bmLearn(S.player,pl.k,'playtest');const m=ptWalk('mw');if(m)return m;const q=LR.Pl.bmHid;if(!q)return'No back room here.';const H=LR,ns=q.ax==='n'||q.ax==='s',R=H.Pl.rooms[q.host],sd=ns?Math.sign((R.z0+R.z1)/2-q.z)||1:Math.sign((R.x0+R.x1)/2-q.x)||1;H.x=ns?q.x:q.x+sd*2.2;H.z=ns?q.z+sd*2.2:q.z;H.y=q.y;H.room=q.host;ptFace(H,q.x,q.z);return''}]);

// the storyline's playtest jump (Charts from the back-room dealer) lands with the way in learned, as the step now asks
if(typeof PT_J!=='undefined'){const j=PT_J.find(x=>x[0]==='chart');if(j){const f=j[4];j[4]=function(){try{const pl=vdPlaceK('st:mw');if(pl)bmLearn(S.player,pl.k,'playtest')}catch(e){}return f.apply(this,arguments)}}}
