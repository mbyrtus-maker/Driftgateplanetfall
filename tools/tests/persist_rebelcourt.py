# Rebel systems can be won over on the galaxy server (Matt, 26 Dec 2026; src/persist/912_overreach.js):
#  - at the server's minute (about 60.1 s) each payment to the rebels earns favour, and only the credits paid move
#  - not before OVR.rebMin, never for the power the system left, nor for a power that can't pay
#  - at OVR.joinFav the system joins the power that courted it
#   python3 tools/tests/persist_rebelcourt.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  Hh,chk=K.Hh,K.check
  r=json.loads(await Hh("""(()=>{const out={};
    // a new galaxy has no depots yet: a stand-in one beside Halcyon's core, gone again before this call returns
    const sid=NEIGH[FAC_HOME('halcyon')].find(n=>!S.stations[n]);if(!sid)return JSON.stringify({none:1});
    S.stations[sid]={sid,owner:'varkesh',kind:'depot',name:'Test Depot',hull:1,hMax:1,stock:{},fort:{},built:0};
    const T=S.econ.treasury,keep={cols:S.cols,heg:S.hegemon,own:{}};S.cols=[];S.hegemon=null;
    for(const n of NEIGH[sid]){const R=S.stations[n];if(R){keep.own[n]=R.owner;R.owner='halcyon'}}
    const R=S.stations[sid];R.owner='neutral';R.rebel={from:'varkesh',T:S.T,fav:{}};sectorOwnerReset();T.halcyon=1e6;
    const h=60.12/3600,sum=()=>FAC_IDS.reduce((a,f)=>a+T[f],T.neutral);
    ovrHour(h);out.early={...R.rebel.fav};
    R.rebel.T=S.T-OVR.rebMin-1;const h0=T.halcyon,s0=sum();ovrHour(h);out.fav=R.rebel.fav.halcyon||0;out.want=OVR.courtFav*h;out.paid=h0-T.halcyon;out.sum=sum()-s0;
    T.halcyon=5;const f0=R.rebel.fav.halcyon||0;ovrHour(h);out.broke=(R.rebel.fav.halcyon||0)-f0;
    T.halcyon=1e6;R.rebel.from='halcyon';ovrHour(h);out.old=(R.rebel.fav.halcyon||0)-f0;R.rebel.from='varkesh';
    let n=0;while(R.rebel&&n<600){ovrHour(h);n++}out.hours=n*h;out.owner=R.owner;out.rebel=!!R.rebel;
    delete S.stations[sid];for(const k in keep.own)S.stations[k].owner=keep.own[k];S.cols=keep.cols;S.hegemon=keep.heg;sectorOwnerReset();return JSON.stringify(out)})()"""))
  chk('a system to test with',not r.get('none'),r)
  if r.get('none'):return
  chk('no favour in the first two hours',not r['early'],r['early'])
  chk('a 60.12 s minute earns its favour',abs(r['fav']-r['want'])<1e-9,r)
  chk('33 cr paid, and none made or lost',r['paid']==33 and abs(r['sum'])<1e-6,r)
  chk("a power that can't pay earns none",r['broke']==0,r)
  chk('the power it left earns none',r['old']==0,r)
  chk('it joins in about 7 hours',r['owner']=='halcyon' and not r['rebel'] and 6.5<r['hours']<7.5,r)
if __name__=='__main__':pkit_run(body)
