from parse import *
kb=lambda t: 1 if t.startswith(('كتاب','مقدمة','خاتمة')) else 2
S={
'nawaqid':(570,16,21,{}),'qawaid-arbaa':(570,22,33,{}),'usul-thalatha':(570,34,67,{}),'arbaun-nawawi':(570,71,132,{'bism':False}),
'tuhfat-atfal':(571,16,32,{'verse':1}),'shurut-salat':(571,33,63,{}),'kitab-tawhid':(571,64,209,{}),
'bayquniyya':(573,16,24,{'verse':1}),'taiyyat-ilbiri':(573,25,45,{'verse':1}),'ajurrumiyya':(573,46,91,{}),'wasitiyya':(573,92,168,{}),
'waraqat':(574,16,55,{}),'unwan-hikam':(574,56,69,{'verse':1}),'rahbiyya':(574,70,114,{'verse':1}),'tahawiyya':(574,118,155,{}),
'nukhba':(1092,11,39,{}),'jazariyya':(1096,7,34,{'verse':1}),'kashf-shubuhat':(1097,11,45,{}),'lamiyyat-afal':(1103,9,33,{'verse':1}),
'alfiyya-ibn-malik':(1091,8,109,{'verse':1}),'shatibiyya':(7754,7,100,{'verse':1,'bism':False}),'tayyibat-nashr':(7795,2,74,{'verse':1,'bism':False}),
'durra-mudiyya':(7749,2,30,{'verse':1,'bism':False}),'mulhat-irab':(7840,1,86,{'verse':0,'bism':False}),'durra-bahiyya-imriti':(2084,1,33,{'verse':1,'bism':False}),
'saffariniyya':(6382,1,54,{'verse':1,'bism':False}),'alfiyya-iraqi':(1098,6,129,{'verse':1}),'alfiyya-suyuti-hadith':(1101,6,150,{'verse':1}),
'umdat-ahkam':(1095,6,237,{'num':1,'lv':kb}),'zad-mustaqni':(1090,15,448,{'lv':kb}),
'haiyya':(13035,2385,2385,{'verse':1,'bism':False,'start':'تَمَسَّكْ','stop':'ثُمَّ قَالَ لَنَا','drop':1}),
'lamiyya-ibn-taymiyya':(38155,1011,1012,{'verse':1,'bism':False,'start':'يا سَائِلِي','stop':'آخر:'}),
'lamiyyat-ibn-wardi':(38155,519,523,{'verse':1,'bism':False,'start':'اعتَزلْ','stop':'انْتَهَى'}),
'sullam-wusul':(20854,24,43,{'verse':1,'stop':'مقدمة "المصنف"'}),'qawaid-saadi':(9846,9,13,{'verse':1,'drop':1,'bism':False,'start':'الحمدُ للهِ العليِّ'}),
'ashal-masalik':(631,3,72,{'verse':1}),
'uqud-juman':(97803,24,120,{'verse':1,'bism':False}),'tuhfat-hukkam':(6532,3,98,{'verse':1}),
}
if __name__=='__main__':
    import sys
    for k,(b,a,z,o) in S.items():
        if len(sys.argv)>1 and k not in sys.argv[1:]: continue
        t=fromS(b,a,z,**o); sec=t.out(); v=sum(isinstance(x,list) for s in sec for x in s[2]); p=sum(isinstance(x,str) for s in sec for x in s[2]); hv=sum(1 for s in sec for x in s[2] if isinstance(x,list) and not x[1])
        bad=[(n,c) for n,c in t.nums if n!=c]
        print(f'{k}: sec {len(sec)} vers {v} (demi {hv}) para {p} pp {t.pp} num {t.nums[-1:] } écarts {len(bad)} {bad[:2]} {t.warn}')
        if len(sys.argv)>1:
            for s in sec[:int(1e9)]: print('  #',s[1],s[0]); [print('     ',x) for x in s[2][:2]]
