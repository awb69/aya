from parse import *
kb=lambda t: 1 if re.match(r'(كتاب|مقدمة|المقدمة|خاتمة|الخاتمة|مدخل)',t) else 2
Q=[(r'^# "?فصل"?\s*[:.]?\s*',r'### || فصل\n# ')]
OP={ # prose
'tadmuriyya':('Shamela0022666',{'nohead':1}),'hamawiyya':('Shamela0018381',{'nohead':1,'subs':[(r'^# \]:\s*$','')]}),
'lumat-itiqad':('Shamela0030855',{}),'bughyat-mustafid':('Sham19Y0017674',{}),'qatr-nada':('Shamela0011376',{}),'shudhur-dhahab':('Shamela0096770',{'start':'الكلمة قول مفرد'}),
'mutammimat-ajurrumiyya':('Shamela0004234',{}),'kafiya':('Sham19Y0122234',{}),'muqiza':('Shamela0008195',{}),
'abu-shuja':('Shamela0011370',{'lv':kb,'subs':[(r'^# "فصل"\s*','### || فصل\n# ')]}),'muqaddima-hadramiyya':('Shamela0006125',{}),'umdat-fiqh':('Shamela0011315',{'lv':kb}),'dalil-talib':('Shamela0011196',{'lv':kb}),
'akhsar-mukhtasarat':('Shamela0006084',{'lv':kb}),'mukhtasar-khiraqi':('Shamela0002977',{'lv':kb}),'mukhtasar-quduri':('Sham19Y0124336',{'lv':kb}),'nur-idah':('Shamela0012117',{'lv':kb}),
'tuhfat-muluk':('Shamela0006173',{'lv':kb}),'kanz-daqaiq':('Sham19Y0014262',{'lv':kb}),'risala-qayrawani':('Shamela0011373',{'skip':'^المجلد'}),'akhdari':('Shamela0009548',{}),'ashmawiyya':('Shamela0037326',{}),
'mukhtasar-khalil':('Shamela0011355',{'lv':kb}),'fiqh-akbar':('Shamela0006388',{}),'usul-sunna-ahmad':('Shamela0006418',{'start':'أصول السنة عندنا','stop':'آخر الرسالة'}),'itiqad-ismaili':('Shamela0010472',{}),
'aqidat-abd-ghani':('Shamela0011279',{}),'muqaddimat-tafsir':('Shamela0012081',{}),'bidayat-hidaya':('Shamela0012718',{}),'shamail':('Shamela0013037',{}),
'usul-shashi':('Shamela0006302',{}),'taqrib-wusul':('Sham19Y0017874',{}),'minhaj-wusul':('ShamAY0037597',{}),'jumal-mantiq':('Shamela0000719',{}),
'sanusiyya':('JK001240',{'start':'الحمد لله والصلاة','subs':[(r'\( ?ص ?\)\s*',''),(r'# \| 1 \((.*?)\) 1','# \\1')]}),'durar-bahiyya':('ShamAY0034280',{'lv':kb}),'safinat-naja':('ShamAY0037367',{'subs':[(r'\s*\( ?فصل ?\)\s*','\n### || فصل\n# ')]}),'umdat-talib':('Sham19Y0014386',{'lv':kb}),
'khulasat-siyar':('Shamela0006583',{}),'bulugh-maram':('Shamela0009111',{'num':1,'lv':kb,'hre':'باب|كتاب'}),'ghayat-sul':('Sham19Y0124754',{}),
'qawaid-irab':('Shamela0005352',{}),'luma-shirazi':('Shamela0008536',{}),'tanbih':('Shamela0007589',{'lv':kb}),'minhaj-talibin':('Shamela0012096',{'lv':kb}),'bidayat-mubtadi':('Shamela0006170',{'lv':kb}),

}
OV={ # vers
'nuniyyat-qahtani':('Shamela0007533',{}),'zubad':('Shamela0022364',{}),'nihayat-tadrib':('ShamAY0037368',{}),'nazm-ulum-hadith-khuwayyi':('Sham19Y0032181',{}),'hidayat-murtab':('Shamela0009831',{}),
'alfiyyat-sira':('Shamela0023660',{'stop':'سمع علي هذه السيرة'}),'tabriziyya':('Sham19Y0035312BK1',{}),'maqsur-mamdud':('Sham19Y0014568',{}),
'muwattaat-fasih':('Shamela0037482',{}),'taiyyat-qadar':('Shamela0000792',{}),'daliyya-kalwadhani':('ShamAY0035409',{'start':'دع عنك'}),'qurrat-absar':('ShamAY0037402',{'subs':[(r'\.\.\.\s*\d+\s*\.\.\.','...'),(r'\s\d+\s\.\.\.\s\.\.\.',' ...')]}),
'muthallath-qutrub':('ShamAY0037032',{}),'manzumat-kabair':('ShamAY0034942',{}),'tashil-turuqat':('ShamAY0037471',{'subs':[(r'\s*\[\d+\]\s*$','')]}),
'riyadat-sibyan':('ShamAY0034940',{'subs':[(r'\s?\*\s?',' ... '),(r'(?<=[\u0621-\u064a]) (\d+) (?=[\u0621-\u064a])',r'\n# \1 - '),(r'^# (\d+) (?=[\u0621-\u064a])',r'# \1 - ')]}),'nazm-istiara':('ShamAY0034485',{}),'manzumat-shihna':('ShamAY0034484',{'start':'الحمد لله وصلى'}),'faraid-bahiyya':('ShamAY0037469',{}),
'nazm-bulugh':('ShamAY0033186',{}),'qasab-sukkar':('ShamAY0037304',{}),'nuniyya-sakhawi':('ShamAY0037174',{}),'munabbiha':('ShamAY0036794',{}),
'nuniyya-ibn-qayyim':('Shamela0011375',{}),'nazm-sabban':('ShamAY0037303',{}),'wadahiyya':('Sham19Y0017861',{}),}
def stat(k,t):
    sec=t.out(); v=[x for s in sec for x in s[2] if isinstance(x,list)]; p=[x for s in sec for x in s[2] if isinstance(x,str)]
    hv=sum(1 for x in v if not x[1]); ch=sum(len(x) for x in p)+sum(len(a)+len(b) for a,b in v)
    return f'{k}: sec {len(sec)} vers {len(v)} demi {hv} para {len(p)} car {ch} num {t.nums[-1:]} maxp {max([len(x) for x in p] or [0])}'
if __name__=='__main__':
    import sys
    if sys.argv[1]=='all':
        for k,(f,o) in OP.items(): print(stat(k,fromO(f,**o)))
        print('--- vers')
        for k,(f,o) in OV.items(): print(stat(k,fromO(f,True,**o)))
    else:
        for k in sys.argv[2:]:
            f,o=(OP.get(k) or OV.get(k)); t=fromO(f,k in OV,**o); print(stat(k,t),t.meta.get('020.BookTITLE'),'|',t.meta.get('043.EdPUBLISHER'),'|',t.meta.get('041.EdNUMBER'),'|',t.meta.get('040.EdEDITOR'))
            n=int(sys.argv[1])
            for s in t.out()[:n]: print('  #',s[1],s[0][:90]); [print('      ',str(x)[:170]) for x in s[2][:3]]
