# Driftgate Beyond: capital ships, an escort and a carrier per faction (preview, not in the model pack yet). Second pass.
# Capital ships, not resized fighters: long layered hulls, plating, sponsons and superstructure, a raised BRIDGE with a lit
# window band (no fighter canopies), no fighter fins.
# Driftgate 1's two capitals set the working parts every design keeps (see DESIGN_NOTES "Capital ship models"):
#   escort  - forward torpedo tubes, point-defence turrets on the flanks (3 a side), a bridge, a ventral assault bay, a shield
#             generator, a main drive and auxiliaries, hull berths for docking
#   carrier - (2 Dec 2026) no flight deck: enclosed hangars with bay mouths as their doors (bayat), point-defence turrets,
#             a bridge, a shield generator, several drives
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,LENS,HEX,DIA,lens_role,hex_role
from beyond_work import finish,abox,crystal,lights,SP,STAR
from beyond_recon import dish,torpedo,SMH,smh_role
PI=math.pi

def tube(M,pts,rad,role,sh=1.0,sides=8,cap0=True,cap1=True):
    # as beyond_work.tube, but picks a frame that also works for tubes standing straight up
    p=np.array(pts,float);d=p[-1]-p[0];up=(0,0,1) if abs(d[1])>.9*(np.linalg.norm(d)+1e-12) else (0,1,0)
    M.tube(pts,rad,sides,lambda i,j,n,q:(role,sh),cap0=cap0,cap1=cap1,up=up)
def stacks(M,base,n,sp=.16,h=.3):
    # (29 Nov 2026) no longer stacks: n low heat vents set into the hull's back where the exhaust stacks stood
    from beyond_hulls import heatvent
    for k in range(n):heatvent(M,(base[0]+k*sp-(n-1)*sp/2,base[1],base[2]),w=min(.15,sp*.8),l=.26)

def deckwork(M,yt,hw,z0,z1,lifts=(),cats=(),glow=WIN):
    # (29 Nov 2026) a carrier's flight deck dressed: yt the deck's top, hw its half-width, z0..z1 its length. All of it is
    # paint and flush fittings no more than .01 proud (ships land here): edge lines and a dashed centreline, threshold
    # bars, lift outlines, catapult rails with lit shuttles, a row of edge lights.
    q=lambda x0,x1,a,b,role,sh=1.0,dy=.005:plate(M,[(x0,yt+dy,a),(x1,yt+dy,a),(x1,yt+dy,b),(x0,yt+dy,b)],.004,role,sh)
    for sx in (1,-1):q(sx*(hw-.06),sx*(hw-.04),z0+.05,z1-.05,ACC,.95)
    n=int((z1-z0)/.3)
    for k in range(n):z=z0+.12+k*(z1-z0-.2)/n;q(-.012,.012,z,z+.14,LIGHT,1.1)
    for z in (z0+.06,z1-.1):q(-hw+.1,hw-.1,z,z+.03,LIGHT,1.1)
    for x,z,w,l in lifts:
        q(x-w/2,x+w/2,z-l/2,z+l/2,DARK,.8,.004)
        for a,b,c,d in ((x-w/2,x+w/2,z-l/2,z-l/2+.016),(x-w/2,x+w/2,z+l/2-.016,z+l/2),(x-w/2,x-w/2+.016,z-l/2,z+l/2),(x+w/2-.016,x+w/2,z-l/2,z+l/2)):q(a,b,c,d,ACC,.95,.007)
    for x,a,b in cats:
        q(x-.012,x+.012,a,b,DARK,.6,.007);M.blob((x,yt+.008,b-.06),.02,glow,sub=0,squash=(1,.4,2),noise=0)
    for sx in (1,-1):
        for k in range(int((z1-z0)/.28)+1):M.blob((sx*(hw-.015),yt+.004,z0+.06+k*.28),.011,glow,sub=0,noise=0)
def pd(M,c,r=.07,role=MID,up=True):
    # a point-defence turret: a base, a dome and twin barrels pointing forward
    # (11 Nov 2026) shaped: a turntable set a little into what it stands on, a faceted two-tier housing, a mantlet and twin
    # barrels with muzzle collars (it was a drum, a squashed ball and two plain sticks). The same seat c and the same size;
    # recorded with its mount's direction so the mount check can measure its seating.
    c=np.array(c,float);s=1 if up else -1;n0=len(M.T)
    tube(M,[c-[0,s*r*.22,0],c+[0,s*r*.34,0]],[r*1.2,r*1.12],DARK,.9,8)
    tube(M,[c+[0,s*r*.34,0],c+[0,s*r*.95,0],c+[0,s*r*1.4,0]],[r*.98,r*.8,r*.3],role,1.0,6)
    box(M,(c[0],c[1]+s*r*.7,c[2]+r*.72),(r*1.15,r*.5,r*.5),DARK,sh=1.15)
    for sx in (1,-1):
        b=c+[sx*r*.33,s*r*.7,r*.9];tube(M,[b,b+[0,0,r*1.25]],[.011,.0095],DARK,1.0,5,cap0=False,cap1=False);tube(M,[b+[0,0,r*1.2],b+[0,0,r*1.5]],[.0155,.0155],MID,.8,5)
    M.part(M.pd,c,n0,(0,s,0),r)
def spots(M,pts,r=.12,y=0):
    # deck landing spots: an accent ring with a bar
    for x,z in pts:
        ring(M,(x,y+.01,z),r,.012,ACC,seg=16,sides=4,axis='y')
        plate(M,[(x-r*.7,y+.012,z-.012),(x+r*.7,y+.012,z-.012),(x+r*.7,y+.012,z+.012),(x-r*.7,y+.012,z+.012)],.004,ACC)
def mouth(M,c,w,h,d=.25,proud=0.0):
    # a hangar launch mouth: a dark recess with a lit lip. proud (7 Nov 2026): how far its face stands out from c; at 0 a mouth
    # set .01 in front of a bow face flickers against it at range
    abox(M,(c[0],c[1],c[2]-d/2+proud),(w,h,d),DARK,(1,1),.6)
    for a,b in (((-w/2,-h/2),(w/2,-h/2)),((w/2,-h/2),(w/2,h/2)),((w/2,h/2),(-w/2,h/2)),((-w/2,h/2),(-w/2,-h/2))):
        tube(M,[(c[0]+a[0],c[1]+a[1],c[2]+.01),(c[0]+b[0],c[1]+b[1],c[2]+.01)],[.012,.012],WIN,1.0,4,cap0=False,cap1=False)
def bayat(M,c):
    # (2 Dec 2026) a hangar bay's mouth at c: nothing is drawn (the game sets its glowing field door and the lit hangar there,
    # src/js/16zzzzzzzzzzzzzzzzz_bays.js); the pack's builder records the point as the model's 'bay' (tools/build_models.py)
    return None
def xloft(M,secs,role,cap0=True,cap1=True):
    # as loft, but along x: secs = [(x,[(z,y),...])]
    T=Mesh(1);loft(T,[(x,[(z,y) for z,y in pts]) for x,pts in secs],role,cap0,cap1)
    for t,r in zip(T.T,T.R):M.T.append(np.array([[p[2],p[1],p[0]] for p in t],float)[[0,2,1]]);M.R.append(r)
def shieldgen(M,c,r=.14,up=True):
    c=np.array(c,float);s=1 if up else -1;tube(M,[c-[0,s*r*.6,0],c],[r*.7,r*.6],DARK,.9,10);M.blob(tuple(c+[0,s*r*.15,0]),r,GLASS,sub=2,squash=(1,.65,1),noise=0)
    ring(M,tuple(c),r*1.1,.016,WIN,seg=18,sides=4,axis='y')
def windows(M,c,w,y,z,n=None):
    # a lit window band facing forward
    plate(M,[(c-w/2,y-.018,z),(c+w/2,y-.018,z),(c+w/2,y+.018,z),(c-w/2,y+.018,z)],.012,WIN,1.0)
def sidewin(M,x,y,z0,z1):
    plate(M,[(x,y-.015,z0),(x,y-.015,z1),(x,y+.015,z1),(x,y+.015,z0)],.01,WIN,1.0)

def bridge_halcyon(M,c,s=1.0):
    # a streamlined lens bridge pod on a pedestal, a wrap-round window band, a dish
    x,y,z=c
    loft(M,[(z-.45*s,[(a+x,b+y) for a,b in LENS(.1*s,.08*s)]),(z-.3*s,[(a+x,b+y) for a,b in LENS(.16*s,.12*s)]),(z+.1*s,[(a+x,b+y) for a,b in LENS(.15*s,.12*s)]),(z+.2*s,[(a+x,b+y) for a,b in LENS(.08*s,.07*s)])],lens_role)   # pedestal
    yb=y+.16*s
    loft(M,[(z-.3*s,[(a+x,b+yb) for a,b in LENS(.18*s,.08*s)]),(z-.15*s,[(a+x,b+yb) for a,b in LENS(.26*s,.11*s)]),(z+.2*s,[(a+x,b+yb) for a,b in LENS(.24*s,.1*s)]),(z+.33*s,[(a+x,b+yb) for a,b in LENS(.12*s,.05*s)])],lens_role)   # bridge pod
    windows(M,x,.36*s,yb+.03*s,z+.27*s)
    for sx in (1,-1):sidewin(M,x+sx*.252*s,yb+.03*s,z-.1*s,z+.18*s)
    dish(M,(x,yb+.13*s,z-.18*s),.08*s);tube(M,[(x,yb+.08*s,z-.18*s),(x,yb+.12*s,z-.18*s)],[.015,.015],LIGHT,.9,5)
def bridge_varkesh(M,c,s=1.0):
    # stepped smoothed-hex tiers, a slit window band on the top tier, a mast
    x,y,z=c
    for k,(w,h,l,dy) in enumerate(((.42,.14,.7,0),(.32,.12,.52,.13),(.22,.1,.36,.24))):
        loft(M,[(z-l/2*s,[(a+x,b+y+dy*s) for a,b in SMH(w/2*s,h/2*s)]),(z+l/2*s,[(a+x,b+y+dy*s) for a,b in SMH(w/2*s*.92,h/2*s*.92)])],smh_role)
    windows(M,x,.18*s,y+.25*s,z+.18*s);[sidewin(M,x+sx*.105*s,y+.25*s,z-.12*s,z+.14*s) for sx in (1,-1)]
    tube(M,[(x,y+.25*s,z-.08*s),(x,y+.62*s,z-.1*s)],[.016,.01],LIGHT,.9,5);ring(M,(x,y+.5*s,z-.09*s),.04*s,.008,ACC,seg=10,sides=4,axis='y')
def bridge_ostrova(M,c,s=1.0):
    # a faceted spire tower, a crystal window band round its head, a slender mast
    x,y,z=c;b=np.array([x,y,z])
    tube(M,[b,b+[0,.12*s,0],b+[0,.2*s,0]],[.16*s,.13*s,.15*s],MID,1.0,6)
    tube(M,[b+[0,.2*s,0],b+[0,.28*s,0]],[.15*s,.13*s],WIN,1.0,6,cap0=False,cap1=False)
    tube(M,[b+[0,.28*s,0],b+[0,.34*s,0],b+[0,.38*s,0]],[.13*s,.08*s,.01],LIGHT,1.0,6)
    tube(M,[b+[0,.37*s,0],b+[0,.55*s,0]],[.012,.006],LIGHT,.9,5);ring(M,tuple(b+[0,.47*s,0]),.05*s,.008,ACC,seg=10,sides=4,axis='y')

