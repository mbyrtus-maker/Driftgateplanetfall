// Galaxy tracker (user, 2 Dec 2026): copper storage, treasuries, systems, capitals built and lost, and shortages, per power,
// every galaxy. Loaded with galaxyfast.js --tune; it notices a new galaxy (game time going back) and starts fresh.
(()=>{window._bd=window._bd||[];let GJS=new Map(),GAI=new Set(),JS=new Map(),T0=-1,nx=0,seen=new Map(),C=null;
 const fresh=()=>{nx=0;seen=new Map();C={built:{},lost:{},craft:{},strike:{},proj:{},jobs:{},col:{},comp:{},cl:{},gas:{},mks:{},joined:0};JS=new Map();GJS=new Map();GAI=new Set()};fresh();
 const inc=(o,k,n)=>{o[k]=(o[k]||0)+(n||1)};
 const facOf=st=>{for(const f of FAC_IDS)if(S.econ.stock[f]===st)return f;return null};
 const capT=t=>isEsc(t)?'escort':isCar(t)?'carrier':'destroyer';
 // a workshop that stopped below its stock target because an input ran out
 {const o=craftAbstract;craftAbstract=function(st,item,max,cap){const r=o.apply(this,arguments);try{const f=facOf(st);
   if(f&&(st[item]||0)<cap&&!haveIn(ITEMS[item].recipe,[st])){for(const k in ITEMS[item].recipe)if((st[k]||0)<ITEMS[item].recipe[k])inc(C.craft,f+':'+item+' needs '+k)}}catch(e){}return r}}
 // a strike that was worth sending but couldn't be fitted out
 {const o=strikeSize;strikeSize=function(f,cand,tier,role,srcs,maxN){const r=o.apply(this,arguments);try{if(!r&&FAC_IDS.includes(f)){const pl=strikePlan(f,cand,tier,role,srcs,maxN);
   if(!pl)inc(C.strike,f+':no strike within '+maxN+' wins');else{const need={};for(const c of pl)inv.addAll(need,loadout(role,tier,c));let any=0;
     for(const k in need){let h=0;for(const s of srcs)h+=(s&&s[k])||0;if(h<need[k]){inc(C.strike,f+':short of '+k);any=1}}if(!any)inc(C.strike,f+':other')}}}catch(e){}return r}}
 // ---- jobs (contracts on the board): posted, filled (gone before its deadline, or partly delivered), expired, by kind and poster
 const jkind=c=>c.car?'carrier haul':c.sup?'project supply':c.cont?'containment supply':c.blk?'blockade run':c.fac==='neutral'?'freeport order':c.fac==='player'?'player order':'faction order';
 const jobScan=()=>{const now=new Map();for(const c of S.contracts||[])now.set(c.id,c);
   for(const [id,c] of now)if(!JS.has(id)){const k=jkind(c);inc(C.jobs,k+':posted');inc(C.jobs,k+':reward',c.reward||0);JS.set(id,{k,n0:c.n0||c.n||0,n:c.n||0,until:c.until||0})}else JS.get(id).n=c.n||0;
   for(const [id,j] of JS)if(!now.has(id)){const got=j.n0-j.n;if(j.n<=0||S.T<j.until-15)inc(C.jobs,j.k+':filled');else if(got>0)inc(C.jobs,j.k+':part');else inc(C.jobs,j.k+':expired');JS.delete(id)}};
 // ---- colonies: tax paid to the owner, what each colony made (food, ore or gas, parts), and how many are short or blockaded
 {const o=coMint;coMint=function(c,n){try{inc(C.col,coSide(c.owner)+':tax',n)}catch(e){}return o.apply(this,arguments)}}
 {const o=coTick;coTick=function(c){const b={...c.store};const r=o.apply(this,arguments);try{const f=coSide(c.owner);for(const k in c.store){const d=(c.store[k]||0)-(b[k]||0);if(d>0)inc(C.col,f+':made '+k,d)}}catch(e){}return r}}
 // ---- the component ledger (user, 4 Dec 2026: "an entire ledger of all the components"): every unit of a made good (anything
 // with a recipe: wire, plate, coil, missiles, frames, cores...) going into or out of a power's stores (warehouse, fleet stores,
 // its depots' stores, its project fund), by the function that moved it (from the call stack): made, shipped, spent, bought...
 const COMP=new Set(Object.keys(ITEMS).filter(k=>ITEMS[k].recipe));let SM=new Map();
 const smRefresh=()=>{SM=new Map();for(const f of FAC_IDS){if(S.econ.stock[f])SM.set(S.econ.stock[f],f+'|warehouse');if(S.econ.fleet&&S.econ.fleet[f])SM.set(S.econ.fleet[f],f+'|fleet');const P=S.res&&S.res[f]&&S.res[f].proj;if(P&&P.fund)SM.set(P.fund,f+'|project')}
   for(const id in S.stations){const R=S.stations[id];if(R&&FAC_IDS.includes(R.owner)&&isDepotF(R))SM.set(dStore(R),R.owner+'|depot')}};
 const SKIP=new Set(['rec','who','ceSale','mkBuyOne','add','take','addAll','takeFrom','apply','call','eval','anonymous','<anonymous>','Object.<anonymous>','inv.add','inv.take','inv.addAll','Object.add','Object.take','Object.addAll','Array.forEach','forEach','f','o']);
 const who=()=>{const st=new Error().stack.split('\n');for(let i=2;i<st.length;i++){const m=st[i].match(/at (?:Object\.)?([\w$.<>]+) \(/);if(m&&!SKIP.has(m[1])&&!/^inv\./.test(m[1]))return m[1].replace(/^window\./,'');const a=st[i].match(/^\s*at [^\s(]*index\.html[^:]*:(\d+):\d+\)?$/);if(a)return'L'+a[1]}return'?'};   /* (4 Dec 2026) an unnamed function: its line in the game's scripts (galaxy_report.py names it) */
 const rec=(o,k,n,dir)=>{if(!(n>0)||!COMP.has(k))return;const w=SM.get(o);if(!w)return;const [f,place]=w.split('|');inc(C.comp,f+'|'+k+'|'+dir+'|'+who()+(place==='warehouse'?'':' @'+place),n)};
 {const a0=inv.add;inv.add=function(o,k,n){if(n>0&&SM.size&&COMP.has(k))rec(o,k,n,'in');return a0.apply(this,arguments)}}
 {const t0=inv.take;inv.take=function(o,k,n){const got=t0.apply(this,arguments);if(got>0&&SM.size&&COMP.has(k))rec(o,k,got,'out');return got}}
 // (4 Dec 2026) capital lives: how long each lived, and whether another capital of its side was in its system when it died
 {const ok=killFrigateToken;killFrigateToken=function(t,how){try{const k=sideNorm(t.side)+':'+capT(t);inc(C.cl,k+':n');inc(C.cl,k+':age',Math.max(0,S.T-(t._b==null?S.T:t._b)));if(frigatesIn(t.sector).some(o=>o!==t&&o.side===t.side&&o.hull>0))inc(C.cl,k+':mates')}catch(e){}return ok.apply(this,arguments)}}
 // ---- gas (user, 4 Dec 2026: "get ready to do gas"): the gas jobs (Prospect, Rig Build, Gas Delivery) by kind and band:
 // posted, taken by a pilot, done by the power itself after the wait, or gone untaken; the gas convoys (probe runs, rig kits,
 // rig output) sent and arrived; gas into and out of each power's warehouse; and per snapshot (below) the bands each power
 // knows, its rigs by band, its gas stock and the gas built into its parts, and its fleet tier
 const gbn=b=>['upper','middle','deep'][b]||'b'+b;
 const gjScan=()=>{if(typeof gjAll!=='function')return;const now=new Map();for(const j of gjAll())now.set(j.id,j);
   for(const [id,j] of now){const k=(j.k||'?')+':'+gbn(j.b!=null?j.b:(prSiteOf(prRig(j.rig)||{})||{}).b);if(!GJS.has(id)){inc(C.gas,j.f+'|job|'+k+'|posted');GJS.set(id,{k,f:j.f,tk:0})}const g=GJS.get(id);if(j.taker&&!g.tk){g.tk=1;inc(C.gas,j.f+'|job|'+k+'|pilot')}}
   for(const [id,g] of GJS)if(!now.has(id)){if(GAI.has(id))inc(C.gas,g.f+'|job|'+g.k+'|ai');else if(!g.tk)inc(C.gas,g.f+'|job|'+g.k+'|gone');GJS.delete(id)}};
 if(typeof gjAiTakeOver==='function'){const o=gjAiTakeOver;gjAiTakeOver=function(j){try{GAI.add(j.id)}catch(e){}return o.apply(this,arguments)}}
 const GCV={'gpr':'probe run','rbj':'rig kit','rig':'rig output','rkit':'rig supplies','rb':'rig kit (upper band)'};
 {const o=haulSend;haulSend=function(f,a,b,load,key){const t=o.apply(this,arguments);try{const p=String(key||'').split(':')[0];if(t&&GCV[p]&&FAC_IDS.includes(f))inc(C.gas,f+'|cv|'+GCV[p]+'|sent')}catch(e){}return t}}
 {const o=haulArrive;haulArrive=function(t){try{const p=String(t&&t.key||'').split(':')[0];if(GCV[p]&&FAC_IDS.includes(t.side)){inc(C.gas,t.side+'|cv|'+GCV[p]+'|arrived');let g=0;for(const k of GASES)g+=(t.load&&t.load[k])||0;if(g)inc(C.gas,t.side+'|cv|'+GCV[p]+'|gas',g)}}catch(e){}return o.apply(this,arguments)}}
 {const a0=inv.add;inv.add=function(o,k,n){try{if(n>0&&GASES.includes(k)){const f=facOf(o);if(f)inc(C.gas,f+'|wh|'+k+'|in',n)}}catch(e){}return a0.apply(this,arguments)}}
 {const t0=inv.take;inv.take=function(o,k,n){const got=t0.apply(this,arguments);try{if(got>0&&GASES.includes(k)){const f=facOf(o);if(f)inc(C.gas,f+'|wh|'+k+'|out',got)}}catch(e){}return got}}
 // ---- makers (user, 4 Dec 2026: "research freeport makers"): each failure's cause (out of cash for upkeep, or wound up at the
 // share-price floor), and sales by buyer (the function that paid: a power's refit, an AI pilot, an independent, a job...)
 if(typeof ceFail==='function'){const o=ceFail;ceFail=function(m,why){try{inc(C.mks,m+'|fail|'+(why||'cash'))}catch(e){}return o.apply(this,arguments)}}
 if(typeof ceSale==='function'){const o=ceSale;ceSale=function(m,id,n,paid){try{if(paid>0){const w=who();inc(C.mks,m+'|sale|'+w,paid);inc(C.mks,m+'|units|'+w,n||1)}}catch(e){}return o.apply(this,arguments)}}
 const os=strategicTick;strategicTick=function(){try{smRefresh()}catch(e){}const r=os.apply(this,arguments);try{
   if(S.T<T0)fresh();T0=S.T;jobScan();try{gjScan()}catch(e){}
   const now=new Map();for(const t of S.frigates||[])if(t.hull>0){now.set(t.id,t);if(t._b==null)t._b=S.T}
   for(const [id,t] of now)if(!seen.has(id))inc(C.built,sideNorm(t.side)+':'+capT(t));
   for(const [id,t] of seen)if(!now.has(id))inc(C.lost,sideNorm(t.side)+':'+capT(t));
   seen=now;
   if(S.T>=nx){nx=S.T+1800;const cc=controlCounts(),P={};
     for(const f of FAC_IDS){const st=S.econ.stock[f]||{},fl=(S.econ.fleet||{})[f]||{};let sh=null;try{sh=resShortRaw(f)}catch(e){}
       if(sh)for(const k in sh)inc(C.proj,f+':'+k);
       let pj=null;try{const R=resOf(f).proj;if(R)pj=[R.k,+resProg(R).toFixed(2)]}catch(e){}
       P[f]={cu:Math.round((st.cu||0)+(fl.cu||0)),wire:Math.round((st.wire||0)+(fl.wire||0)),cr:Math.round(S.econ.treasury[f]||0),sys:cc[f]||0,
         caps:(S.frigates||[]).filter(t=>t.hull>0&&t.side===f).length,proj:pj};
       try{const kb=[0,0,0],rb=[0,0,0];for(const sid in S.pres||{})for(const x of S.pres[sid])if(x.m&&x.kn&&x.kn[f])kb[x.b]=1;for(const R of S.rigs||[]){const x=prSiteOf(R);if(R.owner===f&&x&&x.m)rb[x.b]++}
         const v=invVec(st);let loose=0,built=0;for(const g of GASES){loose+=st[g]||0;built+=v[g]||0}P[f].gas={kb,rb,loose:Math.round(loose),inParts:Math.round(built-loose),tier:factionTier(f)}}catch(e){}}
     const CL={};for(const c of S.cols||[]){const f=coSide(c.owner),x=CL[f]=CL[f]||{n:0,pop:0,st:[0,0,0,0],short:0,block:0};x.n++;x.pop+=c.pop;x.st[c.stage]++;if(c.shortT>0)x.short++;if(coBlocked(c))x.block++}
     const open={};for(const c of S.contracts||[])inc(open,jkind(c));
     // makers (user, 3 Dec 2026: the makers' check): each corporation's wallet, income, costs, margin, units sold, stock on its home
     // shelf, whether its home station is still its own, and whether it has failed
     const MK={};try{for(const m in MAKERS){const c=S.corp&&S.corp[m],R=mkAtHome(m),st=R?mkStock(R):null;let u=0;for(const x of(c&&c.sales)||[])u+=x[2];let sh=0;if(st)for(const id of(typeof MK_LINE!=='undefined'&&MK_LINE[m])||[])sh+=st[id]||0;
       MK[m]={cr:Math.round(S.econ.treasury[ceW(m)]||0),inc:Math.round((c&&c.inc)||0),cost:Math.round((c&&c.cost)||0),mar:Math.round((c&&c.mar)||0),sold:u,shelf:sh,home:!!R,dead:!!(c&&c.dead)}}}catch(e){}
     window._bd.push({k:'snap',T:S.T,robbed:S.robbed||0,P,CL,open,jobs:{...C.jobs},col:{...C.col},brood:cc.brood||0,bcaps:(S.frigates||[]).filter(t=>t.hull>0&&t.side==='brood').length,joined:S.capJoin||0,
       built:{...C.built},MK,comp:{...C.comp},cl:{...C.cl},gas:{...C.gas},mks:{...C.mks},lost:{...C.lost},craft:{...C.craft},strike:{...C.strike},proj:{...C.proj}})}}catch(e){if(window._bd.length<5)window._bd.push({err:String(e)})}return r};
 return 'track'})()
