// ============================================================ Planetfall: colony loyalty (More planet features doc, 26 Nov 2026)
// A colony's unrest becomes loyalty, 0-100, with five states:
//   Loyal 70+ (+10% tax and output) · Content 40-70 (as before) · Restless 25-40 (strikes: no output) ·
//   Rioting 10-25 (no tax, no growth, population falls; the pads stay open, so goods and smuggling still get in) ·
//   under 10 for 30 minutes: breakaway, the colony leaves its owner and joins the Freeport Compact (owner 'neutral').
// Per hour: every need stocked +6, guards at the gate +2, each need short -5, blockaded -4. One-offs: a siege beaten off
// +10, bombardment -15 per run, a captured colony starts at 35. Anything else that used to raise unrest (creep, the hidden
// market) lowers loyalty by the same share.
// A Compact world is neutral ground (no sieges: planetwar.js already skips owner 'neutral'). Any power, or a pilot's own
// faction, courts it by delivering what it needs: favour 1 per 150 cr of supplies. At 70 favour it joins that side at 40
// loyalty. A sworn pilot's deliveries court for their power; a declared faction's for itself.
// The old rebellion path (unrest >= 0.75 starts a ground war) is replaced by the breakaway, so PW.rebU is raised out of reach.
// c.unrest is kept as the display/compat value 1 - loyalty/100 (planetwar's troop rate reads it).
const LOY={start:60,cap:35,court:40,joinFav:70,favCr:150,stock:6,guard:2,short:-5,block:-4,held:10,bomb:-15,breakAt:10,breakT:1800,
  st:[['Loyal',70,'#7ad9a7'],['Content',40,'#ece4cf'],['Restless',25,'#f0b24a'],['Rioting',10,'#ff8f6b'],['Breaking away',0,'#ff5d4f']],
  aiCourt:900,aiLoad:6};
PW.rebU=9;
function loyOf(c){if(typeof c.loy!=='number'){c.loy=clamp(Math.round(LOY.start-(c.unrest||0)*60),5,95);c._uSet=c.unrest=1-c.loy/100;c._own=c.owner}return c.loy}
function loyState(c){const v=loyOf(c);for(let i=0;i<LOY.st.length;i++)if(v>=LOY.st[i][1])return i;return 4}
function loyName(c){return LOY.st[loyState(c)][0]}
function loyAdd(c,n){loyOf(c);c.loy=clamp(c.loy+n,0,100);c._uSet=c.unrest=1-c.loy/100}
function loyGuards(c){try{return(c.crew||[]).some(m=>m.job==='guard'&&!m.laid)}catch(e){return false}}
function loyCourtSide(P){P=P||S.player;if(!P)return null;if(P.sworn&&FAC_IDS.includes(P.sworn))return P.sworn;if(P.decl)return'player';return null}
function loyJoin(c,side){const was=c.owner;c.owner=side;c._own=side;c.fav={};c.route=null;c.loy=LOY.court;c._uSet=c.unrest=1-c.loy/100;c.lowLoyT=0;
  try{const w=pwOf(c.sid);w.holder=FAC_IDS.includes(side)?side:null}catch(e){}
  const who=side==='player'?(S.player.decl?S.player.decl.name:'you'):sideName(side);
  allFeed(`⚑ ${c.name} on ${PLANETS[c.sid].name} leaves the Freeport Compact and joins ${who}.`,side==='player'?'good':'news');try{chron(`${c.name} joined ${who}.`)}catch(e){}}
function loyBreak(c){const was=c.owner;c.owner='neutral';c._own='neutral';c.fav={};c.route=null;c.loy=50;c._uSet=c.unrest=.5;c.lowLoyT=0;
  try{const w=pwOf(c.sid);w.holder=null;if(w.war){pwWithdraw(c,w.war);w.war=null}}catch(e){}
  allFeed(`⚑ ${c.name} on ${PLANETS[c.sid].name} has broken away from ${was==='player'?'you':sideName(was)} and joined the Freeport Compact.`,was==='player'?'bad':'news');try{chron(`${c.name} broke away and joined the Freeport Compact.`)}catch(e){}}