# ============================================================== HALCYON
def shrike():    # escort: a long layered lens hull: a broad torpedo prow, a raised dorsal superstructure spine, turret sponsons
                 # faired along the flanks, a bridge pod aft of amidships, emitter nodes on short pylons, a three-drive engine block
    M=Mesh(111)
    loft(M,[(-2.3,LENS(.42,.3)),(-1.9,LENS(.5,.34)),(.9,LENS(.5,.34)),(1.6,LENS(.42,.28,-.02)),(2.05,LENS(.3,.18,-.04)),(2.25,LENS(.16,.1,-.05))],lens_role)   # main hull
    loft(M,[(-1.8,LENS(.12,.06,.3)),(-1.5,LENS(.22,.12,.34)),(.8,LENS(.2,.11,.33)),(1.4,LENS(.08,.04,.3))],lens_role)   # dorsal superstructure spine
    # three accent plates laid on the spine (7 Nov 2026: they used to float flat above it): each bends over the spine's top
    # facets, two panels a side, sitting on the surface
    def spine_pt(z,a,f=0.0):
        t=(z+1.5)/2.3;w,h,dy=.22-.02*t,.12-.01*t,.34-.01*t
        def v(deg):r=math.radians(deg);return (math.cos(r)*w,math.sin(r)*h+dy)
        p,q=v(a),v(a-30);return (p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,z)
    for z in (-1.0,-.2,.6):
        for sx in (1,-1):
            for a,f in ((90,1.0),(60,.6)):
                P=[spine_pt(z-.18,a),spine_pt(z-.18,a,f),spine_pt(z+.18,a,f),spine_pt(z+.18,a)]
                c=np.mean(P,0);d=np.cross(np.subtract(P[1],P[0]),np.subtract(P[3],P[0]));d=d/np.linalg.norm(d)*(1 if d[1]>0 else -1)
                plate(M,[(sx*(p[0]+d[0]*.004),p[1]+d[1]*.004,p[2]) for p in P],.006,ACC,.9)
    for sx in (1,-1):
        for dy in (.04,-.1):tube(M,[(sx*.18,dy-.05,2.0),(sx*.18,dy-.05,2.3)],[.06,.06],DARK,.85,8,cap1=False);M.blob((sx*.18,dy-.05,2.27),.045,ACC,sub=1,noise=0)   # torpedo tubes
        loft(M,[(-1.5,[(a+sx*.5,b-.04) for a,b in LENS(.05,.05)]),(-1.2,[(a+sx*.5,b-.04) for a,b in LENS(.15,.14)]),(.9,[(a+sx*.5,b-.04) for a,b in LENS(.15,.14)]),(1.3,[(a+sx*.5,b-.04) for a,b in LENS(.05,.05)])],lens_role)   # turret sponson
        for z in (-.85,-.1,.65):pd(M,(sx*.56,.1,z),.07)
        tube(M,[(sx*.5,.05,-1.65),(sx*.78,.12,-1.75)],[.025,.02],LIGHT,.9,5);M.blob((sx*.8,.13,-1.76),.06,WIN,sub=1,noise=0)   # emitter nodes on pylons
        sidewin(M,sx*.505,.12,-.5,.5)
    bridge_halcyon(M,(0,.42,-1.0),1.0)
    shieldgen(M,(0,-.25,.75),.12,up=False)                                                                           # (7 Nov 2026) sunk into the hull's belly
    abox(M,(0,-.28,-.4),(.34,.12,.6),DARK,(.9,.9))                                                                   # ventral assault bay, its top inside the hull
    loft(M,[(-2.6,LENS(.36,.26)),(-2.3,LENS(.44,.31))],(MID,.95))                                                    # engine block
    M.vent((0,0,-2.62),.2)
    for sx in (1,-1):M.vent((sx*.28,.0,-2.6),.11)
    lights(M,[(.3,-.08,2.18),(-.3,-.08,2.18)],.04)
    # ---- (29 Nov 2026) detail pass: at 25% larger the escort read as a plain hull beside the corvettes. Plating seams and
    # panels, bow bands, port rows, sponson bay doors and bands, swept winglets and twin fins, spine blisters and a mast,
    # drive collar bands, a framed ventral bay. Nothing recorded moves and the hull's box is unchanged.
    import beyond_freehold as FH
    from beyond_hulls import loft_side,loft_top,on_hull
    L=lambda w,h,dy=0.0,dx=0.0:[(a+dx,b+dy) for a,b in LENS(w,h)]
    H=[(-2.3,LENS(.42,.3)),(-1.9,LENS(.5,.34)),(.9,LENS(.5,.34)),(1.6,LENS(.42,.28,-.02)),(2.05,LENS(.3,.18,-.04)),(2.25,LENS(.16,.1,-.05))]
    SPN=[(-1.8,LENS(.12,.06,.3)),(-1.5,LENS(.22,.12,.34)),(.8,LENS(.2,.11,.33)),(1.4,LENS(.08,.04,.3))]
    for z in (-1.62,-1.25,-.55,.2,.95,1.3,1.62):FH.band(M,H,z-.006,z+.006,DARK,1.25,lift=.003)
    for z in (1.78,1.9,2.02):FH.band(M,H,z,z+.05,ACC,.95,lift=.005,js=(1,5))
    for z0,z1,j0,j1,sh in ((-1.2,-.6,1,2,.92),(-.5,.15,4,5,.93),(.25,.9,1,2,1.05),(1.0,1.28,0,2,.92),(1.34,1.6,4,6,.93),(-1.85,-1.65,0,6,.94),(-1.2,.9,8,10,.88),(1.0,1.55,7,11,.9)):FH.band(M,H,z0,z1,LIGHT if j0<6 else MID,sh,lift=.004,js=(j0,j1))
    for sx in (1,-1):
        for z in [1.0+.1*k for k in range(7)]+[-2.2+.1*k for k in range(3)]:
            a,b=loft_side(H,z-.03,.06)+.004,loft_side(H,z+.03,.06)+.004;plate(M,[(sx*a,.045,z-.03),(sx*b,.045,z+.03),(sx*b,.075,z+.03),(sx*a,.075,z-.03)],.008,WIN,1.0)
        S=[(-1.5,L(.05,.05,-.04,sx*.5)),(-1.2,L(.15,.14,-.04,sx*.5)),(.9,L(.15,.14,-.04,sx*.5)),(1.3,L(.05,.05,-.04,sx*.5))]
        for z in (-1.12,.78):FH.band(M,S,z,z+.05,ACC,.95,lift=.004,js=(1,5))
        for z in (-.5,.25):FH.band(M,S,z-.005,z+.005,DARK,1.25,lift=.002)
        for z0 in (-.42,.33):                                                                              # a berth door in the sponson's flank, lit at its corners
            plate(M,[(sx*.646,-.1,z0),(sx*.646,-.1,z0+.26),(sx*.646,.0,z0+.26),(sx*.646,.0,z0)],.006,DARK,.7)
            for z in (z0+.02,z0+.24):M.blob((sx*.648,-.11,z),.008,WIN,sub=0,noise=0)
        plate(M,[(sx*.6,.02,-1.1),(sx*.84,.1,-1.68),(sx*.84,.1,-1.8),(sx*.6,.02,-1.45)],.03,LIGHT,.98)     # a swept winglet out to the emitter node
        plate(M,[(sx*.66,.06,-1.3),(sx*.8,.105,-1.66),(sx*.8,.105,-1.74),(sx*.66,.06,-1.44)],.036,ACC,.95)
        plate(M,[(sx*.26,.24,-1.95),(sx*.44,.6,-2.42),(sx*.44,.6,-2.55),(sx*.26,.2,-2.4)],.03,LIGHT,.98)   # twin canted fins on the engine block
        plate(M,[(sx*.385,.48,-2.27),(sx*.44,.603,-2.42),(sx*.44,.603,-2.55),(sx*.375,.46,-2.5)],.036,ACC,.95)
        for z in (-.6,.2):on_hull(M,SPN,z,z+.3,.035,.018,LIGHT,1.03,dx=sx*.13)                             # spine deck boxes
        for z in (-1.3,-.2,.5,1.1):M.blob((sx*.1,loft_top(SPN,z,.1)+.002,z),.012,WIN,sub=0,noise=0)
        for dy in (.04,-.1):ring(M,(sx*.18,dy-.05,2.27),.066,.009,ACC,seg=12,sides=4)
        plate(M,[(sx*.19,-.343,-.72),(sx*.19,-.343,-.08),(sx*.165,-.343,-.08),(sx*.165,-.343,-.72)],.008,ACC,.9)   # the ventral bay's frame
    M.blob((0,loft_top(SPN,.95)-.01,.95),.07,MID,sub=1,squash=(1,.5,1.4),noise=0);M.blob((0,loft_top(SPN,.3)-.01,.3),.05,MID,sub=1,squash=(1,.5,1.3),noise=0)
    tube(M,[(0,loft_top(SPN,.62)-.01,.62),(0,.66,.6)],[.014,.007],LIGHT,.9,5);ring(M,(0,.58,.603),.035,.007,ACC,seg=10,sides=4,axis='y')
    EB=[(-2.6,LENS(.36,.26)),(-2.3,LENS(.44,.31))]
    FH.band(M,EB,-2.36,-2.32,ACC,.95,lift=.005);FH.band(M,EB,-2.5,-2.46,DARK,1.2,lift=.004);FH.band(M,EB,-2.57,-2.54,DARK,1.2,lift=.004)
    return finish(M,3.6,1.0)
