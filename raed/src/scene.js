/* طبقة ثلاثية الأبعاد فوق خريطة صفوة الهدا: المرافق، الشعاع، الدبابيس، الإنارة.
   كل المقاسات بالمتر: x شرق، y شمال، z فوق. البناء: npx esbuild scene.js --bundle --minify --format=iife --global-name=Hada3D */
import * as T from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {mergeVertices,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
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
 /* الضوء يكتب شفافيته بقدر لمعته، عشان ما يطلع أسود فوق السما */
 const LB={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor},LA='gl_FragColor.a=clamp(max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)),0.,1.);}';
 const sh=(f,un)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...LB,uniforms:{t:{value:0},g:{value:0},a:{value:1},...un},vertexShader:V,fragmentShader:'varying vec3 p;varying vec2 u;uniform float t,g,a;'+f.trim().replace(/}$/,LA)});
 /* ستارة رأسية حول مضلع */
 const curtain=(L,k,h,m)=>{const v=[],uv=[];L.forEach((a,i)=>{const b=L[(i+1)%L.length],A=[a[0]*k,a[1]*k],B=[b[0]*k,b[1]*k];v.push(A[0],A[1],0,B[0],B[1],0,B[0],B[1],h,A[0],A[1],0,B[0],B[1],h,A[0],A[1],h);uv.push(0,0,1,0,1,1,0,0,1,1,0,1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const q=new T.Mesh(g,m);q.frustumCulled=false;return q};
 /* نقش المشربية: نجوم ثمانية مفرغة */
 const mash=canvas(192,384,(g,W,H)=>{g.fillStyle='rgba(120,72,22,.55)';g.fillRect(0,0,W,H);g.strokeStyle='#FFE0A0';g.lineWidth=2.6;const c=48;for(let y=0;y<=H;y+=c)for(let x=0;x<=W;x+=c){for(const a of[0,Math.PI/4]){g.save();g.translate(x,y);g.rotate(a);g.strokeRect(-15,-15,30,30);g.restore()}g.beginPath();g.arc(x+c/2,y+c/2,9,0,7);g.stroke();g.beginPath();g.moveTo(x+c/2-9,y+c/2);g.lineTo(x+15,y);g.moveTo(x+c/2,y+c/2-9);g.lineTo(x,y+15);g.stroke()}g.lineWidth=9;g.strokeRect(2,2,W-4,H-4)});mash.anisotropy=8;
 /* ===== المبنى الزجاجي بخطوط ذهبية (تصوّر) ===== الواجهة على اتجاه -y */
 function building(W,D,com,tint){const g=new T.Group(),e=[],mats=[],h=com?4.6:3.9;
  const glass=new T.MeshBasicMaterial({color:new T.Color(tint).multiplyScalar(.20).add(new T.Color(0x0a0f18)),transparent:true,opacity:.62,depthWrite:true,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});glass.userData={o:.62};
  const slabM=new T.MeshBasicMaterial({color:0x2a2018,transparent:true,opacity:.7,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});slabM.userData={o:.7};
  const warm=new T.MeshBasicMaterial({color:0xFFB95A,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});warm.userData={o:.42};
  const pan=new T.MeshBasicMaterial({map:mash,transparent:true,opacity:1,side:T.DoubleSide,color:0xFFDFA6});pan.userData={o:1};mats.push(glass,slabM,warm,pan);
  const ln=(a,b)=>e.push(...a,...b);
  const bx=(x0,x1,y0,y1,z0,z1,m=glass)=>{x0*=W;x1*=W;y0*=D;y1*=D;const q=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);q.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);q.renderOrder=1;g.add(q);
   for(const z of[z0,z1]){ln([x0,y0,z],[x1,y0,z]);ln([x1,y0,z],[x1,y1,z]);ln([x1,y1,z],[x0,y1,z]);ln([x0,y1,z],[x0,y0,z])}[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(v=>ln([...v,z0],[...v,z1]))};
  /* نقطة على واجهة: f أمام، k خلف، l يسار، r يمين */
  const pt=(s,c,u,z)=>s==='f'?[u*W,c*D-.06,z]:s==='k'?[u*W,c*D+.06,z]:s==='l'?[c*W-.06,u*D,z]:[c*W+.06,u*D,z];
  const glz=(s,c,u0,u1,z0,z1,n,bar)=>{const R=(a,b,p,q)=>{ln(pt(s,c,a,p),pt(s,c,b,p));ln(pt(s,c,b,p),pt(s,c,b,q));ln(pt(s,c,b,q),pt(s,c,a,q));ln(pt(s,c,a,q),pt(s,c,a,p))};R(u0,u1,z0,z1);for(let i=1;i<n;i++){const u=u0+(u1-u0)*i/n;ln(pt(s,c,u,z0),pt(s,c,u,z1))}if(bar)ln(pt(s,c,u0,z0+(z1-z0)*bar),pt(s,c,u1,z0+(z1-z0)*bar))};
  const quad=(s,c,u0,u1,z0,z1,m,rep)=>{const a=pt(s,c,u0,z0),b=pt(s,c,u1,z0),k=pt(s,c,u1,z1),d=pt(s,c,u0,z1),o=s==='f'?[0,-.12,0]:s==='k'?[0,.12,0]:s==='l'?[-.12,0,0]:[.12,0,0],G=new T.BufferGeometry();const v=[a,b,k,a,k,d].flatMap(q=>q.map((t,i)=>t+(m===pan?o[i]:0)));G.setAttribute('position',new T.Float32BufferAttribute(v,3));const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ru=rep?Math.max(.5,Math.round(L/1.6*2)/2):1;G.setAttribute('uv',new T.Float32BufferAttribute([0,0,ru,0,ru,1,0,0,ru,1,0,1],2));const q=new T.Mesh(G,m);q.renderOrder=m===pan?2:1.5;g.add(q);if(m===pan){const w=[a,b,k,d].map(q=>q.map((t,i)=>t+o[i]*1.3));w.forEach((x,i)=>ln(x,w[(i+1)%4]))}};
  const M=(s,c,u0,u1,z0,z1)=>quad(s,c,u0,u1,z0,z1,pan,true),lit=(s,c,u0,u1,z0,z1)=>quad(s,c,u0,u1,z0,z1,warm);
  const rail=(x0,x1,y0,y1,z)=>{[[x0,y0,x1,y0],[x0,y0,x0,y1],[x1,y0,x1,y1]].forEach(([a,b,c,d])=>{const A=[a*W,b*D],B=[c*W,d*D],n=Math.max(1,Math.round(Math.hypot(A[0]-B[0],A[1]-B[1])/2.4));ln([...A,z+1.05],[...B,z+1.05]);for(let i=0;i<=n;i++){const x=A[0]+(B[0]-A[0])*i/n,y=A[1]+(B[1]-A[1])*i/n;ln([x,y,z],[x,y,z+1.05])}})};
  mash.wrapS=mash.wrapT=T.RepeatWrapping;let top;const z0=.45,z1=z0+h,z2=z1+h,z3=z2+h,t=.35;
  bx(-.58,.58,-.62,.56,.05,.25,slabM);bx(-.55,.55,-.58,.54,.25,z0,slabM);
  if(!com){
   /* فيلا: كتل متداخلة وبلكونات */
   bx(-.5,.12,-.30,.5,z0,z1);bx(.12,.5,-.46,.5,z0,z1);
   glz('f',-.30,-.47,-.30,z0+.2,z1-.3,2,.72);glz('f',-.30,-.13,.10,z0,z1-.25,4,.78);lit('f',-.30,-.13,.10,z0,z1-.25);M('f',-.30,-.28,-.16,z0+.1,z1-.2);M('f',-.46,.15,.30,z0+.1,z1-.25);M('f',-.46,.33,.47,z0+.1,z1-.25);
   M('r',.5,-.40,-.22,z0+.1,z1-.25);M('r',.5,-.16,.02,z0+.1,z1-.25);glz('r',.5,.08,.44,z0+.6,z1-.4,4);glz('l',-.5,-.2,.1,z0+.4,z1-.3,3,.7);lit('l',-.5,-.2,.1,z0+.4,z1-.3);M('l',-.5,.18,.40,z0+.1,z1-.2);glz('k',.5,-.42,.42,z0+.7,z1-.5,8);
   bx(-.60,.60,-.60,.54,z1,z1+t,slabM);rail(-.58,.10,-.58,-.30,z1+t);rail(.44,.58,-.52,.3,z1+t);
   const a=z1+t,b=a+h;bx(-.38,.10,-.34,.46,a,b);bx(.10,.44,-.50,.42,a,b);
   glz('f',-.34,-.14,.08,a+.1,b-.2,4,.75);lit('f',-.34,-.14,.08,a+.1,b-.2);M('f',-.34,-.35,-.18,a+.1,b-.15);glz('f',-.50,.24,.42,a+.1,b-.2,4,.7);lit('f',-.50,.24,.42,a+.1,b-.2);
   glz('r',.44,-.45,-.12,a+.1,b-.2,4,.7);lit('r',.44,-.45,-.12,a+.1,b-.2);M('r',.44,-.02,.16,a+.1,b-.15);glz('l',-.38,-.2,.2,a+.4,b-.3,4,.7);M('l',-.38,.26,.42,a+.1,b-.15);glz('k',.46,-.3,.05,a+.6,b-.4,4);
   const c=b+t,d=c+h;bx(-.44,.50,-.54,.48,b,c,slabM);bx(-.34,.06,-.24,.42,c,d);bx(.12,.46,-.44,.30,c,d);
   M('f',-.24,-.31,-.23,c+.1,d-.1);M('f',-.24,-.21,-.13,c+.1,d-.1);glz('f',-.24,-.09,.04,c+.1,d-.2,3,.75);lit('f',-.24,-.09,.04,c+.1,d-.2);glz('f',-.44,.15,.30,c+.1,d-.2,3,.7);lit('f',-.44,.15,.30,c+.1,d-.2);
   quad('f',-.45,.33,.44,c-h*.62,d-.1,pan,true);quad('r',.46,-.40,-.27,c-h*.62,d-.1,pan,true);quad('r',.46,-.02,.12,c-h*.4,d-.1,pan,true);glz('r',.46,-.24,-.06,c+.1,d-.2,3,.7);lit('r',.46,-.24,-.06,c+.1,d-.2);glz('l',-.34,-.18,.36,c+.5,d-.4,5);
   rail(-.44,.10,-.54,-.26,c);bx(-.37,.09,-.27,.45,d,d+.5,slabM);bx(.10,.49,-.47,.33,d,d+.5,slabM);bx(-.24,-.02,-.08,.26,d+.5,d+1.3);top=d+1.3;
  }else{
   /* تجاري: معارض تحت، ومكاتب فوق، وبرج زاوية */
   const n=Math.max(4,Math.round(W/6.4)),m=Math.max(3,Math.round(D/6.4));bx(-.5,.5,-.5,.5,z0,z1+.8);const zz=z1+.8;
   for(let i=0;i<n;i++){const u=-.5+(i+.08)/n,v=-.5+(i+.92)/n;glz('f',-.5,u,v,z0,zz-1.1,3,.74);lit('f',-.5,u,v,z0,zz-1.1);glz('k',.5,u,v,z0+.6,zz-1.1,2)}for(let i=0;i<m;i++){const u=-.5+(i+.08)/m,v=-.5+(i+.92)/m;for(const q of[['r',.5],['l',-.5]]){glz(q[0],q[1],u,v,z0,zz-1.1,3,.74);lit(q[0],q[1],u,v,z0,zz-1.1)}}
   bx(-.56,.56,-.60,.54,zz,zz+t,slabM);let z=zz+t;for(let f=0;f<2;f++){const a=z,b=z+h;bx(-.48,.48,-.47,.47,a,b);for(let i=0;i<n;i++){const u=-.48+.96*(i+.1)/n,v=-.48+.96*(i+.9)/n;if((i+f)%3===1)M('f',-.47,u,v,a+.1,b-.1);else{glz('f',-.47,u,v,a+.5,b-.4,3,.7);(i+f)%2&&lit('f',-.47,u,v,a+.5,b-.4)}glz('k',.47,u,v,a+.6,b-.5,2)}for(let i=0;i<m;i++){const u=-.47+.94*(i+.1)/m,v=-.47+.94*(i+.9)/m;for(const q of[['r',.48],['l',-.48]])if((i+f)%3===1)M(q[0],q[1],u,v,a+.1,b-.1);else{glz(q[0],q[1],u,v,a+.5,b-.4,3,.7);i%2&&lit(q[0],q[1],u,v,a+.5,b-.4)}}bx(-.51,.51,-.50,.50,b,b+t,slabM);z=b+t}
   bx(.16,.46,-.45,-.05,z,z+h);glz('f',-.45,.18,.44,z+.2,z+h-.3,6,.7);lit('f',-.45,.18,.44,z+.2,z+h-.3);M('r',.46,-.4,-.1,z+.1,z+h-.1);bx(.14,.48,-.48,-.03,z+h,z+h+.5,slabM);rail(-.48,.14,-.47,.45,z);top=z+h+.5}
  /* ثلاث طبقات: خطوط خلفية خافتة، خطوط حادة، وتوهج حولها */
  const back=fat(e,0xE9B45C,1.1,.16);back.material.depthTest=false;back.renderOrder=.5;const sharp=fat(e,0xFFD794,1.5,1);sharp.renderOrder=3;const halo=fat(e,0xFFAE45,6,.13);halo.material.blending=T.AdditiveBlending;halo.renderOrder=4;g.add(back,sharp,halo);
  const sp=(x,y,z,s,c,o)=>{const q=new T.Sprite(new T.SpriteMaterial({map:spot,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));q.material.userData={o};mats.push(q.material);q.position.set(x*W,y*D,z);q.scale.setScalar(s);q.renderOrder=5;g.add(q)};
  sp(-.02,-.42,z0+1.2,W*.62,0xFFB55A,.62);sp(0,-.55,1,W*1.1,0xFFA23C,.28);
  g.userData={lines:[back,sharp,halo],mats,top};return g}
 /* ساعة المشهد: عادية في التصفح، ومضبوطة إطار بإطار وقت تصوير الفيديو */
 let CK=null,past=false,facOn=true,calmOn=false;function clk(){return CK===null?performance.now():CK}
 /* تحكم الشعاع: القوة وإضاءة الأرض والارتفاع والعرض، وطريقة الدخول والثبات والخروج */
 const FX={beam:1,floor:1,h:1,w:1,enter:'grow',loop:'steady',exit:'fade'};let DR=null;
 let beams=new Map(),old=[];const beamG=new T.Group();scene.add(beamG);
 /* الشعاع بلون الأرض: فاتح عند الأرض، ويتدرج لونها، ويذوب في السما */
 function makeBeam(o,opt){const F=frame(o),side=Math.min(F.w,F.d),K=opt.multi?.8:1,H=Math.max(58,Math.min(125,side*2.3))*(opt.multi?.7:1)*(opt.big||1),g=new T.Group(),C=new T.Color(opt.color),Li=C.clone().lerp(new T.Color(0xffffff),.55),De=C.clone().multiplyScalar(.62),vec=c=>({value:new T.Vector3(...(c=>[c.r,c.g,c.b])(c.clone().convertLinearToSRGB()))}),un={c:vec(C),li:vec(Li),de:vec(De),inv:{value:0}};
  g.position.set(F.ctr[0],F.ctr[1],.35);g.rotation.z=F.a;const u=[],add=q=>(g.add(q),q),B=!!opt.building,Au=B||!!opt.gold;
  /* الأرضية: لون الأرض عند الحد، وذهبي في الوسط إذا طلع المبنى */
  const flo=sh(`uniform vec2 s;uniform vec3 c;void main(){float r=length(p.xy/s);float k=exp(-r*r*${Au?'2.2':'4.5'});vec3 m=mix(c,vec3(1.,.66,.22),${B?'smoothstep(1.25,.35,r)':Au?'1.':'0.'});gl_FragColor=vec4(m*(${B?'.20+.50':Au?'.22+.34':'.12+.24'}*k)*g*a,1.);}`,{s:{value:new T.Vector2(F.w*.62,F.d*.62)},...un});add(new T.Mesh(new T.ShapeGeometry(shape(F.L.map(v=>[v[0]*.985,v[1]*.985]))),flo));u.push(flo);
  const wh=1.2;const wall=sh(`uniform vec3 c;void main(){float h=p.z/${wh.toFixed(2)};float f=pow(max(0.,1.-h),2.6);gl_FragColor=vec4(c*f*.6*g*a,1.);}`,un);add(curtain(F.L,.985,wh,wall));u.push(wall);
  const EC=Au&&!B?new T.Color(0xF0B24A):C,edge=EC.clone().lerp(new T.Color(0xffffff),.35).getHex(),rim=(k0,k1,c,o,z)=>{const S=shape(F.L.map(v=>[v[0]*k0,v[1]*k0]));S.holes.push(new T.Path(F.L.map(v=>new T.Vector2(v[0]*k1,v[1]*k1)).reverse()));const m=new T.Mesh(new T.ShapeGeometry(S),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.position.z=z;m.userData.o=o;return m},rk=Math.min(.03,.45/side*2),ln=[add(rim(.996,.996-rk,edge,.95,.12)),add(rim(.996,.996-rk*3.2,EC.getHex(),.26,.1)),add(fat(loop(F.L,.87,.15),Au?0xFFE3AE:C.clone().lerp(new T.Color(0xffffff),.6).getHex(),1.5,.95,1.5))];
  /* المبنى */
  let v=null,base=.5,bw=side*.34,bx=0,by=0;if(B){const e=opt.front,q=((e%4)+4)%4,fw=q%2?F.d:F.w,fd=q%2?F.w:F.d,com=o.t==='g';const bW=Math.min(fw*.56,com?40:19),bD=Math.min(fd*.46,com?28:16),off=Math.max(0,fd*.43-bD*.56);v=building(bW,bD,com,opt.color);v.rotation.z=q*Math.PI/2;bx=-Math.sin(q*Math.PI/2)*off;by=Math.cos(q*Math.PI/2)*off;v.position.set(bx,by,0);add(v);base=v.userData.top+.2;bw=Math.min(Math.min(bW,bD)*.62,14)}
  /* عمود نور ناعم: لبّ خفيف وأربع خيوط رفيعة، بدون جدران ولا حواف */
  const beamOn=opt.beam!==false,cw=(B?bw*.8:Math.min(side*.3,10))*(opt.big||1),bb=[];
  if(beamOn){const pl=(x,y,w,k,m,ro)=>{const q=new T.PlaneGeometry(w,H*k);q.rotateX(Math.PI/2);q.translate(0,0,H*k/2);const n=new T.Mesh(q,m);n.position.set(bx+x,by+y,base);n.frustumCulled=false;n.renderOrder=ro;bb.push(n);add(n)};
   const col=sh(`uniform float h,inv;uniform vec3 c,li;void main(){float z=u.y;float x=abs(u.x-.5)*2.;float top=mix(1.-smoothstep(g-.35,g,z),smoothstep(1.-g,1.35-g,z),inv);float f=${(.52*K).toFixed(3)}*exp(-x*x*4.2)*(1.-smoothstep(.75,1.,x))*pow(1.-z,1.35)*top;gl_FragColor=vec4(mix(li,c,smoothstep(0.,.3,z))*f*a,1.);}`,{h:{value:H},...un});u.push(col);pl(0,0,cw*1.7,1,col,6);
   const ray=sh(`uniform float h,inv;uniform vec3 c,li;void main(){float z=u.y;float x=abs(u.x-.5)*2.;float top=mix(1.-smoothstep(g-.25,g,z),smoothstep(1.-g,1.25-g,z),inv);float f=${(.8*K).toFixed(3)}*pow(1.-x,3.)*pow(1.-z,1.5)*top;gl_FragColor=vec4(mix(li,c,min(1.,z*1.6))*f*a,1.);}`,{h:{value:H},...un});u.push(ray);
   [[0,0,.62,1],[-.3,-.2,.3,.55],[.32,.1,.3,.7],[-.14,.3,.26,.42],[.15,-.32,.26,.5]].forEach(q=>pl(q[0]*cw,q[1]*cw,q[2],q[3],ray,7))}
  const N=beamOn?(opt.multi?60:170):0,pp=new Float32Array(N*3),ph=new Float32Array(N);for(let i=0;i<N;i++){const r=Math.pow(Math.random(),.7)*.56,an=Math.random()*6.283;pp[i*3]=Math.cos(an)*r*cw;pp[i*3+1]=Math.sin(an)*r*cw;ph[i]=Math.random()}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('ph',new T.BufferAttribute(ph,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,...LB,uniforms:{t:{value:0},g:{value:0},a:{value:1},h:{value:H},px:{value:1},...un},vertexShader:'attribute float ph;uniform float t,h,px,g;varying float f;varying float zz;void main(){float z=fract(ph+t*(.03+.05*fract(ph*17.)));vec3 q=position;q.xy*=1.+.25*z;q.x+=sin(t*.7+ph*40.)*.35;q.z=z*h*min(g,1.);zz=z;f=pow(1.-z,1.2)*smoothstep(0.,.04,z)*(.5+.5*sin(t*4.+ph*90.));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);gl_PointSize=clamp(px*(.35+1.15*pow(fract(ph*31.),3.))/gl_Position.w,1.5,15.);}',fragmentShader:'uniform float a;uniform vec3 li,c;varying float f,zz;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),1.5)*f*a;gl_FragColor=vec4(mix(li,c,zz)*k*.95,1.);'+LA});
  if(N){const pt=add(new T.Points(pg,pm));pt.position.set(bx,by,base);pt.frustumCulled=false;pt.renderOrder=8;u.push(pm)}
  if(!B&&beamOn){const rr=side*.24,rg=sh('uniform float r;uniform vec3 c,li;void main(){float d=length(p.xy)/r;float w=0.;for(int i=0;i<3;i++){float k=fract(t*.2+float(i)/3.);w+=smoothstep(.02,0.,abs(d-k))*(1.-k);}float an=atan(p.y,p.x);w+=smoothstep(.014,0.,abs(d-.62))*step(.35,fract(an*9.))*.7+smoothstep(.014,0.,abs(d-.96))*step(.35,fract(an*13.))*.6;gl_FragColor=vec4(mix(c,li,.5)*w*.6*g*a,1.);}',{r:{value:rr},...un});const q=add(new T.Mesh(new T.CircleGeometry(rr*1.04,80),rg));q.position.z=.2;u.push(rg)}
  const src=new T.Sprite(new T.SpriteMaterial({map:spot,color:Li,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));src.position.set(bx,by,base+.4);src.userData.s=beamOn?Math.max(4.5,cw*.75)*(opt.multi?.85:1):.001;src.renderOrder=9;add(src);
  /* المبنى: ضوءين يدورون على حدود الأرض بلون ذهبي دافي */
  let run=null;if(B){const P=F.L.map(v=>[v[0]*.992,v[1]*.992]),seg=[];let tot=0;P.forEach((a,i)=>{const c=P[(i+1)%P.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);seg.push([a,c,tot,l]);tot+=l});
   const RC=new T.Color(opt.runColor||0xFFF1C8),sp=[];for(let k=0;k<2;k++)for(let i=0;i<14;i++){const m=new T.Sprite(new T.SpriteMaterial({map:spot,color:RC,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));m.renderOrder=10;m.userData={k,i};add(m);sp.push(m)}
   const core=Math.max(3,Math.min(8,side*.12));run={seg,tot,sp,core}}
  if(opt.bare){ln.forEach(l=>l.visible=false)}beamG.add(g);return{g,u,ln,v,src,bb,un,base,bare:opt.bare,run,pts:N?g.children.find(q=>q.type==='Points'):null,col:C,R:Math.max(34,Math.min(130,side*2.1)),at:[F.ctr[0]+bx*Math.cos(F.a)-by*Math.sin(F.a),F.ctr[1]+bx*Math.sin(F.a)+by*Math.cos(F.a),base],Fa:F.a,t0:clk(),out:0,n:o.n}}
 function drop(b){beamG.remove(b.g);b.g.traverse(q=>{q.geometry&&q.type!=='Sprite'&&q.geometry.dispose();q.material&&q.material.dispose();const i=lineMats.indexOf(q.material);i>=0&&lineMats.splice(i,1)})}
 /* انفجار النور: موجة على الأرض وشرار يتناثر ووميض */
 const boomV='attribute vec3 d;attribute float k;uniform float q,R,px;varying float f;void main(){float e=1.-pow(1.-q,2.6);vec3 p=d*R*(.35+.65*k)*e;p.z=d.z*R*(.3+.7*k)*e-R*.42*q*q*k;p.z=max(p.z,.2);f=pow(1.-q,1.5)*smoothstep(0.,.04,q)*(.55+.45*sin(k*90.+q*34.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(px*(.5+1.5*k*k)/gl_Position.w,1.5,20.);}';
 function boomOf(b){if(b.bm)return b.bm;const N=520,d=new Float32Array(N*3),k=new Float32Array(N);for(let i=0;i<N;i++){const a=Math.random()*6.2832,z=Math.pow(Math.random(),1.4)*.95,r=Math.sqrt(1-z*z);d.set([Math.cos(a)*r,Math.sin(a)*r,z],i*3);k[i]=Math.random()}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));G.setAttribute('d',new T.BufferAttribute(d,3));G.setAttribute('k',new T.BufferAttribute(k,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,...LB,uniforms:{q:{value:0},R:{value:b.R},px:{value:1},c:b.un.c,li:b.un.li},vertexShader:boomV,fragmentShader:'uniform vec3 c,li;varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-r),1.4)*f;gl_FragColor=vec4(mix(c,li,.55)*k*1.6,1.);'+LA});
  const wv=sh('uniform vec3 c,li;uniform float q;void main(){float r=length(p.xy);float e=1.-pow(1.-q,2.2);float o=pow(1.-q,1.6);float w=exp(-pow((r-e)*(9.+14.*(1.-q)),2.))*o;w+=exp(-pow((r-e*.72)*18.,2.))*o*.45;w+=smoothstep(e,e*.2,r)*o*.22;w+=exp(-r*r*26.)*pow(1.-q,3.)*1.5;gl_FragColor=vec4(mix(c,li,.4)*w*smoothstep(1.,.92,r)*a,1.);}',{q:{value:0},c:b.un.c,li:b.un.li});
  const g=new T.Group(),m=new T.Mesh(new T.CircleGeometry(1,96),wv),pt=new T.Points(G,pm),fl=new T.Sprite(new T.SpriteMaterial({map:spot,color:b.col.clone().lerp(new T.Color(0xffffff),.7),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.scale.set(b.R,b.R,1);m.position.z=.4;m.renderOrder=10;pt.frustumCulled=false;pt.renderOrder=11;fl.renderOrder=12;fl.position.z=2;g.add(m,pt,fl);b.g.add(g);
  return b.bm={g,set(q){const on=q>0&&q<1;g.visible=on;if(!on)return;wv.uniforms.q.value=pm.uniforms.q.value=q;wv.uniforms.a.value=1;pm.uniforms.px.value=pxm;const f=Math.pow(1-Math.min(1,q*2.6),2);fl.material.opacity=f*.8;fl.scale.setScalar(b.R*(.5+1.3*f)+.01)}}}
 /* حالة الشعاع في لحظة معينة */
 const EXIT={fade:650,up:1100,boom:1500};
 function phase(b,now){if(DR)return DR;const t=(now-b.t0)/1000,d=b.v?.7:.2,o={g:ease((t-d)/1.7)*1.4,a:1,f:ease(t/1.5),inv:0,boom:-1,v:ease((t-.15)/1.25),s:1,src:ease((t-.4)/.8)};
  if(FX.enter==='sky'){o.inv=1;o.g=ease((t-d)/1.3)*1.4;o.f=ease((t-d-.75)/.9)}else if(FX.enter==='boom'){o.boom=(t-.15)/1.7;o.g=ease((t-.4)/1.3)*1.4}else if(FX.enter==='fade'){o.g=1.4;o.a=ease((t-d)/1.6)}
  if(FX.loop==='pulse')o.a*=.72+.28*Math.sin(t*2.6);
  if(b.out){const q=(now-b.out)/(EXIT[FX.exit]||650);if(FX.exit==='up'){o.inv=1;o.g=1.4*(1-ease(q));o.f*=1-ease(q)}else if(FX.exit==='boom'){o.boom=q;const k=Math.max(0,1-q*3.2);o.a*=k*1.6;o.f*=Math.max(0,1-q*1.6)}else{o.a*=Math.max(0,1-q);o.f*=Math.max(0,1-q)}o.src*=Math.max(0,1-q*1.5);o.v*=FX.exit==='fade'?1:Math.max(0,1-q);o.done=q>=1}return o}
 function stepBeam(b,now){const t=(now-b.t0)/1000,o=phase(b,now),bare=b.bare?0:1;b.un.inv.value=o.inv;b.u.forEach(m=>{const U=m.uniforms,hi=!!U.h;U.t.value=t;U.a.value=hi?o.a*FX.beam:bare*FX.floor;U.g.value=hi?o.g:o.f;if(U.px)U.px.value=pxm});
  b.ln.forEach(l=>{l.material.opacity=Math.min(1,l.userData.o*o.f*Math.min(1,FX.floor))});b.ln[2].material.dashOffset=-t*1.1;
  const fade=b.out&&FX.exit==='fade'?o.a:1;if(b.v){const U=b.v.userData;b.v.scale.set(1,1,Math.max(.001,o.v));U.lines.forEach(l=>l.material.opacity=l.userData.o*fade);U.mats.forEach(m=>m.opacity=m.userData.o*fade*o.v)}
  const z=b.v?.5+(b.base-.5)*o.v:b.base,p=1+.12*Math.sin(t*3),br=map.getBearing()*Math.PI/180;b.src.position.z=z+.4;b.src.scale.setScalar(b.src.userData.s*p*o.src*o.s*Math.sqrt(FX.w)+.001);b.src.material.opacity=Math.min(1,o.a*.7*FX.beam);
  b.bb.forEach(m=>{m.rotation.z=-br-b.Fa;m.position.z=z;m.scale.set(FX.w*o.s,1,FX.h*o.s)});if(b.pts){b.pts.position.z=z;b.pts.scale.set(FX.w,FX.w,FX.h)}
  if(b.run){const R=b.run,sp=.11,at=d=>{d=((d%R.tot)+R.tot)%R.tot;for(const q of R.seg)if(d<=q[2]+q[3]){const f=(d-q[2])/q[3];return[q[0][0]+(q[1][0]-q[0][0])*f,q[0][1]+(q[1][1]-q[0][1])*f]}return R.seg[0][0]};
   R.sp.forEach(m=>{const {k,i}=m.userData,h=(t*sp+k*.5)%1,p=at(h*R.tot-i*R.core*.55),w=1-i/14;m.position.set(p[0],p[1],.9);m.scale.setScalar(R.core*(i?1.6*w+.4:2.6));m.material.opacity=Math.min(1,o.f)*(i?.55*w*w:1)*fade})}
  if(o.boom>0||b.bm)boomOf(b).set(o.boom);return !!o.done}
 /* ===== دبابيس العروض والمباع: ارتداد ونبض وحلقات ===== */
 /* ===== الدبابيس: زجاج مضيء (أزرق) وأكريليك لامع (أحمر، ذهبي) ===== */
 const pins=[],pinG=new T.Group();scene.add(pinG);
 const drop2=(R,c,tip,hole)=>{const S=new T.Shape(),k=Math.asin(R/(c-tip)),n=72;for(let i=0;i<=n;i++){const a=-k+(Math.PI+2*k)*i/n;S[i?'lineTo':'moveTo'](Math.cos(a)*R,c+Math.sin(a)*R)}S.lineTo(0,tip);S.closePath();const h=new T.Path();h.absarc(0,c,hole,0,Math.PI*2,true);S.holes.push(h);return S};
 const solid=(S,o)=>{let g=new T.ExtrudeGeometry(S,{curveSegments:64,bevelEnabled:true,...o});g.translate(0,0,-o.depth/2);g.rotateX(Math.PI/2);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);return toCreasedNormals(g,.75)};
 const gGloss=solid(drop2(.80,1.85,.37,.76),{depth:.10,bevelSize:.2,bevelThickness:.24,bevelSegments:12}),gGlass=solid(drop2(.97,1.85,.056,.63),{depth:.40,bevelSize:.03,bevelThickness:.03,bevelSegments:3});
 const vu={v:{value:new T.Vector3(0,-1,0)}};
 const PV='uniform vec3 v;varying vec3 n,p;void main(){p=position;vec3 q=normalize(normal);n=vec3(q.x,dot(q,vec3(0.,v.z,-v.y)),dot(q,v));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 /* لمعة الأكريليك: ضوء ناعم من فوق يسار، شباك إضاءة، وحافة فاتحة، والرأس ينوّر من تحت */
 const gloss=(c,d,h)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...vu,c:{value:new T.Vector3(...c)},d:{value:new T.Vector3(...d)},h:{value:new T.Vector3(...h)}},vertexShader:PV,fragmentShader:`uniform vec3 c,d,h;varying vec3 n,p;void main(){vec3 N=normalize(n);if(N.z<0.)N=-N;float l=dot(N,normalize(vec3(-.45,.65,.62)));vec3 m=mix(d,c,smoothstep(-.35,.75,l));
  float fr=pow(1.-N.z,3.);m+=h*fr*.42;vec3 R=reflect(vec3(0.,0.,-1.),N);float s1=pow(max(dot(R,normalize(vec3(-.5,.72,.5))),0.),26.);float s2=pow(max(dot(R,normalize(vec3(.8,.15,.55))),0.),60.);m+=vec3(1.,.97,.95)*(s1*.62+s2*.35);
  float band=smoothstep(.30,.42,R.y)*smoothstep(.70,.55,R.y)*smoothstep(.2,-.5,R.x);m+=h*band*.22;m=mix(m,h*1.05,exp(-max(p.z,0.)*3.6)*.62);gl_FragColor=vec4(m,1.);}`});
 const glassM=(c,h,side,k)=>new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...vu,c:{value:new T.Vector3(...c)},h:{value:new T.Vector3(...h)}},vertexShader:PV,fragmentShader:`uniform vec3 c,h;varying vec3 n,p;void main(){vec3 N=normalize(n);float f=pow(1.-abs(N.z),1.5);float z=p.z/2.85;vec3 m=mix(c,h,.22+.35*smoothstep(.45,1.,z));float sh=smoothstep(.10,.0,abs(p.x*.75+p.z-2.45))*.16;m+=h*(f*.55+sh);float a=.50+.30*f+.10*smoothstep(.6,0.,z);float g=exp(-max(p.z,0.)*2.6);m=mix(m,h,g*.6);gl_FragColor=vec4(m,a);}`});
 const KIND={
  b:{glass:1,c:[.16,.55,.86],h:[.74,.97,1],ring:[.36,.90,1],hex:0xC9F8FF,css:'#7FEBFF'},
  r:{c:[.90,.09,.12],d:[.42,.02,.05],h:[1,.66,.62],ring:[1,.66,.45],css:'#FF8478'},
  g:{c:[.93,.68,.24],d:[.47,.28,.06],h:[1,.93,.70],ring:[1,.82,.46],css:'#F3D79C'},
  s:{c:[.50,.10,.09],d:[.20,.03,.03],h:[.86,.52,.48],ring:[.80,.36,.30],css:'#D98A80'},
  o:{c:[.96,.52,.14],d:[.50,.20,.03],h:[1,.84,.62],ring:[1,.68,.34],css:'#FFC58A'},
  /* ألوان الحالات: الأرض والدبوس والشعاع بنفس اللون */
  so:{c:[.98,.60,.26],d:[.52,.26,.06],h:[1,.87,.68],ring:[1,.72,.42],css:'#FFC48A'},
  sv:{c:[.58,.46,.94],d:[.25,.17,.50],h:[.88,.83,1],ring:[.74,.64,1],css:'#C9B8FF'},
  sr:{c:[.94,.32,.29],d:[.48,.09,.08],h:[1,.74,.70],ring:[1,.58,.52],css:'#FF9E96'},
  sg:{c:[.26,.78,.45],d:[.07,.36,.17],h:[.76,1,.84],ring:[.48,1,.64],css:'#A2F2BC'},
  sa:{glass:1,c:[.16,.62,.86],h:[.74,.97,1],ring:[.36,.90,1],hex:0xC9F8FF,css:'#7FEBFF'}};
 const kit={};function kitOf(k){if(kit[k])return kit[k];const K=KIND[k],o={ring:sh(`uniform vec3 c;float arc(float d,float r,float w,float an,float n,float duty,float sp){return smoothstep(w,0.,abs(d-r))*smoothstep(0.,.03,duty-fract(an*n/6.28318+t*sp));}
   void main(){float d=length(p.xy);float an=atan(p.y,p.x);float w=exp(-d*d*9.)*.95+exp(-d*d*2.6)*.20;w+=smoothstep(.022,0.,abs(d-.50))*.95+smoothstep(.10,0.,abs(d-.50))*.22;w+=smoothstep(.011,0.,abs(d-.60))*.5;
   w+=arc(d,.73,.017,an,3.,.62,.10)*.85+arc(d,.86,.022,an,4.,.34,-.07)*.95+smoothstep(.008,0.,abs(d-.86))*.22+arc(d,.97,.012,an,3.,.5,.05)*.6;float k=fract(t*.32);w+=smoothstep(.035,0.,abs(d-k))*(1.-k)*.55;gl_FragColor=vec4(c*w*smoothstep(1.,.96,d),1.);}`,{c:{value:new T.Vector3(...K.ring)}})};o.ring.uniforms.a.value=1;
  if(K.glass){o.m=glassM(K.c,K.h);
   /* حافة مضيئة متصلة: شريط ناعم على محيط الدبوس ومحيط الفتحة */
   const S=drop2(1,1.85,0,.6),W=.17,pos=[],uv=[],idx=[],rib=(q,out)=>{const n=q.length,b=pos.length/3;for(let i=0;i<=n;i++){const a=q[(i-1+n)%n],c=q[i%n],d=q[(i+1)%n];let x=c.y-a.y+d.y-c.y,y=-(c.x-a.x+d.x-c.x);const l=Math.hypot(x,y)||1;x/=l;y/=l;for(const e of[-1,1]){pos.push(c.x+x*W*e,0,c.y+y*W*e);uv.push(i/n,e)}if(i<n){const k=b+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}};
   const o1=S.getPoints(),h1=S.holes[0].getPoints(96);const cl=q=>q.filter((v,i)=>{const a=q[(i+1)%q.length];return Math.hypot(v.x-a.x,v.y-a.y)>1e-4});rib(cl(o1));rib(cl(h1));
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(idx);
   const E=(k,g)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:V,uniforms:{h:{value:new T.Vector3(...K.h)},c:{value:new T.Vector3(...K.ring)}},fragmentShader:`uniform vec3 h,c;varying vec2 u;void main(){float d=abs(u.y);float w=fwidth(u.y);float k=smoothstep(.17+w,.17-w,d);float g=exp(-d*d*9.)*(1.-smoothstep(.8,1.,d));gl_FragColor=vec4(mix(c,h,max(k,g*.4)),${k}*max(k,g*${g}));}`});
   o.l=[[G,E('.42','.35'),.232,12.5],[G,E('1.','.5'),-.233,13]]}
  else o.m=gloss(K.c,K.d,K.h);return kit[k]=o}
 /* لوحة الكلمة فوق الدبوس */
 const tags={};function tagOf(w,k){const id=w+k;if(tags[id])return tags[id];const c=document.createElement('canvas');c.width=640;c.height=256;const x=new T.CanvasTexture(c);x.anisotropy=8;x.colorSpace=T.SRGBColorSpace;const pt=()=>{const g=c.getContext('2d');g.clearRect(0,0,640,256);g.font='800 118px Tajawal,sans-serif';g.direction='rtl';g.textAlign='center';g.textBaseline='middle';const tw=Math.max(250,g.measureText(w).width+130),l=320-tw/2;g.shadowColor=KIND[k].css;g.shadowBlur=26;g.fillStyle='#0A1C2E';g.beginPath();g.roundRect(l,44,tw,160,80);g.fill();g.shadowBlur=0;g.lineWidth=7;g.strokeStyle=KIND[k].css;g.stroke();g.fillStyle='#fff';g.fillText(w,320,132);x.needsUpdate=true;map&&map.triggerRepaint()};pt();document.fonts&&document.fonts.load('800 118px Tajawal',w).then(pt);
  const m=new T.Mesh(new T.PlaneGeometry(2.7,1.08).rotateX(Math.PI/2),new T.MeshBasicMaterial({map:x,transparent:true,depthWrite:false,side:T.DoubleSide}));return tags[id]=m}
 const ringG=new T.CircleGeometry(1,96);
 function pin(o,k,w){const F=frame(o),s=Math.max(4.2,Math.min(9,Math.min(F.w,F.d)*.21)),q=kitOf(k),g=new T.Group(),b=new T.Group();g.position.set(F.ctr[0],F.ctr[1],.3);const rg=new T.Mesh(ringG,q.ring);rg.renderOrder=10;rg.position.z=.12;g.add(rg);b.rotation.order='ZYX';
  if(q.l){const back=new T.Mesh(gGlass,q.m);back.renderOrder=12;b.add(back);q.l.forEach(([G,M,y,ro])=>{const c=new T.Mesh(G,M);c.position.y=y;c.renderOrder=ro;b.add(c)})}else{const m=new T.Mesh(gGloss,q.m);m.renderOrder=12;b.add(m)}
  if(w){const t0=tagOf(w,k),t=new T.Mesh(t0.geometry,t0.material);t.position.z=3.42;t.renderOrder=16;b.add(t)}
  g.add(b);pinG.add(g);pins.push({g,b,rg,s,q,n:o.n,o,c:F.ctr})}
 function setPins(list){pins.splice(0).forEach(p=>pinG.remove(p.g));list.forEach(([o,k,w])=>pin(o,k,w));map&&map.triggerRepaint()}
 let pxm=1;const mtx=new T.Matrix4(),L0=new T.Matrix4().makeTranslation(O.x,O.y,0).scale(new T.Vector3(S,-S,S));

 /* ===== الحياة في المخطط: محلات واقعية، سيارات واقفة وتمشي، ناس، خطوط ضوء ===== */
 const shopG=new T.Group(),lifeG=new T.Group();scene.add(shopG,lifeG);
 const LF={cars:false,park:false,people:false,trails:false,sc:1,sp:1,st:1,low:false};
 const store=(n,lit)=>canvas(n*64,64,(g)=>{for(let i=0;i<n;i++){const x=i*64,s=(i*37+11)%10;g.fillStyle=lit?'#000':'#cfc6b6';g.fillRect(x,0,64,64);
  if(lit){g.fillStyle=s<7?'#FFD592':'#FFB866';g.fillRect(x+5,9,54,55)}else{const gr=g.createLinearGradient(x,0,x+64,64);gr.addColorStop(0,'#24405c');gr.addColorStop(.55,'#6a8db0');gr.addColorStop(1,'#1b2f45');g.fillStyle=gr;g.fillRect(x+5,9,54,55);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+8,12,10,49)}
  g.fillStyle=lit?'#000':'#e9e1d2';g.fillRect(x+31,9,2,55)}});
 const face=(g,L,h,m,x,y,z,r)=>{const p=new T.Mesh(new T.PlaneGeometry(L,h),m);p.rotation.set(Math.PI/2,0,0);const o=new T.Group();o.add(p);o.rotation.z=r;o.position.set(x,y,z+h/2);g.add(o)};
 const stoneM=M(0xE9DFCF),navyM=M(0x16283C,{roughness:.6}),canM=M(0xF3EFE6),acM=M(0x9AA3AD),goldB=new T.MeshBasicMaterial({color:0xF2C36B});
 const storeM={};const stM=n=>{if(storeM[n])return storeM[n];const m=new T.MeshStandardMaterial({map:store(n,false),emissiveMap:store(n,true),emissive:0xffffff,emissiveIntensity:night?1.2:0,roughness:.35,metalness:.1});winMats.push(m);return storeM[n]=m};
 const BASES=['#EDE3D1','#E4D8C4','#F3EEE4','#E8DCCB'];
 function shop(W,D,FL,seed){const g=new T.Group(),H0=4.8;box(g,W,D,H0,0,0,0,stoneM);
  face(g,W-.8,3.5,stM(Math.max(2,Math.round(W/4.5))),0,-D/2-.03,.35,0);face(g,D-.8,3.5,stM(Math.max(2,Math.round(D/4.5))),W/2+.03,0,.35,Math.PI/2);face(g,D-.8,3.5,stM(Math.max(2,Math.round(D/4.5))),-W/2-.03,0,.35,-Math.PI/2);
  box(g,W+.2,.5,1.05,0,-D/2-.2,H0-1.15,navyM);box(g,W*.97,.08,.09,0,-D/2-.47,H0-.66,goldB);box(g,W-.4,1.7,.16,0,-D/2-.85,3.95,canM);
  let top=H0;if(FL>0){bld(g,W*.97,D*.95,3.6*FL,0,0,H0,false,BASES[seed%BASES.length]);top=H0+3.6*FL+.7}else{box(g,W+.3,D+.3,.45,0,0,H0,canM);top=H0+.45}
  for(let i=0;i<2+seed%2;i++)box(g,1.6,1.2,.9,-W*.3+i*W*.25,D*.15,top,acM);return g}
 /* السيارة: جسم وكابينة وأنوار */
 const carB=new T.BoxGeometry(4.5,1.82,.78),carC=new T.BoxGeometry(2.35,1.62,.62),lamp=new T.BoxGeometry(.12,.42,.2);
 const CARC=[0xF4F4F2,0xF4F4F2,0xC9CDD2,0x1E2227,0x24364F,0xC8B48E,0x8E1F24,0x5E6670];
 const carMat=new T.MeshStandardMaterial({roughness:.35,metalness:.35}),cabMat=new T.MeshStandardMaterial({color:0x17212c,roughness:.15,metalness:.5}),hdM=new T.MeshBasicMaterial({color:0xFFF6DA}),tlM=new T.MeshBasicMaterial({color:0xFF3B30});
 const IM=(geo,m,n)=>{const q=new T.InstancedMesh(geo,m,Math.max(1,n));q.frustumCulled=false;q.count=0;return q};
 const D0=new T.Object3D(),C0=new T.Color();
 let parkedN=0,parked=null,moving=null,folk=null,streaks=null,lanes=[],walks=[],plotXY=null;
 const putCar=(set,i,x,y,a,z=0,col)=>{D0.position.set(x,y,z+.55);D0.rotation.set(0,0,a);D0.scale.set(1,1,1);D0.updateMatrix();set.b.setMatrixAt(i,D0.matrix);if(col!=null){C0.setHex(col);set.b.setColorAt(i,C0)}
  D0.position.set(x-Math.cos(a)*.25,y-Math.sin(a)*.25,z+1.25);D0.updateMatrix();set.c.setMatrixAt(i,D0.matrix);
  if(set.h){for(const [k,m,s] of[[0,set.h,2.27],[1,set.t,-2.27]])for(const e of[-.6,.6]){D0.position.set(x+Math.cos(a)*s-Math.sin(a)*e,y+Math.sin(a)*s+Math.cos(a)*e,z+.62);D0.updateMatrix();m.setMatrixAt(i*2+(e>0),D0.matrix)}}};
 const carSet=(n,lights)=>{const s={b:IM(carB,carMat,n),c:IM(carC,cabMat,n)};if(lights){s.h=IM(lamp,hdM,n*2);s.t=IM(lamp,tlM,n*2)}Object.values(s).forEach(q=>lifeG.add(q));return s};
 const setCount=(s,n)=>{s.b.count=s.c.count=n;if(s.h)s.h.count=s.t.count=n*2;Object.values(s).forEach(q=>{q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true})};
 /* الشوارع: من منتصف كل اسم شارع نمد خط لين ما نوصل أرض */
 function roads(streets){if(lanes.length)return;plotXY=plots.map(o=>{const p=o.p.map(xy);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;p.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});return{p,b:[x0,x1,y0,y1]}});
  const inP=(x,y)=>plotXY.some(q=>{if(x<q.b[0]||x>q.b[1]||y<q.b[2]||y>q.b[3])return false;let r=false;const L=q.p;for(let i=0,j=L.length-1;i<L.length;j=i++)if((L[i][1]>y)!==(L[j][1]>y)&&x<(L[j][0]-L[i][0])*(y-L[i][1])/(L[j][1]-L[i][1])+L[i][0])r=!r;return r});
  const all=plotXY.flatMap(q=>q.p),X0=Math.min(...all.map(v=>v[0]))-25,X1=Math.max(...all.map(v=>v[0]))+25,Y0=Math.min(...all.map(v=>v[1]))-25,Y1=Math.max(...all.map(v=>v[1]))+25;
  const seen=new Map();streets.forEach(([nm,a,b,w])=>{const A=xy(a),B=xy(b),m=[(A[0]+B[0])/2,(A[1]+B[1])/2],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,u=[(B[0]-A[0])/l,(B[1]-A[1])/l];
   const go=sg=>{let t=0;for(;t<1400;t+=3){const x=m[0]+u[0]*t*sg,y=m[1]+u[1]*t*sg;if(x<X0||x>X1||y<Y0||y>Y1||inP(x,y))break}return Math.max(0,t-4)};
   const t1=go(1),t0=go(-1),P=[m[0]-u[0]*t0,m[1]-u[1]*t0],Q=[m[0]+u[0]*t1,m[1]+u[1]*t1],len=t0+t1;if(len<40)return;
   let an=Math.atan2(u[1],u[0]);if(an<0)an+=Math.PI;if(an>=Math.PI-.03)an-=Math.PI;const off=-P[0]*Math.sin(an)+P[1]*Math.cos(an),key=Math.round(an*180/Math.PI/3)+'|'+Math.round(off/5);const o=seen.get(key);if(!o||o.len<len)seen.set(key,{P,Q,u,len,w})});
  seen.forEach(({P,Q,u,len,w})=>{const n=[u[1],-u[0]],o=Math.max(2.4,w*.2);lanes.push({a:[P[0]+n[0]*o,P[1]+n[1]*o],u,len,ang:Math.atan2(u[1],u[0])});lanes.push({a:[Q[0]-n[0]*o,Q[1]-n[1]*o],u:[-u[0],-u[1]],len,ang:Math.atan2(-u[1],-u[0])})})}
 let movers=[],trailL=[],seedR=7;const rnd=()=>(seedR=(seedR*9301+49297)%233280)/233280;
 function buildMovers(){const cap=LF.low?28:70,per=LF.low?1:2;movers=[];lanes.forEach(L=>{const k=Math.min(per,Math.max(1,Math.floor(L.len/110)));for(let i=0;i<k;i++)movers.push({L,s:rnd()*L.len,v:9+rnd()*6,c:CARC[Math.floor(rnd()*CARC.length)]})});movers=movers.slice(0,cap);
  if(!moving)moving=carSet(70,true);movers.forEach((m,i)=>{C0.setHex(m.c);moving.b.setColorAt(i,C0)});setCount(moving,0);
  trailL=lanes.filter((_,i)=>i%2===0||!LF.low).map(L=>({L,s:rnd()*L.len,v:26+rnd()*10,red:rnd()<.5}));}
 const trailTex=canvas(256,16,(g,W,H)=>{const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.85,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=gr;g.fillRect(0,3,W,10)});
 const trailM=new T.MeshBasicMaterial({map:trailTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),trailGeo=new T.PlaneGeometry(26,.7);
 const bodyG=new T.CylinderGeometry(.24,.3,1.2,8),headG=new T.SphereGeometry(.15,10,8),bodyM=new T.MeshStandardMaterial({roughness:.8}),headM=new T.MeshStandardMaterial({color:0xC99D76,roughness:.8});bodyG.rotateX(Math.PI/2);
 function stepLife(now){const t=now/1000,dt=Math.min(.1,Math.max(0,t-(stepLife.t||t)));stepLife.t=t;let busy=false;
  if(LF.cars&&moving){busy=true;movers.forEach((m,i)=>{m.s+=m.v*LF.sc*dt;if(m.s>m.L.len)m.s-=m.L.len;const L=m.L,f=Math.min(1,m.s/12,(L.len-m.s)/12);putCar(moving,i,L.a[0]+L.u[0]*m.s,L.a[1]+L.u[1]*m.s,L.ang,f<1?-2*(1-f):0)});setCount(moving,movers.length)}else if(moving)setCount(moving,0);
  if(LF.trails){busy=true;if(!streaks){streaks=new T.InstancedMesh(trailGeo,trailM,lanes.length||1);streaks.frustumCulled=false;lifeG.add(streaks)}trailL.forEach((r,i)=>{r.s+=r.v*LF.st*dt;if(r.s>r.L.len)r.s-=r.L.len;const L=r.L;D0.position.set(L.a[0]+L.u[0]*(r.s-13),L.a[1]+L.u[1]*(r.s-13),.35);D0.rotation.set(0,0,L.ang);D0.scale.set(1,1,1);D0.updateMatrix();streaks.setMatrixAt(i,D0.matrix);C0.setHex(r.red?0xFF4A3A:0xFFF1C8);streaks.setColorAt(i,C0)});streaks.count=trailL.length;streaks.instanceMatrix.needsUpdate=true;streaks.instanceColor&&(streaks.instanceColor.needsUpdate=true)}else if(streaks)streaks.count=0;
  if(LF.people&&folk){busy=true;let i=0;walks.forEach(w=>{w.s+=w.v*LF.sp*dt*w.d;if(w.s>w.h){w.s=w.h;w.d=-1}if(w.s<-w.h){w.s=-w.h;w.d=1}const x=w.o[0]+w.u[0]*w.s,y=w.o[1]+w.u[1]*w.s,b=Math.abs(Math.sin(t*6+w.ph))*.05;D0.position.set(x,y,.95+b);D0.rotation.set(0,0,0);D0.scale.set(1,1,1);D0.updateMatrix();folk.b.setMatrixAt(i,D0.matrix);D0.position.z=1.72+b;D0.updateMatrix();folk.h.setMatrixAt(i,D0.matrix);i++});folk.b.count=folk.h.count=i;folk.b.instanceMatrix.needsUpdate=folk.h.instanceMatrix.needsUpdate=true}else if(folk)folk.b.count=folk.h.count=0;
  return busy}
 /* المحلات على الأراضي التجارية: list = [[o,q,FL]] */
 function houses(list){houseG.clear();if(!list.length)return;
   const tex=canvas(128,128,g=>{g.fillStyle='#d9ccb4';g.fillRect(0,0,128,128);g.fillStyle='#bfae92';g.fillRect(0,60,128,6);for(let r=0;r<2;r++)for(let c=0;c<3;c++){const lit=(r+c)%3!==1;g.fillStyle=lit?'#ffcf7a':'#3a4350';g.fillRect(14+c*40,14+r*64,22,30)}});tex.wrapS=T.RepeatWrapping;
   const side=new T.MeshBasicMaterial({map:tex,color:0xffffff}),top=new T.MeshBasicMaterial({color:0xe9e1d2}),bot=new T.MeshBasicMaterial({color:0x8a7f6c});
   const geo=new T.BoxGeometry(1,1,1);const im=new T.InstancedMesh(geo,[side,side,side,side,top,bot],list.length);const M=new T.Matrix4(),Q=new T.Quaternion(),Z=new T.Vector3(0,0,1);let k=0;
   const par=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xf3ecdf}),list.length);
   list.forEach((o,i)=>{const F=frame(o);if(F.w<6||F.d<6)return;const w=Math.min(F.w*.78,28),d=Math.min(F.d*.66,26),h=((o.n*7919)%10)<2?4.2:7.4;
    Q.setFromAxisAngle(Z,F.a);M.compose(new T.Vector3(F.ctr[0],F.ctr[1],.32+h/2),Q,new T.Vector3(w,d,h));im.setMatrixAt(k,M);
    M.compose(new T.Vector3(F.ctr[0],F.ctr[1],.32+h+.45),Q,new T.Vector3(w*.98,d*.98,.9));par.setMatrixAt(k,M);k++});
   im.count=k;par.count=k;im.instanceMatrix.needsUpdate=true;par.instanceMatrix.needsUpdate=true;im.frustumCulled=false;par.frustumCulled=false;houseG.add(im,par);map&&map.triggerRepaint()}
 function setShops(list,opt={}){shopG.clear();const P=[],W=[];list.forEach(([o,q,FL],k)=>{const F=frame(o),fw=q%2?F.d:F.w,fd=q%2?F.w:F.d;if(fw<8||fd<8)return;const g=new T.Group(),h=new T.Group();g.position.set(F.ctr[0],F.ctr[1],.32);g.rotation.z=F.a;h.rotation.z=q*Math.PI/2;g.add(h);
   const bw=Math.min(fw*.86,64),bd=Math.min(Math.max(10,fd*.5),24),off=Math.max(0,fd/2-bd/2-7.5);const b=shop(bw,bd,FL,k+(o.n|0));b.position.set(0,off,0);h.add(b);shopG.add(g);g.updateMatrixWorld(true);
   const n=Math.floor((bw-2)/2.9),y=off-bd/2-3.2;for(let i=0;i<n;i++)if(rnd()<.62){const v=new T.Vector3(-bw/2+1.6+i*2.9,y,0).applyMatrix4(h.matrixWorld),a=F.a+q*Math.PI/2+Math.PI/2+(rnd()<.5?0:Math.PI);P.push([v.x,v.y,a,CARC[Math.floor(rnd()*CARC.length)]])}
   const A=new T.Vector3(-bw/2,-fd/2+1.4,0).applyMatrix4(h.matrixWorld),B=new T.Vector3(bw/2,-fd/2+1.4,0).applyMatrix4(h.matrixWorld),c=[(A.x+B.x)/2,(A.y+B.y)/2],L=Math.hypot(B.x-A.x,B.y-A.y)/2,u=[(B.x-A.x)/(2*L||1),(B.y-A.y)/(2*L||1)];
   for(let j=0;j<(LF.low?2:4);j++)W.push({o:c,u,h:L*.9,s:(rnd()*2-1)*L*.9,v:1+rnd()*.5,d:rnd()<.5?1:-1,ph:rnd()*6,c:rnd()<.7?0xF6F4EE:0x15161A})});
  if(!parked)parked=carSet(400,false);P.slice(0,400).forEach(([x,y,a,c],i)=>putCar(parked,i,x,y,a,.32,c));parkedN=Math.min(400,P.length);setCount(parked,LF.park?parkedN:0);
  walks=W;if(!folk){folk={b:IM(bodyG,bodyM,200),h:IM(headG,headM,200)};lifeG.add(folk.b,folk.h)}walks.slice(0,200).forEach((w,i)=>{C0.setHex(w.c);folk.b.setColorAt(i,C0)});walks=walks.slice(0,200);folk.b.instanceColor&&(folk.b.instanceColor.needsUpdate=true);
  map&&map.triggerRepaint()}
 /* البيوت القائمة: فلل بسيطة بإضاءة نوافذ دافية، كلها في رسمة وحدة عشان الأداء */
 const houseG=new T.Group();scene.add(houseG);
 const api={
  layer:{id:'t3',type:'custom',renderingMode:'3d',
   onAdd(m,gl){map=m;R=new T.WebGLRenderer({canvas:m.getCanvas(),context:gl,antialias:true});R.autoClear=false;R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;api.setNight(night)},
   render(gl,a){const now=clk(),m=a&&a.defaultProjectionData?a.defaultProjectionData.mainMatrix:a;cam.projectionMatrix.fromArray(m).multiply(L0);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    size=[gl.drawingBufferWidth,gl.drawingBufferHeight];pxm=size[1]*1.35;const dp=size[0]/map.getContainer().clientWidth;const z=map.getZoom(),lw=Math.min(1.25,Math.max(.32,.32+(z-16.6)*.36));lineMats.forEach(l=>{l.resolution.set(size[0]/dp,size[1]/dp);l.linewidth=(l.userData.w||(l.userData.w=l.linewidth))*lw});
    const lp=scene.userData.lamps;lp.userData.m.uniforms.px.value=pxm;lp.visible=night&&z>14.6&&!past;facG.visible=facOn&&!past&&!calmOn;shopG.visible=shopG.userData.on!==false&&!past&&!calmOn;houseG.visible=!past&&!calmOn;lifeG.visible=!past;
    beams.forEach(b=>stepBeam(b,now));old=old.filter(b=>{if(stepBeam(b,now)){drop(b);return false}return true});
    const br=map.getBearing()*Math.PI/180;const ph=map.getPitch()*Math.PI/180,th=(Math.PI/2-ph)*.82,mpp=71456/Math.pow(2,z);vu.v.value.set(0,-Math.sin(ph+th),Math.cos(ph+th));pins.forEach((p,i)=>{const t=now/1000,k=p.s*Math.max(1,Math.min(7,46*mpp/(p.s*2.85))),B=beams.get(p.n);p.q.ring.uniforms.t.value=t;p.b.scale.setScalar(k);p.b.rotation.set(-th,0,-br);
     const up=B&&B.v;p.g.position.set(up?B.at[0]:p.c[0],up?B.at[1]:p.c[1],up?B.at[2]*B.v.scale.z:.3);p.b.position.z=k*(.05+.045*Math.sin(t*1.7+i));p.rg.visible=!up;p.rg.scale.setScalar(k*1.42)});
    const alive=stepLife(now);R.resetState();R.render(scene,cam);if(alive||beams.size||old.length||(pins.length&&api.pinsInView()))map.triggerRepaint()}},
  pinsInView(){const b=map.getBounds();return map.getZoom()>15.2&&pins.some(p=>b.contains(p.o.c))},
  select(o,opt){api.show(o&&opt?[[o,opt]]:[])},
  /* عدة أراضي: يبني الجديد ويطفي اللي انشال، والباقي ما يتحرك */
  show(list){const w=new Map(list.map(([o,p])=>[o.n,[o,p,JSON.stringify(p)]]));beams.forEach((b,n)=>{const x=w.get(n);if(!x||x[2]!==b.key){b.out=clk();old.push(b);beams.delete(n)}});w.forEach(([o,p,k],n)=>{if(!beams.has(n)){const b=makeBeam(o,p);b.key=k;beams.set(n,b)}});map&&map.triggerRepaint()},
  setPins,frame,
  /* لون حالة: الدبوس واللوحة يتبعون لون الأرض */
  setKind(k,hex,amt=1){const C=new T.Color(hex).convertSRGBToLinear?new T.Color(hex):new T.Color(hex),c=[C.r,C.g,C.b],W=[1,1,1],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);const base=KIND[k]||{};c.splice(0,3,...mix(c,W,.6*(1-amt)));KIND[k]={c,d:c.map(v=>v*.45),h:mix(c,W,.62),ring:mix(c,W,.38),css:'#'+new T.Color(...mix(c,W,.45)).getHexString(),...(base.glass?{glass:1,hex:base.hex}:{})};delete kit[k];Object.keys(tags).forEach(id=>{if(id.endsWith(k))delete tags[id]})},

  /* للمخرج: تحكم الشعاع والساعة */
  fx(o){Object.assign(FX,o);map&&map.triggerRepaint()},replay(){beams.forEach(b=>b.t0=clk());map&&map.triggerRepaint()},clock(t){CK=t},drive(o){DR=o},clear(){beams.forEach(drop);old.forEach(drop);beams.clear();old=[]},
  setNight(v){night=v;hemi.intensity=v?1.15:1.9;hemi.color.set(v?0xb4c2dc:0xffffff);sun.intensity=v?.9:2.1;sun.color.set(v?0xaec6ee:0xfff2dc);winMats.forEach(m=>m.emissiveIntensity=v?1.25:0);glows.forEach(g=>g.visible=v);if(scene.userData.lamps)scene.userData.lamps.visible=v;map&&map.triggerRepaint()},
  shops:setShops,houses,
  life(o){const{streets,shops,...r}=o;Object.assign(LF,r);if(streets)roads(streets);if((LF.cars||LF.trails)&&!movers.length&&lanes.length)buildMovers();if(parked)setCount(parked,LF.park?parkedN:0);if(shops!==undefined)shopG.userData.on=!!shops;stepLife.t=0;map&&map.triggerRepaint()},
  lanesN(){return lanes.length},lifeInfo(){return{movers:movers.length,mc:moving&&moving.b.count,pc:parked&&parked.b.count,wk:walks.length}},
  past(v){past=v;map&&map.triggerRepaint()},showFac(v){facOn=v;map&&map.triggerRepaint()},calm(v){calmOn=!!v;map&&map.triggerRepaint()}
 };return api}
