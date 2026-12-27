'use strict';{
const $=i=>document.getElementById(i),G=window.GD,T=THREE,LA=35.4316,LO=126.7040,KX=111320*Math.cos(LA*Math.PI/180),KZ=110950;
const ll=(a,o)=>[(o-LO)*KX,-(a-LA)*KZ],bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const DEM=new Uint16Array(bin(G.dem).buffer),LC=bin(G.lc),{nx:NX,nz:NZ,s:S,x0:X0,z0:Z0}=G,LX=NX*2-1,LZ=NZ*2-1;
const mob=Math.min(innerWidth,innerHeight)<600||navigator.maxTouchPoints>2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const H=(x,z)=>{let u=Math.min(NX-1.001,Math.max(0,(x-X0)/S)),v=Math.min(NZ-1.001,Math.max(0,(z-Z0)/S)),i=u|0,j=v|0;u-=i;v-=j;const k=j*NX+i,a=DEM[k],b=DEM[k+1],c=DEM[k+NX],d=DEM[k+NX+1];
 return (u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))/10};
const lcAt=(x,z)=>LC[Math.min(LZ-1,Math.max(0,Math.round((z-Z0)/10)))*LX+Math.min(LX-1,Math.max(0,Math.round((x-X0)/10)))];
const pts=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]/10,a[i+1]/10]);return o};

/* 계절과 시간 */
const SE={봄:{tree:'#7fa650',tree2:'#5f8a3f',pine:'#3f6b3c',crop:['#8fbb4e','#a5c95c','#c9b98a','#79ab45'],grass:'#a3c46a',ground:'#cfc6ae',wood:'#6d8f4a',flower:1},
여름:{tree:'#3f8038',tree2:'#569645',pine:'#2f5f35',crop:['#6fae48','#7dbb50','#5b9e40','#8cc05a'],grass:'#7db554',ground:'#cbc3ac',wood:'#467a3c',flower:0},
가을:{tree:'#d08a35',tree2:'#b8552f',pine:'#466b3c',crop:['#e0b84c','#d6a93f','#c79a55','#b98d4f'],grass:'#b5ad5e',ground:'#cdbf9f',wood:'#8f7440',flower:0},
겨울:{tree:'#a89a88',tree2:'#c9c3ba',pine:'#4b6b55',crop:['#eceeea','#e2e6e2','#d9dcd4','#f2f4f2'],grass:'#e6eae6',ground:'#dcdcd8',wood:'#a9b0a4',flower:0}};
const TI={낮:{top:'#5fa6d6',bot:'#dcecef',sun:'#fff3dc',si:.98,hs:'#d6ecf7',hg:'#9a9474',hi:.5,dir:[-.55,.75,-.1],em:0},
노을:{top:'#5b6fa3',bot:'#f7b98c',sun:'#ffb070',si:1.0,hs:'#d9b7b5',hg:'#7a6a58',hi:.42,dir:[-.85,.32,.25],em:.45},
밤:{top:'#0b1a33',bot:'#2b4260',sun:'#a9c4f0',si:.3,hs:'#5c7ba8',hg:'#2a3436',hi:.42,dir:[.4,.7,.35],em:1.15}};
let season='봄',time='낮';

const stage=$('stage'),ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:2));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
stage.prepend(ren.domElement);ren.domElement.tabIndex=0;ren.domElement.setAttribute('aria-label','고창읍 입체 지도');
const sc=new T.Scene();sc.fog=new T.Fog('#dcecef',3500,15000);
const cam=new T.PerspectiveCamera(48,1,2,22000),ctl=new T.OrbitControls(cam,ren.domElement);
ctl.enableDamping=!calm;ctl.dampingFactor=.08;ctl.maxPolarAngle=1.5;ctl.minDistance=12;ctl.maxDistance=9000;ctl.screenSpacePanning=false;ctl.zoomSpeed=.9;ctl.listenToKeyEvents(ren.domElement);ctl.keyPanSpeed=30;
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();sun.castShadow=true;sun.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);sun.shadow.normalBias=.6;sun.shadow.bias=-.0004;sc.add(hemi,sun,sun.target);
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec3 p;void main(){float t=smoothstep(-.02,.55,normalize(p).y);gl_FragColor=vec4(mix(b,a,t),1.);}'});
const sky=new T.Mesh(new T.SphereGeometry(16000,24,16),skyM);sky.renderOrder=-1;sc.add(sky);

/* 땅 그림 */
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
function trace(c,p,close){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath()}
const roads=G.r.map(r=>[r[0],r[1]/10,pts(r[2])]),waters=G.wa.map(pts),rivers=G.wl.map(w=>[w[0]/10,pts(w[1])]),areas=G.ar.map(a=>[a[0],pts(a[1])]);
function paint(cv,R,k,se){const c=cv.getContext('2d'),P=SE[se],w=Math.ceil(R.w/5),h=Math.ceil(R.h/5),t=document.createElement('canvas');t.width=w;t.height=h;
 const x=t.getContext('2d'),im=x.createImageData(w,h),D=im.data,cr=P.crop.map(rgb),gr=rgb(P.grass),wd=rgb(P.wood),gd=rgb(P.ground),wa=[104,150,166];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=R.x+i*5+2.5,Z=R.z+j*5+2.5,l=lcAt(X,Z);let q=gd;
  if(l==1)q=wd;else if(l==2)q=gr;else if(l==3){const a=X*.96+Z*.28,b=Z*.96-X*.28;q=cr[hash(Math.floor(a/95),Math.floor(b/32))*4|0]}else if(l==6)q=wa;
  const n=(hash(i,j)-.5)*(l==1?26:l==4?8:11),o=(j*w+i)*4;D[o]=q[0]+n;D[o+1]=q[1]+n;D[o+2]=q[2]+n;D[o+3]=255}
 x.putImageData(im,0,0);c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.drawImage(t,0,0,cv.width,cv.height);
 c.setTransform(k,0,0,k,-R.x*k,-R.z*k);c.lineJoin=c.lineCap='round';const snow=se=='겨울';
 const F={wood:P.wood,park:P.grass,playground:'#d9b27c',grass:P.grass,golf_course:P.grass,parking:snow?'#c9cbcb':'#b4b4ae',plaza:'#dccfb4',cemetery:P.grass,orchard:P.crop[1]};
 for(const[a,p]of areas){const b=a.split(':')[0],f=F[b];if(f&&!(b=='golf_course'&&p.length<20)){c.fillStyle=f;trace(c,p,1);c.fill()}}
 c.fillStyle='#6f9fb0';for(const p of waters){trace(c,p,1);c.fill()}
 for(const[wd,p]of rivers){c.strokeStyle=P.grass;c.lineWidth=wd*2.2;trace(c,p);c.stroke();c.strokeStyle='#7aa7b4';c.lineWidth=wd;trace(c,p);c.stroke()}
 for(const[a,p]of areas){const b=a.split(':');if(b[0]=='track'){trace(c,p,1);c.lineWidth=16;c.strokeStyle='#b9543f';c.stroke();c.fillStyle='#6fae56';c.fill()}}
 for(const[a,p]of areas){const b=a.split(':');if(b[0]=='pitch'){c.fillStyle=/baseball/.test(b[1])?'#b98a5a':/soccer/.test(b[1])?'#4f9a50':/tennis/.test(b[1])?'#3d7f8f':'#a9705a';trace(c,p,1);c.fill();c.lineWidth=.5;c.strokeStyle='#ffffffcc';c.stroke()}}
 const col=['#6d7276','#767b7e','#83888a','#93979a','#a5a7a5',snow?'#cfc8bb':'#bfa982','#dfd2b6','#dccfb4'],ord=[5,6,7,4,3,2,1,0];
 for(const o of ord){for(const[cl,wd,p]of roads)if(cl==o){c.lineWidth=wd+(cl<4?2:.6);c.strokeStyle=cl<4?'#c9c9c2':'#a59a82';trace(c,p);c.stroke()}
  for(const[cl,wd,p]of roads)if(cl==o){c.lineWidth=wd;c.strokeStyle=col[cl];trace(c,p);c.stroke()}}
 c.lineCap='butt';for(const[cl,wd,p]of roads)if(cl<3){c.lineWidth=.35;c.strokeStyle='#f3c94d';trace(c,p);c.stroke()}
}
/* 지형 조각 */
const DEMx=i=>X0+i*S,ins=[{x:-1800,z:-1500,w:4000,h:3000},{x:-5800,z:-2100,w:2000,h:1800},{x:2600,z:-400,w:1800,h:1500}];
const patches=[];{const f=(R,skip)=>{const i0=Math.round((R.x-X0)/S),j0=Math.round((R.z-Z0)/S),n=Math.round(R.w/S),m=Math.round(R.h/S),po=[],uv=[],id=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){po.push(DEMx(i+i0),DEM[(j+j0)*NX+i+i0]/10,Z0+(j+j0)*S);uv.push(i/n,1-j/m)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=DEMx(i+i0),z=Z0+(j+j0)*S;if(skip&&ins.some(q=>x>=q.x&&x<q.x+q.w&&z>=q.z&&z<q.z+q.h))continue;const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;id.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(po,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);
 const no=new Float32Array(po.length);for(let q=0;q<po.length;q+=3){const x=po[q],z=po[q+2],v=new T.Vector3(H(x-S,z)-H(x+S,z),2*S,H(x,z-S)-H(x,z+S)).normalize();no[q]=v.x;no[q+1]=v.y;no[q+2]=v.z}
 g.setAttribute('normal',new T.BufferAttribute(no,3));
 const mx=mob?2048:4096,k=Math.min(mx/R.w,(skip?9:1.05)*(mob?.6:1)),cv=document.createElement('canvas');cv.width=Math.round(R.w*k);cv.height=Math.round(R.h*k);
 const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());
 const me=new T.Mesh(g,new T.MeshLambertMaterial({map:tx}));me.receiveShadow=true;sc.add(me);patches.push({R,k:cv.width/R.w,cv,tx,me})};
 f({x:X0,z:Z0,w:(NX-1)*S,h:(NZ-1)*S},1);ins.forEach(r=>f(r))}
