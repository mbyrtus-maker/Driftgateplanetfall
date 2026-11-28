# Driftgate Beyond: the Freehold line's work ships (miners and haulers) for declared player factions (preview, not in the model
# pack yet). Second pass, 28 Nov 2026 (the user, on the first: "a couple are decent but most of them are trash" - they were kits
# of tubes with no main shape). Each hull now has one dominant body, a ROUNDED-BOX section (Halcyon is lens, Varkesh hex,
# Ostrova diamond, the Freehold fighters round): its flat faces carry the company-colour panels and the hatches. Kept from the
# Freehold language: ribbed drive collars, bubble canopies, forward-reaching arms and blades, company-colour (ACC) panels.
#   Miners: Spade, a fork (two arms, the lens between them); Quarry, a scoop jaw; Bedrock, a drill between two prongs.
#   Haulers: sky-cranes, a spine with a bridge head and containers clamped under it: Packet and Drover one, Caravan three.
# Work-ship conventions as in beyond_work.py: girth 1.12, mining heads by lens_head (recorded), charge launchers, a gun or two.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,loft_top,loft_side
from beyond_work import finish,tube,drill,lens_head,launcher,lights
PI=math.pi

def RR(w,h,c,dx=0.0,dy=0.0,k=4):
    # a rounded box section, half-width w, half-height h, corner radius c: 16 points, flat top, sides and belly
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
    # the Freehold drive collar: a dark sleeve with raised ribs and a company-colour lip
    tube(M,[(x,y,z0),(x,y,z1)],[R,R],DARK,1.05,16)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4)
def canopy(M,c,r,sq,bows=2):
    c=np.array(c,float);a,b,l=r*sq[0],r*sq[1],r*sq[2];M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for k in range(bows):
        dz=l*(-.35+.7*(k+.5)/bows);f=math.sqrt(max(0,1-(dz/l)**2))
        pts=[c+[math.cos(t)*a*f*1.03,math.sin(t)*b*f*1.03,dz] for t in np.linspace(0,PI,11)]
        M.tube(pts,[.009]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
def panel(M,P,th,role=LIGHT,sh=1.0):plate(M,P,th,role,sh)
def inl(M,P,th,u0,u1,v0,v1,role=ACC):
    # a company-colour inlay on the quad P (P0,P1 along u at v=0; P3,P2 at v=1), laid on its upper (or outer) face
    P=[np.array(p,float) for p in P];n=np.cross(P[1]-P[0],P[3]-P[0]);n/=np.linalg.norm(n)
    if n[1]<-1e-6 or (abs(n[1])<1e-6 and n[0]*sum(p[0] for p in P)<0):n=-n
    q=lambda u,v:(1-v)*((1-u)*P[0]+u*P[1])+v*((1-u)*P[3]+u*P[2])+n*(th/2+.004)
    plate(M,[q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)],.006,role,.95)
def side(M,H,z0,z1,y0,y1,role=ACC,d=.004,sh=.95):
    # a panel on a hull's flat flank, both sides
    for sx in (1,-1):
        P=[(sx*(loft_side(H,z,y)+d),y,z) for z,y in ((z0,y0),(z1,y0),(z1,y1),(z0,y1))];plate(M,P,.006,role,sh)
def hatch2(M,H,z0,z1,hw,dx=0.0):
    # a hatch on top of a hull: a company-colour frame and a dark door inside it
    on_hull(M,H,z0,z1,hw,.005,ACC,.9,dx=dx);on_hull(M,H,z0+.025,z1-.025,hw-.025,.009,DARK,.75,dx=dx)
def fin(M,x,y,z,h,l,lean=.1):
    # a canted tail fin with a company-colour tip
    sx=1 if x>=0 else -1
    plate(M,[(x,y,z),(x+sx*lean,y+h,z-l*.55),(x+sx*lean,y+h,z-l*.85),(x,y,z-l)],.025,LIGHT,.95)
    plate(M,[(x+sx*lean*.75,y+h*.75,z-l*.42),(x+sx*lean,y+h,z-l*.55),(x+sx*lean,y+h,z-l*.85),(x+sx*lean*.75,y+h*.75,z-l*.87)],.029,ACC,.95)
