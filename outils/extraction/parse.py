# Analyse des textes : pages du connecteur Shamela (S) et fichiers OpenITI (O) -> sections/vers/paragraphes
import json,re,os,sys
AR='٠١٢٣٤٥٦٧٨٩'
def toint(s): return int(''.join(str(AR.index(c)) if c in AR else c for c in s))
HAR='\u064b-\u0652\u0670'
def bare(s): return re.sub('[%s\u0640]'%HAR,'',s)
def clean(s):
    s=s.replace('\u200f','').replace('\u200e','').replace('\u00a0',' ').replace('\ufeff','')
    s=s.replace('اْلأ','الْأ').replace('اْلإ','الْإ')
    # ordre d'encodage : consonne + alif + voyelle -> consonne + voyelle + alif (graphie identique)
    s=re.sub('(?<=[\u0628-\u064a])ا([\u064e\u064b])(?=[\u0621-\u064a])',lambda m:m.group(1)+'ا',s)
    s=re.sub(r'[ \t]+',' ',s); s=re.sub(r'\s+([،؛:.؟!»\)])',r'\1',s); return s.strip()
def notes(s):  # appels de note
    s=re.sub(r'\s*\((?:¬)?[%s0-9]{1,3}\)'%AR,'',s); s=re.sub(r'\(¬[^)]*\)','',s); return s
SEP=re.compile(r'\s*(?:…|\.{3,}|\*{3}|%~%)\s*')
NUM=re.compile(r'^\(?\s*([%s0-9]{1,4})\s*\)?\s*[-ـ–.\-:]\s*'%AR)
END='.:؟!»﴾*؛'
class T:
    def __init__(s): s.sec=[]; s.cur=None; s.bism=False; s.warn=[]
    def head(s,t,l=1):
        t=clean(re.sub(r'[*_]+','',notes(t))).strip(' :؛،.-–ـ()')
        t=re.sub(r'^\[(.*)\]$',r'\1',t)
        if not t: return
        s.cur=[t,l,[]]; s.sec.append(s.cur)
    def add(s,x):
        if s.cur is None: s.cur=['',1,[]]; s.sec.append(s.cur)
        s.cur[2].append(x)
    def out(s): 
        return [x for i,x in enumerate(s.sec) if x[2] or (i+1<len(s.sec) and s.sec[i+1][1]>x[1])]
def line(t,l,verse,opt):
    l=l.strip()
    if not l or re.fullmatch(r'[*•\s_\-.]+',l): return
    if '﷽' in l or re.fullmatch(r'\W*بسم الله الرحمن الرحيم\W*',bare(l)): t.bism=True; l=l.replace('﷽','').strip(); 
    if not l or re.fullmatch(r'\W*بسم الله الرحمن الرحيم\W*',bare(l)): return
    if re.search(r'^(\*+\s*)?تم(ت)? بحمد الله',bare(l)): return
    if opt.get('skip') and re.search(opt['skip'],bare(l)): return
    n=None; m=NUM.match(l)
    if m: 
        n=toint(m.group(1)); body=l[m.end():]
    else: body=l
    if verse and SEP.search(body):
        p=SEP.split(notes(body))
        p=[re.sub(r'(?<=[\u0621-\u0652])[%s0-9]+'%AR,'',clean(q)).strip(' ()[]*"') if not opt.get('keep') else clean(q) for q in p]
        p=[q for q in p if q]
        for i in range(0,len(p),2):
            t.add([p[i],p[i+1] if i+1<len(p) else ''])
            if n and i==0: t.num=n; t.nums.append((n,sum(1 for s in t.sec for b in s[2] if isinstance(b,list))))
        return
    if n and opt.get('num'): body=f'{n} - {body}'
    elif n and not verse: body=l
    b=clean(notes(re.sub(r'(?<=[\u0621-\u0652])[0-9]+','',body)))
    b=b.strip('*').strip()
    if b: t.add(b)
