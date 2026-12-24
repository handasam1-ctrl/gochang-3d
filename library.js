'use strict';
/* 고창황윤석도서관 — 바깥 모형과 내부 관람 장면. 단위는 m, x는 서→동, z는 북→남, 1층 바닥이 0이다. */
window.LIB=(()=>{const T=THREE,L=92,W=19.3,F2=4,FB=-5.4,FY=[FB,0,F2],$=i=>document.getElementById(i);
const RH=13.4,SL=.55,rz=x=>14.2-.072*x,roof=(x,z)=>RH-SL*Math.abs(z-rz(x));           // 비스듬한 용마루
const TA=.2434,wz=x=>2+TA*(x-10.3),AN=Math.atan(TA),CA=Math.cos(AN),SA=Math.sin(AN);    // 대각선 책장벽
const WX0=10.5,WX1=78.4,wtop=x=>Math.min(roof(x,wz(x))-.95,x<46.6?4.6+(x-10.3)*.215:12.4-(x-46.6)*.232);
const vp=(x,v)=>[x-v*SA,wz(x)+v*CA];                                                    // 벽 위 x 지점에서 남쪽으로 v만큼
const OP=[[[24.9,30.5],[34.6,36.8],[43.6,48.9],[54.6,56.6],[62.6,65.2]],[[25.4,30],[36.4,38.4],[42.6,51.4]]];
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,cc={},col=h=>cc[h]||(cc[h]=(()=>{const c=new T.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b]})());
const WOOD='#a8683a',WOOD2='#945a31',CREAM='#ece6da',WHITE='#eeece6',FLOOR='#958c89',DARK='#2b2e31',CONC='#a8a69f',SEAT='#d9d8d3',GRAY='#8d9092';

class Geo{constructor(){this.p=[];this.c=[];this.u=[]}
 quad(a,b,c,d,h,s=1,s2=s,uv){this.p.push(...a,...b,...c,...a,...c,...d);if(uv){const[x,y,X,Y]=uv;this.u.push(x,y,X,y,X,Y,x,y,X,Y,x,Y)}const k=col(h),f=q=>this.c.push(k[0]*q,k[1]*q,k[2]*q);f(s);f(s);f(s2);f(s);f(s2);f(s2)}
 tri(a,b,c,h,s=1){this.p.push(...a,...b,...c);const k=col(h);for(let i=0;i<3;i++)this.c.push(k[0]*s,k[1]*s,k[2]*s)}
 // 밑면 가운데가 (x,y,z)인 상자. an은 x축이 z쪽으로 도는 각
 box(x,y,z,w,h,d,c,an=0,t=c){const C=Math.cos(an),S=Math.sin(an),f=(i,j,k)=>[x+i*w/2*C-k*d/2*S,y+j*h,z+i*w/2*S+k*d/2*C],lo=h>1.4?.8:.94,A=f(-1,0,1),B=f(1,0,1),D=f(1,0,-1),E=f(-1,0,-1),a=f(-1,1,1),b=f(1,1,1),e=f(1,1,-1),g=f(-1,1,-1);
  this.quad(A,B,b,a,c,lo,1);this.quad(D,E,g,e,c,lo,1);this.quad(B,D,e,b,c,lo,1);this.quad(E,A,a,g,c,lo,1);this.quad(a,b,e,g,t);this.quad(E,D,B,A,c,.72)}
 cyl(x,y,z,r,h,c,r2=r,n=14,t=c){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(q,R,Y)=>[x+Math.cos(q)*R,Y,z+Math.sin(q)*R];this.quad(p(b,r,y),p(a,r,y),p(a,r2,y+h),p(b,r2,y+h),c,.9,1);this.tri(p(b,r2,y+h),p(a,r2,y+h),[x,y+h,z],t)}}
 ball(x,y,z,r,c,sy=1){const n=10,m=6,p=(i,j)=>{const a=i/n*6.2832,b=j/m*3.1416;return[x+Math.cos(a)*Math.sin(b)*r,y+Math.cos(b)*r*sy,z+Math.sin(a)*Math.sin(b)*r]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)this.quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),c)}
 // 두 점을 잇는 들보(폭 w, 높이 h)
 beam(a,b,w,h,c){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),s=new T.Vector3(-d.z,0,d.x).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize();if(u.y<0)u.negate();u.multiplyScalar(h/2);
  const f=(P,i,j)=>[P.x+s.x*i+u.x*j,P.y+s.y*i+u.y*j,P.z+s.z*i+u.z*j],q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const m=q[i],n=q[(i+1)%4];this.quad(f(A,...m),f(A,...n),f(B,...n),f(B,...m),c,i==0?.8:1)}this.quad(...q.map(m=>f(A,...m)),c);this.quad(...q.map(m=>f(B,...m)),c)}
 // 다각형 바닥판
 slab(out,holes,y,th,top,bot,edge){const V=a=>a.map(p=>new T.Vector2(p[0],p[1])),o=V(out),h=holes.map(V),all=[...out,...holes.flat()];for(const t of T.ShapeUtils.triangulateShape(o,h)){const P=(i,Y)=>[all[i][0],Y,all[i][1]];this.tri(P(t[0],y),P(t[1],y),P(t[2],y),top);this.tri(P(t[0],y-th),P(t[1],y-th),P(t[2],y-th),bot)}
  for(const r of[out,...holes])r.forEach((p,i)=>{const q=r[(i+1)%r.length];this.quad([p[0],y-th,p[1]],[q[0],y-th,q[1]],[q[0],y,q[1]],[p[0],y,p[1]],edge)})}
 mesh(m){if(!this.p.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(this.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.computeVertexNormals();this.p=this.c=this.u=null;return new T.Mesh(g,m)}}

/* ── 겉모습: 지도와 내부 장면이 함께 쓴다 ── */
const FX=[];for(let i=0;i<21;i++)FX.push(2.2+i*4.38);
function shell(s,g,r){ // s 벽·기둥, g 유리, r 지붕
 const X0=-1.6,X1=93.8,ez=1.3,K=.75,a=14.5,b=78.5,P=(x,z,o)=>[x,roof(x,z)+o,z];
 for(const[u,v,k]of[[X0,a,0],[a,b,K],[b,X1,0]])for(const q of[-1,1]){const e=q<0?-ez:W+ez,A=P(u,rz(u)+q*k,.32),B=P(v,rz(v)+q*k,.32),C=P(v,e,.32),D=P(u,e,.32),dn=p=>[p[0],p[1]-.3,p[2]];
  r.quad(A,B,C,D,DARK);r.quad(...[A,B,C,D].map(dn),'#dcc9a2');r.quad(D,C,dn(C),dn(D),DARK);if(k)r.quad(A,B,dn(B),dn(A),WOOD);if(u==X0)r.quad(A,D,dn(D),dn(A),DARK);if(v==X1)r.quad(B,C,dn(C),dn(B),DARK)}
 for(let x=16;x<78;x+=2.05)r.beam(P(x,rz(x)-K,.3),P(x,rz(x),.3),.07,.1,DARK),r.beam(P(x,rz(x),.3),P(x,rz(x)+K,.3),.07,.1,DARK);
 g.quad(P(a,rz(a)-K,.34),P(b,rz(b)-K,.34),P(b,rz(b),.34),P(a,rz(a),.34),'#cfe6f2');g.quad(P(a,rz(a),.34),P(b,rz(b),.34),P(b,rz(b)+K,.34),P(a,rz(a)+K,.34),'#cfe6f2');
 for(let x=4;x<88;x+=2.1){const z0=rz(x)+1.5;for(let z=z0;z<W-.6;z+=1.25)if(z+1.15<W+.8)r.quad(P(x,z,.38),P(x+2,z,.38),P(x+2,z+1.15,.38),P(x,z+1.15,.38),(x*7+z*3|0)%5?'#1e2a44':'#243250')}
 // 나무 뼈대 스물한 틀
 for(const x of FX){const R=rz(x),h=.72,up=(z,o)=>[x,roof(x,z)-o,z];
  r.beam(up(W+1,.42),up(R,.42),.27,h,WOOD);r.beam(up(-1,.42),up(R,.42),.27,h,WOOD);
  s.box(x,0,W-.45,.3,roof(x,W-.45)-.4,.72,WOOD);s.box(x,x<8?0:F2-.4,.45,.3,roof(x,.45)-.4-(x<8?0:F2-.4),.6,WOOD)}
 for(const t of[.34,.67])for(const q of[0,W]){const z=x=>rz(x)+(q-rz(x))*t;r.beam([X0+.6,roof(X0+.6,z(X0+.6))-.2,z(X0+.6)],[X1-.6,roof(X1-.6,z(X1-.6))-.2,z(X1-.6)],.16,.3,WOOD2)}
 for(const z of[.3,W-.3])r.beam([X0+.5,roof(X0+.5,z)-.35,z],[X1-.5,roof(X1-.5,z)-.35,z],.2,.45,WOOD);
 // 남쪽과 북쪽 유리벽
 const face=(z,x0,x1,y0)=>{for(let i=0;i<FX.length;i++){const A=Math.max(x0,FX[i]),B=Math.min(x1,FX[i+1]??L);if(B-A<.4)continue;const m=(A+B)/2;g.quad([A,y0,z],[B,y0,z],[B,roof(B,z),z],[A,roof(A,z),z],'#dcebf0');
   s.box(m,y0,z,.1,roof(m,z)-y0,.26,WOOD2);for(const y of[y0+1.05,F2,F2+2.9,9.2])if(y>y0+.5&&y<roof(m,z)-.5)s.box(m,y,z,B-A,.09,.16,WOOD2);s.box(m,y0,z,B-A,.12,.2,DARK)}};
 face(W-.06,6.8,L,0);face(.06,2.2,L,F2);
 s.box((2.2+L)/2,-.3,.05,L-2.2,F2+.2,.32,CONC); // 흙을 받치는 북쪽 벽
 // 서쪽: 어긋난 두 장의 콘크리트 벽
 const slant=(x,z0,z1,h0,h1,t)=>{const f=(i,z,y)=>[x+i*t/2,y,z];for(const i of[-1,1])s.quad(f(i,z0,0),f(i,z1,0),f(i,z1,h1),f(i,z0,h0),'#b3b0a8',.8,1);s.quad(f(-1,z0,h0),f(1,z0,h0),f(1,z1,h1),f(-1,z1,h1),'#bdbab2');s.quad(f(-1,z0,0),f(1,z0,0),f(1,z0,h0),f(-1,z0,h0),CONC,.8,1);s.quad(f(-1,z1,0),f(1,z1,0),f(1,z1,h1),f(-1,z1,h1),CONC,.8,1)};
 slant(2.2,.2,11.8,4.4,9.6,.42);slant(6.8,5.4,17.3,8.1,8.6,.75);
 const pane=(x,z0,z1,y0,y1)=>{g.quad([x,y0(z0),z0],[x,y0(z1),z1],[x,Math.max(y0(z1),y1(z1)),z1],[x,Math.max(y0(z0),y1(z0)),z0],'#dcebf0')},rf=x=>z=>roof(x,z);
 pane(2.2,.1,11.8,z=>4.4+(z-.2)*.448,rf(2.2));pane(6.8,11.8,rz(6.8),z=>8.35,rf(6.8));pane(6.8,rz(6.8),17.3,z=>8.5,rf(6.8));pane(6.8,17.3,W,z=>0,rf(6.8));
 // 바람막이 문: 두 벽 사이
 g.quad([2.4,2.5,11.8],[6.5,2.5,11.8],[6.5,roof(6.5,11.8),11.8],[2.4,roof(2.4,11.8),11.8],'#dcebf0');g.quad([2.4,0,11.8],[3.5,0,11.8],[3.5,2.5,11.8],[2.4,2.5,11.8],'#dcebf0');g.quad([5.5,0,11.8],[6.5,0,11.8],[6.5,2.5,11.8],[5.5,2.5,11.8],'#dcebf0');
 for(const x of[3.5,5.5])s.box(x,0,11.8,.08,2.5,.12,DARK);s.box(4.45,2.5,11.8,4.1,.16,.3,DARK);
 // 동쪽: 아래는 흙벽, 위는 유리와 잿빛 벽
 s.box(L,-.3,W/2,.36,F2+.1,W,CONC);pane(L,0,5.6,z=>F2,rf(L));pane(L,5.6,7.7,z=>F2+2.5,rf(L));pane(L,15,W,z=>F2,rf(L));
 {const z0=7.7,z1=15,f=(o,z)=>[[L+o,F2,z],[L+o,roof(L,z),z]];for(const o of[-.18,.18]){const[A,B]=f(o,z0),[C,D]=f(o,z1);s.quad(A,C,D,B,'#a3a5a8',.85,1)}const[A,B]=f(-.18,z0),[C,D]=f(.18,z0);s.quad(A,C,D,B,'#a3a5a8')}
 s.box(L+.9,F2+2.55,7.3,2.2,.14,4,'#a3a5a8');for(const z of[1.9,3.8,5.6,7.7])s.box(L,F2,z,.12,z>5?2.5:roof(L,z)-F2-.3,.1,DARK)}

const gM=o=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,...o});
function exterior(){const s=new Geo,g=new Geo,r=new Geo;shell(s,g,r);const o=new T.Group;for(const[q,m]of[[s,gM()],[r,gM()],[g,o.userData.glass=new T.MeshLambertMaterial({color:'#50666e',emissive:'#ffc27a',emissiveIntensity:0,side:T.DoubleSide})]]){const e=q.mesh(m);e.castShadow=q!=g;e.receiveShadow=true;o.add(e)}return o}

