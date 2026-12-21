#!/usr/bin/env python3
"""تقرير موقع فرص عقارية الشامل (PDF بهوية فرص).
1) python3 tools/report.py keys            ← يطبع قائمة مفاتيح العدّادات (JSON) لقراءتها من كروم
2) احفظ القيم في stats.json بالشكل {"counters":{key:value}, "gsc":{...}}
3) python3 tools/report.py build stats.json out.pdf
"""
import json, os, sys, subprocess, datetime, html, glob, urllib.parse as U
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape

def h(s):
    x = 5381
    for ch in s:
        x = ((x * 33) ^ ord(ch)) & 0xFFFFFFFF
    n, d = x, '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while True:
        o = d[n % 36] + o; n //= 36
        if not n: break
    return o

def pages():
    out = [('/', 'الصفحة الرئيسية'), ('/topics/', 'مواضيع عقار الخرج')]
    T = json.load(open(os.path.join(ROOT, 'data/topics.json')))
    for p in T['items']:
        out.append((f'/topics/{p["slug"]}.html', p['h1']))
    return out

SRC = ['google', 'bing', 'yandex', 'duckduckgo', 'yahoo', 'whatsapp', 'x', 'snapchat', 'instagram', 'facebook', 'tiktok', 'linkedin', 'aqar', 'direct', 'other']
SRC_AR = {'google': 'قوقل', 'bing': 'بينق', 'yandex': 'ياندكس', 'duckduckgo': 'دك دك قو', 'yahoo': 'ياهو', 'whatsapp': 'واتساب', 'x': 'إكس (تويتر)', 'snapchat': 'سناب شات', 'instagram': 'انستقرام', 'facebook': 'فيسبوك', 'tiktok': 'تيك توك', 'linkedin': 'لينكدإن', 'aqar': 'عقار', 'direct': 'مباشر (كتب الرابط أو من المفضلة)', 'other': 'مواقع أخرى'}

def keys():
    k = ['visits'] + [f'src-{s}' for s in SRC] + ['dev-mobile', 'dev-desktop'] + [f'h-{i:02d}' for i in range(24)]
    today = datetime.date.today()
    k += [f'd-{(today - datetime.timedelta(days=i)).strftime("%Y%m%d")}' for i in range(30)]
    k += [f'pg-{h(p)}' for p, _ in pages()]
    return k

def git_log():
    r = subprocess.run(['git', '-C', ROOT, 'log', '--reverse', "--date=format-local:%d/%m/%Y %H:%M", '--pretty=%ad|%s'], capture_output=True, text=True, env={**os.environ, 'TZ': 'Asia/Riyadh'})
    return [l.split('|', 1) for l in r.stdout.strip().splitlines() if '|' in l]

def fmt(n):
    try: return f'{int(round(float(n))):,}'
    except Exception: return str(n)

def bar(v, mx):
    w = 0 if not mx else max(2, int(100 * v / mx)) if v else 0
    return f'<div class="bar"><i style="width:{w}%"></i></div>'