def sovereign(): # carrier (2 Dec 2026: no flight deck, built round its hangars): a broad blended lens hull under a long glazed
                 # hangar vault, a hangar gallery down each flank that runs aft into its engine boom, four bay mouths in a
                 # row across the bow (two in the hull's blunt hangar prow either side of a beak, one at the head of each
                 # gallery), the bridge pod on the vault's crown, turrets on the galleries, a shield generator, nine drives
    M=Mesh(112)
    import beyond_freehold as FH
    from beyond_hulls import loft_side,loft_top,on_hull
    L=lambda w,h,dy=0.0,dx=0.0:[(a+dx,b+dy) for a,b in LENS(w,h)]
    H=[(-2.2,LENS(.7,.32)),(-1.5,LENS(1.1,.42)),(1.0,LENS(1.05,.42)),(1.75,LENS(.95,.39)),(2.12,LENS(.87,.36))]
    loft(M,H,lens_role)                                                                                            # the hull: its bow is the lower hangar's face
    B=[(1.45,L(.2,.3,.06)),(2.12,L(.17,.27,.05)),(2.36,L(.1,.16,.03)),(2.5,L(.02,.03,.01))];loft(M,B,lens_role);FH.band(M,B,2.14,2.2,ACC,.95,lift=.005,js=(0,6))        # the beak between the bow bays
    V=[(-1.5,L(.3,.1,.36)),(-1.2,L(.6,.27,.36)),(1.15,L(.6,.27,.36)),(1.6,L(.42,.17,.34)),(1.85,L(.2,.06,.33))]
    loft(M,V,lens_role)                                                                                            # the upper hangar's vault, where the flight deck lay
    for k in range(6):
        z0=-.98+k*.345;on_hull(M,V,z0,z0+.28,.1,.007,WIN,.95)                                                      # its lit roof lights
        for sx in (1,-1):on_hull(M,V,z0,z0+.28,.022,.012,LIGHT,1.02,dx=sx*.125)
    for z in (-1.02,-.675,-.33,.015,.36,.705,1.05):FH.band(M,V,z-.016,z+.016,LIGHT,1.04,lift=.012,js=(0,6))        # the vault's frames
    for z0,z1 in ((-.98,-.7),(-.635,-.355),(-.29,-.01),(.055,.335),(.4,.68),(.745,1.025)):
        for js in ((1,2),(4,5)):FH.band(M,V,z0+.03,z1-.03,WIN,.9,lift=.006,js=js)                                   # gallery windows along its flanks
    FH.band(M,V,1.2,1.27,ACC,.95,lift=.006,js=(0,6));FH.band(M,V,-1.27,-1.21,ACC,.95,lift=.006,js=(0,6))
    for sx in (1,-1):
        bayat(M,(sx*.47,-.02,2.12))                                                                                # a bow bay
        plate(M,[(sx*.22,.15,2.1),(sx*.74,.15,2.1),(sx*.7,.185,2.25),(sx*.26,.185,2.25)],.022,LIGHT,.97)           # its brow
        plate(M,[(sx*.24,-.16,2.1),(sx*.72,-.16,2.1),(sx*.68,-.175,2.2),(sx*.28,-.175,2.2)],.018,MID,.95)          # and sill
        for x in (.3,.47,.64):M.blob((sx*x,-.158,2.19),.014,WIN,sub=0,noise=0)
        G=[(-1.5,L(.12,.1,-.03,sx*1.2)),(-1.15,L(.31,.25,0,sx*1.26)),(1.05,L(.31,.25,0,sx*1.26)),(1.3,L(.3,.24,0,sx*1.26))]
        loft(M,G,lens_role)                                                                                        # a flank hangar gallery
        bayat(M,(sx*1.26,-.01,1.3))                                                                                # the bay at its head
        plate(M,[(sx*1.02,.165,1.28),(sx*1.5,.165,1.28),(sx*1.46,.195,1.42),(sx*1.06,.195,1.42)],.02,LIGHT,.97)
        plate(M,[(sx*1.04,-.15,1.28),(sx*1.48,-.15,1.28),(sx*1.44,-.165,1.37),(sx*1.08,-.165,1.37)],.016,MID,.95)
        for z in (-.9,-.1,.7):pd(M,(sx*1.26,.24,z),.07)
        for z in (-1.08,1.12):FH.band(M,G,z,z+.06,ACC,.95,lift=.005,js=(0,6))
        for z in (-.5,.3):FH.band(M,G,z-.006,z+.006,DARK,1.25,lift=.003,js=(0,6))
        for z0 in (-.95,-.38,.42):
            a=1.26+.31+.003;plate(M,[(sx*a,-.02,z0),(sx*a,-.02,z0+.42),(sx*a,.025,z0+.42),(sx*a,.025,z0)],.014,WIN,1.0)   # the gallery's ports
        tube(M,[(sx*1.15,-.05,-1.0),(sx*1.15,-.05,-2.5),(sx*1.15,-.05,-2.65)],[.16,.2,.19],MID,.95,12,cap1=False);M.vent((sx*1.15,-.05,-2.65),.16)   # engine booms
        for z in (-1.5,-2.1):ring(M,(sx*1.15,-.05,z),.205,.014,ACC,seg=18,sides=4)
        tube(M,[(sx*.62,-.3,-.9),(sx*.62,-.3,-2.45),(sx*.62,-.3,-2.6)],[.13,.17,.16],MID,.95,12,cap1=False);M.vent((sx*.62,-.3,-2.6),.14)   # inner engine booms under the hull
        for z in (-1.6,-2.15):ring(M,(sx*.62,-.3,z),.175,.012,ACC,seg=18,sides=4)
        for x,y,r,za in ((1.15,-.05,.2,-2.3),(.62,-.3,.17,-2.25)):
            ring(M,(sx*x,y,za),r*1.02,.016,MID,seg=18,sides=4);ring(M,(sx*x,y,za-.18),r*.99,.012,DARK,seg=18,sides=4)
        plate(M,[(sx*1.15,.12,-1.7),(sx*1.15,.5,-2.3),(sx*1.15,.5,-2.5),(sx*1.15,.12,-2.4)],.03,LIGHT,.98)     # a fin on the outer boom
        plate(M,[(sx*1.15,.38,-2.11),(sx*1.15,.503,-2.3),(sx*1.15,.503,-2.5),(sx*1.15,.36,-2.46)],.036,ACC,.95)
        for z in [1.45+.1*k for k in range(6)]:a=loft_side(H,z,.22)+.004;plate(M,[(sx*a,.205,z-.03),(sx*a,.205,z+.03),(sx*a,.235,z+.03),(sx*a,.235,z-.03)],.008,WIN,1.0)
        box(M,(sx*.2,-.292,.1),(.05,.02,2.2),MID,sh=.85)                                                        # keel strakes
    bridge_halcyon(M,(0,.6,-.78),1.05)                                                                             # the bridge on the vault's crown
    box(M,(0,.62,-.86),(.3,.1,.62),LIGHT,taper=(.8,.9),sh=.97);box(M,(0,.6,-.86),(.32,.03,.6),ACC,taper=(.82,1),sh=.9)
    tube(M,[(0,.86,-1.12),(0,1.04,-1.14)],[.012,.006],LIGHT,.9,5)
    shieldgen(M,(0,.48,-1.75),.18)
    loft(M,[(-2.36,LENS(.6,.29)),(-2.2,LENS(.7,.32))],(MID,.95))                                                    # engine block: five drives
    for x in (0,.34,-.34):M.vent((x,.07,-2.37),.14)
    for x in (.17,-.17):M.vent((x,-.12,-2.37),.11)
    for z in (-1.85,-1.5,-.9,-.3,.3,1.0,1.45,1.9):FH.band(M,H,z-.007,z+.007,DARK,1.25,lift=.003)
    for z in (1.98,2.06):FH.band(M,H,z,z+.04,ACC,.95,lift=.005,js=(0,6))
    for z0,z1,j0,j1,sh in ((-1.4,-.95,0,2,.92),(.35,.95,0,1,1.04),(1.5,1.85,0,2,.93),(-1.45,-.95,4,6,1.04),(.35,.95,5,6,1.04),(-1.4,.9,7,9,.88),(-1.4,.9,9,11,.9),(1.1,1.8,7,11,.88)):FH.band(M,H,z0,z1,LIGHT if j0<6 else MID,sh,lift=.005,js=(j0,j1))
    EB=[(-2.36,LENS(.6,.29)),(-2.2,LENS(.7,.32))];FH.band(M,EB,-2.25,-2.21,ACC,.95,lift=.005)
    for x in (-.5,.5):M.blob((x,.47,-1.6),.03,WIN,sub=0,noise=0)
    return finish(M,4.6,1.0)

