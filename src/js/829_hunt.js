// ============================================================ STEP 8c: the ancient-vault hunts (8 Dec 2026; Opus)
// The user's answers, 8 Dec 2026: "A new on-foot chain"; inside a vault "Unique on-foot gear, An ancient blueprint, A big haul, A
// bigger mystery"; "Rare: the full chain; small: short"; the rival "They take some, you can still go"; "Deep places".
// Design: PLANETFALL_DESIGN.md "Walk around step 8c". UNTUNED: MHU.
//   S.hunts  [{id,kind:'rare'|'small',ru (the ship: a ruin site sz 'A', s.hunt=id, hidden), col (the collector's station),
//            arch (an archive's station), trap (a trapped ruin's id), ug (the rare one's unique gear)}], placed with the galaxy
//   P.hu     {[id]:{st:'lead'|'chart'|'log'|'frag'|'ship'|'done', arch:0|1, trap:0|1}}  a pilot's progress
const MHU={on:true,small:3,chart:{small:900,rare:2500},collector:2000,cutT:6};
const MHU_ST={lead:'A lead: buy the hunt chart from a black-market dealer\'s charts',chart:'The chart\'s log is coded: decode it with a hacker drone of your own (here, in the journal)',log:'The decoded log names a collector',frag:'Find the key fragment',ship:'The ship is marked: go aboard on foot and open the vault',done:'Done'};
// ---- unique gear (one of each per galaxy; Fable draws their look)
BRD.wpn.gatelance={name:'Builder\'s lance',auto:0,snd:'rifle',dmg:96,rof:1.4,heatShot:20,cells:4,swapT:1.4,range:200,spread:.0004,spreadHot:.002,overheatT:4,unique:1,trait:'its beam never heats past a lock: the gate-metal sheds it'};
if(!BRD.wpnOrder.includes('gatelance'))BRD.wpnOrder.push('gatelance');try{if(typeof BD_VW==='object'&&!BD_VW.gatelance)BD_VW.gatelance=Object.assign({},BD_VW.rifle)}catch(e){}
BRD.armorT.gateweave={name:'Gate-weave',armor:85,abs:.62,spd:1.08,unique:1,trait:'heavy armour\'s protection at a light suit\'s pace'};
const MHU_UG={gatelance:{t:'w',name:BRD.wpn.gatelance.name},gateweave:{t:'a',name:BRD.armorT.gateweave.name}};
function huAll(){return S.hunts=S.hunts||[]}
function huById(id){return huAll().find(h=>String(h.id)===String(id))||null}
function huOf(P,id){P.hu=P.hu||{};return P.hu[id]||null}
function huSite(h){return ruById(h.ru)}
// ---- placed with the galaxy
function huSeed(){if(S.huV||S.training)return;S.huV=1;const r=prRng(prHash('hunts'+(S.seed||S.gid||galSeed())));const gas=Object.keys(PLANETS).filter(pfGas).sort(),stSys=new Set(Object.values(S.stations).map(R=>R.sid));
  const deep=Object.keys(S.sectors||{}).filter(s=>!stSys.has(s)&&!PLANETS[s]).sort(),ids=Object.keys(RELICS),pk=()=>ids[(r()*ids.length)|0];
  const trap=()=>{const L=ruL().filter(s=>(s.sz==='S'||s.sz==='L')&&s.sid&&pfSolid(s.sid)&&wkFate(s)==='trap'&&!s.spent).sort((a,b)=>a.id-b.id);return L.length?L[(r()*L.length)|0].id:null};
  const stOf=f=>{const L=Object.values(S.stations).filter(R=>R&&R.owner===f&&R.hull>0&&R.kind!=='hive').map(R=>R.sid).sort();return L.length?L[(r()*L.length)|0]:null};
  // the rare one: a gas giant's Deep band
  if(gas.length){const sid=gas[(r()*gas.length)|0],a=r()*TAU,d=2500+r()*5000,band=2,depth=PR.bands[band][0]+40+r()*(PR.bands[band][1]-PR.bands[band][0]-80);
    const loot={core:2,lattice:2};loot['bpv_'+pk()]=1;for(let i=0;i<2;i++){const v='v_'+pk();loot[v]=(loot[v]||0)+1}loot.alog=1;
    const s=ruMake({sid,sz:'A',band,x:Math.round(Math.cos(a)*d),z:Math.round(Math.sin(a)*d),depth,hidden:1,loot});const h={id:'h1',kind:'rare',ru:s.id,col:stOf('halcyon')||stOf('ostrova')||stOf('varkesh'),arch:stOf('ostrova')||stOf('varkesh')||stOf('halcyon'),trap:trap(),ug:r()<.5?'gatelance':'gateweave'};s.hunt=h.id;huAll().push(h)}
  // the small ones: drifting in deep space
  for(let i=0;i<MHU.small;i++){const sec=deep.length?deep[(r()*deep.length)|0]:Object.keys(S.sectors)[0],a=r()*TAU,d=6000+r()*5000;const loot={core:1};loot['bp_'+pk()]=1;if(r()<.5)loot['v_'+pk()]=1;
    const s=ruMake({sid:null,sz:'A',sec,x:Math.round(Math.cos(a)*d),y:Math.round((r()-.5)*800),z:Math.round(Math.sin(a)*d),hidden:1,loot});const useArch=r()<.4;const h={id:'h'+(i+2),kind:'small',ru:s.id,arch:useArch?stOf(wkPick(r,FAC_IDS)):null,trap:useArch?null:trap()};if(!h.arch&&!h.trap)h.arch=stOf('varkesh')||stOf('halcyon');s.hunt=h.id;huAll().push(h)}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S&&!S.training&&MHU.on){huSeed();ruRebase()}}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{if(S&&!S.training&&MHU.on&&!S.huV){huSeed();ruRebase()}}catch(e){console.error(e)}return r}}
