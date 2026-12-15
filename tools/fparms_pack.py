#!/usr/bin/env python3
# First-person arms: packs the CC0 "WRAD ARMS" model by wriks (tools/kits/wrad_arms/arms.glb) for the persistent test copy.
#   python3 -I tools/fparms_pack.py            writes src/persist/1715_fparmdata.js (mesh, skeleton, three sleeve textures)
#   python3 -I tools/fparms_pack.py --sheet D  also writes the textures and a rest-pose check render as PNGs into folder D
# The mesh: 872 vertices, 50 joints (two arms; fingers, forearm twist bones, a grip socket in each hand). It is turned into the
# game's eye frame (x to the left, y up, z ahead; the .r arm at -x) and into metres (0.1 of the model's units).
# The textures: the model's bare-skin albedo is repainted as a suit sleeve and glove per armour look (std, ghost, gw), the
# colours of 932_fparms.js (FPA.pal), 931_suitart.js (SGA) and 835_gateart.js (GA). The original's shading (wrinkles, knuckles,
# tendons) is kept as light and dark; where each colour goes is worked out from the mesh itself: every triangle is drawn into
# the texture's own space carrying its place on the arm (how far along the forearm, which way round it, which finger joint).
# The "WRIKS" signature in the atlas corner lies outside every triangle, so it is painted over with the rest of the padding.
import base64,io,json,os,struct,sys
import numpy as np
from PIL import Image,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(HERE,'kits','wrad_arms','arms.glb')
OUT=os.path.join(HERE,'..','src','persist','1715_fparmdata.js')
TS=512
SC=0.1
# how far the suit stands off the model's skin (m): sleeve, cuff, glove
SLEEVE,CUFF,GLOVE=.014,.015,.004
# ---------------------------------------------------------------- the model
d=open(SRC,'rb').read()
l=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+l]);BIN=d[20+l+8:]
def acc(i):
    a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']]
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];dt={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
    r=np.frombuffer(BIN,dtype=dt,count=a['count']*n,offset=bv.get('byteOffset',0)+a.get('byteOffset',0))
    return r.reshape(a['count'],n) if n>1 else r
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mq(m):
    t=m[0,0]+m[1,1]+m[2,2]
    if t>0:s=np.sqrt(t+1)*2;q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,.25*s]
    elif m[0,0]>m[1,1] and m[0,0]>m[2,2]:s=np.sqrt(1+m[0,0]-m[1,1]-m[2,2])*2;q=[.25*s,(m[0,1]+m[1,0])/s,(m[0,2]+m[2,0])/s,(m[2,1]-m[1,2])/s]
    elif m[1,1]>m[2,2]:s=np.sqrt(1+m[1,1]-m[0,0]-m[2,2])*2;q=[(m[0,1]+m[1,0])/s,.25*s,(m[1,2]+m[2,1])/s,(m[0,2]-m[2,0])/s]
    else:s=np.sqrt(1+m[2,2]-m[0,0]-m[1,1])*2;q=[(m[0,2]+m[2,0])/s,(m[1,2]+m[2,1])/s,.25*s,(m[1,0]-m[0,1])/s]
    q=np.array(q);return q/np.linalg.norm(q)
N=j['nodes'];par={}
for i,n in enumerate(N):
    for c in n.get('children',[]):par[c]=i