def bridge(M,B,c,r,sq):
    # (28 Nov 2026, the user: fix the cockpits) a bridge hump rising out of the hull top aft and running down to the bow, with
    # a wraparound windscreen set into its front slope and a company stripe along its spine (it was a box with a dome on it)
    loft(M,B,rr_role);canopy(M,c,r,sq,bows=3);on_hull(M,B,B[0][0]+.06,c[2]-r*sq[2]*.9,.03,.008,ACC,.9)
def container(M,z0,z1,w,h,y,ribs=3):
    # a cargo container: a rounded box with company-colour end frames, dark ribs round it and flank panels
    H=[(z0,RR(w,h,.06,0,y)),(z1,RR(w,h,.06,0,y))];loft(M,H,rr_role)
    for z in (z0+.04,z1-.04):loft(M,[(z-.03,RR(w+.012,h+.012,.065,0,y)),(z+.03,RR(w+.012,h+.012,.065,0,y))],(ACC,.92))
    L=z1-z0
    for k in range(1,ribs+1):zz=z0+L*k/(ribs+1);loft(M,[(zz-.018,RR(w+.008,h+.008,.063,0,y)),(zz+.018,RR(w+.008,h+.008,.063,0,y))],(DARK,1.0))
    for k in range(ribs+1):
        a=z0+L*k/(ribs+1)+.07;b=z0+L*(k+1)/(ribs+1)-.07
        side(M,H,a,b,y-h*.5,y+h*.5,ACC if k%2==0 else MID,.004,.95 if k%2==0 else .8)
    for sx in (1,-1):on_hull(M,H,z0+.1,z1-.1,w*.12,.006,ACC,.9,dx=sx*w*.68)                                  # company stripes along its top edges
    return H

# ============================================================== MINERS
def spade():      # light miner: a stubby rounded-box body that forks into two short arms with drills, the mining lens on a chin block between them
    M=Mesh(211)
    H=[(-.72,RR(.17,.12,.07)),(-.62,RR(.25,.17,.09)),(.15,RR(.27,.18,.1)),(.42,RR(.24,.15,.09)),(.5,RR(.2,.12,.07))]
    loft(M,H,rr_role)
    canopy(M,(0,.18,.2),.12,(.95,.78,1.5))
    collar(M,-.86,-.6,.2,4);M.vent((0,0,-.9),.11)
    for sx in (1,-1):
        A=[(.2,RR(.075,.085,.035,sx*.19,-.03)),(.74,RR(.065,.075,.03,sx*.19,-.04)),(.9,RR(.035,.04,.015,sx*.18,-.045))]
        loft(M,A,rr_role);loft(M,[(.66,RR(.071,.081,.034,sx*.19,-.04)),(.72,RR(.071,.081,.034,sx*.19,-.04))],(ACC,.92))   # fork arm and its band
        drill(M,(sx*.18,-.045,.88),.24,.04)
        barrel(M,(sx*.19,.045,.5),.28,.013)
        W=[(sx*.26,.0,.08),(sx*.6,-.1,-.12),(sx*.6,-.1,-.36),(sx*.26,.0,-.45)];panel(M,W,.035)
        inl(M,W,.035,.2,.85,.25,.8);M.blob((sx*.6,-.1,-.24),.035,WIN,sub=1,noise=0)
        fin(M,sx*.1,.14,-.42,.2,.32)
    box(M,(0,-.1,.48),(.16,.11,.14),MID,sh=.9);lens_head(M,(0,-.1,.56),.065)
    for z in (-.42,-.14):hatch2(M,H,z-.11,z+.11,.18)
    side(M,H,-.5,.05,-.06,.08)
    launcher(M,(0,-.205,-.25),2,pylon=.05)
    lights(M,[(.12,.05,.5),(-.12,.05,.5)])
    return finish(M,2.0)