/* ── 관람 코스 ── */
const ST=[
{n:'서쪽 앞마당',f:1,p:[-13,17.5],l:[16,6,10],t:'도서관은 동서로 약 92m를 뻗은 한 지붕 집입니다. 유현준 건축가는 종묘 정전의 긴 수평선에서 실마리를 얻었고, 안에 들어서면 큰 나무 그늘에서 책을 읽는 느낌이 들기를 바랐다고 합니다.',d:[
 ['끝이 보이지 않는 지붕',[60,8,18],'남쪽 처마는 서쪽에서 높고 동쪽으로 갈수록 낮아집니다. 걸음을 옮길 때마다 집의 표정이 달라지는 까닭입니다.'],
 ['틀어진 용마루',[3,13,14],'용마루가 벽과 나란하지 않고 비스듬히 지나갑니다. 그래서 어느 자리에서 잘라도 단면이 서로 다릅니다.']]},
{n:'어긋난 두 벽',f:1,p:[4.5,13.8],l:[4.4,2.6,3],t:'정문은 곧장 뚫려 있지 않습니다. 어긋나게 선 콘크리트 벽 두 장 사이로 몸을 한 번 틀어 들어갑니다. 바깥의 소란을 벽 뒤에 내려놓는 짧은 길입니다.',d:[
 ['거친 콘크리트',[2.4,3,7],'차가운 벽을 먼저 지나게 해 안쪽 나무의 따뜻함이 더 또렷해집니다.'],
 ['처마를 받친 나무 기둥',[2.2,6,18.6],'굵은 나무 기둥이 처마 끝까지 올라갑니다. 이 뼈대가 집 끝까지 되풀이됩니다.']]},
{n:'들머리 홀',f:1,p:[8.8,3.6],l:[40,6,13],t:'벽을 돌아서는 순간 긴 공간이 한꺼번에 열립니다. 왼쪽은 책으로 쌓은 벽, 오른쪽은 나무 기둥과 창, 머리 위로는 하늘빛이 드는 틈입니다. 안내대에서 층별 안내를 받고 시작하십시오.',d:[
 ['안내대',[13,1,7.2],'대출과 회원 가입, 시설 이용을 묻는 곳입니다. 입장료는 없습니다.'],
 ['비스듬한 큰 벽',[30,5,6.4],'책장벽이 건물을 대각선으로 가릅니다. 남쪽은 높고 트인 열람실, 북쪽은 아늑한 방들이 됩니다.']]},
{n:'황윤석과 이재난고',f:1,p:[17.2,11.6],l:[17.2,1.5,16],t:'이재 황윤석(1729–1791)은 열 살 무렵부터 세상을 떠나기 이틀 전까지 쉰세 해를 기록한 학자입니다. 그 기록이 ‘이재난고’입니다. 입구 가까이에 복사본을 보여 주는 자리가 있습니다.',d:[
 ['쉰세 해의 일기',[14.9,1.7,16.6],'천문과 지리, 셈법과 의학, 말과 노래, 물건값까지 적었습니다. 책 수는 백과사전에 50책 6천 장, 언론 보도에 57권으로 달리 적혀 있습니다.'],
 ['이수신편',[17.2,1.7,16.6],'젊은 시절부터 엮은 백과사전식 과학책입니다. 셈법과 천문 계산을 비중 있게 다룹니다.'],
 ['펼친 책 진열대',[17.2,1,13.9],'진열대와 해설판은 이해를 돕고자 이 지도에서 꾸민 것입니다. 실제 전시물은 도서관에서 확인하십시오.']]},
{n:'책의 산 아래',f:1,p:[33,14.6],l:[43,6.5,10],t:'이 도서관의 얼굴입니다. 가운데가 가장 높고 양 끝으로 낮아지는 책장벽이 산의 능선처럼 솟습니다. 흔히 ‘북마운틴’이라 부릅니다. 고개를 들어 능선이 지붕과 만나는 곳을 보십시오.',d:[
 ['능선이 용마루를 만나는 곳',[46.6,12,10.8],'대각선 벽과 비스듬한 용마루가 여기서 엇갈립니다. 산이 가장 높은 자리입니다.'],
 ['벽에 난 문',[46,1.5,10.6],'책장 사이가 군데군데 트여 있어 북쪽 방들로 오갈 수 있습니다.'],
 ['공중의 길',[36,4.6,10.6],'벽 앞에 매달린 좁은 길이 2층 회랑입니다. 조금 뒤에 저 위를 걷습니다.']]},
{n:'남쪽 창가 열람실',f:1,p:[47.5,17],l:[62,3.4,18.9],t:'나무 기둥이 줄지어 선 남쪽 창가입니다. 맞은편의 책장벽과 짝을 이루어 공간이 더 깊어 보입니다. 긴 책상에서 함께 읽어도 좋고, 기둥 사이 안락의자에서 혼자 머물러도 좋습니다.',d:[
 ['기둥 사이의 안락의자',[53.5,.8,18],'많은 사람 속에서도 혼자 있을 수 있는 자리입니다. 오래 머물 사람에게 권합니다.'],
 ['머리 위의 빛 틈',[50,13.2,10.6],'용마루를 따라 길게 유리를 끼웠습니다. 해가 움직이면 책장벽 위의 빛도 함께 움직입니다.'],
 ['긴 흰 책상',[41,.8,15],'여럿이 나란히 앉는 큰 책상입니다.']]},
{n:'어린이자료실',f:1,p:[31,4.6],l:[25,1.15,1.6],t:'책장벽의 문을 지나면 높던 천장이 낮아지고 소리도 부드러워집니다. 낮은 책장과 둥근 자리, 쿠션을 둔 어린이의 방입니다. 신을 벗고 앉는 자리에서는 안내를 따르십시오.',d:[
 ['둥근 책 둥지',[25,.7,2.8],'아이가 몸을 묻고 책을 읽을 만한 낮고 둥근 자리입니다.'],
 ['아이 눈높이의 책장',[34.5,.8,3],'손이 닿는 높이에 책을 두어 스스로 고르게 합니다.']]},
{n:'지하 마주침공간과 강당',f:0,p:[48.3,9.6],l:[57,-4.4,13.5],t:'지하는 고을 사람들이 모이는 층입니다. 작은 전시와 발표가 열리는 마주침공간을 지나면 다목적강당이 나옵니다. 배움실과 동아리실도 이 층에 있습니다.',d:[
 ['계단식 객석',[56,-4.6,13],'강연과 공연, 영화를 함께 보는 자리입니다. 행사가 없을 때는 닫혀 있을 수 있습니다.'],
 ['무대와 화면',[45.4,-3.4,13],'행사 일정은 도서관에 전화로 확인하십시오.',[50.2,13.2]]]},
{n:'계단식 서가',f:1,p:[61,12.2],l:[72,2.8,13.4],t:'1층과 2층을 잇는 계단이 그대로 서가이고 객석입니다. 한쪽으로는 오르내리고, 넓은 단에는 걸터앉습니다. 만화책이 꽂혀 있다고 하니 아이와 나란히 앉기에 좋겠습니다.',d:[
 ['걸터앉는 넓은 단',[69,2,14],'방석을 놓은 단에 앉아 위아래를 바라보십시오. 지붕 끝까지 시선이 트입니다.'],
 ['계단 옆 책장',[70,3.2,16],'큰 책장벽의 뒷면입니다. 산의 북쪽 비탈인 셈입니다.']]},
{n:'북카페와 책마루',f:2,p:[69,7.6],l:[62,4.9,2.4],t:'북쪽 땅이 한 층 높아서 2층인데도 창밖이 바로 거리 높이입니다. 길가에 벚나무가 늘어서 있어 봄이면 창이 온통 꽃빛입니다. 위쪽 단추에서 계절을 바꾸어 견주어 보십시오.',d:[
 ['벚꽃이 드는 창',[66,6,-3],'봄이면 꽃을 바라보며 책을 읽을 수 있는 창가입니다.'],
 ['무인 카페',[79,5,2.2],'직접 내려 마시는 작은 카페입니다. 음료를 들고 다닐 수 있는 곳은 현장 안내를 따르십시오.'],
 ['나란한 낮은 책장',[61,4.7,4.6],'책장을 낮게 두어 앉은 사람의 눈에도 지붕과 창이 함께 들어옵니다.']]},
{n:'책의 산 회랑',f:2,p:[41,11.2],l:[24,6.4,8.4],t:'책장벽 허리에 매단 길입니다. 한쪽은 손 닿는 책, 한쪽은 유리 난간 너머 아래층입니다. 지붕의 나무 뼈대가 가지처럼 가까이 다가오는, 이 도서관에서 가장 오래 기억될 자리입니다.',d:[
 ['내려다보는 열람실',[36,0.6,16],'방금 걸은 남쪽 열람실이 한눈에 들어옵니다. 사진은 읽는 분들이 나오지 않게 찍어 주십시오.'],
 ['나무 뼈대와 빛 틈',[48,12.6,11.2],'굵은 들보가 용마루에서 만나고 그 사이로 하늘이 보입니다. 들보를 하나씩 세어 보십시오. 이 모형에는 스물한 틀을 세웠습니다.'],
 ['벽 너머의 창',[47,5.4,6],'벽의 트임으로 북쪽 열람실과 창밖까지 겹쳐 보입니다.']]},
{n:'동쪽 쉼터와 나가는 문',f:2,p:[80,14.6],l:[40,9,10],t:'마지막은 돌아보는 자리입니다. 지나온 길이 지붕 아래 한 줄로 이어집니다. 동쪽 문은 2층에서 바로 바깥 땅으로 통합니다. 들어올 때는 1층, 나갈 때는 2층인 셈입니다.',d:[
 ['돌아본 긴 지붕',[46,12.4,10.9],'서쪽 문에서 여기까지 약 90m입니다. 나무 뼈대가 겹겹이 멀어집니다.'],
 ['동쪽 문',[91.6,5.2,6.6],'나가서 북쪽 큰길을 따라가면 고창향교와 옛 고창고등보통학교 강당으로 이어 걸을 수 있습니다.',[82,7]]]}];
const CO=[['한 바퀴','열두 곳 · 권하는 시간 50분',ST.map((_,i)=>i)],['빛과 나무','여섯 곳 · 권하는 시간 25분',[0,1,4,5,10,11]],['아이와 함께','다섯 곳 · 권하는 시간 30분',[2,6,8,9,11]]];

