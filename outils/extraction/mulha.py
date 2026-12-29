# Découpe des vers de la Mulhat al-Iʿrāb : la source les donne à la suite, sans séparateur.
import json,re
from parse import *
def arud(w):
    n=0; s=w
    s=re.sub(r'[^\u0621-\u0652\u0670]','',s)
    n=len(re.findall('[\u0621-\u064a]',s))+len(re.findall('[\u064b\u064c\u064d\u0651]',s))
    if re.search('\u064b',s) and s.rstrip(HAR_).endswith('ا'): n-=1
    if s.startswith(('ا',)) and not re.match('ا[\u064e\u064f\u0650]?',s): n-=1
    if bare(s).startswith('ال'): n-=1
    if s.endswith('وا'): n-=1
    if '\u0629' in s: pass
    return n
HAR_='\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652'
def rime(w):
    b=bare(re.sub(r'[^\u0621-\u0652\u0670]','',w)); b=b.replace('ى','ا').replace('ة','ه').replace('أ','ا').replace('إ','ا').replace('آ','ا')
    b=re.sub('وا$','و',b)
    c=re.sub('[اوي]$','',b) if len(b)>2 else b
    return b[-2:],c[-1:]
def rcost(a,b):
    (a2,a1),(b2,b1)=rime(a),rime(b)
    if a2==b2: return 0
    if a1==b1: return 2
    if a2[-1:]==b2[-1:]: return 9
    return 30
def split(txt):
    W=txt.split(); N=len(W); A=[arud(w) for w in W]; INF=1e9
    pre=[0]
    for x in A: pre.append(pre[-1]+x)
    best=[INF]*(N+1); bk=[None]*(N+1); best[0]=0
    for i in range(N):
        if best[i]>=INF: continue
        for m in range(i+2,min(N,i+8)+1):
            c1=pre[m]-pre[i]
            if not 13<=c1<=26: continue
            for j in range(m+2,min(N,m+8)+1):
                c2=pre[j]-pre[m]
                if not 13<=c2<=26: continue
                f=lambda c:max(0,abs(c-19)-1.5)**1.6
                k=best[i]+f(c1)+f(c2)+rcost(W[m-1],W[j-1])*1.2
                if k<best[j]: best[j]=k; bk[j]=(i,m)
    if best[N]>=INF: return None
    o=[]; j=N
    while j: i,m=bk[j]; o.append([' '.join(W[i:m]),' '.join(W[m:j])]); j=i
    return o[::-1]
def build():
    t=fromS(7840,1,86,bism=False); out=[]; ok=bad=0; badl=[]
    for ti,l,items in t.sec:
        txt=clean(' '.join(items)).replace('[','').replace(']','')
        ti=re.sub(r'\s+',' ',ti)
        if not txt: continue
        v=split(txt)
        if v is None: badl.append((ti,txt[:80],'ECHEC')); out.append([ti,1,[txt]]); continue
        for a,b in v:
            if rcost(a.split()[-1],b.split()[-1])<=2: ok+=1
            else: bad+=1; badl.append((ti,a,b))
        out.append([ti,1,v])
    return out,ok,bad,badl
if __name__=='__main__':
    o,ok,bad,bl=build(); print(len(o),ok,bad); [print(x) for x in bl[:60]]
    for s in o[:4]: print(s)
