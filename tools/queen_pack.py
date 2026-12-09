# Driftgate Planetfall: the Brood Queen's own model pack, for the PERSISTENT TEST COPY only (9 Dec 2026).
# The live game's pack (build_models.py -> models_idx.json, models_gz.b64, src/data/mdl*.html) is not touched: these models
# go into tools/queen_idx.json + tools/queen_gz.b64 and into src/persist/924_queenmdl.js (index and gzip base64 as string
# constants, plus the loader that joins them onto the game's pack once it has loaded). Only tools/build.py --persist reads it.
#   python3 tools/queen_pack.py          (about 3 minutes; then python3 tools/build.py --persist)
#   QPACK_JS=1 python3 tools/queen_pack.py   (only rewrite the .js from the pack on disk, e.g. after changing the loader below)
#   QPACK=tools/queen python3 tools/mdlcheck.py b_queen b_queen_t4 b_chrysalis
# Same binary layout and index fields as build_models.py's pack(): per model n triangles as Int16 positions (n*18 bytes,
# x32767, longest half-extent = 1, centred on its box), n role bytes, n shade bytes (x100), each model starting on a
# 4-byte boundary; index 'o','n','k','s','e','ex','g','tp','top','sub' (and 'c','h' for a base). build_models.py cannot be
# imported (it builds and writes the live pack as it loads), so its steps are repeated here for these models only.
#   b_queen            the Queen whole            ship (GLOW_N 0, like every Brood hull: her glow is her sacs and vents)
#   b_queen_t1..t4     her bladders torn 1 to 4   ship; packed on b_queen's centre and half-size so the hulls swap in place
#   b_chrysalis        the pod she hatches from   base ('c','h' kept; 's' 170, the world half-size of a level 5 Station)
# 'sub' (organ points, normalised like SUBS['b_hive']): bladder x4 (in tearing order), maw, pd x12 (the girdle's spitter
# tips), bay x8 (the wombs' mouths, +x side then -x), eng x3 (the drive pores).
import sys,os,json,base64,gzip,math
R_=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R_)
import numpy as np
import brood as _BRD, queen as Q
from mdlcheck import zlift
LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN=0,1,2,3,4,5,6
CHRYS_FIT=170
MODELS=[('b_queen','ship',lambda:Q.queen(0).out()),*[('b_queen_t%d'%k,'ship',(lambda k:lambda:Q.queen(k).out())(k)) for k in (1,2,3,4)],('b_chrysalis','base',lambda:Q.chrysalis().out())]
r3=lambda v:[round(float(x),3) for x in v]
def pack():
    idx={};blob=bytearray();frame=None
    for name,kind,fn in MODELS:
        _BRD.LAST=None;_BRD.Mesh.AUTOSEAT=(kind=='ship');_BRD.Mesh.SEATLOG=[] if os.environ.get('DG_SEATLOG') else None
        P,N,R=fn();_BRD.Mesh.AUTOSEAT=False
        if _BRD.Mesh.SEATLOG:print(name,'seat log:',*_BRD.Mesh.SEATLOG,sep='\n   ')
        P=np.array(P,dtype=float).reshape(-1,3,3);meta=_BRD.LAST or {}
        allp=P.reshape(-1,3);lo,hi=allp.min(0),allp.max(0);c=(lo+hi)/2;half=max(hi-lo)/2
        if name=='b_queen':frame=(c,half)
        elif name.startswith('b_queen_t'):
            # the torn hulls stand exactly where the whole one does
            c0,h0=frame;over=float(np.abs((allp-c0)/h0).max())
            assert over<1.0005,(name,'reaches outside the whole Queen\'s box',over)
            c,half=c0,h0
        P=(P-c)/half
        tris=[];roles=[];shades=[]
        for k,t in enumerate(P):
            n=np.cross(t[1]-t[0],t[2]-t[0]);l=np.linalg.norm(n)
            if l<1e-9:continue
            r,sh=R[k];tris.append(t);roles.append(r);shades.append(sh)
        T=np.array(tris);T,zl=zlift(T,roles,shades);T,zl2=zlift(T,roles,shades);zl+=zl2
        q=np.clip(np.round(T*32767),-32767,32767).astype('<i2');zlo=float(T[:,:,2].min())
        eng=[];ex=0
        if kind=='ship':
            if meta.get('eng'):eng=[r3((np.array(p,float)-c)/half)+[round(float(max(.04,min(.2,.507*r/half+.03))),3)] for p,r,_ in meta['eng']];ex=1
            else:eng=[[0,0,round(zlo,3),.1]]
        NORM=lambda L:[r3((np.array(p[0],float)-c)/half) for p in L]
        sb={}
        if kind=='ship':
            QP=Q.QUEEN_PARTS;sb={'bladder':[r3((np.array(p)-c)/half) for p in QP['bladder']],'maw':[r3((np.array(QP['maw'])-c)/half)],'pd':[r3((np.array(p)-c)/half) for p in QP['pd']],'bay':[r3((np.array(p)-c)/half) for p in QP['bay']],'eng':[e[:3] for e in eng] if ex else []}
        while len(blob)%4:blob+=b'\0'
        off=len(blob);blob+=q.tobytes();blob+=bytes(roles);blob+=bytes(int(np.clip(s*100,0,255)) for s in shades)
        idx[name]={**({'c':[round(float(x),4) for x in c],'h':round(float(half),4)} if kind=='base' else {}),'o':off,'n':len(T),'k':kind,'s':CHRYS_FIT if kind=='base' else 1,'e':eng,**({'ex':1} if ex else {}),**({'g':NORM(meta['gun'])} if kind=='ship' and meta.get('gun') else {}),'tp':[],'top':round(float(T[:,:,1].max()),3),**({'sub':sb} if sb else {})}
        print(name.ljust(12),kind,len(T),'tris',('eng %d'%len(eng)) if eng else '',('lifted %d'%zl) if zl else '')
    return idx,bytes(blob)