function loyFav(c,side,cr){if(!side||c.owner!=='neutral'||!(cr>0))return;c.fav=c.fav||{};c.fav[side]=Math.min(100,(c.fav[side]||0)+cr/LOY.favCr);if(c.fav[side]>=LOY.joinFav)loyJoin(c,side)}
// ---- the colony's ten seconds, with loyalty
{const o=coTick;coTick=function(c){loyOf(c);
  // owner changed since last tick (captured, or anything else): the new owner starts at 35
  if(c.owner!==c._own){if(c.owner!=='neutral'){c.loy=LOY.cap}c._own=c.owner;c._uSet=c.unrest=1-c.loy/100}
  // others nudged unrest since last tick: count it against loyalty
  const du=(c.unrest||0)-(c._uSet==null?c.unrest:c._uSet);if(Math.abs(du)>1e-6)c.loy=clamp(c.loy-du*100,0,100);
  const h=coH(),s0=loyState(c),pop0=c.pop,stage0=c.stage;
  c.unrest=s0===0?-.1:s0===1?0:2;
  o.apply(this,arguments);
  if(c.tax<0)c.tax=0;
  // restless: strikes stop output but tax still comes in
  if(s0===2){c.tax+=CO.tax*c.pop*h}
  // rioting (and worse): no tax, no growth, people leave
  if(s0>=3){c.tax=0;c.pop=Math.max(.5,Math.min(c.pop,pop0)*(1-CO.shrink*h));c.okT=0;if(c.stage>stage0)c.stage=stage0}
  // the hour's drift
  let short=0;for(const k of coNeeds(c))if((c.store[k]||0)<1)short++;
  let d=short?LOY.short*short:LOY.stock;if(loyGuards(c))d+=LOY.guard;if(coBlocked(c))d+=LOY.block;
  if(c.owner==='neutral')d=short?LOY.short*short:0;
  c.loy=clamp(c.loy+d*h,0,100);
  // breakaway
  if(c.owner!=='neutral'&&c.loy<LOY.breakAt){c.lowLoyT=(c.lowLoyT||0)+10;if(c.lowLoyT>=LOY.breakT)loyBreak(c)}else c.lowLoyT=0;
  const s1=loyState(c);if(s1!==s0&&c.owner==='player')feed(`${c.name}: ${s1>s0?'▼':'▲'} ${loyName(c)} (loyalty ${Math.round(c.loy)}).${s1===3?' Its people riot: no tax, and they are leaving.':s1===2?' Its workers strike: no output.':s1===4?' It will break away unless loyalty recovers within 30 minutes.':''}`,s1>s0?'bad':'good');
  c._uSet=c.unrest=1-c.loy/100}}
// ---- one-offs: a siege beaten off, a bombardment
{const o=pwEnd;pwEnd=function(c,w,why,kind){try{const A=w&&w.war&&w.war.att;if(A&&A!=='rebels'&&c&&!/has fallen/.test(why||''))loyAdd(c,LOY.held)}catch(e){}return o.apply(this,arguments)}}
{const o=pwBomb;pwBomb=function(c,w,by,k){const u0=c.unrest;const r=o.apply(this,arguments);try{c.unrest=u0;loyAdd(c,LOY.bomb)}catch(e){}return r}}
// ---- courting a Compact world: supplies sold to it by a pilot, or carried in by a power's convoy
{const o=coAct;coAct=function(a){const P=S.player,c=coById(P.colId),cr0=P.credits,side=loyCourtSide(P),wasN=c&&c.owner==='neutral';const r=o.apply(this,arguments);
  try{if(c&&wasN&&String(a).startsWith('sell:')){const got=P.credits-cr0;if(got>0){if(side){loyFav(c,side,got);if(c.owner==='neutral')dockErr+=` Favour with ${side==='player'?'you':sideName(side)}: ${Math.round(c.fav[side])} of ${LOY.joinFav}.`;else dockErr+=` ${c.name} has joined ${side==='player'?'you':sideName(side)}!`}else dockErr+=' (Fly for a power or declare your own faction to court this world.)'}}}catch(e){console.error(e)}return r}}
{const o=haulArrive;haulArrive=function(t){let c=null,side=null,cr=0;try{if(t&&t.court){c=coById(t.court);side=t.side;for(const k in t.load||{})cr+=(t.load[k]||0)*baseValue(k)}}catch(e){}
  const r=o.apply(this,arguments);try{if(c&&side&&cr>0)loyFav(c,side,cr)}catch(e){console.error(e)}return r}}
// the powers court Compact worlds near them when they can spare the goods
function loyAiCourt(){for(const c of S.cols||[]){if(c.owner!=='neutral')continue;c.courtT=c.courtT||{};
  for(const f of FAC_IDS){if((c.courtT[f]||0)>S.T)continue;c.courtT[f]=S.T+LOY.aiCourt*rnd(.8,1.3);const home=FAC_HOME(f),st=S.econ.stock[f];if(!home||!st||!trPath(home,c.sid)||(HOP[home][c.sid]||9)>4)continue;
    const key='court:'+c.id+':'+f;if(haulBusy(key))continue;const load=coWant(c,LOY.aiLoad,st);if(!Object.keys(load).length)continue;for(const k in load)inv.take(st,k,load[k]);
    const t=haulSend(f,home,c.sid,load,key,'aid for '+c.name);if(t){t.colId=c.id;t.court=c.id}else inv.addAll(st,load)}}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV&&!S.training)loyAiCourt()}catch(e){console.error(e)}return r}}
// ---- on the colony card: loyalty in place of unrest, and a Compact world's favour
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{const i=loyState(c),L=LOY.st[i];
  let t=`Loyalty <b style="color:${L[2]}">${Math.round(c.loy)} · ${L[0]}</b>.${i===2?' Its workers strike: no output.':i===3?' Rioting: no tax, people leaving; the pads stay open.':i===4&&c.owner!=='neutral'?` Breaking away in ${fmtT(Math.max(0,LOY.breakT-(c.lowLoyT||0)))} unless loyalty recovers.`:''}`;
  if(c.owner==='neutral'){const F=c.fav||{},L2=Object.keys(F).filter(s=>F[s]>=1).sort((a,b)=>F[b]-F[a]);t=`A Freeport Compact world: neutral ground. Supplies delivered earn favour; at ${LOY.joinFav} it joins that side.${L2.length?' Favour: '+L2.map(s=>`${esc(s==='player'?'you':sideName(s))} ${Math.round(F[s])}`).join(', ')+'.':''}`}
  h=h.replace(/Unrest \d+%\./,t)}catch(e){console.error(e)}return h}}