/* ── 내부 장면 ── */
let E=null,sc,cam,hemi,sun,fill,oc,LY={},mats={},trees,built=false;const OB=[[],[],[]];
const ob=(f,x,z,w,d,an=0)=>OB[f].push([x,z,w/2,d/2,Math.cos(an),Math.sin(an)]);
function bookTex(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d'),P=['#f3efe6','#e9e2d2','#fbfaf6','#d9d2c4','#c9583f','#e08a4a','#ecc35a','#7fa56b','#4d8a86','#4c78a8','#2f4d7a','#8a6aa0','#c97b93','#5b4a3f','#33373c','#a9c1cf','#efd9c8'];
 for(let r=0;r<6;r++)for(let q=0;q<5;q++){const X=q*409.6,Y=r*170.66,w=409.6,h=170.66;const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#5f574c');g.addColorStop(1,'#a39a8b');x.fillStyle=g;x.fillRect(X,Y,w,h);
  if(rnd()<.12){for(let i=0;i<3;i++){x.fillStyle=P[rnd()*P.length|0];x.fillRect(X+22+i*128,Y+34,96,h-36);x.fillStyle='#ffffffb0';x.fillRect(X+36+i*128,Y+56,68,10);x.fillRect(X+36+i*128,Y+74,44,6)}continue}
  let u=X+4;const end=X+w-4-(rnd()<.4?rnd()*120:0);let base=P[rnd()*P.length|0];while(u<end-7){const bw=Math.min(end-u,7+rnd()*14),bh=h*(.6+rnd()*.26);if(rnd()<.55)base=P[rnd()*P.length|0];x.fillStyle=base;x.fillRect(u,Y+h-bh,bw,bh);x.fillStyle='#00000030';x.fillRect(u+bw-1.6,Y+h-bh,1.6,bh);x.fillStyle=rnd()<.5?'#ffffff90':'#00000050';x.fillRect(u+bw*.25,Y+h-bh*.84,bw*.5,bh*(.2+rnd()*.25));x.fillStyle='#fffdf5';x.fillRect(u+1,Y+h-20,bw-3,10);u+=bw+.6}}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const cell=(k)=>{const q=k%5,r=(k/5|0)%6;return[q/5+.002,1-(r+1)/6+.003,(q+1)/5-.002,1-r/6-.003]};
// 책장: (x,z) 가운데, 길이 방향 an, 칸 n개, 단 m개
function shelf(l,x,y,z,an,n,m,o={}){const w=o.w||.9,h=.38,d=o.d||.34,two=o.two,D=two?d*2:d,s=LY[l].s,b=LY[l].b,C=Math.cos(an),S=Math.sin(an),c=o.c||WHITE,q=(u,v)=>[x+u*C-v*S,z+u*S+v*C],len=n*w,H=m*h+.12;
 const bx=(u,v,Y,a,e,g,k=c)=>{const p=q(u,v);s.box(p[0],Y,p[1],a,e,g,k,an)};bx(0,two?0:-D/2+.02,y,len,H,.04);for(let i=0;i<=n;i++)bx(-len/2+i*w,0,y,.035,H,D);for(let j=0;j<=m;j++)bx(0,0,y+(j?.08+j*h-.03:0),len,j?.03:.08,D);bx(0,0,y+H-.03,len+.06,.05,D+.05,o.t||c);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const f of two?[1,-1]:[1]){const v=f*(D/2-.06),u0=-len/2+i*w+.02,A=q(f>0?u0:u0+w-.04,v),B=q(f>0?u0+w-.04:u0,v),Y=y+.08+j*h;b.quad([A[0],Y,A[1]],[B[0],Y,B[1]],[B[0],Y+h-.03,B[1]],[A[0],Y+h-.03,A[1]],'#ffffff',1,1,cell(rnd()*30|0))}
 blob(l,x,y,z,len,D,an,1.2);if(o.f!=null)ob(o.f,x,z,len+.1,D+.08,an)}
const blob=(l,x,y,z,w,d,an=0,k=1.25)=>{const C=Math.cos(an),S=Math.sin(an),q=(i,j)=>[x+i*w*k/2*C-j*d*k/2*S,y+.014,z+i*w*k/2*S+j*d*k/2*C];LY[l].d.quad(q(-1,1),q(1,1),q(1,-1),q(-1,-1),'#ffffff',1,1,[0,0,1,1])};
const chair=(l,x,y,z,a,c=SEAT)=>{blob(l,x,y,z,.6,.6,a);const s=LY[l].s,C=Math.cos(a),S=Math.sin(a);s.box(x,y+.42,z,.46,.07,.46,c,a);s.box(x+.2*C,y+.47,z+.2*S,.05,.4,.44,c,a);for(const i of[-1,1])for(const j of[-1,1])s.box(x+i*.18*C-j*.18*S,y,z+i*.18*S+j*.18*C,.03,.43,.03,'#b9bcbd',a)}; // 등받이가 a쪽
const table=(l,f,x,z,w,d,a=0,c='#efeeea',h=.73)=>{const y=FY[f],s=LY[l].s;s.box(x,y+h,z,w,.05,d,c,a);for(const i of[-1,1])s.box(x+i*(w/2-.25)*Math.cos(a),y,z+i*(w/2-.25)*Math.sin(a),.06,h,d*.8,'#d5d5d2',a);ob(f,x,z,w,d,a);blob(l,x,y,z,w,d,a,1.3)};
const arm=(l,f,x,z,a,c='#a9aca9')=>{const y=FY[f],s=LY[l].s,C=Math.cos(a),S=Math.sin(a);s.box(x,y+.18,z,.66,.24,.66,c,a);s.box(x+.3*C,y+.3,z+.3*S,.14,.5,.7,c,a);for(const j of[-1,1])s.box(x-j*.32*S,y+.3,z+j*.32*C,.6,.26,.09,c,a);s.cyl(x,y,z,.05,.2,'#666',.05,6);ob(f,x,z,.8,.8);blob(l,x,y,z,.85,.85,a,1.4)};
const stool=(l,f,x,z,r,h,c)=>{LY[l].s.cyl(x,FY[f],z,r,h,c,r*.96,18);ob(f,x,z,r*1.8,r*1.8);blob(l,x,FY[f]+.03,z,r*2,r*2,0,1.5)};
function person(l,x,y,z,a,sit,c,k='#3c4048'){const s=LY[l].s,C=Math.cos(a),S=Math.sin(a),hy=sit?.5:.86;if(sit){for(const j of[-.1,.1]){s.box(x-.22*C-j*S,y+.42,z-.22*S+j*C,.44,.14,.14,k,a);s.box(x-.42*C-j*S,y,z-.42*S+j*C,.12,.46,.12,k,a)}}else for(const j of[-.1,.1])s.box(x-j*S,y,z+j*C,.15,.88,.15,k,a);
 s.cyl(x,y+hy,z,.17,.56,c,.2,10);for(const j of[-1,1])s.box(x-.1*C-j*.24*S,y+hy+.1,z-.1*S+j*.24*C,sit?.36:.12,sit?.12:.44,.1,c,a);s.ball(x,y+hy+.72,z,.115,'#e2b995',1.15);s.ball(x+.025*C,y+hy+.76,z+.025*S,.12,'#2d2622',1.02)}
const glassW=(l,a,b,y,h,rail)=>{LY[l].g.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],'#d3e6e2');if(rail)LY[l].s.beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.06,.05,'#c9cbc8')};
const wallX=(l,f,x0,x1,z,h,c=WHITE,y=FY[f])=>{LY[l].s.box((x0+x1)/2,y,z,x1-x0,h,.16,c);ob(f,(x0+x1)/2,z,x1-x0,.16)},wallZ=(l,f,x,z0,z1,h,c=WHITE,y=FY[f])=>{LY[l].s.box(x,y,(z0+z1)/2,.16,h,z1-z0,c);ob(f,x,(z0+z1)/2,.16,z1-z0)};
function sign(l,t,x,y,z,ry,w,h,o={}){const c=document.createElement('canvas');c.width=o.pw||512;c.height=Math.round(c.width*h/w);const g=c.getContext('2d');g.fillStyle=o.bg||'#3a3f42';g.fillRect(0,0,c.width,c.height);g.fillStyle=o.fg||'#fff';if(o.draw)o.draw(g,c.width,c.height);else{g.font='700 '+(o.fs||c.height*.52)+'px "Noto Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,c.width/2,c.height*.53)}
 const x2=new T.CanvasTexture(c);x2.encoding=T.sRGBEncoding;x2.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:x2,emissive:'#ffffff',emissiveMap:x2,emissiveIntensity:o.em??.14}));m.position.set(x,y,z);m.rotation.y=ry;LY[l].g3.add(m)}
const para=(g,t,x,y,w,lh)=>{let s='';for(const q of t.split(' ')){if(g.measureText(s+q).width>w&&s){g.fillText(s,x,y);y+=lh;s=''}s+=q+' '}g.fillText(s,x,y);return y+lh};
const panel=(h,ps)=>(g,W,H)=>{g.fillStyle='#8c3b22';g.fillRect(0,0,W,14);g.fillStyle='#2b2724';g.font='700 54px Hahmlet,serif';g.fillText(h,40,96);g.font='500 29px "Noto Sans KR",sans-serif';let y=160;for(const p of ps)y=para(g,p,40,y,W-80,44)+20};

function core(x0,x1,z0,z1,E1,fl){ // 계단실: E1=1이면 층계참이 동쪽
 const lx=E1?x1-1.4:x0+1.4,far=E1?x0+1.3:x1-1.3,m=(z0+z1)/2,s=LY.b1.s;for(const[l,f,y0,h]of[['b1',0,FB,5],['f1',1,0,3.6],['f2',2,F2,2.7]]){const S=LY[l].s;
  if(E1){wallX(l,f,x0,x1,z0,h);wallX(l,f,x0,x1-1.25,z1,h);wallX(l,f,x1-.15,x1,z1,h);S.box(x1-.7,y0+2.2,z1,1.1,h-2.2,.16,WHITE);wallZ(l,f,x0,z0,z1,h);wallZ(l,f,x1,z0,z1,h)}
  else{wallX(l,f,x0,x1,z0,h);wallX(l,f,x0,x1,z1,h);wallZ(l,f,x1,z0,z1,h);wallZ(l,f,x0,z0,m-.6,h);wallZ(l,f,x0,m+.6,z1,h);S.box(x0,y0+2.2,m,.16,h-2.2,1.2,WHITE)}
  if(f==2)S.box((x0+x1)/2,y0+h,m,x1-x0+.16,.12,z1-z0+.16,WHITE);ob(f,(lx+far)/2,m,Math.abs(lx-far),z1-z0)}
 const fly=(l,xa,ya,xb,yb,z)=>{const n=13,S=LY[l].s;for(let i=0;i<n;i++){const y=ya+(yb-ya)*(i+1)/n,x=xa+(xb-xa)*(i+.5)/n;S.box(x,y-.32,z,Math.abs(xb-xa)/n+.02,.32,(z1-z0)/2-.25,'#a9a5a0')}S.beam([xa,ya+1,m],[xb,yb+1,m],.05,.05,'#777')};
 const zA=(z0+m)/2,zB=(m+z1)/2,a=E1?zA:zB,b=E1?zB:zA,mid=(l,y)=>LY[l].s.box((far+(E1?x0:x1))/2,y-.2,m,1.3,.2,z1-z0,'#a9a5a0');
 fly('b1',lx,FB,far,FB/2,a);mid('b1',FB/2);fly('b1',far,FB/2,lx,0,b);fly('f1',lx,0,far,2,a);mid('f1',2);fly('f1',far,2,lx,F2,b);
 const d=E1?[x1-.7,z1+.8]:[x0-.8,m],i=E1?[x1-.7,z1-.7]:[x0+.7,m],leg=(y,Y)=>[[i[0],y,i[1]],[lx,y,a],[far,(y+Y)/2,a],[far,(y+Y)/2,b],[lx,Y,b],[i[0],Y,i[1]]];
 LK.push({a:[0,...d],b:[1,...d],v:leg(FB,0)},{a:[1,...d],b:[2,...d],v:leg(0,F2)})}
