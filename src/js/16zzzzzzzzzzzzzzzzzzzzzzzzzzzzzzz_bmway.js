//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_bmway.js
// ============================================================ black markets: in the powers' colonies too, behind a way in you must learn
// (the user, 7 Dec 2026: "Powers colonies should absolutely have black markets." and "The black market should have a secret entrance
// you have to learn about.")
// - Every colony now has a back room with a black-market dealer (the power's colonies too, not only lawless places): wares, rumours,
//   stolen blueprints, charts, codes and routes, seeded per galaxy as before. Roaming dealers visit the powers' colonies too. The
//   powers' stations keep the house rule (no black market). Dealing in a power's colony can be noticed: a small chance per purchase
//   of losing standing with that power (UNTUNED: BMW.caught).
// - Every back room, everywhere, is behind a hidden way in (a maintenance panel, a false wall, a stockroom door behind the bar or a
//   service hatch: which, seeded per galaxy and place). Until you have learned it there is no door at all (no prompt, no label: the
//   wall is whole). You learn it from a rumour (the barkeep's paid one, the talkers you overhear, a dealer's or a contact's word:
//   "the back way in at X", a lead in your journal), or, now and then, by a sharp eye: standing close to it, looking at it, for a few
//   seconds (some places only). Once learned it is known for that place in this galaxy (saved with your pilot); co-op pilots learn
//   it for themselves. Roaming dealers are found through rumours, as before.
// Hook for Fable: the plan's P.bmHid {x,z,y,ax,c,w,host,kind,known} (the hidden entrance: where, how wide, which wall, its kind);
// kinds 'panel', 'falsewall', 'stockroom', 'hatch'.
// (7 Dec 2026, handover) BMW.on: off while the planning screen goes out on its own; on with the black-market item.
const BMW={on:false,kinds:['panel','falsewall','stockroom','hatch'],names:{panel:'a maintenance panel',falsewall:'a false wall',stockroom:'the stockroom door behind the bar',hatch:'a service hatch'},
  learn:{bar:.45,over:.2,contact:.4,dealer:.15},eyeP:.35,eyeR:2.4,eyeT:3,caught:{p:.12,hit:4},reach:5};
function bmPlaceHas(pl){return!!pl&&(!!pl.lawless||String(pl.k).startsWith('col:'))}
function bmwKind(pk){return BMW.kinds[Math.floor(wkRng('bmway|'+pk)()*BMW.kinds.length)]}
function bmKnown(P,pk){return!!(P&&P.bmKnown&&P.bmKnown[pk])}
function bmLearn(P,pk,how){if(!P||!pk)return false;P.bmKnown=P.bmKnown||{};if(P.bmKnown[pk])return false;P.bmKnown[pk]=how||1;try{stEv(P,'bmway')}catch(e){}return true}
// ---- the back room in every colony; roaming dealers in the powers' colonies too (never on a power's station)
if(BMW.on){const o=vdVendors;vdVendors=function(pl){const v=o.apply(this,arguments);try{if(!pl)return v;const col=String(pl.k).startsWith('col:');
    if(col&&!v.some(x=>x.i===2))v.push({i:2,kind:'black',name:'Back-room dealer',sub:'anything, no questions, at a price'});
    if(!bmPlaceHas(pl))return v.filter(x=>x.i!==3);if(col&&!pl.lawless&&!WK_NOROAM&&!v.some(x=>x.i===3))for(const d of wkDealerAt(pl.sid)){v.push({i:3,kind:'black',name:d.name,sub:'whatever you need, if you can pay',dl:d.id});break}}catch(e){lrErr(e)}return v}}
if(BMW.on){const o=wkChartPlace;wkChartPlace=function(pl){return bmPlaceHas(pl)}}
if(BMW.on){const o=wkPlaceFolk;wkPlaceFolk=function(H,P){const pl=wkPlaceH(H);if(pl&&!bmPlaceHas(pl)){const d0=wkDealerAt;wkDealerAt=()=>[];try{return o.apply(this,arguments)}finally{wkDealerAt=d0}}return o.apply(this,arguments)}}
if(BMW.on){const o=wkDealers;wkDealers=function(){const L=o.apply(this,arguments);try{if(L&&!L.bmx){L.bmx=1;const cols=(S.cols||[]).filter(c=>c&&c.sid&&['varkesh','ostrova','halcyon'].includes(c.owner)).map(c=>c.sid).sort(),r=wkRng('dealers-cols');
      for(const d of L)if(cols.length&&r()<.6){const sid=cols[Math.floor(r()*cols.length)];if(!d.route.includes(sid))d.route.push(sid)}}}catch(e){lrErr(e)}return L}}