// hidden from scans and probes until its hunt shows it to you
{const o=ruFound;ruFound=function(s,P,how){if(s&&s.hunt){const q=huOf(P||S.player,s.hunt);if(!q||!(q.st==='ship'||q.st==='done')||!how||!String(how).startsWith('hunt'))return}return o.apply(this,arguments)}}
function huStep(P,h,st,msg){const q=huOf(P,h.id)||(P.hu[h.id]={st:'lead',arch:0,trap:0});q.st=st;q.T=S.T;if(st==='ship'){const s=huSite(h);if(s){s.found=s.found||{};ruFound(s,P,'hunt: the fragments fit together, and they point to it')}}try{keyFeed(pkeyOf(P),'⌖ '+(msg||MHU_ST[st]),'good')}catch(e){}try{stEv(P,'hunt_'+st)}catch(e){}}
function huLead(P,h){if(huOf(P,h.id))return false;if(h.kind==='rare'&&h.doneBy)return false;huStep(P,h,'lead',`A lead: ${h.kind==='rare'?'an ancient ship with a sealed vault, somewhere deep':'an ancient hull drifting in deep space'}. Buy its hunt chart from a black-market dealer.`);return true}
function huFragsDone(P,h){const q=huOf(P,h.id);if(!q)return;const need=(h.arch?1:0)+(h.trap?1:0),have=(h.arch&&q.arch?1:0)+(h.trap&&q.trap?1:0);if(q.st==='frag'&&have>=Math.min(need,h.kind==='small'?1:2))huStep(P,h,'ship')}
// ---- leads: rumours (the small hunts; the rare one rarely)
{const o=wkCands;wkCands=function(sid,reach){const out=o.apply(this,arguments);try{if(MHU.on)for(const h of huAll()){if(h.kind==='rare'&&wkRng('hurare'+galSeed()+sid+Math.floor(S.T/WK.per))()>.15)continue;out.push({key:'hu'+h.id,k:'hunt',sid,ref:{hu:h.id}})}}catch(e){lrErr(e)}return out}}
{const o=wkSay;wkSay=function(c,tru,r){if(c.k!=='hunt')return o.apply(this,arguments);const h=huById(c.ref.hu);c.claim='hunt';return h&&h.kind==='rare'?'An ancient ship with a sealed vault lies somewhere deep. The cartographers who deal in the back rooms know more than they say.':'There is an ancient hull drifting out past the lanes, where no station looks. A dealer with charts could put you on it.'}}
{const o=wkLeadAdd;wkLeadAdd=function(P,c){const r=o.apply(this,arguments);try{if(c&&c.k==='hunt'){const h=huById(c.ref.hu);if(h)huLead(P,h)}}catch(e){lrErr(e)}return r}}
// ---- the chart: a black-market dealer's charts
{const o=wkChartStock;wkChartStock=function(pl){const out=o.apply(this,arguments);try{if(!MHU.on||!wkChartPlace(pl))return out;const P=S.player;for(const h of huAll()){const q=huOf(P,h.id);if(!q||q.st!=='lead')continue;out.unshift({key:'hunt:'+h.id,kind:'hunt',label:h.kind==='rare'?'Hunt chart: the sealed vault (coded)':'Hunt chart: an ancient hull',price:MHU.chart[h.kind],hunt:h.id})}}catch(e){lrErr(e)}return out}}
{const o=wkChartBuy;wkChartBuy=function(arg){const[pk,key]=String(arg).split('|~|');if(String(key).startsWith('hunt:')){const P=S.player,h=huById(key.slice(5)),q=h&&huOf(P,h.id);if(!h||!q||q.st!=='lead')return'That chart is gone.';const pl=wkPlaceAny(pk);const pay=MHU.chart[h.kind];if(P.credits<pay)return`It costs ${fmt(pay)} cr.`;
    const to=pl?vdPayee(pl):'neutral',paid=transfer('player',to,pay);if(paid!==pay){if(paid>0)transfer(to,'player',paid);return'The payment did not go through.'}
    if(h.kind==='rare')huStep(P,h,'chart');else huStep(P,h,'frag',`The chart narrows it down, but the last coordinates are keyed to a fragment: ${huFragTxt(h)}.`);return`✓ ${h.kind==='rare'?'The chart is yours. Its log is coded.':'The chart is yours.'} In your journal.`}return o.apply(this,arguments)}}
