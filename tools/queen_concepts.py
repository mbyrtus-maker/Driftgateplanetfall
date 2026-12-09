# Driftgate Planetfall: the Brood Queen, v2 concept roughs (PREVIEW ONLY; see tools/previews/queen_sheet.py concepts).
# Two rejected directions kept so the concept sheet can be redrawn beside the chosen one (queen.queen, "the Crowned Mother"):
#   brood_mother()  a small armoured head and thorax hauling a vast swollen egg-sac abdomen, the bladders a collar at the joint
#   mantle()        a broad flat manta-like mantle, the four bladders in a row across her back, a slot maw
# Roughs: less detail than the chosen design, the same organs.
import math,sys,os
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from brood import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,body,plates,_arch,carapace_role,fin,styled
from queen import bladder,womb,spitter,_ring,_bez

@styled('brood')
def brood_mother(torn=0):
    M=Mesh(81)
    # the egg-sac: thin stretched skin, the brood glowing through it between dark tergite bands
    zs=np.array([-1,-.95,-.85,-.7,-.52,-.34,-.18,-.04,.06,.12]);r=np.array([.06,.2,.36,.5,.57,.57,.5,.38,.27,.2])
    def sac(i,j,n,p):
        if n[1]>.55:return(MID if i%2 else DARK,.95)
        return(WIN,.75+.2*(j%2)) if i%2==0 and 1<i<8 else (ACC,.85+.1*(j%2))
    M.tube([[0,-.06,z] for z in zs],[(a,a*.95) for a in r],22,sac,noise=.02)
    for z in (-.78,-.6,-.42,-.25,-.1):_arch(M,z,float(np.interp(z,zs,r)),float(np.interp(z,zs,r))*.95,y0=-.06,r=.03,lift=1.05)
    # the thorax and head
    tz=[.06,.2,.34,.46,.56];tr=[.2,.23,.24,.21,.17]
    body(M,tz,tr,[a*.9 for a in tr],sides=16,segs=1,noise=.02);plates(M,tz,tr,[a*.9 for a in tr],n=4,lift=1.1)
    for a in (45,135,225,315):
        a=math.radians(a);c=(math.cos(a)*.3,math.sin(a)*.28,.13);bladder(M,c,(math.cos(a),math.sin(a),.35),.15,torn=False)
    # a split jaw: two great side mandibles round the beam throat
    M.blob([0,0,.6],.13,WIN,sub=2,squash=(1,1,.6))
    for s in (1,-1):
        M.spine([s*.15,0,.52],[s,0,.7],[-s*.25,0,1],.52,.085,LIGHT,sides=7,segs=10,joint=.5)
        M.spine([s*.1,.12,.5],[s*.6,.5,1],[0,.1,1],.3,.04,LIGHT,sides=5,segs=7)
        for k in range(6):spitter(M,[s*.24*math.cos(k*.5-1.2),.22*math.sin(k*.5-1.2)*1,.38],[s*math.cos(k*.5-1.2),math.sin(k*.5-1.2),0],r=.035)
        for k,z in enumerate((-.25,-.45,-.65,-.82)):
            rr=float(np.interp(z,zs,r));womb(M,[s*rr*.97,-.2,z],[s,-.35,0],.06)
    for x,h in ((0,.4),(.1,.3),(-.1,.3)):M.spine([x,.2,.44],[x*2,1,.1],[x*2,.8,-1],h,.04,LIGHT,sides=6,segs=7)
    for k in range(7):
        a=k/7*2*math.pi;M.spine([math.cos(a)*.08,-.06+math.sin(a)*.08,-.97],[math.cos(a)*.5,math.sin(a)*.5,-1],[math.cos(a)*.6,math.sin(a)*.6,-.5],.3,.022,ACC,segs=7)
    M.vent([0,-.06,-1.0],.05)
    return M

@styled('brood')
def mantle(torn=0):
    M=Mesh(82)
    # a broad flat body, wing-lobes of chitin drawn out to hooked tips
    zs=np.array([-.6,-.5,-.35,-.15,.05,.25,.4,.5]);rx=np.array([.08,.3,.5,.62,.6,.48,.34,.2]);ry=np.array([.04,.1,.16,.2,.2,.17,.13,.09])
    body(M,list(zs),list(rx),list(ry),sides=20,segs=1,noise=.02);plates(M,list(zs[1:7]),list(rx[1:7]),list(ry[1:7]),n=5,lift=1.06)
    for s in (1,-1):
        A=np.array([s*.5,.02,.3]);B=np.array([s*1.0,.0,-.15]);C=np.array([s*.72,.0,-.5]);D=np.array([s*.4,.02,-.45])
        M.membrane([A,B,C,D],ACC,.9);M.spine(A,[s,0,.2],(B-A),float(np.linalg.norm(B-A)),.05,LIGHT,sides=6,segs=8)
        M.spine(B,[0,0,-1],[-s*.6,0,-1],.42,.035,LIGHT,sides=5,segs=6)
        M.spine(D+[0,0,.0],[s*.4,0,-1],[s*.2,0,-1],.55,.03,ACC,segs=8)
        for k in range(6):spitter(M,[s*(.2+.085*k),.0,.42-.04*k-.012*k*k],[s*.4,.3,1],r=.035)
        for k in range(4):womb(M,[s*(.16+.11*k),-.17+.02*k,-.1-.03*k],[s*.2,-1,-.2],.055)
    for k,x in enumerate((-.39,-.13,.13,.39)):bladder(M,(x,.2-.03*abs(x)/.39,.0),(x*.5,1,0),.125,torn=False)
    # a slot maw across the leading edge
    M.blob([0,0,.5],.2,WIN,sub=2,squash=(1.3,.35,.5));M.blob([0,0,.56],.1,GLOW,sub=1,squash=(1.5,.4,.5))
    for k in range(11):
        x=(k-5)*.05
        for sy in (1,-1):M.spine([x,sy*.08,.5],[0,sy*.4,1],[0,-sy*.5,1],.14,.016,LIGHT,sides=4,segs=3)
    for x,h in ((0,.34),(.2,.24),(-.2,.24)):M.spine([x,.17,.2],[0,1,.2],[0,.6,-1],h,.035,LIGHT,sides=5,segs=6)
    for k in range(5):M.spine([(k-2)*.06,0,-.58],[(k-2)*.2,0,-1],[(k-2)*.3,.1,-1],.4+.05*(k%2),.022,ACC,segs=8)
    M.vent([0,0,-.6],.045)
    return M
