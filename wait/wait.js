/* هوية الانتظار — شركة فرص المعتمد للعقارات
   1080×1920 · دورة 8 ثوانٍ · كحلي/ذهبي/أبيض فقط */
(function(){
const NS='http://www.w3.org/2000/svg',GOLD='#D3B16E',GLT='#F3E3B5',WHITE='#FFFFFF';
const CX=540,CY=720,R=268,LOOP=8,RING=4,TAIL=.62,SEG=90;
const K=284/551,MW=780*K,MH=605*K,MX=CX-389.5*K,MY=CY-MH/2;
let css=document.getElementById('fwCss');
if(!css){css=document.createElement('style');css.id='fwCss';css.textContent=
"@font-face{font-family:'TajawalFW';font-weight:700;font-display:block;src:url(/fonts/tajawal-arabic-700-normal.woff2) format('woff2')}"+
"@font-face{font-family:'TajawalFW';font-weight:800;font-display:block;src:url(/fonts/tajawal-arabic-800-normal.woff2) format('woff2')}"+
".fwOv{position:fixed;inset:0;z-index:120;background:linear-gradient(180deg,#07111C,#172E46);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 1.4s ease}"+
".fwOv[hidden]{display:none!important}.fwBox{position:absolute;inset:0;z-index:1100;border-radius:inherit;overflow:hidden;background:linear-gradient(180deg,#07111C,#172E46);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .9s ease}.fwBox.on{opacity:1}.fwBox.out{opacity:0;transition:opacity .5s ease}.fwBox[hidden]{display:none!important}.fwBox svg{width:100%;height:100%;display:block}"+
".fwOv.on{opacity:1}.fwOv.out{opacity:0;transition:opacity .6s ease}.fwOv svg{width:100%;height:100%;display:block}";
document.head.appendChild(css)}
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function build(box){
 const svg=el('svg',{viewBox:box?'20 405 1040 1140':'0 0 1080 1920',preserveAspectRatio:'xMidYMid meet',direction:'rtl'});
 const d=el('defs',{},svg);
 const bg=el('linearGradient',{id:'fwBg',x1:0,y1:0,x2:0,y2:1},d);el('stop',{offset:0,'stop-color':'#07111C'},bg);el('stop',{offset:1,'stop-color':'#172E46'},bg);
 const ln=el('linearGradient',{id:'fwLn',x1:0,y1:0,x2:1,y2:0},d);[[0,0],[.5,1],[1,0]].forEach(([o,a])=>el('stop',{offset:o,'stop-color':GOLD,'stop-opacity':a},ln));
 const lg=el('linearGradient',{id:'fwLight',x1:0,y1:1,x2:0,y2:0},d);
 const s1=el('stop',{offset:0,'stop-color':'#fff','stop-opacity':1},lg),s2=el('stop',{offset:0,'stop-color':'#fff','stop-opacity':1},lg),s3=el('stop',{offset:0,'stop-color':'#fff','stop-opacity':0},lg);
 const mk=el('mask',{id:'fwMask',maskUnits:'userSpaceOnUse',x:0,y:0,width:1080,height:1920},d);el('rect',{x:MX-10,y:MY-10,width:MW+20,height:MH+20,fill:'url(#fwLight)'},mk);
 const sh=el('linearGradient',{id:'fwSh',gradientUnits:'userSpaceOnUse',x1:0,y1:0,x2:1080,y2:0},d);
 const h1=el('stop',{offset:0,'stop-color':GOLD,'stop-opacity':0},sh),h2=el('stop',{offset:0,'stop-color':GOLD,'stop-opacity':.9},sh),h3=el('stop',{offset:0,'stop-color':GOLD,'stop-opacity':0},sh);
 el('rect',{x:0,y:0,width:1080,height:1920,fill:'url(#fwBg)'},svg);
 /* ظل مدينة خافت */
 const city='M0 1920 L0 1790 L60 1790 L60 1745 L110 1745 L110 1775 L150 1775 L150 1700 L175 1690 L200 1700 L200 1770 L250 1770 L250 1730 L300 1730 L300 1660 L330 1660 L330 1640 L350 1640 L350 1660 L380 1660 L380 1760 L430 1760 L430 1715 L470 1715 L470 1690 L520 1690 L520 1750 L560 1750 L560 1620 L580 1600 L600 1620 L600 1745 L640 1745 L640 1700 L690 1700 L690 1765 L730 1765 L730 1680 L760 1680 L760 1655 L800 1655 L800 1735 L850 1735 L850 1705 L890 1705 L890 1770 L930 1770 L930 1725 L980 1725 L980 1785 L1030 1785 L1030 1750 L1080 1750 L1080 1920 Z';
 el('path',{d:city,fill:'#1E3A57','fill-opacity':.45},svg);
 const all=el('g',{},svg);
 el('circle',{cx:CX,cy:CY,r:R,fill:'none',stroke:GOLD,'stroke-width':3,'stroke-opacity':.2},all);
 const ticks=[];for(let i=0;i<60;i++){const a=i/60*2*Math.PI,L=i%5===0?18:9,r0=R+26,r1=r0+L,sx=Math.sin(a),cy=-Math.cos(a);
  ticks.push(el('line',{x1:CX+r0*sx,y1:CY+r0*cy,x2:CX+r1*sx,y2:CY+r1*cy,stroke:GOLD,'stroke-width':i%5===0?3:2,'stroke-linecap':'round','stroke-opacity':.25},all))}
 const arcG=el('g',{},all),segs=[];for(let i=0;i<SEG;i++)segs.push(el('path',{fill:'none',stroke:GOLD,'stroke-width':5,'stroke-linecap':'round'},arcG));
 const head=el('circle',{r:4.5,fill:GLT},all),glow=el('circle',{r:11,fill:GLT,'fill-opacity':.25},all);
 el('image',{href:'/brand/m3tmd-mark.svg',x:MX,y:MY,width:MW,height:MH,opacity:.3},all);
 el('image',{href:'/brand/m3tmd-mark.svg',x:MX,y:MY,width:MW,height:MH,mask:'url(#fwMask)'},all);
 const T=(txt,y,size,w,fill,extra)=>{const t=el('text',Object.assign({x:CX,y,'text-anchor':'middle','font-family':'TajawalFW,Tajawal,sans-serif','font-size':size,'font-weight':w,fill,direction:'rtl'},extra||{}),all);t.textContent=txt;return t};
 T('شركة فرص المعتمد للعقارات',1160,74,800,WHITE);
 T('شركة فرص المعتمد للعقارات',1160,74,800,'url(#fwSh)');
 el('rect',{x:300,y:1255,width:480,height:2,fill:'url(#fwLn)'},all);
 el('rect',{x:CX-6,y:1250,width:12,height:12,fill:GOLD,transform:`rotate(45 ${CX} 1256)`},all);
 const t2=el('text',{x:CX,y:1325,'text-anchor':'middle','font-family':'TajawalFW,Tajawal,sans-serif','font-size':64,'font-weight':700,fill:WHITE,direction:'rtl'},all);
 const ts1=el('tspan',{},t2);ts1.textContent='حيث تُبنى ';const ts2=el('tspan',{fill:GOLD},t2);ts2.textContent='الفرصة';
 T('لحظات من فضلك',1442,40,700,GOLD);
 const dots=[0,1,2].map(i=>el('circle',{cx:CX+40-i*40,cy:1502,r:7,fill:GOLD},all));
 function arcPath(a0,a1){const p=a=>[CX+R*Math.sin(a),CY-R*Math.cos(a)];const [x0,y0]=p(a0),[x1,y1]=p(a1);return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}
 function render(t){t=((t%LOOP)+LOOP)%LOOP;
  const hp=(t%RING)/RING,ha=hp*2*Math.PI,span=TAIL*2*Math.PI;
  for(let i=0;i<SEG;i++){const f0=i/SEG,f1=(i+1)/SEG;const a1=ha-f0*span,a0=ha-f1*span;segs[i].setAttribute('d',arcPath(a0,a1+.004));segs[i].setAttribute('stroke-opacity',(Math.pow(1-f0,1.6)).toFixed(3))}
  const hx=CX+R*Math.sin(ha),hy=CY-R*Math.cos(ha);head.setAttribute('cx',hx);head.setAttribute('cy',hy);glow.setAttribute('cx',hx);glow.setAttribute('cy',hy);
  ticks.forEach((tk,i)=>{let behind=(hp-i/60)%1;if(behind<0)behind+=1;const g=behind<TAIL?Math.pow(1-behind/TAIL,2.2):0;tk.setAttribute('stroke-opacity',(.25+.75*g).toFixed(3))});
  let lv;if(t<=4.6)lv=t/4.6;else if(t<=5.6)lv=1;else if(t<=7.9)lv=1-(t-5.6)/2.3;else lv=0;lv=lv<0?0:lv;const e=lv<.5?2*lv*lv:1-Math.pow(-2*lv+2,2)/2;
  const top=e*1.08,edge=.08;s1.setAttribute('offset',0);s2.setAttribute('offset',Math.max(0,top-edge));s3.setAttribute('offset',Math.max(0,top));
  if(e<=0.001){s2.setAttribute('stop-opacity',0);s1.setAttribute('stop-opacity',0)}else{s2.setAttribute('stop-opacity',1);s1.setAttribute('stop-opacity',1)}
  let sp=-1;if(t>=1&&t<=5){sp=(t-1)/4}const cxp=sp<0?-1:1-sp*1.3+.15,bw=.1;
  if(sp<0){h2.setAttribute('stop-opacity',0)}else{h2.setAttribute('stop-opacity',.9*Math.sin(Math.PI*sp));h1.setAttribute('offset',Math.max(0,cxp-bw));h2.setAttribute('offset',Math.min(1,Math.max(0,cxp)));h3.setAttribute('offset',Math.min(1,Math.max(0,cxp+bw)))}
  dots.forEach((dt,i)=>{const ph=((t/2)-i*.18)%1,v=.5-.5*Math.cos(2*Math.PI*(ph<0?ph+1:ph));dt.setAttribute('fill-opacity',(.3+.7*v).toFixed(3));dt.setAttribute('r',(5+3*v).toFixed(2))})}
 return {svg,render}}
let ov=null,raf=0,t0=0,inst=null,bx=null,binst=null,braf=0,safe=0;
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function run(i,setRaf){const st=performance.now();if(RM()){i.render(4.6);return}(function f(n){i.render((n-st)/1000);setRaf(requestAnimationFrame(f))})(st)}
window.FurasWait={
 build,
 show(){if(!ov){ov=document.createElement('div');ov.className='fwOv';ov.setAttribute('role','status');ov.setAttribute('aria-label','لحظات من فضلك');inst=build();ov.appendChild(inst.svg);document.body.appendChild(ov)}
  ov.classList.remove('out','on');ov.hidden=false;cancelAnimationFrame(raf);run(inst,v=>raf=v);
  requestAnimationFrame(()=>requestAnimationFrame(()=>ov.classList.add('on')));clearTimeout(safe);safe=setTimeout(()=>this.hide(),9000)},
 hide(){clearTimeout(safe);if(!ov||ov.hidden)return Promise.resolve();ov.classList.add('out');ov.classList.remove('on');return new Promise(r=>setTimeout(()=>{ov.hidden=true;cancelAnimationFrame(raf);r()},600))},
 showIn(host){if(!host)return;if(!bx){bx=document.createElement('div');bx.className='fwBox';bx.setAttribute('role','status');bx.setAttribute('aria-label','لحظات من فضلك');binst=build(true);bx.appendChild(binst.svg)}
  if(bx.parentNode!==host)host.appendChild(bx);bx.classList.remove('out','on');bx.hidden=false;cancelAnimationFrame(braf);run(binst,v=>braf=v);
  requestAnimationFrame(()=>requestAnimationFrame(()=>bx.classList.add('on')));clearTimeout(bx._s);bx._s=setTimeout(()=>this.hideIn(),9000)},
 hideIn(){if(!bx||bx.hidden)return Promise.resolve();clearTimeout(bx._s);bx.classList.add('out');bx.classList.remove('on');return new Promise(r=>setTimeout(()=>{bx.hidden=true;cancelAnimationFrame(braf);r()},500))}
};
})();
