# Preview sheets for the corvette hulls in the module pods' armour language (corvette.py HULL_UP, 9 Dec 2026; preview only,
# nothing here is in the pack). Per line a before/after sheet: the approved hull on the left, the upgraded one on the right,
# both fitted with the restyled pods, from the front quarter, the side and above, and a close view; then one family sheet
# of the six upgraded hulls at one scale. Usage: python3 corvette_hulls_sheet.py OUTDIR [name ...]
import math,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
import corvette as CV
RB.FAC_HEX['fh_amber']='#f0b24a';RB.HULL['fh_amber']=[.6,.61,.62]
FIT={'Egret':('armour','hangar','tender'),'Mastiff':('weapons','troops','armour'),'Chancel':('intel','prospector','stealth'),'Yeoman':('cargo','booster','mining'),'Brigand':None,'Matron':None}
NOTE={'Egret':'Lobster plates lapped over the neck · feather plates on the sponson shoulders · a glacis and company panel where each sponson swells past its pod · a stepped slab ahead of the spine pod · ridge strakes, bolt heads, two lamps',
      'Mastiff':'Engine block flanks and shoulders in lapped bolted plates · a stepped citadel under the conning bridge · shingled bow shoulders · a raised glacis under the slashes · skirt plates along the pod sill',
      'Chancel':'Scale plates lapped down the spire\'s upper facets fore and aft · a stepped bolted cap on each rail end · a ring of studs on each halo · a dark strake down the spire\'s back and a company band at its neck',
      'Yeoman':'Coamings of lapped, leaning skirt plates round each pod trench · lapped eave plates with bolt heads on the hull\'s chamfers · a stepped slab under the deckhouse · a company panel on each trench glacis',
      'Brigand':'The same language, scavenged: a few mismatched plates lapped where they fit (one pale and stolen), a gap where one is missing, bolts with some lost, one crooked glacis against the hold · no new bands, no lamps',
      'Matron':'Grown, not built: no bolts and no plates. Its own equivalent: pointed chitin scutes lapping down each shoulder, knuckles of bone along the spine, pores glowing in the seams of the carapace'}
fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
def canvas(W,H):
    bg=Image.new('RGB',(W,H),(9,12,18));g=ImageDraw.Draw(bg)
    for y in range(H):g.line([(0,y),(W,y)],fill=(9+int(6*y/H),12+int(8*y/H),18+int(12*y/H)))
    return bg,g
def build(name,fn,up):
    f=CV.upgraded(fn) if up else fn;fit=FIT[name];return f(fit) if fit else f()
VIEWS=(('Front quarter',-38,24,1.0),('Side',-90,3,1.0),('From above',-90,89,1.0),('Close: rear quarter',142,26,1.75),('Close: front quarter',-38,26,1.75))
def line_sheet(out,fac,line,name,fn):
    cw,ch=820,430;HD=96;W=40+2*cw;H=HD+len(VIEWS)*ch+34;bg,g=canvas(W,H);F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
    g.text((24,16),f'Driftgate Planetfall · {name} ({line}): hull in the module pods\' armour language',font=fb(22),fill=(230,232,236))
    g.text((24,48),NOTE[name],font=fr(12),fill=(150,158,172))
    fit=FIT[name];g.text((24,68),('Fitted: '+', '.join(CV.PODS[p][0] for p in fit)) if fit else 'Assigned configuration: no sockets, no pods',font=fr(12),fill=(120,128,140))
    Ms=[build(name,fn,False),build(name,fn,True)];Lz=max(float(abs(v[2])) for M in Ms for t in M.T for v in t)*2;ppu=min(118,(cw-50)/Lz)
    for c,(M,lab) in enumerate(zip(Ms,('BEFORE: as approved 29 Nov','AFTER: armour upgrade (preview)'))):
        for r,(vn,yaw,pit,zm) in enumerate(VIEWS):
            x0,y0=20+c*cw,HD+r*ch;g.rectangle([x0,y0,x0+cw-10,y0+ch-10],outline=(30,36,48))
            im=RB.render(M,fac,math.radians(yaw),math.radians(pit),cw-20,ch-20,ppu*zm,zbuf=True);bg.paste(im,(x0+4,y0+4),im)
            g.text((x0+12,y0+10),lab,font=fb(13),fill=F if c else (150,156,168));g.text((x0+12,y0+28),vn+(f' · {len(M.T)} tris' if not r else ''),font=fr(11),fill=(120,128,140))
    g.text((24,H-24),'Preview only: not in the game. Sockets, bridge, guns, drives, length and girth are unchanged; the pods are the ones already in the game.',font=fr(12),fill=(110,118,130))
    bg.save(out);print('wrote',out,bg.size)
def family(out,up=True):
    cw,ch=900,520;HD=84;W=40+3*cw;H=HD+2*ch+34;bg,g=canvas(W,H);ppu=118
    g.text((24,16),'Driftgate Planetfall · The corvettes in the module pods\' armour language'+('' if up else ' (before, for comparison)'),font=fb(24),fill=(230,232,236))
    g.text((24,50),'All six hulls at one scale, restyled pods fitted · lapped plates with bolt heads, stepped slabs, glacis panels, strakes and lamps, in each line\'s own accent · the Brigand\'s is scavenged, the Matron\'s is grown',font=fr(13),fill=(140,150,165))
    for i,(fac,line,name,fn,_) in enumerate(CV.CORVETTES):
        x0,y0=20+(i%3)*cw,HD+(i//3)*ch;F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]));g.rectangle([x0,y0,x0+cw-10,y0+ch-10],outline=(30,36,48))
        M=build(name,fn,up);im=RB.render(M,fac,math.radians(-38),math.radians(24),cw-20,ch-20,ppu,zbuf=True);bg.paste(im,(x0+4,y0+4),im)
        g.text((x0+14,y0+12),name,font=fb(24),fill=F);g.text((x0+14,y0+42),line,font=fr(13),fill=(170,176,186))
        fit=FIT[name];g.text((x0+14,y0+ch-34),(', '.join(CV.PODS[p][0] for p in fit)) if fit else 'Assigned configuration, no pods',font=fr(12),fill=(120,128,140))
    g.text((24,H-24),'Preview only: not in the game.',font=fr(12),fill=(110,118,130))
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':
    od=sys.argv[1] if len(sys.argv)>1 else '.';want=[a.lower() for a in sys.argv[2:]]
    for fac,line,name,fn,_ in CV.CORVETTES:
        if not want or name.lower() in want:line_sheet(os.path.join(od,f'cvhull_{name.lower()}_before_after.png'),fac,line,name,fn)
    if not want or 'family' in want:family(os.path.join(od,'cvhulls_family_after.png'))
    if not want or 'family0' in want:family(os.path.join(od,'cvhulls_family_before.png'),False)