const LK=[];

function build(){built=true;sc=new T.Scene;cam=new T.PerspectiveCamera(62,1,.08,1500);hemi=new T.HemisphereLight;sun=new T.DirectionalLight;fill=new T.DirectionalLight('#ffe9cc',.16);fill.position.set(.4,.35,-1);sun.castShadow=true;const q=E.mob?2048:4096;sun.shadow.mapSize.set(q,q);sun.shadow.bias=-.0009;const sh=sun.shadow.camera;sh.left=-58;sh.right=58;sh.top=42;sh.bottom=-42;sh.near=10;sh.far=260;sun.target.position.set(46,2,9);sc.add(hemi,sun,sun.target,fill);
 const sky=new T.Mesh(new T.SphereGeometry(1200,20,14),E.sky);sky.renderOrder=-1;sc.add(sky);
 mats={s:gM(),o:gM(),b:new T.MeshLambertMaterial({map:bookTex(),side:T.DoubleSide,flatShading:true}),g:new T.MeshLambertMaterial({color:'#dbeae9',transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false}),l:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),d:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const e=v=>Math.min(1,Math.min(v,63-v)/14);q.data[(j*64+i)*4+3]=95*e(i)*e(j)}g.putImageData(q,0,0);return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,side:T.DoubleSide})})()};
 for(const k of['out','shell','roof','f1','f2','b1'])LY[k]={s:new Geo,b:new Geo,g:new Geo,l:new Geo,d:new Geo,g3:new T.Group};
 const f1=LY.f1.s,f2=LY.f2.s,b1=LY.b1.s;
 shell(LY.shell.s,LY.shell.g,LY.roof.s);
 for(const[x,z,w,d]of[[2.2,6,.42,11.6],[6.8,11.35,.75,11.9],[6.8,18.3,.2,2],[2.95,11.8,1.1,.15],[6,11.8,1,.15],[49,W,85,.3],[47,.1,90,.4]])ob(1,x,z,w,d);for(const x of FX){ob(1,x,W-.45,.3,.72);ob(2,x,W-.45,.3,.72);ob(2,x,.45,.3,.6)}ob(2,47,.05,90,.3);ob(2,49,W,85,.3);ob(2,L,2.8,.3,5.6);ob(2,L,13.5,.4,11.6);ob(1,L,W/2,.3,W);

 // 바닥판
 const N=[[38.7,.7],[46.6,.7],[46.6,4.6],[38.7,4.6]],Q=[[84.4,8],[91,8],[91,13],[84.4,13]];
 f1.slab([[2.2,0],[L,0],[L,W],[2.2,W]],[N,Q],0,.4,FLOOR,'#e6e2da',CONC);
 f1.slab([[-1.6,11.9],[2.2,11.9],[2.2,W],[-1.6,W]],[],-.01,.3,'#a9a9a5',CONC,CONC);
 const n0=x=>wz(x)-.3;f2.slab([[WX0,.1],[L,.1],[L,W],[78.5,W],[78.5,n0(78.5)],[76,n0(76)],[76,10],[55.7,10],[55.7,n0(55.7)],[WX0,n0(WX0)]],[N,Q],F2,.42,'#918885',WHITE,WHITE);
 b1.slab([[31,0],[L,0],[L,W],[31,W]],[],FB,.4,'#a39b93',CONC,CONC);
 for(const[x,z,w,d]of[[31,W/2,.3,W],[L,W/2,.3,W],[61.5,0,61,.3],[61.5,W,61,.3]]){b1.box(x,FB,z,w,5,d,'#dedad2');ob(0,x,z,w,d)}
 core(38.7,48,.7,4.6,1);core(83,91,8,13,0);LK.push({a:[1,61.9,11.2],b:[2,77.2,11.2],v:[[63,0,11.2],[76,F2,11.2]]});

 // 책의 산
 const bw=.92,nb=Math.round((WX1-WX0)/CA/bw),up=nb*0+(WX1-WX0)/nb,cH=.38,pt=(x,v,y)=>{const p=vp(x,v);return[p[0],y,p[1]]};
 for(let i=0;i<nb;i++){const x0=WX0+i*up,x1=x0+up,xm=(x0+x1)/2,hole=k=>OP[k].some(o=>xm>o[0]&&xm<o[1]),t0=wtop(x0),t1=wtop(x1),tm=Math.min(t0,t1);
  for(const[l,k,y0,y1]of[['f1',0,0,3.45],['f2',1,3.45,0]]){const s=LY[l].s,b=LY[l].b,op=hole(k),a=k?F2+2.65:2.75,yb=op?a:(k?F2:0),e0=k?t0:y1,e1=k?t1:y1;
   if(k){s.box(...(p=>[p[0],3.45,p[2]])(pt(xm,0,0)),bw+.01,.55,1.2,WHITE,AN)}
   if(e0>yb)for(const v of[.28,-.28])s.quad(pt(x0,v,yb),pt(x1,v,yb),pt(x1,v,e1),pt(x0,v,e0),CREAM);
   if(e0>yb)s.quad(pt(x0,-.6,e0),pt(x1,-.6,e1),pt(x1,.6,e1),pt(x0,.6,e0),WHITE);
   if(op){const p=pt(xm,0,0);s.box(p[0],a-.06,p[2],bw+.01,.1,1.22,WHITE,AN);if(k&&xm<51.4&&xm>42.6&&xm<46){s.box(p[0],F2,p[2],bw,.9,.9,WHITE,AN);const w=vp(xm,.46),W2=vp(xm,-.46);b.quad(pt(x0,.46,F2+.1),pt(x1,.46,F2+.1),pt(x1,.46,F2+.48),pt(x0,.46,F2+.48),'#ffffff',1,1,cell(i));ob(2,p[0],p[2],bw,1,AN)}}
   else{const p=pt(xm,0,0);ob(k+1,p[0],p[2],bw+.04,1.22,AN)}
   const from=Math.ceil((yb-(k?F2:0))/cH-.01),y=(k?F2:0)+.06;
   for(let j=from;;j++){const Y=y+j*cH,T1=k?tm:3.4;if(Y+cH>T1-.05)break;for(const f of[1,-1]){const p=pt(xm,f*.44,0);s.box(p[0],Y-.03,p[2],bw,.035,.32,CREAM,AN);const A=f>0?x0+.02:x1-.02,B=f>0?x1-.02:x0+.02;b.quad(pt(A,f*.53,Y),pt(B,f*.53,Y),pt(B,f*.53,Y+cH-.04),pt(A,f*.53,Y+cH-.04),'#ffffff',1,1,cell((i*7+j*13+(f>0?0:5)+(rnd()*30|0))%30))}}
   const pr=hole(k)!=OP[k].some(o=>xm-up>o[0]&&xm-up<o[1])||i==0,p=pt(x0,0,0),hy=k?F2:0,ph=(k?t0:3.45)-(op&&!pr?a:hy);if(ph>.1)for(const f of[1,-1]){const z=pt(x0,f*.44,0);s.box(z[0],(op&&!pr?a:hy),z[2],.05,ph,.33,CREAM,AN)}if(pr)s.box(p[0],hy,p[2],.07,Math.min(ph,k?2.65:2.75),1.2,WHITE,AN)}}
 {const p=vp(WX0+(WX1-WX0),0);f2.box(p[0],F2,p[1],.08,wtop(WX1)-F2,1.2,WHITE,AN);f1.box(p[0],0,p[1],.08,3.5,1.2,WHITE,AN)}
 for(let x=14;x<76;x+=3.1){const y=wtop(x)+.15,p=vp(x,1.15);if(y>F2+2){f2.beam([...vp(x,.3)].flatMap((q,i)=>i?[y,q]:[q]),[p[0],y+.15,p[1]],.03,.03,'#f4f4f2');f2.box(p[0],y,p[1],.32,.1,.1,'#f4f4f2',AN);LY.f2.l.box(p[0],y-.02,p[1],.26,.02,.08,'#fff1cf',AN)}}
 // 회랑과 난간
 for(let x=17;x<59;x+=2){const X=Math.min(59,x+2),A=pt(x,.6,0),B=pt(X,.6,0),C=pt(X,2.5,0),D=pt(x,2.5,0),y=(p,Y)=>[p[0],Y,p[2]];f2.quad(y(A,F2),y(B,F2),y(C,F2),y(D,F2),'#918885');f2.quad(y(A,3.5),y(B,3.5),y(C,3.5),y(D,3.5),WHITE,.92);f2.quad(y(D,3.05),y(C,3.05),y(C,4.14),y(D,4.14),WHITE,.95);f2.quad(y([D[0]+.02,0,D[2]-.12],3.05),y([C[0]+.02,0,C[2]-.12],3.05),y([C[0],0,C[2]-.12],4.14),y([D[0],0,D[2]-.12],4.14),WHITE,.9);LY.f1.l.quad(y(pt(x+.4,1.5,0),3.47),y(pt(X-.4,1.5,0),3.47),y(pt(X-.4,1.62,0),3.47),y(pt(x+.4,1.62,0),3.47),'#fff3da')}
 const R=(a,b)=>glassW('f2',a,b,F2+.02,1.1,1);R(vp(17,2.46),vp(59,2.46));R(vp(17,.6),vp(17,2.46));R(vp(59,.6),vp(59,2.46));R([55.7,10],[76,10]);R([55.7,10],[55.7,n0(55.7)-.3]);R([76,12.3],[76,n0(76)-.35]);R([78.5,n0(78.5)+.9],[78.5,W-.2]);
 // 계단식 서가
 for(let i=0;i<11;i++){const x=63+i*1.18,y=F2*(i+1)/11.5,zE=wz(x)-.62;f1.box(x+.59,0,(12.3+zE)/2,1.18,y,zE-12.3,'#e6e3dc',0,'#a7a19c');if(i%2)f1.box(x+.62,y,(12.7+zE)/2,.75,.07,(zE-12.9)*.7,'#c9c5bb');for(let j=0;j<2;j++){const Y=F2*(i*2+j+1)/22;f1.box(x+.295+j*.59,0,11.2,.6,Y,2,'#e6e3dc',0,'#a7a19c')}}
 f1.beam([63,1,12.3],[76,5,12.3],.05,.05,'#b8bab8');f1.beam([63,1,10.15],[76,5,10.15],.05,.05,'#b8bab8');LY.f1.g.quad([63,0,10.15],[76,F2,10.15],[76,5,10.15],[63,1,10.15],'#d3e6e2');ob(1,69.6,14,13.2,8);

 // 1층 들머리와 전시
 f1.box(13,0,7.2,3.4,1.05,.9,'#7d8183',.24,'#c6c8c8');f1.box(13,0,7.2,3.2,.5,1.1,'#8f9395',.24);ob(1,13,7.2,3.5,1.2,.24);person('f1',13.1,0,6.2,-1.35,0,'#4d6b70');ob(1,13.1,6.2,.6,.6);sign('f1','안내',13-.13,.72,7.2+.56,-.24,.8,.3,{bg:'#f3f1ea',fg:'#333'});
 f1.box(17.2,0,17,7.2,2.9,.18,WHITE);ob(1,17.2,17,7.2,.3);
 const pn=[['이재난고',['황윤석이 열 살부터 예순셋까지 쉰세 해 동안 적은 기록입니다.','날마다의 일과 배움, 만난 사람과 물건값, 천문과 셈법, 말과 노래까지 담았습니다.','책 수는 자료마다 50책과 57권으로 다릅니다.']],['이수신편',['이치의 수를 새로 엮은 책이라는 뜻입니다.','셈법과 천문 계산, 소리의 이치를 묶은 백과사전식 책입니다.','옛 학문 위에 서양의 앎을 견주어 받아들이려 한 태도가 보입니다.']],['황윤석의 길',['1729 태어남','1759 진사시 합격','1766 장릉참봉','1779 목천현감','1786 전의현감','1791 세상을 떠남']]];
 pn.forEach((p,i)=>sign('f1','',14.9+i*2.3,1.5,16.9,Math.PI,1.7,1.9,{bg:'#f6f1e4',draw:panel(...p),pw:640}));
 for(const x of[14.9,17.2,19.5]){f1.box(x,0,13.9,1.6,.82,.7,'#e8e5de');LY.f1.g.box(x,.82,13.9,1.56,.3,.66,'#dcebea');ob(1,x,13.9,1.7,.8);for(const s of[-1,1]){f1.quad([x,.86,13.65],[x+s*.42,.9,13.65],[x+s*.42,.9,14.15],[x,.86,14.15],'#f0e3c2');for(let k=0;k<7;k++)f1.quad([x+s*(.05+k*.05),.905,13.7],[x+s*(.065+k*.05),.905,13.7],[x+s*(.065+k*.05),.905,14.1],[x+s*(.05+k*.05),.905,14.1],'#4a4037')}}
 for(let k=0;k<2;k++)for(let j=0;j<3;j++)f1.box(11+k*2.4,j*.16,11.6,.55,.13,2,'#efede6',.1*j);ob(1,11,11.6,.8,2.2);ob(1,13.4,11.6,.8,2.2);
 sign('f1','황윤석 · 이재난고',17.2,2.68,16.9,Math.PI,3.2,.36,{bg:'#8c3b22'});
 // 1층 남쪽 열람실
 for(const[x,n]of[[29.5,4],[41,5]]){const w=n*1.5;table('f1',1,x,15.1,w,1.25,0);for(let i=0;i<n;i++){const X=x-w/2+.75+i*1.5;chair('f1',X,0,14.15,-1.571);chair('f1',X,0,16.05,1.571);f1.cyl(X,.78,15.1,.02,.35,'#bbb',.02,6);f1.box(X,1.12,15.1,.5,.04,.12,'#f4f4f0');LY.f1.l.box(X,1.105,15.1,.44,.012,.09,'#fff1cf')}ob(1,x,15.1,w,2.3)}
 for(let i=0;i<9;i++){const x=22.5+i*4.38*.98;if(x>58)break;arm('f1',1,x+.9,18,.9+rnd()*.5,'#a7aaa8');arm('f1',1,x-.9,18,2.4,'#b9b4a8');stool('f1',1,x,18.2,.24,.5,'#efeeea')}
 for(const x of[24.5,35,37.6,46.4,51,53.5]){const v=vp(x,3.9);if(v[1]<13.6)shelf('f1',v[0],0,v[1],AN,2,3,{two:1,f:1,t:'#b7b6b1'})}
 for(const x of[52,56.5]){shelf('f1',x,0,16.1,1.571,2,3,{two:1,f:1})}
 f1.cyl(37,0,17.6,.16,.03,'#c9b28a');f1.cyl(37,0,17.6,.015,1.5,'#c9b28a',.015,6);LY.f1.l.ball(37,1.62,17.6,.22,'#fff0cd',1.25);
 table('f1',1,62.5,17.3,2.6,1,0);for(const x of[61.6,63.4]){chair('f1',x,0,16.5,-1.571);chair('f1',x,0,18.1,1.571)}
 person('f1',29.9,0,16,1.571,1,'#7a5ea8');person('f1',42.5,0,16,1.571,1,'#3f66a0');person('f1',39.5,0,14.2,-1.571,1,'#d98a5c');person('f1',49.7,0,18,2.4,1,'#5b7f6a');person('f1',35.9,0,12.1,1.8,0,'#c7b9a2');ob(1,35.9,12.1,.5,.5);
 // 어린이자료실
 f1.cyl(25,.005,2.75,2.1,.02,'#e6c98f',2.1,36);f1.cyl(33.5,.005,5.4,1.7,.02,'#a9c7a3',1.7,36);
 for(let i=0;i<15;i++){const a=.5+i*.36,x=25+Math.cos(a)*2,z=2.75+Math.sin(a)*2;if(z<.6)continue;f1.box(x,0,z,.42,.62,.76,'#f0e6cf',a);f1.box(x,.62,z,.44,.06,.78,'#e79a5a',a);if(z>1&&!(Math.abs(x-25.6)<1.1&&z>3))ob(1,x,z,.5,.8,a)}
 for(const[x,z,r,c]of[[24.3,2.3,.42,'#e8896a'],[25.7,2.2,.36,'#7fb0b4'],[25.1,3.2,.34,'#e9c25d'],[33,5,.4,'#f0a7a0'],[34.2,5.9,.38,'#8fb0d6'],[33.2,6.3,.3,'#e9c25d']])stool('f1',1,x,z,r,.34,c);
 for(const x of[20.5,31.4,34.5])shelf('f1',x,0,.62,0,3,3,{f:1,c:'#f2e8d5',t:'#dba36b'});shelf('f1',34.5,0,2.9,0,3,2,{two:1,f:1,c:'#f2e8d5',t:'#dba36b'});table('f1',1,42.5,7.3,2.2,1,AN,'#f1dfc0',.55);for(const s of[-.6,.6]){stool('f1',1,42.5+s,6.5,.2,.32,'#e8896a');stool('f1',1,42.3+s,8.1,.2,.32,'#7fb0b4')}
 person('f1',25.6,-.1,2.3,2.4,1,'#e0b13f','#56708f');person('f1',33.1,-.1,5,.4,1,'#d8667a','#4a5566');
 sign('f1','어린이자료실',41,2.35,4.72,0,2.6,.5,{bg:'#e79a5a',fg:'#3a2412'});
 sign('f1','',26.4,1.98,.24,0,8.6,2.1,{pw:1720,em:0,draw:(g,W,H)=>{g.fillStyle='#b4cfd4';g.fillRect(0,0,W,H);g.fillStyle='#f3c65a';g.beginPath();g.arc(W*.82,H*.24,H*.11,0,7);g.fill();const hill=(y,a,f,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=12)g.lineTo(x,H*(y-a*Math.sin(x/W*f+f)));g.lineTo(W,H);g.fill()};hill(.55,.16,7,'#8fb59a');hill(.7,.08,5,'#79a86c');g.fillStyle='#b9b0a0';for(let x=W*.1;x<W*.5;x+=34)for(let k=0;k<3;k++)g.fillRect(x+(k%2)*15,H*.56+k*17,30,14);g.fillStyle='#4a4f55';g.beginPath();g.moveTo(W*.24,H*.44);g.quadraticCurveTo(W*.3,H*.4,W*.3,H*.33);g.quadraticCurveTo(W*.3,H*.4,W*.36,H*.44);g.fill();g.fillStyle='#a5503a';g.fillRect(W*.265,H*.44,W*.07,H*.13);hill(.8,.03,11,'#9cc55f');g.strokeStyle='#6fa03f';g.lineWidth=3;for(let i=0;i<420;i++){const x=(i*97)%W,y=H*(.84+((i*53)%16)/100);g.beginPath();g.moveTo(x,y+26);g.quadraticCurveTo(x+2,y+8,x+9,y);g.stroke()}g.strokeStyle='#fff';g.lineWidth=5;for(const[x,y]of[[.6,.2],[.67,.28],[.54,.31]]){g.beginPath();g.moveTo(W*x-34,H*y-12);g.quadraticCurveTo(W*x-10,H*y-18,W*x,H*y);g.quadraticCurveTo(W*x+10,H*y-18,W*x+34,H*y-12);g.stroke()}}});
 for(const[x,z]of[[22,2],[25.5,3],[29,2.6],[33,3.4],[36.5,5]]){f1.cyl(x,2.9,z,.01,.65,'#777',.01,5);LY.f1.l.ball(x,2.75,z,.2,'#fff3d6',.8)}for(const x of[23,28.5])shelf('f1',x,0,.62,0,2,2,{f:1,c:'#f2e8d5',t:'#dba36b'});
 // 1층 북쪽 방들
 wallZ('f1',1,49,.2,8.8,3.6);wallX('f1',1,49,58,8.8,3.6);wallZ('f1',1,58,.2,8.8,3.6);ob(1,53.5,4.5,9,8.6);sign('f1','화장실',52,2.2,8.9,0,1.3,.4);f1.box(54.6,0,8.86,1.1,2.1,.1,'#6d7173');
 wallZ('f1',1,66.1,.2,7.6,3.6);wallZ('f1',1,74.3,.2,7.6,3.6);
 for(const x of[58,66.1]){const a=x+.1,b=x+8.1;f1.box((a+b)/2,3,7.6,b-a,.6,.14,WHITE);f1.box((a+b)/2,1.2,7.6,b-a-1.5,.1,.12,WOOD2);LY.f1.g.quad([a+1.4,0,7.6],[b,0,7.6],[b,3,7.6],[a+1.4,3,7.6],'#fff');ob(1,(a+1.4+b)/2,7.6,b-a-1.4,.14);for(let i=0;i<3;i++)f1.box(a+1.4+i*3.2,0,7.6,.08,3,.14,WOOD2);
  sign('f1','문화강좌실',x+4.6,2.5,7.7,0,1.9,.42);f1.box(x+4,1,.35,3.6,1.5,.06,'#f7f7f4');for(let i=0;i<3;i++)for(let j=0;j<2;j++){const X=x+2.2+i*2.1,Z=2.6+j*2.1;table('f1',1,X,Z,1.5,.6,0,'#e6d5b8');chair('f1',X-.35,0,Z+.55,1.571,'#7fa0a8');chair('f1',X+.35,0,Z+.55,1.571,'#7fa0a8')}}
 wallX('f1',1,79,L,6.5,3.6);wallZ('f1',1,79,.2,6.5,3.6);wallX('f1',1,79,L,15.6,3.6);wallZ('f1',1,79,15.6,W,3.6);sign('f1','사무실',80.4,2.2,6.6,0,1.3,.4);sign('f1','회의실',80.4,2.2,15.5,Math.PI,1.3,.4);wallZ('f1',1,76.2,10,18,3.5);sign('f1','계단 · 승강기',82.9,2.5,10.5,-Math.PI/2,1.7,.36);sign('f1','계단 · 승강기',47.3,2.5,4.72,0,1.5,.34);
 // 2층 북쪽 띠
 wallX('f2',2,33.7,38.7,5,2.7);wallZ('f2',2,33.7,.3,5,2.7);f2.box(36.2,F2+2.7,2.6,5.1,.12,4.8,WHITE);ob(2,36.2,2.6,5,4.8);sign('f2','화장실',35.2,F2+2.1,5.1,0,1.3,.4);sign('f2','계단 · 승강기',47.3,F2+2.45,4.72,0,1.5,.34);sign('f2','계단 · 승강기',82.9,F2+2.45,10.5,-Math.PI/2,1.7,.34);
 for(let i=0;i<2;i++){const x=22+i*5.6;for(const[dx,r]of[[-1.7,.62],[0,.5],[1.7,.62]])f2.cyl(x+dx,F2+.72,2.9+(dx?0:.12),r,.06,'#f3f1ec',r,24);f2.box(x,F2+.72,2.95,3.4,.06,.95,'#f3f1ec');for(const dx of[-1.5,1.5])f2.cyl(x+dx,F2,2.9,.3,.72,'#b9bcbd',.24,16);ob(2,x,2.9,4.6,1.3);for(const dx of[-1.3,0,1.3]){chair('f2',x+dx,F2,1.95,-1.571,'#d9c07a');chair('f2',x+dx,F2,3.95,1.571,'#d9c07a')}ob(2,x,2.9,4.6,2.8)}
 for(const[x0,n]of[[50,3],[56.5,6],[68,4]]){const w=n*1.35;table('f2',2,x0+w/2,1.15,w,.6,0,'#efeeea');for(let i=0;i<n;i++)chair('f2',x0+.7+i*1.35,F2,1.8,1.571)}
 for(let i=0;i<4;i++)shelf('f2',57.8+i*2.1,F2,5.1,1.571,3,3,{two:1,f:2,t:'#b7b6b1'});for(const x of[67.5,71.6]){table('f2',2,x,5.1,3,1.1,0);for(const i of[-.9,.1,1.1]){chair('f2',x+i,F2,4.25,-1.571);chair('f2',x+i,F2,5.95,1.571)}}
 shelf('f2',52,F2,7.8,AN,4,3,{two:1,f:2,t:'#b7b6b1'});
 f2.box(79.4,F2,1.5,4.6,1.05,.8,'#8a5a38',0,'#efeeea');ob(2,79.4,1.5,4.7,.9);f2.box(78.3,F2+1.05,1.5,.6,.55,.5,'#33373a');f2.box(79.3,F2+1.05,1.5,.4,.42,.4,'#a6adb0');for(let i=0;i<5;i++)f2.cyl(80+i*.22,F2+1.05,1.45,.045,.11,'#f7f5ef',.055,10);sign('f2','무인 카페',79.4,F2+.6,1.92,0,1.7,.42,{bg:'#5d3a22'});
 for(const x of[77.4,81.4]){stool('f2',2,x,4.4,.36,.7,'#efeeea');arm('f2',2,x-.95,4.5,Math.PI,'#c9b48c');arm('f2',2,x+.95,4.5,0,'#c9b48c')}
 for(let i=0;i<4;i++)arm('f2',2,82.6+i*2.1,17.6,1.571,['#7f9a92','#c9b48c'][i%2]);shelf('f2',85,F2,13.4,0,4,4,{f:2});sign('f2','나가는 문',91.75,F2+2.75,6.65,-Math.PI/2,1.5,.36,{bg:'#2f7a56'});
 f2.box(81.5,F2,16.6,2.6,.42,.9,'#b7b19f');ob(2,81.5,16.6,2.7,1);
 person('f2',58.5,F2,1.8,1.571,1,'#3b6f8c');person('f2',63.9,F2,1.8,1.571,1,'#a65a4a');person('f2',23.3,F2,1.95,-1.571,1,'#4d7d64');person('f2',66.6,F2,5.95,1.571,1,'#d2a13e');{const p=vp(27.5,1.3);person('f2',p[0],F2,p[1],1.8,0,'#54708f');ob(2,p[0],p[1],.4,.4)}person('f1',67.6,F2*5/11.5-.36,14,3.14,1,'#c9705a');person('f1',70.2,F2*7/11.5-.36,13.6,3.14,1,'#6f8fbf');
 // 지하
 wallX('b1',0,49,83,4.8,5,'#e6e2da');ob(0,66,2.4,34,4.8);for(const[x,t]of[[52,'배움실'],[60,'동아리실'],[68,'동아리실'],[76,'화장실']]){sign('b1',t,x,FB+2.45,4.9,0,1.5,.42);b1.box(x,FB,4.86,1.2,2.15,.1,WOOD2)}wallZ('b1',0,49,4.6,4.8,5);
 wallZ('b1',0,45,7,W,5,'#d8c9b2');wallX('b1',0,45,46.8,7,5,'#d8c9b2');wallX('b1',0,49.4,81,7,5,'#d8c9b2');b1.box(48.1,FB+2.4,7,2.7,2.6,.16,'#d8c9b2');wallZ('b1',0,62,7,W,5,'#d8c9b2');wallZ('b1',0,81,7,W,5);ob(0,71.5,13,19,12);sign('b1','다목적강당',48.1,FB+2.75,7.1-.2,Math.PI,2.2,.46,{bg:'#8c3b22'});sign('b1','다목적실',66,FB+2.4,6.9,Math.PI,1.6,.42);
 b1.box(46.6,FB,13.2,2.6,.35,9,'#8a5a38');ob(0,46.6,13.2,2.6,9);sign('b1','',45.15,FB+2.6,13.2,Math.PI/2,6.4,3.2,{bg:'#f3f1ea',draw:(g,W,H)=>{g.fillStyle='#8c3b22';g.fillRect(0,H*.7,W,H*.02);g.fillStyle='#2b2724';g.textAlign='center';g.font='700 62px Hahmlet,serif';g.fillText('책으로 쌓은 산',W/2,H*.42);g.font='500 24px "Noto Sans KR",sans-serif';g.fillText('고창황윤석도서관',W/2,H*.6)}});
 for(let r=0;r<7;r++){const x=51.6+r*1.35,y=FB+r*.26;b1.box(x+.35,FB,13.2,1.36,r*.26+.02,10.4,'#9a8f86');for(let i=0;i<14;i++){const z=8.7+i*.66+(i>6?.6:0);b1.box(x+.2,y+.3,z,.45,.12,.56,'#a4493a');b1.box(x+.45,y+.35,z,.1,.62,.56,'#b45444')}}ob(0,56.2,13.2,10.6,10.6);
 for(const[x,z]of[[35,9],[39.5,9],[35,14],[39.5,14]]){b1.cyl(x,FB,z,.85,.8,'#efeeea',.85,24);ob(0,x,z,1.8,1.8);for(let k=0;k<5;k++){const a=k*1.25,X=x+Math.cos(a)*.4,Z=z+Math.sin(a)*.4;b1.box(X,FB+.8,Z,.3,.25+rnd()*.3,.03,['#e8896a','#7fb0b4','#e9c25d','#8fb0d6','#c97b93'][k],a)}}sign('b1','마주침공간',36.9,FB+3,W-.2,Math.PI,3,.55,{bg:'#e79a5a',fg:'#3a2412'});for(const x of[33.5,37.5,41.5]){b1.box(x,FB,18.3,2.4,.42,.6,WOOD);ob(0,x,18.3,2.4,.6)}
 for(let x=33;x<82;x+=4)LY.b1.l.box(x,FB+4.6,5.9,2,.04,.12,'#fff3da');for(let x=33;x<61;x+=4)for(const z of[10,14.5])LY.b1.l.box(x,FB+4.7,z,1.6,.04,.12,'#fff0d2');for(const[z,a,b]of[[9.2,59,80],[5.5,16,47],[4,60,73]])for(let x=a;x<b;x+=2.6)if(z<wz(x)-1)LY.f1.l.box(x,3.55,z,1.2,.03,.1,'#fff3da');

 // 바깥
 const o=LY.out.s,gr='#9aa877',pv='#b9b6ae';o.quad([-90,-.06,-3],[0,-.06,-3],[0,-.06,90],[-90,-.06,90],pv);o.quad([0,-.06,W],[170,-.06,W],[170,-.06,90],[0,-.06,90],pv);o.quad([-90,-.05,-3],[2.2,-.05,-3],[2.2,3.95,-9],[-90,3.95,-9],gr);o.quad([-90,3.95,-9],[2.2,3.95,-9],[2.2,3.95,-90],[-90,3.95,-90],gr);o.quad([2.2,3.95,.05],[170,3.95,.05],[170,3.95,-90],[2.2,3.95,-90],gr);o.quad([2.2,-.05,0],[2.2,-.05,-3],[2.2,3.95,-9],[2.2,3.95,0],CONC);o.quad([0,-.06,-3],[2.2,-.06,-3],[2.2,-.06,W],[0,-.06,W],pv);
 o.quad([L,3.95,0],[170,3.95,0],[170,3.95,17],[L,3.95,17],pv);o.quad([L,-.1,17],[170,-.1,17],[170,3.95,17],[L,3.95,17],CONC);o.quad([-90,3.97,-11],[170,3.97,-11],[170,3.97,-25],[-90,3.97,-25],'#73777a');o.quad([-90,3.98,-4.6],[170,3.98,-4.6],[170,3.98,-8],[-90,3.98,-8],'#c9c2b5');for(let x=-88;x<168;x+=6)o.quad([x,3.99,-17.9],[x+3,3.99,-17.9],[x+3,3.99,-18.1],[x,3.99,-18.1],'#f0d264');
 o.quad([6,-.04,23],[104,-.04,23],[104,-.04,40],[6,-.04,40],'#7b7f81');for(let x=8;x<102;x+=2.6)for(const z of[23.4,34.6])o.quad([x,-.03,z],[x+.1,-.03,z],[x+.1,-.03,z+5],[x,-.03,z+5],'#e9e9e4');
 const car=(x,y,z,a)=>{const c=['#f4f4f2','#d9dadb','#3a3e43','#8b9196','#2f4e7a','#a33b32'][rnd()*6|0];o.box(x,y+.3,z,4.3,.62,1.75,c,a);o.box(x-.1*Math.cos(a),y+.92,z-.1*Math.sin(a),2.3,.52,1.55,'#31383d',a)};for(let x=9.3;x<101;x+=2.6)for(const z of[25.9,37.1])if(rnd()<.62)car(x,-.04,z,1.571);for(const[x,z]of[[-20,-14.5],[24,-21.5],[58,-14.5],[96,-21.5],[130,-14.5]])car(x,3.97,z,0);
 for(let x=-70;x<160;x+=13+rnd()*5){const h=5+rnd()*7,w=9+rnd()*3;o.box(x,3.9,-41-rnd()*5,w,h,11,['#e6dcc8','#c98f6f','#d9d9d4','#b9a88f'][rnd()*4|0]);for(let y=5.2;y<3.9+h-1.6;y+=3)o.box(x,y,-34.8-.7,w*.7,1.3,.2,'#5d7078')}
 for(let x=-60;x<150;x+=15){const z=54+rnd()*8,y=-.06;o.box(x,y,z,9,3,7,'#efe6d6');for(const s of[-1,1])o.quad([x-5,y+3,z+s*4],[x+5,y+3,z+s*4],[x+5,y+5.4,z],[x-5,y+5.4,z],'#8a4f3e')}
 for(let i=0;i<26;i++){const a=i/26*6.283,r=560,h=(Math.cos(a-.2)>.2?120:45)+rnd()*40;o.tri([46+Math.cos(a-.22)*r,-6,Math.sin(a-.22)*r],[46+Math.cos(a+.22)*r,-6,Math.sin(a+.22)*r],[46+Math.cos(a+rnd()*.1)*r,h,Math.sin(a)*r],['#7e9a7e','#6f8f78','#86a08a'][i%3])}
 o.quad([L,-.06,17],[170,-.06,17],[170,-.06,W],[L,-.06,W],pv);b1.quad([0,-.6,0],[31,-.6,0],[31,-.6,W],[0,-.6,W],'#8f7f6a');b1.quad([31,-.6,0],[31,-.6,W],[31,-6,W],[31,-6,0],'#7d6d5a');for(let i=0;i<12;i++)for(let j=0;j<9;j++)if((i*5+j*3)%7<3)o.quad([-32+i*2.5,-.05,-1+j*2.6],[-29.6+i*2.5,-.05,-1+j*2.6],[-29.6+i*2.5,-.05,1.5+j*2.6],[-32+i*2.5,-.05,1.5+j*2.6],(i+j)%2?'#a9a69f':'#c4c0b6');
 sign('shell','고창황윤석도서관',1.95,2.9,7.2,-Math.PI/2,5,.62,{bg:'#4b4a47',pw:1024});
 o.cyl(-1.5,0,-.6,.55,7.5,'#3a3f42',.55,18);
 const tp=[];for(let x=-80;x<165;x+=7)for(const z of[-9.3,-27])tp.push([x+rnd()*2,3.95,z]);for(const x of[-12,-20,-28])tp.push([x,-.05,26]);for(let x=8;x<100;x+=15)tp.push([x,-.05,44]);for(const p of tp)o.cyl(p[0],p[1],p[2],.17,2.4,'#5b4638',.11,7);
 trees=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({flatShading:true}),tp.length*7);{const m=new T.Object3D;let i=0;for(const p of tp)for(let k=0;k<7;k++){const a=k*.9+rnd(),r=k?1.35:0,s=(k?1.05:1.5)*(.85+rnd()*.35);m.position.set(p[0]+Math.cos(a)*r,p[1]+3.4+(k?rnd()*1.3:.9),p[2]+Math.sin(a)*r);m.scale.set(s,s*.8,s);m.rotation.y=a;m.updateMatrix();trees.setMatrixAt(i++,m.matrix)}}LY.out.g3.add(trees);

 for(const k in LY){const y=LY[k],g=y.g3;for(const[q,m,c]of[[y.s,k=='out'?mats.o:mats.s,1],[y.b,mats.b,0],[y.g,mats.g,0],[y.l,mats.l,0],[y.d,mats.d,0]]){const e=q.mesh(m);if(!e)continue;e.castShadow=!!c&&k!='out';e.receiveShadow=m!=mats.g&&m!=mats.l&&m!=mats.d;if(m==mats.d)e.renderOrder=1;if(m==mats.g)e.renderOrder=3;g.add(e);if(m==mats.s)y.m=e}sc.add(g)}
 ring=new T.Mesh(new T.RingGeometry(.22,.32,28),new T.MeshBasicMaterial({color:'#ff6f9c',transparent:true,opacity:.95,depthTest:false}));ring.rotation.x=-1.5708;ring.visible=false;ring.renderOrder=5;sc.add(ring);
 oc=new T.OrbitControls(cam,E.ren.domElement);oc.enabled=false;oc.enableDamping=!E.calm;oc.maxPolarAngle=1.5;oc.minDistance=8;oc.maxDistance=190;oc.screenSpacePanning=false;grids()}

