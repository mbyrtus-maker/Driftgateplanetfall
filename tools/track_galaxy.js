// Galaxy tracker (user, 2 Dec 2026): copper storage, treasuries, systems, capitals built and lost, and shortages, per power,
// every galaxy. Loaded with galaxyfast.js --tune; it notices a new galaxy (game time going back) and starts fresh.
(()=>{window._bd=window._bd||[];let T0=-1,nx=0,seen=new Map(),C=null;
 const fresh=()=>{nx=0;seen=new Map();C={built:{},lost:{},craft:{},strike:{},proj:{},joined:0}};fresh();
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
 const os=strategicTick;strategicTick=function(){const r=os.apply(this,arguments);try{
   if(S.T<T0)fresh();T0=S.T;
   const now=new Map();for(const t of S.frigates||[])if(t.hull>0)now.set(t.id,t);
   for(const [id,t] of now)if(!seen.has(id))inc(C.built,sideNorm(t.side)+':'+capT(t));
   for(const [id,t] of seen)if(!now.has(id))inc(C.lost,sideNorm(t.side)+':'+capT(t));
   seen=now;
   if(S.T>=nx){nx=S.T+1800;const cc=controlCounts(),P={};
     for(const f of FAC_IDS){const st=S.econ.stock[f]||{},fl=(S.econ.fleet||{})[f]||{};let sh=null;try{sh=resShortRaw(f)}catch(e){}
       if(sh)for(const k in sh)inc(C.proj,f+':'+k);
       let pj=null;try{const R=resOf(f).proj;if(R)pj=[R.k,+resProg(R).toFixed(2)]}catch(e){}
       P[f]={cu:Math.round((st.cu||0)+(fl.cu||0)),wire:Math.round((st.wire||0)+(fl.wire||0)),cr:Math.round(S.econ.treasury[f]||0),sys:cc[f]||0,
         caps:(S.frigates||[]).filter(t=>t.hull>0&&t.side===f).length,proj:pj}}
     _bd.push({k:'snap',T:S.T,P,brood:cc.brood||0,bcaps:(S.frigates||[]).filter(t=>t.hull>0&&t.side==='brood').length,joined:S.capJoin||0,
       built:{...C.built},lost:{...C.lost},craft:{...C.craft},strike:{...C.strike},proj:{...C.proj}})}}catch(e){if(_bd.length<5)_bd.push({err:String(e)})}return r};
 return 'track'})()
