# Driftgate Beyond: the Freehold line's work ships (miners and haulers) for declared player factions (preview, not in the model
# pack yet). Second pass, 28 Nov 2026 (the user, on the first: "a couple are decent but most of them are trash" - they were kits
# of tubes with no main shape). Each hull now has one dominant body, a ROUNDED-BOX section (Halcyon is lens, Varkesh hex,
# Ostrova diamond, the Freehold fighters round): its flat faces carry the company-colour panels and the hatches. Kept from the
# Freehold language: ribbed drive collars, bubble canopies, forward-reaching arms and blades, company-colour (ACC) panels.
#   Miners: Spade, a fork (two arms, the lens between them); Quarry, a scoop jaw; Bedrock, a drill between two prongs.
#   Haulers: sky-cranes, a spine with a bridge head and containers clamped under it: Packet and Drover one, Caravan three.
# Third pass, 28 Nov 2026 (a polish pass, to the finish of the Freehold fighters' second): the fighters' shared touches -
# collars that end in a tail cone and a bell nozzle with a lip ring, bevelled wings and fins with knife edges and panels cut
# to the planform, company nose bands and plating seams, canopies seated on sills. Bellies are worked (keel plates, skids,
# dump doors). The haulers' spine is a girder: gantry frames where the clamps hang, dark webs between them, a dorsal ridge
# and shoulder pipes, a power block astern; the bridge head is a cab wider than the spine. Containers have bevelled ends,
# end doors, one flank stripe and skids, so three in a row read as three. Structural changes are named at each builder.
# Work-ship conventions as in beyond_work.py: girth 1.12, mining heads by lens_head (recorded), charge launchers, a gun or two.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,cbox,plate,barrel,ring,on_hull,cheek,loft_top,loft_side
from beyond_work import finish,tube,drill,lens_head,launcher,lights
import beyond_freehold as FH
from beyond_freehold import band,seams,wing,panels,inlay,cut,inset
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
TOP,LEFT,BELLY,RIGHT=(3,4),(7,8),(11,12),(15,16)          # band()'s js for a rounded box's four flat faces
def loft_bot(H,z,x=0.0):return -loft_top([(a,[(p,-q) for p,q in P]) for a,P in H],z,x)
def on_belly(M,H,z0,z1,hw,t,role,sh=1.0,sink=.008,dx=0.0):
    # on_hull() for the underside: a slab along a loft's belly from z0 to z1, hanging t below it and sunk a little into it
    zs=sorted({z0,z1,*[s[0] for s in H if z0<s[0]<z1]});S=[]
    for z in zs:
        hi=max(loft_bot(H,z,dx+x) for x in (-hw,0,hw))+sink;lo=loft_bot(H,z,dx)-t
        S.append((z,[(dx-hw,lo),(dx+hw,lo),(dx+hw,hi),(dx-hw,hi)]))
    loft(M,S,(role,sh))
def hoop(M,c,R,w,role,sh=1.0,sides=14):
    # a band round a tube (a rib, a strap, a lip): a short capped sleeve, a third of a torus ring's triangles
    tube(M,[(c[0],c[1],c[2]-w/2),(c[0],c[1],c[2]+w/2)],[R,R],role,sh,sides)
def collar(M,z0,z1,R,n,x=0.0,y=0.0,tail=.08,sides=14):
    # the Freehold drive collar as the fighters now have it: a dark ribbed sleeve with a company ring at its fore end, a
    # tail cone aft of it and a bell nozzle with a lip ring (the nozzle's lip is at z0-tail)
    r=R*.74;zl=z0-tail
    tube(M,[(x,y,zl+.035),(x,y,z0),(x,y,z1)],[r*.92,R,R],DARK,1.05,sides,cap0=False,cap1=True)
    for k in range(n):hoop(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.07,(z1-z0)/n*.42,MID,.95,sides)
    hoop(M,(x,y,z1-.012),R*1.1,.026,ACC,.95,sides)
    ring(M,(x,y,zl+.014),r*1.12,r*.07,MID,seg=14,sides=4);M.vent((x,y,zl),r)