/* 물 */
const waM=new T.MeshStandardMaterial({color:'#5e93a8',roughness:.18,metalness:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
for(const p of waters){const q=p.filter(a=>a[0]>X0&&a[0]<X0+(NX-1)*S&&a[1]>Z0&&a[1]<Z0+(NZ-1)*S);if(q.length<3||q.length<p.length)continue;
 const hs=q.map(a=>H(a[0],a[1])).sort((a,b)=>a-b),y=hs[hs.length*.7|0]+.4,s=new T.Shape(q.map(a=>new T.Vector2(a[0],-a[1]))),g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,waM);m.position.y=y;m.receiveShadow=true;sc.add(m)}

/* 면 모으기 */
class Acc{constructor(){this.p=[];this.c=[];this.u=[];this.k={}}
 col(h){return this.k[h]||(this.k[h]=(c=>[c.r,c.g,c.b])(new T.Color(h).convertSRGBToLinear()))}
 tri(a,b,c,h,ua,ub,uc){const q=this.col(h);this.p.push(...a,...b,...c);this.c.push(...q,...q,...q);this.u.push(...(ua||[0,0]),...(ub||[0,0]),...(uc||[0,0]))}
 quad(a,b,c,d,h,u){this.tri(a,b,c,h,u&&u[0],u&&u[1],u&&u[2]);this.tri(a,c,d,h,u&&u[0],u&&u[2],u&&u[3])}
 mesh(m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.computeVertexNormals();const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;sc.add(e);return e}}
function obb(p){let b=0,dx=1,dz=0;p.forEach((a,i)=>{const q=p[(i+1)%p.length],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l>b){b=l;dx=(q[0]-a[0])/l;dz=(q[1]-a[1])/l}});
 let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,z]of p){const u=x*dx+z*dz,v=-x*dz+z*dx;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
 const U=(u0+u1)/2,V=(v0+v1)/2;let o={x:U*dx-V*dz,z:U*dz+V*dx,w:u1-u0,d:v1-v0,dx,dz};if(o.w<o.d)o={...o,w:o.d,d:o.w,dx:-dz,dz:dx};return o}
const fr=(o,y)=>(u,h,v)=>[o.x+u*o.dx-v*o.dz,y+h,o.z+u*o.dz+v*o.dx];
const area=p=>{let a=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});return a/2};
function box(A,f,u,v,h0,h1,w,d,c,top){const a=f(u-w/2,h0,v-d/2),b=f(u+w/2,h0,v-d/2),e=f(u+w/2,h0,v+d/2),g=f(u-w/2,h0,v+d/2),A2=f(u-w/2,h1,v-d/2),b2=f(u+w/2,h1,v-d/2),e2=f(u+w/2,h1,v+d/2),g2=f(u-w/2,h1,v+d/2);
 A.quad(b,a,A2,b2,c);A.quad(e,b,b2,e2,c);A.quad(g,e,e2,g2,c);A.quad(a,g,g2,A2,c);A.quad(A2,g2,e2,b2,top||c)}
/* 일반 건물 */
const W=new Acc,L=new Acc,own=[];
const roofC=['#3f73ad','#3f73ad','#8d8f8e','#a3543f','#4c8a6a','#6b7075','#b9b3a6','#2f5f96'],wallC=['#ece5d6','#e3d9c6','#f1eee6','#d8cbb5','#dfe2df','#cfa98c'];
const feet=[];
G.b.forEach((b,i)=>{let p=pts(b[2]);if(p.length<3||/황윤석/.test(b[3]))return;if(area(p)<0)p.reverse();const a=area(p),r=n=>hash(i*1.37,n);let h=b[1]/10,k=b[0],nm=b[3];
 const y=Math.min(...p.map(q=>H(q[0],q[1])));let wc=wallC[r(1)*6|0],rc=roofC[r(2)*8|0];const st=[W.p.length,L.p.length];
 if(k==1){wc=['#f2efe8','#e9e3d6','#eceff0'][r(1)*3|0];rc='#9aa09f'}if(k==2){wc='#eee6d8';rc='#a9ada9'}if(k==5){wc='#d9b39b';rc='#7a4b3e'}
 const o=obb(p),fit=a/(o.w*o.d);let gable=(k==6&&fit>.72)||k==5||k==7&&fit>.8;
 if(/등보통학교 강당/.test(nm)){wc='#a94f3b';rc='#5b6064';gable=true;h=6.5}if(/전통시장/.test(nm)){wc='#d9dfe0';rc='#93abb2'}{const D=(x,z)=>Math.hypot(o.x-x,o.z-z)<14;if(D(-108,-25)||D(-149,-13)||/판소리박물관/.test(nm)){rc='#50565b';wc='#e9e0cf'}}if(k==3){wc='#e9f1f0';rc='#dfeceb'}if(k==7&&!gable)rc='#5b86b3';
 const A=(k==1||k==2||k==0)&&!gable?W:L;
 if(gable||k==4){const f=fr(o,0),e=k==4?0:k==7?.2:.6,w=o.w/2+e,d=o.d/2+e;feet.push(Object.assign([f(-w,0,-d),f(w,0,-d),f(w,0,d),f(-w,0,d)].map(q=>[q[0],q[2]]),{t:k==4?y+3.4:y+h+Math.min(k==5?7:k==7?3:3.4,o.d/2*(k==5?.8:.5))}))}else feet.push(Object.assign(p,{t:y+h}));
 if(k==4){const f=fr(o,y);box(L,f,0,0,3,3.4,o.w,o.d,'#8f9698');for(const s of[-1,1])for(const t of[-1,1])box(L,f,s*(o.w/2-.4),t*(o.d/2-.4),-1,3,.3,.3,'#8f9698')}
 else if(gable){const f=fr(o,y),w=o.w/2,d=o.d/2,rh=Math.min(k==5?7:k==7?3:3.4,d*(k==5?.8:0?0:.5)),e=k==7?.2:.6;box(L,f,0,0,-1.5,h,o.w,o.d,wc);
  for(const s of[-1,1]){const q=[f(s*w,h,-s*-d),f(s*w,h,-s*d),f(s*w,h+rh,0)];L.tri(...q,wc)}
  L.quad(f(-w-e,h-.25,d+e),f(w+e,h-.25,d+e),f(w+e,h+rh+.1,0),f(-w-e,h+rh+.1,0),rc);L.quad(f(w+e,h-.25,-d-e),f(-w-e,h-.25,-d-e),f(-w-e,h+rh+.1,0),f(w+e,h+rh+.1,0),rc);
  L.quad(f(w+e,h-.27,d+e),f(-w-e,h-.27,d+e),f(-w-e,h+rh,0),f(w+e,h+rh,0),rc);L.quad(f(-w-e,h-.27,-d-e),f(w+e,h-.27,-d-e),f(w+e,h+rh,0),f(-w-e,h+rh,0),rc);
  if(k==5)box(L,f,w-1.6,0,0,h+rh+5,3,3,wc,rc)}
 else{let s=0;p.forEach((q,j)=>{const t=p[(j+1)%p.length],l=Math.hypot(t[0]-q[0],t[1]-q[1]),n=Math.max(1,Math.round(l/3.1))/8,u0=Math.floor(r(j+5)*8)/8,v1=h/24.8;
   A.quad([t[0],y-1.5,t[1]],[q[0],y-1.5,q[1]],[q[0],y+h,q[1]],[t[0],y+h,t[1]],wc,[[u0+n,-1.5/24.8],[u0,-1.5/24.8],[u0,v1],[u0+n,v1]])});
  const v=p.map(q=>new T.Vector2(q[0],q[1]));for(const t of T.ShapeUtils.triangulateShape(v,[]))L.tri(...[t[0],t[2],t[1]].map(j=>[p[j][0],y+h,p[j][1]]),rc);
  if(k==1&&h>20){const f=fr(o,y);for(const m of[-.25,.25])box(L,f,m*o.w,0,h,h+4,5,Math.min(5,o.d*.6),wc)}}
 own.push([i,st[0],W.p.length,st[1],L.p.length,h])});
