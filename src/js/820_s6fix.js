// ============================================================ STEP 6 FIXES (8 Dec 2026; Opus)
// The user: "after you push step 7 do the fixes for step 6 outside of the intel war issue", with two answers (8 Dec 2026):
//   RELEASE   from a cell you walk out with "Nothing": no issued pistol. With no weapon of your own you can't go on an on-foot run
//             (buy one from a vendor, or buy back your seized gear on the black market); with no armour of your own you go in
//             with none. A boarding exercise (the station's issue) and an escape (the lifted sidearm) are not blocked.
//   ON WATCH  "Only those on watch": a stealth run meets the share of the garrison on duty (S6F.watch), the rest in their bunks.
//             Fixed crews are untouched: the cell block, the mystery storeroom.
//   CO-OP     guests follow the host through a colony's service door (as at a station's), and drag bodies too (G).
// UNTUNED: S6F.
const S6F={watch:1/3};
// ---- on watch
{const o=bdGarrison;bdGarrison=function(H,G){const M=H&&H.mis;if(M&&M.stealth&&M.real&&!M.cellEsc&&!M.jail&&!M.mys&&!H.mirror)G=G*S6F.watch;return o.call(this,H,G)}}
// ---- walking out with nothing
function s6Armed(){try{const F=bdFoot();return Object.keys(F.own.w||{}).some(k=>F.own.w[k])}catch(e){return true}}
function s6Need(M){return!!M&&!M.ex&&!M.cellEsc&&(M.real||M.coop||(M.mys&&M.mys.how==='fight'))}
{const o=iwEnter;iwEnter=function(site,opt){try{const M=opt&&opt.x&&opt.x.mis;if(site===BD_SHIP&&s6Need(M)&&!s6Armed()){if(M.coop)try{netSend({t:'bdleave'})}catch(e){}return'You have no weapon of your own: buy one from a vendor, or buy back your seized gear from a black-market dealer.'}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.tick;d.tick=function(H){const fresh=!H.bd;const r=o.apply(this,arguments);try{if(fresh&&H.bd&&s6Need(H.mis)&&!H.mirror){const F=bdFoot();if(!(F.own.a||{})[F.armor]){H.bd.armor=0;H.bd.armorMax=0}}}catch(e){lrErr(e)}return r}}
{const o=cellFree;cellFree=function(P,how){const r=o.apply(this,arguments);try{if(how!=='jailbreak'&&!s6Armed())keyFeed(pkeyOf(P),'You walked out with nothing. Buy a weapon from a vendor, or buy back your seized gear from a black-market dealer, before your next run.','warn')}catch(e){}return r}}
// ---- co-op at a colony's service door: the guest's door follows the host in
function s6ColJoin(c){const on=MP.stco,P=S&&S.player;return!!(NET.cl&&on&&on.on&&on.col!=null&&c&&on.col===c.id&&P&&P.docked==='col'&&P.colId===c.id&&!(LR&&LR.mis))}
{const o=csDoorHtml;csDoorHtml=function(H){const c=H.c;if(NET.cl){if(s6ColJoin(c)){const on=MP.stco;return`<div class="c-title" style="font-size:19px">Service door · ${esc(c.name)}</div><div style="display:flex;gap:10px;align-items:center;margin:8px 0 12px;padding:8px;border:1px solid #9fe8ff"><div style="flex:1;text-align:left"><b>${esc(on.host)} is inside</b><div class="note" style="margin:2px 0 0">Follow them in: their way through covers you. Each of you has your own witnesses.</div></div><button class="btn pri" type="button" data-lr="stcgo" data-arg="1">Follow ${esc(on.host)} in</button></div>${dockErr?`<div class="note">${esc(dockErr)}</div>`:''}`}
    return`<div class="c-title" style="font-size:19px">Service door · ${esc(c.name)}</div><div class="c-sub" style="margin:4px 0 12px">In a shared galaxy the host goes in first: when ${esc((MP.roster&&MP.roster[0]&&MP.roster[0][1])||'the host')} is inside, follow them from here.</div>`}return o.apply(this,arguments)}}
{const d=CW_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='stcgo'){if(s6ColJoin(H.c)){netSend({t:'bdjoin',st:1,sid:H.c.sid,gsel:bdGrenPick()});dockErr='Following…'}else dockErr='The host is not inside here now.';try{lrPanelDraw()}catch(e){}return}return o.apply(this,arguments)}}
// ---- a guest drags bodies (G): the host moves the body behind the guest; the guest walks slower while dragging
function s6MateDrag(H,M){const B=H.bd;if(M.drag){M.drag=null;return}let b=null,bd=MOR.drag.reach;for(const f of B.foes){if(!f.dead||f.k==='robot'||f.emp||Object.values(B.mates||{}).some(x=>x.drag===f)||B.drag===f)continue;const d=Math.hypot(f.x-M.x,f.z-M.z);if(d<bd){bd=d;b=f}}if(b)M.drag=b}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='stdrag'){const c=MP.cl[L.peer];if(!c||!c.ready)return;const H=LR,M=H&&H.bd&&H.bd.mates&&H.bd.mates[c.pid];if(!M||M.down||!stcRun(H))return;s6MateDrag(H,M);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(!H.mirror&&H.bd&&H.bd.mates)for(const M of Object.values(H.bd.mates)){const f=M.drag;if(!f)continue;if(M.down||!f.dead||M.done){M.drag=null;continue}const k=MOR.drag.back,x=M.x-Math.sin(M.yaw||0)*k,z=M.z-Math.cos(M.yaw||0)*k;
    if(bdNavFree(H,x,z)){f.x=x;f.z=z}else{f.x+=(M.x-f.x)*.2;f.z+=(M.z-f.z)*.2}f.room=bdRoomAt(H,f.x,f.z)||f.room;if(f.n){f.n.x=f.x;f.n.z=f.z;f.n.yaw=M.yaw||0}}}catch(e){lrErr(e)}return r}}
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(out&&out.stl&&M)out.stl.drag=M.drag?1:0}catch(e){}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m&&m.stl&&H.bd)H.bd.dragK=m.stl.drag?MOR.drag.spd:1}catch(e){}return r}}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyG'&&H&&H.mirror&&H.mis&&H.mis.stealth&&H.bd&&!H.bd.down){netSend({t:'stdrag'});bdSay(H.bd,H.bd.dragK<1?'You put the body down':'Dragging (G puts it down)');return}return o.apply(this,arguments)}}
// the playtest menu: a jump never leaves you without a weapon (a pilot released with nothing gets a pair of pistols, so seized gear is still there to buy back)
{const o=ptClear;ptClear=function(){const r=o.apply(this,arguments);try{if(S&&S.player&&!s6Armed()){const F=bdFoot();F.own.w.pistols=1;F.wpn='pistols'}}catch(e){}return r}}
