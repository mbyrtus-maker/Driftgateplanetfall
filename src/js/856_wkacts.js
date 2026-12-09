// ============================================================ The storyline's on-foot steps, mapped to where a pilot first meets them (the user, 9 Dec 2026)
// "Walk-around missions that move the galaxy", stage 6 (the user chose "Yes, as in the doc": the act map in the design doc,
// https://claude.ai/artifact/Fq7zAB4QdV5RAVDr4B4kLu). Acts I to III teach looking and walking, Act IV the boarding and stealth tools
// (the corvette and its troop bay arrive there), Act V hidden work for powers and brokers, Act VI what is about colonies, Act VII the
// bosses themselves. Moved: v_dealer → III; v_decks, v_safe, v_lock, v_case → IV; v_colsab → VI; v_assn → VII. New: i_street (I),
// ii_vendor and ii_tram (II), iii_courier (III), iv_ownwalk and iv_board (IV), v_broker (V), vi_secret (VI), vii_schemes (VII).
// A finished act stays finished (St.acts keeps it), so a moved step never reopens anyone's act. Every step's check is a tag counted
// from normal play (stEv), as the story's other steps are.
(function(){if(typeof ACTS==='undefined')return;const A=n=>ACTS.find(a=>a.n===n);
  const take=id=>{for(const a of ACTS){const i=a.steps.findIndex(s=>s[0]===id);if(i>=0)return a.steps.splice(i,1)[0]}return null};
  const put=(n,st)=>{const a=A(n);if(a&&st&&!a.steps.some(s=>s[0]===st[0]))a.steps.push(st)};
  for(const[id,n]of[['v_dealer',3],['v_decks',4],['v_safe',4],['v_lock',4],['v_case',4],['v_colsab',6],['v_assn',7]])put(n,take(id));
  put(1,['i_street','Take a hotel room at a colony, then hit the street',400,P=>stCt(P,'street')>=1]);
  put(2,['ii_vendor','Buy on-foot gear from a gunsmith or an outfitter',400,P=>stCt(P,'ok:vdbuy')>=1]);
  {const r=A(2)&&A(2).ready.find(x=>/^Have [0-9,]+ cr/.test(x[0]));if(r&&!/on-foot gear/.test(r[0])){const n=(r[2]||2500)+1500;r[0]=`Have ${fmt(n)} cr (${/\((.*)\)/.test(r[0])?r[0].replace(/^.*\((.*)\).*$/,'$1').replace(/, and /,', ')+',':r[0].replace(/^Have /,'')+','} and about 1,500 for on-foot gear)`;r[1]=P=>P.credits>=n;r[2]=n}}
  put(2,['ii_tram','Walk a colony and ride its tram to another district',400,P=>stCt(P,'tram')>=1]);
  put(3,['iii_courier','Carry a sealed packet in person: a courier assignment, delivered',600,P=>stCt(P,'ok:wkgive')>=1]);
  put(4,['iv_ownwalk','Walk your own Depot and use its quick list to reach a screen',400,P=>stCt(P,'ownqm')>=1]);
  put(4,['iv_board','Board a ship or base and take it: from your corvette\'s troop bay, or with your companies',1000,P=>stCt(P,'bdwin')>=1]);
  put(5,['v_broker','Do hidden work for a broker, for someone who never gives their name, and get paid',900,P=>stCt(P,'brokerdone')>=1]);
  put(6,['vi_secret','Learn a boss\'s secret: a trusted contact, a copy of their schemes, or the right rumour',900,P=>stCt(P,'seclearn')>=1]);
  put(7,['vii_schemes','Steal a boss\'s schemes from an archive and sell them to a rival they name',1200,P=>stCt(P,'schsold')>=1]);
})();
// the tags
{const o=htStreet;htStreet=function(){const r=o.apply(this,arguments);try{stEv(S.player,'street')}catch(e){}return r}}
{const o=lrUseS;lrUseS=function(s){try{if(s&&s.tram)stEv(S.player,'tram')}catch(e){}return o.apply(this,arguments)}}
{const o=lrFastGo;lrFastGo=function(i){try{const H=LR,P=S.player;if(H&&H.R&&H.R.owner==='player'&&drRole(H.R,P)==='owner'&&lrFastList(H)[i])stEv(P,'ownqm')}catch(e){}return o.apply(this,arguments)}}
{const o=bdBoardDone;bdBoardDone=function(o2){const X=W&&W.bdOn,fresh=X&&!X.fin;const r=o.apply(this,arguments);try{if(fresh&&o2&&o2.res==='win')stEv(S.player,'bdwin')}catch(e){}return r}}
{const o=wkSettle;wkSettle=function(P,a,how){const r=o.apply(this,arguments);try{if(a.boss)stEv(P,'brokerdone')}catch(e){}return r}}
{const o=hsSell;hsSell=function(P,g,i){const x=(P.hsData||[])[i];const r=o.apply(this,arguments);try{if(x&&x.k==='intel'&&x.sch&&String(r).startsWith('✓'))stEv(P,'schsold')}catch(e){}return r}}
{const o=scDealerSell;scDealerSell=function(arg){const P=S.player,x=(P.hsData||[])[+String(arg).split('|~|')[1]];const r=o.apply(this,arguments);try{if(x&&x.k==='intel'&&x.sch&&String(r).startsWith('✓'))stEv(P,'schsold')}catch(e){}return r}}
