# Driftgate Beyond: corvette OPTIONS for the user to pick from (preview only). 29 Nov 2026, the user: "free range, and give
# me three designs for each" of the Halcyon, Ostrova and Freehold corvettes (the Mastiff, Brigand and Matron are approved).
# Nine hulls, three concepts a line; each keeps only the fundamentals: corvette size, three sockets (spine and both flanks)
# for the shared one-size pods, a small raised bridge, the line's language. beyond_corvette.py's Egret, Reliquary and Yeoman
# and its CORVETTES list are untouched until the user picks. Usage: python3 beyond_corvette_options.py OUT.png
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from beyond_corvette import *
from beyond_hulls import loft_side
from brood import styled as _st

# ============================================================== shared bits for the options
def L(w,h,dy=0.0,dx=0.0):return [(a+dx,b+dy) for a,b in LENS(w,h)]
def hal_bridge(M,H,bz,lift=.1):
    # the Halcyon corvette bridge: a small lens pod on a pedestal, a narrow window wrapped round its brow, side slits, a whip
    yb=loft_top(H,bz)+lift
    loft(M,[(bz-.3,L(.05,.05,yb-.07)),(bz-.18,L(.11,.1,yb-.1)),(bz+.12,L(.1,.1,yb-.1)),(bz+.22,L(.04,.05,yb-.11))],lens_role)
    Bp=[(bz-.32,L(.09,.03,yb)),(bz-.18,L(.19,.062,yb)),(bz+.14,L(.18,.058,yb)),(bz+.32,L(.07,.022,yb-.012))];loft(M,Bp,lens_role)
    FH.band(M,Bp,bz+.17,bz+.26,GLASS,1.0,lift=.006,js=(0,6))
    for js in ((0,1),(5,6)):FH.band(M,Bp,bz-.12,bz+.1,GLASS,1.0,lift=.005,js=js)
    FH.band(M,Bp,bz-.22,bz-.18,ACC,.95,lift=.004,js=(0,6));BC.tube(M,[(0,yb+.05,bz-.2),(0,yb+.2,bz-.24)],[.012,.006],LIGHT,.9,5)
def cupola(M,H,cz):
    # the Freehold corvette bridge: a squat cupola, a narrow band of glass under a brow, a whip
    y=loft_top(H,cz)
    BC.tube(M,[(0,y-.08,cz),(0,y+.07,cz)],[.19,.175],MID,1.0,14,cap0=False);BC.tube(M,[(0,y+.07,cz),(0,y+.105,cz)],[.178,.172],GLASS,1.0,14,cap0=False,cap1=False)
    BC.tube(M,[(0,y+.105,cz),(0,y+.125,cz)],[.195,.19],LIGHT,1.0,14);M.blob((0,y+.125,cz),.17,LIGHT,sub=2,squash=(1,.3,1),noise=0)
    ring(M,(0,y+.13,cz),.19,.012,ACC,seg=16,sides=4,axis='y');BC.tube(M,[(.07,y+.15,cz-.1),(.07,y+.36,cz-.13)],[.012,.006],LIGHT,.9,5)
O8=lambda a,c:[(a,-c),(a,c),(c,a),(-c,a),(-a,c),(-a,-c),(-c,-a),(c,-a)]
gem_role=lambda i,j:((MID,1.02),(LIGHT,.97),(LIGHT,1.05),(LIGHT,.97),(MID,1.02),(MID,.88),(MID,.8),(MID,.88))[j]