# ============================================================== VARKESH
def vanguard():  # escort: a clean armoured smoothed-hex hull, a chisel prow with four torpedo tubes, long turret pylons standing off the hull on two beams each, a stepped bridge,
                 # a four-drive engine block
    M=Mesh(121)
    loft(M,[(-2.2,SMH(.48,.36)),(1.0,SMH(.48,.36)),(1.7,SMH(.36,.26,-.02)),(2.15,SMH(.18,.1,-.05))],smh_role)
    # torpedo tubes, their mouths in the chisel prow's end face (7 Nov 2026: they ended inside the prow, which runs on to 2.15:
    # all four were hidden in game and the lower two's caps showed through its underside as specks)
    for x in (-.075,.075):
        for y in (-.002,-.088):tube(M,[(x,y,2.0),(x,y,2.17)],[.04,.04],DARK,.85,8,cap1=False);M.blob((x,y,2.145),.03,ACC,sub=1,noise=0)
    for sx in (1,-1):
        loft(M,[(-1.6,[(a+sx*.86,b-.02) for a,b in SMH(.06,.07)]),(-1.3,[(a+sx*.86,b-.02) for a,b in SMH(.14,.16)]),(.9,[(a+sx*.86,b-.02) for a,b in SMH(.14,.16)]),(1.2,[(a+sx*.86,b-.02) for a,b in SMH(.06,.07)])],smh_role)   # turret pylon, standing off the hull
        for z in (.7,-1.1):abox(M,(sx*.6,-.02,z),(.5,.11,.17),MID,(1,1),.95);abox(M,(sx*.6,-.02,z),(.46,.14,.05),ACC,(1,1),.95)    # beams to the hull, fore and aft (the amber collar a little prouder: .0075 above the beam it flickered at range)
        for z in (-1.0,-.25,.5):pd(M,(sx*.88,.14,z),.07,MID)
        sidewin(M,sx*.485,.06,-1.5,.8)
    for z in (-1.4,-.4,.6):loft(M,[(z-.05,SMH(.5,.38)),(z+.05,SMH(.5,.38))],(ACC,.95))                                # armour bands
    bridge_varkesh(M,(0,.32,-.9),1.0)
    shieldgen(M,(0,-.35,.6),.12,up=False)
    abox(M,(0,-.36,-.3),(.36,.1,.6),DARK,(.9,.9))
    loft(M,[(-2.55,SMH(.42,.32)),(-2.2,SMH(.5,.38))],smh_role)                                                       # engine block
    for x in (-.2,.2):
        for y in (-.12,.12):M.vent((x,y,-2.57),.11)
    stacks(M,(0,.36,-1.8),2,.22,.28)
    lights(M,[(.2,-.06,2.1),(-.2,-.06,2.1)],.04)
    # ---- (29 Nov 2026) detail pass: bolted armour plates on the shoulders and belt, seams, a glacis with the company slashes,
    # a fixed gun in each cheek, a deckhouse and cargo hatch, banded turret pylons with armour caps, a heat-sink bank over
    # the drives, slit ports, a framed ventral bay. Nothing recorded moves and the hull's box is unchanged.
    import beyond_freehold as FH
    from beyond_hulls import loft_side,loft_top,on_hull
    H=[(-2.2,SMH(.48,.36)),(1.0,SMH(.48,.36)),(1.7,SMH(.36,.26,-.02)),(2.15,SMH(.18,.1,-.05))]
    for z in (-1.9,-.9,.1,1.02,1.4,1.72):FH.band(M,H,z-.007,z+.007,DARK,1.25,lift=.003)
    for k,(z0,z1) in enumerate(((-2.12,-1.48),(-1.32,-.48),(-.32,.52),(.68,.98),(1.08,1.36))):
        for js,sh in (((1,2),.9+.05*(k%2)),((3,4),.9+.05*(k%2)),((0,1),1.04-.05*(k%2)),((4,5),1.04-.05*(k%2)),((6,7),.9),((8,9),.9)):FH.band(M,H,z0,z1,LIGHT if js[0]<5 else MID,sh,lift=.012,js=js)
        for sx in (1,-1):
            for z in (z0+.05,z1-.05):
                P=FH.sec_at(H,z);M.blob((sx*(P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2+.012,z),.014,DARK,sub=0,noise=0);M.blob((sx*(P[0][0]+P[1][0])/2+sx*.01,(P[0][1]+P[1][1])/2,z),.014,DARK,sub=0,noise=0)
    on_hull(M,H,1.1,2.0,.1,.022,LIGHT,.97)                                                                 # the glacis plate
    on_hull(M,H,-.45,.5,.17,.05,MID,.98);on_hull(M,H,-.3,.2,.11,.085,LIGHT,.97);on_hull(M,H,.62,.96,.13,.012,ACC,.9);on_hull(M,H,.65,.93,.1,.018,DARK,.7)   # deckhouse, cargo hatch
    for sx in (1,-1):
        for k in range(2):z=1.62-.2*k;plate(M,[(sx*.13,loft_top(H,z,.13)+.004,z),(sx*.26,loft_top(H,z-.14,.26)+.004,z-.14),(sx*.26,loft_top(H,z-.24,.26)+.004,z-.24),(sx*.13,loft_top(H,z-.1,.13)+.004,z-.1)],.016,ACC,.95)
        barrel(M,(sx*(loft_side(H,1.25,-.06)+.008),-.06,1.25),.62,.034,rec=False)                           # a fixed gun in each cheek
        for z in [1.1+.1*k for k in range(4)]:a=loft_side(H,z,.1)+.004;plate(M,[(sx*a,.085,z-.03),(sx*a,.085,z+.03),(sx*a,.115,z+.03),(sx*a,.115,z-.03)],.008,WIN,1.0)
        PY=[(-1.6,SMH(.06,.07,-.02,)),(-1.3,SMH(.14,.16,-.02)),(.9,SMH(.14,.16,-.02)),(1.2,SMH(.06,.07,-.02))];PY=[(z,[(a+sx*.86,b) for a,b in P]) for z,P in PY]
        for z in (-1.24,.8):FH.band(M,PY,z,z+.06,ACC,.95,lift=.004,js=(1,4))
        for z0,z1 in ((-.85,-.4),(-.1,.35)):FH.band(M,PY,z0,z1,LIGHT,.92,lift=.008,js=(1,4))
        for z in (-.62,.12):FH.band(M,PY,z-.006,z+.006,DARK,1.2,lift=.01,js=(1,4))
        box(M,(sx*.28,-.335,-.3),(.03,.03,.66),ACC,sh=.9)                                                   # the ventral bay's frame
        box(M,(sx*.3,.39,-2.36),(.06,.1,.2),MID,sh=.9)
    EB=[(-2.55,SMH(.42,.32)),(-2.2,SMH(.5,.38))]
    loft(M,[(-2.27,SMH(.505,.385)),(-2.22,SMH(.505,.385))],(ACC,.95))
    on_hull(M,EB,-2.5,-2.28,.2,.006,GLOW,.7)                                                              # a heat-sink bank over the drives
    for x in (-.16,-.08,0,.08,.16):on_hull(M,EB,-2.52,-2.26,.014,.055,DARK,dx=x)
    tube(M,[(.14,.36,-1.45),(.14,.7,-1.5)],[.012,.006],LIGHT,.9,5)
    return finish(M,3.6,1.0)
def bastille():  # carrier (2 Dec 2026: no flight deck, built round its hangars): a slab fortress with an armoured hangar citadel
                 # on its roof; its blunt bow is a gatehouse, two lower-hangar gates either side of a pier and the citadel's
                 # gate above and behind them; turret pylons standing off the hull on two beams each, a stepped bridge
                 # aft on a plinth, armour bands, an eight-drive engine block
    M=Mesh(122)
    import beyond_freehold as FH
    from beyond_hulls import loft_side,loft_top,on_hull,heatvent
    H=[(-2.3,SMH(1.0,.5)),(1.75,SMH(1.0,.5)),(2.25,SMH(.85,.4,-.04))]
    loft(M,H,smh_role)                                                                                             # slab hull
    C=[(-.72,SMH(.5,.15,.6)),(-.52,SMH(.66,.21,.66)),(1.55,SMH(.66,.21,.66)),(1.8,SMH(.6,.2,.66))]
    loft(M,C,smh_role)                                                                                             # the upper hangar's citadel, where the flight deck lay
    bayat(M,(.45,-.04,2.25));bayat(M,(0,.67,1.8));bayat(M,(-.45,-.04,2.25))                                        # the three gates
    for sx in (1,-1):
        loft(M,[(-1.9,[(a+sx*1.5,b-.04) for a,b in SMH(.08,.1)]),(-1.6,[(a+sx*1.5,b-.04) for a,b in SMH(.18,.24)]),(1.4,[(a+sx*1.5,b-.04) for a,b in SMH(.18,.24)]),(1.7,[(a+sx*1.5,b-.04) for a,b in SMH(.08,.1)])],smh_role)   # turret pylon, standing off the hull
        for z in (1.05,-1.35):abox(M,(sx*1.17,-.04,z),(.62,.15,.24),MID,(1,1),.95);abox(M,(sx*1.17,-.04,z),(.58,.19,.07),ACC,(1,1),.95)
        for z in (-1.2,-.4,.4,1.1):pd(M,(sx*1.53,.2,z),.075,MID)
        sidewin(M,sx*1.0,.1,-1.8,1.6)
        abox(M,(sx*.45,.2,2.26),(.62,.08,.14),MID,(.94,.9),.95)                                                    # an armoured brow over each lower gate
        abox(M,(sx*.45,-.27,2.25),(.56,.05,.1),DARK,(.94,.9),.9)                                                   # and a sill under it
        for x in (.3,.45,.6):M.blob((sx*x,-.245,2.3),.016,GLOW,sub=0,noise=0)
        for k,(z0,z1) in enumerate(((-.42,-.02),(.08,.48),(.58,.98),(1.08,1.48))):                                 # the citadel: bolted plates, a lit slit
            FH.band(M,C,z0,z1,LIGHT,.9+.06*(k%2),lift=.014,js=(0,1) if sx>0 else (4,5))
            FH.band(M,C,z0,z1,MID,.94,lift=.012,js=(1,2) if sx>0 else (3,4))
            plate(M,[(sx*.667,.645,z0+.06),(sx*.667,.645,z1-.06),(sx*.667,.675,z1-.06),(sx*.667,.675,z0+.06)],.034,WIN,1.0)
        box(M,(sx*.86,.39,.35),(.12,.03,3.0),LIGHT,sh=.95)                                                    # a gallery on the shoulder
        for z in (-.3,.5,1.3):box(M,(sx*.74,.47,z),(.08,.1,.22),MID,sh=.9)                                    # buttresses from the shoulder to the citadel
        PY=[(-1.9,SMH(.08,.1,-.04)),(-1.6,SMH(.18,.24,-.04)),(1.4,SMH(.18,.24,-.04)),(1.7,SMH(.08,.1,-.04))];PY=[(z,[(a+sx*1.5,b) for a,b in P]) for z,P in PY]
        for z in (-1.55,1.28):FH.band(M,PY,z,z+.07,ACC,.95,lift=.005,js=(1,4))
        for z0,z1 in ((-.95,-.6),(-.15,.2),(.62,.9)):FH.band(M,PY,z0,z1,LIGHT,.92,lift=.008,js=(1,4))
        heatvent(M,(sx*.62,.42,-1.75),w=.16,l=.3)                                                             # heat vents on the quarters
        box(M,(sx*.3,.515,2.0),(.03,.02,.3),ACC,sh=.95)                                                       # guide strips on the glacis before the upper gate
        for z in (1.9,2.0,2.1):M.blob((sx*.3,.527,z),.014,GLOW,sub=0,noise=0)
    abox(M,(0,-.05,2.24),(.14,.62,.22),MID,(.9,.86),.92);abox(M,(0,-.05,2.3),(.06,.5,.12),ACC,(1,.9),.95)          # the pier between the lower gates
    abox(M,(0,.9,1.76),(.6,.07,.2),MID,(.94,.9),.95)                                                               # the upper gate's brow
    band=lambda w:[(w,0),(w*.82,.35),(.5,.47),(-.5,.47),(-w*.82,.35),(-w,0),(-w*.82,-.3),(-w*.4,-.44),(w*.4,-.44),(w*.82,-.3)]
    for z in (-1.8,-.9,0,.9):loft(M,[(z-.05,band(1.03)),(z+.05,band(1.03))],(ACC,.95))
    for z in (0,.9):loft(M,[(z-.05,SMH(.68,.225,.66)),(z+.05,SMH(.68,.225,.66))],(ACC,.95))                        # the bands carried over the citadel
    for z in (-.2,.45,1.25):heatvent(M,(0,.87,z),w=.2,l=.3)                                                        # heat sinks along its roof
    loft(M,[(-2.25,SMH(.34,.1,.53)),(-1.25,SMH(.34,.1,.53))],smh_role)                                             # the bridge's plinth
    bridge_varkesh(M,(0,.6,-1.75),1.35)
    shieldgen(M,(0,.6,-.95),.16)
    loft(M,[(-2.65,SMH(.85,.42)),(-2.3,SMH(1.0,.5))],smh_role)                                                       # engine block
    for x in (-.6,-.2,.2,.6):
        for y in (-.15,.15):M.vent((x,y,-2.67),.12)
    lights(M,[(.72,.3,2.28),(-.72,.3,2.28)],.04)
    for z in (-1.35,-.45,.45,1.35,1.78):FH.band(M,H,z-.008,z+.008,DARK,1.25,lift=.003)
    for k,(z0,z1) in enumerate(((-2.25,-1.87),(-1.73,-1.4),(-1.3,-.97),(-.83,-.5),(-.4,-.07),(.07,.4),(.5,.83),(.97,1.3),(1.4,1.72))):
        for js,sh in (((0,1),.9+.06*(k%2)),((4,5),.9+.06*(k%2)),((5,6),.92),((9,10),.92)):FH.band(M,H,z0,z1,LIGHT if js[0] in (0,4) else MID,sh,lift=.014,js=js)
        for sx in (1,-1):
            for z in (z0+.05,z1-.05):P=FH.sec_at(H,z);M.blob((sx*(P[0][0]+P[1][0])/2+sx*.012,(P[0][1]+P[1][1])/2,z),.018,DARK,sub=0,noise=0)
    box(M,(0,-.43,-.3),(.5,.012,1.6),DARK,sh=.8);box(M,(0,-.436,-.3),(.06,.012,1.6),MID,sh=.85)                    # a keel plate
    EB=[(-2.65,SMH(.85,.42)),(-2.3,SMH(1.0,.5))]
    loft(M,[(-2.37,SMH(1.01,.508)),(-2.32,SMH(1.01,.508))],(ACC,.95))
    on_hull(M,EB,-2.6,-2.4,.3,.006,GLOW,.7)
    for x in (-.25,-.15,-.05,.05,.15,.25):on_hull(M,EB,-2.62,-2.39,.016,.05,DARK,dx=x)
    tube(M,[(.2,.5,-1.2),(.2,.95,-1.25)],[.014,.007],LIGHT,.9,5);box(M,(.2,.8,-1.235),(.16,.012,.03),MID,sh=.95)
    return finish(M,4.6,1.0)

# ============================================================== OSTROVA
def lantern():   # escort: a long faceted spire hull in three sections, two turret halos round it, crystal cores between them,
                 # four torpedo tubes in the prow, a spire bridge, a drive cluster
    M=Mesh(131)
    OCT=lambda w,h,dy=0:[(math.cos(a)*w,math.sin(a)*h+dy) for a in np.linspace(PI/8,2*PI+PI/8,8,endpoint=False)]
    oct_role=lambda i,j:([LIGHT,LIGHT,LIGHT,MID,MID,DARK,DARK,MID][j],[1,.97,1,.95,.9,.85,.85,.92][j])
    loft(M,[(-2.3,OCT(.3,.28)),(-1.9,OCT(.4,.36)),(1.0,OCT(.38,.34)),(1.75,OCT(.24,.22)),(2.2,OCT(.08,.07))],oct_role)   # long faceted hull
    for z in (-1.15,.15):                                                                                          # two turret halos round the hull
        ring(M,(0,0,z),.66,.045,ACC,seg=36,sides=6)
        for k in range(6):
            a=PI/6+k*PI/3;x,y=math.cos(a)*.66,math.sin(a)*.66
            if abs(math.cos(a))>.5:pd(M,(x,y,z),.06,ACC,up=y>0)
            else:tube(M,[(math.cos(a)*.3,math.sin(a)*.3,z),(x*.95,y*.95,z)],[.03,.03],LIGHT,.9,5,cap0=False,cap1=False)   # (14 Nov 2026, floating parts) spokes start at .3 (.38): their roots stood .007 off the faceted hull
        for k in (0,3):a=PI/6+k*PI/3;tube(M,[(math.cos(a)*.3,math.sin(a)*.3,z),(math.cos(a)*.62,math.sin(a)*.62,z)],[.03,.03],LIGHT,.9,5,cap0=False,cap1=False)
    for sx in (1,-1):crystal(M,-.95,-.05,.14,.16,sx*.4,0)                                                            # crystal cores between the halos
    for k in range(4):a=PI/4+k*PI/2;tube(M,[(math.cos(a)*.18,math.sin(a)*.16,1.7),(math.cos(a)*.18,math.sin(a)*.16,1.95)],[.045,.045],DARK,.85,8,cap1=False);M.blob((math.cos(a)*.18,math.sin(a)*.16,1.92),.035,ACC,sub=1,noise=0)
    bridge_ostrova(M,(0,.33,-.55),1.0)
    shieldgen(M,(0,-.33,.7),.12,up=False)
    abox(M,(0,-.36,-.5),(.3,.1,.55),DARK,(.9,.9))
    for k in range(3):a=PI/2+k*2*PI/3;M.vent((math.cos(a)*.16,math.sin(a)*.15,-2.32),.1)
    # ---- (29 Nov 2026) detail pass: crystal panels let into the facets, seams at the three sections' joins, lit ports, a
    # reactor glow and crystal nodes on the halos with collars where their spokes meet the hull, a sensor ring and crystal
    # fins at the prow, three crystal tail fins and a drive collar, a mast, a framed ventral bay. Nothing recorded moves.
    import beyond_freehold as FH
    H=[(-2.3,OCT(.3,.28)),(-1.9,OCT(.4,.36)),(1.0,OCT(.38,.34)),(1.75,OCT(.24,.22)),(2.2,OCT(.08,.07))]
    for z in (-1.9,1.0):FH.band(M,H,z-.025,z+.025,ACC,.95,lift=.006)
    for z in (-1.5,-.5,.5,1.4):FH.band(M,H,z-.006,z+.006,DARK,1.25,lift=.003)
    for z0,z1 in ((-1.82,-1.34),(-.95,-.08),(.36,.92),(1.08,1.6)):
        for js,role,sh in (((0,1),WIN,.9),((2,3),WIN,.9),((4,5),GLASS,1.2),((6,7),GLASS,1.2)):FH.band(M,H,z0+.03,z1-.03,role,sh,lift=.005,js=js)
        FH.band(M,H,z0,z1,LIGHT,1.05,lift=.004,js=(1,2));FH.band(M,H,z0,z1,MID,.85,lift=.004,js=(5,6))
    for sx in (1,-1):
        for z in [.42+.1*k for k in range(5)]+[-1.76+.1*k for k in range(4)]:
            x=FH.sec_at(H,z)[0][0]+.005;plate(M,[(sx*x,-.02,z-.03),(sx*x,-.02,z+.03),(sx*x,.02,z+.03),(sx*x,.02,z-.03)],.008,WIN,1.0)
        box(M,(sx*.17,-.412,-.5),(.02,.012,.6),ACC,sh=.9)                                                   # the ventral bay's frame
    for z in (-1.15,.15):
        ring(M,(0,0,z),.6,.014,GLOW,seg=36,sides=4);ring(M,(0,0,z),.4,.03,MID,seg=16,sides=5)
        for k in (1,2,4,5):a=PI/6+k*PI/3-PI/6;M.blob((math.cos(a)*.66,math.sin(a)*.66,z),.05,GLASS,sub=1,squash=(1,1,1.5),noise=0)
    ring(M,(0,0,1.45),.44,.016,ACC,seg=28,sides=5)                                                         # the prow's sensor ring on four crystal fins
    for k in range(4):
        a=k*PI/2;ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.2,sa*.18,1.15),(ca*.45,sa*.45,1.42),(ca*.45,sa*.45,1.5),(ca*.14,sa*.12,1.85)],.02,WIN,.85)
    for a in (PI/6,PI*5/6,PI*3/2):
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.26,sa*.24,-1.6),(ca*.68,sa*.68,-2.12),(ca*.62,sa*.62,-2.28),(ca*.2,sa*.18,-2.2)],.03,WIN,.85)
        plate(M,[(ca*.26,sa*.24,-1.75),(ca*.42,sa*.42,-2.1),(ca*.4,sa*.4,-2.22),(ca*.22,sa*.2,-2.15)],.045,MID,.95)
    ring(M,(0,0,-2.24),.305,.022,ACC,seg=16,sides=5)
    tube(M,[(0,.3,.62),(0,.72,.6)],[.014,.006],LIGHT,.9,5)
    for y in (.56,.66):ring(M,(0,y,.61),.04-.012*(y>.6),.007,ACC,seg=10,sides=4,axis='y')
    crystal(M,.75,1.0,.035,.04,0,.36)
    return finish(M,3.6,1.0)