def loc(i):
    n=N[i];M=np.eye(4);M[:3,:3]=qm(n.get('rotation',[0,0,0,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
def wm(i):return (wm(par[i]) if i in par else np.eye(4))@loc(i)
sk=j['skins'][0];JN=sk['joints'];names=[N[i]['name'] for i in JN]
prim=j['meshes'][0]['primitives'][0]['attributes']
P=acc(prim['POSITION']).astype(np.float64);NR=acc(prim['NORMAL']).astype(np.float64);UV=acc(prim['TEXCOORD_0']).astype(np.float64)
JI=acc(prim['JOINTS_0']).astype(int);WT=acc(prim['WEIGHTS_0']).astype(np.float64);IDX=acc(j['meshes'][0]['primitives'][0]['indices']).astype(int).reshape(-1,3)
WT=WT/WT.sum(1,keepdims=True)
Wd=np.array([wm(i) for i in JN])
def jid(n):return names.index(n)
def nrm(v):return v/np.linalg.norm(v)
# the game's eye frame: half a turn about y (a true rotation), then metres
C=np.diag([-1.,1.,-1.])
def hand_axes(s):
    Wr=Wd[jid('wrist.'+s)];wp=Wr[:3,3];kn=[Wd[jid('finger_%s1.%s'%(f,s))][:3,3] for f in('index','middle','ring','pinky')]
    F=nrm(np.mean(kn,0)-wp);T=kn[0]-kn[3];T=nrm(T-F*np.dot(T,F));Nn=np.cross(F,T);so=Wd[jid('socket.'+s)][:3,3]-wp
    if np.dot(Nn,so-F*np.dot(so,F))<0:Nn=-Nn
    return wp,F,Nn,T
def packdata():
    bones=[]
    for k,n in enumerate(names):
        if n in('root','head') or n.startswith('wrist_ik') or n.startswith('arm_target'):continue
        bones.append(k)
    remap={k:i for i,k in enumerate(bones)}
    # every weighted joint must be kept
    assert all(k in remap for k in np.unique(JI[WT>0]))
    J2=np.vectorize(lambda k:remap.get(k,0))(JI)
    B=[]
    for k in bones:
        ni=JN[k];p=par.get(ni);pk=remap.get(JN.index(p),-1) if p in JN else -1
        R=C@Wd[k][:3,:3];t=C@Wd[k][:3,3]*SC
        B.append({'n':names[k].replace('finger_','').replace('forearm.Twist','twist'),'p':pk,'q':[round(float(x),5) for x in mq(R)],'t':[round(float(x),5) for x in t]})
    H={}
    for s in 'rl':
        wp,F,Nn,T=hand_axes(s);Rw=Wd[jid('wrist.'+s)][:3,:3]
        # in the wrist's own frame: fingers' way, the palm's facing, the thumb's side; and each finger joint's curl axis
        H[s]={'f':[round(float(x),4) for x in Rw.T@F],'n':[round(float(x),4) for x in Rw.T@Nn],'t':[round(float(x),4) for x in Rw.T@T],'ax':{}}
        for f in('thumb','index','middle','ring','pinky'):
            for q in '123':
                k=jid('finger_%s%s.%s'%(f,q,s));Rb=Wd[k][:3,:3];y=Rb[:,1]
                to=Nn if f!='thumb' else nrm(.55*Nn-.83*T)
                a=nrm(np.cross(y,to));H[s]['ax'][f+q]=[round(float(x),4) for x in Rb.T@a]
    # a suit, not bare skin: the sleeve stands off the arm (most over the forearm and upper arm, a little over the glove),
    # each vertex pushed out along the normal shared by every vertex at its place (so the texture's seams stay closed)
    key={};nsum=np.zeros_like(NR)
    for i,p in enumerate(np.round(P,3)):key.setdefault(tuple(p),[]).append(i)
    for ids in key.values():nsum[ids]=nrm(NR[ids].sum(0))
    puff=np.zeros(len(P))
    for s in 'rl':
        sel=(P[:,0]>0)==(s=='r');E=Wd[jid('forearm.'+s)][:3,3];Wr=Wd[jid('wrist.'+s)][:3,3];dv=Wr-E;u=((P-E)@dv)/(dv@dv)
        fing=np.zeros(len(P))
        for k in range(4):fing+=np.where(np.char.startswith(np.array(names)[JI[:,k]],'finger_'),WT[:,k],0)
        pf=np.where(u<.9,SLEEVE,np.where(u<1.0,CUFF,GLOVE))*(1-.6*np.clip(fing*2,0,1))
        puff=np.where(sel,pf,puff)
    Pp=P+nsum*(puff/SC)[:,None]
    Pg=(Pp@C.T)*SC;Ng=NR@C.T
    lo=Pg.min(0);hi=Pg.max(0)
    q=np.round((Pg-lo)/(hi-lo)*65535).astype('<u2')
    blob=q.tobytes()+np.clip(np.round(Ng*127),-127,127).astype('i1').tobytes()+np.round(UV*65535).astype('<u2').tobytes()+J2.astype('u1').tobytes()+np.round(WT*255).astype('u1').tobytes()+IDX.astype('<u2').tobytes()
    return {'nv':len(P),'ni':IDX.size,'lo':[round(float(x),5) for x in lo],'hi':[round(float(x),5) for x in hi],'bones':B,'hand':H,'sc':SC},blob
# ---------------------------------------------------------------- the textures
def raster(uvs,attrs,size,zbuf=None):
    """draw triangles into a size x size picture; uvs (n,3,2) in pixels, attrs (n,3,k); returns (mask, attr picture)"""
    k=attrs.shape[2];A=np.zeros((size,size,k));M=np.zeros((size,size),bool);Z=np.full((size,size),1e9)
    for t in range(len(uvs)):
        a,b,c=uvs[t];x0=int(max(0,np.floor(min(a[0],b[0],c[0]))-1));x1=int(min(size-1,np.ceil(max(a[0],b[0],c[0]))+1));y0=int(max(0,np.floor(min(a[1],b[1],c[1]))-1));y1=int(min(size-1,np.ceil(max(a[1],b[1],c[1]))+1))
        if x1<x0 or y1<y0:continue
        den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(den)<1e-12:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        w0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/den;w1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/den;w2=1-w0-w1
        e=-.02 if zbuf is None else -1e-4
        ins=(w0>=e)&(w1>=e)&(w2>=e)
        V=w0[...,None]*attrs[t,0]+w1[...,None]*attrs[t,1]+w2[...,None]*attrs[t,2]
        if zbuf is not None:
            z=w0*zbuf[t,0]+w1*zbuf[t,1]+w2*zbuf[t,2];sub=Z[y0:y1+1,x0:x1+1];ins&=z<sub;sub[ins]=z[ins]
        A[y0:y1+1,x0:x1+1][ins]=V[ins];M[y0:y1+1,x0:x1+1][ins]=True
    return M,A
def pad(img,mask,it=24):
    """spread the painted texels outward over the unpainted ones, so no seam shows the background"""
    img=img.copy();mask=mask.copy()
    for _ in range(it):
        if mask.all():break
        acc_=np.zeros_like(img);cnt=np.zeros(mask.shape)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
            sm=np.roll(np.roll(mask,dy,0),dx,1);si=np.roll(np.roll(img,dy,0),dx,1);acc_+=si*sm[...,None];cnt+=sm
        new=(~mask)&(cnt>0);img[new]=acc_[new]/cnt[new][...,None];mask|=new
    if not mask.all():img[~mask]=img[mask].mean(0)
    return img
def sstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def band(x,a,b,w=.012):return sstep(a-w,a+w,x)*(1-sstep(b-w,b+w,x))
SGA_={'K':[.055,.057,.068],'K2':[.1,.104,.12],'K3':[.16,.166,.188],'R':[1,.09,.05]}
GA_={'P':[.3,.33,.43],'D':[.07,.08,.12],'L':[.55,.85,1]}
PAL={'std':{'S':[.72,.74,.78],'S2':[.3,.32,.36],'G':[.13,.13,.16],'G2':[.2,.2,.24],'L':[.35,.9,1]},
     'ghost':{'S':SGA_['K'],'S2':SGA_['K2'],'G':SGA_['K2'],'G2':SGA_['K3'],'L':SGA_['R']},
     'gw':{'S':GA_['P'],'S2':[.13,.15,.22],'G':[.13,.15,.22],'G2':GA_['D'],'L':GA_['L']}}
def textures():
    im=j['images'][0];bv=j['bufferViews'][im['bufferView']];src=Image.open(io.BytesIO(BIN[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB').resize((TS,TS),Image.LANCZOS)
    A0=np.asarray(src).astype(np.float64)/255
    # the right arm's triangles (the left shares their place in the atlas, mirrored)
    tri=IDX[(P[IDX][:,:,0]>0).all(1)]
    uvp=UV[tri]*TS
    fing=[jid('finger_%s%s.r'%(f,q)) for f in('thumb','index','middle','ring','pinky') for q in '123']
    def wsum(ids):
        o=np.zeros(len(P))
        for k in range(4):o+=np.where(np.isin(JI[:,k],ids),WT[:,k],0)
        return o
    wF=wsum(fing);wTip=wsum([jid('finger_%s3.r'%f) for f in('thumb','index','middle','ring','pinky')]);wMid=wsum([jid('finger_%s2.r'%f) for f in('thumb','index','middle','ring','pinky')]);wHand=wsum(fing+[jid('wrist.r')]);wUp=wsum([jid('bicep.r'),jid('shoulder.r')])
    at=np.concatenate([P,np.stack([wF,wTip,wMid,wHand,wUp],1)],1)[tri]
    M,A=raster(uvp,at,TS)
    pos=A[...,:3];wF_,wTip_,wMid_,wHand_,wUp_=[A[...,3+i] for i in range(5)]
    E=Wd[jid('forearm.r')][:3,3];Wr=Wd[jid('wrist.r')][:3,3];Bp=Wd[jid('bicep.r')][:3,3];dv=nrm(Wr-E);Lf=np.linalg.norm(Wr-E);db=nrm(E-Bp);Lu=np.linalg.norm(E-Bp)
    wp,F,Nn,T=hand_axes('r')
    rel=pos-E;u=rel@dv/Lf;rad=rel-(rel@dv)[...,None]*dv;rl=np.linalg.norm(rad,axis=2)+1e-9
    # the side of the forearm the eye sees with a gun in the hands: the thumb's side (the lit seam runs along it)
    top=T-dv*np.dot(T,dv);top=nrm(top);ct=(rad@top)/rl
    ub=(pos-Bp)@db/Lu
    # on the hand: how far along the fingers' way, across toward the thumb, and out of the back
    hr=pos-wp;hf=hr@F;hb=-(hr@Nn);ht=hr@T
    # the original's shading as light and dark about its own local mean
    g=A0@np.array([.3,.59,.11]);gm=np.asarray(Image.fromarray((g*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(TS/20))).astype(np.float64)/255
    det=np.clip(g/(gm+1e-3),.55,1.4)
    out={}
    for look,Pl in PAL.items():
        S,S2,Gc,G2,Lc=[np.array(Pl[k]) for k in('S','S2','G','G2','L')]
        col=np.zeros((TS,TS,3))+S;em=np.zeros((TS,TS))
        fore=(u>-.2)&(u<1.2)
        dorsal=sstep(-.15,.05,ct)
        if look=='std':
            # the forearm plate over the back of the arm, a lit seam down its middle, a ring above the elbow
            pl=band(u,.3,.82)*dorsal;col=col+(S2-S)*pl[...,None]
            ed=band(u,.3,.82)*band(ct,-.15,-.02,.02);col=col*(1-.25*ed[...,None])
            seam=band(u,.36,.76,.006)*sstep(.9935,.9975,ct);rings=band(ub,.72,.8)
            col=col+(S2-S)*rings[...,None]
        elif look=='ghost':
            rings=sum(band(u,k,k+.028,.006) for k in(.2,.26,.32))+sum(band(u,k,k+.022,.006) for k in(.8,.84));col=col+(S2-S)*np.clip(rings,0,1)[...,None]
            pl=band(u,.36,.8)*sstep(.55,.7,ct)*.6;col=col+(S2-S)*pl[...,None]
            seam=band(u,.36,.8,.006)*sstep(.9965,.9988,ct)
        else:
            pl=band(u,.3,.82)*dorsal;col=col+(S2-S)*pl[...,None]
            seam=np.clip(band(u,.36,.76,.006)*sstep(.9945,.998,ct)+band(u,.275,.3,.004)+band(u,.82,.845,.004),0,1)
        seam=seam*fore*(wHand_<.5)
        # stitched rings round the sleeve, a seam down the inside of the arm
        st=sum(band(u,k,k+.012,.004) for k in(.08,.22,.9))*(1-np.clip(pl,0,1))+sum(band(ub,k,k+.012,.004) for k in(.3,.55))+band(ct,-1.01,-.985,.004)*band(u,.05,.85)
        col=col*(1-.22*np.clip(st,0,1)*(wHand_<.5))[...,None]
        # the cuff, then the glove: palm and fingers dark, a lighter plate on the back of the hand, knuckle caps, finger-joint bands
        cuff=band(u,.86,.975,.008)*(wF_<.3);col=col+(G2-col)*cuff[...,None]
        glove=np.clip(sstep(.955,.975,u)+wF_*4,0,1)*(wUp_<.5);col=col+(Gc+(G2-Gc)*.3-col)*glove[...,None]
        back=glove*sstep(.25,.5,hb)*band(hf,.18,.62,.03)*(wF_<.35);col=col+(G2*1.25-col)*(back*.9)[...,None]
        tip=glove*sstep(.5,.8,wTip_);col=col+(G2*1.2-col)*(tip*.6)[...,None]
        kn=glove*sstep(.2,.45,hb)*band(wF_,.25,.75,.1)*.7;col=col+(G2-col)*kn[...,None]
        # the upper arm: the sleeve, a darker pad at the elbow
        elb=band(u,-.16,.1,.03)*sstep(.1,.5,-ct);col=col+(S2-col)*(elb*.7*(1-glove))[...,None]
        # the original's light and dark: strong on the glove (knuckles, creases), softer on the hard plates
        k=.6+.6*glove
        col=col*(1+(det-1)*k)[...,None]
        if look=='gw':
            # the gate-weave: a fine diagonal weave on the sleeve
            yy,xx=np.mgrid[0:TS,0:TS];wv=.5+.5*np.sin((xx+yy)*np.pi/3)*np.sin((xx-yy)*np.pi/3);col=col*(1-.1*wv*(1-glove)*(1-pl))[...,None]
        col=col+(Lc-col)*seam[...,None];em=seam*(.7 if look=='std' else .85)
        col=pad(np.clip(col,0,1),M);emp=pad(em[...,None],M)[...,0]
        out[look]=(col,emp)
    return out,M
def png(arr,mode):
    b=io.BytesIO();Image.fromarray(arr,mode).save(b,'PNG',optimize=True);return b.getvalue()
def jpg(arr,q=90):
    b=io.BytesIO();Image.fromarray(arr,'RGB').save(b,'JPEG',quality=q,subsampling=0,optimize=True);return b.getvalue()
def main():
    meta,blob=packdata();tex,M=textures();T={}
    for look,(col,em) in tex.items():
        c8=(col*255+.5).astype(np.uint8);e8=(np.clip(em,0,1)*255+.5).astype(np.uint8)
        T[look]={'c':base64.b64encode(jpg(c8)).decode(),'e':base64.b64encode(png(e8,'L')).decode()}
        if '--sheet' in sys.argv:
            D=sys.argv[sys.argv.index('--sheet')+1];os.makedirs(D,exist_ok=True);Image.fromarray(c8,'RGB').save(os.path.join(D,'fparm_tex_%s.png'%look));Image.fromarray(e8,'L').save(os.path.join(D,'fparm_em_%s.png'%look))
    with open(OUT,'w') as f:
        f.write("// The first-person arms' model and textures, in the persistent test copy only (15 Dec 2026). GENERATED by tools/fparms_pack.py:\n// do not edit by hand, rerun it. The model is 'WRAD ARMS' by wriks: https://wriks.motorcycles (CC0 1.0 Universal; the kit, its\n// README and licence are in tools/kits/wrad_arms/). FPRD.meta: vertex and index counts, the box the positions are packed in,\n// the bones (name, parent, rest turn and place in the eye's frame, metres) and each hand's own axes; FPRD.bin (base64): positions\n// (3 x uint16 in the box), normals (3 x int8), texture coordinates (2 x uint16), joints (4 x uint8), weights (4 x uint8),\n// indices (uint16). FPRD.tex: per armour look a colour picture (JPEG) and its lit-seam mask (PNG), both base64.\n// Used by 1718_fparms.js.\n")
        f.write('const FPRD={meta:'+json.dumps(meta,separators=(',',':'))+",\n  bin:'"+base64.b64encode(blob).decode()+"',\n  tex:"+json.dumps(T,separators=(',',':'))+'};\n')
    print('wrote',OUT,os.path.getsize(OUT),'bytes;',meta['nv'],'verts',len(meta['bones']),'bones')
main()