def build(stats_path, out_pdf):
    S = json.load(open(stats_path)); C = S.get('counters', {}); G = S.get('gsc', {})
    M = json.load(open(os.path.join(ROOT, 'data/market.json')))
    T = json.load(open(os.path.join(ROOT, 'data/topics.json')))
    now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) + datetime.timedelta(hours=3)
    dstr = now.strftime('%d/%m/%Y %H:%M')
    visits = C.get('visits', 0)
    srcs = sorted([(SRC_AR[s], C.get(f'src-{s}', 0)) for s in SRC], key=lambda x: -x[1])
    srcs_n = sum(v for _, v in srcs)
    se = sum(C.get(f'src-{s}', 0) for s in ['google', 'bing', 'yandex', 'duckduckgo', 'yahoo'])
    mob, desk = C.get('dev-mobile', 0), C.get('dev-desktop', 0)
    days = sorted([(k[2:], v) for k, v in C.items() if k.startswith('d-')])
    hours = [(i, C.get(f'h-{i:02d}', 0)) for i in range(24)]
    pg = sorted([(t, C.get(f'pg-{h(p)}', 0)) for p, t in pages()], key=lambda x: -x[1])
    pg_total = sum(v for _, v in pg)
    mxs = max([v for _, v in srcs] + [1]); mxp = max([v for _, v in pg] + [1]); mxh = max([v for _, v in hours] + [1]); mxd = max([v for _, v in days] + [1])
    log = git_log()
    cats = M['cats']; nm = {'land': 'أراضي للبيع', 'villa': 'فلل للبيع', 'building': 'عماير للبيع', 'apt_rent': 'شقق للإيجار (سنوي)', 'floor_rent': 'أدوار للإيجار (سنوي)'}
    hubs = sum(1 for p in T['items'] if p['kicker'] == 'دليل الأحياء')

    q_rows = ''.join(f'<tr><td>{E(q[0])}</td><td>{fmt(q[1])}</td><td>{fmt(q[2])}</td><td>{q[3]}</td></tr>' for q in G.get('queries', [])[:25])
    gsc_html = (f'''<div class="kpis"><div class="kpi"><b>{fmt(G.get("clicks",0))}</b><span>نقرة من قوقل</span></div><div class="kpi"><b>{fmt(G.get("impressions",0))}</b><span>مرة ظهر الموقع في نتائج البحث</span></div><div class="kpi"><b>{G.get("ctr","—")}</b><span>نسبة النقر</span></div><div class="kpi"><b>{G.get("position","—")}</b><span>متوسط الترتيب</span></div></div>''' +
                (f'<h3>الكلمات اللي جابت الزوار</h3><table><thead><tr><th>الكلمة</th><th>نقرات</th><th>ظهور</th><th>الترتيب</th></tr></thead><tbody>{q_rows}</tbody></table>' if q_rows else
                 f'<p class="note">{E(G.get("note","ما فيه كلمات بحث بعد: قوقل يبدأ يعرض بيانات الكلمات بعد يومين إلى ثلاثة من ربط الموقع."))}</p>'))
    sm = G.get('sitemap')
    gsc_html += f'<p class="note">خريطة الموقع: {E(sm)}</p>' if sm else ''
    if G.get('indexed') is not None:
        gsc_html += f'<p class="note">الصفحات المفهرسة في قوقل: {fmt(G["indexed"])}</p>'

    market_rows = ''.join(f'<tr><td>{nm[k]}</td><td>{fmt(v["sample"])}</td><td>{fmt(v["price_med"])} ريال</td><td>{(fmt(v["ppm_med"]) + " ريال") if v.get("ppm_med") else "—"}</td></tr>' for k, v in cats.items() if k in nm)
    log_rows = ''.join(f'<tr><td class="n">{E(d)}</td><td>{E(s)}</td></tr>' for d, s in log if s != 'Initial commit')

    pin = open(os.path.join(ROOT, 'brand/classic-icon-white.svg')).read().replace(' width="860" height="1060"', '')
    font = lambda w: f"@font-face{{font-family:T;font-weight:{w};src:url(file://{ROOT}/fonts/tajawal-arabic-{w}-normal.woff2)}}@font-face{{font-family:T;font-weight:{w};src:url(file://{ROOT}/fonts/tajawal-latin-{w}-normal.woff2);unicode-range:U+0000-00FF}}"
    css = font(400) + font(500) + font(700) + font(800) + '''
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:T;color:#14263A;font-size:11.5pt;line-height:1.75;background:#fff}
.cover{height:297mm;background:linear-gradient(150deg,#0A1C2E,#0F2A44 55%,#16395C);color:#fff;padding:34mm 22mm;position:relative;overflow:hidden;page-break-after:always}
.cover:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(211,177,110,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(211,177,110,.06) 1px,transparent 1px);background-size:14mm 14mm}
.cover svg{width:34mm;height:42mm;position:relative}
.cover h1{font-size:34pt;font-weight:800;margin-top:12mm;line-height:1.3;position:relative}
.cover h2{font-size:16pt;color:#E8D3A2;font-weight:500;position:relative}
.cover .meta{position:absolute;bottom:26mm;right:22mm;left:22mm;border-top:1.5px solid #D3B16E;padding-top:6mm;font-size:12pt;color:#C9D3DE}
.cover .meta b{color:#D3B16E}
.pg{padding:16mm 16mm 14mm;page-break-after:always;position:relative;min-height:297mm}
.pg:last-child{page-break-after:auto}
.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #D3B16E;padding-bottom:3mm;margin-bottom:6mm;color:#0F2A44;font-weight:800;font-size:10pt}
.hd span{color:#A8823A;font-weight:700}
h2.s{font-size:17pt;color:#0F2A44;font-weight:800;margin:2mm 0 3mm;display:flex;align-items:center;gap:3mm}
h2.s i{font-style:normal;display:inline-grid;place-items:center;width:9mm;height:9mm;border-radius:50%;background:#0F2A44;color:#D3B16E;font-size:12pt}
h3{font-size:12.5pt;color:#0F2A44;margin:5mm 0 2mm;font-weight:800}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin:3mm 0}
.kpi{border:1px solid #E8D3A2;border-radius:4mm;padding:3mm 4mm;background:linear-gradient(180deg,#fff,#FBF6EA)}
.kpi b{display:block;font-size:17pt;color:#0F2A44;font-weight:800;line-height:1.3}
.kpi span{font-size:9pt;color:#5B6878}
table{width:100%;border-collapse:collapse;margin:2mm 0;font-size:10pt}
th{background:#0F2A44;color:#fff;text-align:right;padding:2mm 3mm;font-weight:700}
td{padding:1.8mm 3mm;border-bottom:1px solid #EEE6D4;vertical-align:middle}
td.n{white-space:nowrap;direction:ltr;text-align:right;color:#A8823A;font-weight:700}
.bar{background:#F4EFE3;border-radius:2mm;height:3mm;width:40mm;overflow:hidden}.bar i{display:block;height:100%;background:#D3B16E}
.note{background:#FBF6EA;border-right:3px solid #D3B16E;padding:3mm 4mm;border-radius:2mm;margin:3mm 0;font-size:10.5pt}
.ok{color:#2F8F5B;font-weight:800}
ul.r{padding-right:6mm}ul.r li{margin:1.5mm 0}
.hours{direction:ltr;display:flex;align-items:flex-end;gap:1mm;height:28mm;margin:3mm 0}
.hours div{flex:1;background:#D3B16E;border-radius:1mm 1mm 0 0;min-height:.6mm;position:relative}
.hl{direction:ltr;display:flex;gap:1mm;font-size:7pt;color:#5B6878}.hl span{flex:1;text-align:center}
.ft{position:absolute;bottom:8mm;left:16mm;right:16mm;font-size:8.5pt;color:#8A96A5;display:flex;justify-content:space-between}
'''
    def page(n, title, body):
        return f'<section class="pg"><div class="hd"><b>تقرير موقع فرص عقارية</b><span>furas24.net · {dstr}</span></div><h2 class="s"><i>{n}</i>{title}</h2>{body}<div class="ft"><span>فرص عقارية · الخرج بعيون عقارية 24</span><span>سري · للإدارة</span></div></section>'

    hrs = ''.join(f'<div style="height:{int(100*v/mxh) if v else 1}%" title="{v}"></div>' for _, v in hours)
    hl = ''.join(f'<span>{i}</span>' for i, _ in hours)
    p1 = f'''<div class="kpis"><div class="kpi"><b>{fmt(visits)}</b><span>إجمالي الزيارات (من بداية العداد)</span></div><div class="kpi"><b>{fmt(se)}</b><span>زيارة من محركات البحث</span></div><div class="kpi"><b>{fmt(mob)} / {fmt(desk)}</b><span>جوال / كمبيوتر</span></div><div class="kpi"><b>{fmt(pg_total)}</b><span>مشاهدة صفحات</span></div></div>
<h3>من وين جاء الزوار</h3><table><thead><tr><th>المصدر</th><th>الزيارات</th><th></th></tr></thead><tbody>{"".join(f"<tr><td>{s}</td><td>{fmt(v)}</td><td>{bar(v,mxs)}</td></tr>" for s,v in srcs if v) or "<tr><td colspan=3>ما فيه زيارات مسجلة بمصدر بعد</td></tr>"}</tbody></table><p class="note">المصادر اللي ما جاب منها أحد: {"، ".join(s for s,v in srcs if not v)}.</p>
<h3>أوقات الزيارة (بتوقيت الزائر)</h3><div class="hours">{hrs}</div><div class="hl">{hl}</div>
<h3>الزيارات اليومية</h3><table><thead><tr><th>اليوم</th><th>زيارات</th><th></th></tr></thead><tbody>{"".join(f"<tr><td class='n'>{d[6:]}/{d[4:6]}/{d[:4]}</td><td>{fmt(v)}</td><td>{bar(v,mxd)}</td></tr>" for d,v in days if v) or "<tr><td colspan=3>ما فيه بيانات يومية بعد</td></tr>"}</tbody></table>
<p class="note">تتبع المصادر والأجهزة والصفحات بدأ 21/12/2026، والعداد العام بدأ قبله بساعات. الأرقام تكبر مع ظهور الموقع في قوقل.</p>'''
    p2 = gsc_html
    top = [x for x in pg if x[1]][:25]
    p3 = (f'<table><thead><tr><th>الصفحة</th><th>مشاهدات</th><th></th></tr></thead><tbody>{"".join(f"<tr><td>{E(t)}</td><td>{fmt(v)}</td><td>{bar(v,mxp)}</td></tr>" for t,v in top)}</tbody></table>' if top else '<p class="note">ما فيه مشاهدات مسجلة للصفحات بعد.</p>')
    p3 += f'''<h3>المحتوى المنشور</h3><div class="kpis"><div class="kpi"><b>{T["count"]}</b><span>موضوع في «مواضيع عقار الخرج»</span></div><div class="kpi"><b>{hubs}</b><span>دليل حي في الخرج</span></div><div class="kpi"><b>{len(pages())}</b><span>صفحة في خريطة الموقع</span></div><div class="kpi"><b>{dstr[:10]}</b><span>تاريخ التقرير</span></div></div>
<h3>مؤشرات سوق الخرج (آخر تحديث {"/".join(reversed(M["updated"].split("-")))})</h3><table><thead><tr><th>الفئة</th><th>عينة العروض</th><th>وسيط السعر</th><th>وسيط سعر المتر</th></tr></thead><tbody>{market_rows}</tbody></table><p class="note">أسعار مطلوبة في الإعلانات المعلنة، وتتحدث تلقائياً كل أحد.</p>'''
    p4 = f'<table><thead><tr><th>التاريخ</th><th>اللي صار</th></tr></thead><tbody>{log_rows}</tbody></table>'
    p5 = f'''<table><tbody>
<tr><td>الدومين</td><td>furas24.net · محجوز من 18/12/2026 إلى 18/12/2027 (دي نت)</td></tr>
<tr><td>الحماية</td><td><span class="ok">HTTPS مفعّل</span> · القفل شغال</td></tr>
<tr><td>الاستضافة</td><td>GitHub Pages (مجانية) من المستودع alm3tmd/furas24</td></tr>
<tr><td>قوقل سيرش كونسول</td><td>{E(G.get("status","مربوط"))}</td></tr>
<tr><td>التحديث التلقائي</td><td>مواضيع الخرج كل أحد 2:23 الفجر</td></tr>
<tr><td>صفحة الإدارة</td><td>خاصة بحسابك + قفل برقم المستخدم والرقم السري</td></tr>
</tbody></table>
<h3>الخطوات الجاية المقترحة</h3><ul class="r">{"".join(f"<li>{E(x)}</li>" for x in S.get("next", []))}</ul>'''
    cover = f'''<section class="cover">{pin}<h1>تقرير الموقع الشامل</h1><h2>فرص عقارية · furas24.net</h2>
<div class="meta">تاريخ التقرير: <b>{dstr}</b><br>الزيارات · محركات البحث والكلمات · الصفحات والمحتوى · سجل كل اللي صار · التقنية والحماية</div></section>'''
    doc = f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body>{cover}{page(1,"الزيارات ومصادرها",p1)}{page(2,"قوقل: الظهور والكلمات",p2)}{page(3,"الصفحات والمحتوى",p3)}{page(4,"سجل كل اللي صار في الموقع",p4)}{page(5,"التقنية والحماية والخطوات الجاية",p5)}</body></html>'
    hp = out_pdf.replace('.pdf', '.html'); open(hp, 'w').write(doc)
    import asyncio
    from playwright.async_api import async_playwright
    async def go():
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg_ = await b.new_page()
            await pg_.goto('file://' + hp); await pg_.wait_for_timeout(700)
            await pg_.pdf(path=out_pdf, format='A4', print_background=True, prefer_css_page_size=True); await b.close()
    asyncio.run(go()); print('pdf', out_pdf)

if __name__ == '__main__':
    if sys.argv[1] == 'keys': print(json.dumps(keys()))
    else: build(sys.argv[2], sys.argv[3])
