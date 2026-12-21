#!/usr/bin/env python3
"""يحوّل صفحات عقار (مخرجات firecrawl JSON) إلى مؤشرات مجمّعة لكل حي في الخرج.
الاستخدام: python3 tools/market.py <مجلد ملفات JSON> data/market.json
ما يُحفظ هنا أرقام مجمّعة فقط (عدد ووسيط ونطاق)، بدون روابط ولا أرقام ولا نصوص إعلانات."""
import json, glob, re, sys, statistics as st, datetime
CATS = {'أراضي للبيع':'land','فلل للبيع':'villa','عمائر للبيع':'building','شقق للإيجار':'apt_rent',
        'دور للإيجار':'floor_rent','فلل للإيجار':'villa_rent','شقق للبيع':'apt_sale','دور للبيع':'floor_sale'}
def num(s): return float(s.replace(',','')) if s else None
def norm(d):
    d=d.strip().replace('ال ','ال')
    return {'الاندلس':'الأندلس','الخزامى':'الخزامى'}.get(d,d)
out={'updated':datetime.date.today().isoformat(),'source':'عروض معلنة في تطبيق عقار للخرج (أسعار مطلوبة لا أسعار بيع فعلية)','cats':{}}
raw={}
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    d=json.load(open(f)); title=d.get('metadata',{}).get('title',''); md=d.get('markdown','')
    cat=next((v for k,v in CATS.items() if title.startswith(k)),None)
    if not cat: continue
    c=raw.setdefault(cat,{'items':[],'counts':{}})
    for n,cnt in re.findall(r'\[حي ([^\]\(]+)\((\d+)\)\]',md):
        c['counts'][norm(n)]=max(c['counts'].get(norm(n),0),int(cnt))
    for blk in md.split('\n\n['):
        m=re.search(r'([\d,]+) ريال',blk)
        if not m: continue
        a=re.search(r'([\d,]+)م²',blk); h=re.search(r'\n(?:حي )?([^\n\\]+?), الخرج\\?\n',blk)
        if not h: continue
        dist=norm(h.group(1).replace('حي ',''))
        if dist.startswith('منطقة') or dist.startswith('مدينة'): continue
        c['items'].append((dist,num(a.group(1)) if a else None,num(m.group(1))))
for cat,c in raw.items():
    items=c['items']
    if cat.endswith('rent'): items=[i for i in items if i[2] and 6000<=i[2]<=400000]
    else: items=[i for i in items if i[2] and i[2]>=20000]
    by={}
    for dist,a,p in items: by.setdefault(dist,[]).append((a,p))
    dists={}
    for dist,v in by.items():
        prices=[p for a,p in v if p]; ppm=[p/a for a,p in v if a and p and a>=100]
        rec={'n':len(v),'price_med':round(st.median(prices)),'price_min':round(min(prices)),'price_max':round(max(prices))}
        if cat=='land' and ppm: rec['ppm_med']=round(st.median(ppm))
        areas=[a for a,p in v if a]
        if areas: rec['area_med']=round(st.median(areas))
        dists[dist]=rec
    allp=[p for _,_,p in items if p]
    allppm=[p/a for _,a,p in items if a and p and a>=100]
    out['cats'][cat]={'listed':c['counts'],'sample':len(items),'districts':dists,
        'price_med':round(st.median(allp)) if allp else None,
        'ppm_med':round(st.median(allppm)) if (cat=='land' and allppm) else None}
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
print({k:(v['sample'],len(v['districts'])) for k,v in out['cats'].items()})
