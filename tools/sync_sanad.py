"""ينسخ تطبيق سند الخاص (q8n) إلى النسخة العامة /sanad/ اللي تنفتح للعملاء من زر سند في كل صفحات الموقع."""
import pathlib,shutil
R=pathlib.Path(__file__).resolve().parent.parent
s=(R/'q8n/index.html').read_text(encoding='utf-8')
s=s.replace('<link rel="manifest" href="/q8n/manifest.json">','')
s=s.replace("if('serviceWorker' in navigator)navigator.serviceWorker.register('/q8n/sw.js').catch(()=>{});","")
s=s.replace('/q8n/','/sanad/')
d=R/'sanad';d.mkdir(exist_ok=True)
(d/'index.html').write_text(s,encoding='utf-8')
for f in ['knowledge.md','sicon-192.png','sicon-180.png','sicon-512.png','sanad-chrome.zip']:
    shutil.copy(R/'q8n'/f,d/f)
print('synced')