def cathedral(): # carrier (2 Dec 2026: no flight deck, built round its hangars): a great crystal-veined hull under a glazed nave
                 # roof, a west front in the bow with two arched hangar portals under a prow spire, a transept on each
                 # flank with a third and fourth portal in its gable end, two horizontal rings round the hull fore and aft
                 # carrying turrets and crystal holds, a spire bridge, a drive cluster
    M=Mesh(132)
    import beyond_freehold as FH
    OCT=lambda w,h,dy=0:[(math.cos(a)*w,math.sin(a)*h+dy) for a in np.linspace(PI/8,2*PI+PI/8,8,endpoint=False)]
    oct_role=lambda i,j:([LIGHT,LIGHT,LIGHT,MID,MID,DARK,DARK,MID][j],[1,.97,1,.95,.9,.85,.85,.92][j])
    H=[(-2.4,OCT(.5,.36)),(-1.9,OCT(.85,.55)),(1.4,OCT(.82,.54)),(2.0,OCT(.74,.47))]
    loft(M,H,oct_role)                                                                                             # the great hull: its bow is the west front
    loft(M,[(1.45,OCT(.2,.2,.32)),(2.0,OCT(.16,.19,.32)),(2.3,OCT(.09,.11,.32)),(2.52,OCT(.012,.014,.32))],oct_role)   # the prow spire over the portals
    ZC=-.125
    tr_role=lambda i,j:(LIGHT,1.0) if i<0 else ([DARK,LIGHT,MID,MID,LIGHT][j],[.85,.97,.95,.9,.92][j])
    for sx in (1,-1):
        for k in range(2):plate(M,[(sx*.8,-.05+k*.14,1.6),(sx*.8,.05+k*.14,1.6),(sx*.79,.05+k*.14,-1.6),(sx*.79,-.05+k*.14,-1.6)],.01,WIN,.85)   # crystal veins
        xloft(M,[(sx*.5,[(ZC-.44,-.39),(ZC+.44,-.39),(ZC+.44,.2),(ZC,.53),(ZC-.44,.2)]),(sx*1.0,[(ZC-.42,-.38),(ZC+.42,-.38),(ZC+.42,.19),(ZC,.5),(ZC-.42,.19)])],tr_role)   # a transept
        xloft(M,[(sx*.97,[(ZC-.45,-.4),(ZC+.45,-.4),(ZC+.45,.21),(ZC,.55),(ZC-.45,.21)]),(sx*1.012,[(ZC-.45,-.4),(ZC+.45,-.4),(ZC+.45,.21),(ZC,.55),(ZC-.45,.21)])],lambda i,j:(ACC,.95),cap0=False,cap1=False)   # its gable's rim
        M.blob((sx*1.0,.58,ZC),.05,GLASS,sub=1,squash=(.8,1.5,.8),noise=0)
        for z in (ZC-.445,ZC+.445):plate(M,[(sx*.66,-.14,z),(sx*.92,-.14,z),(sx*.92,.08,z),(sx*.66,.08,z)],.014,WIN,.9)
    bayat(M,(.36,-.05,2.0));bayat(M,(-1.0,-.08,ZC));bayat(M,(-.36,-.05,2.0));bayat(M,(1.0,-.08,ZC))                 # the four portals
    S=lambda w,h:[(w,.48),(0,.48+h),(-w,.48),(0,.42)]
    NV=[(-.95,S(.34,.26)),(1.25,S(.34,.26)),(1.62,S(.16,.08))]
    loft(M,NV,lambda i,j:(MID,.97) if j<2 else (DARK,.8))                                                           # the nave roof, where the flight deck lay
    P=lambda sx,f,z,o=.004:(sx*(.34*(1-f)+o*.6),.48+.26*f+o*.8,z)
    for k in range(6):
        z0=-.88+k*.35
        for sx in (1,-1):plate(M,[P(sx,.14,z0),P(sx,.14,z0+.27),P(sx,.82,z0+.27),P(sx,.82,z0)],.014,WIN if k%2 else GLASS,.9 if k%2 else 1.2)   # its crystal panes
    for k in range(7):
        z=-.915+k*.35
        for sx in (1,-1):plate(M,[P(sx,0,z-.02,.012),P(sx,0,z+.02,.012),P(sx,1,z+.02,.012),P(sx,1,z-.02,.012)],.02,LIGHT,1.0)                    # rafters between them
    tube(M,[(0,.745,-.95),(0,.745,1.25)],[.026,.026],LIGHT,1.0,6);tube(M,[(0,.745,1.25),(0,.57,1.62)],[.026,.02],LIGHT,1.0,6)
    for z in (-.95,-.2,.5,1.25):M.blob((0,.775,z),.035,ACC,sub=1,squash=(.8,1.6,.8),noise=0)
    for z0 in (1.2,-1.45):                                                                                         # two horizontal rings round the hull, fore and aft
        R=1.25;ring(M,(0,0,z0),R,.06,ACC,seg=48,sides=6,axis='y')
        for sx in (1,-1):
            tube(M,[(sx*.8,0,z0),(sx*R*.97,0,z0)],[.05,.05],LIGHT,.9,6,cap0=False,cap1=False)                         # spoke from the hull
            crystal(M,z0-.42,z0+.42,.17,.2,sx*R,0)                                                                   # crystal hold on the ring
            for a in (.55,-.55):pd(M,(sx*math.cos(a)*R,.05,z0+math.sin(a)*R),.08,ACC)                                 # turrets on the ring
    bridge_ostrova(M,(0,.5,-1.55),1.4)
    shieldgen(M,(0,.56,-1.12),.13)
    for k in range(3):a=PI/2+k*2*PI/3;M.vent((math.cos(a)*.3,math.sin(a)*.22,-2.42),.14)
    lights(M,[(.6,.3,2.02),(-.6,.3,2.02)],.04)
    for z in (-1.9,1.4):FH.band(M,H,z-.03,z+.03,ACC,.95,lift=.007)
    for z in (-1.2,-.5,.2,.9,1.75):FH.band(M,H,z-.007,z+.007,DARK,1.25,lift=.003)
    FH.band(M,H,1.93,1.99,ACC,.95,lift=.007);FH.band(M,H,-2.37,-2.32,ACC,.95,lift=.006)
    for z0,z1 in ((-1.82,-1.27),(-1.13,-.57),(-.43,.13),(.27,.83),(.97,1.33),(1.48,1.7)):
        for js in ((0,1),(2,3)):FH.band(M,H,z0+.05,z1-.05,WIN,.88,lift=.006,js=js)
        for js in ((4,5),(6,7)):FH.band(M,H,z0+.05,z1-.05,GLASS,1.2,lift=.006,js=js)
        FH.band(M,H,z0,z1,MID,.86,lift=.005,js=(5,6))
    for sx in (1,-1):
        for z in (-.8,.62,1.1):plate(M,[(sx*.28,.5,z),(sx*.38,.5,z),(sx*.74,.24,z),(sx*.62,.24,z)],.04,LIGHT,.97)   # flying buttresses from the hull's shoulders to the nave's eaves
        for z in [1.55+.1*k for k in range(4)]+[-2.3+.1*k for k in range(3)]:x=FH.sec_at(H,z)[0][0]+.005;plate(M,[(sx*x,-.02,z-.03),(sx*x,-.02,z+.03),(sx*x,.03,z+.03),(sx*x,.03,z-.03)],.008,WIN,1.0)
        crystal(M,1.62,2.3,.07,.08,sx*.56,.3)                                                                  # pinnacles at the west front's corners
        box(M,(sx*.27,-.512,-.2),(.024,.014,.9),ACC,sh=.9)
        for z0 in (1.2,-1.45):M.blob((sx*.8,0,z0),.09,MID,sub=1,squash=(1,1,1.4),noise=0)
    for z0 in (1.2,-1.45):
        ring(M,(0,0,z0),1.17,.018,GLOW,seg=48,sides=4,axis='y')
        a=PI/2 if z0<0 else -PI/2;M.blob((0,0,z0+math.sin(a)*1.25),.085,GLASS,sub=1,squash=(1.5,1,1),noise=0)   # a crystal node on each ring's inboard arc
    for a in (PI/6,PI*5/6,PI*3/2):
        ca,sa=math.cos(a),math.sin(a);k=.72 if sa<0 else 1;plate(M,[(ca*.5,sa*.36,-1.95),(ca*.8,sa*.7*k,-2.25),(ca*.74,sa*.64*k,-2.38),(ca*.36,sa*.26,-2.3)],.035,WIN,.85)
    return finish(M,4.6,1.0)