/* ── 다닐 수 있는 바닥과 길찾기 ── */
const GX=-20,GZ=-2,CS=.25,NX=504,NZ=104,GR=[];let ring;
function region(f,x,z){if(f==0)return x>31.3&&x<L-.3&&z>.3&&z<W-.3;if(f==1)return x<2.2?z>-1&&z<23:z<W-.2?z>.3&&x<L:x<7;
 if(x>L-.3)return x<100&&z>1&&z<15.5;if(z<.4||z>W-.3)return false;if(x>78.7)return true;const d=(z-wz(x))*CA;if(d>0&&!(x>76&&d<.7))return d<2.2&&x>17.4&&x<58.6||d<.62;if(x<WX0+.3)return false;if(x>55.5&&x<76.2&&z>9.75)return false;return true}
function grids(){for(let f=0;f<3;f++){const g=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)g[j*NX+i]=region(f,GX+i*CS,GZ+j*CS)?1:0;
  for(const[x,z,a,b,C,S]of OB[f]){const m=.29,r=Math.hypot(a,b)+m;for(let j=Math.max(0,Math.ceil((z-r-GZ)/CS));j<=Math.min(NZ-1,(z+r-GZ)/CS);j++)for(let i=Math.max(0,Math.ceil((x-r-GX)/CS));i<=Math.min(NX-1,(x+r-GX)/CS);i++){const X=GX+i*CS-x,Z=GZ+j*CS-z;if(Math.abs(X*C+Z*S)<a+m&&Math.abs(Z*C-X*S)<b+m)g[j*NX+i]=0}}GR.push(g)}}