LOADER=r'''// The loader: unpack the Queen's pack at once, wait for the game's own pack (MDL.ready, 12_render.js), then join the two: the
// buffer goes after the game's (on a 4-byte boundary) and each model's offset moves by that much, so mdlHas, mdlTris and
// every other reader of MDL.i and MDL.b finds these names like any other model. QMDL.ready tells a test when it is done.
const QMDL={ready:false,err:null,names:[]};
function qmdlJoin(idx,buf){const a=new Uint8Array(MDL.b),base=(a.length+3)&~3,u=new Uint8Array(base+buf.byteLength);u.set(a,0);u.set(new Uint8Array(buf),base);
  for(const k in idx){if(MDL.i[k])continue;const m=idx[k];m.o+=base;MDL.i[k]=m;QMDL.names.push(k)}
  MDL.b=u.buffer;QMDL.ready=true}
(async()=>{try{if(typeof DecompressionStream==='undefined'||typeof atob==='undefined'||typeof document==='undefined'||!document.getElementById('mdlbin'))return;
  const idx=JSON.parse(QMDL_IDX),bin=atob(QMDL_GZ),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const buf=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  let n=0;const go=()=>{try{if(MDL.ready)qmdlJoin(idx,buf);else if(n++<1200)setTimeout(go,50)}catch(e){QMDL.err=String(e);console.warn('queen model pack unavailable',e)}};go()
  }catch(e){QMDL.err=String(e);console.warn('queen model pack unavailable',e)}})();
'''
if __name__=='__main__':
    if os.environ.get('QPACK_JS'):
        # only rewrite the persist source file from the pack already on disk (the meshes take about three minutes to grow)
        ij=open(R_+'/queen_idx.json').read();b64=open(R_+'/queen_gz.b64').read();gz=base64.b64decode(b64);blob=gzip.decompress(gz)
    else:
        idx,blob=pack();gz=gzip.compress(blob,9,mtime=0);b64=base64.b64encode(gz).decode();ij=json.dumps(idx,separators=(',',':'))
        open(R_+'/queen_idx.json','w').write(ij);open(R_+'/queen_gz.b64','w').write(b64)
    assert "'" not in ij and '\\' not in ij
    js=('//@src persist/924_queenmdl.js\n'
        '// The Brood Queen\'s models, in the persistent test copy only (9 Dec 2026): b_queen (whole), b_queen_t1..t4 (her bladders\n'
        '// torn 1 to 4) and b_chrysalis, from tools/queen.py. GENERATED by tools/queen_pack.py: do not edit by hand, rerun it.\n'
        '// The live game\'s model pack (src/data/mdlidx.html, mdlbin.html) does not hold them. Nothing here spawns her: this only\n'
        '// makes the models known to the renderer. QMDL_IDX is the index (the fields of the main pack\'s), QMDL_GZ the triangles\n'
        '// (gzip, base64), in the main pack\'s layout.\n'
        "const QMDL_IDX='"+ij+"';\n"
        "const QMDL_GZ='"+b64+"';\n"+LOADER)
    open(os.path.join(R_,'..','src','persist','924_queenmdl.js'),'w',newline='').write(js)
    print('total',len(blob)//1024,'KB raw',len(gz)//1024,'KB gz',len(b64)//1024,'KB b64; wrote tools/queen_idx.json, tools/queen_gz.b64, src/persist/924_queenmdl.js (%d KB)'%(len(js)//1024))
