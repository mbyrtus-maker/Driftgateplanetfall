// ==== The Legend perks, redefined (Matt, 11 Dec 2026; persistent test copy only)
// Matt's list: "1. Increase your current rating by 1 - May declare for unbound / 2. +10k / 3. Medium Hulls and Corvettes are
// now free for you to purchase (you still have to outfit them) / 4. Three grade 2 parts or three free modules / 5. Gain +3 rating /
// 6. Free Lair level 2 kit / 7. Special hulls only require trusted standing not partner / 8. Free Depot Kit / 9. Gain +4 rating,
// gain extra brand trait points for your parts / 10. A level 1 station - The wraith". See PLANETFALL_DESIGN.md, "The Legend perks,
// redefined". The package rules stay (145_legend.js): each perk costs its level in start points, the budget is your Legend level,
// one Rating perk (1, 5, 9) and one base perk (6, 8, 10).
// - The Rating perks add to the Rating you start with (+1, +3, +4), not fixed values.
//   Superseded the same day (Matt: "Perks should now be additive so +2 +4 +5 to whatever rating you have at the time of earning
//   it"): perks 1, 5 and 9 are no longer picks. Each is granted once, the moment you reach its Legend level (or when a pilot is
//   made at that level or above), adding +2, +4 and +5 to the Rating you have then; they stack, and perk 9's brand points come with
//   it. The package's budget and its one-base-perk rule are for the other seven.
// - The parts after the dash in 1 and 10 come with the level, free, not as a pick: at Legend level 1 you may declare for the
//   Unbound at Scrapheart Haven without their three jobs first; at Legend level 10 the Wraith is yours at any yard (958_legendach.js).
// - 3 is a standing perk: every medium hull (Medium Fighter, Miner, Hauler, the Scout) and the Corvette costs nothing at a yard,
//   bare (a corvette's sockets empty). Rating and Pilot level gates stay. A free hull trades in for nothing.
// - 4 is a choice on the start screen: three grade 2 parts fitted, or three corvette modules (picked) in your vault.
// - 6: your first Lair needs no materials and goes up at level 2. 8: a Depot Kit in your vault. 9: +2 brand trait points for each
//   kind of part (your brand's strengths may outweigh its weaknesses by 2).
// - The persistent server builds each pilot from its own record; until now it dropped the guest's package. It now takes the
//   guest's picks and checks them against the Legend level it works out itself (legbPkg), so a guest can't pick above it.
const LEGP={medK:['striker','prospector','freighter','scout','corvette'],rate:{rp1:2,rp3:4,rp4:5},auto:{1:'rp1',5:'rp3',9:'rp4'},credits:10000,brand:2,cash9:100000,defMods:['weapons','armour','cargo'],pend:{}};
LEGB_PERKS.splice(1,10,
  {k:'rp1',name:'+2 Contractor Rating, added when you reach level 1',title:'Journeyman',grp:'rating',auto:1},
  {k:'cr10',name:'+10,000 starting credits'},
  {k:'freemed',name:'Medium hulls and Corvettes are free for you to buy (you still outfit them)'},
  {k:'g2m',name:'Three grade 2 parts, or three free corvette modules'},
  {k:'rp3',name:'+4 Contractor Rating, added when you reach level 5',title:'Veteran',grp:'rating',auto:1},
  {k:'lair2',name:'A Lair level 2 kit: your first Lair goes up at level 2, without materials',grp:'base'},
  {k:'trust',name:'Special (signature) hulls need only Trusted standing, not Partner'},
  {k:'depkit',name:'A free Depot Kit, in your vault',grp:'base'},
  {k:'rp4',name:`+5 Contractor Rating and ${fmt(LEGP.cash9)} cr, added when you reach level 9`,grp:'rating',auto:1},
  {k:'station',name:'Start with a level 1 Station',title:'Founder',grp:'base'});