function winTex(em){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=em?'#000':'#fff';x.fillRect(0,0,256,256);
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){const h=hash(i+3,j+9);x.fillStyle=em?(h>.55?(h>.8?'#ffe2a0':'#ffc46b'):'#000'):(h>.5?'#6f8796':'#87a0ad');x.fillRect(i*32+6,j*32+8,20,15);if(!em){x.fillStyle='#fff';x.fillRect(i*32+15,j*32+8,2,15)}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const wM=new T.MeshLambertMaterial({vertexColors:true,map:winTex(0),emissive:'#ffffff',emissiveMap:winTex(1),emissiveIntensity:0}),lM=new T.MeshLambertMaterial({vertexColors:true});
const mW=W.mesh(wM),mL=L.mesh(lM);

/* 한옥 */
const Q=new Acc,TL='#4a5054',TD='#3a4044',WD='#8c3f2c',PL='#efe6d3',ST='#b9b1a0',GR='#3f7566';
function roof(o,y,w,d,rh,kind){const f=fr(o,y),X=w/2,D=d/2,cur=t=>t*(.62+.38*t),hs=kind=='팔작'?Math.min(D*.62,X*.4):0,xg=X-hs,xs=[],n=Math.max(8,Math.round(w/.55));
 if(kind=='초가'){const a=20,b=10,g=(i,j)=>{const u=i/a*2-1,v=j/b*2-1,q=Math.max(0,1-Math.pow(Math.abs(v),2.2))*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),7)),.6);return f(u*X,rh*q,v*D)};
  for(let i=0;i<a;i++)for(let j=0;j<b;j++)Q.quad(g(i,j+1),g(i+1,j+1),g(i+1,j),g(i,j),i%2?'#c2a462':'#bd9e5c');box(Q,f,0,0,-.35,0,w,d,'#9c7f48');return}
 for(let i=0;i<=n;i++)xs.push([-xg+2*xg*i/n,1]);if(hs){const m=5;for(let i=0;i<=m;i++){xs.unshift([-xg-hs*i/m,0]);xs.push([xg+hs*i/m,0])}}
 const m=8,yy=(x,q,v)=>{const a=Math.abs(v)/D,b=cur(1-a),up=.055*w**.5*Math.pow(Math.abs(x)/X,4)*Math.pow(a,3)*2;return (q?b*rh:Math.min(b*rh,cur((X-Math.abs(x))/(hs||1))*rh*.55))+up};
 for(let i=0;i<xs.length-1;i++){const[a,q]=xs[i],[b,r]=xs[i+1];for(let j=0;j<m;j++){const v=-D+d*j/m,V=-D+d*(j+1)/m,c=q!=r?PL:i%2?TL:TD;
  const p=[f(a,yy(a,q,V),V),f(b,yy(b,r,V),V),f(b,yy(b,r,v),v),f(a,yy(a,q,v),v)];if(q!=r&&Math.abs(b-a)<.01){Q.quad(...p,c);Q.quad(p[3],p[2],p[1],p[0],c)}else Q.quad(...p,c)}
  for(const s of[-1,1]){const e=[f(a,yy(a,q,s*D),s*D),f(b,yy(b,r,s*D),s*D),f(b,-.35,s*(D-.25)),f(a,-.35,s*(D-.25))];s>0?Q.quad(e[3],e[2],e[1],e[0],GR):Q.quad(...e,GR)}}
 for(const s of[-1,1])for(let j=0;j<m;j++){const v=-D+d*j/m,V=v+d/m,x=s*X,q=hs?0:1,e=[f(x,yy(x,q,v),v),f(x,yy(x,q,V),V),f(x,-.35,V),f(x,-.35,v)];s>0?Q.quad(e[0],e[1],e[2],e[3],hs?GR:PL):Q.quad(e[3],e[2],e[1],e[0],hs?GR:PL)}
 Q.quad(f(-X,-.35,-D),f(X,-.35,-D),f(X,-.35,D),f(-X,-.35,D),'#7a4a36');
 box(Q,f,0,0,rh-.1,rh+.45,2*xg+.3,.45,'#d9d4c8',TD);for(const s of[-1,1])box(Q,f,s*xg,0,rh+.2,rh+1,.5,.5,TD)}
function hanok(o,{y,h=3,rh,kind='팔작',ov=1.3,open=0,pl=.7,thatch}={}){y=y??H(o.x,o.z);const ys=[-1,1].flatMap(a=>[-1,1].map(b=>H(...(v=>[v[0],v[2]])(fr(o,0)(a*o.w/2,0,b*o.d/2)))));y=Math.max(y,...ys);
 const w=o.w-2*ov,d=o.d-2*ov,f=fr(o,y);box(Q,f,0,0,Math.min(...ys)-y-1,pl,w+1.2,d+1.2,ST,'#cfc7b5');body(f,w,d,pl,pl+h,open,thatch);roof(o,y+pl+h,o.w,o.d,rh||o.d*.36,kind);return y+pl+h}
function body(f,w,d,a,b,open,th,gate){const n=Math.max(2,Math.round(w/2.7)),m=Math.max(1,Math.round(d/2.7));if(!open){box(Q,f,0,0,a,b,w-.3,d-.3,PL);for(let i=0;i<n;i++)for(const s of[-1,1]){const u=-w/2+w*(i+.5)/n;box(Q,f,u,s*(d/2-.13),a+.35,b-.5,w/n*.62,.14,th?'#a98c62':i%3==1?'#c9a878':'#7a5a3e')}}
 const c=th?'#6e5236':WD;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)if((i==0||i==n||j==0||j==m)&&!(gate&&j>0&&j<m))box(Q,f,-w/2+w*i/n,-d/2+d*j/m,a,b,.36,.36,c);
 for(const s of[-1,1]){box(Q,f,0,s*d/2,b-.35,b,w,.3,th?c:GR);box(Q,f,s*w/2,0,b-.35,b,.3,d,th?c:GR)}}
function nuru(o,{low=3.4,h=2.7,ov=1.4,y,gate}={}){y=y??H(o.x,o.z);const f=fr(o,y),w=o.w-2*ov,d=o.d-2*ov;box(Q,f,0,0,-3,.2,w+1.4,d+1.4,ST);
 const n=Math.max(2,Math.round(w/3)),m=2;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)box(Q,f,-w/2+w*i/n,-d/2+d*j/m,.2,low,.55,.55,'#a9a193');
 box(Q,f,0,0,low,low+.35,w+.9,d+.9,'#7b4a33','#9a6a48');for(const s of[-1,1]){box(Q,f,0,s*(d/2+.35),low+.35,low+1.1,w+.8,.1,WD);if(!gate)box(Q,f,s*(w/2+.35),0,low+.35,low+1.1,.1,d+.8,WD)}
 body(f,w,d,low+.35,low+.35+h,1,0,gate);roof(o,y+low+.35+h,o.w,o.d,o.d*.36,'팔작');return y+low}
/* ㄱ자 집은 두 채로 나눔 */
function wings(p){const o=obb(p);if(p.length<6||area(p.slice().reverse())/(o.w*o.d)>.88&&Math.abs(area(p))/(o.w*o.d)>.88)return[o];
 const L=p.map(([x,z])=>[(x-o.x)*o.dx+(z-o.z)*o.dz,-(x-o.x)*o.dz+(z-o.z)*o.dx]),ins=(u,v)=>{let c=0;L.forEach((a,i)=>{const b=L[(i+1)%L.length];if((a[1]>v)!=(b[1]>v)&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])c=!c});return c};
 const X=o.w/2,D=o.d/2;let em=null;for(const s of[-1,1])for(const t of[-1,1])if(!ins(s*(X-1.2),t*(D-1.2)))em=[s,t];if(!em)return[o];
 let cu=0,cv=0,b=1e9;for(const q of L){const m=Math.min(X-Math.abs(q[0]),D-Math.abs(q[1]));const e=q[0]*em[0]>-X*.9&&m>1.5?-m:0;if(e<b){b=e;cu=q[0];cv=q[1]}}if(b==0||b==1e9)return[o];
 const mk=(u0,u1,v0,v1)=>{const u=(u0+u1)/2,v=(v0+v1)/2;let r={x:o.x+u*o.dx-v*o.dz,z:o.z+u*o.dz+v*o.dx,w:u1-u0,d:v1-v0,dx:o.dx,dz:o.dz};if(r.w<r.d)r={...r,w:r.d,d:r.w,dx:-o.dz,dz:o.dx};return r};
 return[em[1]>0?mk(-X,X,-D,cv):mk(-X,X,cv,D),em[0]>0?mk(-X,cu,-D,D):mk(cu,X,-D,D)]}
