// ============================================================ wanted in space: heat follows you out of the station (the user, 9 Dec 2026)
// Heat is one number per power (P.heat), raised on foot (sabotage, heists, a refused bribe at a door, the cells) and in flight
// (customs, theft). Before this it did little in flight: a few more customs scans, which only mattered with contraband aboard.
// The user chose "Wanted in space":
//   HOT (SM.hot and up)      a patrol of that power within scan range in its space stops you at once (a shorter scan,
//                            WNT.scanT), contraband or not. Pay the fine (WNT.fineK cr a point of heat, to that power's
//                            treasury; standing SM.stand; heat drops to WNT.after), bribe (WNT.bribeK of the fine; may be
//                            refused as any bribe; heat drops below Hot) or run (the usual run: heat +40, hunted). Contraband
//                            found on a wanted pilot is handled as before with the wanted fine added on top.
//   BURNING (SM.hostile up)  that power's ships attack on sight (no need to have run from a scan first).
//   COOLING                  heat cools at WNT.fly of its usual rate while you are out flying (not docked or on foot).
// A stop leaves a WNT.gap s grace before the same power stops you again. Credits move by transfer(): the ledger is unchanged.
const WNT={scanT:3,fineK:20,bribeK:.5,after:15,fly:.5,gap:90};
function wntOn(P,f){return heatOf(f,P)>=SM.hot}
function wntFine(P,f){return Math.ceil(heatOf(f,P)*WNT.fineK)}
// Hot: a patrol in range starts a scan at once
function wntTick(){if(NET.cl||!W||!S||S.training||S.unb)return;
  const pilots=[];if(W===LW&&W.player&&W.player.alive&&!S.player.docked&&!W.dead)pilots.push([W.player,S.player,'me']);for(const e of W.ents)if(e.rp&&e.alive&&S.pilots&&S.pilots[e.rp]&&!S.pilots[e.rp].docked)pilots.push([e,S.pilots[e.rp],e.rp]);
  for(const[e,P,key]of pilots){if(P.sworn||P.scan||P.caught||e.stealth||!P.heat)continue;
    for(const f of FAC_IDS){if(!wntOn(P,f)||(P.wntT&&P.wntT[f]>S.T)||!inSpaceOf(W.sid,f))continue;
      const pat=W.ents.find(x=>x.npc&&x.alive&&x.type==='ship'&&x.side===f&&(x.role==='patrol'||x.role==='escort'||x.role==='flight'||x.role==='frigate')&&d3(x,e)<SM.scanR);if(!pat)continue;
      P.scan={f,t:WNT.scanT,by:pat.id,key,wanted:1};(P.wntT=P.wntT||{})[f]=S.T+WNT.gap;
      scanSay(key,`⛔ ${FACTIONS[f].short} patrol: you are wanted (${heatWord(heatOf(f,P))[0]} heat). Hold still for a scan (${WNT.scanT} s).`,true);break}}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&!NET.cl)wntTick()}catch(err){console.error(err)}return r},'880_wanted')}
// the scan: a wanted pilot is stopped, contraband or not
{const o=scanResolve;scanResolve=function(P,f,key){const hot=wntOn(P,f);const r=o.apply(this,arguments);try{if(!hot)return r;(P.wntT=P.wntT||{})[f]=S.T+WNT.gap;const fine=wntFine(P,f);
    if(P.caught&&P.caught.f===f){P.caught.fine+=fine;P.caught.wanted=fine}
    else{P.caught={f,L:[],v:0,heat:0,bribe:Math.max(50,Math.ceil(fine*WNT.bribeK)),fine,t:SM.decide,key,wanted:fine};
      scanSay(key,`⛔ ${FACTIONS[f].short} patrol: you are wanted. Pay a ${fmt(fine)} cr fine, bribe or run.`,true)}
    if(key!=='me'&&!isMe(key))netMsg(key,'caught',P.caught)}catch(e){console.error(e)}return r}}
// the answer: paying (or a bribe that works) lowers the heat; running is the usual run
{const o=scanChoice;scanChoice=function(ch,P){P=P||S.player;const C=P.caught;if(!C||C.done||!C.wanted)return o.apply(this,arguments);const f=C.f,key=C.key||'me';
  if(ch==='surrender'&&!C.L.length){C.done=1;const fine=transfer('player',f,Math.min(C.fine,P.credits));standAdd(f,SM.stand,'wanted',P);P.heat[f]=Math.min(heatOf(f,P),WNT.after);
    const msg=`⛔ You pay ${FACTIONS[f].short}${fine?` a ${fmt(fine)} cr fine`:''}. Your heat with them drops to ${heatWord(heatOf(f,P))[0]}.`;P.caught=null;scanSay(key,msg,true);return msg}
  const r=o.apply(this,arguments);try{if(!P.caught&&P.heat&&P.heat[f]!=null){if(ch==='surrender')P.heat[f]=Math.min(P.heat[f],WNT.after);else if(ch==='bribe')P.heat[f]=Math.min(P.heat[f],SM.hot-5)}}catch(e){console.error(e)}return r}}
// the box says why you were stopped
{const o=scanBox;scanBox=function(){const r=o.apply(this,arguments);try{const C=S&&S.player&&S.player.caught,el=document.getElementById('scanBox');if(C&&C.wanted&&el&&!el.hidden&&el.children[1]){
    el.children[1].innerHTML=`You are wanted: ${fmt(C.wanted)} cr fine for your heat.${C.L.length?` Contraband found too: ${C.L.map(x=>`${x.n} ${esc(ITEMS[x.k].name)}`).join(', ')} (${fmt(Math.round(C.v))} cr).`:''}`;
    const b=el.querySelector('[data-sc="surrender"]');if(b)b.textContent=`${C.L.length?'Surrender':'Pay'} · ${fmt(C.fine)} cr fine`}}catch(e){}return r}}
// Burning: that power's ships attack on sight
{const o=pilotHostile;pilotHostile=function(P,x){if(o.apply(this,arguments))return true;P=P||S.player;return!!(P&&!P.sworn&&FAC_IDS.includes(x)&&heatOf(x,P)>=SM.hostile)}}
// heat cools at half speed while you fly
{const o=scanStep;scanStep=function(dt){const keep=[];try{if(!NET.cl&&S)for(const P of[S.player,...Object.values(S.pilots||{})])if(P&&P.heat&&!P.docked)keep.push([P,{...P.heat}])}catch(e){}
  const r=o.apply(this,arguments);try{for(const[P,h0]of keep){P.heat=P.heat||{};for(const f in h0){const v=Math.max(P.heat[f]||0,h0[f]-SM.cool*WNT.fly*dt);if(v>0)P.heat[f]=v}}}catch(e){console.error(e)}return r}}