// the Rating perks are not picks: the package is made from the other seven
{const o=legbPkg;legbPkg=function(picks,lvl){return o.call(this,(picks||[]).filter(i=>!LEGP.auto[+i]),lvl)}}
// grant each Rating perk once, when its level is reached, on top of the Rating the pilot has then
function legpRate(P,quiet,hint){if(!P||!S||S.unb||S.training||!P.px)return;let l=0;try{l=Math.max(legLvOf(P),hint|0)}catch(e){return}P.legRate=P.legRate||{};
  for(const L in LEGP.auto){if(l<+L||P.legRate[L])continue;P.legRate[L]=1;const k=LEGP.auto[L],n=LEGP.rate[k],r0=ratingOf(P),r1=Math.min(10,r0+n);if(r1>r0)P.rp=(P.rp||0)+RATING.need[r1]-RATING.need[r0];
    if(k==='rp4')P.legBrand=LEGP.brand;if(!quiet)try{keyFeed(pkeyOf(P),`✦ Legend level ${L}: +${n} Contractor Rating (now Rating ${ratingOf(P)}).`,'good')}catch(e){}}}
{const o=pxEarn;pxEarn=function(P){const r=o.apply(this,arguments);try{legpRate(P)}catch(e){console.error(e)}return r}}
function legpMods(a){const out=(Array.isArray(a)?a:[]).slice(0,3).map(String).filter(k=>CV_KEYS.includes(k));for(let i=out.length;i<3;i++)out.push(LEGP.defMods[i]);return out}
// the client's picks travel with its start package
{const o=legPack;legPack=function(name){const pk=o.apply(this,arguments);try{const r=legPeek(name)||{};pk.g2Pick=r.g2Pick==='mods'?'mods':'parts';pk.cvMods=legpMods(r.cvMods)}catch(e){}return pk}}
// the server: keep a joining guest's picks (903_master.js swaps its Legend for the server's record), checked when its pilot is made
{const o=hostRecv;hostRecv=function(L,m){let pid=null;try{if(NET.host&&m&&m.t==='newpilot'&&m.leg&&typeof m.leg==='object'){const c=MP.cl[L&&L.peer];if(c&&c.pid){pid=c.pid;const g=m.leg;
    LEGP.pend[pid]={pkg:Array.isArray(g.pkg)?g.pkg.map(Number).filter(n=>n>=1&&n<=10).slice(0,10):[],g2Pick:g.g2Pick==='mods'?'mods':'parts',cvMods:legpMods(g.cvMods)}}}}catch(e){}
  try{return o.apply(this,arguments)}finally{if(pid)delete LEGP.pend[pid]}}}
function legpMerge(P,pk){if(!P||!pk||!P.pid)return;const q=LEGP.pend[P.pid];if(!q)return;const lvl=legbLevel(pk.pts||0);pk.blvl=lvl;pk.pkg=legbPkg(q.pkg,lvl);pk.g2Pick=q.g2Pick;pk.cvMods=q.cvMods}
// the package's new perks, applied as the pilot is made (before its ledger baseline, as every start perk)
{const o=legendStart;legendStart=function(P,pk){try{legpMerge(P,pk)}catch(e){console.error(e)}const r=o.apply(this,arguments);
  try{if(!S||S.unb||S.training||!P)return r;pk=pk||{};const has=k=>(pk.pkg||[]).some(i=>LEGB_PERKS[i]&&LEGB_PERKS[i].k===k);
    legpRate(P,true,pk.blvl!=null?pk.blvl:legbLevel(pk.pts||0));
    if(has('cr10'))P.credits+=LEGP.credits;
    if(has('freemed'))P.legFreeHull=1;
    if(has('g2m')){if(pk.g2Pick==='mods'){P.vault=P.vault||{};for(const m of legpMods(pk.cvMods))inv.add(P.vault,cvId(m),1)}else P.startG2=3}
    if(has('lair2'))P.lairKit=2;
    if(has('depkit')){P.vault=P.vault||{};inv.add(P.vault,'kit_depot',1)}
}catch(e){console.error(e)}return r}}
// 1 (with the level): declare for the Unbound at Scrapheart Haven without their three jobs
function legpUnb(P){try{return!!P&&!S.unb&&legLvOf(P)>=1}catch(e){return false}}
{const o=ujOK;ujOK=function(P){if(!legpUnb(P))return o.apply(this,arguments);const n=UJ.need;UJ.need=0;try{return o.apply(this,arguments)}finally{UJ.need=n}}}
{const o=ujDeclare;ujDeclare=function(P){if(!legpUnb(P))return o.apply(this,arguments);const n=UJ.need;UJ.need=0;try{return o.apply(this,arguments)}finally{UJ.need=n}}}
// 3: a medium hull or the Corvette costs nothing (the yard treats it as one you own: no price, no trade-in later)
{const o=hullOwned;hullOwned=function(P,k){if(P&&P.legFreeHull&&LEGP.medK.includes(k))return true;return o.apply(this,arguments)}}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(!P||!P.legFreeHull)return r;const body=$('dBody');if(!body)return r;
  for(const b of body.querySelectorAll('button[data-act="hull"]')){if(!LEGP.medK.includes(b.dataset.arg))continue;for(const s of b.querySelectorAll('.req.ok'))if(s.textContent==='starter · free')s.textContent='Legend · free'}}catch(e){}return r},'1014_legperks.js')}
// 6: the kit's Lair goes up at level 2
{const o=lairMake;lairMake=function(P){const kit=P&&P.lairKit,n0=(S.lairs||[]).length;const r=o.apply(this,arguments);
  try{if(kit===2&&!P.lairKit&&(S.lairs||[]).length>n0){const L=S.lairs[S.lairs.length-1];L.lvl=2;return r+` Your Legend kit makes it a level 2 Lair: a ${LAIR_B.stash[2]} t stash, a workshop and a forge.`}}catch(e){}return r}}