// dealing in a power's colony can be noticed (a small chance a purchase costs standing with that power)
function bmCaught(pl){try{const P=S.player;if(!pl||pl.lawless||!String(pl.k).startsWith('col:')||!STAND_POW.includes(pl.owner))return'';if(Math.random()>=BMW.caught.p)return'';standAdd(pl.owner,-BMW.caught.hit,'dealing on its black market',P);return` · someone saw you: ${sideName(pl.owner)} thinks less of you`}catch(e){return''}}
if(BMW.on){const o=vdBuy;vdBuy=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||'')){const[pk,vi]=String(arg).split('|'),pl=vdPlaceK(pk),v=pl&&vdVendors(pl)[+vi];if(v&&v.kind==='black')return r+bmCaught(pl)}}catch(e){}return r}}
if(BMW.on){const o=wkChartBuy;wkChartBuy=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||'')){const pl=wkPlaceAny(String(arg).split('|~|')[0]);return r+bmCaught(pl)}}catch(e){}return r}}
// ---- the hidden way in: no door until it is learned (the back room's door from its host room is taken out of the plan)
let BM_CTX=null;
if(BMW.on){const o=vdStalls;vdStalls=function(H,P){const pl=vdPlace(H);BM_CTX=pl?{pl,known:bmKnown(S.player,pl.k)}:null;try{return o.apply(this,arguments)}finally{BM_CTX=null}}}
if(BMW.on){const o=vdBackRoom;vdBackRoom=function(P,v,bar,pref){const C=BM_CTX;if(!C)return o.apply(this,arguments);const d0=P.door;let hid=null;
  P.door=function(a,b2,c,w,opt){const r=d0.apply(this,arguments);try{if(!hid&&(b2==='backroom'||b2==='backroom_c')&&a!=='backroom_c'){const D=P.doors[P.doors.length-1];hid={x:D.x,z:D.z,y:D.y,ax:D.ax,c:D.c,w:D.w,host:a,kind:bmwKind(C.pl.k),known:C.known,pk:C.pl.k};
        if(!C.known){P.doors.pop();const A=P.rooms[a],B=P.rooms[b2],op={e:'w',w:'e',s:'n',n:'s'}[D.ax];A.gaps[D.ax].pop();B.gaps[op].pop();for(let i=P.zones.length-1;i>=0;i--){const Z=P.zones[i];if(Z.room===a&&Z[0]<=D.x+.01&&Z[1]>=D.x-.01&&Z[2]<=D.z+.01&&Z[3]>=D.z-.01&&Math.abs(Z.y-D.y)<.01){P.zones.splice(i,1);break}}}}}catch(e){lrErr(e)}return r};
  try{const r=o.apply(this,arguments);if(r&&hid)P.bmHid=hid;return r}finally{P.door=d0}}}
// the plan is rebuilt when you learn it (the site's key)
if(BMW.on){const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const pl=vdPlace(H);if(pl)k+='|bm'+(bmKnown(S.player,pl.k)?1:0)}catch(e){}return k}}
if(BMW.on){const o=CW_SITE.def.key;CW_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const pl=vdPlace(H);if(pl)k+='|bm'+(bmKnown(S.player,pl.k)?1:0)}catch(e){}return k}}
// ---- learning it: a rumour ("the back way in at X"), a lead in the journal
function bmWayCand(P,pl,src,relI){const per=Math.floor(S.T/WK.per),r=wkRng('bmr|'+pl.k+'|'+src+'|'+per);if(r()>=(BMW.learn[src]||0))return null;
  const here=bmPlaceHas(pl)&&!bmKnown(P,pl.k)?pl:null;let tgt=here;
  if(!tgt){const L=[];for(const R of Object.values(S.stations))if(R&&R.hull>0&&(R.owner==='neutral'||R.owner==='pirate')&&R.kind!=='hive')L.push('st:'+R.sid);for(const c of S.cols||[])if(c&&c.owner!=='player'&&c.owner!=='brood')L.push('col:'+c.id);
    const cand=L.map(k=>wkPlaceAny(k)).filter(q=>q&&bmPlaceHas(q)&&!bmKnown(P,q.k)&&(!HOP[pl.sid]||(HOP[pl.sid][q.sid]!=null&&HOP[pl.sid][q.sid]<=BMW.reach)));if(!cand.length)return null;tgt=cand[Math.floor(r()*cand.length)]}
  const kind=bmwKind(tgt.k);return{key:'bm|'+tgt.k,k:'bmway',sid:tgt.sid,ref:{pk:tgt.k},txt:`The back way into the black market at ${tgt.name}: ${BMW.names[kind]}.`,tru:true,relI:Math.max(relI|0,2),claim:'now'}}
