"""Troisième lot : textes courts lus dans Shamela et poèmes relevés dans leurs commentaires."""
import re, cour, sullam2, jawhar, mawrid, murshid3
from extrait import b
net=cour.net; bare=lambda s: re.sub('[\u064b-\u0652]','',s)
def adab():
    s,n,r=cour.poeme(54,20,99,r'^([٠-٩]+)\s*-\s*(.*)$',' ... ','المقدمة'); assert n==list(range(1,948))
    return s,dict(kind='S',book=54,pp=['22','100'])
def rawdat():
    s=[['المقدمة',1,[]]]
    for p,pg in cour.pages(804,2,16):
        for l in pg['b'].split('\n'):
            l=net(re.sub(r'\[\d+/ ?ب\]|\[[٠-٩]+/ ?[أب]\]','',l)); m=re.match(r'^\[([٠-٩]+)\]\s*(.*)$',l)
            if m: s[-1][2].append([x.strip() for x in re.split(r' … | \.{4,} ',m.group(2).replace('وَوَا وٌ','وَوَاوٌ').replace('تَرَ اءَا','تَرَاءَا'),maxsplit=1)])
            elif re.match('^(باب|من |المبادئ)',bare(l)) and len(bare(l))<60: s.append([l,2 if bare(l).startswith('من ') else 1,[]])
    return [x for x in s if x[2] or x[1]==1],dict(kind='S',book=804,pp=['544','556'])
def asma():
    s=[['المقدمة',1,[]]]; buf=''
    for p,pg in cour.pages(597,29,53):
        for l in pg['b'].split('\n'):
            t,l=cour.titre(l); l=net(l).replace('[]','').strip()
            if t: s.append([t,1,[]])
            if not l or l=='﷽': continue
            m=re.match(r'^[٠-٩]+\s*-\s*(.*)$',l)
            if m or not s[-1][2]: s[-1][2].append((m.group(1) if m else l))
            else: s[-1][2][-1]+=' '+l
    return [x for x in s if x[2]],dict(kind='S',book=597,pp=['34','58'])
def sullam():
    o,p=sullam2.sec(); assert not p and sum(len(x[2]) for x in o)==144
    return o,dict(kind='C',book=36056,book2=36107,txt='Vers relevés un à un dans deux commentaires oraux d’Aḥmad ibn ʿUmar al-Ḥāzimī, transcrits dans Shamela (livres 36056 et 36107).')
def jaw():
    s=[['المقدمة',1,[]]]; 
    for i,x in jawhar.lignes():
        if isinstance(x,str):
            t=re.sub(r'\s*:\s*$','',re.sub(r'\s*:\s*',' : ',re.sub(r'^قال ?: ?','',x))).strip(); s.append([t,2 if t.startswith('فصل') else 1,[]])
        elif i==384: s[-1][2].append([x[0],'وقيدوا كالفعل رعيا للتمام'])
        elif len(x)==3: s[-1][2].append([x[0],x[1]+' '+x[2]])
        else: s[-1][2].append(x)
    return s,dict(kind='C',book=None,file='ShamAY0034541',txt='Vers relevés dans le commentaire d’ad-Damanhūrī, Ḥilyat al-lubb al-maṣūn, version numérique OpenITI ShamAY0034541. Les vers d’autres poètes cités par le commentateur ont été écartés.')
def maw():
    s=[['المقدمة',1,[]]]
    TIT=((404,'سورة البقرة'),(2846,'فن الضبط'))
    for x in mawrid.vers():
        if x[1]=='T': continue
        h=x[1][0]
        if re.match(r'^[أا]?لقول |^القول |^باب ',h): s.append([h.replace('ألقول','القول'),1,[]])
        elif x[0]==2846: s.append(['فن الضبط',1,[]])
        s[-1][2].append(x[1])
    return s,dict(kind='C',book=None,file='Sham19Y0001484',txt='Vers relevés dans le commentaire d’al-Māriġnī, Dalīl al-ḥayrān, version numérique OpenITI Sham19Y0001484. Les vers coupés par le commentateur ont été recomposés.')
def mur():
    L=b('Sham19Y0014249').split('\n'); H={574:'مقدمة لكتاب الاعتقاد'}
    HD=[(i,re.sub(r'^.*?### \| (AUTO|CHECK) ','',l).strip('() !')) for i,l in enumerate(L) if '### |' in l]
    s=[]; o,_=murshid3.final(); cur=None
    for i,x,y in o:
        if i==2527: continue
        if i==2397: x=x.replace('ثم إن دنت ','')
        x=x.replace('ميم أربعة','[مقيم] أربعة')
        h=[t for j,t in HD if j<i][-1].replace('مباديء التصوف!،','مبادئ التصوف')
        if h!=cur: s.append([h,1,[]]); cur=h
        if x.startswith('فصل '): s.append([x,2,[]])
        s[-1][2].append([x,y])
    return s,dict(kind='C',book=14249,file='Sham19Y0014249',txt='Vers relevés dans le commentaire de Mayyāra, ad-Durr aṯ-ṯamīn (Shamela, livre 14249 ; version numérique OpenITI Sham19Y0014249).')
def tanqih():
    s=[['المقدمة',1,[]]]; prev=''
    for p,pg in cour.pages(30170,78,474):
        first=True
        for l in pg['b'].split('\n'):
            t,l2=cour.titre(l)
            if t:
                pre=net(l.split('<span')[0]); t=re.sub(r'\s*\(\*\)|[\[\]]','',t); t=re.sub(r'^[٠-٩]+\s*','',t).strip(' :.')
                s.append([t,1 if re.match('الباب',t) else 2,[]]); l=l2; first=False
            l=re.sub(r'\(\*+\)|\*( \*)+','',net(l)); l=re.sub(r'^\s*:\s*','',l).strip()
            l=re.sub(r'\s+([،؛.:])',r'\1',l)
            if not l or l in '﷽*-•': continue
            it=s[-1][2]
            # une phrase coupée par le changement de page est recollée
            if first and it and not re.search(r'[.:؛!؟»]$',it[-1]) and not re.match(r'^[-•*\[(]|^(الأول|والثاني|الثاني|الثالث|الرابع|قاعدة|فرع|فائدة|لنا)',l): it[-1]+=' '+l
            else: it.append(re.sub(r'^[-•*]\s*','– ',l))
            first=False
    return [x for x in s if x[2] or x[1]==1],dict(kind='S',book=30170,pp=['99','523'])
F={'tanqih-fusul':tanqih,'manzumat-adab':adab,'rawdat-taraif':rawdat,'asma-sahaba':asma,'sullam-munawraq':sullam,'jawhar-maknun':jaw,'mawrid-zaman':maw,'murshid-muin':mur}
if __name__=='__main__':
    for k,f in F.items():
        s,src=f(); v=sum(isinstance(y,list) for x in s for y in x[2]); p=sum(isinstance(y,str) for x in s for y in x[2])
        print('##',k,'vers',v,'prose',p,'mal formés',[y for x in s for y in x[2] if isinstance(y,list) and len(y)!=2][:3]); print([(x[0][:45],x[1],len(x[2])) for x in s][:45])
