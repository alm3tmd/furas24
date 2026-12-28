/* دبابيس العروض: مرسومة بدقة عالية، لون لكل قسم، ولونين متداخلين للتجاري والتجاري السكني */
window.KPins=(()=>{const W=96,HH=132,R=3;
const GL={ /* رموز داخل الدبوس، مرسومة على مربع 40 */
 home:'M6 20 20 8l14 12M10 18v14h20V18M17 32v-8h6v8',key:'M15 16a6 6 0 1 1-.1 8.400M19 20h15M29 20v5M34 20v4',land:'M8 28 20 34l12-6V14L20 8 8 14zM8 14l12 6 12-6M20 20v14',shop:'M8 16 10 9h20l2 7M8 16a4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0M10 20v12h20V20M17 32v-7h6v7',mix:'M7 32V18l7-6 7 6v14zM21 32V9h12v23zM25 14h4M25 19h4M25 24h4',tower:'M12 33V8h16v25zM17 13h2M22 13h2M17 18h2M22 18h2M17 23h2M22 23h2M18 33v-5h4v5',palm:'M20 34c0-8 .500-12 2-17M22 17c-4-6-9-6-13-3 5-1 9 0 13 3zM22 17c1-6 5-9 10-8-4 1-7 4-10 8zM22 17c5-2 9 0 11 5-3-3-7-4.500-11-5zM22 17c-6 1-9 4-9 9 2-4 5-7 9-9z',q:'M14 15a6 6 0 1 1 8.500 5.500c-2 1-2.500 2-2.500 4M20 30v.500',done:'M10 21l7 7 14-15'};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const sh=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const body=(g)=>{g.beginPath();g.moveTo(48,118);g.bezierCurveTo(42,98,12,78,12,46);g.arc(48,46,36,Math.PI,0);g.bezierCurveTo(84,78,54,98,48,118);g.closePath()};
function draw(c1,c2,gl,dim){const c=mk(W*R,HH*R),g=c.getContext('2d',{willReadFrequently:true});g.scale(R,R);
 /* ظل على الأرض */const s=g.createRadialGradient(48,121,1,48,121,20);s.addColorStop(0,'rgba(3,10,20,.7)');s.addColorStop(1,'rgba(3,10,20,0)');g.save();g.translate(0,84);g.scale(1,.3);g.fillStyle=s;g.fillRect(20,90,56,70);g.restore();
 g.save();g.shadowColor='rgba(3,10,20,.6)';g.shadowBlur=9;g.shadowOffsetY=4;body(g);g.fillStyle=c1;g.fill();g.restore();
 g.save();body(g);g.clip();let q=g.createLinearGradient(14,10,80,110);q.addColorStop(0,sh(c1,.34));q.addColorStop(.45,c1);q.addColorStop(1,sh(c1,-.42));g.fillStyle=q;g.fillRect(0,0,W,HH);
 if(c2){/* موجة اللون الثاني تدخل على الأول */q=g.createLinearGradient(40,20,90,100);q.addColorStop(0,sh(c2,.25));q.addColorStop(.6,c2);q.addColorStop(1,sh(c2,-.3));g.fillStyle=q;g.beginPath();g.moveTo(66,4);g.bezierCurveTo(52,26,96,44,70,64);g.bezierCurveTo(54,76,62,96,46,122);g.lineTo(100,122);g.lineTo(100,4);g.closePath();g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(255,255,255,.55)';g.stroke()}
 /* لمعة */q=g.createLinearGradient(0,8,0,50);q.addColorStop(0,'rgba(255,255,255,.62)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.ellipse(48,27,29,19,0,0,7);g.fill();g.restore();
 body(g);g.lineWidth=3;q=g.createLinearGradient(12,8,84,118);q.addColorStop(0,'#FFF6DA');q.addColorStop(.5,'#D3B16E');q.addColorStop(1,'#8F6A22');g.strokeStyle=q;g.stroke();
 g.beginPath();g.arc(48,46,23.5,0,7);q=g.createRadialGradient(42,38,2,48,46,24);q.addColorStop(0,'#FFFFFF');q.addColorStop(1,'#E7ECF2');g.fillStyle=q;g.fill();g.lineWidth=1.4;g.strokeStyle='rgba(10,28,46,.28)';g.stroke();
 g.save();g.translate(48-19.6,46-20);g.scale(.98,.98);g.lineWidth=2.7;g.lineCap=g.lineJoin='round';if(c2){q=g.createLinearGradient(8,0,32,0);q.addColorStop(.48,sh(c1,-.12));q.addColorStop(.56,sh(c2,-.28));g.strokeStyle=q}else g.strokeStyle=sh(c1,-.22);g.stroke(new Path2D(GL[gl]||GL.home));g.restore();
 return{width:W*R,height:HH*R,data:g.getImageData(0,0,W*R,HH*R).data,cv:c}}
return{draw,R,GL}})();