# ============================================================== DESTROYERS: line ships between the escort and the carrier, built around a main gun
def main_turret(M,c,s=1.0,aft=False,n=3):
    # a heavy gun turret: a barbette ring, an angled housing, n long barrels (pointing +z, or -z if aft)
    x,y,z=c;d=-1 if aft else 1
    tube(M,[(x,y-.04*s,z),(x,y+.05*s,z)],[.21*s,.2*s],DARK,.9,12)
    loft(M,[(z-d*.22*s,[(a+x,b+y+.1*s) for a,b in HEX(.2*s,.09*s)]),(z+d*.2*s,[(a+x,b+y+.1*s) for a,b in HEX(.17*s,.07*s)])],smh_role) if not aft else \
    loft(M,[(z-.2*s,[(a+x,b+y+.1*s) for a,b in HEX(.17*s,.07*s)]),(z+.22*s,[(a+x,b+y+.1*s) for a,b in HEX(.2*s,.09*s)])],smh_role)
    for k in range(n):
        bx=x+(k-(n-1)/2)*.09*s;bz=z+d*.18*s
        tube(M,[(bx,y+.1*s,bz),(bx,y+.1*s,bz+d*.7*s)],[.032*s,.026*s],DARK,1.0,6,cap0=False)
        ring(M,(bx,y+.1*s,bz+d*.08*s),.04*s,.01,ACC,seg=10,sides=4)

def peregrine(): # destroyer: a lens hull that splits into two prongs round a spinal rail cannon, accelerator rings glowing between them,
                 # a capacitor bank along its back, faired drive nacelles, a bridge pod aft
    M=Mesh(113)
    loft(M,[(-2.3,LENS(.38,.28)),(-1.8,LENS(.52,.34)),(.3,LENS(.5,.34)),(.9,LENS(.3,.22))],lens_role)                 # main hull
    for sx in (1,-1):
        loft(M,[(.2,[(a+sx*.26,b) for a,b in LENS(.17,.2)]),(1.4,[(a+sx*.26,b) for a,b in LENS(.14,.17)]),(2.15,[(a+sx*.24,b-.01) for a,b in LENS(.08,.09)]),(2.4,[(a+sx*.22,b-.02) for a,b in LENS(.03,.03)])],lens_role)   # prongs
        loft(M,[(-2.5,[(a+sx*.56,b-.04) for a,b in LENS(.14,.15)]),(-1.1,[(a+sx*.56,b-.04) for a,b in LENS(.14,.15)]),(-.7,[(a+sx*.52,b-.04) for a,b in LENS(.05,.06)])],lens_role)   # drive nacelle, faired into the flank
        M.vent((sx*.56,-.04,-2.52),.11)
        for z in (-1.2,-.4,.4):pd(M,(sx*.4,.2,z),.07)
        pd(M,(sx*.27,.2,1.3),.06)
        sidewin(M,sx*.505,.08,-1.6,.2)
    tube(M,[(0,0,.6),(0,0,2.55)],[.075,.06],DARK,.95,10,cap1=False);ring(M,(0,0,2.55),.075,.016,ACC,seg=14,sides=4);bore(M,(0,0,2.55),.06)   # spinal rail cannon
    for z in (1.0,1.4,1.8,2.15):ring(M,(0,0,z),.15-.012*(z-1),.022,WIN,seg=20,sides=5)                          # accelerator rings
    loft(M,[(-1.2,LENS(.1,.05,.3)),(-1.0,LENS(.2,.09,.32)),(.2,LENS(.18,.08,.31)),(.5,LENS(.06,.03,.3))],lens_role)   # capacitor bank
    for z in (-.8,-.4,0):plate(M,[(-.14,.405,z+.1),(.14,.405,z+.1),(.14,.405,z-.1),(-.14,.405,z-.1)],.006,WIN,.9)
    bridge_halcyon(M,(0,.4,-1.55),.95)
    shieldgen(M,(0,-.33,-.7),.12,up=False)
    loft(M,[(-2.55,LENS(.3,.22)),(-2.3,LENS(.38,.28))],(MID,.95));M.vent((0,0,-2.57),.17)
    lights(M,[(.26,-.1,2.2),(-.26,-.1,2.2)],.035)
    # ---- (29 Nov 2026) detail pass, to the Arbiter's level: plating seams and panels, bow bands and port rows, glowing
    # conduits and armour strakes along the prongs, braces from the prongs to the rail cannon, banded nacelles with canted
    # fins, ribs and blisters on the capacitor bank, a mast, drive collar bands, a framed ventral bay. Nothing recorded moves.
    import beyond_freehold as FH
    from beyond_hulls import loft_side,loft_top,on_hull
    L=lambda w,h,dy=0.0,dx=0.0:[(a+dx,b+dy) for a,b in LENS(w,h)]
    H=[(-2.3,LENS(.38,.28)),(-1.8,LENS(.52,.34)),(.3,LENS(.5,.34)),(.9,LENS(.3,.22))]
    CB=[(-1.2,LENS(.1,.05,.3)),(-1.0,LENS(.2,.09,.32)),(.2,LENS(.18,.08,.31)),(.5,LENS(.06,.03,.3))]
    for z in (-2.0,-1.55,-1.05,-.5,0,.32,.6):FH.band(M,H,z-.006,z+.006,DARK,1.25,lift=.003)
    for z0,z1,j0,j1,sh in ((-1.5,-1.1,0,2,.92),(-1.0,-.55,4,6,.93),(-.45,-.05,0,2,1.05),(.05,.28,4,6,.92),(-2.25,-2.05,0,6,.94),(-1.5,.25,8,10,.88),(.35,.58,1,5,.94)):FH.band(M,H,z0,z1,LIGHT if j0<6 else MID,sh,lift=.004,js=(j0,j1))
    for z in (.66,.76):FH.band(M,H,z,z+.04,ACC,.95,lift=.005,js=(1,5))
    for sx in (1,-1):
        for z in [-2.2+.1*k for k in range(4)]:a=loft_side(H,z,.08)+.004;plate(M,[(sx*a,.065,z-.03),(sx*a,.065,z+.03),(sx*a,.095,z+.03),(sx*a,.095,z-.03)],.008,WIN,1.0)
        PR=[(.2,L(.17,.2,0,sx*.26)),(1.4,L(.14,.17,0,sx*.26)),(2.15,L(.08,.09,-.01,sx*.24)),(2.4,L(.03,.03,-.02,sx*.22))]
        for z in (.95,1.45,1.85):FH.band(M,PR,z-.006,z+.006,DARK,1.25,lift=.003)
        for z in (1.95,2.06):FH.band(M,PR,z,z+.045,ACC,.95,lift=.004)
        on_hull(M,PR,.45,1.35,.05,.014,LIGHT,1.04,dx=sx*.28);on_hull(M,PR,1.42,2.1,.014,.008,WIN,1.0,dx=sx*.25)
        FH.band(M,PR,1.0,1.4,MID,.9,lift=.004,js=(7,11));FH.band(M,PR,.5,.9,LIGHT,.93,lift=.004,js=(0,3) if sx>0 else (3,6))
        for z in [.55+.12*k for k in range(6)]:a=loft_side(PR,z,.03)+.004;plate(M,[(sx*a,.015,z-.03),(sx*a,.015,z+.03),(sx*a,.045,z+.03),(sx*a,.045,z-.03)],.008,WIN,1.0)
        for z in (1.2,1.6,1.98):box(M,(sx*.1,0,z),(.08,.035,.05),MID,sh=.95)                                  # braces from the prong to the cannon
        NA=[(-2.5,L(.14,.15,-.04,sx*.56)),(-1.1,L(.14,.15,-.04,sx*.56)),(-.7,L(.05,.06,-.04,sx*.52))]
        for z in (-2.4,-1.3):FH.band(M,NA,z,z+.05,ACC,.95,lift=.004,js=(1,5))
        for z in (-2.0,-1.65):FH.band(M,NA,z-.006,z+.006,DARK,1.25,lift=.003)
        FH.band(M,NA,-1.95,-1.7,LIGHT,.92,lift=.004,js=(1,4))
        plate(M,[(sx*.56,.1,-1.75),(sx*.62,.5,-2.3),(sx*.62,.5,-2.45),(sx*.56,.1,-2.35)],.03,LIGHT,.98)       # a canted fin on the nacelle
        plate(M,[(sx*.603,.39,-2.15),(sx*.62,.503,-2.3),(sx*.62,.503,-2.45),(sx*.6,.37,-2.41)],.036,ACC,.95)
        for z in (-.75,-.35,.05):M.blob((sx*.17,loft_top(CB,z,.17)+.004,z),.012,WIN,sub=0,noise=0)
        box(M,(sx*.18,-.245,.05),(.03,.014,.6),MID,sh=.85)                                                         # keel strakes
    # (2 Dec 2026, the user: "Halcyon destroyer hangar bay opening move to the back") the hangar: a block under the stern,
    # below the main drive, its mouth opening aft (bayat records it; the game sets its field door there). The belly door
    # amidships is gone.
    SB=lambda w,dz=0.0:[(w,-.25),(w,-.5),(w-.06,-.57),(-(w-.06),-.57),(-w,-.5),(-w,-.25),(-(w-.1),-.19),(w-.1,-.19)]
    SH=[(-2.45,SB(.31)),(-1.6,SB(.31)),(-1.2,[(a*.5,b*.55-.08) for a,b in SB(.31)])]
    loft(M,SH,lambda i,j:(LIGHT if j in (0,4) else MID,[1.0,.94,.85,.94,1.0,.97,.92,.97][j]))
    bayat(M,(0,-.39,-2.45))
    for z in (-2.4,-1.7):loft(M,[(z,SB(.318)),(z+.06,SB(.318))],(ACC,.95),cap0=False,cap1=False)
    for sx in (1,-1):
        plate(M,[(sx*.314,-.34,-2.2),(sx*.314,-.34,-1.8),(sx*.314,-.3,-1.8),(sx*.314,-.3,-2.2)],.012,WIN,1.0)
        M.blob((sx*.26,-.2,-2.47),.022,WIN,sub=1,noise=0)
    plate(M,[(-.28,-.2,-2.44),(.28,-.2,-2.44),(.24,-.17,-2.56),(-.24,-.17,-2.56)],.02,LIGHT,.97)                   # a heat shield between the drive and the bay
    for z in (-.95,-.6,-.2,.15):FH.band(M,CB,z,z+.03,ACC,.9,lift=.005)
    M.blob((0,loft_top(H,.45)-.01,.45),.07,MID,sub=1,squash=(1,.5,1.4),noise=0);M.blob((0,loft_top(CB,.3)-.006,.3),.04,MID,sub=1,squash=(1,.5,1.3),noise=0)
    tube(M,[(0,loft_top(H,.62)-.01,.62),(0,.6,.6)],[.014,.007],LIGHT,.9,5);ring(M,(0,.52,.604),.035,.007,ACC,seg=10,sides=4,axis='y')
    tube(M,[(0,0,.62),(0,0,.74)],[.11,.11],MID,.95,10);ring(M,(0,0,.9),.1,.014,ACC,seg=14,sides=4)                       # the cannon's breech collar
    EB=[(-2.55,LENS(.3,.22)),(-2.3,LENS(.38,.28))]
    FH.band(M,EB,-2.36,-2.32,ACC,.95,lift=.005);FH.band(M,EB,-2.47,-2.44,DARK,1.2,lift=.004)
    return finish(M,4.1,1.0)