# ------------------------------------------------------------------ HALCYON A: Avocet (option A, 29 Nov 2026: rethought as a
# small capital in the Shrike's family, not an aircraft). A long lens hull with a needle prow on a slender neck inside two
# emitter rings; a lens sponson down each flank, cut away amidships, so a flank pod sits in the gap on the hull's flat
# side and completes the sponson's line (a lens sill under it); the spine pod lies in a trough between two dorsal ridges;
# short swept winglets with shield nodes on the after sponsons, a dorsal sail, three drives. The bridge is a small lens pod
# on a pedestal ahead of the trough with a wrap-round slit.
def halcyon_a(pods=(None,None,None)):
    M=Mesh(301);S=[]
    H=[(-2.4,L(.4,.3)),(-1.9,L(.52,.42)),(-.6,L(.56,.48)),(.6,L(.54,.46)),(1.2,L(.4,.34,-.02)),(1.8,L(.27,.23,-.04)),(2.4,L(.19,.16,-.06)),(2.85,L(.07,.06,-.08)),(3.08,L(.012,.012,-.09))]
    loft(M,H,lens_role)
    cbox(M,(0,.02,-.2),(1.16,.62,1.66),MID,sh=1.0,ch=.16)                                               # the flat-sided keel block the flank pods bolt to
    for sx in (1,-1):
        socket(M,(sx*.58,.02,-.3),(sx*1.0,0,0),S)
        F=[(z,L(w,h,0,sx*dx)) for z,dx,w,h in ((.6,.8,.2,.2),(.8,.8,.3,.27),(1.15,.7,.24,.22),(1.45,.55,.1,.1),(1.62,.45,.02,.02))];loft(M,F,lens_role)   # the sponson, forward
        A=[(z,L(w,h,0,sx*.82)) for z,w,h in ((-2.4,.2,.18),(-1.95,.3,.26),(-1.1,.32,.28),(-.93,.22,.2))];loft(M,A,lens_role)                              # and aft
        loft(M,[(-1.02,L(.12,.04,-.36,sx*.82)),(-.9,L(.3,.075,-.36,sx*.8)),(.6,L(.3,.075,-.36,sx*.8)),(.74,L(.12,.04,-.36,sx*.8))],lambda i,j:(MID,.95))    # the sill under the pod
        FH.band(M,A,-1.2,-1.14,ACC,.95,lift=.006,js=(0,6));FH.band(M,F,.84,.9,ACC,.95,lift=.006,js=(0,6))
        M.tube([(sx*.82,0,-2.38),(sx*.82,0,-2.47)],[.17,.155],10,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((sx*.82,0,-2.5),.13)
        FH.wing(M,sx,[(1.0,-1.15),(1.8,-2.05),(1.74,-2.3),(1.0,-2.1)],.04,.075,LIGHT,.98,k=.16,x0=1.0,root=1.0)                                             # a short swept winglet
        FH.inlay(M,sx,[(1.2,-1.5),(1.66,-2.02),(1.64,-2.16),(1.2,-1.8)],.04,.075,ACC,.95,k=.16,x0=1.0)
        M.blob((sx*1.8,.17,-2.17),.075,WIN,sub=1,squash=(1,1,1.5),noise=0);ring(M,(sx*1.8,.17,-2.17),.08,.011,ACC,seg=12,sides=4,axis='y')                    # shield node
        loft(M,[(-2.05,L(.05,.04,.4,sx*.42)),(-1.75,L(.11,.12,.4,sx*.42)),(.3,L(.11,.12,.4,sx*.42)),(.72,L(.05,.05,.38,sx*.42))],lens_role)                   # a dorsal ridge
        for z in (-.2,.05):FH.inlay(M,sx,[(.36,z),(.48,z),(.48,z+.16),(.36,z+.16)],.5,.04,ACC,.9)
    pad(M,H,-.9,(0,1,0),S,sink=.1)                                                                      # the spine socket, in the trough
    # the bridge: a small lens pod on a pedestal ahead of the trough, a narrow window wrapped round its brow, side slits
    bz=.98;yb=loft_top(H,bz)+.1
    loft(M,[(bz-.3,L(.05,.05,yb-.07)),(bz-.18,L(.11,.1,yb-.1)),(bz+.12,L(.1,.1,yb-.1)),(bz+.22,L(.04,.05,yb-.11))],lens_role)
    Bp=[(bz-.32,L(.09,.03,yb)),(bz-.18,L(.19,.062,yb)),(bz+.14,L(.18,.058,yb)),(bz+.32,L(.07,.022,yb-.012))];loft(M,Bp,lens_role)
    FH.band(M,Bp,bz+.17,bz+.26,GLASS,1.0,lift=.006,js=(0,6))
    for js in ((0,1),(5,6)):FH.band(M,Bp,bz-.12,bz+.1,GLASS,1.0,lift=.005,js=js)
    FH.band(M,Bp,bz-.22,bz-.18,ACC,.95,lift=.004,js=(0,6))
    BC.tube(M,[(0,yb+.05,bz-.2),(0,yb+.2,bz-.24)],[.012,.006],LIGHT,.9,5)
    # two emitter rings round the neck ahead of the bridge, each on four short struts from a collar on the hull, a lit inner band
    for z,R in ((1.85,.44),(2.32,.33)):
        cy=FH.sec_at(H,z)[0][1]+.15*(loft_top(H,z)-FH.sec_at(H,z)[0][1])
        ring(M,(0,cy,z),R,.032,LIGHT,seg=28,sides=6);ring(M,(0,cy,z),R-.03,.012,WIN,seg=28,sides=4);ring(M,(0,cy,z-.035),R+.004,.012,ACC,seg=28,sides=4)
        FH.band(M,H,z-.05,z+.05,ACC,.95,lift=.006)
        for a in (PI/4,PI*3/4,PI*5/4,PI*7/4):plate(M,[(math.cos(a)*.1,cy+math.sin(a)*.08,z+.07),(math.cos(a)*R,cy+math.sin(a)*R,z+.025),(math.cos(a)*R,cy+math.sin(a)*R,z-.025),(math.cos(a)*.1,cy+math.sin(a)*.08,z-.09)],.022,LIGHT,.95)
    cheek(M,H,2.42,.45,.022,-.07)
    plate(M,[(0,.4,-1.7),(0,.86,-2.3),(0,.86,-2.5),(0,.3,-2.3)],.04,LIGHT,.98);plate(M,[(0,.7,-2.09),(0,.863,-2.3),(0,.863,-2.5),(0,.68,-2.42)],.046,ACC,.95)   # the dorsal sail
    M.tube([(0,.0,-2.36),(0,.0,-2.47)],[.2,.185],12,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((0,.0,-2.51),.16)
    ports(M,H,.02,[1.3+.13*k for k in range(3)])
    BC.pd(M,(0,loft_top(H,.35)-.006,.35),.075);BC.pd(M,(0,loft_top(H,-1.85)-.01,-1.85),.07)
    BC.shieldgen(M,(0,-.28,.9),.12,up=False);abox(M,(0,-.31,-.2),(.42,.12,.9),DARK,(.9,.9))
    return done(M,S,pods)

# ------------------------------------------------------------------ OSTROVA A: Chancel (option A, 29 Nov 2026: rethought on
# the Ostrova haulers' way of carrying things, "set in the rings"). A slender eight-faceted spire runs through two equal
# halos; four rails span the halos round it, top, bottom and both sides. The top and side rails carry the three pods, which
# lie between the halos like the haulers' crystal holds; the bottom rail holds the reactor crystal. The after halo is the
# reactor's, lit; a small spire bridge ahead of the fore halo, a crystal eye, lances, three tail fins and a ring drive.
def ostrova_a(pods=(None,None,None)):
    M=Mesh(303);S=[]
    gr=lambda i,j:((MID,1.02),(LIGHT,.97),(LIGHT,1.05),(LIGHT,.97),(MID,1.02),(MID,.88),(MID,.8),(MID,.88))[j]
    H=[(-2.9,O8(.07,.02)),(-2.2,O8(.24,.08)),(-1.3,O8(.34,.13)),(.3,O8(.34,.13)),(1.2,O8(.27,.09)),(2.2,O8(.14,.03)),(3.1,O8(.012,0))]
    loft(M,H,gr);crystal(M,2.7,3.35,.055,.055)
    z0,z1,Rh,rr=-1.2,.3,.95,.56;zc=(z0+z1)/2                                                               # the halos' stations and radius, the rails' radius
    for z,r,gl in ((z0,.06,True),(z1,.045,False)):
        ring(M,(0,0,z),Rh,r,ACC,seg=40,sides=6)
        if gl:ring(M,(0,0,z),Rh-.075,.024,GLOW,seg=40,sides=4)
        for a in (PI/4,PI*3/4,PI*5/4,PI*7/4):M.blob((math.cos(a)*Rh,math.sin(a)*Rh,z),r*1.15,GLASS,sub=1,squash=(1,1,1.5),noise=0)
    for k,(ux,uy) in enumerate(((0,1),(1,0),(-1,0),(0,-1))):
        tx,ty=-uy,ux;P=lambda r,t,z:(ux*r+tx*t,uy*r+ty*t,z)
        # a rail: a flat beam from halo to halo, its ends swept out to the halos as blades, a web down to the spire
        for sg in (1,-1):
            plate(M,[P(rr,sg*.24,z0),P(rr,sg*.24,z1),P(rr-.07,sg*.2,z1),P(rr-.07,sg*.2,z0)],.02,MID,.95)
        plate(M,[P(rr-.01,-.24,z0-.02),P(rr-.01,.24,z0-.02),P(rr-.01,.24,z1+.02),P(rr-.01,-.24,z1+.02)],.03,MID if k<3 else DARK,1.0)
        for z,d in ((z0,-1),(z1,1)):
            plate(M,[P(.2,0,z-d*.25),P(rr,0,z-d*.02),P(Rh-.02,0,z),P(Rh-.02,0,z+d*.06),P(.2,0,z+d*.12)],.035,LIGHT,.95)
        if k<3:socket(M,P(rr+.005,0,zc),(ux,uy,0),S)
        else:
            # the reactor crystal in the keel slot, in a cradle of two clasps
            c=P(rr+.2,0,zc);loft(M,[(z0+.12,[(x*.2+c[0],y*.2+c[1]) for x,y in STAR(.1,.1)]),(z0+.4,[(x+c[0],y+c[1]) for x,y in STAR(.2,.19)]),(z1-.45,[(x+c[0],y+c[1]) for x,y in STAR(.18,.17)]),(z1-.1,[(x*.2+c[0],y*.2+c[1]) for x,y in STAR(.1,.1)])],lambda i,j:((WIN,1.0) if j%2 else (GLASS,1.0)))
            for z in (z0+.3,z1-.32):box(M,(0,-rr-.1,z),(.36,.2,.05),ACC,sh=.9)
    for sx in (1,-1):barrel(M,(sx*.15,-.15,1.15),.75,.018,ACC)                                            # a lance under each side of the spire
    BC.bridge_ostrova(M,(0,loft_top(H,.72)-.02,.72),.5)
    for a in (PI/2,PI*7/6,PI*11/6):
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.15,sa*.15,-1.75),(ca*.55,sa*.55,-2.45),(ca*.5,sa*.5,-2.62),(ca*.1,sa*.1,-2.5)],.03,WIN,.85)   # tail fins of crystal
    M.vent((0,0,-2.93),.07)
    return done(M,S,pods)