function huFragTxt(h){const L=[];if(h.arch&&S.stations[h.arch])L.push(`an archive heist at ${S.stations[h.arch].name} (${DEF[h.arch].name})`);if(h.trap){const s=ruById(h.trap);if(s)L.push(`the last chamber of a trapped ruin on ${PLANETS[s.sid].name}`)}return L.join(h.kind==='small'?', or ':' and ')}
// ---- decoding the log: a hacker drone of your own
function huDecode(P,id){const h=huById(id),q=h&&huOf(P,id);if(!q||q.st!=='chart')return'';const F=bdFoot();if(!(F.own.d||{}).hacker)return'You need a hacker drone of your own to decode it (drone vendors sell them).';const R=S.stations[h.col];huStep(P,h,'log',`Decoded: a collector at ${R?R.name:'a Halcyon station'} (${R?DEF[R.sid].name:'?'}) has the rest of it.`);return`✓ Decoded. A collector at ${R?R.name:'a Halcyon station'} knows where the key fragments are.`}
// ---- the collector: a person in a Halcyon station's public rooms
function huColFolk(H,P0){const pl=wkPlaceH(H);if(!pl||!pl.k.startsWith('st:'))return;const P=S.player;for(const h of huAll()){const q=huOf(P,h.id);if(!q||q.st!=='log'||h.col!==pl.sid)continue;const rooms=WK_PUB.filter(r=>P0.rooms[r]);const sp=wkSpot(P0,rooms.length?rooms:Object.keys(P0.rooms),'hucol'+h.id,1.2);if(!sp)continue;
    P0.person({x:sp.x,z:sp.z,y:sp.y,yaw:sp.yaw,role:'bar',act:'idle',room:sp.room});P0.stn('hucol_'+h.id,sp.fx,sp.fz,sp.y,sp.x,sp.z,'A collector','of ancient things · your hunt',{huCol:h.id,perm:'all'})}}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{huColFolk(H,P)}catch(e){lrErr(e)}return P}}
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{k+='|hu:'+Object.entries(S.player.hu||{}).map(([i,q])=>i+q.st).join(',')}catch(e){}return k}}
function huCollector(P,id){const h=huById(id),q=h&&huOf(P,id);if(!q||q.st!=='log')return'';if(P.credits<MHU.collector)return`"${fmt(MHU.collector)} cr. I don't trade in promises."`;if(transfer('player',S.stations[h.col]?S.stations[h.col].owner:'neutral',MHU.collector)!==MHU.collector)return'The payment did not go through.';
  if(h.trap){const s=ruById(h.trap);if(s){s.found=s.found||{};ruFound(s,P,'the collector marked it on your chart')}}huStep(P,h,'frag',`The collector: two key fragments. ${huFragTxt(h)}.`);return`"Two fragments open it. One sits in an archive: ${h.arch&&S.stations[h.arch]?S.stations[h.arch].name:'?'}. The other in a trapped ruin I'll mark for you. Don't come back."`}
{const o=lrUseS;lrUseS=function(s){const H=LR;if(H&&s&&s.huCol){const id=s.huCol;wkTalk(H,{who:'A collector',sub:'of ancient things',lines:['"You have the log. So you know what it is. What do you want from me?"'],opts:[{t:`"Where are the key fragments?" (${fmt(MHU.collector)} cr)`,fn:H2=>{dockClick('hucol',id);const m=dockErr;dockErr='';wkTalk(H2,{who:'A collector',sub:'',lines:[m],opts:[{t:'"…"',a:'bye'}]})}},{t:'"Nothing."',a:'bye'}]});return}return o.apply(this,arguments)}}
// ---- the fragments: an archive heist, a trapped ruin's last chamber
{const o=hsDone;hsDone=function(o2,M){try{const Y=M&&M.hs;if(Y&&Y.what==='intel'&&Y.took&&Y.took.data&&o2.res!=='down'){const P=S.player;for(const h of huAll()){const q=huOf(P,h.id);if(q&&q.st==='frag'&&h.arch===Y.sid&&!q.arch){q.arch=1;keyFeed(pkeyOf(P),`⌖ In the archive, beside the schemes: a key fragment for the ${h.kind==='rare'?'sealed vault':'ancient hull'}.`,'good');huFragsDone(P,h)}}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const d=BD_WRK.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;try{if(M&&M.tgt&&M.tgt.ru&&s&&(s.helm||(s.wkCache!==undefined&&M.lay.caches[s.wkCache]&&M.lay.caches[s.wkCache].last))&&!H.mirror){const P=S.player;
      for(const h of huAll()){const q=huOf(P,h.id);if(q&&q.st==='frag'&&h.trap===M.tgt.ru&&!q.trap){q.trap=1;bdSay(H.bd,'Under the last cache: a key fragment, old as the gates');keyFeed(pkeyOf(P),`⌖ A key fragment, in the last chamber of the trapped ruin.`,'good');huFragsDone(P,h)}}
      // the sealed vault on a hunt ship
      const site=ruById(M.tgt.ru);if(site&&site.hunt&&!M.huOpen){const h=huById(site.hunt),q=huOf(P,h.id),need=h.kind==='rare'?2:1,have=(q&&q.arch?1:0)+(q&&q.trap?1:0);
        if(q&&have>=need){huOpen(H,h,'the fragments')}else{bdSay(H.bd,'The vault is sealed: the key fragments open it, or T cuts it open (the alarm will sound)');return true}}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const d=BD_WRK.def,o=d.onKey;d.onKey=function(H,c){const M=H&&H.mis;if(c==='KeyT'&&M&&M.tgt&&M.tgt.ru&&!H.mirror&&H.bd&&!H.bd.down){const site=ruById(M.tgt.ru),s=lrNear();if(site&&site.hunt&&!M.huOpen&&s&&(s.helm||(s.wkCache!==undefined&&M.lay.caches[s.wkCache]&&M.lay.caches[s.wkCache].last))){if(!M.huCut){M.huCut=W.t+MHU.cutT;bdSay(H.bd,`Cutting the vault open: ${MHU.cutT} s`)}return}}return o?o.apply(this,arguments):undefined}}
{const d=BD_WRK.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o?o.apply(this,arguments):undefined;try{const M=H&&H.mis;if(M&&M.huCut&&!M.huOpen&&W.t>=M.huCut){const site=ruById(M.tgt.ru),h=site&&huById(site.hunt);if(h){huOpen(H,h,'the torch');try{bdAlarm(H)}catch(e){}for(const f of H.bd.foes)if(f.k==='robot'&&!f.dead){f.off=false;f.empT=0;f.seen=true;f.alertT=W.t}bdSay(H.bd,'The vault is open, and the ship knows it: the robots are awake')}}}catch(e){lrErr(e)}return r}}
// rivals can't strip the sealed vault before it is open
{const o=wkRivTick;wkRivTick=function(H,dt){const M=H&&H.mis,site=M&&M.tgt&&M.tgt.ru?ruById(M.tgt.ru):null;if(!site||!site.hunt||M.huOpen)return o.apply(this,arguments);const C=M.lay.caches.find(c=>c.last);if(!C)return o.apply(this,arguments);const d0=C.drop;C.drop=-1;try{return o.apply(this,arguments)}finally{C.drop=d0}}}
// every hunt ship has a rival crew aboard behind you
{const o=wkWreckEnter;wkWreckEnter=function(t){const r=o.apply(this,arguments);try{const H=LR,site=t&&t.ru?ruById(t.ru):null;if(r!==false&&H&&H.mis&&site&&site.hunt){H.mis.rival=true;H.mis.hunt=site.hunt}}catch(e){lrErr(e)}return r}}
function huOpen(H,h,how){const M=H.mis,P=S.player,q=huOf(P,h.id);M.huOpen=1;bdSnd('hackOk');let msg=`The vault is open (${how}).`;
  if(h.kind==='rare'&&h.ug&&!h.ugGiven){const U=MHU_UG[h.ug],F=bdFoot();F.own[U.t][h.ug]=1;h.ugGiven=pkeyOf(P);msg+=` Inside, waiting: ${U.name}. It is yours.`}
  if(h.kind==='small'){const R=huAll().find(x=>x.kind==='rare');if(R&&huLead(P,R))msg+=' And a star chart scratched into the vault door: a bigger ship, deeper down.'}
  if(q){q.st='done';q.T=S.T}if(h.kind==='rare')h.doneBy=pkeyOf(P);bdSay(H.bd,msg);try{keyFeed(pkeyOf(P),'⌖ '+msg,'good')}catch(e){}try{stEv(P,'hunt_vault')}catch(e){}}
// (9 Dec 2026) the rival crew hears the vault open and makes for it (16…n_wkrival.js)
{const o=huOpen;huOpen=function(H,h,how){const r=o.apply(this,arguments);try{wkRivHear(H,'the vault')}catch(e){lrErr(e)}return r}}
// ---- the journal: the hunts you are on
function huJournalHtml(P,inDock){const L=huAll().map(h=>[h,huOf(P,h.id)]).filter(x=>x[1]&&(x[1].st!=='done'||S.T-(x[1].T||0)<1800));if(!L.length)return'';const btn=(arg,t)=>`<button class="btn sm" type="button" ${inDock?'data-act':'data-lr'}="hudec" data-arg="${arg}">${t}</button>`;
  return`<div class="lab" style="margin:4px 0 6px;text-align:left">Hunts</div><div style="text-align:left">${L.map(([h,q])=>{let next=MHU_ST[q.st];if(q.st==='frag')next=`Key fragment${h.kind==='rare'?'s':''}: ${huFragTxt(h)}${h.kind==='rare'?` (${(q.arch?1:0)+(q.trap?1:0)} of 2)`:''}`;if(q.st==='log'){const R=S.stations[h.col];next=`The collector at ${R?R.name+' ('+DEF[R.sid].name+')':'?'}`}if(q.st==='ship'){const s=huSite(h);next=`The ship: ${s&&s.sid?`in the Deep band of ${PLANETS[s.sid].name}`:s?`drifting in ${DEF[s.sec]?DEF[s.sec].name:'deep space'}`:'?'}. Go aboard on foot (the mining key beside it) and open the vault`}
    return`<div style="margin:0 0 8px;padding:6px 8px;border-left:3px solid #e0b8ff"><div><b>${h.kind==='rare'?'The sealed vault':'An ancient hull'}</b> · ${q.st==='done'?'opened':'under way'}</div><div class="note" style="margin:2px 0 4px">${esc(next)}</div>${q.st==='chart'?btn(h.id,'Decode the log (hacker drone)'):''}</div>`}).join('')}</div>`}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments),b=huJournalHtml(P,inDock);if(!b)return h;const i=h.indexOf('<div style="max-height:52vh');return i>0?h.slice(0,i)+b+h.slice(i):b+h}}
{DOCK_ACT.on(["hucol","hudec"],o=>function(act,arg){if(act==='hudec'){dockErr=huDecode(S.player,arg);return}if(act==='hucol'){dockErr=huCollector(S.player,arg);return}return o.apply(this,arguments)},'799_travart');}
{DOCKCLICK_H.on(null,o=>function(act,arg){const r=o.apply(this,arguments);if(act==='hudec')try{if(LR&&LR.panel&&LR.panel!=='dock')lrPanelDraw();else if(!$('dock').hidden)renderDock()}catch(e){}return r},'799_travart');}
{const o=lrPanelAct;lrPanelAct=function(a,arg){if(LR&&a==='hudec'){dockClick('hudec',arg);return}return o.apply(this,arguments)}}
// ---- the storyline: Act VII (the Vault)
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===7);if(a&&!a.steps.some(s=>s[0]==='vii_hunt'))a.steps.push(['vii_hunt','Open an ancient vault: follow a hunt from its lead to the sealed vault',1000,P=>stCt(P,'hunt_vault')>=1])})();
// ---- the playtest menu
function ptHunt(kind,st){const h=huAll().find(x=>x.kind===kind);if(!h)return null;const P=S.player;P.hu=P.hu||{};P.hu[h.id]={st:st||'lead',arch:0,trap:0};if(st==='ship'){P.hu[h.id].arch=1;P.hu[h.id].trap=1;const s=huSite(h);s.found=s.found||{};ruFound(s,P,'hunt: playtest')}return h}
function ptHuShip(kind,fr){const h=ptHunt(kind,'ship');if(!h)return'No hunt in this galaxy.';const s=huSite(h);s.spent=0;if(!fr){P_noFrag(h)}const P=S.player;if(P.docked)undock();exitSector();const sec=s.sid||s.sec;P.sector=sec;P.docked=null;enterSector(sec);const e=W.player;if(s.sid)pfToSurf(e);const q=ruPos(s);e.x=q.x+60;e.y=q.y;e.z=q.z;e.vx=e.vy=e.vz=0;
  const t={ru:s.id};if(!wkWreckEnter(t)&&!LR)return'The ship would not open.';try{if(!LR.bd)LR.site.def.tick(LR)}catch(err){lrErr(err)}const H=LR,C=H.mis.lay.caches.find(c=>c.last);for(const k in H.gates)H.gates[k].open=true;H.Pl._nav=null;for(const f of H.bd.foes){f.off=true;f.x+=300}const sv=H.st.find(s=>s.helm)||H.st.find(s=>s.wkCache!==undefined&&C&&s.wkCache===C.i);if(sv)ptStand(sv);else if(C){H.x=C.x+1;H.z=C.z+1;H.room=C.room}return''}
function P_noFrag(h){const q=huOf(S.player,h.id);if(q){q.arch=0;q.trap=0}}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['hu_chart','Ancient vault','A hunt lead, at a black-market dealer with charts','the hunt chart is on his list',()=>{const h=ptHunt('small','lead');if(!h)return'No hunt in this galaxy.';const m=ptJump('back');return m||''}],
  ['hu_vault','Ancient vault','At the sealed vault of a small hunt ship, the fragment in hand','F opens it with the fragment',()=>ptHuShip('small',true)],
  ['hu_cut','Ancient vault','At the sealed vault of the rare ship, no fragments','T cuts it open: the alarm, the robots wake',()=>ptHuShip('rare',false)]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['vii_hunt','hu_vault'])}