def fromS(book,a,z,verse=False,**opt):
    P=json.load(open(f'pages/{book}.json')); t=T(); t.nums=[]; t.voc=0
    ids=[i for i in range(a,z+1)]; miss=[i for i in ids if str(i) not in P]
    if miss: t.warn.append(f'pages manquantes {miss[:8]}')
    started=not opt.get('bism',True); buf=''; pp=[]
    for i in ids:
        if str(i) not in P: continue
        b=P[str(i)]['b']
        if not started:
            if '﷽' in b or 'بسم الله الرحمن الرحيم' in bare(b): started=True; b=b[b.find('﷽'):] if '﷽' in b else b
            else: continue
        if opt.get('start') and not pp:
            k=b.find(opt['start']); b=b[k:] if k>=0 else b
        if not b.strip(): continue
        if re.search('نسخ[ةه] ?خط',bare(b)[:400]) : continue
        pp.append(P[str(i)]['pp'])
        first=b.lstrip().split('\n')[0]
        if buf and not verse and buf.rstrip()[-1] not in END and '<span' not in first and not NUM.match(first) and not re.match(r'^[*\-ـ]',first): buf=buf.rstrip()+' '+b.lstrip()
        else: buf+='\n'+b
    if verse: buf=re.sub(r'(?<=\S) +(?=[%s]{1,4} - )'%AR,'\n',buf)  # deux vers sur la même ligne
    if opt.get('stop'):
        k=buf.find(opt['stop']); buf=buf[:k] if k>0 else buf
    buf=re.sub(r"[*(]*(<span data-type=['\"]title['\"][^>]*>)",r'\1',buf)
    buf=re.sub(r"(?m)^[ (*]*[%s0-9]+ ?- ?(<span data-type)"%AR,r'\1',buf)
    buf=re.sub(r'(<span[^>]*>[^<]*)<span[^>]*>([^<]*)</span>',r'\1\2',buf)
    toks=re.split(r"<span data-type=['\"]title['\"][^>]*>(.*?)</span>",buf,flags=re.S)
    for l in toks[0].split('\n'): line(t,l,verse,opt)
    for k in range(1,len(toks),2):
        ti=re.sub(r'\s*\n\s*',' ',toks[k]); rest=toks[k+1]; fl,_,ot=rest.partition('\n')
        fl2=re.sub(r'^[\s*%s0-9)]+$'%AR,'',fl)
        lv=opt.get('lv'); L=lv(bare(ti)) if lv else 1
        if fl2.strip() and not verse and not NUM.match(fl2): 
            t.head(ti,L); rest=ti.strip()+' '+fl2.strip()+'\n'+ot
        else: t.head(ti,L); rest=(fl2+'\n' if fl2.strip() else '')+ot
        for l in rest.split('\n'): line(t,l,verse,opt)
    t.pp=(pp[0],pp[-1]) if pp else None
    return t
def fromO(fid,verse=False,**opt):
    s=open(f'iti/{fid}.txt',encoding='utf8').read(); meta=dict(re.findall(r'#META# (\S+)\s*:: (.*)',s)); b=s.split('#META#Header#End#')[-1]
    b=re.sub(r'¬_{5,}.*?(?=PageV)','\n',b,flags=re.S)  # notes de l'éditeur en bas de page
    b=b.replace('\n~~',' '); b=re.sub(r'ms\d+','',b)
    b=re.sub(r'(?:### \|+ )?(?:AUTO|CHECK) ### \| (?:AUTO|CHECK) ','### | ',b); b=re.sub(r'\[?ص: ?\d+\]:?','',b); b=re.sub(r'(?m)^### \|+ *$','',b)
    if not verse:
        o=[]
        for l in b.split('\n'):
            if re.match(r'^# (?=[\u0621-\u064a﴿{(])',l) and len(o)>1 and re.match(r'^#? ?PageV\S+\s*$',o[-1]):
                k=len(o)-2
                while k>0 and not o[k].strip('# '): k-=1
                if o[k].startswith('# ') and o[k].rstrip()[-1] not in '.:؟!»' and len(o[k])>30: o[k]=o[k].rstrip()+' '+l[2:]; del o[k+1:]; continue
            o.append(l)
        b='\n'.join(o)
        b=re.sub(r'(?<=[\u0621-\u064a»"])\s?\d{1,2}(?=[\u0621-\u064a]|[ .,،؛:)]+[\u0621-\u064a(]|[ .]*$)(?! ?-)','',b,flags=re.M)
    b=re.sub(r'(?m)^#? ?PageV\d+P\d+[A-Z]?\s*$','',b); b=re.sub(r'[ \t]*PageV\d+P\d+[A-Z]?[ \t]*','\n# ' if verse else ' ',b)
    b=re.sub(r'</?(?:span|div)[^>]*>','',b)
    if opt.get('start'): k=b.find(opt['start']); b=('# ' if opt.get('sh',True) else '')+b[k:] if k>=0 else b
    if opt.get('stop'):
        k=b.find(opt['stop'],2000 if len(b)>4000 else 0); b=b[:k] if k>0 else b
    t=T(); t.nums=[]; t.meta=meta; pend=None
    for f,r in opt.get('subs',[]): b=re.sub(f,r,b,flags=re.M)
    for l in b.split('\n'):
        m=re.match(r'^#{3}\s*(\|+|\$)?\s*(?:AUTO|CHECK)?\s*(.*)$',l)
        if m:
            ti=m.group(2).strip()
            if re.fullmatch(r'[\d\s\-.()\[\]:]*',ti): pend=ti.strip(' -.[]()'); continue
            if NUM.match(ti) and not re.search('باب|كتاب|فصل|سورة|حرف',ti[:14]):   # élément numéroté, pas un titre
                line(t,ti,verse,opt); continue
            ti=re.sub(r'^[\d\s\-.()\[\]]+','',ti); L=opt['lv'](ti) if opt.get('lv') else (len(m.group(1)) if m.group(1) and '|' in m.group(1) else 1)
            if ti.strip(' []:')=='مدخل' or re.match(r'^ص: ?\d',ti): continue
            if ti.count(']')!=ti.count('['): ti=ti.replace('[','').replace(']','')
            if opt.get('hre') and not re.search(opt['hre'],ti): line(t,ti,verse,opt); continue
            t.head(ti,min(L,2)); continue
        l=re.sub(r'^#\s*','',l).strip().strip('|').strip()
        if not l or re.fullmatch(r'[\d\s.\-()\[\]…،*]+',l): continue
        if t.cur and not verse and not t.cur[2] and clean(l).strip(' :.')==t.cur[0]: continue
        if not verse and re.fullmatch(r'فصل[ .:]*',l): t.head('فصل',2); continue
        if pend and not verse: l=pend+' - '+l; pend=None
        m=re.fullmatch(r'\[([^\]]{3,90})\]:?',l)
        if m and not verse: t.head(m.group(1),2); continue
        l=re.sub(r'\{([^}]*)\}',r'﴿\1﴾',l)
        line(t,l,verse,opt)
    return t

