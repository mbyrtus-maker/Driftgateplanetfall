# The corvette's Salvage Bay pod (23 Dec 2026; approved with the economy ships: "a salvage module on a corvette"). It speaks the
# other pods' language (corvette.py): a stepped slab on skirts, a company band, dark strakes, small lamps. A salvage laser on a
# yoke looks forward over the bow end, a cutting arm lies folded down each flank, two tractor dishes stand aft.
import math
from corvette import *
from corvette import _slab,_skirts,_glacis,_band,_lamp,_bolts,_pallet
def p_salvage(P):
    w,l=W_POD/2,L_POD/2
    _slab(P,.02,.15,W_POD-.02,L_POD-.06,DARK);_slab(P,.13,.205,W_POD-.14,L_POD-.2,MID,z=-.02,ch=.35)
    for sz in (1,-1):_glacis(P,sz,.15,l-.09,th=.024,wt=w-.08,acc=.1)
    _skirts(P,[-.375,-.125,.125,.375],y1=.13,xt=-.014,th=.018,bolt=.065);_band(P,.13,.205,W_POD-.14,-.1,.045)
    # the salvage laser: a turntable, two yoke cheeks and a stepped barrel with a lit lens
    tube(P,[(0,.195,.2),(0,.235,.2)],[.12,.105],DARK,1.15,12)
    for sx in (1,-1):plate(P,[(sx*.075,.22,.1),(sx*.075,.22,.3),(sx*.075,.36,.25),(sx*.075,.36,.15)],.024,LIGHT,.95)
    tube(P,[(0,.31,.04),(0,.31,.3)],[.062,.058],MID,1.0,8);tube(P,[(0,.31,.3),(0,.31,.5)],[.04,.034],LIGHT,.9,8)
    for z in (.34,.4,.46):tube(P,[(0,.31,z),(0,.31,z+.018)],[.052,.052],DARK,1.2,8)
    tube(P,[(0,.31,.495),(0,.31,.53)],[.05,.044],ACC,.95,8);P.blob((0,.31,.53),.034,WIN,sub=1,noise=0)
    box(P,(0,.31,.02),(.1,.09,.07),DARK,sh=1.2)
    # the cutting arms, folded: a shoulder, an upper arm aft, a forearm back forward, three closed claws
    for sx in (1,-1):
        x=sx*(w-.055);tube(P,[(x-sx*.05,.19,.12),(x+sx*.03,.19,.12)],[.045,.045],DARK,1.15,8)
        tube(P,[(x,.2,.12),(x,.265,-.2)],[.026,.022],LIGHT,.92,6);P.blob((x,.268,-.205),.032,DARK,sub=1,noise=0)
        tube(P,[(x,.268,-.2),(x,.3,.06)],[.02,.018],MID,1.0,6)
        for a in (-.03,0,.03):tube(P,[(x+a*.4,.3+a*.3,.06),(x+a,.3+a*.5,.115),(x+a*.3,.3,.16)],[.009,.009,.004],DARK,1.3,4)
    # two tractor dishes on stub masts aft
    for sx in (1,-1):
        c=(sx*.115,.2,-.36);tube(P,[c,(c[0],.27,c[2])],[.024,.02],DARK,1.2,6)
        tube(P,[(c[0],.262,c[2]),(c[0],.3,c[2]),(c[0],.325,c[2])],[.03,.085,.1],MID,1.0,12);tube(P,[(c[0],.324,c[2]),(c[0],.296,c[2])],[.092,.03],LIGHT,1.05,12)
        P.blob((c[0],.315,c[2]),.026,GLOW,sub=1,noise=0)
    for z in (-.18,-.05):box(P,(0,.21,z),(.2,.018,.05),DARK,sh=1.25)
    for sx in (1,-1):_lamp(P,(sx*.16,.212,.42),.013)
def mesh():M=Mesh(7);mount(M,_pallet(p_salvage),(0,0,0),(0,1,0),1.0);return M
if __name__=='__main__':
    import sys,numpy as np
    from render_beyond import render
    from PIL import Image
    im=[render(mesh(),'halcyon',y,p,520,330,300,zbuf=True) for y,p in ((-.7,.5),(2.4,.6),(1.57,.15))]
    im=[i if isinstance(i,Image.Image) else Image.fromarray(np.asarray(i).astype('uint8')) for i in im]
    S=Image.new('RGB',(sum(i.width for i in im),im[0].height))
    x=0
    for i in im:S.paste(i,(x,0));x+=i.width
    S.save(sys.argv[1])