const free=(f,x,z)=>{const i=Math.round((x-GX)/CS),j=Math.round((z-GZ)/CS);return i>=0&&j>=0&&i<NX&&j<NZ&&GR[f][j*NX+i]==1};
function near(f,x,z){const I=Math.round((x-GX)/CS),J=Math.round((z-GZ)/CS);let best=-1,bd=1e9;for(let r=0;r<26&&best<0;r++)for(let j=J-r;j<=J+r;j++)for(let i=I-r;i<=I+r;i++){if(Math.max(Math.abs(i-I),Math.abs(j-J))!=r||i<0||j<0||i>=NX||j>=NZ||!GR[f][j*NX+i])continue;const d=(i-I)**2+(j-J)**2;if(d<bd){bd=d;best=j*NX+i}}return best}
const cx=n=>GX+n%NX*CS,cz=n=>GZ+(n/NX|0)*CS;
function astar(f,a,b){const g=GR[f],D=new Float32Array(NX*NZ).fill(1e9),P=new Int32Array(NX*NZ).fill(-1),h=[],push=(k,n)=>{h.push([k,n]);let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=h[i][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}}return r},bi=b%NX,bj=b/NX|0,H=n=>Math.hypot(n%NX-bi,(n/NX|0)-bj);
 D[a]=0;push(H(a),a);while(h.length){const[k,n]=pop();if(n==b)break;if(k>D[n]+H(n)+.01)continue;const i=n%NX,j=n/NX|0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){if(!x&&!y||i+x<0||i+x>=NX||j+y<0||j+y>=NZ)continue;const m=n+y*NX+x;if(!g[m]||x&&y&&(!g[n+x]||!g[n+y*NX]))continue;const d=D[n]+(x&&y?1.4142:1);if(d<D[m]-1e-4){D[m]=d;P[m]=n;push(d+H(m),m)}}}
 if(D[b]>1e8)return null;const o=[];for(let n=b;n>=0;n=P[n])o.push([cx(n),cz(n)]);o.reverse();
 const see=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.ceil(l/.1);for(let i=1;i<k;i++)if(!free(f,p[0]+(q[0]-p[0])*i/k,p[1]+(q[1]-p[1])*i/k))return false;return true};const r=[o[0]];let i=0;while(i<o.length-1){let j=Math.min(o.length-1,i+90);while(j>i+1&&!see(o[i],o[j]))j--;r.push(o[j]);i=j}return{p:r.map(q=>[q[0],FY[f],q[1]]),d:D[b]*CS}}