def canopy(M,H,z,r,sq,bows=2,dy=0.0):return FH.canopy(M,H,z,r,sq,bows,dy)          # the fighters' bubble: a sill, the glass, bows and a centre rail
def fin(M,sx,base,poly,cant=0.0,th=.026,split=None):FH.fin(M,sx,base,poly,cant=cant,th=th,split=split,bev=.016)
def side(M,H,z0,z1,y0,y1,role=ACC,d=.004,sh=.95):
    # a panel on a hull's flat flank, both sides
    for sx in (1,-1):
        P=[(sx*(loft_side(H,z,y)+d),y,z) for z,y in ((z0,y0),(z1,y0),(z1,y1),(z0,y1))];plate(M,P,.006,role,sh)
def hatch2(M,H,z0,z1,hw,dx=0.0):
    # a hatch on top of a hull: a company-colour frame, a dark door inside it and the seam where its two leaves meet
    on_hull(M,H,z0,z1,hw,.006,ACC,.9,dx=dx);on_hull(M,H,z0+.022,z1-.022,hw-.022,.011,DARK,.75,dx=dx)
    on_hull(M,H,(z0+z1)/2-.006,(z0+z1)/2+.006,hw-.03,.014,MID,.7,dx=dx)
def dump(M,H,z0,z1,hw,dx=0.0):
    # a dump door in a hull's belly: a company frame and a dark door
    on_belly(M,H,z0,z1,hw,.006,ACC,.85,dx=dx);on_belly(M,H,z0+.022,z1-.022,hw-.022,.011,DARK,.8,dx=dx)
def belly(M,H,z0,z1,hw,xs):
    # a worked underside: a keel plate along the belly and a dark skid rail at each x in xs
    on_belly(M,H,z0,z1,hw,.012,MID,.8)
    for x in xs:on_belly(M,H,z0+.04,z1-.04,.018,.03,DARK,1.15,dx=x)
def arm(M,A,band_z,seam_z):
    # a forward arm (a fork arm, a jaw, a prong): a rounded-box loft with a company band behind its tip and a plating seam
    loft(M,A,rr_role);band(M,A,band_z,band_z+.055,ACC,.95,lift=.007);band(M,A,seam_z-.004,seam_z+.004,DARK,1.25,lift=.002)
def tip_pod(M,x,y,z0,z1,r):
    # a wing-tip pod: a slim tube with a pointed nose and a running light in it
    tube(M,[(x,y,z0),(x,y,z0+.04),(x,y,z1-.07),(x,y,z1)],[r*.6,r,r,r*.45],MID,.95,8);FH.lamp(M,(x,y,z1),r*.62)
def wing_slab(M,sx,poly,y,th,k,x0,pan,d=.045):
    # a bevelled wing (see beyond_freehold.wing) with a company panel cut to its planform between the spans in pan
    wing(M,sx,poly,y,th,k=k,x0=x0);panels(M,sx,poly,y,th,pan,d=d,k=k,x0=x0)
