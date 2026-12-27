/* طبقة ثلاثية الأبعاد فوق خريطة صفوة الهدا: المرافق، الشعاع، الدبابيس، الإنارة.
   كل المقاسات بالمتر: x شرق، y شمال، z فوق. البناء: npx esbuild scene.js --bundle --minify --format=iife --global-name=Hada3D */
import * as T from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
const GOLD=0xF2C36B,CYAN=0x5FE3FF,RED=0xE0483A;
const ease=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);
export function create(maplibregl,mid,plots){
 const mc=c=>maplibregl.MercatorCoordinate.fromLngLat({lng:c[0],lat:c[1]}),O=mc(mid),S=O.meterInMercatorCoordinateUnits();
 const xy=c=>{const m=mc(c);return[(m.x-O.x)/S,(O.y-m.y)/S]};
 const scene=new T.Scene(),cam=new T.Camera();let R,map,night=true,size=[1,1];
 const hemi=new T.HemisphereLight(0xffffff,0x9a8a70,1),sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(-.5,-.7,1);hemi.position.set(0,0,1);scene.add(hemi,sun);
 const lineMats=[],glows=[],winMats=[];
 /* ===== أدوات ===== */
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0,...o});
 const mat={wall:M(0xEFE6D6),stone:M(0xD9C8AA),roof:M(0xC9BDA8),dome:M(0xC9A14E,{metalness:.12,roughness:.4}),pave:M(0xB9AB95),lawn:M(0x5C8F4C),path:M(0xD8CBB2),leaf:M(0x4B7F3F),palm:M(0x5D8F45,{side:T.DoubleSide}),trunk:M(0x7A5B3D),water:M(0x3FB6D6,{roughness:.2,emissive:0x1b6f8a,emissiveIntensity:.5}),court:M(0xA9573F),line:M(0xF3EFE6),navy:M(0x274866),slate:M(0x8C97A6)};
 const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const spot=canvas(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
 /* واجهة بنوافذ: لون الجدار نهاراً، والنوافذ تنوّر ليلاً */
 function facade(w,h,arch,base='#EDE3D1'){const nx=Math.max(1,Math.round(w/4.2)),ny=Math.max(1,Math.round(h/3.8)),px=36;
  const paint=(lit)=>canvas(nx*px,ny*px,(g,W,H)=>{g.fillStyle=lit?'#000':base;g.fillRect(0,0,W,H);let s=nx*7+ny*3;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){s=(s*73+41)%101;const x=i*px+10,y=j*px+8,a=16,b=21;g.fillStyle=lit?(s<72?(s%2?'#FFC877':'#FFB65A'):'#2b2417'):'#41576B';g.beginPath();if(arch){g.moveTo(x,y+b);g.lineTo(x,y+8);g.arc(x+a/2,y+8,a/2,Math.PI,0);g.lineTo(x+a,y+b)}else g.rect(x,y,a,b);g.fill();if(!lit){g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}}});
  const m=new T.MeshStandardMaterial({map:paint(false),emissiveMap:paint(true),emissive:0xffffff,emissiveIntensity:1,roughness:.85});winMats.push(m);return m}
 const box=(g,w,d,h,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,d,h),m);q.position.set(x,y,z+h/2);g.add(q);return q};
 const bld=(g,w,d,h,x,y,z=0,arch=false,base)=>{const a=facade(d,h,arch,base),b=facade(w,h,arch,base);/* نلف خامة الجوانب لأن z هو الفوق */
  [[w,0,-d/2,0,b],[w,0,d/2,Math.PI,b],[d,w/2,0,Math.PI/2,a],[d,-w/2,0,-Math.PI/2,a]].forEach(([L,px,py,r,m])=>{const p=new T.Mesh(new T.PlaneGeometry(L,h),m);p.rotation.set(Math.PI/2,r,0,'YXZ');const o=new T.Group();p.rotation.set(Math.PI/2,0,0);o.add(p);o.rotation.z=r;o.position.set(x+px,y+py,z+h/2);g.add(o)});
  box(g,w+.5,d+.5,.7,x,y,z+h,mat.roof)};
 const cyl=(g,r0,r1,h,x,y,z,m,n=20)=>{const q=new T.Mesh(new T.CylinderGeometry(r1,r0,h,n),m);q.rotation.x=Math.PI/2;q.position.set(x,y,z+h/2);g.add(q);return q};
 const dome=(g,r,x,y,z,m=mat.dome)=>{const q=new T.Mesh(new T.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2),m);q.rotation.x=Math.PI/2;q.scale.y=1.12;q.position.set(x,y,z);g.add(q);cyl(g,.16,.05,r*.45,x,y,z+r*1.1,mat.dome,8)};
 const glow=(g,x,y,z,s,c=0xffb765,o=.8)=>{const q=new T.Sprite(new T.SpriteMaterial({map:spot,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));q.position.set(x,y,z);q.scale.setScalar(s);q.userData.o=o;glows.push(q);g.add(q)};
 /* أشجار ونخيل بالتكرار (خفيفة على الجوال) */
 const trees=[],palms=[];
 function flushTrees(){const D=new T.Object3D(),mk=(geo,m,list,f)=>{const I=new T.InstancedMesh(geo,m,list.length);list.forEach((t,i)=>{D.rotation.set(0,0,0);D.scale.setScalar(1);f(D,t);D.updateMatrix();I.setMatrixAt(i,D.matrix)});I.frustumCulled=false;facG.add(I)};
  const up=g=>g.rotateX(Math.PI/2);
  if(trees.length){mk(up(new T.CylinderGeometry(.18,.28,2.4,6)),mat.trunk,trees,(D,t)=>D.position.set(t[0],t[1],1.2));mk(new T.IcosahedronGeometry(2.1,1),mat.leaf,trees,(D,t)=>{D.position.set(t[0],t[1],3.6*t[2]);D.scale.set(t[2],t[2],t[2]*1.05);D.rotation.z=t[0]})}
  if(palms.length){mk(up(new T.CylinderGeometry(.2,.34,7.5,7)),mat.trunk,palms,(D,t)=>D.position.set(t[0],t[1],3.75));
   const v=[];for(let i=0;i<11;i++){const a=i/11*Math.PI*2,c=Math.cos(a),s=Math.sin(a),n=[-s*.42,c*.42];const p=[[0,0],[1.3,.75],[2.6,.45],[3.6,-.7]].map(([r,h])=>[c*r,s*r,7.5+h]);for(let j=0;j<3;j++){const A=p[j],B=p[j+1],k0=j?1:.4,k1=j===2?.1:1;v.push(A[0]+n[0]*k0,A[1]+n[1]*k0,A[2],A[0]-n[0]*k0,A[1]-n[1]*k0,A[2],B[0]+n[0]*k1,B[1]+n[1]*k1,B[2],A[0]-n[0]*k0,A[1]-n[1]*k0,A[2],B[0]-n[0]*k1,B[1]-n[1]*k1,B[2],B[0]+n[0]*k1,B[1]+n[1]*k1,B[2])}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();mk(g,mat.palm,palms,(D,t)=>{D.position.set(t[0],t[1],0);D.rotation.z=t[0]*3})}}
 /* إطار القطعة: مركزها واتجاهها ومقاسها */
 function frame(o){const p=o.p.map(xy);let b=0,bi=0;p.forEach((a,i)=>{const q=p[(i+1)%p.length],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l>b){b=l;bi=i}});const q=p[(bi+1)%p.length],a=Math.atan2(q[1]-p[bi][1],q[0]-p[bi][0]),c=Math.cos(a),s=Math.sin(a);
  const ctr=xy(o.c),L=p.map(v=>{const x=v[0]-ctr[0],y=v[1]-ctr[1];return[x*c+y*s,-x*s+y*c]});
  const inside=(x,y)=>{let r=false;for(let i=0,j=L.length-1;i<L.length;j=i++)if((L[i][1]>y)!==(L[j][1]>y)&&x<(L[j][0]-L[i][0])*(y-L[i][1])/(L[j][1]-L[i][1])+L[i][0])r=!r;return r};
  const edge=(x,y)=>{let m=1e9;L.forEach((A,i)=>{const B=L[(i+1)%L.length],l=Math.hypot(B[0]-A[0],B[1]-A[1]);m=Math.min(m,Math.abs((B[0]-A[0])*(y-A[1])-(B[1]-A[1])*(x-A[0]))/l)});return m};
  /* أكبر مستطيل متمركز داخل القطعة */
  let w=0,d=0;const r=L.reduce((m,v)=>[Math.max(m[0],Math.abs(v[0])),Math.max(m[1],Math.abs(v[1]))],[0,0]);for(let k=1;k>.2;k-=.02){const W=r[0]*k,Dd=r[1]*k;if([[W,Dd],[-W,Dd],[W,-Dd],[-W,-Dd],[W,0],[0,Dd],[-W,0],[0,-Dd]].every(v=>inside(...v))){w=W*2;d=Dd*2;break}}
  return{p,ctr,a,L,inside,edge,w,d,world:(x,y)=>[ctr[0]+x*c-y*s,ctr[1]+x*s+y*c]}}
 const shape=L=>new T.Shape(L.map(v=>new T.Vector2(v[0],v[1])));
 const slab=(g,L,m,h=.25,k=1)=>{const q=new T.Mesh(new T.ExtrudeGeometry(shape(L.map(v=>[v[0]*k,v[1]*k])),{depth:h,bevelEnabled:false}),m);g.add(q)};
 const plant=(F,n,gap,arr,avoid)=>{let s=Math.abs(Math.round(F.ctr[0]*7))+3,i=0,put=[];const rnd=()=>(s=(s*16807)%2147483647)/2147483647;while(put.length<n&&i++<n*30){const x=(rnd()-.5)*F.w*1.1,y=(rnd()-.5)*F.d*1.1;if(!F.inside(x,y)||F.edge(x,y)<3.6||avoid&&avoid(x,y)||put.some(q=>Math.hypot(q[0]-x,q[1]-y)<gap))continue;put.push([x,y]);arr.push([...F.world(x,y),.8+rnd()*.5])}};
 /* ===== نظام المرافق: لإضافة نوع جديد أضف دالة هنا بنفس الاسم المختصر ===== */
 const FAC={
  mq(g,F){slab(g,F.L,mat.pave,.2,.97);const w=Math.min(F.w*.52,34),d=Math.min(F.d*.56,30),h=8;bld(g,w,d,h,0,0,.2,true);
   box(g,w*.42,w*.42,2.4,0,0,h+.9,mat.wall);dome(g,w*.21,0,0,h+3.3);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>dome(g,w*.075,a*w*.38,b*d*.38,h+.9));
   const mx=w/2+3.4,my=d/2-1;cyl(g,2,1.8,16,mx,my,.2,mat.wall,8);cyl(g,2.7,2.7,1,mx,my,16.2,mat.stone,16);cyl(g,1.35,1.2,9,mx,my,17.2,mat.wall,12);cyl(g,1.9,1.9,.8,mx,my,26.2,mat.stone,16);cyl(g,.95,.85,3.4,mx,my,27,mat.wall,10);dome(g,1.25,mx,my,30.4);
   glow(g,mx,my,27.5,11,0x8dffb0,.75);glow(g,0,-d/2-2,3,26,0xffb765,.6);glow(g,0,0,h+8,24,0xffd08a,.4);plant(F,10,7,palms,(x,y)=>Math.abs(x)<w/2+6&&Math.abs(y)<d/2+3)},
  ed(g,F){slab(g,F.L,mat.pave,.2,.98);const w=Math.min(F.w*.72,96),d=Math.min(F.d*.7,84),t=Math.min(15,d*.25),h=11.4;bld(g,w,t,h,0,d/2-t/2,.2);bld(g,t,d-t,h,-w/2+t/2,-t/2,.2);bld(g,t,d-t,h,w/2-t/2,-t/2,.2);bld(g,t*.9,t*.5,14,0,d/2-t-t*.2,.2,false,'#C9B288');
   const cw=w-2*t-9,cd=Math.min(cw*.55,d-t-10);if(cw>10&&cd>8){box(g,cw,cd,.12,0,-t/2-2,.22,mat.court);[[cw*.94,.25,0,cd*.46],[cw*.94,.25,0,-cd*.46],[.25,cd*.92,cw*.47,0],[.25,cd*.92,-cw*.47,0],[.25,cd*.92,0,0]].forEach(([a,b,x,y])=>box(g,a,b,.05,x,-t/2-2+y,.35,mat.line))}
   glow(g,0,-t/2,5,w*.7,0xffb765,.35);plant(F,22,7,trees,(x,y)=>Math.abs(x)<w/2+3&&Math.abs(y)<d/2+3)},
  mu(g,F){slab(g,F.L,mat.pave,.2,.98);const w=Math.min(F.w*.62,62),d=Math.min(F.d*.48,38);bld(g,w,d,9,0,0,.2);bld(g,w*.42,d*.8,17,0,0,9.9,false,'#DCCFB6');for(let i=-3;i<=3;i++)cyl(g,.8,.8,8.6,i*w*.1,-d/2-4,.2,mat.stone,12);box(g,w*.74,6,.9,0,-d/2-3,8.8,mat.roof);
   cyl(g,.18,.14,13,w*.42,-d/2-9,.2,mat.slate,8);box(g,4.4,.1,2.6,w*.42+2.3,-d/2-9,10.2,M(0x2E7D4F));glow(g,0,-d/2-5,4,w*.6,0xffb765,.6);plant(F,18,8,palms,(x,y)=>Math.abs(x)<w/2+5&&y>-d/2-11&&y<d/2+4)},
  pk(g,F){slab(g,F.L,mat.lawn,.22,.97);const r=Math.min(F.w,F.d);const cr=r*.16;[F.a?0:0,1].forEach(k=>box(g,k?3.2:F.w*.93,k?F.d*.93:3.2,.08,0,0,.2,mat.path));cyl(g,cr+2.4,cr+2.4,.14,0,0,.2,mat.path,40);cyl(g,cr*.75,cr*.75,.7,0,0,.3,mat.stone,32);cyl(g,cr*.66,cr*.66,.12,0,0,.95,mat.water,32);cyl(g,.35,.2,2.6,0,0,1,mat.stone,10);
   glow(g,0,0,2.5,cr*4.5,0x7fe6ff,.6);[[-.3,.3],[.3,.3],[-.3,-.3],[.3,-.3]].forEach(([a,b])=>glow(g,F.w*a,F.d*b,3.5,15,0xffc27a,.55));const av=(x,y)=>Math.hypot(x,y)<cr+4||Math.abs(x)<3.4||Math.abs(y)<3.4;plant(F,46,5.2,trees,av);plant(F,14,8,palms,av)},
  _(g,F){slab(g,F.L,mat.pave,.2,.98);bld(g,F.w*.5,F.d*.5,8,0,0,.2)}};
 const facG=new T.Group();scene.add(facG);
 plots.filter(o=>o.f).forEach(o=>{const F=frame(o),g=new T.Group();g.position.set(F.ctr[0],F.ctr[1],0);g.rotation.z=F.a;(FAC[o.t]||FAC._)(g,F);facG.add(g)});flushTrees();
 /* إنارة الشوارع: نقاط ضوء على رصيف القطع */
 {const v=[];plots.forEach(o=>{const p=o.p.map(xy);p.forEach((a,i)=>{if(!o.s[i]||!o.s[i][3]||o.s[i][3]<12)return;const b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/34));for(let k=0;k<n;k++){const t=(k+.5)/n;v.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,1.2)}})});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:1},px:{value:1}},vertexShader:'uniform float px;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(px*15./gl_Position.w,3.,110.);}',fragmentShader:'uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vec3(1.,.70,.34)*a*k,a*k);}'});
  const P=new T.Points(g,m);P.frustumCulled=false;P.userData.m=m;scene.add(P);scene.userData.lamps=P}
 /* ===== شعاع الأرض ===== */
 const fat=(pts,c,w,o=1,dash)=>{const g=new LineSegmentsGeometry();g.setPositions(pts);const m=new LineMaterial({color:c,linewidth:w,transparent:true,opacity:o,depthWrite:false,dashed:!!dash,dashSize:dash||1,gapSize:dash?dash*.7:1});m.resolution.set(...size);lineMats.push(m);const l=new LineSegments2(g,m);if(dash)l.computeLineDistances();l.frustumCulled=false;l.userData.o=o;return l};
 const loop=(L,k,z)=>{const v=[];L.forEach((a,i)=>{const b=L[(i+1)%L.length];v.push(a[0]*k,a[1]*k,z,b[0]*k,b[1]*k,z)});return v};
 const V=`varying vec3 p;varying vec2 u;void main(){p=position;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const sh=(f,un)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},g:{value:0},a:{value:1},...un},vertexShader:V,fragmentShader:'varying vec3 p;varying vec2 u;uniform float t,g,a;'+f});
 /* ستارة رأسية حول مضلع */
 const curtain=(L,k,h,m)=>{const v=[],uv=[];L.forEach((a,i)=>{const b=L[(i+1)%L.length],A=[a[0]*k,a[1]*k],B=[b[0]*k,b[1]*k];v.push(A[0],A[1],0,B[0],B[1],0,B[0],B[1],h,A[0],A[1],0,B[0],B[1],h,A[0],A[1],h);uv.push(0,0,1,0,1,1,0,0,1,1,0,1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const q=new T.Mesh(g,m);q.frustumCulled=false;return q};
 /* مبنى ذهبي شفاف فوق الأرض المختارة، تصوّر فقط */
 function villa(w,d,com){const g=new T.Group(),e=[],fm=new T.MeshBasicMaterial({color:0x5a3a14,transparent:true,opacity:.5,depthWrite:true,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2}),h=com?4.4:3.7;
  const B=(W,Dd,H,x,y,z,nx,ny)=>{const x0=x-W/2,x1=x+W/2,y0=y-Dd/2,y1=y+Dd/2,z1=z+H,s=(a,b,c,d2,e2,f)=>e.push(a,b,c,d2,e2,f);for(const zz of[z,z1]){s(x0,y0,zz,x1,y0,zz);s(x1,y0,zz,x1,y1,zz);s(x1,y1,zz,x0,y1,zz);s(x0,y1,zz,x0,y0,zz)}[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(q=>s(q[0],q[1],z,q[0],q[1],z1));
   /* نوافذ */for(let i=0;i<nx;i++){const a=x0+W*(i+.22)/nx,b=x0+W*(i+.78)/nx;for(const yy of[y0,y1]){const zA=z+H*.2,zB=z+H*.82;s(a,yy,zA,b,yy,zA);s(b,yy,zA,b,yy,zB);s(b,yy,zB,a,yy,zB);s(a,yy,zB,a,yy,zA);s((a+b)/2,yy,zA,(a+b)/2,yy,zB)}}for(let i=0;i<ny;i++){const a=y0+Dd*(i+.22)/ny,b=y0+Dd*(i+.78)/ny;for(const xx of[x0,x1]){const zA=z+H*.2,zB=z+H*.82;s(xx,a,zA,xx,b,zA);s(xx,b,zA,xx,b,zB);s(xx,b,zB,xx,a,zB);s(xx,a,zB,xx,a,zA)}}
   const q=new T.Mesh(new T.BoxGeometry(W,Dd,H),fm);q.position.set(x,y,z+H/2);q.renderOrder=1;g.add(q)};
  const n=Math.max(2,Math.round(w/5)),m=Math.max(2,Math.round(d/5));B(w,d,h,0,0,.4,n,m);B(w*1.06,d*1.06,.35,0,0,h+.4,0,0);B(w*.86,d*.84,h,w*.05,d*.04,h+.75,n,m);B(w*.9,d*.88,.3,w*.05,d*.04,2*h+.75,0,0);if(com)B(w*.8,d*.78,h,w*.05,d*.04,2*h+1.05,n,m);const tp=(com?3:2)*h+1.05;B(w*.4,d*.42,h*.8,-w*.12,d*.1,tp,2,2);
  const l=fat(e,0xFFCF7D,1.7,1);l.renderOrder=2;g.add(l);g.userData={line:l,fm,top:tp+h*.8};return g}
 let beam=null,old=[];const beamG=new T.Group();scene.add(beamG);
 function makeBeam(o){const F=frame(o),big=Math.min(Math.max(F.w,F.d),130),side=Math.min(F.w,F.d),H=Math.max(95,Math.min(230,big*2.6)),g=new T.Group();g.position.set(F.ctr[0],F.ctr[1],.35);g.rotation.z=F.a;const u=[],add=(q)=>(g.add(q),q);
  /* وهج ذهبي على الأرض يخفت للوسط */
  const flo=sh('uniform vec2 s;void main(){float r=length(p.xy/s);float f=.16+.40*exp(-r*r*5.);gl_FragColor=vec4(vec3(1.,.70,.28)*f*g*a,1.);}',{s:{value:new T.Vector2(F.w*.6,F.d*.6)}});const fl=add(new T.Mesh(new T.ShapeGeometry(shape(F.L.map(v=>[v[0]*.985,v[1]*.985]))),flo));u.push(flo);
  /* سور ضوئي منخفض على الحد من جوّا */
  const wall=sh(`void main(){float h=p.z/${(side*.16).toFixed(1)};float f=pow(max(0.,1.-h),2.4)*smoothstep(0.,.02,g);gl_FragColor=vec4(vec3(1.,.74,.32)*f*.75*g*a,1.);}`,{});add(curtain(F.L,.985,side*.16,wall));u.push(wall);
  const ln=[add(fat(loop(F.L,.985,.1),0xFFD58A,3.4)),add(fat(loop(F.L,.86,.15),0xFFF0CF,1.5,.9,1.6))];
  /* العمود السماوي */
  const cw=Math.min(F.w*.3,26),cd=Math.min(F.d*.3,26),sq=[[-cw/2,-cd/2],[cw/2,-cd/2],[cw/2,cd/2],[-cw/2,cd/2]];
  let base=1,v=null;if(!o.f){const vw=Math.min(F.w*.56,46),vd=Math.min(F.d*.56,40);v=villa(vw,vd,o.t==='g');add(v);base=v.userData.top;ln.push(v.userData.line)}else base=o.t==='pk'?3:o.t==='mq'?20:16;
  const cur=sh(`uniform float h;void main(){float z=p.z/h;float top=smoothstep(g,g-.25,z);float st=.62+.38*sin(u.x*44.+t*.7);float sc=.86+.14*sin(p.z*.9-t*7.);float f=pow(1.-z,1.5)*top*st*sc;gl_FragColor=vec4(vec3(.20,.72,1.)*f*.42*a,1.);}`,{h:{value:H}});
  [1,.62].forEach(k=>{const c=add(curtain(sq,k,H,cur));c.position.z=base});u.push(cur);
  const rays=sh(`uniform float h;void main(){float z=p.z/h;float top=smoothstep(g,g-.2,z);float x=abs(u.x-.5)*2.;float f=pow(1.-x,3.)*pow(1.-z,1.1)*top;gl_FragColor=vec4(vec3(.55,.92,1.)*f*.95*a,1.);}`,{h:{value:H*1.12}});u.push(rays);
  const rp=(x,y,w)=>[0,Math.PI/2].forEach(r=>{const q=new T.PlaneGeometry(w,H*1.12);q.rotateX(Math.PI/2);q.translate(0,0,H*.56);const m=new T.Mesh(q,rays);m.rotation.z=r;m.position.set(x,y,base);m.frustumCulled=false;add(m)});rp(0,0,1.5);[[-.4,-.4],[.4,-.4],[.4,.4],[-.4,.4],[-.15,.32],[.2,-.3]].forEach(q=>rp(q[0]*cw,q[1]*cd,.55));
  /* ذرات تصعد */
  const N=340,pp=new Float32Array(N*3),ph=new Float32Array(N);for(let i=0;i<N;i++){const r=Math.sqrt(Math.random())*.62;const an=Math.random()*6.283;pp[i*3]=Math.cos(an)*r*cw;pp[i*3+1]=Math.sin(an)*r*cd;pp[i*3+2]=0;ph[i]=Math.random()}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('ph',new T.BufferAttribute(ph,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},g:{value:0},a:{value:1},h:{value:H},px:{value:1}},vertexShader:'attribute float ph;uniform float t,h,px,g;varying float f;void main(){float z=fract(ph+t*(.05+.07*fract(ph*17.)));vec3 q=position;q.xy*=1.+.5*z;q.x+=sin(t*.8+ph*40.)*.6;q.z=z*h*g;f=(1.-z)*smoothstep(0.,.06,z)*(.55+.45*sin(t*5.+ph*90.));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);gl_PointSize=clamp(px*(.5+.9*fract(ph*31.))/gl_Position.w,1.6,14.);}',fragmentShader:'uniform float a;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),1.6)*f*a;gl_FragColor=vec4(vec3(.62,.94,1.)*k*1.5,1.);}'});
  const pt=add(new T.Points(pg,pm));pt.position.z=base;pt.frustumCulled=false;u.push(pm);
  /* حلقات تنتشر على الأرض ومصدر الضوء */
  const rg=sh('uniform float r;void main(){float d=length(p.xy)/r;float w=0.;for(int i=0;i<3;i++){float k=fract(t*.28+float(i)/3.);w+=smoothstep(.022,0.,abs(d-k))*(1.-k);}gl_FragColor=vec4(vec3(1.,.82,.5)*w*.9*g*a,1.);}',{r:{value:side*.47}});const ring=add(new T.Mesh(new T.CircleGeometry(side*.47,64),rg));ring.position.z=.2;u.push(rg);
  const src=new T.Sprite(new T.SpriteMaterial({map:spot,color:CYAN,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));src.position.z=base+.6;src.userData.s=Math.max(9,cw*1.5);add(src);
  [cur,rays,pm].forEach(m=>g.traverse(q=>{if(q.material===m)q.renderOrder=3}));beamG.add(g);return{g,u,ln,v,src,t0:performance.now(),out:0,n:o.n}}
 function drop(b){beamG.remove(b.g);b.g.traverse(q=>{q.geometry&&q.type!=='Sprite'&&q.geometry.dispose();q.material&&q.material.dispose();const i=lineMats.indexOf(q.material);i>=0&&lineMats.splice(i,1)})}
 function stepBeam(b,now){const t=(now-b.t0)/1000,k=ease(t/1.5),a=b.out?1-Math.min(1,(now-b.out)/650):1;b.u.forEach(m=>{m.uniforms.t.value=t;m.uniforms.a.value=a;m.uniforms.g.value=m.uniforms.h?ease((t-.45)/1.5)*1.25:k;if(m.uniforms.px)m.uniforms.px.value=pxm});
  b.ln.forEach((l,i)=>{l.material.opacity=l.userData.o*a*(i<2?k:1)});b.ln[1].material.dashOffset=-t*1.3;if(b.v){const s=ease((t-.25)/1.1);b.v.scale.set(1,1,Math.max(.001,s));b.v.userData.fm.opacity=.5*a*s}
  const p=1+.12*Math.sin(t*3);b.src.scale.setScalar(b.src.userData.s*p*ease((t-.4)/.8)+.001);b.src.material.opacity=a;return b.out&&a<=0}
 /* ===== دبابيس العروض والمباع: ارتداد ونبض وحلقات ===== */
 const pins=[],pinG=new T.Group();scene.add(pinG);
 function pin(o,c){const F=frame(o),g=new T.Group(),s=Math.max(9,Math.min(20,Math.min(F.w,F.d)*.5));g.position.set(F.ctr[0],F.ctr[1],.5);
  const sp=new T.Shape();sp.moveTo(0,0);sp.bezierCurveTo(-.12,.42,-.5,.72,-.5,1.12);sp.absarc(0,1.12,.5,Math.PI,0,true);sp.bezierCurveTo(.5,.72,.12,.42,0,0);const ho=new T.Path();ho.absarc(0,1.13,.22,0,Math.PI*2);sp.holes.push(ho);
  const ge=new T.ExtrudeGeometry(sp,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:4,curveSegments:24});ge.translate(0,0,-.08);ge.rotateX(Math.PI/2);
  const b=new T.Mesh(ge,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.25,metalness:.25}));b.scale.setScalar(s);g.add(b);
  const rm=sh('uniform vec3 c;uniform float r;void main(){float d=length(p.xy)/r;float w=0.;for(int i=0;i<3;i++){float k=fract(t*.4+float(i)/3.);w+=smoothstep(.03,0.,abs(d-k))*(1.-k);}gl_FragColor=vec4(c*w*1.3,1.);}',{c:{value:new T.Color(c)},r:{value:s*.95}});const q=new T.Mesh(new T.CircleGeometry(s*.95,48),rm);g.add(q);pinG.add(g);pins.push({g,b,rm,n:o.n,o,x:F.ctr[0]})}
 function setPins(list){pins.splice(0).forEach(p=>pinG.remove(p.g));list.forEach(([o,c])=>pin(o,c))}
 let pxm=1;const mtx=new T.Matrix4(),L0=new T.Matrix4().makeTranslation(O.x,O.y,0).scale(new T.Vector3(S,-S,S));
 const api={
  layer:{id:'t3',type:'custom',renderingMode:'3d',
   onAdd(m,gl){map=m;R=new T.WebGLRenderer({canvas:m.getCanvas(),context:gl,antialias:true});R.autoClear=false;R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;api.setNight(night)},
   render(gl,a){const now=performance.now(),m=a&&a.defaultProjectionData?a.defaultProjectionData.mainMatrix:a;cam.projectionMatrix.fromArray(m).multiply(L0);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    size=[gl.drawingBufferWidth,gl.drawingBufferHeight];pxm=size[1]*1.35;const dp=size[0]/map.getContainer().clientWidth;const z=map.getZoom(),lw=Math.min(1.25,Math.max(.32,.32+(z-16.6)*.36));lineMats.forEach(l=>{l.resolution.set(size[0]/dp,size[1]/dp);l.linewidth=(l.userData.w||(l.userData.w=l.linewidth))*lw});
    const lp=scene.userData.lamps;lp.userData.m.uniforms.px.value=pxm;
    if(beam)stepBeam(beam,now);old=old.filter(b=>{if(stepBeam(b,now)){drop(b);return false}return true});
    const br=map.getBearing()*Math.PI/180;pins.forEach((p,i)=>{const t=now/1000+i*.7;p.rm.uniforms.t.value=t;p.b.position.z=Math.abs(Math.sin(t*2.1))*p.b.scale.x*.16;p.b.rotation.z=-br;p.g.visible=!(beam&&beam.n===p.n)});
    R.resetState();R.render(scene,cam);if(beam||old.length||(pins.length&&api.pinsInView()))map.triggerRepaint()}},
  pinsInView(){const b=map.getBounds();return map.getZoom()>15.2&&pins.some(p=>b.contains(p.o.c))},
  select(o){if(beam){beam.out=performance.now();old.push(beam)}beam=o?makeBeam(o):null;map&&map.triggerRepaint()},
  setPins,frame,
  setNight(v){night=v;hemi.intensity=v?1.15:1.9;hemi.color.set(v?0xb4c2dc:0xffffff);sun.intensity=v?.9:2.1;sun.color.set(v?0xaec6ee:0xfff2dc);winMats.forEach(m=>m.emissiveIntensity=v?1.25:0);glows.forEach(g=>g.visible=v);if(scene.userData.lamps)scene.userData.lamps.visible=v;map&&map.triggerRepaint()},
  showFac(v){facG.visible=v;map&&map.triggerRepaint()}
 };return api}
