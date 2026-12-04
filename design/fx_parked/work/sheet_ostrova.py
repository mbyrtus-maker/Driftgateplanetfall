import sys,math,time
from effects import *
PW,PH,SS=470,340,2;X=(1,0,0);Y=(0,1,0);Z=(0,0,1);q=math.sqrt(.5)
# name, hull name, class, rings in builder coordinates (centre, radius, in-plane axes, spans), hub fraction, hull radius for body arcs, lift
SHIPS=[('dz_mote','Mote','interceptor',[((0,0,-.32),.42,X,Y,None)],.36,.22,0),
       ('dz_wisp','Wisp','striker',[((0,0,-.25),.78,X,Z,[(-1.25,1.05),(math.pi-1.05,math.pi+1.25)])],.25,.24,.05),
       ('dz_vigil','Vigil','heavy',[((0,0,-.25),.62,(q,q,0),Z,None),((0,0,-.25),.62,(-q,q,0),Z,None)],.5,.45,0),
       ('dz_obelisk','Obelisk','bomber',[((0,0,-.2),.42,X,Y,None)],.42,.26,0)]
COLS=['A  Charge gathers: arcs crackle in the halo','B  An arc jumps to the hull and runs forward','C  It reaches the nose and bleeds off in sparks','D  Shield hit or afterburner: all of it, brighter']
def rings(M,spec):
    out=[]
    for c,R,e1,e2,sp in spec:
        c0=b2m(M,c);r=[c0,b2m(M,np.array(c)+np.array(e1)*R)-c0,b2m(M,np.array(c)+np.array(e2)*R)-c0]
        if sp:r.append(sp)
        out.append(tuple(r))
    return out
def panel(M,V,base,RG,hub,hr,lift,col,t=0.0,seed=2):
    img=base.copy();body=np.hypot(M.C[:,0],M.C[:,1])<hr;zr=RG[0][0][2];zn=M.C[body,2].max()-.04;zm=zr+(zn-zr)*.5
    if col==0:
        flares(img,V,M,'ostrova',.8)
        for i,r in enumerate(RG):ring_arcs(img,V,r,t,n=3,seed=seed+i,hub=hub,lift=lift)
    elif col==1:
        flares(img,V,M,'ostrova',.8);ring_arcs(img,V,RG[0],t,n=1,seed=seed+3,a=.7,hub=hub,lift=lift)
        hull_arc(img,V,M,zr,zm,t,seed=seed,mask=body)
    elif col==2:
        flares(img,V,M,'ostrova',.8);x,y,z=V.proj(RG[0][0])[0];blob(img,x,y,np.linalg.norm(RG[0][1])*V.k*.4,VIO,.1)
        hull_arc(img,V,M,zm-.1,zn,t,seed=seed+1,mask=body,nseg=6);hull_arc(img,V,M,zr,zm,t,seed=seed,mask=body,a=.3,head=False,width=.6)
    else:
        flares(img,V,M,'ostrova',1.7)
        # the shield lighting up where it was hit: a faint shell rim and a flash
        c=V.proj([0,0,0])[0];yy,xx=np.mgrid[0:V.H,0:V.W];d=np.hypot((xx-c[0])/(V.k*1.18),(yy-c[1])/(V.k*.8));img+=(np.exp(-((d-1)/.05)**2)*.16+np.clip(1-d,0,1)*.03)[...,None]*np.array([.6,.6,1.0])
        blob(img,c[0]-V.k*.75,c[1]-V.k*.5,26*SS,[.8,.8,1],.5)
        for i,r in enumerate(RG):ring_arcs(img,V,r,t,n=6,seed=seed+i,a=1.25,hub=hub,lift=lift)
        for k in range(3):hull_arc(img,V,M,zr if k<2 else zr-.05,zn if k!=1 else zr-.5,t,seed=seed+10+k,mask=body,a=.9,nseg=8)
    return finish(img,SS,bloom=.45)
def build():
    cells={};rl=[]
    for r,(nm,name,cls,spec,hub,hr,lift) in enumerate(SHIPS):
        t0=time.time();M=load(nm);V=fit_view(M,math.radians(-128),math.radians(22),PW,PH,SS,fill=.62,at=(.47,.5))
        base=over(space(V.W,V.H,seed=20+r),V,V.shade('ostrova'));RG=rings(M,spec)
        for c in range(4):cells[(r,c)]=panel(M,V,base,RG,hub,hr,lift,c,seed=2+r)
        rl.append((name,f'Ostrova {cls}\n{nm}, {len(M.P)} tris\n{len(spec)} halo{"s" if len(spec)>1 else ""}'));print(nm,round(time.time()-t0,1),flush=True)
    sheet('/tmp/fxmock/sheet_ostrova.png','Ostrova, High graphics: lightning in the halos, running along the body','Mockup on the game\'s packed fighter models. Small violet-white arcs crackle between each halo and the spire, then one runs along the hull; re-rolled about 8 times a second, with faint sparks.',4,4,cells,PW,PH,rl,COLS,
          foot='Stored energy leaking out. Idle: one or two arcs in the halo and a hull arc every second or two. Shield hits and afterburner raise the count and brightness for a moment. Drawing only.')
if __name__=='__main__':build()
