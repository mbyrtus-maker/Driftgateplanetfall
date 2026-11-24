(()=>{
// goods-flow tracer: wraps every store in a Proxy tagged with its system, records each change with a call signature
const A=window.__AUD={g:{},on:true};
const SKIP=/^(add|take|addAll|takeFrom|set|invMove|invTake|invPut|inv\.|Object\.|Proxy|tr|<anonymous>|eval|ev)$/;
function sig(){const st=(new Error().stack||'').split('\n').slice(3);const out=[];let first='';for(const l of st){const m=l.match(/at (?:Object\.|Array\.)?([\w$.]+) \(.*:(\d+):\d+\)/);const n=m?m[1]:'?';if(SKIP.test(n)||n.startsWith('inv.')||n==='Object.set')continue;if(!first&&m)first=':'+m[2];if(out[out.length-1]===n)continue;out.push(n);if(out.length>=4)break}return out.join('<')+first}
function wrap(o,loc,kind){if(!o||typeof o!=='object')return o;if(o.__aud)return o;return new Proxy(o,{get(t,k){if(k==='__aud')return true;if(k==='__loc')return loc;return t[k]},
  set(t,k,v){const a=+t[k]||0,b=+v||0;t[k]=v;if(A.on&&ITEMS[k]&&a!==b){const s=sig();const g=A.g[s]=A.g[s]||{};const key=k+'|'+kind+'|'+loc;g[key]=(g[key]||0)+(b-a)}return true},
  deleteProperty(t,k){const a=+t[k]||0;delete t[k];if(A.on&&ITEMS[k]&&a){const s=sig();const g=A.g[s]=A.g[s]||{};const key=k+'|'+kind+'|'+loc;g[key]=(g[key]||0)-a}return true}})}
A.wrapAll=function(){
  const W2=(obj,key,loc,kind)=>{if(obj&&obj[key]&&typeof obj[key]==='object'&&!obj[key].__aud)obj[key]=wrap(obj[key],loc,kind)};
  for(const f in S.econ.stock)W2(S.econ.stock,f,frHomeSid(f)||('?'+f),'wh:'+f);
  for(const id in S.stations){const R=S.stations[id];for(const k of['stock','store','ustock','gut','fort'])W2(R,k,R.sid,'st:'+R.kind)}
  for(const id in S.outposts){const O=S.outposts[id];for(const k of['stock','fort'])W2(O,k,O.sector||id,'op')}
  for(const c of S.cols||[]){W2(c,'store',c.sid,'col');W2(c,'kit',c.sid,'colkit')}
  for(const sid in S.hmk||{}){W2(S.hmk[sid],'stock',sid,'hm');W2(S.hmk[sid],'kit',sid,'hmkit')}
  for(const m in S.corp||{})W2(S.corp[m],'store',A.mkLoc(m),'mk:'+m);
  for(const R of S.rigs||[])W2(R,'silo',R.sid,'rig');
  for(const sid in S.pw||{}){const w=S.pw[sid];if(w.war)W2(w.war,'as',sid,'war')}
  for(const t of S.traders||[])W2(t,'load','ship','convoy');
  for(const k in S.mrs||{})for(const m of S.mrs[k].m)W2(m,'load','ship','miner');
  for(const k in S.gar||{})for(const m of S.gar[k].m)W2(m,'load','ship','garrison');
  W2(S.player,'cargo','ship','player');W2(S,'drift','nature','drift');
  for(const k in S.econ.fleet)W2(S.econ.fleet,k,'muster','fleet:'+k);
  for(const sid in S.bio||{}){}
};
A.mkLoc=function(m){try{return mkHomeSid(m)}catch(e){return 'mk?'}};
A.acc={};A.flush=function(){A.last={};for(const s in A.g){for(const key in A.g[s])if(key.startsWith('cu|')&&Math.abs(A.g[s][key])>0)A.last[s+'#'+key+'='+Math.round(A.g[s][key])]=1};const r=A.scan();for(const o of r){const kf=o.from.replace(/@[^+]*/g,''),kt=o.to.replace(/@.*/,'');const key=o.sig+' :: '+kf+' -> '+kt;const e=A.acc[key]=A.acc[key]||{n:0,c:0,items:{},ex:o.from+' -> '+o.to};e.n+=o.n;e.c++;for(const k in o.items)e.items[k]=(e.items[k]||0)+o.items[k]}A.g={}};
A.scan=function(){const out=[];const V=k=>{try{return baseValue(k)||1}catch(e){return 1}};const EXC=['ship','nature','muster'];
  for(const s in A.g){const g=A.g[s];const loc={};for(const key in g){const[k,kind,l]=key.split('|');const L=loc[l]=loc[l]||{kind,pos:0,neg:0,items:{},negs:{}};const v=g[key]*V(k);if(v>0){L.pos+=v;L.items[k]=(L.items[k]||0)+g[key]}else{L.neg-=v;L.negs[k]=1}L.kind=kind}
    const ls=Object.keys(loc);const shipNeg=EXC.reduce((a,x)=>a+((loc[x]&&loc[x].neg)||0),0);
    for(const l of ls){if(EXC.includes(l))continue;const L=loc[l];const net=L.pos-L.neg;if(net<=1e-6)continue;
      const others=ls.filter(x=>x!==l&&!EXC.includes(x)&&loc[x].neg>loc[x].pos&&Object.keys(L.items).some(k=>loc[x].negs[k]));let src=others.length?others.map(x=>loc[x].kind+'@'+x).join('+'):shipNeg>0?'ship/fleet':'(nothing)';
      out.push({sig:s,k:Object.keys(L.items)[0],from:src,to:L.kind+'@'+l,n:Math.round(net),items:L.items})}}
  return out};
A.report=function(){const F=A.acc;return Object.entries(F).sort((a,b)=>b[1].n-a[1].n).map(([k,v])=>k+' | '+Math.round(v.n)+' | '+Object.entries(v.items).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([a,b])=>a+':'+Math.round(b)).join(',')+' | x'+v.c+' eg '+v.ex)};
return 'ok'})()