const sp=i=>pts(G.sp[i]);
const gN=obb([[6,-1],[-4.3,5.7],[-9.4,-1.9],[.9,-8.7]]),gW={...obb(sp(1551170323)),w:14.6,d:9},gE={...obb(sp(1551170325)),w:14.6,d:9};gN.w=14.5;gN.d=9.6;
const decks=[gN,gW,gE].map(o=>nuru(o,{low:4.6,h:3,gate:1}));
hanok(obb(sp(1551170317)),{h:2.4,kind:'맞배',ov:.9});nuru(obb(sp(1551304308)),{low:2.8,ov:1.2});
{const o=obb(sp(1551507441)),k=(u,w,d)=>({...o,x:o.x+u*o.dx,z:o.z+u*o.dz,w,d}),y=H(o.x,o.z)+1;hanok(k(-14.5,16,11),{y,h:3});hanok(k(14.5,16,11),{y,h:3});hanok(k(0,16.4,12.8),{y,h:4.3,kind:'맞배',ov:1})}
for(const i of[1551170308,1551170309,1551170307,1551170306,1551304311,1551304312,1551304329,1551304328,1551330665,1551330666])wings(sp(i)).forEach(o=>hanok(o,{h:i==1551170308?3.4:2.7,kind:o.d<8?'맞배':'팔작',ov:Math.min(1.3,o.d*.14)}));
hanok(obb(sp(1551507527)),{h:2.4,kind:'초가',rh:2.6,ov:1.1,pl:.45,thatch:1});
for(const k in G.sp)if(+k>=1553971391&&+k<=1553971401)wings(sp(k)).forEach(o=>hanok(o,{h:2.6,ov:1}));
for(const k of[1575139018,1575139019,1575139020,1575139023,1575139025]){let o=obb(sp(k));if(k==1575139018&&Math.abs(o.dx)<Math.abs(o.dz))o={...o,w:o.d,d:o.w,dx:-o.dz,dz:o.dx};hanok(o,{h:k==1575139018?3.4:2.7,kind:'맞배',ov:1.1})}
/* 옥과 고택의 돌담(지도의 실제 담장 선) */
for(const[L,h]of[[[11.7, -4.7, 15.1, -7.4, 18.8, -9.2, 22.4, -8.9, 25.2, -6.2, 27.0, -1.1, 26.9, 1.7, 26.1, 3.9, 24.4, 6.3, 21.3, 8.7],2.3],[[-88.4, -78.7, -98.5, -77.1, -102.2, -75.3, -104.2, -71.7, -105.3, -53.0, -102.8, -52.5, -94.6, -53.8, -78.0, -55.6, -70.3, -55.2, -67.5, -55.0, -65.4, -56.5, -64.1, -58.3, -63.8, -60.7, -64.4, -73.3, -64.5, -75.9, -75.1, -77.7, -85.5, -78.5, -88.4, -78.7],1.5]])for(let i=0;i<L.length-2;i+=2){const dx=L[i+2]-L[i],dz=L[i+3]-L[i+1],l=Math.hypot(dx,dz);if(l<.2)continue;const x=(L[i]+L[i+2])/2,z=(L[i+1]+L[i+3])/2,f=fr({x,z,dx:dx/l,dz:dz/l},H(x,z));box(Q,f,0,0,-1.2,h-.25,l+.3,.5,'#a89f8f');box(Q,f,0,0,h-.25,h,l+.4,.85,TL)}
/* 당산 */
for(const[la,lo,h]of[[35.43344,126.70228,3.67],[35.43216,126.70142,3.82],[35.4335,126.69608,6.45]]){const[x,z]=ll(la,lo),f=fr({x,z,dx:1,dz:0},H(x,z));box(Q,f,0,0,-.5,.25,3,3,'#a89f8f');box(Q,f,0,0,.25,h-.35,.62,.55,'#cfc8ba');box(Q,f,0,0,h-.35,h,1.15,1.1,'#b7af9f')}

/* 성벽 */
const wl=G.walls.reduce((o,w)=>(o[w[0]]=pts(w[1]),o),{}),A4=wl[1551304294],B3=wl[1551304303],C6=wl[1551304296],pick=(a,...r)=>r.flatMap(([i,j])=>a.slice(i,j+1));
const sA=[[-8.5,3.4],...pick(A4,[3,7],[10,14]),[-161,214]],sB=[[-165,231],[-168,243],...pick(B3,[4,7],[10,16],[20,27],[30,48],[52,54]),[259,175]],sC=[[246,162],...pick(C6,[19,31],[34,38]),[14,-15],[6,-9]];
sA[5]=sA[5];
const ong=[[[5.5,-13],[2,-18],[-3,-19.5],[-8,-18.5],[-12.5,-15.5],[-15,-11],[-15.5,-5]],[[-162,211],[-168,210],[-174,210],[-179,213],[-180.5,218],[-180.5,223],[-179,229]],[[264,165],[264.5,160],[261,155.5],[257,154],[253,155],[248,159]]];
function dens(p,s){const o=[];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/s));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}o.push(p[p.length-1]);return o}
const WH=4.6,K=new Acc,smo=p=>{let h=p.map(q=>H(q[0],q[1]));for(let r=0;r<4;r++)h=h.map((v,i)=>(h[Math.max(0,i-1)]+v*2+h[Math.min(h.length-1,i+1)])/4);return h};
function wall(p0,w=4,e0,e1){const p=dens(p0,3),h=smo(p).map(v=>v+WH);const bl=(i,e,t)=>{if(e!=null&&t<7)h[i]=e+(h[i]-e)*(t/7)};for(let i=0;i<7&&i<p.length;i++){bl(i,e0,i);bl(p.length-1-i,e1,i)}
 const nr=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});let s=0;
 const e=(i,k,y)=>[p[i][0]+nr[i][0]*k*w/2,y,p[i][1]+nr[i][1]*k*w/2];
 for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]),j=i+1,u=s/6,U=(s+l)/6,y=h[i],Y=h[j],b=Math.min(y,Y)-WH-3;s+=l;
  K.quad(e(j,-1,b),e(i,-1,b),e(i,-1,y),e(j,-1,Y),'#ffffff',[[U,b/6],[u,b/6],[u,y/6],[U,Y/6]]);K.quad(e(i,1,b),e(j,1,b),e(j,1,Y),e(i,1,y),'#ffffff',[[u,b/6],[U,b/6],[U,Y/6],[u,y/6]]);
  Q.quad(e(i,-1,y),e(i,1,y),e(j,1,Y),e(j,-1,Y),i%2?'#d3c6a8':'#cfc1a2')}
 for(const i of[0,p.length-1]){const y=h[i],b=y-WH-3,q=[e(i,-1,b),e(i,1,b),e(i,1,y),e(i,-1,y)];K.quad(...q,'#ffffff',[[0,b/6],[w/6,b/6],[w/6,y/6],[0,y/6]]);K.quad(q[1],q[0],q[3],q[2],'#ffffff',[[0,b/6],[w/6,b/6],[w/6,y/6],[0,y/6]])}
 return p.map((q,i)=>[q[0],h[i],q[1]])}
const dk=decks.map(v=>v+.3),wA=wall(sA,4,dk[0],dk[1]),wB=wall(sB,4,dk[1],dk[2]),wC=wall(sC,4,dk[2],dk[0]);ong.forEach(o=>wall(o,3.2));
for(const[x,z,dx,dz]of[[-120,72,.62,-.78],[105,-6,.85,.5],[-176,314,.98,.1],[37,470,.95,.2],[215,421,1,.05],[331,216,.6,.8]])wall([[x-dx*4,z-dz*4],[x+dx*4,z+dz*4]],8);
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6f695c';x.fillRect(0,0,256,256);const g=['#aaa190','#bdb4a2','#988f7e','#c8c0af','#a39783'];let y=0,r=0;while(y<256){const h=[22,30,26,34,24,28,32,30,30][r%9];let q=-(r%2)*18;while(q<256){const w=26+hash(q,r)*34;x.fillStyle=g[hash(q+5,r)*5|0];x.beginPath();x.moveTo(q+4,y+1);x.lineTo(q+w-4,y+2);x.lineTo(q+w-1,y+h-5);x.lineTo(q+w-7,y+h-1);x.lineTo(q+3,y+h-2);x.lineTo(q+1,y+6);x.fill();q+=w}y+=h;r++}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;K.mesh(new T.MeshLambertMaterial({map:t,side:T.DoubleSide}))}
const mQ=Q.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));