// 층 사이는 계단 세 곳을 따져 가장 짧은 길을 고른다
function route(f,x,z,F,X,Z){const a=near(f,x,z);if(a<0)return null;const go=(f,p,F,q,n)=>{if(f==F){const b=near(F,...q),s=near(f,...p);return b<0||s<0?null:astar(f,s,b)}if(!n)return null;const up=F>f;let best=null;for(const k of LK){const A=up?k.a:k.b,B=up?k.b:k.a;if(A[0]!=f)continue;const r=go(f,p,f,A.slice(1),0);if(!r||best&&r.d>best.d)continue;const s=go(B[0],B.slice(1),F,q,n-1);if(!s)continue;const d=r.d+s.d+9;if(!best||d<best.d)best={d,p:[...r.p,...(up?k.v:[...k.v].reverse()),...s.p]}}return best};return go(f,[x,z],F,[X,Z],2)}

/* ── 보는 이 ── */
const me={x:-13,y:0,z:17.5,f:1,yaw:1.7,pit:0},EY=1.6;let mode='tour',path=null,ps=0,look=null,zoom=1,zT=1,run=true,ci=0,co=0,di=-1,wait=0,arrive=null,seen=new Set,say=false,talking=false,fl='all',keys={},drag=null,moved=0,on=false,save=null;
const cur=()=>CO[co][2][ci];
const mk=p=>{const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));return{p,l,n:l[l.length-1]}};
const at=(P,s)=>{s=Math.max(0,Math.min(P.n,s));let i=1;while(i<P.l.length-1&&P.l[i]<s)i++;const a=P.p[i-1],b=P.p[i]||a,t=(s-P.l[i-1])/((P.l[i]-P.l[i-1])||1);return[0,1,2].map(k=>a[k]+(b[k]-a[k])*t)};
function walkTo(f,x,z,then){const r=route(me.f,me.x,me.z,f,x,z);if(!r||r.p.length<2){then&&then();return !!r}path=mk(r.p);ps=0;look=null;zT=1;arrive=then;ring.position.set(...r.p[r.p.length-1]);ring.position.y+=.04;ring.visible=mode=='free';return true}
const put=(f,x,z)=>{const n=near(f,x,z);if(n>=0){x=cx(n);z=cz(n)}Object.assign(me,{f,x,z,y:FY[f]});path=null;ring.visible=false};
const face=(p,now)=>{const dx=p[0]-me.x,dy=p[1]-(me.y+EY),dz=p[2]-me.z;look=[Math.atan2(dx,dz),Math.atan2(dy,Math.hypot(dx,dz))];if(now)[me.yaw,me.pit]=look};
function speak(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();talking=false;if(!say||!t)return;const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.95;const v=speechSynthesis.getVoices().find(v=>/^ko/.test(v.lang));if(v)u.voice=v;talking=true;u.onend=u.onerror=()=>talking=false;speechSynthesis.speak(u)}
const dwell=t=>3.5+t.length*.075;
function stopAt(k,jump){ci=(k+CO[co][2].length)%CO[co][2].length;const s=ST[cur()];di=-1;ui();speak('');const there=()=>{face(s.l);zT=1;wait=dwell(s.t);seen.add(cur());mark();ui();speak(s.n+'. '+s.t)};if(jump||E.calm){put(s.f,...s.p);face(s.l,1);there()}else if(!walkTo(s.f,...s.p,there)){put(s.f,...s.p);there()}}
function detail(k){const s=ST[cur()];di=k;const d=s.d[k],q=d[3]||s.p;const g=()=>{face(d[1]);const r=Math.hypot(d[1][0]-me.x,d[1][2]-me.z);zT=r>9?.62:.8;wait=dwell(d[2]);ui();speak(d[2])};if(Math.hypot(me.x-q[0],me.z-q[1])>(d[3]?.6:2.5)||me.f!=s.f){if(E.calm){put(s.f,...q);g()}else walkTo(s.f,...q,g)}else{path=null;g()}ui()}
function next(){const s=ST[cur()];if(di<s.d.length-1)detail(di+1);else if(ci<CO[co][2].length-1)stopAt(ci+1);else{run=false;done()}}
const mark=()=>{try{localStorage.setItem('gochang-lib',JSON.stringify([...seen]))}catch(e){}};

/* ── 화면 ── */
const el=(t,x,o,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;o&&o.append(e);return e},btn=(x,o,f,c)=>{const b=el('button',x,o,c);b.onclick=f;return b};
let fin=false;function done(){fin=true;seen.add(cur());mark();ui();speak('도서관 한 바퀴를 마쳤습니다.')}
function setMode(m){mode=m;path=null;arrive=null;look=null;zT=1;ring.visible=false;fin=false;speak('');oc.enabled=m=='model';if(m=='model'){floorView(fl);const p=innerWidth<761?1.35:1;const y=p>1?-14:-2;oc.target.set(46,y,10);cam.position.set(20,y+58*p,10+72*p)}else{floorView('all');if(m=='tour'){run=true;stopAt(ci)}else{const s=ST[cur()];if(Math.abs(me.y-FY[me.f])>.05)put(s.f,...s.p)}}ui()}
function floorView(k){fl=k;const v={all:'out shell roof f1 f2 b1',2:'out shell f1 f2 b1',1:'out shell f1 b1',0:'out b1'}[k].split(' ');for(const q in LY)LY[q].g3.visible=v.includes(q);E.ren.shadowMap.needsUpdate=true}
function ui(){const s=ST[cur()],B=$('lCard');B.textContent='';
 for(const b of $('lgo').children)b.setAttribute('aria-pressed',b.dataset.m==mode);
 if(fin&&mode=='tour'){el('h2','도서관 한 바퀴를 마쳤습니다',B);el('p',`열두 곳 가운데 ${seen.size}곳을 다녀왔습니다. 남은 곳은 아래 목록에서 골라 이어 보실 수 있습니다.`,B);const r=el('div','',B,'dt');btn('향교까지 이어 걷기',r,()=>close('tohy'));btn('처음부터 다시',r,()=>{fin=false;run=true;stopAt(0)});btn('지도로 나가기',r,()=>close())}
 else{el('small',`${CO[co][0]} · ${ci+1} / ${CO[co][2].length}`,B);el('h2',s.n,B);el('p',s.t,B);el('h3','눈여겨볼 것',B);const r=el('div','',B,'dt');s.d.forEach((d,i)=>{const b=btn(d[0],r,()=>{if(mode=='model')setMode('free');run=false;detail(i)});b.setAttribute('aria-pressed',i==di)});if(di>=0)el('p',s.d[di][2],B,'dd')}
 const l=$('lList');l.textContent='';CO[co][2].forEach((k,i)=>{const b=btn('',l,()=>{fin=false;run=false;if(mode=='model')setMode('free');stopAt(i,Math.abs(i-ci)>1&&mode=='tour')});el('i',i+1,b);el('span',ST[k].n,b);el('em',['지하 1층','1층','2층'][ST[k].f]+(seen.has(k)?' · 다녀옴':''),b);b.setAttribute('aria-current',i==ci&&!fin)});
 [...$('lCo').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==co));$('lCn').textContent=CO[co][1];
 $('lT').textContent=mode=='tour'?`${ci+1}. ${s.n}`:mode=='free'?'자유롭게 걷기':'모형으로 보기';$('lS').textContent=mode=='tour'?(path?'그곳으로 걸어가고 있습니다':fin?'관람을 마쳤습니다':di<0?'끌어서 둘러보십시오':s.d[di][0]):mode=='free'?'바닥을 누르면 걷고, 끌면 둘러봅니다.':'층을 골라 지붕과 위층을 걷어 보십시오.';
 $('lP').textContent=run?'멈춤':'이어 보기';for(const i of['lB','lP','lN'])$(i).hidden=mode!='tour';$('lF').hidden=mode=='tour';$('lF').textContent='';
 for(const[k,n]of mode=='free'?[[0,'지하'],[1,'1층'],[2,'2층']]:[['all','지붕까지'],[2,'2층'],[1,'1층'],[0,'지하']]){const b=btn(n,$('lF'),()=>{if(mode=='free'){const q={0:[40,7],1:[33,14.6],2:[69,7.6]}[k];put(k,...q);face({0:[36,-4,14],1:[43,6,10],2:[60,5,3]}[k],1)}else floorView(k);ui()});b.setAttribute('aria-pressed',mode=='free'?me.f==k:fl==k)}
 $('lV').setAttribute('aria-pressed',say);$('lV').hidden=mode!='tour'||!window.speechSynthesis}
