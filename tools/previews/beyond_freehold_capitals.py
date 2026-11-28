# Driftgate Beyond: the Freehold line's capital ships for declared player factions (preview, not in the model pack yet). First
# pass, 28 Nov 2026. The user: "Capital ships need to be variants of current capital ships that match the new aesthetic." Each
# keeps the layout and working parts of the Halcyon capital it is a variant of, rebuilt in the Freehold language (rounded-box
# hulls as the work ships, forked bows, ribbed drive collars, round sponsons, company-colour panels on the flat faces):
#   Marshal   (escort, after the Shrike)       torpedo tubes in a forked bow, 3 point-defence turrets a side on round sponsons,
#             a dorsal spine and bridge, a ventral assault bay, a shield generator, a collared main drive and two auxiliaries
#   Arbiter   (destroyer, after the Peregrine) the hull splits into two prongs round a spinal cannon whose barrel is a run of
#             ribbed collars with glowing accelerator bands; faired side drive pods; turrets on hull and prongs
#   Homestead (carrier, after the Sovereign)   a broad flat-topped hull whose flat top is the flight deck, a forked bow with a
#             hangar mouth in each prong, a bridge island beside the deck, collared engine pods, turrets on the shoulders
# Capitals, not big fighters: a bridge with a lit window band (no bubble canopies), no tail fins (DESIGN_NOTES, capital models).
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,ring,on_hull,loft_side
from beyond_work import finish,lights
from beyond_capitals import tube,pd,spots,mouth,shieldgen,windows,sidewin,bore
from beyond_recon import dish
PI=math.pi
# shared shapes, kept local (the work-ship file is reworked separately)
def RR(w,h,c,dx=0.0,dy=0.0,k=4):
    P=[];ctr=[(w-c,h-c),(-(w-c),h-c),(-(w-c),-(h-c)),(w-c,-(h-c))]
    for q,(cx,cy) in enumerate(ctr):
        for j in range(k):a=(q+j/(k-1))*PI/2;P.append((cx+math.cos(a)*c+dx,cy+math.sin(a)*c+dy))
    return P
def rr_role(i,j):
    if j==3:return (LIGHT,1.0)
    if j in (0,1,2,4,5,6):return (LIGHT,.96)
    if j in (7,15):return (LIGHT,.9)
    if j==11:return (MID,.85)
    return (MID,.9)
def collar(M,z0,z1,R,n,x=0.0,y=0.0):
    tube(M,[(x,y,z0),(x,y,z1)],[R,R],DARK,1.05,16)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4)
def side(M,H,z0,z1,y0,y1,role=ACC,d=.004,sh=.95):
    for sx in (1,-1):
        P=[(sx*(loft_side(H,z,y)+d),y,z) for z,y in ((z0,y0),(z1,y0),(z1,y1),(z0,y1))];plate(M,P,.006,role,sh)
def hatch2(M,H,z0,z1,hw,dx=0.0):
    on_hull(M,H,z0,z1,hw,.005,ACC,.9,dx=dx);on_hull(M,H,z0+.025,z1-.025,hw-.025,.009,DARK,.75,dx=dx)