/* 고인돌 */
const inP=(p,x,z)=>{let c=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c});return c};
const dolA=G.ds.map(d=>pts(d[1])).filter(p=>p[0][1]<-1000),dols=[];{const ar=dolA.map(p=>Math.abs(area(p))),su=ar.reduce((a,b)=>a+b,0);let left=447;dolA.forEach((p,k)=>{let n=k==dolA.length-1?left:Math.round(447*ar[k]/su);left-=n;const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);let g=0;while(n>0&&g++<9e4){const x=a+rnd()*(b-a),z=c+rnd()*(d-c);if(inP(p,x,z)&&(g>6e4||!dols.some(q=>Math.hypot(q[0]-x,q[1]-z)<4.5))){dols.push([x,z]);n--}}})}
const M4=new T.Matrix4,q4=new T.Quaternion,e3=new T.Euler,v3=new T.Vector3,s3=new T.Vector3;
function inst(g,m,L,sh=true){const o=new T.InstancedMesh(g,m,L.length);L.forEach((a,i)=>{e3.set(a[6]||0,a[5]||0,a[7]||0);M4.compose(v3.set(a[0],a[1],a[2]),q4.setFromEuler(e3),s3.set(a[3],a[4],a[8]||a[3]));o.setMatrixAt(i,M4)});o.castShadow=sh;o.frustumCulled=false;sc.add(o);return o}
{const rk=new T.DodecahedronGeometry(1,0),sm=new T.MeshLambertMaterial({color:new T.Color('#a39c8f').convertSRGBToLinear(),flatShading:true}),cap=[],leg=[];
 for(const[x,z]of dols){const y=H(x,z),w=1+rnd()*1.1,h=.45+rnd()*.45,a=rnd()*6;cap.push([x,y+.45+h*.7,z,w,h,a,(rnd()-.5)*.2,0,w*(.6+rnd()*.3)]);for(let i=0;i<3;i++)leg.push([x+Math.cos(a+i*2.1)*w*.55,y+.2,z+Math.sin(a+i*2.1)*w*.45,.4,.42,rnd()*6])}
 inst(rk,sm,cap);inst(rk,sm,leg);const[x,z]=ll(35.43698,126.65634),y=H(x,z),b=new T.BoxGeometry(1,1,1);inst(b,sm,[[x-.75,y+.8,z,.3,2.2,.05,0,0,2.4],[x+.75,y+.8,z,.3,2.2,-.05,0,0,2.4]]);inst(rk,sm,[[x,y+2.15,z,2.1,.36,.1,0,0,1.8]])}

/* 나무 */
const MW=Math.round((NX-1)*S/5),MH=Math.round((NZ-1)*S/5),mk=document.createElement('canvas');mk.width=MW;mk.height=MH;let mask;{const c=mk.getContext('2d',{willReadFrequently:true});c.setTransform(.2,0,0,.2,-X0*.2,-Z0*.2);c.strokeStyle=c.fillStyle='#fff';c.lineJoin='round';
 for(const[,w,p]of roads){c.lineWidth=w+5;trace(c,p);c.stroke()}for(const p of[...G.b.map(b=>pts(b[2])),...Object.values(G.sp).map(pts)]){c.lineWidth=6;trace(c,p,1);c.fill();c.stroke()}for(const p of waters){trace(c,p,1);c.fill()}for(const p of dolA){trace(c,p,1);c.fill()}
 for(const p of[sA,sB,sC,...ong]){c.lineWidth=13;trace(c,p);c.stroke()}for(const[a,p]of areas)if(/pitch|track|parking|plaza/.test(a)){trace(c,p,1);c.fill()}
 for(const[x,z,r]of[[19,-2,14],[-54,288,34],[95,120,24],[22,172,20],[110,318,30],[-4319,-597,26],[-4210,-2020,20],[-9,-10,16]]){c.beginPath();c.arc(x,z,r,0,7);c.fill()}mask=c.getImageData(0,0,MW,MH).data}
const free=(x,z)=>!mask[(Math.min(MH-1,(z-Z0)/5|0)*MW+Math.min(MW-1,(x-X0)/5|0))*4+3];
const loop=[...wA,...wB,...wC].map(p=>[p[0],p[2]]),inF=(x,z)=>x>-190&&x<340&&z>-30&&z<475&&inP(loop,x,z);
const br=[],bf=[],pi=[];for(let j=0;j<LZ;j++)for(let i=0;i<LX;i++){if(LC[j*LX+i]!=1)continue;const x=X0+i*10+(rnd()-.5)*9,z=Z0+j*10+(rnd()-.5)*9,f=inF(x,z),t=ins.some(q=>x>q.x&&x<q.x+q.w&&z>q.z&&z<q.z+q.h);
  if(rnd()>(f?1:t?.2:.05)*(mob&&!f?.45:1)||x<X0+30||z<Z0+30||x>X0+NX*S-50||z>Z0+NZ*S-50||!free(x,z))continue;const s=(f?4.2:t?5.5:8)*(.75+rnd()*.5);(rnd()<(f?.5:.42)?pi:f?bf:br).push([x,H(x,z)+s*(.95),z,s,s*1.15,rnd()*6]);}