def quarry():     # medium miner: a broad rounded-box hopper hull; two jaw arms reach forward round a ribbed ore intake, mining lenses at their tips; a raised bridge; twin collared drives
    M=Mesh(212)
    H=[(-1.0,RR(.26,.15,.09)),(-.88,RR(.4,.22,.12)),(.1,RR(.44,.24,.13)),(.45,RR(.4,.22,.12)),(.55,RR(.34,.18,.1))]
    loft(M,H,rr_role)
    B=[(-.45,RR(.1,.06,.03,0,.2)),(-.15,RR(.15,.12,.06,0,.22)),(.2,RR(.17,.15,.07,0,.22)),(.42,RR(.15,.1,.06,0,.2)),(.56,RR(.1,.04,.03,0,.17))]
    bridge(M,B,(0,.31,.33),.12,(1.2,.6,1.7))                                                                       # the bridge: a hump faired into the hull, a wraparound windscreen at its front
    for sx in (1,-1):
        A=[(.3,RR(.1,.15,.05,sx*.33,-.02)),(.9,RR(.09,.13,.045,sx*.32,-.03)),(1.1,RR(.05,.08,.025,sx*.3,-.04))]
        loft(M,A,rr_role);loft(M,[(.82,RR(.096,.136,.048,sx*.32,-.03)),(.88,RR(.096,.136,.048,sx*.32,-.03))],(ACC,.92))
        lens_head(M,(sx*.3,-.04,1.1),.055)
        barrel(M,(sx*.33,.12,.55),.36,.016)
        collar(M,-1.18,-.86,.17,4,sx*.22);M.vent((sx*.22,0,-1.22),.13)
        W=[(sx*.42,-.04,-.15),(sx*.78,-.14,-.38),(sx*.8,-.14,-.68),(sx*.42,-.04,-.78)];panel(M,W,.04)
        inl(M,W,.04,.15,.85,.2,.8)
        fin(M,sx*.2,.15,-.72,.26,.38)
        launcher(M,(sx*.22,-.245,-.2),3,pylon=.05)
        for z in (-.62,-.3):hatch2(M,H,z-.13,z+.13,.13,sx*.2)
    box(M,(0,-.02,.57),(.46,.28,.04),DARK,sh=.6)                                                                  # the ore intake between the jaws
    for k in range(5):box(M,(0,-.02+(k-2)*.05,.6),(.44,.014,.03),MID,sh=.85)
    side(M,H,-.75,.35,-.08,.1)
    lights(M,[(.3,.12,.95),(-.3,.12,.95)])
    return finish(M,2.6)

def bedrock():    # heavy miner: a broad rounded-box hull; a great drill on a housing between two long prongs with lenses; ore drums braced to its flanks; twin collared drives
    M=Mesh(213)
    H=[(-1.1,RR(.3,.16,.1)),(-1.0,RR(.48,.24,.13)),(-.1,RR(.52,.27,.14)),(.35,RR(.48,.25,.13)),(.6,RR(.36,.18,.1))]
    loft(M,H,rr_role)
    B=[(-.5,RR(.12,.06,.03,0,.23)),(-.15,RR(.2,.13,.06,0,.25)),(.2,RR(.23,.16,.07,0,.25)),(.45,RR(.2,.11,.06,0,.22)),(.6,RR(.13,.05,.03,0,.18))]
    bridge(M,B,(0,.34,.36),.13,(1.35,.6,1.7))                                                                      # the bridge, faired into the hull, a wide wraparound windscreen
    tube(M,[(0,-.03,.55),(0,-.03,.86)],[.15,.13],DARK,.95,14);ring(M,(0,-.03,.8),.14,.018,ACC,seg=20,sides=4)
    drill(M,(0,-.03,.85),.6,.13)
    for sx in (1,-1):
        A=[(.3,RR(.1,.13,.05,sx*.36,-.04)),(1.05,RR(.08,.11,.04,sx*.35,-.05)),(1.25,RR(.04,.06,.02,sx*.33,-.06))]
        loft(M,A,rr_role);loft(M,[(.95,RR(.086,.116,.043,sx*.35,-.05)),(1.01,RR(.086,.116,.043,sx*.35,-.05))],(ACC,.92))
        lens_head(M,(sx*.33,-.06,1.25),.05)
        barrel(M,(sx*.36,.1,.7),.38,.018)
        x=sx*.76;tube(M,[(x,-.02,-.88),(x,-.02,-.8),(x,-.02,.2),(x,-.02,.28)],[.15,.2,.2,.15],LIGHT,.95,16)          # ore drum
        for z in (-.55,-.25,.05):ring(M,(x,-.02,z),.205,.014,DARK,seg=22,sides=4)
        for z in (-.75,.15):ring(M,(x,-.02,z),.21,.014,ACC,seg=22,sides=4)
        for z in (-.6,-.05):box(M,(sx*.6,-.02,z),(.2,.09,.09),MID,sh=.9)                                          # braces to the hull
        launcher(M,(x,-.24,-.3),3,pylon=.03)
        collar(M,-1.3,-.95,.17,4,sx*.26);M.vent((sx*.26,0,-1.34),.14)
        fin(M,sx*.26,.15,-.95,.3,.36)
        for z in (-.7,-.35):hatch2(M,H,z-.13,z+.13,.12,sx*.24)
    side(M,H,-.85,.25,-.1,.12)
    lights(M,[(.2,.12,.6),(-.2,.12,.6),(.35,.1,1.2),(-.35,.1,1.2)])
    return finish(M,3.2)

