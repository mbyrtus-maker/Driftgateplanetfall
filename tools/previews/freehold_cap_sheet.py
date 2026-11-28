# Preview sheet for the Freehold capitals (beyond_freehold_capitals.py), each beside the Halcyon capital it is a variant of.
# Usage: python3 freehold_cap_sheet.py OUT.png
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
RB.FAC_HEX['fh_purple']='#a37ad8';RB.HULL['fh_purple']=[.6,.61,.62]
_r=RB.render;RB.render=lambda *a,**k:_r(*a,**{**k,'zbuf':True})
from beyond_capitals import CAPITALS
from beyond_freehold_capitals import FREEHOLD_CAP
fam=[CAPITALS[0],('fh_purple','Freehold Line',[(n,c,f) for n,c,f,_ in FREEHOLD_CAP])]
if __name__=='__main__':RB.family(sys.argv[1] if len(sys.argv)>1 else 'beyond_freehold_capitals.png',fam,'Driftgate Beyond · Freehold capitals, shown with the Halcyon capitals of each class for scale',('Escort','Destroyer','Carrier'),ppu=56,cw=560)