# ------------------------------------------------------------------ FREEHOLD A: Teamster (option A, 29 Nov 2026: rethought as
# a frontier freighter-of-war, slimmer). A round cab pod forward and a round drive pod aft with the line's ribbed collar,
# joined by a square box-girder spine between two big ribbed ring frames; the three pods clamp onto the girder's top and
# sides between the frames, tanks and bay doors on its underside. Four collared drive nacelles in an X close round the
# drive pod (the user: "four engine pylons in an x formation", no blades); prongs under the nose, a small ported cupola.
def freehold_a(pods=(None,None,None)):
    M=Mesh(304);S=[];C=FH.C;RR=FC.RR
    G=[(-1.05,RR(.43,.43,.08)),(.8,RR(.43,.43,.08))];loft(M,G,FC.rr_role)                                  # the girder
    FW=[(.62,C(.4,0,0,.44)),(.82,C(.54,0,0,.58)),(1.35,C(.5,-.01,0,.54)),(1.95,C(.32,-.04,0,.35)),(2.42,C(.14,-.06,0,.15)),(2.62,C(.03,-.07,0,.04))];loft(M,FW,FH.pod_role)
    AF=[(-2.1,C(.4,0,0,.42)),(-1.75,C(.5,0,0,.54)),(-1.15,C(.54,0,0,.58)),(-.96,C(.4,0,0,.44))];loft(M,AF,FH.pod_role)
    FH.collar(M,-2.45,-1.98,.46,5,tail=.1)
    socket(M,(0,.43,-.2),(0,1,0),S)
    for sx in (1,-1):socket(M,(sx*.43,0,-.2),(sx*1.0,0,0),S)
    for z in (-.93,.6):                                                                                  # the ring frames at the girder's ends
        BC.tube(M,[(0,0,z-.07),(0,0,z+.07)],[.7,.7],DARK,1.05,20)
        for dz in (-.04,.04):FC.hoop(M,(0,0,z+dz),.725,.028,MID,.95,20)
        FC.hoop(M,(0,0,z-(.085 if z<0 else -.085)),.71,.03,ACC,.95,20)
    for z in (-.55,-.2,.15):FH.band(M,G,z-.02,z+.02,DARK,1.2,lift=.004)
    for sx in (1,-1):FC.tank(M,sx*.2,-.45,-.8,.45,.13)                                                   # tanks under the girder
    # the cab: a squat cupola with a narrow band of glass under a brow, a deck strip, sensor strips, the nose prongs
    y=loft_top(FW,1.25);cz=1.25
    on_hull(M,FW,.7,1.75,.17,.04,LIGHT,.97)
    BC.tube(M,[(0,y-.06,cz),(0,y+.07,cz)],[.19,.175],MID,1.0,14,cap0=False);BC.tube(M,[(0,y+.07,cz),(0,y+.105,cz)],[.178,.172],GLASS,1.0,14,cap0=False,cap1=False)
    BC.tube(M,[(0,y+.105,cz),(0,y+.125,cz)],[.195,.19],LIGHT,1.0,14);M.blob((0,y+.125,cz),.17,LIGHT,sub=2,squash=(1,.3,1),noise=0)
    ring(M,(0,y+.13,cz),.19,.012,ACC,seg=16,sides=4,axis='y')
    BC.tube(M,[(.07,y+.15,cz-.1),(.07,y+.36,cz-.13)],[.012,.006],LIGHT,.9,5)
    FH.band(M,FW,1.9,2.02,ACC);FH.seams(M,FW,(1.55,));FH.worn(M,FW,(2.05,2.25,1,4,.92));FH.strips(M,FW,.95,1.45,3)
    for sx in (1,-1):FH.prong(M,sx*.17,-.24,.75,2.55,.065,.075)
    cheek(M,FW,1.75,.5,.026,-.1)
    # the drive pod: four collared nacelles in an X on short pylons, a company band, a point-defence mount
    for sx in (1,-1):
        for sy in (1,-1):
            a=math.radians(42);ca,sa=math.cos(a),sy*math.sin(a);R=.9;px,py=sx*ca*R,sa*R
            m3=lambda p:(sx*ca*p[0],sa*p[0],p[1]);PY=[(.36,-1.22),(R-.06,-1.3),(R-.06,-1.72),(.36,-1.8)]
            FH.slab(M,PY,m3,.12,MID,.96,bev=.03,flat=lambda p,q:True)
            nrm=np.array([-sx*sa,ca,0.0])*.061;plate(M,[np.array(m3(p))+nrm for p in FH.inset(PY,.07)],.012,ACC if sy>0 else LIGHT,.95)
            FC.nacelle(M,px,py,-2.05,-1.08,.17)
    FH.band(M,AF,-1.3,-1.2,ACC);FH.seams(M,AF,(-1.6,))
    BC.pd(M,(0,loft_top(AF,-1.5)-.004,-1.5),.075)
    return done(M,S,pods)

