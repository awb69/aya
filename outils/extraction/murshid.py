import re
from extrait import b,n
L=[re.sub(r'^#+\s*','',l).strip() for l in b('Sham19Y0014249').split('\n')]
G=[];run=[]
for i,l in enumerate(L+['']):
    if 9<=len(n(l))<=27 and not re.search('[:]$|^قال|^###',l): run.append((i,l))
    elif l=='' and not run: continue
    else:
        if len(run)>=2: G.append(run)
        run=[]
if __name__=='__main__':
    import sys
    a,z=map(int,sys.argv[1:3])
    for k in range(a,min(z,len(G))): print(k,G[k][0][0],'|'.join(l for _,l in G[k]))
