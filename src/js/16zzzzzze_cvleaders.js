//@src 16zzzzzze_cvleaders.js
// ============================================================ leaders and CEOs at the helm of corvettes (29 Nov 2026)
// The user: "CEOs and faction power leaders can helm corvettes now if they wish and their traits would want them to."
// A power's leader or a maker's CEO whose traits call for one flies a corvette of its line (the CEO's maker's home power's
// line), fitted to those traits; the rest keep the ships they flew (a Mercantile leader's freighter, a Penny-pincher's courier).
// "If they wish": each one decides once (a leader when it takes office, a CEO when the board names it), most who could do.
//  Leaders' traits:  Ambitious, Zealous: weapons + payload · Vengeful: two weapons bays · Ruthless, Opportunist: weapons + troops
//                    Scheming: intel + stealth · Industrious: prospector + cargo · Mercantile (with another such trait): cargo + tender
//  CEOs:             Premium: cargo, tender, weapons (a yacht) · Innovator: intel, prospector, stealth · Expansionist: prospector,
//                    cargo, troops · Restless: booster, weapons, intel
// A leader's corvette keeps the leader's toughness (three times the hull, as its other ships); its gunners, tender and suites
// work as any corvette's. The modules come with the office: they aren't drawn from stores, and aren't salvage when it falls.
const CVL={want:.75,lead:{Ambitious:['weapons','payload'],Zealous:['weapons','payload'],Vengeful:['weapons','weapons'],Ruthless:['weapons','troops'],Opportunist:['troops','intel'],
    Scheming:['intel','stealth'],Industrious:['prospector','cargo'],Mercantile:['cargo','tender']},
  ceo:{Premium:['cargo','tender','weapons'],Innovator:['intel','prospector','stealth'],Expansionist:['prospector','cargo','troops'],Restless:['booster','weapons','intel']}};
function cvlFit(L){const out=[];for(const k of L.flat()){if(out.length>=3)break;if(CVF.one.has(k)&&out.includes(k))continue;out.push(k)}while(out.length<3)out.push(out.includes('weapons')&&out.filter(x=>x==='weapons').length>1?'payload':'weapons');return out}
function cvlHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296}
// a leader's choice: traits that want a corvette (Mercantile only alongside another), decided once per leader
function cvlLeader(f){const L=leaderOf(f);if(!L)return null;const key=L.name+'|'+L.traits.join(',');if(L.cvK!==key){L.cvK=key;const T=L.traits.filter(t=>CVL.lead[t]),real=T.filter(t=>t!=='Mercantile');
    L.cv=real.length&&cvlHash(key)<CVL.want?cvlFit(T.sort((a,b)=>(a==='Mercantile')-(b==='Mercantile')).map(t=>CVL.lead[t])):null}return L.cv||null}
function cvlCeo(m){const c=typeof ceOf==='function'&&ceOf(m);if(!c||c.dead)return null;const key=m+'|'+c.ceo+'|'+(c.ceoT||0);if(c.cvK!==key){c.cvK=key;c.cv=CVL.ceo[c.ceo]&&cvlHash(key)<CVL.want?CVL.ceo[c.ceo].slice():null}return c.cv||null}
// the ace-wing spawner builds the lead ship: while a leader or CEO who wants a corvette is spawned, its lead ship is one
let CVL_SPAWN=null;
{const o=aceWing;aceWing=function(A){if(CVL_SPAWN&&A&&A.id===CVL_SPAWN.id)A=Object.assign({},A,{cls:'corvette'});return o.call(this,A)}}
function cvlDress(e,fit,side){if(!e||e.cls!=='corvette')return;e.cvm=fit.slice();e.cvo=[null,null,null].map((_,i)=>fit[i]==='payload'?'msl':null);e.load=e.load||{};e.st=Object.assign({},e.st);delete e.st.cvK;e.st=cvStats(e.st,fit);cvRearm(e);e.cvs=CVI.ten.max}
{const o=leaderSpawn;leaderSpawn=function(f,w){const fit=cvlLeader(f);if(!fit)return o.apply(this,arguments);CVL_SPAWN={id:'L'+f};let r;try{r=o.apply(this,arguments)}finally{CVL_SPAWN=null}
  try{const e=leaderEnt(f);if(e){cvlDress(e,fit,f);if(w===LW)feed(`♛ ${lName(f)} has the helm of a ${FACTIONS[f].hulls.corvette} corvette (${fit.map(k=>cvMod(k)[1]).join(', ')}).`,'warn')}}catch(err){console.error(err)}return r}}
{const o=alCeoSpawn;alCeoSpawn=function(key,w){const m=key.split(':')[1],fit=cvlCeo(m);if(!fit)return o.apply(this,arguments);CVL_SPAWN={id:'CEO'+m};let r;try{r=o.apply(this,arguments)}finally{CVL_SPAWN=null}
  try{const e=alCeoEnt(key);if(e){cvlDress(e,fit,e.side);e.st.hull*=1.6;e.hull=e.st.hull}}catch(err){console.error(err)}return r}}
// the CEO's company shuttle (16zzzm_bmops.js): a corvette for a CEO who wants one
{const o=ceoLaunch;ceoLaunch=function(m){const t=o.apply(this,arguments);try{const fit=t&&cvlCeo(m);if(fit){t.cls='corvette';t.cvm=fit.slice()}}catch(e){}return t}}
{const o=worldUpdate;worldUpdate=function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&W&&(W.cvlT=(W.cvlT||0)-dt)<=0){W.cvlT=1;for(const e of W.ents){if(e.cls!=='corvette'||e.cvm||!e.alive||typeof e.home!=='string'||!e.home.startsWith('trader:'))continue;const id=+e.home.split(':')[1],t=(S.traders||[]).find(x=>x.id===id);if(t&&t.cvm)cvlDress(e,t.cvm,e.side)}}}catch(err){}return r}}