// 9: extra brand trait points for the brand's owner
{const o=brBudget;brBudget=function(N){let b=o.apply(this,arguments);try{const k=Object.keys(S.brandOf||{}).find(x=>S.brandOf[x]===N);if(k!=null){const P=allPilots().find(p=>p&&pkeyOf(p)===k);if(P&&P.legBrand)b+=P.legBrand}}catch(e){}return b}}
// ---- the start screen and the leaderboard sheet: perk 4's choice in place of the old start-hull choice, and the free unlocks
function legpChoiceHtml(r,pkg){let h='';
  if(pkg.includes(4)){const pick=r.g2Pick==='mods'?'mods':'parts';h+=`<label class="note">Perk 4 <select data-lg="g2Pick"><option value="parts"${pick==='parts'?' selected':''}>Three grade 2 parts, fitted</option><option value="mods"${pick==='mods'?' selected':''}>Three corvette modules, in your vault</option></select></label>`;
    if(pick==='mods')h+=legpMods(r.cvMods).map((m,i)=>`<label class="note">Module ${i+1} <select data-lg="cvMod${i}">${CV.mods.map(([k,n])=>`<option value="${k}"${k===m?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`).join('')}
  return h+`<p class="note" style="margin:6px 0 0">Free with the level, not a pick: the Rating perks (1, 5, 9), added to your Rating when you reach each level, and they stack; at level 1 you may declare for the Unbound without their three jobs; at level 10 the Wraith is yours at any shipyard.</p>`}
function legpAutoBox(h){return h.replace(/<input type="checkbox" data-lg="pk(1|5|9)"[^>]*>/g,'<span aria-hidden="true">✦</span>')}
const LEGP_HULLSEL=/<label class="note">Start hull <select data-lg="medCls">[\s\S]*?<\/select><\/label>/;
function legpMine(){const me=cleanCall($('mpName').value);if(!me)return null;const r=legPeek(me)||{},lvl=legbLevel(r.bp||0);return{r,pkg:legbPkg(r.pkg||[],lvl)}}
{const o=stLegHtml;stLegHtml=function(){const x=o.apply(this,arguments);try{const m=legpMine();if(!m||!x||!x.h)return x;x.h=legpAutoBox(x.h.replace(LEGP_HULLSEL,''));const add=legpChoiceHtml(m.r,m.pkg),i=x.h.indexOf('<button class="cov"');x.h=i>=0?x.h.slice(0,i)+add+x.h.slice(i):x.h+add}catch(e){console.error(e)}return x}}
{const o=legHtml;legHtml=function(){let h=o.apply(this,arguments);try{const m=legpMine();if(!m)return h;h=legpAutoBox(h.replace(LEGP_HULLSEL,''));const add=legpChoiceHtml(m.r,m.pkg),i=h.indexOf('<div style="margin-top:14px"><button type="button" class="btn sm" data-lgact="reset"');h=i>=0?h.slice(0,i)+add+h.slice(i):h+add}catch(e){console.error(e)}return h}}
{const o=legSet;legSet=function(k,v){k=String(k);if(k!=='g2Pick'&&!/^cvMod[0-2]$/.test(k))return o.apply(this,arguments);const me=cleanCall($('mpName').value);if(!me)return;const d=legLoad(),r=legRec(me,d);if(!r)return;
  if(k==='g2Pick')r.g2Pick=v==='mods'?'mods':'parts';else{const a=legpMods(r.cvMods),i=+k.slice(5);if(CV_KEYS.includes(v))a[i]=v;r.cvMods=a}legSave(d)}}
// (Matt, 12 Dec 2026: "Level 9 now also gets a cash injection of $100k.") In place of the brand trait points that went with company
// brands. Paid once from the Compact's treasury (credits move, so the ledger stays exact); what it can't pay yet is owed and paid
// as soon as it can. A pilot already past level 9 is paid too.
function legpCash(P,quiet){if(!P||!S||S.unb||S.training||NET.cl||!P.px)return;let l=0;try{l=legLvOf(P)}catch(e){return}if(l<9)return;if(P!==S.player&&!(S.pilots&&Object.values(S.pilots).includes(P)))return;
  if(P.legCash==null)P.legCash=LEGP.cash9;if(!(P.legCash>0))return;const got=payTo(P,'neutral',P.legCash);if(got<=0)return;P.legCash-=got;
  if(!quiet)try{keyFeed(pkeyOf(P),`✦ Legend level 9: ${fmt(got)} cr from the Freeport Compact${P.legCash>0?` (${fmt(P.legCash)} cr still to come)`:''}.`,'good')}catch(e){}}
{const o=legpRate;legpRate=function(P,quiet){const r=o.apply(this,arguments);try{legpCash(P,quiet)}catch(e){console.error(e)}return r}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&S.T>=(S.legCashT||0)){S.legCashT=S.T+60;for(const P of allPilots())legpCash(P)}}catch(e){console.error(e)}return r},'1014_legperks');
