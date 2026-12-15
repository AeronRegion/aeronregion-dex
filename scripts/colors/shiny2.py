import json,numpy as np
from PIL import Image
from sklearn.cluster import KMeans
from sklearn.neighbors import KNeighborsClassifier
from skimage.color import rgb2lab
from concurrent.futures import ProcessPoolExecutor
import sys; sys.path.insert(0,'/tmp/colw')
from shiny import cat,CATS
def prep(art):
    try:
        n=np.asarray(Image.open(f'/tmp/col/n/{art}.png').convert('RGBA').resize((128,128),Image.NEAREST)).reshape(-1,4)
        s=np.asarray(Image.open(f'/tmp/col/s/{art}.png').convert('RGBA').resize((128,128),Image.NEAREST)).reshape(-1,4)
    except Exception: return art,None
    m=(n[:,3]>200)&(s[:,3]>200)
    N=n[m,:3]/255.; S=s[m,:3]/255.
    L=rgb2lab(N[None])[0]
    km=KMeans(6,n_init=3,random_state=0).fit(L)
    cl=[]
    for c in range(6):
        idx=km.labels_==c
        if idx.mean()<0.03: continue
        cl.append(dict(size=float(idx.mean()),n=np.median(N[idx],0).tolist(),s=np.median(S[idx],0).tolist()))
    return art,cl
if __name__=='__main__':
    ids=open('/tmp/col/arts.txt').read().split()
    with ProcessPoolExecutor(2) as ex: R=dict(ex.map(prep,ids,chunksize=10))
    json.dump(R,open('clusters.json','w'))
    print(sum(v is not None for v in R.values()))
