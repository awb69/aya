import re
from extrait import b,n
L=b('Sham19Y0001484').split('\n')
net=lambda x: re.sub(r'\s+',' ',re.sub(r'[\d*٠-٩\[\]]+','',x)).strip(' .…=-')
HORS={94,95,96,97,98,178,179,180,181,514,1885,2255,2466,2467,2468,2469,2540,2600,2928,2996,2997,2998,3270,3232}
D=r'(?:\. ?){2,}|…|='
def lignes():
    o=[]
    for i,l in enumerate(L):
        if not 7<=i<=3293 or i in HORS: continue
        l=re.sub(r'^[# ]+','',l).strip()
        if len(l)<140 and re.search(D,l): o.append((i,[net(x) for x in re.split(D,l) if net(x)],l))
        elif i==3231: o.append((i,[net(l)],l))
        elif len(l)<100 and re.match(r'(القول|باب|فصل) .*',l): o.append((i,'T',l))
    return o
# Vers coupés par le commentateur : n° de ligne du début → n° de la suite, et vers recomposé.
def vers():
    o=lignes(); d={i:p for i,p,l in o if p!='T'}; H={}
    def j(*x): return ' '.join(x)
    def put(i,a,c,*suppr):
        H[i]=[a,c]
        for s in suppr: H[s]=None
    for a,z in ((539,542),(546,558),(643,651),(736,750),(1501,1508),(1889,1894),(2370,2377),(2406,2414),(2939,2943),(3107,3109),(3153,3165),(3246,3252)): put(a,d[a][0],d[z][0],z)
    for a,z in ((754,771),(1063,1080),(1272,1279),(1375,1381),(1935,1946),(2159,2177),(2986,3001)): put(a,j(d[a][0],d[z][0]),d[z][1],z)
    for a,z in ((1403,1413),(1524,1534),(3043,3049)): put(a,d[a][0],j(d[a][1],d[z][0]),z)
    put(2179,d[2179][0],j(d[2179][1],d[2193][0])); put(2193,d[2193][1],d[2194][0],2194)
    put(3088,*d[3088]); put(3092,j('ضما',d[3092][0]),d[3092][1])
    put(3111,j(d[3111][0],'ثم ما'),d[3117][1]); put(3117,'هذا كيلوون '+d[3119][0],j(d[3119][1],d[3122][0]),3119,3122)
    put(3231,d[3231][0],net(L[3232])); put(328,d[328][0],'[…]'); put(367,d[367][0],d[367][1]+' […]')
    r=[];vu=set()
    for i,p,l in o:
        if p=='T': r.append((i,'T',l)); continue
        if i in H:
            if H[i] is None: continue
            p=H[i]
        k=n(p[0])[:13]+n(p[-1])[-8:]
        if k in vu: continue
        vu.add(k); r.append((i,p))
    return r
if __name__=='__main__':
    r=vers(); v=[x for x in r if x[1]!='T']; print(len(v)); print([x for x in v if len(x[1])!=2]); print([x for x in r if x[1]=='T'])
    print(next(k for k,x in enumerate(v) if x[0]>=2690), [ (k,x) for k,x in enumerate(v) if 'خمسين' in x[1][0]+x[1][-1] or 'أربعمائه' in x[1][0]+x[1][-1] or 'قد انتهى' in x[1][0]])
    print(3231,L[3228:3241])
    for x in v:
        if any(len(n(y))>28 or len(n(y))<11 for y in x[1]): print(x)