if(BMW.on){const o=wkRumour;wkRumour=function(P,pl,src,relI){try{if(pl){const c=bmWayCand(P,pl,src,relI);if(c&&!(P.leads||[]).some(L=>L.key===c.key))return c}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
if(BMW.on){const o=wkLeadAdd;wkLeadAdd=function(P,c,src,pl,exact){const L=o.apply(this,arguments);try{if(c&&c.k==='bmway'&&c.ref&&c.ref.pk){bmLearn(P,c.ref.pk,'rumour');L.found=1}}catch(e){lrErr(e)}return L}}
// ---- or a sharp eye: close to it, looking at it, a few seconds (some places only)
function bmEyeTick(H){const Pl=H.Pl,q=Pl&&Pl.bmHid;if(!q||q.known||bmKnown(S.player,q.pk)||H.mode!=='walk')return;if(wkRng('bmeye|'+q.pk)()>=BMW.eyeP)return;
  const d=Math.hypot(H.x-q.x,H.z-q.z),now=performance.now()/1000;if(d>BMW.eyeR||Math.abs((H.y||0)-q.y)>1.2){H.bmEyeT=0;return}let da=Math.atan2(q.x-H.x,q.z-H.z)-H.yaw;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;
  if(Math.abs(da)>.6){H.bmEyeT=0;return}if(!H.bmEyeT){H.bmEyeT=now;return}if(now-H.bmEyeT<BMW.eyeT)return;H.bmEyeT=0;
  if(bmLearn(S.player,q.pk,'eye')){try{flash(`Something's off about ${BMW.names[q.kind]} here: worn hinges, a draught. The back way in.`)}catch(e){}H.key=null}}
if(BMW.on)for(const ST of[DR_SITE,CW_SITE]){const d=ST.def,o=d.tick;d.tick=function(H){const r=o?o.apply(this,arguments):undefined;try{bmEyeTick(H)}catch(e){lrErr(e)}return r}}
// ---- the storyline: learning a way in is part of buying a chart from a black-market dealer
if(BMW.on)try{const st=ACTS.flatMap(a=>a.steps).find(s=>s[0]==='ii_chart');if(st){st[1]='Learn the hidden way into a black market (a rumour, a lead, a sharp eye), and buy a chart from a black-market dealer';st[3]=P=>stCt(P,'chart')>=1&&stCt(P,'bmway')>=1}}catch(e){}
// ---- the playtest menu: a freeport's back room, its way in learned for you, standing at it
if(BMW.on&&typeof PT_J!=='undefined')PT_J.push(['bmway','Freeport','The hidden way into the back room (learned for you)','the black market\'s secret entrance, open now you know it; the dealer inside sells wares, rumours, blueprints and charts',()=>{ptCash(30000);const pl=vdPlaceK('st:mw');if(pl)bmLearn(S.player,pl.k,'playtest');const m=ptWalk('mw');if(m)return m;const q=LR.Pl.bmHid;if(!q)return'No back room here.';const H=LR,ns=q.ax==='n'||q.ax==='s',R=H.Pl.rooms[q.host],sd=ns?Math.sign((R.z0+R.z1)/2-q.z)||1:Math.sign((R.x0+R.x1)/2-q.x)||1;H.x=ns?q.x:q.x+sd*2.2;H.z=ns?q.z+sd*2.2:q.z;H.y=q.y;H.room=q.host;ptFace(H,q.x,q.z);return''}]);