# ============================================================== HALCYON B: Shearwater. A crescent: the lens hull under a great swept
# wing, cut away each side between a forward strake and the wing so a flank pod sits in the notch on a sill; the spine pod
# between two dorsal ridges; drooped tips with shield nodes, twin canted fins, drives in the wing roots.
def halcyon_b(pods=(None,None,None)):
    M=Mesh(311);S=[]
    H=[(-2.3,L(.4,.3)),(-1.8,L(.54,.42)),(-.6,L(.56,.48)),(.6,L(.54,.46)),(1.2,L(.42,.36,-.02)),(1.9,L(.24,.2,-.05)),(2.45,L(.08,.07,-.08)),(2.7,L(.012,.012,-.09))]
    loft(M,H,lens_role);cbox(M,(0,.02,-.2),(1.16,.62,1.66),MID,sh=1.0,ch=.16)
    for sx in (1,-1):
        socket(M,(sx*.58,.02,-.25),(sx*1.0,0,0),S)
        FH.wing(M,sx,[(.4,1.55),(1.0,.62),(1.0,.48),(.4,.48)],.0,.13,LIGHT,.98,bev=.04,root=.4)                       # forward strake
        FH.wing(M,sx,[(.5,.5),(1.0,.5),(1.0,-.86),(.5,-.86)],-.33,.06,MID,.95,bev=.02,root=.5)                        # the sill
        FH.wing(M,sx,[(.4,-.86),(1.0,-.86),(1.45,-1.25),(1.45,-2.2),(.4,-2.3)],.0,.17,LIGHT,.98,bev=.05,root=.4)      # the wing, inner
        FH.wing(M,sx,[(1.45,-1.25),(2.35,-2.1),(2.35,-2.42),(1.45,-2.2)],.03,.09,LIGHT,.98,k=-.22,x0=1.45,root=1.45)  # and its drooped tip
        FH.inlay(M,sx,[(1.6,-1.5),(2.22,-2.1),(2.22,-2.28),(1.6,-1.9)],.03,.09,ACC,.95,k=-.22,x0=1.45)
        FH.inlay(M,sx,[(.7,-1.1),(1.3,-1.4),(1.3,-2.0),(.7,-2.05)],.0,.17,MID,1.0)
        M.blob((sx*2.37,-.17,-2.27),.08,WIN,sub=1,squash=(1,1,1.5),noise=0);ring(M,(sx*2.37,-.17,-2.27),.085,.011,ACC,seg=12,sides=4,axis='y')
        plate(M,[(sx*.95,.07,-1.6),(sx*1.15,.55,-2.2),(sx*1.15,.55,-2.38),(sx*.95,.07,-2.25)],.035,ACC,.95)
        M.tube([(sx*.85,0,-2.2),(sx*.85,0,-2.36)],[.17,.15],10,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((sx*.85,0,-2.4),.125)
        loft(M,[(-2.0,L(.05,.04,.4,sx*.42)),(-1.7,L(.11,.12,.4,sx*.42)),(.3,L(.11,.12,.4,sx*.42)),(.72,L(.05,.05,.38,sx*.42))],lens_role)
    pad(M,H,-.85,(0,1,0),S,sink=.1);hal_bridge(M,H,.98)
    M.tube([(0,0,-2.26),(0,0,-2.37)],[.2,.185],12,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((0,0,-2.41),.16)
    cheek(M,H,1.9,.5,.024,-.07);ports(M,H,.02,[1.3+.13*k for k in range(3)]);BC.pd(M,(0,loft_top(H,.35)-.006,.35),.075)
    for k in range(3):z=2.0+.13*k;FH.band(M,H,z,z+.05,ACC,.95,lift=.005,js=(1,5))
    return done(M,S,pods)

# ============================================================== HALCYON C: Ibis. A forked prow: the lens hull ends in two long
# prongs with emitter rings strung between them (the Peregrine's bow in small); thick gull wings spring from the top of
# the hull's flat flanks and shelter the flank pods in their armpits, a sill under each; the spine pod between the wing roots.
def halcyon_c(pods=(None,None,None)):
    M=Mesh(312);S=[]
    H=[(-2.3,L(.42,.3)),(-1.8,L(.56,.42)),(-.6,L(.6,.48)),(.5,L(.56,.46)),(.95,L(.4,.34)),(1.15,L(.2,.18))];loft(M,H,lens_role)
    cbox(M,(0,.02,-.3),(1.2,.62,1.7),MID,sh=1.0,ch=.16)
    for sx in (1,-1):
        socket(M,(sx*.6,.02,-.35),(sx*1.0,0,0),S)
        loft(M,[(.2,L(.12,.14,-.02,sx*.36)),(.9,L(.17,.17,-.02,sx*.37)),(1.9,L(.13,.13,-.03,sx*.36)),(2.6,L(.06,.06,-.04,sx*.33)),(2.95,L(.01,.01,-.04,sx*.3))],lens_role)   # a prong
        barrel(M,(sx*.36,-.16,1.7),.6,.024)
        FH.wing(M,sx,[(.4,.5),(1.15,.2),(1.15,-1.2),(.4,-1.4)],.42,.11,LIGHT,.98,k=.1,x0=.4,bev=.04,root=.4)          # the gull wing over the pod
        FH.wing(M,sx,[(1.15,.2),(2.05,-.95),(2.05,-1.3),(1.15,-1.2)],.495,.08,LIGHT,.98,k=-.5,x0=1.15,root=1.15)
        FH.inlay(M,sx,[(1.3,-.2),(1.92,-.98),(1.92,-1.16),(1.3,-.9)],.495,.08,ACC,.95,k=-.5,x0=1.15)
        M.blob((sx*2.07,.04,-1.13),.08,WIN,sub=1,squash=(1,1,1.5),noise=0);ring(M,(sx*2.07,.04,-1.13),.085,.011,ACC,seg=12,sides=4,axis='x')
        FH.wing(M,sx,[(.5,.55),(1.02,.45),(1.02,-1.2),(.5,-1.25)],-.33,.06,MID,.95,bev=.02,root=.5)                   # the sill
        M.vent((sx*.3,0,-2.36),.1)
        plate(M,[(sx*.3,.36,-1.7),(sx*.5,.8,-2.25),(sx*.5,.8,-2.4),(sx*.3,.3,-2.3)],.035,ACC,.95)
    for k,z in enumerate((1.35,1.85,2.35)):
        r=.2-.03*k;ring(M,(0,-.03,z),r,.024,ACC,seg=20,sides=5);ring(M,(0,-.03,z),r-.03,.01,WIN,seg=20,sides=4)
        for sx in (1,-1):BC.tube(M,[(sx*r,-.03,z),(sx*.3,-.03,z)],[.014,.014],LIGHT,.9,4)
    M.blob((0,0,1.14),.13,WIN,sub=1,squash=(1,1,.5),noise=0)
    pad(M,H,-.6,(0,1,0),S,sink=.1);hal_bridge(M,H,.55)
    M.tube([(0,0,-2.26),(0,0,-2.38)],[.2,.185],12,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((0,0,-2.42),.16)
    BC.pd(M,(0,loft_top(H,-1.75)-.008,-1.75),.07)
    return done(M,S,pods)

# ============================================================== OSTROVA B: Stele. A standing stone laid on its side: a tall thin
# blade of a hull whose broad flat faces carry the flank pods in niches between crystal ledges, the spine pod on a
# saddle along its upper edge; one great reactor halo round the tail, a keel crystal, a small spire bridge.
def ostrova_b(pods=(None,None,None)):
    M=Mesh(321);S=[]
    BL=lambda w,h:[(w,-h*.5),(w,h*.5),(0,h),(-w,h*.5),(-w,-h*.5),(0,-h)]
    br=lambda i,j:((MID,1.0),(LIGHT,1.03),(LIGHT,1.03),(MID,1.0),(MID,.85),(MID,.85))[j]
    H=[(-2.7,BL(.04,.12)),(-2.0,BL(.2,.5)),(-1.1,BL(.3,.66)),(.2,BL(.3,.66)),(1.1,BL(.22,.5)),(2.2,BL(.1,.22)),(3.0,BL(.008,.015))];loft(M,H,br)
    crystal(M,2.6,3.25,.05,.07)
    box(M,(0,.6,-.45),(.5,.16,1.3),MID,taper=(.8,.9),sh=1.0);socket(M,(0,.68,-.45),(0,1,0),S)
    for sx in (1,-1):
        socket(M,(sx*.3,0,-.45),(sx*1.0,0,0),S)
        for sy in (1,-1):plate(M,[(sx*.3,sy*.31,.2),(sx*.3,sy*.31,-1.1),(sx*.62,sy*.33,-1.0),(sx*.62,sy*.33,.05)],.025,WIN,.85)    # crystal ledges round the niche
        barrel(M,(sx*.2,-.1,1.3),.7,.018,ACC)
    BC.bridge_ostrova(M,(0,loft_top(H,.75)-.03,.75),.5)
    zh=-1.75;ring(M,(0,0,zh),1.2,.07,ACC,seg=40,sides=6);ring(M,(0,0,zh),1.115,.026,GLOW,seg=40,sides=4)
    for a in (PI/2,PI*3/2,0,PI):
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.1,sa*.2,zh+.5),(ca*1.17,sa*1.17,zh+.08),(ca*1.17,sa*1.17,zh-.08),(ca*.1,sa*.2,zh-.1)],.04,LIGHT,.95)
        M.blob((ca*1.2,sa*1.2,zh),.08,GLASS,sub=1,squash=(1,1,1.5),noise=0)
    plate(M,[(0,-.6,.1),(0,-1.0,-.5),(0,-.95,-.85),(0,-.6,-1.1)],.03,WIN,.8)
    M.vent((0,.2,-2.72),.06);M.vent((0,-.2,-2.72),.06)
    return done(M,S,pods)

