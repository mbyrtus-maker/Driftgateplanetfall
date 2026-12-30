//@src persist/2165_jobtwice.js
// ==== one job for one deposit (Matt, 30 Dec 2026; persistent test copy only). PLANETFALL_DESIGN.md, "Rig jobs find a pilot, and one job for
// one deposit". Two Build a rig jobs could be posted for the same well: the second pilot flew out to find a rig standing there. Now a
// target one of your posted jobs already has is not offered or accepted again, and an open job whose target is gone or already has a job
// under way is withdrawn, with no fee.
const JTW={kinds:['rig','claim','beacon','limpet'],wreck:900};
const jtwBusy=(k,t,pid,not)=>pjList().some(j=>j!==not&&j.kind===k&&j.item===t&&j.state!=='done'&&j.pid===pid);
for(const k of JTW.kinds){const K=PAK[k],o=K.opts;K.opts=function(R,P){const L=o.apply(this,arguments),pid=P?pkeyOf(P):null;return L.filter(x=>!jtwBusy(k,x.t,pid,null))}}
// a wreck about to go is no job: the pilot signs on after 3 minutes or so and has to fly there
{const o=PAK.salvage.opts;PAK.salvage.opts=function(){return o.apply(this,arguments).filter(x=>{const[sid,id]=x.t.split('~'),w=(S.sectors[sid].wrecks||[]).find(w=>String(w.id)===id);return w&&w.until-S.T>JTW.wreck})}}
PAK.salvage.none='No wreck within 5 jumps will last long enough.';
PAK.rig.none='No found deposit within 6 jumps is free: each has a rig or a job of yours. Post a Prospect job to find more.';
function jtwGone(j){if(j.kind==='rig'){const[sid,i]=j.item.split('~'),s=PLANETS[sid]&&prSites(sid)[+i];if(!s||s.rig)return'that deposit has a rig already'}
  const L=pjList(),n=L.indexOf(j);return L.some((x,i)=>x!==j&&x.kind===j.kind&&x.item===j.item&&x.pid===j.pid&&(x.state==='taken'||x.state==='open'&&i<n))?'another of your jobs is for the same place':''}
{const o=pjTick;pjTick=function(){try{if(!NET.cl&&S&&!S.unb)for(const j of pjList()){if(j.state!=='open'||!JTW.kinds.includes(j.kind))continue;const why=jtwGone(j);if(!why)continue;
    j.state='done';j.msg='withdrawn: '+why;keyFeed(j.pid,`📋 ${pjTitle(j)}: withdrawn, ${why}. No fee.`,'info')}}catch(e){console.error(e)}return o.apply(this,arguments)}}