# ============================================================== HAULERS
def packet():     # light hauler: the sky-crane at its smallest - a short spine and bridge head carrying one container, a collared drive, two small nacelles
    M=Mesh(214)
    S=crane(M,-.8,.85,.14,.09,.2,.5)
    container(M,-.58,.3,.25,.15,-.05,1)
    for z in (-.5,.22):clamp(M,z,.12,-.05,.265)
    for sx in (1,-1):
        W=[(sx*.12,.2,-.2),(sx*.44,.17,-.36),(sx*.44,.17,-.66),(sx*.12,.2,-.72)];panel(M,W,.03)
        inl(M,W,.03,.2,.8,.15,.75)
        x=sx*.48;tube(M,[(x,.17,-.86),(x,.17,-.78),(x,.17,-.36),(x,.17,-.3)],[.07,.085,.085,.07],LIGHT,.95,14)
        ring(M,(x,.17,-.32),.082,.011,ACC,seg=16,sides=4);tube(M,[(x,.17,-.34),(x,.17,-.29)],[.068,.068],DARK,.5,14,cap0=False)
        collar(M,-.86,-.7,.092,3,x,.17);M.vent((x,.17,-.89),.07)
        fin(M,x,.24,-.62,.16,.22,.0)
        barrel(M,(sx*.09,.12,.52),.24,.012)
    collar(M,-.92,-.78,.1,3,0,.2);M.vent((0,.2,-.95),.075)
    for z in (-.5,-.2):on_hull(M,S,z,z+.2,.08,.006,ACC,.9)
    lights(M,[(.05,.16,.79),(-.05,.16,.79),(.26,-.05,.32),(-.26,-.05,.32)])
    return finish(M,2.0)

def crane(M,z0,z1,w,h,y,cockpit_z):
    # the sky-crane spine shared by Drover and Caravan: a rounded-box spine over the containers, a bridge head forward
    S=[(z0,RR(w*.6,h*.7,.05,0,y)),(z0+.1,RR(w,h,.07,0,y)),(cockpit_z-.25,RR(w,h,.07,0,y)),(cockpit_z,RR(w*.95,h*1.3,.08,0,y-.02)),(cockpit_z+.25,RR(w*.55,h*.7,.05,0,y-.04)),(cockpit_z+.35,RR(w*.2,h*.25,.02,0,y-.05))]
    loft(M,S,rr_role);canopy(M,(0,y+h*1.15,cockpit_z+.02),.12,(1.05,.72,1.5))
    return S
def clamp(M,z,y_top,y_bot,x_out):
    # an inverted-U clamp: a bar across the spine's belly and two arms down the container's flanks
    box(M,(0,y_top,z),(2*x_out+.04,.05,.08),MID,sh=.92)
    for sx in (1,-1):box(M,(sx*x_out,(y_top+y_bot)/2,z),(.04,y_top-y_bot+.05,.06),DARK,sh=1.1);box(M,(sx*(x_out-.005),y_bot,z),(.05,.05,.09),MID,sh=.9)