# ============================================================== OSTROVA C: Orrery. A cut gem on a spire inside two great halos
# crossed in an X (the Vigil's and the Oracle's): the halos spring from the spire fore and aft and pass between the pods,
# which sit on the gem's top and side facets in three of the X's four openings; the reactor crystal hangs in the fourth.
def ostrova_c(pods=(None,None,None)):
    M=Mesh(322);S=[]
    H=[(-2.8,O8(.08,.02)),(-2.2,O8(.24,.07)),(-1.2,O8(.45,.24)),(.2,O8(.45,.24)),(1.0,O8(.34,.14)),(2.0,O8(.17,.04)),(3.0,O8(.012,0))]
    loft(M,H,gem_role);crystal(M,2.6,3.25,.055,.055)
    socket(M,(0,.45,-.5),(0,1,0),S)
    for sx in (1,-1):socket(M,(sx*.45,0,-.5),(sx*1.0,0,0),S);barrel(M,(sx*.17,-.17,1.15),.75,.018,ACC)
    zc=-.5;Rh=1.5
    for th in (PI/4,-PI/4):
        u=np.array([math.sin(th),math.cos(th),0.0])
        for R,r,role,sd in ((Rh,.06,ACC,6),(Rh-.075,.022,GLOW,4)):
            pts=[np.array([0,0,zc])+u*math.cos(a)*R+np.array([0,0,math.sin(a)*R]) for a in np.linspace(0,2*PI,41)]
            M.tube(pts,[r]*41,sd,lambda i,j,n,p,role=role:(role,1.0),cap0=False,cap1=False)
        for sg in (1,-1):
            BC.tube(M,[u*sg*.3+[0,0,zc],u*sg*(Rh-.03)+[0,0,zc]],[.03,.024],LIGHT,.9,5);M.blob(tuple(u*sg*Rh+[0,0,zc]),.085,GLASS,sub=1,noise=0)
    c=(0,-.72,zc);loft(M,[(zc-.5,[(x*.2+c[0],y*.2+c[1]) for x,y in STAR(.1,.1)]),(zc-.2,[(x+c[0],y+c[1]) for x,y in STAR(.2,.2)]),(zc+.2,[(x+c[0],y+c[1]) for x,y in STAR(.18,.18)]),(zc+.5,[(x*.2+c[0],y*.2+c[1]) for x,y in STAR(.1,.1)])],lambda i,j:((WIN,1.0) if j%2 else (GLASS,1.0)))
    for z in (zc-.25,zc+.25):box(M,(0,-.52,z),(.3,.16,.05),ACC,sh=.9)
    BC.bridge_ostrova(M,(0,loft_top(H,.62)-.02,.62),.5)
    M.vent((0,0,-2.83),.075)
    return done(M,S,pods)

