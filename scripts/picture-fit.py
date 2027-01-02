# Measures where the Pokemon sits in each picture, so Art / Model and normal / shiny show at one size. Re-run when model pictures are added.
# usage: python3 scripts/picture-fit.py <PokeAPI sprites clone> <ardex repo>   -> src/data/picture-fit.json {art: [art, shiny art, model]}, each [scale, x%, y%]
import json,os,sys
import numpy as np
from PIL import Image
OA=sys.argv[1]+'/sprites/pokemon/other/official-artwork/';R=sys.argv[2];FILL=.96
def box(p):
    im=Image.open(p).convert('RGBA');a=np.asarray(im)[:,:,3]>24;h,w=a.shape;S=max(w,h)
    ys=np.where(a.sum(1)>1)[0];xs=np.where(a.sum(0)>1)[0]
    ox,oy=(S-w)/2,(S-h)/2                       # object-fit: contain
    return (xs[0]+ox)/S,(ys[0]+oy)/S,(xs[-1]+1+ox)/S,(ys[-1]+1+oy)/S
def fit(b):
    k=FILL/max(b[2]-b[0],b[3]-b[1]);cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2
    return [round(k,3),round((.5-cx)*k*100,1),round((.5-cy)*k*100,1)]
out={}
for a in map(str,json.load(open(R+'/src/data/models.json'))):
    f=[p if os.path.exists(p) else h for p,h in((OA+a+'.png',f'{R}/public/sprites/home/{a}.webp'),(OA+'shiny/'+a+'.png',f'{R}/public/sprites/home/shiny/{a}.webp'))]
    out[a]=[fit(box(x)) for x in f+[f'{R}/public/sprites/models/{a}.webp']]
json.dump(out,open(R+'/src/data/picture-fit.json','w'),separators=(',',':'))
print(len(out),'done')