def bridge(M,B,c,r,sq):
    # (28 Nov 2026, the user: fix the cockpits) a bridge hump rising out of the hull top aft and running down to the bow, with
    # a wraparound windscreen set into its front slope and a company stripe along its spine (it was a box with a dome on it)
    # Third pass: the windscreen sits on a sill, with a centre rail over the glass.
    loft(M,B,rr_role);c=np.array(c,float);a,b,l=r*sq[0],r*sq[1],r*sq[2]
    M.blob(tuple(c-[0,b*.3,0]),r,MID,sub=2,squash=(sq[0]*1.07,sq[1]*.6,sq[2]*1.05),noise=0)
    M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for k in range(3):
        dz=l*(-.35+.7*(k+.5)/3);f=math.sqrt(max(0,1-(dz/l)**2))
        pts=[c+[math.cos(t)*a*f*1.03,math.sin(t)*b*f*1.03,dz] for t in np.linspace(0,PI,11)]
        M.tube(pts,[.009]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
    on_hull(M,B,B[0][0]+.06,c[2]-l*.9,.03,.008,ACC,.9)

# ============================================================== MINERS
def spade():      # light miner: a stubby rounded-box body that forks into two short arms with drills, the mining lens in a chin housing between them
    # third pass: the body tapers to a nose over the chin housing; drooped bevelled wings with tip pods; canted slab fins
    M=Mesh(211)
    H=[(-.7,RR(.17,.12,.07)),(-.6,RR(.25,.17,.09)),(-.1,RR(.275,.185,.1)),(.2,RR(.27,.18,.1)),(.42,RR(.23,.145,.08,0,-.005)),(.55,RR(.15,.09,.05,0,-.012))]
    loft(M,H,rr_role)
    canopy(M,H,.22,.118,(.95,.8,1.5))
    collar(M,-.84,-.58,.2,4)
    band(M,H,.43,.48,ACC,.95);seams(M,H,(.0,-.56))
    for sx in (1,-1):
        A=[(.02,RR(.05,.07,.03,sx*.2,-.03)),(.26,RR(.08,.09,.035,sx*.215,-.03)),(.74,RR(.066,.076,.03,sx*.215,-.04)),(.9,RR(.036,.042,.015,sx*.205,-.045))]
        arm(M,A,.66,.4)
        hoop(M,(sx*.205,-.045,.9),.05,.035,MID,.9,10);drill(M,(sx*.205,-.045,.9),.24,.04)
        barrel(M,(sx*.215,.05,.46),.3,.013)
        WI=[(.22,.06),(.6,-.17),(.6,-.4),(.22,-.5)];k=-.27
        wing_slab(M,sx,WI,-.01,.036,k,.22,((.3,.53),))
        tip_pod(M,sx*.6,-.01+k*.38,-.46,-.08,.034)
        fin(M,sx,(.2,.13),[(-.26,0),(-.5,.22),(-.63,.22),(-.6,0)],cant=22,split=.15)
    loft(M,[(.26,RR(.1,.05,.03,0,-.13)),(.48,RR(.1,.085,.04,0,-.095)),(.6,RR(.085,.08,.04,0,-.09))],lambda i,j:(MID,.95 if j<8 else .85))   # the chin housing
    lens_head(M,(0,-.09,.6),.065)
    for z in (-.42,-.16):hatch2(M,H,z-.11,z+.11,.15)
    side(M,H,-.5,-.04,-.06,.08);side(M,H,-.46,-.08,-.035,.055,DARK,.008,.9)
    belly(M,H,-.56,.2,.13,(.15,-.15))
    launcher(M,(0,-.215,-.3),2,pylon=.05)
    lights(M,[(.1,.03,.55),(-.1,.03,.55)],.026)
    return finish(M,2.0)

def quarry():     # medium miner: a broad rounded-box hopper hull; two jaw arms reach forward round a ribbed ore intake, mining lenses at their tips; a raised bridge; twin collared drives
    # third pass, structural: the jaw has a floor - a scoop tray with a company cutting edge and teeth between the arms, under the intake
    M=Mesh(212)
    H=[(-.98,RR(.28,.16,.09)),(-.86,RR(.4,.22,.12)),(-.2,RR(.44,.245,.13)),(.15,RR(.44,.24,.13)),(.45,RR(.4,.215,.12)),(.56,RR(.36,.19,.1))]
    loft(M,H,rr_role)
    B=[(-.45,RR(.1,.06,.03,0,.2)),(-.15,RR(.15,.12,.06,0,.22)),(.2,RR(.17,.15,.07,0,.22)),(.42,RR(.15,.1,.06,0,.2)),(.56,RR(.1,.04,.03,0,.17))]
    bridge(M,B,(0,.31,.33),.12,(1.2,.6,1.7))                                                                       # the bridge: a hump faired into the hull, a wraparound windscreen at its front
    seams(M,H,(.16,-.84))
    for sx in (1,-1):
        A=[(.08,RR(.07,.12,.04,sx*.3,-.02)),(.36,RR(.105,.155,.05,sx*.335,-.02)),(.9,RR(.09,.13,.045,sx*.32,-.03)),(1.03,RR(.075,.11,.04,sx*.31,-.035)),(1.1,RR(.05,.075,.025,sx*.3,-.04))]
        arm(M,A,.82,.6)
        lens_head(M,(sx*.3,-.04,1.1),.055)
        barrel(M,(sx*.335,.125,.55),.36,.016)
        collar(M,-1.14,-.84,.17,4,sx*.22)
        WI=[(.4,-.12),(.8,-.4),(.8,-.68),(.4,-.8)];k=-.26
        wing_slab(M,sx,WI,-.04,.042,k,.4,((.48,.72),))
        tip_pod(M,sx*.8,-.04+k*.4,-.74,-.3,.04)
        fin(M,sx,(.37,.15),[(-.48,0),(-.76,.27),(-.92,.27),(-.88,0)],cant=16,split=.18)
        launcher(M,(sx*.22,-.245,-.2),3,pylon=.05)
        for z in (-.62,-.3):hatch2(M,H,z-.13,z+.13,.13,sx*.22)
        dump(M,H,-.72,-.4,.1,sx*.2)
        side(M,H,.3,.5,.02,.1,DARK,.006,.9)
    box(M,(0,-.02,.57),(.46,.28,.04),DARK,sh=.6)                                                                  # the ore intake between the jaws
    for k in range(5):box(M,(0,-.015+(k-2)*.05,.6),(.46,.014,.03),MID,sh=.85)
    box(M,(0,.135,.6),(.48,.03,.06),ACC,sh=.92)                                                                   # its brow
    plate(M,[(-.24,-.15,.5),(.24,-.15,.5),(.24,-.165,.86),(-.24,-.165,.86)],.03,MID,.9)                         # the scoop tray
    box(M,(0,-.166,.87),(.48,.036,.05),ACC,sh=.95)
    for x in (-.17,-.057,.057,.17):box(M,(x,-.168,.93),(.05,.03,.1),DARK,taper=(.35,.4),sh=1.1)
    side(M,H,-.75,.25,-.08,.1)
    belly(M,H,-.84,.45,.07,(.36,-.36))
    lights(M,[(.3,.12,.95),(-.3,.12,.95)],.03)
    return finish(M,2.6)

def bedrock():    # heavy miner: a broad rounded-box hull; a great drill on a housing between two long prongs with lenses; ore drums braced to its flanks; twin collared drives
    # third pass: the drums sit in strapped cradles and feed the hull through pipes; the prongs are tied to the drill housing
    M=Mesh(213)
    H=[(-1.08,RR(.32,.17,.1)),(-.96,RR(.48,.24,.13)),(-.1,RR(.52,.27,.14)),(.35,RR(.48,.25,.13)),(.6,RR(.36,.18,.1))]
    loft(M,H,rr_role)
    B=[(-.5,RR(.12,.06,.03,0,.23)),(-.15,RR(.2,.13,.06,0,.25)),(.2,RR(.23,.16,.07,0,.25)),(.45,RR(.2,.11,.06,0,.22)),(.6,RR(.13,.05,.03,0,.18))]
    bridge(M,B,(0,.34,.36),.13,(1.35,.6,1.7))                                                                      # the bridge, faired into the hull, a wide wraparound windscreen
    seams(M,H,(.36,-.94))
    tube(M,[(0,-.03,.5),(0,-.03,.62),(0,-.03,.86)],[.17,.16,.13],DARK,.95,14)                                      # the drill housing
    for z in (.64,.72):hoop(M,(0,-.03,z),.158-(z-.62)*.125,.03,MID,.9)
    hoop(M,(0,-.03,.82),.142,.035,ACC,.95)
    drill(M,(0,-.03,.85),.6,.13)
    for sx in (1,-1):
        A=[(.1,RR(.07,.1,.04,sx*.34,-.04)),(.36,RR(.1,.13,.05,sx*.365,-.04)),(1.05,RR(.08,.11,.04,sx*.35,-.05)),(1.18,RR(.065,.09,.035,sx*.34,-.055)),(1.25,RR(.04,.06,.02,sx*.33,-.06))]
        arm(M,A,.95,.68)
        lens_head(M,(sx*.33,-.06,1.25),.05)
        barrel(M,(sx*.365,.085,.7),.38,.018)
        box(M,(sx*.2,-.04,.74),(.2,.05,.07),MID,sh=.85)                                                           # prong tied to the housing
        x=sx*.76;tube(M,[(x,-.02,-.9),(x,-.02,-.85),(x,-.02,-.78),(x,-.02,.18),(x,-.02,.25),(x,-.02,.3)],[.09,.16,.2,.2,.16,.09],LIGHT,.95,16)   # ore drum
        for z in (-.3,):hoop(M,(x,-.02,z),.207,.03,DARK,1.1,16)
        for z in (-.6,-.0):
            hoop(M,(x,-.02,z),.21,.07,ACC,.95,16)                                                                 # cradle straps
            cbox(M,(sx*.57,-.02,z),(.2,.16,.11),MID,sh=.9)                                                        # cradle arms to the hull
        tube(M,[(x,-.02,.29),(x,-.02,.31)],[.07,.07],DARK,.7,10)
        tube(M,[(x,.16,-.3),(sx*.66,.26,-.3),(sx*.46,.22,-.3)],[.035,.035,.035],MID,.9,8)                         # feed pipe, drum to hull
        launcher(M,(x,-.24,-.3),3,pylon=.03)
        collar(M,-1.24,-.93,.17,4,sx*.26)
        fin(M,sx,(.44,.17),[(-.58,0),(-.86,.3),(-1.02,.3),(-.98,0)],cant=14,split=.2)
        for z in (-.7,-.35):hatch2(M,H,z-.13,z+.13,.12,sx*.26)
        dump(M,H,-.8,-.45,.11,sx*.2)
        side(M,H,.36,.56,.02,.1,DARK,.006,.9)
    side(M,H,-.85,.25,-.1,.12)
    belly(M,H,-.94,.5,.06,(.4,-.4))
    lights(M,[(.2,.12,.6),(-.2,.12,.6)],.03)
    return finish(M,3.2)

# ============================================================== HAULERS
def cont_role(i,j):
    if j==3:return (LIGHT,.97)
    if j in (0,1,2,4,5,6):return (LIGHT,.92)
    if j in (7,15):return (LIGHT,.86)
    if j==11:return (MID,.8)
    return (MID,.88)
def cont_role2(i,j):r,s=cont_role(i,j);return (MID,s*1.08)
def container(M,z0,z1,w,h,y,kind=0):
    # a cargo container: a rounded box with bevelled ends, company end frames, a few flank ribs and one company stripe, doors
    # in both ends and skids under it. kind 1: a darker box with two company hoops round it instead of the end frames
    e=.05;H=[(z0,RR(w-.03,h-.03,.045,0,y)),(z0+e,RR(w,h,.06,0,y)),(z1-e,RR(w,h,.06,0,y)),(z1,RR(w-.03,h-.03,.045,0,y))];L=z1-z0
    loft(M,H,cont_role2 if kind else cont_role)
    if kind:
        for z in (z0+L*.3,z1-L*.3):band(M,H,z-.035,z+.035,ACC,.95,lift=.008)
        side(M,H,z0+L*.5-.07,z0+L*.5+.07,y-h*.3,y+h*.3,DARK,.004,.9)
    else:
        for a in (z0+e,z1-e-.045):band(M,H,a,a+.045,ACC,.95,lift=.008)
        n=max(2,round(L/.22))
        for k in range(1,n):
            zz=z0+L*k/n
            for js in (LEFT,RIGHT):band(M,H,zz-.008,zz+.008,MID,.75,lift=.005,js=js)
        side(M,H,z0+e+.09,z1-e-.09,y+h*.18,y+h*.42,ACC,.006,.95)
    for z,s in ((z0,-1),(z1,1)):                                                                                   # end doors: two leaves, lock bars
        box(M,(0,y,z+s*.003),(2*(w-.09),2*(h-.085),.012),MID,sh=.78);box(M,(0,y,z+s*.006),(.012,2*(h-.085),.014),DARK,sh=.8)
        for sx in (1,-1):box(M,(sx*(w-.09)*.5,y,z+s*.007),(.014,2*(h-.11),.014),ACC,sh=.9)
    for sx in (1,-1):on_belly(M,H,z0+e+.02,z1-e-.02,.025,.028,DARK,1.15,dx=sx*w*.55)                               # skids
    return H
def clamp(M,z,y_top,y_bot,x_out,l=.08):
    # an inverted-U clamp hanging from a gantry frame: a saddle across the spine's belly, two arms down the container's flanks
    cbox(M,(0,y_top,z),(2*x_out+.05,.05,l),MID,sh=.92)
    for sx in (1,-1):
        box(M,(sx*(x_out+.004),(y_top+y_bot)/2,z),(.034,y_top-y_bot+.04,l*.7),DARK,sh=1.15)
        box(M,(sx*(x_out+.002),y_bot,z),(.046,.055,l),ACC,sh=.92)
def crane(M,z0,z1,w,h,y,cz,frames,r=.12):
    # the sky-crane spine shared by the three haulers: a rounded-box girder over the containers with a bridge head forward.
    # Third pass: the head is a cab, wider and deeper than the spine, with a company nose band, lit side windows and a
    # canopy on a sill; the spine has gantry frames (where the clamps hang), dark webs between them, a dorsal ridge with
    # company plates and a pipe along each shoulder; a power block astern carries the wings.
    S=[(z0,RR(w*.7,h*.75,.05,0,y)),(z0+.1,RR(w,h,.06,0,y)),(cz-.36,RR(w,h,.06,0,y)),(cz-.18,RR(w*1.22,h*1.3,.075,0,y-.025)),(cz+.06,RR(w*1.12,h*1.22,.07,0,y-.04)),
       (cz+.25,RR(w*.7,h*.75,.05,0,y-.06)),(cz+.35,RR(w*.34,h*.36,.03,0,y-.075))]
    loft(M,S,rr_role);canopy(M,S,cz-.05,r,(1.05,.85,1.55),dy=.012)
    band(M,S,cz+.17,cz+.215,ACC,.95);band(M,S,cz-.3,cz-.292,DARK,1.25,lift=.002)
    side(M,S,cz-.16,cz+.04,y-.045,y-.01,WIN,.004,1.0)
    fr=sorted(frames);ends=[z0+.12]+fr+[cz-.38]
    for z in fr:band(M,S,z-.035,z+.035,MID,.8,lift=.014)
    on_hull(M,S,z0+.14,cz-.4,w*.34,.016,MID,.88)
    for a,b in zip(ends[:-1],ends[1:]):
        if b-a<.16:continue
        on_hull(M,S,a+.06,b-.06,w*.2,.024,ACC,.92)
        side(M,S,a+.07,b-.07,y-h*.3,y+h*.3,DARK,.004,.95)
    for sx in (1,-1):tube(M,[(sx*(w-.03),y+h+.004,z0+.2),(sx*(w-.03),y+h+.004,cz-.34)],[.016,.016],MID,.8,6)
    return S
def power(M,S,z0,l,w,h,y):
    # the power block astern: a deeper, wider housing over the spine's tail with a vent grille on top
    P=[(z0,RR(w*.95,h*.95,.06,0,y)),(z0+.06,RR(w*1.28,h*1.2,.07,0,y+h*.1)),(z0+l-.12,RR(w*1.28,h*1.2,.07,0,y+h*.1)),(z0+l,RR(w*1.0,h*.98,.06,0,y))]
    loft(M,P,lambda i,j:(MID,rr_role(i,j)[1]*1.05));n=3
    for k in range(n):a=z0+.1+(l-.26)*k/n;on_hull(M,P,a,a+(l-.26)/n*.55,w*.8,.012,DARK,.85)
    return P
def pod(M,x,y,z0,z1,R,n=3):
    # a wing engine: a light cowl with a company intake ring and a dark intake, the collar and its bell nozzle aft
    zc=z0+(z1-z0)*.36
    tube(M,[(x,y,zc-.02),(x,y,z1-.07),(x,y,z1)],[R,R,R*.84],LIGHT,.95,14,cap0=True,cap1=False)
    tube(M,[(x,y,z1-.05),(x,y,z1-.012)],[R*.8,R*.8],DARK,.5,12,cap0=False,cap1=True)
    ring(M,(x,y,z1-.006),R*.87,R*.11,ACC,seg=14,sides=4);M.blob((x,y,z1-.03),R*.3,MID,sub=1,squash=(1,1,1.6),noise=0)
    collar(M,z0,zc,R*.93,n,x,y)
def hauler(M,S,w,h,y,x,R,wz,nz,fz,gun,rail):
    cheek(M,S,gun[2],gun[4],gun[5],y=gun[1])                                                                    # a gun low on each cheek of the head
    # what the three share aft of the head: bevelled wings from the power block to the nacelles, a fin on each nacelle, chin guns
    for sx in (1,-1):
        WI=[(w*.9,wz[0]),(x-R*.3,wz[1]),(x-R*.3,wz[2]),(w*.9,wz[3])];k=-.1
        wing_slab(M,sx,WI,y+.01,gun[3],k,w*.9,((w*.9+(x-w*.9)*.25,x-R*.9),),d=.04)
        yn=y+.01+k*(x-R*.3-w*.9);pod(M,sx*x,yn,nz[0],nz[1],R)
        fin(M,sx,(x,yn+R*.8),[(fz[0],0),(fz[0]-fz[2]*.5,fz[1]),(fz[0]-fz[2]*.95,fz[1]),(fz[0]-fz[2],0)],cant=12,split=fz[1]*.68)
    box(M,(0,rail[0],(rail[1]+rail[2])/2),(rail[3],rail[4],rail[2]-rail[1]),DARK,sh=.95)                         # the cargo rail under the spine

def packet():     # light hauler: the sky-crane at its smallest - a short spine and bridge head carrying one container, a collared drive, two small nacelles
    M=Mesh(214)
    S=crane(M,-.8,.85,.14,.09,.2,.5,(-.44,.16),r=.11)
    power(M,S,-.78,.4,.14,.09,.2);collar(M,-.9,-.76,.1,3,0,.2)
    container(M,-.58,.3,.25,.15,-.05)
    for z in (-.44,.16):clamp(M,z,.12,-.05,.25,.07)
    hauler(M,S,.14,.09,.2,.47,.085,(-.4,-.46,-.68,-.74),(-.8,-.3),(-.44,.15,.26),(0,.12,.44,.03,.26,.012),(.115,-.6,.34,.14,.04))
    return finish(M,2.0)

def drover():     # medium hauler: a sky-crane - a spine with a bridge head carries one big container clamped beneath it; two collared nacelles on short wings
    M=Mesh(215)
    S=crane(M,-1.05,1.0,.2,.12,.28,.82,(-.6,-.12,.36))
    power(M,S,-1.03,.55,.2,.12,.28);collar(M,-1.16,-1.0,.14,3,0,.28)
    container(M,-.8,.55,.36,.2,-.06)
    for z in (-.6,.36):clamp(M,z,.17,-.06,.36,.09)
    hauler(M,S,.2,.12,.28,.7,.12,(-.56,-.62,-.9,-.98),(-1.08,-.34),(-.52,.21,.34),(0,.17,.74,.04,.3,.014),(.15,-.84,.6,.18,.04))
    return finish(M,2.6)

def caravan():    # heavy hauler: the sky-crane at its longest - a long spine carrying three containers in a row, a bridge head, three collared drives astern
    # third pass: the three containers stand apart - bevelled ends, wider gaps, and the middle one a darker box with company hoops
    M=Mesh(216)
    S=crane(M,-1.45,1.55,.24,.14,.36,1.42,(-.93,-.05,.83))   # (the user: the front container further back - the bridge head reaches well ahead of it)
    power(M,S,-1.43,.6,.24,.14,.36);collar(M,-1.56,-1.4,.17,4,0,.36)
    for k,(z0,z1) in enumerate(((-1.28,-.58),(-.38,.28),(.48,1.18))):
        container(M,z0,z1,.44,.24,-.05,k==1)
        clamp(M,(z0+z1)/2,.24,-.05,.44,.1)
    hauler(M,S,.24,.14,.36,.72,.15,(-.92,-1.0,-1.34,-1.42),(-1.56,-.84),(-1.02,.25,.38),(0,.23,1.34,.045,.32,.016),(.205,-1.34,1.22,.22,.05))
    return finish(M,3.55)

FREEHOLD_WORK=[('Miners',[('Spade','Light miner',spade),('Quarry','Medium miner',quarry),('Bedrock','Heavy miner',bedrock)]),
               ('Haulers',[('Packet','Light hauler',packet),('Drover','Medium hauler',drover),('Caravan','Heavy hauler',caravan)])]