const cher=pts(G.tr).map(([x,z])=>{const s=2.6+rnd();return[x,H(x,z)+s*1.1,z,s,s,rnd()*6]});
for(const w of[sA,sB,sC])dens(w,11).forEach(([x,z],i)=>{const k=1.075,cx=75,cz=215,X=cx+(x-cx)*k+(rnd()-.5)*3,Z=cz+(z-cz)*k;if(!free(X,Z))return;const s=2.8+rnd();cher.push([X,H(X,Z)+s*1.1,Z,s,s,rnd()*6])});
const az=[];for(const w of[sA,sB,sC])dens(w,1.7).forEach(([x,z])=>{for(let r=0;r<2;r++){const L=Math.hypot(x-75,z-215),d=4+r*1.8+rnd(),X=x+(x-75)/L*d,Z=z+(z-215)/L*d;if([[-9,-13,17],[-173,219,17],[256,160,17]].some(c=>Math.hypot(c[0]-X,c[1]-Z)<c[2]))continue;const s=.8+rnd()*.5;az.push([X,H(X,Z)+.35,Z,s,s*.8,rnd()*6])}});
const blob=()=>{const P=[],N=[],V=new T.Vector3;for(const[x,y,z,s]of[[0,.1,0,.8],[.45,-.15,.2,.58],[-.42,-.1,.28,.56],[.05,-.12,-.48,.58],[.1,.55,.05,.5]]){const g=new T.IcosahedronGeometry(s,0),a=g.attributes.position;for(let i=0;i<a.count;i++){V.fromBufferAttribute(a,i);const k=1+.18*Math.sin(V.x*9+V.y*7+V.z*11+x*5);P.push(V.x*k+x,V.y*k+y,V.z*k+z)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
const ico=blob(),con=new T.ConeGeometry(.72,2.3,6),tm=()=>new T.MeshLambertMaterial({flatShading:true});
const iB=inst(new T.IcosahedronGeometry(1.05,0),tm(),br),iP=inst(con,tm(),pi),iD=inst(ico,tm(),bf),iC=inst(ico,tm(),cher),iA=inst(new T.IcosahedronGeometry(1,0),tm(),az,false);
inst(new T.CylinderGeometry(.14,.2,1,5),new T.MeshLambertMaterial({color:new T.Color('#6b5443').convertSRGBToLinear()}),cher.map(c=>[c[0],c[1]-c[4],c[2],1.3,c[4]*1.5]));
const bam=[];for(let i=0;i<620;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*31,x=-54+Math.cos(a)*r,z=288+Math.sin(a)*r;bam.push([x,H(x,z)+6.5,z,1,13+rnd()*3,rnd()*6,(rnd()-.5)*.08,(rnd()-.5)*.08])}
const iS=inst(new T.CylinderGeometry(.07,.1,1,5),new T.MeshLambertMaterial({color:new T.Color('#7fae4a').convertSRGBToLinear()}),bam),iL=inst(con,tm(),bam.map(b=>[b[0],b[1]+4.5,b[2],1.5,3,b[5]]));
/* 꽃정원 */
const fl=[];{const a=areas.filter(q=>q[0]=='park').map(q=>q[1]).find(p=>inP(p,...ll(35.4260,126.7078))||p.some(q=>Math.hypot(q[0]-290,q[1]-700)<60));if(a){const xs=a.map(q=>q[0]),zs=a.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);for(let x=x0;x<x1;x+=2.6)for(let z=z0;z<z1;z+=2.6)if(inP(a,x,z)&&free(x,z)&&Math.sin(x*.09+z*.05)+Math.sin(z*.11)>-.2)fl.push([x+rnd(),H(x,z)+.25,z+rnd(),.95,.55,rnd()*6])}}
const iF=fl.length?inst(new T.IcosahedronGeometry(1,0),tm(),fl,false):null;
const cc=new T.Color,tint=(o,f)=>{if(!o)return;for(let i=0;i<o.count;i++){cc.set(f(i)).convertSRGBToLinear().multiplyScalar(.82+.36*hash(i,2));o.setColorAt(i,cc)}o.instanceColor.needsUpdate=true};

/* 도서관 겉모습 */
const lib3=LIB.exterior();{const a=Math.atan2(1.6,90.6);lib3.position.set(791.1,55.9,-337.2);lib3.rotation.y=-a;sc.add(lib3)}
function setSeason(s){season=s;const P=SE[s];for(const p of patches){paint(p.cv,p.R,p.k,s);p.tx.needsUpdate=true}
 tint(iB,i=>hash(i,5)>.45?P.tree:P.tree2);tint(iD,i=>hash(i,5)>.45?P.tree:P.tree2);tint(iP,()=>P.pine);tint(iL,()=>s=='겨울'?'#8fae74':'#8fbf55');
 tint(iC,i=>s=='봄'?(hash(i,1)>.5?'#fbd3df':'#f7bfd0'):s=='여름'?'#4f8f42':s=='가을'?'#d9713a':'#c8bfb4');
 tint(iA,i=>s=='봄'?['#e23f86','#f06aa4','#d92f63'][i%3]:s=='여름'?'#4a8a42':s=='가을'?'#8a7a42':'#dfe4e0');
 tint(iF,i=>{const k=Math.floor((fl[i][0]+fl[i][2]*.6)/16),c={봄:['#f2c53d','#e8628f','#fff0f4'],여름:['#7f8fe0','#b18be0','#f3a0c0'],가을:['#f07f3c','#e34f6f','#f6d35a'],겨울:['#e9ecea','#cfd3c8','#dfe3df']}[s];return c[((k%3)+3)%3]});
 dirty=true;seg();if(LIB.on)LIB.env(season,time)}
function setTime(t){time=t;const p=TI[t],w=season;sun.color.set(p.sun).convertSRGBToLinear();sun.intensity=p.si;hemi.color.set(p.hs).convertSRGBToLinear();hemi.groundColor.set(p.hg).convertSRGBToLinear();hemi.intensity=p.hi;wM.emissiveIntensity=p.em;lib3.userData.glass.emissiveIntensity=p.em*.75;if(LIB.on)LIB.env(season,time);
 skyM.uniforms.a.value.set(p.top);skyM.uniforms.b.value.set(p.bot);sc.fog.color.set(p.bot).convertSRGBToLinear();dirty=true;seg()}
function seg(){for(const[id,o,cur,fn]of[['sSeason',SE,season,setSeason],['sTime',TI,time,setTime]]){const e=$(id);if(!e.children.length)for(const k in o){const b=document.createElement('button');b.id=id+Object.keys(o).indexOf(k);b.textContent=k;b.onclick=()=>fn(k);e.append(b)}for(const b of e.children)b.setAttribute('aria-pressed',b.textContent==cur)}}

/* 걷기 길 */
const mkPath=p=>{const o=[0];for(let i=1;i<p.length;i++)o.push(o[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]));return{p,l:o,n:o[o.length-1]}};
const at=(P,s)=>{s=Math.max(0,Math.min(P.n-.001,s));let a=0,b=P.l.length-1;while(b-a>1){const m=a+b>>1;P.l[m]<=s?a=m:b=m}const t=(s-P.l[a])/((P.l[b]-P.l[a])||1),A=P.p[a],B=P.p[b];return[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t,(A[3]||0)+((B[3]||0)-(A[3]||0))*t]};
const mid=(o,y)=>[o.x,y,o.z],wallP=mkPath([mid(gN,dk[0]),...wA,mid(gW,dk[1]),...wB,mid(gE,dk[2]),...wC,mid(gN,dk[0])]);
/* 길이 건물에 붙거나 파고들면 시야가 벽에 가려집니다. 화면에 그려진 건물에서 GAP미터 넘게 떨어지도록 빈 쪽으로 비켜 냅니다. */
const GAP=3.4,SHIFT=6,FB=feet.map(f=>{const x=f.map(q=>q[0]),z=f.map(q=>q[1]);return[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]});
const near=(x,z,r)=>feet.filter((f,i)=>x>FB[i][0]-r&&x<FB[i][2]+r&&z>FB[i][1]-r&&z<FB[i][3]+r);
const inside=(x,z,f)=>{let r=false;for(let i=0,j=f.length-1;i<f.length;j=i++){const a=f[i],b=f[j];if(a[1]>z!=b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const dist=(x,z,f)=>{let m=1e9;f.forEach((a,i)=>{const b=f[(i+1)%f.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))});return inside(x,z,f)?-m:m};
// 지점마다 길 좌우로 SHIFT미터까지 자리를 견주어, 벽에서 멀고 덜 꺾이는 자리를 차례로 잇습니다. 끝점은 그대로 둡니다
function clearWay(p){const n=p.length,K=SHIFT*4+1,O=[...Array(K).keys()].map(k=>k/2-SHIFT),nor=p.map((q,i)=>{const a=p[Math.max(0,i-2)],b=p[Math.min(n-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]}),from=[];
 let C=O.map(()=>0);p.forEach((q,i)=>{const nb=near(q[0],q[1],SHIFT+GAP),own=O.map(o=>{const x=q[0]+nor[i][0]*o,z=q[1]+nor[i][1]*o,m=Math.min(GAP,...nb.map(f=>dist(x,z,f)));return i==n-1?(o?1e9:0):(GAP-m)**2*(m<0?4:1)+o*o*.02}),bk=[];
  C=O.map((o,k)=>{let b=1e18,w=0;if(!i)b=0;else for(let j=Math.max(0,k-6);j<=Math.min(K-1,k+6);j++){const c=C[j]+(O[j]-o)**2*.5;if(c<b){b=c;w=j}}bk.push(w);return b+own[k]});from.push(bk)});
 let k=C.indexOf(Math.min(...C));const o=[];for(let i=n-1;i>=0;i--){o[i]=O[k];k=from[i][k]}
 return p.map((q,i)=>[q[0]+nor[i][0]*o[i],q[1]+nor[i][1]*o[i]])}
// 골목이 좁아 비켜 설 자리가 없는 곳에서는 눈높이를 지붕 위로 올립니다. 앞쪽 시야의 열에 여섯 넘게 LOOK미터 안에서 막히는 지점을 찾습니다
const EYE=2.6,LOOK=9,UPMAX=9;
function lift(P){const n=P.p.length,need=P.p.map((q,i)=>{const s=P.l[i],b=at(P,Math.min(P.n,s+16)),ya=Math.atan2(b[0]-q[0],b[2]-q[2]),nb=near(q[0],q[2],LOOK);if(P.n-s<17||!nb.length)return 0;let hit=0,up=0;
  for(let j=-6;j<=6;j++){const a=ya+j*.0815,dx=Math.sin(a),dz=Math.cos(a);let m=LOOK,top=0;for(const f of nb)f.forEach((v,g)=>{const c=f[(g+1)%f.length],ex=c[0]-v[0],ez=c[1]-v[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)return;const t=((v[0]-q[0])*ez-(v[1]-q[2])*ex)/D,u=((v[0]-q[0])*dz-(v[1]-q[2])*dx)/D;if(t>0&&t<m&&u>=0&&u<=1){m=t;top=f.t}});if(m<LOOK){hit++;const r=top+1.6-q[1]-EYE;if(r<=UPMAX)up=Math.max(up,r)}}
  return hit>7?up:0});
 let h=need.map((v,i)=>Math.max(...need.slice(Math.max(0,i-2),i+3)));for(let r=0;r<3;r++)h=h.map((v,i)=>{const w=h.slice(Math.max(0,i-1),i+2);return w.reduce((a,b)=>a+b,0)/w.length});
 P.p.forEach((q,i)=>q[3]=h[i]);return P}
const onLand=p=>lift(mkPath(clearWay(p).map(q=>[q[0],H(q[0],q[1])+.3,q[1]])));
const RT=G.rt,ch=['전통시장>중앙동 당산','중앙동 당산>중거리 당산','중거리 당산>판소리박물관','판소리박물관>신재효 고택','신재효 고택>공북루'],tp=[];let tl=0;const marks=[[0,'전통시장']];
ch.forEach(k=>{const p=pts(RT[k][1]);tl+=RT[k][0];marks.push([tl,k.split('>')[1]]);tp.push(...dens(p,5))});
{let c=0,i=0;while(i<tp.length-1&&near(...tp[i],0).some(f=>inside(...tp[i],f))){c+=Math.hypot(tp[i+1][0]-tp[i][0],tp[i+1][1]-tp[i][1]);i++}tp.splice(0,i);tl=Math.round(tl-c);marks.forEach((m,j)=>{if(j)m[0]-=c})}// 시장 건물 안에서 시작하던 앞머리를 덜어 내고 문밖에서 걷기를 시작합니다
const townP=onLand(tp);
const xP=k=>onLand(dens(pts(RT[k][1]),5));
const WK={wall:{P:wallP,t:'성벽 걷기',n:1684},town:{P:townP,t:'읍내 걷기 · 시장에서 공북루까지',n:tl,m:marks},tolib:{P:xP('공북루>황윤석도서관'),t:'공북루에서 도서관까지',n:RT['공북루>황윤석도서관'][0],m:[[0,'공북루'],[RT['공북루>황윤석도서관'][0],'고창황윤석도서관']]},tohy:{face:1,P:xP('황윤석도서관>향교'),t:'도서관에서 향교까지',n:RT['황윤석도서관>향교'][0],m:[[0,'고창황윤석도서관'],[RT['황윤석도서관>향교'][0],'고창향교']]}};
for(const k of['town','tolib','tohy']){const w=.9,p=dens(WK[k].P.p.map(q=>[q[0],q[2]]),5).filter((q,i,a)=>!i||Math.hypot(q[0]-a[i-1][0],q[1]-a[i-1][1])>.4);const R=new Acc,e=(i,s)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=p[i][0]-(b[1]-a[1])/l*w*s,z=p[i][1]+(b[0]-a[0])/l*w*s;return[x,H(x,z)+.4,z]};for(let i=0;i<p.length-1;i++)R.quad(e(i,-1),e(i,1),e(i+1,1),e(i+1,-1),'#ff3f7d')
 const rib=WK[k].rib=R.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));rib.castShadow=rib.receiveShadow=false}

/* 이름표와 목록 */
const lab=$('labels'),PL_=window.PLACES;let cur=null,showL=true;
for(const p of PL_){const[x,z]=ll(...p.p);p.x=x;p.z=z;p.y=H(x,z);p.top=p.y+({gate:13,east:13,west:13,mt:30,dol:10,lake:8,lib:15,market:12,pan:16,dang1:6,dang2:6,dang3:9,bamboo:17}[p.id]||11);const b=document.createElement('button');b.textContent=p.n;b.id='l-'+p.id;b.tabIndex=-1;b.onclick=()=>go(p);lab.append(b);p.el=b;p.w=0}
{let g='';for(const p of PL_){if(p.g!=g){g=p.g;const h=document.createElement('h3');h.textContent=g;$('list').append(h)}const b=document.createElement('button');b.id='p-'+p.id;b.textContent=p.n;b.onclick=()=>go(p);$('list').append(b);p.li=b}}
function card(p){const c=$('card');c.textContent='';const add=(t,x,o=c)=>{const e=document.createElement(t);if(x)e.textContent=x;o.append(e);return e};
 if(!p){add('h2','돌담 위에서 내려다보는 고을');add('p','고창읍성을 가운데 두고 동으로 방장산과 석정온천, 서로 고인돌 유적까지 담았습니다. 이름표나 아래 목록을 누르면 그곳으로 날아갑니다.');add('h3','새로 열린 곳');add('p','고창황윤석도서관 안으로 들어가 지하부터 2층까지 열두 곳을 걸어 보실 수 있습니다.');const d=add('div');d.className='act';add('button','도서관 안으로 들어가기',d).onclick=()=>{go(PL_.find(p=>p.id=='lib'));enter()};return}
 add('h2',p.n);add('p',p.t);if(p.f.length){const d=add('dl');for(const[a,b]of p.f){const r=add('div','',d);add('dt',a,r);add('dd',b,r)}}if(p.id=='lib'){const d=add('div');d.className='act';for(const[t,f]of[['도서관 안으로 들어가기',enter],['공북루에서 도서관까지 걷기',()=>start('tolib')],['도서관에서 향교까지 걷기',()=>start('tohy')]])add('button',t,d).onclick=f}
 const a=add('a','근거 자료 보기');a.href=p.s;a.target='_blank';a.rel='noopener'}
let fly=null;
function enter(){stop();ctl.enabled=false;$('tip').hidden=true;LIB.open()}
LIB.init({ren,stage,TI,SE,sky:skyM,mob,calm,now:()=>[season,time],fit:()=>fit(),back:w=>{ctl.enabled=true;dirty=true;lt.x=1e9;fit();const p=PL_.find(p=>p.id=='lib');if(w)start(w);else{go(p);fly.t0=-1e9}}});
function goto(tx,ty,tz,d,a,e,ms=2200){a*=Math.PI/180;e*=Math.PI/180;const t=new T.Vector3(tx,ty,tz),c=new T.Vector3(tx+Math.sin(a)*Math.cos(e)*d,ty+Math.sin(e)*d,tz-Math.cos(a)*Math.cos(e)*d);c.y=Math.max(c.y,H(c.x,c.z)+6);
 if(calm)ms=1;const D=Math.hypot(t.x-ctl.target.x,t.z-ctl.target.z);fly={t0:performance.now(),ms:ms+Math.min(2500,D*.5),a:cam.position.clone(),b:c,ta:ctl.target.clone(),tb:t,up:Math.min(900,D*.28)};ctl.enabled=false}
function go(p,keep){if(!keep)stop();cur=p;card(p);for(const q of PL_){q.li.setAttribute('aria-current',q==p);q.el.classList.toggle('on',q==p)}if(!keep)$('side').scrollTop=0;const m=innerWidth<761?1.25:1;goto(p.x,p.y+Math.min(6,p.d*.06),p.z,p.d*m,p.a,p.e)}

/* 움직임 */
let walk=null,tour=null;
function stop(){walk=null;tour=null;$('walk').hidden=true;ctl.enabled=true;fly=null;cam.near=2;cam.updateProjectionMatrix();$('bTour').textContent='둘러보기'}
function start(k){stop();const w=k=='wall';walk={k,P:WK[k].P,s:0,run:!calm,v:w?11:9,look:w?-.3:0,tilt:w?-.08:0};ctl.enabled=false;cam.near=.4;cam.updateProjectionMatrix();$('walk').hidden=false;$('wT').textContent=WK[k].t;$('wP').hidden=false;$('wL').hidden=true;$('wP').textContent=walk.run?'멈춤':'걷기';$('tip').hidden=true}
$('wL').onclick=enter;$('bWalk').onclick=()=>start('wall');$('bTown').onclick=()=>start('town');$('wX').onclick=()=>{const p=cam.position.clone();stop();goto(p.x,H(p.x,p.z),p.z,160,-28,35)};
$('wP').onclick=()=>{walk.run=!walk.run;if(walk.s>=walk.P.n-1)walk.s=0;$('wP').textContent=walk.run?'멈춤':'걷기'};$('wR').oninput=e=>{walk.s=walk.P.n*e.target.value/1000;walk.jump=1};
$('bTour').onclick=()=>{if(tour){stop();return}stop();tour={i:0,l:['gate','pung','gaek','bamboo','shin','pan','hyang','market','lib','garden','lake','spa','mt','dol','dosan'],t:0};$('bTour').textContent='그만 보기';go(PL_.find(p=>p.id==tour.l[0]),1);$('side').scrollTop=0};
let drag=null,moved=0;const el=ren.domElement;
el.addEventListener('pointerdown',e=>{if(LIB.on)return;drag=[e.clientX,e.clientY];moved=0;$('tip').hidden=true;if(tour)stop();if(fly){fly=null;if(!walk)ctl.enabled=true}});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);drag=[e.clientX,e.clientY];if(walk){walk.look-=dx*.004;walk.tilt=Math.max(-.7,Math.min(.5,walk.tilt-dy*.003))}});
addEventListener('pointerup',e=>{if(drag&&moved<6&&e.target==el&&!walk)tap(e);drag=null});
el.addEventListener('wheel',()=>{if(LIB.on)return;if(tour)stop();if(fly){fly=null;ctl.enabled=!walk}},{passive:true});
const ray=new T.Raycaster;function tap(e){const r=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const h=ray.intersectObjects([mW,mL,mQ,...patches.map(p=>p.me)])[0];if(!h||h.object!=mW&&h.object!=mL)return;const f=h.faceIndex*9,k=h.object==mW?1:3,o=own.find(q=>f>=q[k]&&f<q[k+1]);if(!o)return;
 const t=$('tip'),n=G.b[o[0]][3];t.textContent=(n&&!/^[\d가-하]{1,4}동?$/.test(n)?n:n?n+' (공동주택)':'이름 기록이 없는 건물')+' · 높이 약 '+Math.round(o[5])+'m';t.style.left=Math.max(110,Math.min(r.width-110,e.clientX-r.left))+'px';t.style.top=e.clientY-r.top+'px';t.hidden=false}
