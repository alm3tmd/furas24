#!/usr/bin/env python3
"""تجارب فرص 24: يثبّت اختيارات أبو ياسر بالموقع للجميع.
python3 tools/tajarib.py del 512 77 2040      حذف نهائي: الملف نفسه ينمسح والرقم ما يتكرر
python3 tools/tajarib.py add 300 512          من المكتبة إلى المختارة"""
import json,re,sys,pathlib
R=pathlib.Path(__file__).resolve().parent.parent/'tajarib';J=R/'data.js';FROM=141;END=5141
dump=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
s=J.read_text('utf8')
arr=lambda k:json.loads(re.search(r'window\.%s=(\[.*\]);'%k,s)[1])
gone,added=arr('GONE'),arr('ADDED')
idx=json.loads((R/'lib/idx.json').read_text('utf8'))
def spans():
    """مواقع إضافات data.js بالترتيب، والمحذوف null"""
    i=s.index('window.FZ=[')+10;d=0;q=0;out=[];st=0
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\':i+=1
            elif c==q:q=0
        elif c in'\'"`':q=c
        elif c=='[':
            d+=1
            if d==4:st=i
        elif c==']':
            if d==4:out.append((st,i+1))
            d-=1
            if d==0:break
        elif d==3 and s.startswith('null',i):out.append((i,i+4))
        i+=1
    assert len(out)==FROM-1,len(out)
    return out
op,nums=sys.argv[1],[int(x) for x in sys.argv[2:]]
for n in nums:
    if op=='del':
        if n in gone:continue
        if n>=END:
            s,c=re.subn(r'\n\[%d,.*'%n,'',s);assert c==1,n;print('حذف',n)
        elif n<FROM:
            a,b=spans()[n-1];print('حذف',n,s[a:b]);s=s[:a]+'null'+s[b:]
        else:
            k=n-FROM;f=R/f'lib/{k//50}.json';L=json.loads(f.read_text('utf8'));L[k%50]=None;f.write_text(dump(L),'utf8')
            print('حذف',n,idx['names'][k]);idx['names'][k]=''
        gone.append(n);added=[a for a in added if a[0]!=n]
    elif op=='add' and FROM<=n<END and n not in gone and all(a[0]!=n for a in added):
        k=n-FROM;j=k
        for c,m in idx['cats']:
            if j<m:break
            j-=m
        added.insert(0,[n,idx['names'][k],c]);print('إضافة',added[0])
for k,v in('GONE',sorted(gone)),('ADDED',added):s=re.sub(r'window\.%s=\[.*\];'%k,lambda m:f'window.{k}={dump(v)};',s)
J.write_text(s,'utf8');(R/'lib/idx.json').write_text(dump(idx),'utf8')
h=R/'index.html';t=h.read_text('utf8');t=re.sub(r'(data\.js\?v=)(\d+)',lambda m:m[1]+str(int(m[2])+1),t);v=int(re.search(r'\.json\?v=(\d+)',t)[1])+1;h.write_text(re.sub(r'\.json\?v=\d+',f'.json?v={v}',t),'utf8')
js=s+(R/'index.html').read_text('utf8')
print('صور وأصوات ما عاد تنستخدم:',[str(p.relative_to(R)) for d in('img','snd','vid') for p in(R/d).iterdir() if p.stem not in js])