# ============================================================== FREEHOLD B: Wainwright. A flatbed: a round cab pod raised at the
# head of a long low bed; the spine pod rides in the bed between its side rails and the flank pods bolt to the bed's
# slab sides under them; two big collared drives side by side at the tail, a roll frame behind the cab.
def freehold_b(pods=(None,None,None)):
    M=Mesh(331);S=[];C=FH.C;RR=FC.RR
    BD=[(-2.0,RR(.5,.33,.07,0,-.12)),(-1.8,RR(.56,.36,.07,0,-.12)),(.5,RR(.56,.36,.07,0,-.12)),(.9,RR(.45,.3,.07,0,-.12))];loft(M,BD,FC.rr_role)
    CB=[(.4,C(.34,.12,0,.4)),(.7,C(.5,.12,0,.56)),(1.3,C(.48,.1,0,.52)),(1.9,C(.3,.04,0,.33)),(2.35,C(.13,0,0,.14)),(2.52,C(.03,-.01,0,.04))];loft(M,CB,FH.pod_role)
    socket(M,(0,.24,-.75),(0,1,0),S)
    for sx in (1,-1):
        socket(M,(sx*.56,-.12,-.75),(sx*1.0,0,0),S)
        box(M,(sx*.5,.3,-.75),(.08,.14,2.0),LIGHT,sh=.95);box(M,(sx*.5,.38,-.75),(.1,.03,1.6),ACC,sh=.95)            # the bed's side rails
        FH.collar(M,-2.5,-1.95,.27,4,sx*.28,-.12,tail=.09)
        box(M,(sx*.44,.5,.2),(.06,.6,.06),LIGHT,sh=.9)
        FC.tank(M,sx*.3,-.5,-1.5,.2,.12)
    box(M,(0,.8,.2),(.94,.06,.07),LIGHT,sh=.95);box(M,(0,.24,.32),(1.0,.1,.1),MID,sh=.9)                              # the roll frame
    for z in (-1.75,.2):FH.band(M,BD,z-.03,z+.03,ACC,.95,lift=.006)
    cupola(M,CB,1.15);FH.band(M,CB,1.8,1.92,ACC);FH.seams(M,CB,(1.5,));FH.strips(M,CB,.85,1.35,3);FH.worn(M,CB,(1.95,2.15,1,4,.92))
    cheek(M,CB,1.6,.5,.026,-.02);BC.pd(M,(0,.24,-1.72),.075)
    return done(M,S,pods)