def drover():     # medium hauler: a sky-crane - a spine with a bridge head carries one big container clamped beneath it; two collared nacelles on short wings
    M=Mesh(215)
    S=crane(M,-1.05,1.0,.2,.12,.28,.82)
    container(M,-.8,.55,.36,.2,-.06,1)
    for z in (-.73,.48):clamp(M,z,.17,-.06,.385)
    for sx in (1,-1):
        W=[(sx*.18,.28,-.2),(sx*.66,.24,-.42),(sx*.66,.24,-.85),(sx*.18,.28,-.95)];panel(M,W,.04)
        inl(M,W,.04,.2,.8,.15,.75)
        x=sx*.7;tube(M,[(x,.24,-1.12),(x,.24,-1.0),(x,.24,-.35),(x,.24,-.25)],[.1,.12,.12,.1],LIGHT,.95,14)
        ring(M,(x,.24,-.27),.115,.014,ACC,seg=16,sides=4);tube(M,[(x,.24,-.3),(x,.24,-.24)],[.095,.095],DARK,.5,14,cap0=False)
        collar(M,-1.12,-.9,.13,3,x,.24);M.vent((x,.24,-1.16),.1)
        fin(M,x,.34,-.82,.22,.3,.0)
        barrel(M,(sx*.12,.16,.82),.3,.014)
    collar(M,-1.18,-1.0,.14,3,0,.28);M.vent((0,.28,-1.22),.1)
    for z in (-.7,-.3,.1):on_hull(M,S,z,z+.25,.12,.006,ACC,.9)
    lights(M,[(.08,.23,1.1),(-.08,.23,1.1),(.36,-.06,.58),(-.36,-.06,.58)]);box(M,(0,.15,-.12),(.18,.04,1.4),DARK,sh=.95)
    return finish(M,2.6)

def caravan():    # heavy hauler: the sky-crane at its longest - a long spine carrying three containers in a row, a bridge head, three collared drives astern
    M=Mesh(216)
    S=crane(M,-1.45,1.55,.24,.14,.36,1.42)   # (the user: the front container further back - the bridge head reaches well ahead of it)
    for z0,z1 in ((-1.28,-.58),(-.4,.3),(.48,1.18)):
        container(M,z0,z1,.44,.24,-.05,1)
        clamp(M,(z0+z1)/2,.24,-.05,.465)
    for sx in (1,-1):
        W=[(sx*.22,.36,-.9),(sx*.66,.3,-1.08),(sx*.66,.3,-1.4),(sx*.22,.36,-1.45)];panel(M,W,.045)
        inl(M,W,.045,.2,.8,.15,.75)
        x=sx*.7;tube(M,[(x,.3,-1.62),(x,.3,-1.5),(x,.3,-.95),(x,.3,-.85)],[.12,.15,.15,.12],LIGHT,.95,14)
        ring(M,(x,.3,-.87),.145,.016,ACC,seg=16,sides=4);tube(M,[(x,.3,-.9),(x,.3,-.84)],[.12,.12],DARK,.5,14,cap0=False)
        collar(M,-1.62,-1.35,.16,4,x,.3);M.vent((x,.3,-1.66),.13)
        fin(M,x,.43,-1.3,.26,.34,.0)
        barrel(M,(sx*.15,.24,1.35),.32,.016)
    collar(M,-1.62,-1.4,.17,4,0,.36);M.vent((0,.36,-1.66),.13)
    tube(M,[(0,.36,-1.45),(0,.36,-1.3)],[.14,.14],MID,.9,12)
    for z in (-1.1,-.7,-.3,.1,.5,.85):on_hull(M,S,z,z+.25,.14,.006,ACC,.9)
    lights(M,[(.1,.3,1.69),(-.1,.3,1.69)]);box(M,(0,.205,-.06),(.22,.05,2.6),DARK,sh=.95)   # nose lights; the cargo rail along the spine's belly
    return finish(M,3.55)

FREEHOLD_WORK=[('Miners',[('Spade','Light miner',spade),('Quarry','Medium miner',quarry),('Bedrock','Heavy miner',bedrock)]),
               ('Haulers',[('Packet','Light hauler',packet),('Drover','Medium hauler',drover),('Caravan','Heavy hauler',caravan)])]