HEAD=re.compile(r'^(ال)?(باب|كتاب|فصل|سورة|خاتمة|مقدمة|قاعدة|القاعدة|النوع|نوع|ذكر|القول|حرف|فائدة|تنبيه|فرع|مبحث|القسم|أبواب|تتمة|بيان|أحكام|معرفة|صفة|وصفة|آداب|إلى|الا|فرش)')
def mend(t,prose=False):
    """Vers : recolle les hémistiches coupés par un saut de page, transforme les lignes isolées en intertitres."""
    ns=[]
    for ti,l,it in t.out():
        cur=[ti,l,[]]; ns.append(cur); i=0
        while i<len(it):
            x=it[i]; nx=it[i+1] if i+1<len(it) else None
            if isinstance(x,list) and (x[0].strip('./ ')=='' or (not x[1] and len(bare(x[0]))<6)): i+=1; continue
            if isinstance(x,list) and not x[1] and isinstance(nx,list) and not nx[1]: cur[2].append([x[0],nx[0]]); i+=2; continue
            if isinstance(x,list) and not x[1] and isinstance(nx,str) and 12<=len(bare(nx))<=60 and not HEAD.match(bare(nx)): cur[2].append([x[0],nx.strip('. ')]); i+=2; continue
            if isinstance(x,str):
                b=bare(x).strip(' .[]()*«»')
                if len(re.findall('[\u0621-\u064a]',b))<3 or re.match('^(كتبه|وكتبه|غفر الله|تأليف|تحقيق|الدكتور|بسم الله الرحم|<)',b): i+=1; continue
                if isinstance(nx,str) and 14<=len(b)<=48 and 14<=len(bare(nx))<=48 and not HEAD.match(b) and not HEAD.match(bare(nx)) and cur[2]:
                    cur[2].append([x.strip('. '),nx.strip('. ')]); i+=2; continue
                if len(b)<150 and not prose:
                    h=x.strip(' []:.')
                    while isinstance(nx,str) and len(bare(nx))<170 and not re.match('^(فصل|باب|كتاب)',bare(nx)) and len(h)<60: h+=' : '.replace(' :',' ') + nx.strip(' []:.'); i+=1; nx=it[i+1] if i+1<len(it) else None
                    h=re.sub('[%s]+$'%AR,'',h).strip(' :')
                    if cur[2]: cur=[h,2,[]]; ns.append(cur)
                    else: cur[0]=(cur[0]+' — '+h) if cur[0] and cur[0]!=h else h
                    i+=1; continue
            cur[2].append(x); i+=1
    return [s for i,s in enumerate(ns) if s[2] or (i+1<len(ns) and ns[i+1][1]>s[1])]