# ============================================================== FREEHOLD C: Longrider. A catamaran: two slim round pods side by
# side, each with its own ribbed drive collar, joined by a bridge deck that carries the cupola and the spine pod; the
# flank pods on faired plinths on the hulls' outer flanks; a blade between the bows.
def freehold_c(pods=(None,None,None)):
    M=Mesh(332);S=[];C=FH.C;RR=FC.RR;X=.52
    HS={}
    for sx in (1,-1):
        Hs=[(-2.0,C(.26,0,sx*X)),(-1.5,C(.34,0,sx*X)),(.6,C(.34,0,sx*X)),(1.5,C(.25,-.02,sx*X)),(2.2,C(.1,-.04,sx*X)),(2.45,C(.02,-.05,sx*X))];loft(M,Hs,FH.pod_role);HS[sx]=Hs
        FH.collar(M,-2.35,-1.9,.31,4,sx*X,0,tail=.09);FH.band(M,Hs,1.55,1.65,ACC);FH.seams(M,Hs,(1.0,-1.2))
    DK=[(-1.5,RR(.4,.2,.06,0,.14)),(-1.3,RR(.5,.25,.06,0,.14)),(.7,RR(.5,.25,.06,0,.14)),(1.1,RR(.3,.16,.06,0,.1))];loft(M,DK,FC.rr_role)
    socket(M,(0,.39,-.5),(0,1,0),S)
    for sx in (1,-1):pad(M,HS[sx],-.3,(sx*1.0,0,0),S,sink=.2)
    FH.wing(M,1,[(-.3,1.1),(0,2.2),(.3,1.1),(.3,.8),(-.3,.8)],.0,.07,LIGHT,.98,bev=.03,root=-9,tip=1.7)
    FH.band(M,DK,.3,.4,ACC,.95,lift=.006);cupola(M,DK,.55);BC.pd(M,(0,.39,-1.25),.075)
    for sx in (1,-1):FH.fin(M,sx,(X,.3),[(-1.2,0),(-1.65,.45),(-1.85,.45),(-1.9,0)],cant=8,th=.04,split=.28)
    return done(M,S,pods)