def C(r,dy=0.0,dx=0.0,n=14):return [(math.cos(a)*r+dx,math.sin(a)*r+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def c_role(i,j):return (LIGHT,1.0) if 0<j<7 else (MID,.9)
def band(M,z0,z1,w,h,c,dx=0.0,dy=0.0,role=ACC):
    # a company-colour band round a rounded-box hull or prong
    loft(M,[(z0,RR(w+.012,h+.012,c+.006,dx,dy)),(z1,RR(w+.012,h+.012,c+.006,dx,dy))],(role,.92))
def sponson(M,x,y,z0,z1,r):
    # a round turret sponson along the flank, tapered ends, company bands near each end
    loft(M,[(z0,C(r*.35,y,x)),(z0+.3,C(r,y,x)),(z1-.3,C(r,y,x)),(z1,C(r*.35,y,x))],c_role)
    for z in (z0+.38,z1-.38):ring(M,(x,y,z),r*1.03,r*.08,ACC,seg=22,sides=4)
def blade(M,sx,x,y,z0,z1,w=.14,th=.04):
    # a forward-reaching blade on a prong's outer flank (the Freehold fighters' signature), a knife tip in company colour
    P=[(sx*x,y,z0),(sx*(x+w),y,z0+.3),(sx*(x+w*.45),y,z1),(sx*x,y,z1-.12)];plate(M,P,th,LIGHT,.95)
    t=.3;plate(M,[(sx*(x+w*(.45+.55*t)),y+th/2+.003,z1-(z1-z0-.3)*t),(sx*(x+w*.45),y+th/2+.003,z1),(sx*x+sx*w*.2,y+th/2+.003,z1-.1)],.006,ACC,.95)
def keel(M,z0,z1,w,h,y):
    # a lower hull layer under the main hull: capitals read layered, not as one slab
    loft(M,[(z0,RR(w*.6,h*.6,h*.3,0,y)),(z0+.3,RR(w,h,h*.45,0,y)),(z1-.3,RR(w,h,h*.45,0,y)),(z1,RR(w*.5,h*.6,h*.3,0,y+.02))],rr_role)
def bell(M,z,R,r,y=0.0,x=0.0):
    # a nozzle bell standing out of a collar's aft end, so the drive's glow shows
    tube(M,[(x,y,z),(x,y,z-.06),(x,y,z-.1)],[R,R*.9,r*1.12],MID,.9,16,cap0=False,cap1=False);M.vent((x,y,z-.1),r)
def fh_bridge(M,c,s=1.0):
    # the Freehold bridge: a rounded-box pedestal and a wider head with a wrap-round lit window band, a company band and a mast
    x,y,z=c
    loft(M,[(z-.45*s,RR(.12*s,.05*s,.03*s,x,y)),(z-.3*s,RR(.18*s,.12*s,.06*s,x,y+.04*s)),(z+.1*s,RR(.18*s,.12*s,.06*s,x,y+.04*s)),(z+.22*s,RR(.1*s,.06*s,.04*s,x,y+.01*s))],rr_role)
    yb=y+.2*s
    Hh=[(z-.32*s,RR(.18*s,.06*s,.04*s,x,yb)),(z-.17*s,RR(.27*s,.1*s,.05*s,x,yb)),(z+.18*s,RR(.27*s,.1*s,.05*s,x,yb)),(z+.32*s,RR(.15*s,.06*s,.03*s,x,yb-.01*s))]
    loft(M,Hh,rr_role)
    band(M,z-.12*s,z-.04*s,.27*s,.1*s,.05*s,x,yb)
    windows(M,x,.34*s,yb+.02*s,z+.26*s)
    for sx in (1,-1):sidewin(M,x+sx*.278*s,yb+.02*s,z+.0*s,z+.17*s)
    tube(M,[(x,yb+.08*s,z-.2*s),(x,yb+.45*s,z-.22*s)],[.016,.009],LIGHT,.9,5);ring(M,(x,yb+.32*s,z-.21*s),.045*s,.008,ACC,seg=10,sides=4,axis='y')
    dish(M,(x+.12*s,yb+.13*s,z-.18*s),.06*s);tube(M,[(x+.12*s,yb+.09*s,z-.18*s),(x+.12*s,yb+.12*s,z-.18*s)],[.012,.012],LIGHT,.9,5)

# ============================================================== Marshal: escort (after the Shrike)
def marshal():
    M=Mesh(221)
    H=[(-2.2,RR(.36,.26,.12)),(-2.0,RR(.46,.32,.14)),(.9,RR(.48,.33,.14)),(1.45,RR(.42,.28,.13))]
    loft(M,H,rr_role)                                                                                             # main hull
    for sx in (1,-1):
        P=[(1.2,RR(.17,.24,.08,sx*.25,-.02)),(2.0,RR(.15,.2,.07,sx*.25,-.03)),(2.35,RR(.09,.12,.05,sx*.23,-.04))]
        loft(M,P,rr_role);band(M,1.86,1.94,.15,.2,.07,sx*.25,-.03)                                                 # bow prong
        for dy in (.06,-.1):tube(M,[(sx*.25,dy-.02,2.1),(sx*.25,dy-.02,2.37)],[.05,.05],DARK,.85,8,cap1=False);M.blob((sx*.25,dy-.02,2.34),.04,ACC,sub=1,noise=0)   # torpedo tubes
        sponson(M,sx*.54,-.04,-1.45,1.05,.15)
        for z in (-.85,-.1,.65):pd(M,(sx*.54,.1,z),.07)
        collar(M,-1.78,-1.4,.15,3,sx*.54,-.04);M.vent((sx*.54,-.04,-1.82),.12)                                       # auxiliary drives
        sidewin(M,sx*.25+sx*.152,.05,1.3,1.9)
        side(M,H,-1.85,.8,.17,.27)
        for z in (-1.6,-1.15):hatch2(M,H,z-.17,z+.17,.1,sx*.33)
    box(M,(0,-.02,1.46),(.3,.36,.04),DARK,sh=.6)                                                                    # the dark gap between the prongs
    keel(M,-1.9,1.25,.32,.1,-.33)
    for z in (-1.9,.95):band(M,z,z+.08,.48,.33,.14)
    for sx in (1,-1):
        blade(M,sx,.4,-.02,1.35,2.5)
        for z0,z1 in ((-1.7,-1.0),(-.6,.1),(.3,.8)):sidewin(M,sx*.485,.1,z0,z1)
    S=[(-1.75,RR(.12,.06,.04,0,.33)),(-1.5,RR(.2,.11,.06,0,.36)),(.85,RR(.19,.1,.06,0,.35)),(1.3,RR(.08,.04,.03,0,.31))]
    loft(M,S,rr_role)                                                                                             # dorsal superstructure spine
    for z in (-.25,.45):on_hull(M,S,z-.15,z+.15,.13,.008,ACC,.9)
    fh_bridge(M,(0,.45,-1.0),1.0)
    shieldgen(M,(0,-.33,.75),.12,up=False)
    tube(M,[(0,-.3,-.75),(0,-.3,-.05)],[.01,.01],DARK,1,4);box(M,(0,-.36,-.4),(.36,.12,.62),DARK,sh=.8)           # ventral assault bay
    collar(M,-2.62,-2.15,.4,6);bell(M,-2.62,.34,.26)                                                            # main drive
    lights(M,[(.25,.14,2.3),(-.25,.14,2.3)],.04)
    return finish(M,3.6,1.0)

# ============================================================== Arbiter: destroyer (after the Peregrine)
def arbiter():
    M=Mesh(222)
    H=[(-2.3,RR(.34,.26,.12)),(-1.9,RR(.46,.32,.14)),(.3,RR(.46,.32,.14)),(.9,RR(.32,.24,.1))]
    loft(M,H,rr_role)
    for sx in (1,-1):
        P=[(.2,RR(.15,.21,.07,sx*.28,0)),(1.45,RR(.13,.18,.06,sx*.27,0)),(2.15,RR(.08,.1,.04,sx*.25,-.01)),(2.4,RR(.03,.04,.015,sx*.23,-.02))]
        loft(M,P,rr_role);band(M,1.9,1.98,.1,.13,.045,sx*.256,-.007)                                               # prong
        x=sx*.6;loft(M,[(-2.4,C(.15,-.04,x)),(-1.1,C(.15,-.04,x)),(-.7,C(.05,-.04,x*.93))],c_role)                  # side drive pod
        plate(M,[(sx*.44,-.04,-2.1),(sx*.5,-.04,-2.1),(sx*.5,-.04,-1.1),(sx*.44,-.04,-1.0)],.08,MID,.9)
        collar(M,-2.56,-2.25,.16,3,x,-.04);M.vent((x,-.04,-2.6),.12)
        for z in (-1.2,-.4,.4):pd(M,(sx*.3,.32,z),.07)
        pd(M,(sx*.28,.21,1.3),.06)
        side(M,H,-1.8,.2,-.08,.2)
        sidewin(M,sx*(.28+.152),.05,.5,1.4)
    # the spinal cannon: a barrel built as a run of ribbed collars, glowing accelerator bands between them
    tube(M,[(0,0,.6),(0,0,2.55)],[.075,.06],DARK,.95,10,cap1=False)
    for z in (1.0,1.45,1.9):
        collar(M,z,z+.18,.12-.01*(z-1),3)
        ring(M,(0,0,z+.27),.11-.01*(z-1),.018,WIN,seg=18,sides=5)
    ring(M,(0,0,2.55),.075,.016,ACC,seg=14,sides=4);bore(M,(0,0,2.55),.06)
    S=[(-1.2,RR(.12,.05,.03,0,.3)),(-1.0,RR(.2,.09,.05,0,.32)),(.2,RR(.18,.08,.05,0,.31)),(.5,RR(.06,.03,.02,0,.3))]
    loft(M,S,rr_role)                                                                                             # capacitor bank
    for z in (-.8,-.4,0):on_hull(M,S,z-.1,z+.1,.13,.008,WIN,.9)
    fh_bridge(M,(0,.38,-1.55),.95)
    keel(M,-2.0,.6,.3,.1,-.33)
    for z in (-2.0,-.2):band(M,z,z+.08,.46,.32,.14)
    for sx in (1,-1):
        blade(M,sx,.42,-.0,1.2,2.45,.12)
        for z0,z1 in ((-1.7,-1.0),(-.7,.0)):sidewin(M,sx*.465,.24,z0,z1)
    shieldgen(M,(0,-.33,-.7),.12,up=False)
    collar(M,-2.68,-2.25,.38,5);bell(M,-2.68,.32,.24)
    lights(M,[(.25,-.1,2.25),(-.25,-.1,2.25)],.035)
    return finish(M,4.1,1.0)

# ============================================================== Homestead: carrier (after the Sovereign)
def homestead():
    M=Mesh(223)
    H=[(-2.2,RR(.7,.3,.14)),(-1.6,RR(1.05,.4,.16)),(1.0,RR(1.05,.4,.16)),(1.5,RR(.9,.36,.15))]
    loft(M,H,rr_role)
    plate(M,[(-.72,.405,1.4),(.72,.405,1.4),(.72,.405,-1.45),(-.72,.405,-1.45)],.012,MID,.95)                      # the flight deck, on the flat top
    spots(M,[(-.32,1.0),(.32,1.0),(-.32,-.75),(.32,-.75)],.14,.41)
    for x in (-.34,.34):plate(M,[(x-.012,.414,1.35),(x+.012,.414,1.35),(x+.012,.414,-1.4),(x-.012,.414,-1.4)],.003,WIN,.9)
    for sx in (1,-1):
        P=[(1.3,RR(.38,.32,.12,sx*.58,-.02)),(2.2,RR(.36,.3,.11,sx*.58,-.03)),(2.4,RR(.3,.24,.1,sx*.58,-.04))]
        loft(M,P,rr_role);band(M,2.0,2.08,.36,.3,.11,sx*.58,-.03)                                                 # bow prong with a hangar
        mouth(M,(sx*.58,-.03,2.4),.42,.26)
        x=sx*1.18;loft(M,[(-2.55,C(.2,-.05,x)),(-.9,C(.2,-.05,x)),(-.6,C(.06,-.05,x*.95))],c_role)                 # engine pod on each flank
        plate(M,[(sx*1.0,-.05,-2.2),(sx*1.06,-.05,-2.2),(sx*1.06,-.05,-.9),(sx*1.0,-.05,-.8)],.1,MID,.9)
        collar(M,-2.72,-2.3,.21,4,x,-.05);M.vent((x,-.05,-2.76),.16)
        for z in (-1.0,-.2,.6):pd(M,(sx*.9,.4,z),.07)
        side(M,H,-1.5,.9,-.1,.24)
        sidewin(M,sx*(.58+.382),.08,1.5,2.2)
    box(M,(0,-.02,1.52),(.36,.5,.04),DARK,sh=.6)
    keel(M,-1.9,1.3,.7,.12,-.42)
    for z in (-2.0,1.15):band(M,z,z+.09,1.05,.4,.16)
    for sx in (1,-1):
        blade(M,sx,.96,-.02,1.4,2.6,.2,.05)
        for z0,z1 in ((-1.4,-.7),(-.5,.2),(.4,.95)):sidewin(M,sx*1.055,.3,z0,z1)
        plate(M,[(sx*.735,.413,1.38),(sx*.75,.413,1.38),(sx*.75,.413,-1.43),(sx*.735,.413,-1.43)],.004,ACC,.95)   # deck edge lines
    fh_bridge(M,(.88,.4,-.6),1.3)                                                                                  # bridge island beside the deck
    shieldgen(M,(0,.42,-1.8),.18)
    for x in (-.42,0,.42):collar(M,-2.55,-2.15,.2,4,x,0);bell(M,-2.55,.17,.14,0,x)                               # three collared main drives
    lights(M,[(.58,.25,2.36),(-.58,.25,2.36)],.04)
    return finish(M,4.6,1.0)

FREEHOLD_CAP=[('Marshal','Escort',marshal,'Shrike'),('Arbiter','Destroyer',arbiter,'Peregrine'),('Homestead','Carrier',homestead,'Sovereign')]