function shellUI(){const g=$('lgo');for(const[m,t]of[['tour','해설 따라 걷기'],['free','자유롭게 걷기'],['model','모형으로 보기']]){const b=btn(t,g,()=>{setMode(m);$('side').scrollTop=0});b.dataset.m=m}CO.forEach((c,i)=>btn(c[0],$('lCo'),()=>{co=i;ci=0;fin=false;if(mode!='tour')setMode('tour');else{run=true;stopAt(0)}}));
 $('lB').onclick=()=>{fin=false;stopAt(Math.max(0,ci-1))};$('lN').onclick=()=>{if(fin)return;if(ci<CO[co][2].length-1)stopAt(ci+1);else done()};$('lP').onclick=()=>{run=!run;if(run&&fin){fin=false;stopAt(0)}if(!run)speak('');ui()};$('lX').onclick=$('lOut').onclick=()=>close();$('lV').onclick=()=>{say=!say;const s=ST[cur()];speak(say?(di<0?s.n+'. '+s.t:s.d[di][2]):'');ui()};
 ST.forEach((s,i)=>{const b=btn(s.n,$('lm'),()=>{ci=CO[co][2].indexOf(i);if(ci<0){co=0;ci=i}run=false;if(mode=='model')setMode('free');stopAt(ci)});s.el=b;s.w=s.n.length*14+20});
 if(!window.speechSynthesis)$('lV').hidden=true;
 const D=E.ren.domElement;D.addEventListener('pointerdown',e=>{if(on)drag=[e.clientX,e.clientY],moved=0});addEventListener('pointermove',e=>{if(!on||!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];moved+=Math.abs(x)+Math.abs(y);drag=[e.clientX,e.clientY];if(mode!='model'&&moved>4){look=null;const k=.0042*cam.fov/62;me.yaw+=x*k;me.pit=Math.max(-1.2,Math.min(1.35,me.pit+y*k));me.held=2.5}});
 addEventListener('pointerup',e=>{if(on&&drag&&moved<7&&e.target==D&&mode=='free')tap(e);drag=null});addEventListener('pointercancel',()=>drag=null);D.addEventListener('wheel',e=>{if(on&&mode!='model')zT=Math.max(.4,Math.min(1.25,zT*(1+Math.sign(e.deltaY)*.06)))},{passive:true});
 const K={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};addEventListener('keydown',e=>{if(!on||mode!='free'||e.ctrlKey||e.metaKey||e.altKey||!K[e.code])return;keys[K[e.code]]=1;path=null;ring.visible=false;e.preventDefault()});addEventListener('keyup',e=>{if(K[e.code])keys[K[e.code]]=0});addEventListener('blur',()=>keys={})}
const ray=new T.Raycaster;function tap(e){const r=E.ren.domElement.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const m=['f1','f2','b1','out'].map(k=>LY[k].m||LY[k].g3.children.find(c=>c.material==mats.o)).filter(Boolean),h=ray.intersectObjects(m,false).find(h=>h.distance>.4);if(!h||h.distance>95)return;const p=h.point,f=p.y>3.3?2:p.y>-.9?1:0;if(p.x>62.5&&p.x<77&&p.z>10&&f==1&&p.y>1.5){walkTo(2,77.5,11.2);return}if(!walkTo(f,p.x,p.z))$('lS').textContent='그곳까지는 걸어갈 수 없습니다.'}

/* 계절과 시간 */
function env(s,t){if(!built)return;const p=E.TI[t],n=t=='밤',d=t=='노을',C=new T.Color;sun.color.set(p.sun).convertSRGBToLinear();sun.intensity=n?.12:d?1.1:1.2;const v=n?[.3,.8,.4]:d?[-.86,.34,.42]:[-.28,.8,.52];sun.position.set(46+v[0]*120,2+v[1]*120,9+v[2]*120);
 hemi.color.set(n?'#ffdcae':d?'#f6dcc6':'#fbfaf6').convertSRGBToLinear();hemi.groundColor.set(n?'#a37e58':'#d8c6b0').convertSRGBToLinear();hemi.intensity=n?.66:d?.74:.88;fill.intensity=n?.1:.16;mats.o.color.set(n?'#2f3b50':d?'#ab8e82':'#cfd0cc').convertSRGBToLinear();
 const P=E.SE[s],B=[P.tree,P.tree2];const c=s=='봄'?['#fbd3df','#f7bfd0','#fde6ec']:s=='여름'?['#5a9a48','#4f8f42','#6aa653']:s=='가을'?['#d9713a','#c9542f','#e0a03f']:['#b9afa6','#a89d94','#cfc8c0'];for(let i=0;i<trees.count;i++){C.set(c[i*7%3]).convertSRGBToLinear();if(n)C.multiplyScalar(.28);trees.setColorAt(i,C)}trees.instanceColor.needsUpdate=true;trees.count=trees.instanceMatrix.count;E.ren.shadowMap.needsUpdate=true}
function fit(w,h){if(!built)return;cam.aspect=w/h;vf=w<h?74:62;cam.updateProjectionMatrix()}let vf=62;

function open(){if(on)return;const f=$('fade');f.hidden=false;f.textContent='도서관 문을 열고 있습니다';setTimeout(()=>{const first=!built;if(first){build();shellUI();try{for(const k of JSON.parse(localStorage.getItem('gochang-lib')||'[]'))if(ST[k])seen.add(k)}catch(e){}}
  on=true;document.body.classList.add('inlib');save=[$('h1').textContent,$('hp').textContent];$('h1').textContent='고창황윤석도서관';$('hp').textContent='긴 나무 지붕 아래, 책으로 쌓은 산을 걷습니다.';$('side').scrollTop=0;env(...E.now());E.fit();co=0;ci=0;fl='all';fin=false;floorView('all');put(1,...ST[0].p);face(ST[0].l,1);mode='tour';run=!E.calm;oc.enabled=false;stopAt(0,1);f.hidden=true},60)}
function close(w){if(!on)return;on=false;speak('');keys={};oc.enabled=false;document.body.classList.remove('inlib');$('h1').textContent=save[0];$('hp').textContent=save[1];for(const s of ST)s.el.style.visibility='hidden',s.vis='';E.back(w)}
const V3=new T.Vector3;
function step(dt){ // 화면 한 장
 if(mode=='model')oc.update();else{
  if(path){const v=(Math.abs(at(path,ps+.3)[1]-me.y)>.03?1.9:3.1)*(mode=='tour'&&!run?1:1);ps+=v*dt;const a=at(path,ps),b=at(path,ps+1.6);me.x=a[0];me.y=a[1];me.z=a[2];me.f=me.y>2?2:me.y>-2.7?1:0;if(!(me.held>0)&&Math.hypot(b[0]-a[0],b[2]-a[2])>.15)look=[Math.atan2(b[0]-a[0],b[2]-a[2]),Math.atan2((b[1]-a[1])*.6,1.8)-.02];if(ps>=path.n){path=null;ring.visible=false;const g=arrive;arrive=null;g?g():ui()}}
  else if(mode=='free'){const t=(keys.r?1:0)-(keys.l?1:0),m=(keys.f?1:0)-(keys.b?1:0);if(t){look=null;me.yaw-=t*1.7*dt}if(m){const d=m*2.8*dt,X=me.x+Math.sin(me.yaw)*d,Z=me.z+Math.cos(me.yaw)*d;look=null;if(free(me.f,X,Z)){me.x=X;me.z=Z}else if(free(me.f,X,me.z))me.x=X;else if(free(me.f,me.x,Z))me.z=Z;else for(const k of LK){const A=k.a[0]==me.f?k.a:k.b[0]==me.f?k.b:null;if(m>0&&A&&Math.hypot(A[1]-me.x,A[2]-me.z)<1.2){const B=A==k.a?k.b:k.a;walkTo(...B);break}}}}
  else if(mode=='tour'&&run&&!fin&&!talking){wait-=dt;if(wait<=0&&!drag)next()}
  me.held=Math.max(0,(me.held||0)-dt);
  if(look){const k=Math.min(1,dt*(path?3.2:2.4)),d=((look[0]-me.yaw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;me.yaw+=d*k;me.pit+=(look[1]-me.pit)*k}
  zoom+=(zT-zoom)*Math.min(1,dt*2.5);const fv=vf*zoom;if(Math.abs(cam.fov-fv)>.01){cam.fov=fv;cam.updateProjectionMatrix()}
  cam.position.set(me.x,me.y+EY,me.z);const c=Math.cos(me.pit);cam.lookAt(me.x+Math.sin(me.yaw)*c,me.y+EY+Math.sin(me.pit),me.z+Math.cos(me.yaw)*c)}
 if(mode=='model'&&cam.fov!=48){cam.fov=48;cam.updateProjectionMatrix();zoom=48/vf}
 E.ren.render(sc,cam);
 const w=E.stage.clientWidth,h=E.stage.clientHeight,u=[];for(const s of ST){const y=FY[s.f]+2.1,d=cam.position.distanceTo(V3.set(s.p[0],y,s.p[1]));V3.project(cam);let ok=mode!='tour'&&V3.z<1&&Math.abs(V3.x)<1&&Math.abs(V3.y)<.98&&(mode=='model'?fl=='all'||fl==s.f:s.f==me.f&&d>2.5&&d<26);if(ok){const x=(V3.x+1)/2*w,Y=(1-V3.y)/2*h-34;if(u.some(q=>Math.abs(q[0]-x)<(q[2]+s.w)/2&&Math.abs(q[1]-Y)<30))ok=false;else{u.push([x,Y,s.w]);s.el.style.transform=`translate(${x.toFixed(1)}px,${Y.toFixed(1)}px) translateX(-50%)`}}const v=ok?'visible':'hidden';if(s.vis!=v)s.el.style.visibility=s.vis=v}}
return{init:e=>E=e,open,close,env,fit,step,exterior,get on(){return on},t:{me,ST,LK,put,face,stopAt,detail,setMode,floorView,route,free,near,GR,get cam(){return cam},get info(){return{mode,ci,di,run,fin,path:!!path}},pause(){run=false},skip(){if(path)ps=path.n}}}})();