halcyon_a,halcyon_b,halcyon_c=[_st('halcyon')(f) for f in (halcyon_a,halcyon_b,halcyon_c)]
ostrova_a,ostrova_b,ostrova_c=[_st('ostrova')(f) for f in (ostrova_a,ostrova_b,ostrova_c)]
FITS={'halcyon':('weapons','hangar','tender'),'ostrova':('intel','prospector','stealth'),'fh_amber':('cargo','booster','smuggling')}
OPTIONS=[('halcyon','Halcyon Accord',[('A','Avocet',halcyon_a,'A slender cruiser: a needle neck in emitter rings, flank pods set into the lens sponsons'),
                                      ('B','Shearwater',halcyon_b,'A crescent: one great swept wing, the flank pods in notches ahead of it'),
                                      ('C','Ibis',halcyon_c,'A forked prow with emitter rings between the prongs, gull wings sheltering the pods')]),
         ('ostrova','Ostrova Collective',[('A','Chancel',ostrova_a,'A slender spire through two halos; rails between the halos carry the pods and the reactor crystal'),
                                          ('B','Stele',ostrova_b,'A standing stone on its side: a tall blade, pods in niches on its faces, one tail halo'),
                                          ('C','Orrery',ostrova_c,'A cut gem inside two great halos crossed in an X, a pod in each opening')]),
         ('fh_amber','Freehold line',[('A','Teamster',freehold_a,'A cab pod and a drive pod on a box girder between ring frames; four drives in an X'),
                                      ('B','Wainwright',freehold_b,'A flatbed: a raised cab, the pods in and on a long low bed, twin drives'),
                                      ('C','Longrider',freehold_c,'A catamaran: two collared hulls under a bridge deck')])]
def sheet(out,ppu=66):
    import render_beyond as RB
    from PIL import Image,ImageDraw,ImageFont
    RB.FAC_HEX['fh_amber']='#f0b24a';RB.HULL['fh_amber']=[.6,.61,.62]
    CW,RH=640,470;W=CW*3+40;Hh=84+RH*len(OPTIONS)+30;bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg)
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Corvette options: three designs each for Halcyon, Ostrova and the Freehold line',font=fb(22),fill=(230,232,236))
    g.text((24,50),"Each fitted with its line's sample fit (same pods, one size) · insets: from above and from astern · the Mastiff, Brigand and Matron are settled and not shown",font=fr(13),fill=(140,150,165))
    for r,(fac,line,opts) in enumerate(OPTIONS):
        F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]));y0=84+RH*r
        if r:g.line([(16,y0-4),(W-16,y0-4)],fill=(30,36,48))
        for c,(k,nm,fn,note) in enumerate(opts):
            x0=20+CW*c;M=fn(FITS[fac])
            im=RB.render(M,fac,math.radians(-38),math.radians(24),CW-150,RH-110,ppu,zbuf=True);bg.paste(im,(x0,y0+4),im)
            for q,(yw,p) in enumerate(((0,89),(180,8))):
                ins=RB.render(M,fac,math.radians(yw),math.radians(p),140,170,ppu*.36,zbuf=True);g.rectangle([x0+CW-152,y0+8+q*178,x0+CW-10,y0+180+q*178],outline=(34,40,54));bg.paste(ins,(x0+CW-151,y0+9+q*178),ins)
            g.text((x0+8,y0+RH-98),f'{line.split()[0]} {k} · {nm}',font=fb(18),fill=F);g.text((x0+8,y0+RH-72),note,font=fr(11),fill=(160,166,178));g.text((x0+8,y0+RH-54),f'{len(M.T)} tris fitted',font=fr(10),fill=(110,118,130))
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':sheet(sys.argv[1] if len(sys.argv)>1 else 'beyond_corvette_options.png')