def bore(M,c,r,depth=None,n=10):
    # (11 Nov 2026) the mouth of a big gun at c facing +z: a rim, and a dark bore going back into the barrel (the big guns
    # were open pipes); the muzzle is recorded, so the game's main-gun shot is drawn leaving from it
    c=np.array(c,float);d=depth or r*1.6;n0=len(M.T);C=lambda q:[(math.cos(a)*q,math.sin(a)*q) for a in np.linspace(0,2*PI,n,endpoint=False)]
    M.rings(c,[(0,C(r)),(0,C(r*.74)),(-d,C(r*.6))],DARK,.42,inward=True,cap=(2,DARK,.2));M.part(M.gun,c,n0)
def giant_gun(M,c):
    # one giant main gun: a broad barbette, a long angled housing, one huge barrel with a muzzle brake, pointing +z
    x,y,z=c
    tube(M,[(x,y-.06,z),(x,y+.06,z)],[.3,.28],DARK,.9,14)
    loft(M,[(z-.42,[(a+x,b+y+.15) for a,b in SMH(.2,.1)]),(z-.3,[(a+x,b+y+.15) for a,b in SMH(.27,.14)]),(z+.3,[(a+x,b+y+.15) for a,b in SMH(.25,.13)]),(z+.42,[(a+x,b+y+.15) for a,b in SMH(.18,.09)])],smh_role)
    tube(M,[(x,y+.15,z+.35),(x,y+.15,z+.6),(x,y+.15,z+1.55)],[.1,.075,.06],DARK,1.0,10,cap0=False,cap1=False)
    ring(M,(x,y+.15,z+.62),.085,.02,ACC,seg=14,sides=4)
    tube(M,[(x,y+.15,z+1.5),(x,y+.15,z+1.72)],[.09,.09],MID,.95,8,cap1=False);bore(M,(x,y+.15,z+1.72),.09,n=8)
    for zz in (1.56,1.64):ring(M,(x,y+.15,z+zz),.092,.012,DARK,seg=12,sides=4)
    plate(M,[(x-.12,y+.2885,z+.15),(x+.12,y+.2885,z+.15),(x+.12,y+.2935,z-.15),(x-.12,y+.2935,z-.15)],.012,ACC,.9)   # (7 Nov 2026) laid on the housing's slope: flat, it crossed the housing's top at 1 degree and flickered
