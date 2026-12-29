import re
from extrait import b,n
from extrait2 import r2
from murshid import G
SEL={0:(0,6),12:(3,99),178:(2,99)}
ORD=[0,6,7,8,9,10,11,12,18,19,20,21,22,24,25,36,41,42,43,48,54,57,58,59,60,61,63,67,70,73,74,75,76,77,78,79,84,85,87,90,89,91,94,99,112,113,114,116,117,119,120,121,123,124,125,126,129,130,131,132,133,134,135,136,137,139,143,144,145,146,148,149,150,153,154,155,158,160,161,163,164,166,167,172,175,178,190,191,195]
def hemis():
    o=[]
    for g in ORD:
        a,z=SEL.get(g,(0,999)); o+=[(i,re.sub(r'\s+',' ',re.sub(r'^[# ]+|\*|\[/?ش[^\]]*\]?','',l)).strip()) for i,l in G[g][a:z]]
    return o
if __name__=='__main__':
    L=b('Sham19Y0014249').split('\n'); h=hemis(); S={i for i,_ in h}; print(len(h))
    # lignes courtes voisines non retenues
    for i in sorted(S):
        for k in (i-3,i-2,i-1,i+1,i+2,i+3):
            l=re.sub(r'^[# ]+','',L[k]).strip() if 0<=k<len(L) else ''
            if k not in S and 6<len(n(l))<=34 and not re.search(r'فرع|تنبيه',l): S.add(k); print('voisin',k,l)
    run=0
    k=0
    for g in ORD:
        a,z=SEL.get(g,(0,999)); x=[l for _,l in G[g][a:z]]
        if len(x)%2: print('impair',g,x[:2],x[-2:])
        else:
            for u,v in zip(x[::2],x[1::2]):
                if not r2(u,v): print('rime?',g,u,'/',v)
