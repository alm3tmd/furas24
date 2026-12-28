/* قطع صفوة الهدا: نفس ألوان وخطوط furas24.net/alhda5/pro حرفياً (منقولة منها 28/12/2026) */
window.HadaStyle=(L)=>{
const STAT={a:['متاحة','#19B4CB'],o:['معروضة','#DDA944'],r:['محجوزة','#F0913A'],s:['مباعة','#6A2320'],e:['للإيجار','#3FA7E8']};
const FAC={mq:['مسجد','#C6AF9B'],pk:['حديقة عامة','#2FA96B'],ed:['مرفق تعليمي','#3B8FD9'],mu:['مرفق بلدي','#3E58C6']};
const GLOW={'#19B4CB':'#6FF2FF','#DDA944':'#FFE0A0','#F0913A':'#FFC48A','#6A2320':'#C9695E','#3FA7E8':'#A6E2FF','#D0463A':'#FF9384','#C6AF9B':'#F0E2D4','#2FA96B':'#86F0B8','#3B8FD9':'#A3D4FF','#3E58C6':'#9FB2FF'};
const COM='#D0463A',colr=o=>o.f?FAC[o.t][1]:o.st==='a'&&o.t==='g'?COM:STAT[o.st][1];
const ring=p=>({type:'Polygon',coordinates:[[...p,p[0]]]}),feat=(o,g,x={})=>({type:'Feature',id:o.hi,properties:{c:colr(o),st:o.st||'f',...x},geometry:g}),FC=f=>({type:'FeatureCollection',features:f}),geo={maxzoom:22,tolerance:0,buffer:64};
const BLK=()=>{const E=[];L.forEach(o=>{const A=o.p.reduce((t,a,i)=>{const b=o.p[(i+1)%o.p.length];return t+(a[0]-o.c[0])*(b[1]-o.c[1])-(b[0]-o.c[0])*(a[1]-o.c[1])},0);/* كلها مع عقارب الساعة، عشان الإزاحة دايم لجوّا */o.p.forEach((a,i)=>{const b=o.p[(i+1)%o.p.length];if(!o.s[i][2]&&Math.hypot((a[0]-b[0])*101640,(a[1]-b[1])*110760)>.8)E.push(A>0?{a:b,b:a,o,c:colr(o)}:{a,b,o,c:colr(o)})})});const KX=101640,KY=110760,d=(p,q)=>Math.hypot((p[0]-q[0])*KX,(p[1]-q[1])*KY),out=[],bands=[],dash=[];E.forEach(e=>{e.n=null;let m=.8;E.forEach(f=>{if(f!==e&&!f.pv&&f.c===e.c&&f.o.st===e.o.st){const k=d(e.b,f.a);if(k<m){m=k;e.n=f}}});if(e.n)e.n.pv=e});
 const run=e=>{const c=[e.a],h=e;let closed=false;while(e){e.u=1;c.push(e.b);e=e.n;if(e===h){closed=true;break}if(e&&e.u)break}closed&&c.pop();const X={w:GLOW[h.c]};out.push(feat(h.o,closed?ring(c):{type:'LineString',coordinates:c},X));
  /* إزاحة هندسية لجوّا بالمتر، بزاوية صحيحة عند كل ركن */
  const m=c.length,N=c.map((a,i)=>{const b=c[(i+1)%m],x=(b[0]-a[0])*KX,y=(b[1]-a[1])*KY,l=Math.hypot(x,y)||1;return[y/l,-x/l]}),ins=w=>c.map((a,i)=>{let n;const p=N[(i-1+m)%m],q=N[i];if(!closed&&i===0)n=q;else if(!closed&&i===m-1)n=N[m-2];else{const k=Math.max(.3,1+p[0]*q[0]+p[1]*q[1]);n=[(p[0]+q[0])/k,(p[1]+q[1])/k]}return[a[0]+n[0]*w/KX,a[1]+n[1]*w/KY]});
  [[.45,.92],[.8,.26],[1.4,.20],[2.2,.15],[3.1,.12],[4.1,.09],[5.2,.065],[6.4,.045]].forEach(([w,op])=>{const q=ins(w);bands.push(feat(h.o,closed?{type:'Polygon',coordinates:[[...c,c[0]],[...q,q[0]].reverse()]}:ring([...c,...q.reverse()]),{...X,op}))});const q=ins(2.7);dash.push(feat(h.o,closed?ring(q):{type:'LineString',coordinates:q},X))};E.filter(e=>!e.pv).forEach(run);E.forEach(e=>e.u||run(e));const inn=L.flatMap(o=>o.p.map((a,i)=>o.s[i][2]?feat(o,{type:'LineString',coordinates:[a,o.p[(i+1)%o.p.length]]}):0).filter(Boolean));return{out,bands,dash,inn}};
const MW=(m,f=1,px=0,e=f===.5?.9:0)=>['interpolate',['exponential',2],['zoom'],14,Math.max(m*.229,px)*f+e,17,Math.max(m*1.834,px)*f+e,22,m*58.7*f+e];
function LW(k,f=1){const e=f===.5?.9:0;return['interpolate',['exponential',1.4],['zoom'],14,.35*k*f+e,16,.7*k*f+e,18,1.3*k*f+e,21,2.2*k*f+e]}
const BK=BLK(),src=f=>({type:'geojson',data:FC(f),...geo});
return{STAT,sources:{h_pl:src(L.map(o=>feat(o,ring(o.p)))),h_sp:src(L.filter(o=>o.x).map(o=>feat(o,{type:'LineString',coordinates:o.x}))),h_so:src(L.filter(o=>o.st==='s').flatMap(o=>o.p.length>3?[[o.p[0],o.p[2]],[o.p[1],o.p[3]]].map(c=>feat(o,{type:'LineString',coordinates:c})):[])),h_bk:src(BK.out),h_bb:src(BK.bands),h_bd:src(BK.dash),h_bi:src(BK.inn)},
layers:[
  {id:'h_pf',type:'fill',source:'h_pl',minzoom:14,paint:{'fill-color':['get','c'],'fill-antialias':false,'fill-opacity':['interpolate',['linear'],['zoom'],14,.62,17,.46,20,.32]}},
  {id:'h_so',type:'line',source:'h_so',minzoom:14,paint:{'line-color':'#fff','line-opacity':.55,'line-width':LW(1)}},{id:'h_sp',type:'line',source:'h_sp',minzoom:16.5,paint:{'line-color':'#fff','line-opacity':.55,'line-width':1,'line-dasharray':[4,4]}},
  {id:'h_pi',type:'line',source:'h_bi',minzoom:14,paint:{'line-color':['get','c'],'line-width':LW(2.6),'line-opacity':.5}},
  {id:'h_pw',type:'line',source:'h_bi',minzoom:14,paint:{'line-color':'#E9FBFF','line-width':LW(1),'line-opacity':.6}},
  /* توهج حد البلوك: أشرطة هندسية داخل القطعة تخف لجوّا، وفوقها خط حاد */
  {id:'h_k0',type:'fill',source:'h_bb',minzoom:14,paint:{'fill-color':['get','w'],'fill-opacity':['get','op'],'fill-antialias':false}},
  {id:'h_k3',type:'line',source:'h_bk',minzoom:14,maxzoom:17.5,layout:{'line-join':'miter'},paint:{'line-color':['get','w'],'line-width':MW(.36,1,1),'line-offset':MW(.36,.5,1)}},
  {id:'h_k4',type:'line',source:'h_bd',minzoom:17,paint:{'line-color':['get','w'],'line-width':1.1,'line-opacity':['interpolate',['linear'],['zoom'],17,0,17.8,.7],'line-dasharray':[7,4]}}]}};