def ironclad():  # destroyer: an armoured smoothed-hex hull on a flared armour belt, one giant main gun on the centreline (the
                 # Annihilator; (2 Dec 2026, the user) it carried a second, raised behind the first: an armoured magazine
                 # house with heat sinks stands there now), a stepped bridge behind, heat vents, a four-drive block
    M=Mesh(123)
    loft(M,[(-2.3,SMH(.48,.34)),(1.2,SMH(.48,.34)),(1.9,SMH(.34,.24,-.03)),(2.35,SMH(.14,.08,-.06))],smh_role)     # hull
    loft(M,[(-2.2,SMH(.42,.1,-.2)),(-1.9,SMH(.62,.16,-.18)),(1.3,SMH(.62,.16,-.18)),(1.85,SMH(.4,.1,-.2))],smh_role)   # flared armour belt
    for sx in (1,-1):
        loft(M,[(-1.85,[(a+sx*.6,b-.03) for a,b in SMH(.03,.02)]),(1.3,[(a+sx*.6,b-.03) for a,b in SMH(.03,.02)])],(ACC,.95))   # belt trim
        for z in (-1.4,-.6,.25):pd(M,(sx*.56,-.02,z),.07,MID)
        sidewin(M,sx*.485,.12,-1.9,1.0)
    giant_gun(M,(0,.34,.75))                                                                                       # the one giant main gun
    abox(M,(0,.43,-.35),(.72,.2,.95),MID,(1,1),.95)                                                                # the magazine house behind it
    abox(M,(0,.55,-.38),(.44,.08,.7),MID,(.9,.9),.9);abox(M,(0,.5,-.35),(.76,.05,.1),ACC,(1,1),.95)
    from beyond_hulls import heatvent as _hv
    for z in (-.58,-.2):_hv(M,(0,.59,z),w=.2,l=.26)
    bridge_varkesh(M,(0,.34,-1.35),1.0)
    stacks(M,(0,.34,-1.95),2,.24,.26)
    shieldgen(M,(0,-.36,-.4),.12,up=False)
    loft(M,[(-2.6,SMH(.4,.3)),(-2.3,SMH(.48,.34))],smh_role)
    for x in (-.19,.19):
        for y in (-.11,.11):M.vent((x,y,-2.62),.1)
    lights(M,[(.2,-.1,2.25),(-.2,-.1,2.25)],.04)
    # ---- (29 Nov 2026) detail pass, to the Arbiter's level: bolted armour plates on the shoulders and the belt, seams, a
    # glacis with the company slashes, casemate guns in the belt's bow, ammunition hoists beside the barbettes, a deck hatch,
    # a heat-sink bank and collar over the drives, slit ports, a framed ventral bay; heat vents where the stacks stood.
    import beyond_freehold as FH
    from beyond_hulls import loft_side,loft_top,on_hull
    H=[(-2.3,SMH(.48,.34)),(1.2,SMH(.48,.34)),(1.9,SMH(.34,.24,-.03)),(2.35,SMH(.14,.08,-.06))]
    BL=[(-2.2,SMH(.42,.1,-.2)),(-1.9,SMH(.62,.16,-.18)),(1.3,SMH(.62,.16,-.18)),(1.85,SMH(.4,.1,-.2))]
    for z in (-1.75,-1.0,-.1,.3,1.22,1.55,1.9):FH.band(M,H,z-.007,z+.007,DARK,1.25,lift=.003)
    for k,(z0,z1) in enumerate(((-2.2,-1.8),(-1.7,-1.05),(-.95,-.15),(-.05,.25),(.35,1.17),(1.27,1.5))):
        for js,sh in (((1,2),.9+.05*(k%2)),((3,4),.9+.05*(k%2)),((0,1),1.04-.05*(k%2)),((4,5),1.04-.05*(k%2))):FH.band(M,H,z0,z1,LIGHT,sh,lift=.012,js=js)
        for sx in (1,-1):
            for z in (z0+.05,z1-.05):P=FH.sec_at(H,z);M.blob((sx*(P[0][0]+P[1][0])/2+sx*.01,(P[0][1]+P[1][1])/2,z),.014,DARK,sub=0,noise=0)
    for k,(z0,z1) in enumerate(((-1.85,-1.2),(-1.1,-.3),(-.2,.6),(.7,1.28))):
        for js in ((1,2),(3,4)):FH.band(M,BL,z0,z1,LIGHT,.92+.06*(k%2),lift=.01,js=js)
        FH.band(M,BL,z0,z1,MID,.9,lift=.008,js=(6,9))
        for sx in (1,-1):
            for z in (z0+.06,z1-.06):P=FH.sec_at(BL,z);M.blob((sx*(P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2+.01,z),.014,DARK,sub=0,noise=0)
    on_hull(M,H,1.3,2.2,.09,.022,LIGHT,.97);on_hull(M,H,1.28,1.5,.13,.012,ACC,.9);on_hull(M,H,1.3,1.48,.1,.018,DARK,.7)
    for sx in (1,-1):
        for k in range(2):z=1.85-.2*k;plate(M,[(sx*.12,loft_top(H,z,.12)+.004,z),(sx*.24,loft_top(H,z-.14,.24)+.004,z-.14),(sx*.24,loft_top(H,z-.24,.24)+.004,z-.24),(sx*.12,loft_top(H,z-.1,.12)+.004,z-.1)],.016,ACC,.95)
        barrel(M,(sx*.42,-.16,1.45),.6,.032,rec=False);abox(M,(sx*.42,-.16,1.42),(.16,.14,.3),MID,(.8,.8),.95)    # a casemate gun in the belt's bow
        for z in [1.3+.1*k for k in range(4)]:a=loft_side(H,z,.1)+.004;plate(M,[(sx*a,.085,z-.03),(sx*a,.085,z+.03),(sx*a,.115,z+.03),(sx*a,.115,z-.03)],.008,WIN,1.0)
        box(M,(sx*.36,.36,.28),(.12,.1,.2),MID,sh=.95);box(M,(sx*.36,.415,.28),(.1,.012,.16),ACC,sh=.9)          # ammunition hoists
        box(M,(sx*.4,.4,-.35),(.1,.14,.5),MID,sh=.92)
        box(M,(sx*.26,-.35,-.9),(.03,.03,.6),ACC,sh=.9)                                                        # the ventral bay's frame
    abox(M,(0,-.34,-.9),(.5,.06,.6),DARK,(1,1),.7)
    EB=[(-2.6,SMH(.4,.3)),(-2.3,SMH(.48,.34))]
    loft(M,[(-2.36,SMH(.485,.345)),(-2.31,SMH(.485,.345))],(ACC,.95))
    on_hull(M,EB,-2.55,-2.38,.18,.006,GLOW,.7)
    for x in (-.14,-.07,0,.07,.14):on_hull(M,EB,-2.57,-2.37,.014,.05,DARK,dx=x)
    tube(M,[(.16,.34,-1.75),(.16,.72,-1.8)],[.012,.006],LIGHT,.9,5)
    return finish(M,4.1,1.0)

def prism():     # destroyer: a faceted hull carrying three long spars (two above, one below) that converge on a great crystal lens in the prow,
                 # the spinal lance; an energy conduit feeds it, turrets ride the spars, a low spire bridge, a small halo round the stern
    M=Mesh(133)
    OCT=lambda w,h,dy=0:[(math.cos(a)*w,math.sin(a)*h+dy) for a in np.linspace(PI/8,2*PI+PI/8,8,endpoint=False)]
    oct_role=lambda i,j:([LIGHT,LIGHT,LIGHT,MID,MID,DARK,DARK,MID][j],[1,.97,1,.95,.9,.85,.85,.92][j])
    loft(M,[(-2.3,OCT(.3,.28)),(-1.8,OCT(.44,.38)),(.2,OCT(.4,.34)),(.85,OCT(.2,.18))],oct_role)                     # faceted hull
    tube(M,[(0,0,.8),(0,0,1.55)],[.1,.08],WIN,1.0,6,cap0=False,cap1=False)                                          # energy conduit
    M.part(M.gun,(0,0,2.8),len(M.T));crystal(M,1.3,2.8,.3,.3,0,0)                                                                             # the lens: a great prow crystal
    for a in (PI/6,5*PI/6,3*PI/2):                                                                                   # three spars
        u=np.array([math.cos(a),math.sin(a)])
        pts=[(u[0]*r,u[1]*r,z) for r,z in ((.3,-1.6),(.62,-.5),(.62,.9),(.2,2.1))]
        tube(M,pts,[.1,.13,.13,.07],MID,1.0,6)
        for k in (1,2):M.blob(pts[k],.15,LIGHT,sub=1,squash=(1,1,1.4),noise=0)
        for (r,z) in ((.64,-.15),(.64,.6)):pd(M,(u[0]*r,u[1]*r+(.11 if u[1]>0 else -.11),z),.065,ACC,up=u[1]>0)
    for sx in (1,-1):
        for k in range(2):plate(M,[(sx*.405,-.04+k*.12,.0),(sx*.405,.04+k*.12,.0),(sx*.42,.04+k*.12,-1.6),(sx*.42,-.04+k*.12,-1.6)],.01,WIN,.85)   # crystal veins
    ring(M,(0,0,-1.95),.58,.035,ACC,seg=32,sides=6)                                                                 # a small halo round the stern
    for k in range(4):a=PI/4+k*PI/2;tube(M,[(math.cos(a)*.3,math.sin(a)*.27,-1.95),(math.cos(a)*.56,math.sin(a)*.56,-1.95)],[.025,.025],LIGHT,.9,5,cap0=False,cap1=False)
    bridge_ostrova(M,(0,.34,-1.2),.95)
    shieldgen(M,(0,-.36,-.3),.11,up=False)
    for k in range(3):a=PI/2+k*2*PI/3;M.vent((math.cos(a)*.15,math.sin(a)*.14,-2.32),.1)
    # ---- (29 Nov 2026) detail pass, to the Arbiter's level: crystal panels in the facets and seams at the hull's joins, lit
    # ports, collars and blade struts on the three spars, a focusing ring joining them round the lens, emitter crystals at
    # their tips, rings on the conduit, a reactor glow and crystal nodes on the stern halo, crystal tail fins, a drive
    # collar, a mast, a framed ventral bay. Nothing recorded moves.
    import beyond_freehold as FH
    H=[(-2.3,OCT(.3,.28)),(-1.8,OCT(.44,.38)),(.2,OCT(.4,.34)),(.85,OCT(.2,.18))]
    for z in (-1.8,.2):FH.band(M,H,z-.025,z+.025,ACC,.95,lift=.006)
    for z in (-1.3,-.8,-.3,.5):FH.band(M,H,z-.006,z+.006,DARK,1.25,lift=.003)
    for z0,z1 in ((-.75,-.35),(-.25,.15),(.27,.62)):FH.band(M,H,z0,z1,WIN,.9,lift=.005,js=(1,2));FH.band(M,H,z0,z1,GLASS,1.2,lift=.005,js=(5,6))
    for z0,z1 in ((-1.72,-1.35),(-1.25,-.85),(-.75,-.35),(-.25,.15)):
        for js in ((0,1),(2,3)):FH.band(M,H,z0,z1,LIGHT,1.05,lift=.004,js=js)
        for js in ((4,5),(6,7)):FH.band(M,H,z0+.04,z1-.04,GLASS,1.2,lift=.004,js=js)
    for sx in (1,-1):
        for z in [-2.2+.09*k for k in range(4)]:x=FH.sec_at(H,z)[0][0]+.005;plate(M,[(sx*x,-.02,z-.028),(sx*x,-.02,z+.028),(sx*x,.02,z+.028),(sx*x,.02,z-.028)],.008,WIN,1.0)
    # (2 Dec 2026, the user: "ostrava destroyer move to the bottom") the hangar: a faceted gondola slung under the keel spar
    # aft, its mouth in its flat bottom opening downward (bayat records it; the game sets its field door there). The bay
    # hung across the narrow spar forward; the belly door on the hull is gone.
    GD=lambda w,k=1.0:[(w*k,-.56),(w*k,-.76),((w-.07)*k,-.83),(-(w-.07)*k,-.83),(-w*k,-.76),(-w*k,-.56),(-(w-.1)*k,-.46),((w-.1)*k,-.46)]
    GS=[(-1.62,[(a,b*.6-.2) for a,b in GD(.27,.4)]),(-1.4,GD(.27)),(-.56,GD(.27)),(-.34,[(a,b*.6-.24) for a,b in GD(.27,.4)])]
    loft(M,GS,lambda i,j:([LIGHT,MID,DARK,MID,LIGHT,LIGHT,MID,LIGHT][j],[.97,.9,.8,.9,.97,1,.95,1][j]))
    bayat(M,(0,-.83,-.98))
    for z in (-1.4,-.62):loft(M,[(z,GD(.278)),(z+.06,GD(.278))],(ACC,.95),cap0=False,cap1=False)
    for sx in (1,-1):
        plate(M,[(sx*.273,-.64,-1.25),(sx*.273,-.64,-.7),(sx*.273,-.6,-.7),(sx*.273,-.6,-1.25)],.012,WIN,.9)
        for z in (-1.33,-.63):M.blob((sx*.2,-.835,z),.02,WIN,sub=1,noise=0)
    for a in (PI/6,5*PI/6,3*PI/2):
        ca,sa=math.cos(a),math.sin(a)
        for z in (-.42,.2,.82):ring(M,(ca*.62,sa*.62,z),.132,.014,ACC,seg=12,sides=4)
        for z0,z1 in ((-1.1,-.75),(-.1,.18)):plate(M,[(ca*.3,sa*.28,z0),(ca*.56,sa*.56,z0+.06),(ca*.56,sa*.56,z1-.06),(ca*.3,sa*.28,z1)],.035,LIGHT,.95)
        plate(M,[(ca*.64,sa*.64,-.05),(ca*.84,sa*.84,.25),(ca*.84,sa*.84,.4),(ca*.64,sa*.64,.55)],.02,WIN,.85) if sa<0 else None      # a crystal fin on the spar's back
        M.blob((ca*.2,sa*.2,2.12),.055,GLASS,sub=1,squash=(1,1,1.6),noise=0)
    ring(M,(0,0,1.5),.41,.02,ACC,seg=30,sides=5);ring(M,(0,0,1.5),.375,.01,GLOW,seg=30,sides=4)                 # the focusing ring round the lens
    for z in (.95,1.2):ring(M,(0,0,z),.115,.014,ACC,seg=12,sides=4)
    ring(M,(0,0,-1.95),.52,.014,GLOW,seg=32,sides=4)
    for k in range(4):a=PI/4+k*PI/2;M.blob((math.cos(a)*.58,math.sin(a)*.58,-1.95),.05,GLASS,sub=1,squash=(1,1,1.5),noise=0)
    for a in (PI/6,PI*5/6,PI*3/2):
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.3,sa*.27,-1.95),(ca*.5,sa*.5,-2.2),(ca*.46,sa*.46,-2.3),(ca*.22,sa*.2,-2.25)],.03,WIN,.85)
    ring(M,(0,0,-2.25),.305,.022,ACC,seg=16,sides=5)
    tube(M,[(0,.36,-.75),(0,.74,-.77)],[.014,.006],LIGHT,.9,5)
    for y in (.6,.68):ring(M,(0,y,-.765),.04-.012*(y>.65),.007,ACC,seg=10,sides=4,axis='y')
    crystal(M,-.7,-.45,.035,.04,0,.37)
    return finish(M,4.1,1.0)

# (11 Nov 2026) each power's builders make their nozzles and guns in that power's design language (brood.styled)
from brood import styled as _styled
for _names,_st in (('shrike peregrine sovereign','halcyon'),('vanguard ironclad bastille','varkesh'),('lantern prism cathedral','ostrova'),):
    for _n in _names.split():globals()[_n]=_styled(_st)(globals()[_n])
CAPITALS=[('halcyon','Halcyon Accord',[('Shrike','Escort',shrike),('Peregrine','Destroyer',peregrine),('Sovereign','Carrier',sovereign)]),
          ('varkesh','Varkesh Dominion',[('Glaive','Escort',vanguard),('Ironclad','Destroyer',ironclad),('Bastille','Carrier',bastille)]),
          ('ostrova','Ostrova Collective',[('Lantern','Escort',lantern),('Prism','Destroyer',prism),('Cathedral','Carrier',cathedral)])]