const zoom=k=>{if(walk)return;fly=null;ctl.enabled=true;cam.position.sub(ctl.target).multiplyScalar(k).add(ctl.target)};$('nIn').onclick=()=>zoom(.7);$('nOut').onclick=()=>zoom(1.4);
$('nN').onclick=()=>{if(walk)return;const v=cam.position.clone().sub(ctl.target),d=v.length();goto(ctl.target.x,ctl.target.y,ctl.target.z,d,180,Math.asin(v.y/d)*57.3,700)};
$('nL').onclick=()=>{showL=!showL;$('nL').setAttribute('aria-pressed',showL);$('nL').style.opacity=showL?1:.55};
let dirty=true;const lt=new T.Vector3(1e9,0,0);let ld=0;
function shade(){const c=walk?cam.position:ctl.target,d=walk?120:cam.position.distanceTo(ctl.target),r=Math.max(70,Math.min(1600,d*1.1));if(!dirty&&lt.distanceTo(c)<r*.15&&Math.abs(ld-r)<r*.15)return;dirty=false;lt.copy(c);ld=r;const s=sun.shadow.camera,v=TI[time].dir;s.left=s.bottom=-r;s.right=s.top=r;s.near=10;s.far=6000;s.updateProjectionMatrix();sun.target.position.copy(c);sun.position.set(c.x+v[0]*2500,c.y+v[1]*2500,c.z+v[2]*2500);sun.shadow.normalBias=r/900+.05;ren.shadowMap.needsUpdate=true}
let VW=1,VH=1;const fit=()=>{VW=stage.clientWidth||1;VH=stage.clientHeight||1;ren.setSize(VW,VH);cam.aspect=VW/VH;cam.fov=VW<VH?58:48;cam.updateProjectionMatrix();LIB.fit(VW,VH)};const roS=new ResizeObserver(fit);roS.observe(stage);fit();
// 단추와 안내판이 차지한 자리입니다. 이 자리에 걸리는 이름표는 감추어 글자가 반쯤 가려지지 않게 합니다
let UI=[];const uiEl=[document.querySelector('.bar'),$('nav'),$('walk'),$('cr')],uiBox=()=>{const s=stage.getBoundingClientRect();UI=uiEl.flatMap(e=>[...(e.id=='walk'||e.id=='cr'?[e]:e.children)]).map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-s.left,r.top-s.top,r.right-s.left,r.bottom-s.top])};
{const o=new ResizeObserver(uiBox);[stage,...uiEl].forEach(e=>o.observe(e))}uiBox();
const pv=new T.Vector3,ordr=[...PL_].sort((a,b)=>b.pr-a.pr);
// 걷는 동안에는 목적지 이름표를 가장 먼저 놓고, 위쪽 단추에 걸리면 그 아래로 내립니다
const goal=()=>walk&&WK[walk.k].m?PL_.find(p=>p.n.startsWith(WK[walk.k].m.slice(-1)[0][1])):null;
function labels(){const used=[],gl=goal();for(const p of p0()){const d=cam.position.distanceTo(pv.set(p.x,p.top,p.z));pv.project(cam);let ok=showL&&pv.z<1&&Math.abs(pv.x)<1.02&&Math.abs(pv.y)<1&&(p==cur||d<(p.pr>=7?9000:p.pr>=5?3200:1100));
  if(walk&&d<14)ok=false;if(ok){const w=p.w||(p.w=p.n.length*14+22),x=(pv.x+1)/2*VW;let y=(1-pv.y)/2*VH-44;if(p==gl)for(const r of UI)if(r[1]<40&&x+w/2>r[0]&&x-w/2<r[2]&&y<r[3])y=r[3]+4;if(UI.some(r=>x+w/2>r[0]&&x-w/2<r[2]&&y+28>r[1]&&y<r[3])||p!=cur&&used.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2+4&&Math.abs(q[1]-y)<32))ok=false;else{used.push([x,y,w]);p.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`}}
  const v=ok?'visible':'hidden';if(p.vis!=v)p.el.style.visibility=p.vis=v}}
const p0=()=>{const f=[...new Set([goal(),cur])].filter(Boolean);return f.length?[...f,...ordr.filter(p=>!f.includes(p))]:ordr};
let last=performance.now();const vA=new T.Vector3,vB=new T.Vector3;let yaw=null;
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(LIB.on){LIB.step(dt);requestAnimationFrame(frame);return}
 if(fly){let t=Math.min(1,(now-fly.t0)/fly.ms);const e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;cam.position.lerpVectors(fly.a,fly.b,e);cam.position.y+=Math.sin(Math.PI*e)*fly.up;ctl.target.lerpVectors(fly.ta,fly.tb,e);const g=H(cam.position.x,cam.position.z)+4;if(cam.position.y<g)cam.position.y=g;cam.lookAt(ctl.target);if(t>=1){fly=null;ctl.enabled=!walk}}
 else if(walk){const w=walk,P=w.P;if(w.run){w.s+=w.v*dt;if(w.s>=P.n){w.s=P.n;w.run=false;$('wP').textContent='다시 걷기';$('wL').hidden=w.k!='tolib'}}const a=at(P,w.s),b=at(P,Math.min(P.n,w.s+16)),gd=w.k=='wall'?Math.min(...[gN,gW,gE].map(o=>Math.hypot(o.x-a[0],o.z-a[2]))):0,up=w.k=='wall'?1.7+1.7*Math.min(1,Math.max(0,(gd-9)/14)):EYE+a[3];if(w.s>P.n-17){const c=at(P,P.n-18);b[0]=a[0]+a[0]-c[0]||b[0];b[2]=a[2]+a[2]-c[2]||b[2];b[1]=a[1]}
  let ya=Math.atan2(b[0]-a[0],b[2]-a[2]);
  // 향교 길은 길가에서 끝나므로 도착이 가까우면 향교 쪽으로 천천히 고개를 돌립니다. 다른 길은 돌리면 벽을 코앞에서 보게 되어 그대로 둡니다
  {const g=WK[w.k].face&&goal(),t=Math.min(1,Math.max(0,(w.s-P.n+12)/12));if(g&&t){const d=((Math.atan2(g.x-a[0],g.z-a[2])-ya+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;ya+=d*t*t*(3-2*t)}}
  if(yaw==null||w.jump||!w.on)yaw=ya;w.on=1;w.jump=0;let df=((ya-yaw+Math.PI)%(6.28319)+6.28319)%6.28319-Math.PI;yaw+=df*Math.min(1,dt*2.2);
  const y=a[1]+up;w.y=w.y==null?y:w.y+(y-w.y)*Math.min(1,dt*5);cam.position.set(a[0],Math.max(w.y,a[1]+1.4),a[2]);const q=yaw+w.look,k=w.tilt-.06-(w.k=='wall'?0:a[3]*.025);cam.lookAt(a[0]+Math.sin(q)*20,cam.position.y+k*20,a[2]+Math.cos(q)*20);ctl.target.set(b[0],b[1],b[2]);
  $('wR').value=w.s/P.n*1000;const tot=WK[w.k].n,dn=Math.round(w.s/P.n*tot);let tx=dn.toLocaleString('ko')+' / '+tot.toLocaleString('ko')+'m';if(w.k=='wall'){tx+=w.s<w.P.n*.02?' · 한 바퀴 돌면 다리 병이 낫고, 두 바퀴면 무병장수, 세 바퀴면 극락왕생이라 전합니다':' · 끌어서 사방을 둘러보십시오'}else{const m=WK[w.k].m.find(q=>q[0]>=dn);tx+=a[3]>3?' · 골목이 좁아 지붕 위에서 봅니다':m?' · 다음은 '+m[1]:''}if($('wS').textContent!=tx)$('wS').textContent=tx}
 else{ctl.update();const g=H(cam.position.x,cam.position.z)+2.5;if(cam.position.y<g)cam.position.y=g;const t=ctl.target;t.x=Math.max(X0+100,Math.min(X0+(NX-6)*S,t.x));t.z=Math.max(Z0+100,Math.min(Z0+(NZ-6)*S,t.z));
  if(tour){tour.t+=dt;vA.copy(cam.position).sub(t).applyAxisAngle(vB.set(0,1,0),calm?0:dt*.07);cam.position.copy(t).add(vA);if(tour.t>8){tour.t=0;tour.i=(tour.i+1)%tour.l.length;go(PL_.find(p=>p.id==tour.l[tour.i]),1);$('side').scrollTop=0}}}
 sky.position.copy(cam.position);for(const k in WK)if(WK[k].rib)WK[k].rib.visible=walk?walk.k==k:k=='town';shade();ren.render(sc,cam);labels();requestAnimationFrame(frame)}
window.__m={enter,cam,ctl,ren,go:i=>go(PL_.find(p=>p.id==i)),start,setSeason,setTime,H,walk:()=>walk,wallP,tl,fin:()=>{if(fly)fly.t0=-1e9},n:[br.length,bf.length,pi.length,dols.length,fl.length,own.length,Object.keys(G.sp).length]};
card(null);setSeason('봄');setTime('낮');ctl.target.set(60,62,150);{const m=VW<VH?1.35:1;cam.position.set(60-330*m,62+330*m,150-560*m)}
$('load').remove();requestAnimationFrame(frame);const byHash=()=>{if(location.hash=='#library'&&!LIB.on){go(PL_.find(p=>p.id=='lib'));enter()}};byHash();addEventListener('hashchange',byHash)}
