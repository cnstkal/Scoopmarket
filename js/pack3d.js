/* 3D 포장 작업대: 서랍을 열고, 상품을 집어 들어 상자에 쌓고, 완충재·덮개·테이프·라벨로 마무리 */
import * as THREE from './vendor/three.module.min.js';
import {makeModel,trimTex,dimsOf} from './models3d.js?v=7';
const SM=window.SM,$=SM.$,esc=SM.esc;
const wrap=$('#pk3d');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#F3F1EC');
const cam=new THREE.PerspectiveCamera(38,1,.1,100);
const orbit={th:0,ph:.74,r:14.5,tx:0,ty:1.5,tz:-1.9};
function placeCam(){const s=Math.sin(orbit.ph);cam.position.set(orbit.tx+orbit.r*s*Math.sin(orbit.th),orbit.ty+orbit.r*Math.cos(orbit.ph),orbit.tz+orbit.r*s*Math.cos(orbit.th));cam.lookAt(orbit.tx,orbit.ty,orbit.tz);cam.updateMatrixWorld();need()}

/* 조명: 부드러운 하늘빛 + 그림자 */
scene.add(new THREE.HemisphereLight('#ffffff','#d9d2c6',1.6));
const sun=new THREE.DirectionalLight('#ffffff',1.9);sun.position.set(-4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:25});sun.shadow.bias=-.0008;sun.shadow.radius=4;scene.add(sun);

const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));
const mesh=(g,m,cast=true,recv=true)=>{const x=new THREE.Mesh(g,m);x.castShadow=cast;x.receiveShadow=recv;return x};
const BOX=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

/* 작업대 */
const bench=mesh(BOX(14,.4,9),M('#FBFAF7'),false,true);bench.position.set(0,-.2,.6);scene.add(bench);
const mat=mesh(BOX(5.2,.02,4),M('#E6F5EF'),false,true);mat.position.set(0,.01,-.6);scene.add(mat);
const edge=mesh(BOX(14,.06,.06),M('#A8DCCB'),false,false);edge.position.set(0,.01,5.08);scene.add(edge);

/* 택배 상자: 바닥·벽 두께가 있는 골판지 */
const B={x:0,z:-.6,w:3.4,d:2.6,h:1.25,t:.06};B.floor=.06;B.in={x0:B.x-B.w/2+B.t,x1:B.x+B.w/2-B.t,z0:B.z-B.d/2+B.t,z1:B.z+B.d/2-B.t};
const B0={w:B.w,d:B.d,h:B.h,floor:B.floor,t:B.t,back:B.z-B.d/2};
const mixC=(a,b,k)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
const cvTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());renderer.initTexture(t);return t};
/* 아이폰은 캔버스 메모리가 적어서, 다 쓴 그림은 바로 비움 */const killTex=t=>{if(!t)return;t.dispose();const c=t.image;if(c&&c.getContext)c.width=c.height=0};
const heart=(g,x,y,r)=>{g.beginPath();g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.8,y-r*1.1,x,y-r*.35);g.bezierCurveTo(x+r*.8,y-r*1.1,x+r*1.5,y-r*.1,x,y+r*.9);g.fill()};
const dot=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
/* 뚜껑 포장지 무늬 5종: 물방울 · 깅엄 · 하트 · 데이지 · 사선 */
const WRAP=[(g,w,h,c)=>{g.fillStyle=c;for(let j=0;j<9;j++)for(let i=0;i<12;i++)dot(g,i*92+(j%2)*46,j*92+24,15)},
 (g,w,h,c)=>{g.fillStyle=c;g.globalAlpha=.5;for(let i=0;i<w;i+=104)g.fillRect(i,0,52,h);for(let j=0;j<h;j+=104)g.fillRect(0,j,w,52);g.globalAlpha=1},
 (g,w,h,c)=>{g.fillStyle=c;for(let j=0;j<8;j++)for(let i=0;i<10;i++)heart(g,i*116+(j%2)*58,j*106+34,23)},
 (g,w,h,c)=>{for(let j=0;j<6;j++)for(let i=0;i<8;i++){const x=i*150+(j%2)*75,y=j*138+50;g.fillStyle=c;for(let k=0;k<5;k++)dot(g,x+Math.cos(k*1.257-1.57)*17,y+Math.sin(k*1.257-1.57)*17,13);g.fillStyle='#FFD977';dot(g,x,y,10)}},
 (g,w,h,c)=>{g.strokeStyle=c;g.lineWidth=20;for(let i=-h;i<w;i+=68){g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke()}}];
const lidTop=M('#fff',{roughness:.75}),lidSide=M('#fff',{roughness:.75}),washi=M('#fff',{roughness:.6});let wrapKey='';
function wrapTex(c,h){const key='#'+c.getHexString(),k=key+h%5;if(k===wrapKey)return;wrapKey=k;const hsl=c.getHSL({}),light=hsl.l>.93,pat=light?'#F6C9D8':mixC(key,'#ffffff',.72),deep=light?'#F3A9C0':mixC(key,'#6b4a6e',.32);
  [lidTop,washi].forEach(m=>killTex(m.map));lidSide.color.set(light?'#FFF6F9':mixC(key,'#ffffff',.18));
  lidTop.map=cvTex(1024,784,(g,w,h2)=>{g.fillStyle=key;g.fillRect(0,0,w,h2);WRAP[h%5](g,w,h2,pat)});lidTop.map.wrapT=THREE.RepeatWrapping;lidTop.map.repeat.y=-1;lidTop.map.needsUpdate=true;
  washi.map=cvTex(1024,96,(g,w)=>{g.fillStyle='#FFFDF8';g.fillRect(0,0,w,96);g.fillStyle=deep;g.fillRect(0,5,w,5);g.fillRect(0,86,w,5);for(let i=0;i<16;i++)i%2?heart(g,i*64+32,48,16):dot(g,i*64+32,48,7)});lidTop.needsUpdate=washi.needsUpdate=true}
const cardOut=M('#F7C6D9',{roughness:.8}),cardIn=M('#FBE3EC',{roughness:.9});
const PASTEL=['#F7C6D9','#CDE4F7','#CFEBD8','#E2D6F5','#FBE5C4','#F8D3C9','#CBEFEA','#F6E7A8','#F3D1EC'];
const FAV={pink:'#F7C6D9',blue:'#BFDDF8',yellow:'#F8E58C',purple:'#D5C3F4',green:'#BFEBD3',orange:'#F9CDA8',red:'#F2A7A7',white:'#FBFBFB',black:'#8E8F9A',brown:'#D9BFA8'};
function boxColor(o){const id=o&&o.id;let h=0;for(const ch of String(id||''))h=(h*31+ch.charCodeAt(0))>>>0;const c=new THREE.Color(FAV[SM.favColor(o)]||PASTEL[h%PASTEL.length]);/* 좋아하는 색을 말한 손님은 그 색 상자 */cardOut.color.copy(c);cardIn.color.copy(c.clone().lerp(new THREE.Color('#ffffff'),.4));paperM.color.copy(c.clone().lerp(new THREE.Color('#ffffff'),.6));wrapTex(c,h);[cardOut,lidSide].forEach(m=>{m.emissive.copy(m.color);m.emissiveIntensity=.2});/* 그늘진 앞면이 칙칙하지 않게 */need&&need()}
const box=new THREE.Group();box.position.set(B.x,0,B.z);scene.add(box);const shell=new THREE.Group();box.add(shell);
const bfloor=mesh(BOX(B.w,B.floor,B.d),cardIn);bfloor.position.y=B.floor/2;shell.add(bfloor);
/* 바닥에 까는 포장지 (상자 색에 맞춰 바뀜) */const paperTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=3;for(let i=-256;i<512;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.stroke();g.beginPath();g.moveTo(i,256);g.lineTo(i+256,0);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2.4);t.colorSpace=THREE.SRGBColorSpace;return t})();
const paperM=M('#fff',{map:paperTex,roughness:1});const paper=mesh(new THREE.PlaneGeometry(B.w-2*B.t-.04,B.d-2*B.t-.04),paperM,false,true);paper.rotation.x=-Math.PI/2;paper.position.y=B.floor+.003;shell.add(paper);
[[0,B.d/2-B.t/2,B.w,B.t],[0,-B.d/2+B.t/2,B.w,B.t],[B.w/2-B.t/2,0,B.t,B.d-2*B.t],[-B.w/2+B.t/2,0,B.t,B.d-2*B.t]].forEach(([x,z,w,d])=>{const g=new THREE.Group(),o=mesh(BOX(w,B.h,d),[cardOut,cardOut,cardOut,cardOut,cardIn,cardIn]);o.position.y=B.h/2;g.position.set(x,0,z);g.add(o);shell.add(g)});
const boxHit=mesh(BOX(B.w,.02,B.d),new THREE.MeshBasicMaterial({visible:false}),false,false);boxHit.position.y=B.h;boxHit.userData.k='boxtop';shell.add(boxHit);
/* 덮개 4장 (경첩 회전) */
/* 메일러 상자: 양옆 작은 날개 2장 + 앞 접이 날개 + 뒤에 붙은 큰 뚜껑 */
let lidSkirt;const flaps=[];[['l',-B.w/2,0,.5,B.d*.86],['r',B.w/2,0,.5,B.d*.86],['f',0,B.d/2,B.w*.92,.42],['b',0,-B.d/2,B.w+.08,B.d+.05]].forEach(([k,x,z,w,d],i)=>{const piv=new THREE.Group();piv.position.set(x,B.h,z);
  const f=mesh(BOX(k==='l'||k==='r'?w:w-.02,.03,k==='l'||k==='r'?d-.02:d),k==='b'?[lidSide,lidSide,cardIn,lidTop,lidSide,lidSide]:cardIn);
  if(k==='l')f.position.x=-w/2;if(k==='r')f.position.x=w/2;if(k==='f')f.position.z=d/2;if(k==='b')f.position.z=-d/2;
  if(k==='b'){/* 닫았을 때만 보이는 뚜껑 옆면 */const sk=new THREE.Group(),H=.3;[[0,-d+.012,w,.024],[-w/2+.006,-d/2,.024,d],[w/2-.006,-d/2,.024,d]].forEach(([x2,z2,w2,d2])=>{const q=mesh(BOX(w2,H,d2),lidSide);q.position.set(x2,H/2,z2);sk.add(q)});piv.add(sk);lidSkirt=sk}
  f.userData.k='flap';f.userData.i=i;piv.add(f);piv.userData={k,open:1,v:1};shell.add(piv);flaps.push(piv)});
/* 덮개 각도 단순화: v=1 열림(밖으로 누움), v=0 닫힘(안으로 덮음) */
function flapAngle(p){const v=p.userData.v,k=p.userData.k,ky=B.h/B0.h,ang=v*(k==='b'?1.42:.28)+(1-v)*(-Math.PI);p.scale.y=1+(1/ky-1)*(1-v);
  if(k==='l')p.rotation.z=ang;else if(k==='r')p.rotation.z=-ang;else if(k==='f')p.rotation.x=ang;else p.rotation.x=-ang;
  if(k==='b')lidSkirt.visible=v<.45;p.position.y=B0.h+(1-v)*(k==='b'?.07:k==='f'?.035:0)/ky}
flaps.forEach(flapAngle);
/* 상자 크기: 담을 상품들의 부피·크기·개수를 실제로 쌓아 보고 다 들어가는 가장 작은 상자. 뒷면 위치는 그대로 두고 옆과 앞으로 커짐 */
const BOXES=[];for(let w=3;w<=6.61;w+=.3)BOXES.push([w,w*.74]);
let SZ=null;
function setSize(s){SZ=s;const kx=s[0]/B0.w,ky=s[2]/B0.h,kz=s[1]/B0.d;shell.scale.set(kx,ky,kz);B.w=s[0];B.h=s[2];B.d=s[1];B.floor=B0.floor*ky;B.z=B0.back+B.d/2;const tx=B0.t*kx,tz=B0.t*kz;
  B.in={x0:B.x-B.w/2+tx,x1:B.x+B.w/2-tx,z0:B.z-B.d/2+tz,z1:B.z+B.d/2-tz};box.position.set(B.x,0,B.z);mat.scale.set((B.w+1.8)/5.2,1,(B.d+1.4)/4);mat.position.z=B.z;flaps.forEach(flapAngle);buildRibbon();/* 상자가 높으면 서랍장도 올려서 맨 아랫줄이 안 가리게 */cab.position.y=Math.max(0,B.h-1.4)*.95}
/* 큰 것부터 구석에 차곡차곡: 다 들어가면 자리 목록, 아니면 null */
function trial(L,[w,d,h],flat){const G=.05,tx=B0.t*w/B0.w,tz=B0.t*d/B0.d,fl=B0.floor*h/B0.h,x0=-w/2+tx,x1=w/2-tx,z0=B0.back+tz,z1=B0.back+d-tz,out=[];
  for(const f of L){let b=null;for(let z=z0+f.d/2;z<=z1-f.d/2+.001;z+=.12)for(let x=x0+f.w/2;x<=x1-f.w/2+.001;x+=.12){let y=fl;for(const q of out)if(Math.abs(q.x-x)<(q.f.w+f.w)/2+G-.02&&Math.abs(q.z-z)<(q.f.d+f.d)/2+G-.02)y=Math.max(y,q.y+q.f.h);
      if(y+f.h>h+.02||(flat&&y>fl+.001))continue;const s=y*10+Math.hypot(x-x0,z-z0);if(!b||s<b.s)b={x,z,y,s,f}}if(!b)return null;out.push(b)}return out}
function bestBox(L){L=L.slice().sort((a,b)=>b.w*b.d-a.w*a.d);const top=Math.max(1.05,...L.map(f=>f.h+.16)),area=L.reduce((a,f)=>a+f.w*f.d,0);
  /* 사진이 안 가려지게 한 겹으로 펼쳐지는 상자부터 */for(const [w,d] of BOXES){if(area>w*d)continue;const s=[w,d,top],at=trial(L,s,1);if(at)return {s,at,flat:1}}
  for(const [h,from] of [[top,0],[Math.max(top,1.7),5],[Math.max(top,2.2),8]])for(let i=from;i<BOXES.length;i++){const [w,d]=BOXES[i];if(h===top&&area>w*d*1.6)continue;const s=[w,d,h],at=trial(L,s);if(at)return {s,at}}
  const l=BOXES[BOXES.length-1];return {s:[l[0],l[1],2.2],at:null}}
const foot=(p,ry,k)=>{const D=dimsOf(p),r=Math.abs(Math.sin(ry||0))>.7;k=k||1;return {w:(r?D.d:D.w)*k,d:(r?D.w:D.d)*k,h:D.h*k}};
/* 담은 상품 + 아직 담을 상품(고르기 전이면 그 카테고리의 보통 크기) */
function needFeet(o){const L=[],n=SM.packNeed(o),c={};P(o).placed.forEach(u=>{c[u.pid]=(c[u.pid]||0)+1;L.push(foot(SM.prod(u.pid)||u,u.ry))});
  Object.values(n).forEach(x=>{for(let i=c[x.pid]||0;i<x.n;i++)L.push(foot(SM.prod(x.pid)||x))});
  Object.values(SM.openNeed(o)).forEach(x=>{const q=SM.openProds(o,x.kind)[0]||{kind:x.kind,size:(SIM.KINDS[x.kind]||{}).size};for(let i=0;i<x.n;i++)L.push(foot(q))});return L}
function sizeOf(o){const pk=P(o);if(!pk.box){pk.box=bestBox(needFeet(o)).s;repack(o)}return pk.box}
/* 담긴 상품을 지금 상자에 맞춰 다시 차곡차곡 */
function repack(o){const pk=P(o),U=pk.placed.filter(u=>u.where==='box').map(u=>({u,f:foot(SM.prod(u.pid)||u,u.ry)})).sort((a,b)=>b.f.w*b.f.d-a.f.w*a.f.d);if(!U.length)return;
  let at=trial(U.map(a=>a.f),pk.box,1)||trial(U.map(a=>a.f),pk.box),k=1;while(!at&&k>.35){k-=.1;at=trial(U.map(a=>({w:a.f.w*k,d:a.f.d*k,h:a.f.h*k})),pk.box)}if(at)U.forEach((a,i)=>Object.assign(a.u,{x:at[i].x,y:at[i].y,z:at[i].z,s:k}))}
function applyBox(s){P(O).box=s;setSize(s);resize()}
/* 놓을 자리가 없으면 상자를 한 단계씩 키움 */
function growFor(x,z,m,auto){let s=fitSpot(x,z,m,auto);const f=fp(m),h0=Math.max(SZ[2],f.h+.16),L=[];if(!s){if(h0>SZ[2])L.push([SZ[0],SZ[1],h0]);BOXES.forEach(([w,d])=>{if(w>SZ[0]+.01)L.push([w,d,h0])});const l=L.length&&L[L.length-1][0]>SZ[0]?L[L.length-1]:SZ;[1.7,2.2].forEach(h=>{if(h>h0)L.push([l[0],l[1],h])});
    const old=SZ;for(const t of L){setSize(t);s=fitSpot(x,z,m,auto);if(s)break}if(s){applyBox(SZ);sink(true);s=fitSpot(x,z,m,auto)||s;SM.toast('상품에 맞춰 더 큰 상자로 바꿨어요.')}else setSize(old)}return s}
/* 다 담은 뒤 상자가 헐렁하면 딱 맞는 상자로. 직접 옮겨 놓은 상품이 있으면 그대로 둠 */
function tighten(){const pk=P(O);if(pk.step>0||pk.placed.some(u=>u.hand||u.where!=='box'))return;const b=bestBox(needFeet(O));const piled=pk.placed.some(u=>u.y>B.floor+.02);if(!b.at||!(b.s[0]*b.s[1]*b.s[2]<=SZ[0]*SZ[1]*SZ[2]*.93||(piled&&b.flat)))return;
  applyBox(b.s);repack(O);boxItems().forEach(m=>{const u=m.userData.u;m.scale.setScalar(u.s||1);tween(m.position,'x',u.x,260);tween(m.position,'z',u.z,260);settle(m,u.y)})}
/* 테이프와 라벨 */
/* 마스킹테이프: 뚜껑 앞 모서리를 감싸 붙임 */
const tape=mesh(BOX(1,.012,.24),washi,false,true);{const fr=mesh(BOX(1,.22,.012),washi,false,true);fr.position.set(0,-.105,.12);tape.add(fr)}tape.visible=false;box.add(tape);
const tapeZ=()=>B.d/2+.05*B.d/B0.d-.105,LX=()=>B.w/2-1,LZ=()=>B.d/2-.88;/* 송장 자리: 리본을 피한 오른쪽 아래 */
/* 포장 꾸미기: 손편지 카드 · 씰 스티커 · 리본 */
const CARDS=['고마워요','좋은 하루 보내요','최애가 많이 나왔길!','또 만나요'],SEALS=['#F4A7B9','#F7D774','#9EC4EC','#A8DCCB','#B7A2D8'],RIBBONS=[null,'#F4A7B9','#9EC4EC','#B7A2D8','#F7D774'];
function noteTex(msg,name){const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');x.fillStyle='#FFFDF7';x.fillRect(0,0,512,320);x.strokeStyle='#F2C9D4';x.lineWidth=10;x.strokeRect(14,14,484,292);
  x.fillStyle='#8A6F9E';x.font='600 30px Pretendard,sans-serif';x.fillText((name||'')+' 님께',44,84);x.fillStyle='#3B3340';x.font='700 44px Pretendard,sans-serif';x.fillText(msg,44,170);x.fillStyle='#E58FA6';x.font='40px sans-serif';x.fillText('♡',430,270);x.fillStyle='#8A8290';x.font='500 24px Pretendard,sans-serif';x.fillText('scoop market',44,268);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const decoCard=mesh(BOX(1.3,.01,.82),M('#ffffff'),false,true);decoCard.visible=false;box.add(decoCard);
const sealTex=c=>cvTex(256,256,g=>{g.fillStyle=c;for(let i=0;i<18;i++)dot(g,128+Math.cos(i*Math.PI/9)*102,128+Math.sin(i*Math.PI/9)*102,21);dot(g,128,128,106);g.strokeStyle='#fff';g.lineWidth=5;g.setLineDash([11,9]);g.beginPath();g.arc(128,128,92,0,7);g.stroke();g.fillStyle='#fff';heart(g,128,100,33);g.textAlign='center';g.font='800 31px Pretendard,sans-serif';g.fillText('고마워요',128,176)});
const flat=(w,d)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);return g};
const seal=mesh(flat(.74,.74),M('#fff',{roughness:.5,alphaTest:.5}),false,true);seal.visible=false;box.add(seal);
/* 리본: 넓은 새틴 끈 + 도톰한 고리 매듭 + 꼬리 */
const ribbon=new THREE.Group();ribbon.visible=false;box.add(ribbon);
const rM=M('#F4A7B9',{roughness:.38,side:THREE.DoubleSide}),rD=M('#F4A7B9',{roughness:.45,side:THREE.DoubleSide});
function strip(pts){/* [x,y,z폭,z중심] 점을 따라가는 천 */const v=[],ix=[];pts.forEach(([x,y,w,z=0],i)=>{v.push(x,y,z-w/2,x,y,z+w/2);if(i){const a=i*2;ix.push(a-2,a-1,a,a,a-1,a+1)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
function buildRibbon(){ribbon.children.forEach(o=>o.geometry.dispose());ribbon.clear();const x0=-B.w*.21,z0=-B.d*.17,W=.2,ex=B.w/2+.06*B.w/B0.w,ez=B.d/2+.065*B.d/B0.d,H=B.h+.1,add=(g,m,x,y,z,ry)=>{const o=mesh(g,m,true,true);o.position.set(x,y,z);o.rotation.y=ry||0;ribbon.add(o);return o};
  add(BOX(ex*2,.014,W),rM,0,0,z0);add(BOX(W,.014,ez+B.d/2),rM,x0,.002,(ez-B.d/2)/2);add(BOX(W,H,.014),rD,x0,-H/2,ez);[-1,1].forEach(s=>add(BOX(.014,H,W),rD,s*ex,-H/2,z0));
  [-1,1].forEach(s=>{const P1=[];for(let i=0;i<=28;i++){const t=i/28,q=Math.sin(Math.PI*t);P1.push([s*.6*Math.pow(q,.85),.03+.3*q*t*1.25,.1+.3*Math.pow(q,1.3)])}add(strip(P1),rM,x0,0,z0,s*.2);
    const T1=[];for(let i=0;i<=12;i++){const t=i/12;T1.push([t*.72,.035+.035*Math.sin(t*6),.1+.1*t])}const g=strip(T1);/* 꼬리 끝 제비꼬리 */const p=g.attributes.position,n=p.count;p.setX(n-2,p.getX(n-2)+.05);p.setX(n-1,p.getX(n-1)-.05);add(g,rD,x0,0,z0,-Math.PI/2+s*.42)});
  const k=add(new THREE.SphereGeometry(.12,20,14),rM,x0,.09,z0);k.scale.set(.95,.75,1.1)}
function showDeco(){const pk=O&&P(O),d=pk&&pk.deco,top=B.h+.11+.035;decoCard.visible=seal.visible=ribbon.visible=false;if(!d)return;
  if(d.card!=null&&(pk.flaps||0)<4){const ck=d.card+'|'+O.id;if(decoCard.userData.ck!==ck){decoCard.userData.ck=ck;killTex(decoCard.material.map);decoCard.material=M('#ffffff',{map:noteTex(CARDS[d.card],O.customer)})}decoCard.position.set(-.3,B.h-.18,.15);decoCard.rotation.y=.12;decoCard.visible=true}
  if((pk.flaps||0)>=4){if(d.ribbon){rM.color.set(RIBBONS[d.ribbon]);rD.color.set(mixC(RIBBONS[d.ribbon],'#7a4a6a',.06));rD.emissive.copy(rD.color);rD.emissiveIntensity=.22;ribbon.position.set(0,top-.022,0);ribbon.visible=true}if(d.seal!=null){if(seal.userData.c!==d.seal){seal.userData.c=d.seal;killTex(seal.material.map);seal.material.map=sealTex(mixC(SEALS[d.seal],'#c05a86',.12));seal.material.needsUpdate=true}seal.position.set(-B.w/2+.47,top-.015,B.d/2-.62);seal.rotation.y=.16;seal.visible=true}}}
function labelTex(o){let n=0;for(const ch of String(o&&o.id||''))n=(n*33+ch.charCodeAt(0))>>>0;const no=String(n%1e8+1e8).slice(1),F=(w,p)=>w+' '+p+'px Pretendard, -apple-system, sans-serif';
 return cvTex(960,630,(g,w,h)=>{const fit=(t,x,y,wt,p,mx)=>{g.font=F(wt,p);const k=g.measureText(t).width;if(k>mx)g.font=F(wt,p*mx/k);g.fillText(t,x,y)};
  g.beginPath();g.roundRect(4,4,w-8,h-8,44);g.clip();g.fillStyle='#FFFEFB';g.fillRect(0,0,w,h);g.fillStyle='#A8DCCB';g.fillRect(0,0,w,122);g.fillStyle='#fff';for(let i=0;i<=16;i++)dot(g,i*60,124,17);g.fillStyle='#FFFEFB';g.fillRect(0,124,w,20);
  dot(g,72,60,27);g.fillStyle='#B7A2D8';dot(g,72,60,20);g.fillStyle='#fff';dot(g,65,52,7);g.fillStyle='#24433A';g.font=F(800,50);g.fillText('scoop market',116,78);g.fillStyle='#fff';heart(g,w-76,60,24);
  g.fillStyle='#8A6F9E';g.font=F(700,34);g.fillText('받는 분',50,202);g.fillStyle='#26272D';fit((o?o.customer:'')+' 님',50,302,800,92,600);g.fillStyle='#6B6F7A';fit(o?SM.lineName(o):'',50,366,600,38,600);
  g.strokeStyle='#D9D3E4';g.lineWidth=4;g.setLineDash([14,12]);g.beginPath();g.moveTo(44,410);g.lineTo(w-44,410);g.stroke();g.setLineDash([]);
  g.fillStyle='#2B2D33';let x=50;for(let i=0;x<580;i++){const b=3+((n>>>(i%24))&3)*3;g.fillRect(x,444,b,100);x+=b+5+(i*7+n)%3*3}g.font=F(600,30);g.fillText(no.slice(0,4)+' '+no.slice(4),50,586);
  g.fillStyle='#8A8D98';g.font=F(600,30);g.fillText('보내는 분',650,480);g.fillStyle='#26272D';g.font=F(800,40);g.fillText('스쿱마켓',650,530);
  g.save();g.translate(790,272);g.rotate(-.2);g.strokeStyle=g.fillStyle='#F08BA6';g.lineWidth=7;g.beginPath();g.arc(0,0,92,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,79,0,7);g.stroke();g.textAlign='center';g.font=F(800,38);g.fillText('정성',0,-8);g.fillText('포장',0,36);heart(g,0,-55,12);g.restore()})}
const labelMat=o=>M('#fff',{map:labelTex(o),alphaTest:.5,roughness:.7});
const label=mesh(flat(1.6,1.05),M('#ffffff'),true,true);label.userData.k='label';label.visible=false;scene.add(label);
/* 완충재 */
const fillGrp=new THREE.Group();box.add(fillGrp);
const fillGeo=new THREE.IcosahedronGeometry(.11,0),fillMats=[M('#ffffff'),M('#D9CBF2'),M('#BFE8D8'),M('#FFD9E4')];

/* 서랍장 */
const cab=new THREE.Group();scene.add(cab);let drawers=[];
const CAB={z:-4.15,d:1.5,h:.75};
/* 서랍 이름표: 앞판 비율에 맞춰 크게, 담을 서랍은 노랗게 */
const FT={};let ftSize='';/* 이름표 그림은 한 번 그려 두고 다시 씀 */
function clearFronts(){Object.keys(FT).forEach(k=>{killTex(FT[k]);delete FT[k]})}
function frontTex(g,w,h){const sz=w.toFixed(3)+'x'+h.toFixed(3);if(sz!==ftSize||Object.keys(FT).length>150){clearFronts();ftSize=sz}const k=[g.name,g.color,!g.decoy&&g.left>0].join('|');return FT[k]||(FT[k]=drawFront(g,w,h))}
function drawFront(g,w,h){const cv=document.createElement('canvas'),K=400;cv.width=Math.round(w*K);cv.height=Math.round(h*K);const c=cv.getContext('2d'),X=cv.width,Y=cv.height,need=!g.decoy&&g.left>0,F=n=>'800 '+n+'px Pretendard, -apple-system, sans-serif';
  c.fillStyle=need?'#FFE680':'#FFFFFF';c.fillRect(0,0,X,Y);c.fillStyle=g.color;c.fillRect(0,0,X,Y*.13);c.textAlign='center';c.textBaseline='middle';
  const nm=g.name,cuts=[[nm]];if(nm.length>2){const sp=[...nm].map((x,i)=>x===' '||x==='/'?i:-1).filter(i=>i>0);if(sp.length)sp.forEach(i=>cuts.push([nm.slice(0,nm[i]==='/'?i+1:i),nm.slice(i+1)]));else if(nm.length>3)cuts.push([nm.slice(0,Math.ceil(nm.length/2)),nm.slice(Math.ceil(nm.length/2))])}
  const top=Y*.15,bot=Y*.74,H=bot-top;let best=null;c.font=F(100);cuts.forEach(l=>{const f=Math.min(X*.92/Math.max(...l.map(t=>c.measureText(t).width))*100,H/l.length/1.08,Y*.34);if(!best||f>best.f*1.05)best={f,l}});
  c.fillStyle='#1F2126';c.font=F(best.f);best.l.forEach((t,i)=>c.fillText(t,X/2,top+H/2+(i-(best.l.length-1)/2)*best.f*1.08));
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());renderer.initTexture(t);return t}
/* 폰에서는 줄을 늘려 모든 서랍이 한 화면에 들어오게 */
/* 라벨이 놓이는 곳: 폰은 상자 앞, 넓은 화면은 상자 옆 */const labelX=()=>isSmall()?B.x+.5:B.x+B.w/2+1.3,labelZ=()=>isSmall()?B.z+B.d/2+.66:B.z+.4;const isSmall=()=>wrap.clientWidth>0&&wrap.clientWidth<600;let cabSmall=false,cabBox=null;
/* 폰: 서랍장 윗줄과 상자가 함께 보이는 가장 가까운 시점 */
function fitSmall(){const F=CAB.z+CAB.d/2,pts=([[-cabBox.w,cabBox.top+cab.position.y,F],[cabBox.w,cabBox.top+cab.position.y,F],[-B.w/2-.2,0,B.z+B.d/2+1.15],[B.w/2+.2,0,B.z+B.d/2+1.15]]).map(a=>new THREE.Vector3(...a)),v=new THREE.Vector3();let best=null;orbit.tx=0;
  for(let ty=-1;ty<=4.5;ty+=.25)for(let r=6;r<=20;r+=.25){if(best&&r>=best.r)break;orbit.ty=ty;orbit.r=r;placeCam();if(pts.every(p=>{v.copy(p).project(cam);return Math.abs(v.x)<.985&&Math.abs(v.y)<.97})){best={ty,r};break}}
  if(best)Object.assign(orbit,best);else Object.assign(orbit,{ty:1.5,r:14.5})}
function buildCabinet(groups){cab.traverse(o=>{if(o.isMesh&&!o.userData.item)o.geometry.dispose()});cabSmall=isSmall();cab.clear();drawers=[];const n=Math.max(1,groups.length),rows=cabSmall?Math.ceil(n/9):n<=6?1:n<=14?2:n<=27?3:n<=44?4:5,cols=Math.ceil(n/rows),W=Math.min(cabSmall?7.6:10,cols*1.02),dw=W/cols,H=CAB.h*rows,Y0=cabSmall?1:1.75;cabBox={w:W/2+.1,top:Y0+H};
  const top=mesh(BOX(W+.2,.06,CAB.d+.1),M('#F5F2EC')),back=mesh(BOX(W+.2,H,.06),M('#EDE8E0'));top.position.set(0,Y0+H,CAB.z);back.position.set(0,Y0+H/2,CAB.z-CAB.d/2);const bot=mesh(BOX(W+.2,.08,CAB.d+.1),M('#EDE8E0'));bot.position.set(0,Y0-.04,CAB.z);cab.add(top,back,bot);[-1,1].forEach(sx=>[-1,1].forEach(sz=>{const lg=mesh(BOX(.1,Y0+1,.1),M('#D9D2C6'));lg.position.set(sx*(W/2+.02),Y0/2-.5,CAB.z+sz*(CAB.d/2-.05));cab.add(lg)}));
  [-1,1].forEach(s=>{const sd=mesh(BOX(.06,H,CAB.d),M('#EDE8E0'));sd.position.set(s*(W/2+.07),Y0+H/2,CAB.z);cab.add(sd)});
  groups.forEach((g,i)=>{const d=new THREE.Group(),col=i%cols,row=Math.floor(i/cols),x=-W/2+dw*(col+.5);d.position.set(x,Y0+row*CAB.h,CAB.z);d.userData.col=col;
    const trayM=M('#EFEBE4'),wood=M('#FBFAF7');const fl=mesh(BOX(dw-.1,.05,CAB.d-.1),trayM);fl.position.y=.08;d.add(fl);
    [[-(dw-.1)/2,0],[(dw-.1)/2,0]].forEach(([xx])=>{const s=mesh(BOX(.04,.3,CAB.d-.1),wood);s.position.set(xx,.2,0);d.add(s)});
    const bk=mesh(BOX(dw-.1,.3,.04),wood);bk.position.set(0,.2,-(CAB.d-.1)/2);d.add(bk);
    const ft=frontTex(g,dw-.06,CAB.h-.08);
    const front=mesh(BOX(dw-.06,CAB.h-.08,.08),[wood,wood,wood,wood,new THREE.MeshBasicMaterial({map:ft}),wood]);front.position.set(0,CAB.h/2,CAB.d/2-.02);front.userData={k:'drawer',i};d.add(front);
    const handle=mesh(new THREE.CapsuleGeometry(.035,.32,4,8),M('#CFC8BC',{roughness:.4}));handle.rotation.z=Math.PI/2;handle.position.set(0,.16,CAB.d/2+.06);d.add(handle);
    d.userData={g,col,open:0,v:0,w:dw-.1,items:new THREE.Group()};d.add(d.userData.items);cab.add(d);drawers.push(d)})}

/* ---------- 상품 3D 모양: 카테고리별 모형 (models3d.js) ---------- */
const makeItem=p=>makeModel(p,{ready:need});

/* ---------- 상태 ---------- */
let O=null,units=[],dirty=true,anims=[];
const itemsGrp=new THREE.Group();scene.add(itemsGrp);
function need(){dirty=true}
const P=o=>o.packing=o.packing||{placed:[],step:0,fill:0,flaps:0,tape:0,label:0,tidy:0,done:false,out:0};
function cur(){return SM.order($('#packOrder').value)}
SM.views.pack=function(){
  const sel=$('#packOrder'),os=SM.S.orders.filter(o=>o.status==='done').sort((a,b)=>((a.packing&&a.packing.done)?1:0)-((b.packing&&b.packing.done)?1:0)||b.created-a.created),want=SM.opt.id||sel.value;
  sel.innerHTML=os.length?os.map(o=>{const u=SM.packUnits(o);return '<option value="'+o.id+'">'+esc(o.customer)+' · '+esc(SM.lineName(o))+' · '+(o.packing&&o.packing.done?'포장 완료':u.got+'/'+u.need+'개')+'</option>'}).join(''):'<option value="">추첨이 끝난 주문이 없어요</option>';
  const p=os.find(o=>o.id===want)||os[0];if(p)sel.value=p.id;load();resize()};
$('#packOrder').onchange=load;

/* 서랍 구성: 고를 카테고리는 넣을 수 있는 상품 전체, 나머지는 구경용 */
function groupsNow(){const {n,c}=remaining(),groups={},ws={};if(O.genre)ws[O.genre]=1;
  const G=(k,color)=>groups[k]=groups[k]||{k,name:SM.kindName(k),color,list:[],left:0};
  Object.values(n).forEach(x=>{const p=SM.prod(x.pid)||x,k=x.kind||p.kind||'x',b=SM.bead(p.bead||x.bead)||{color:'#ccc'};ws[SM.workOf(p)]=1;const g=G(k,b.color);g.list.push(x);g.left+=Math.max(0,x.n-(c[x.pid]||0))});
  Object.values(SM.openNeed(O)).forEach(x=>{const g=G(x.kind,(SM.bead((SIM.KINDS[x.kind]||{}).bead)||SM.bead('k_'+x.kind)||{color:'#ccc'}).color),L=(O.prefs&&O.prefs.likes)||[];g.open=x;g.left+=x.n;
    SM.openProds(O,x.kind).sort((a,b)=>(L.includes(b.char)?1:0)-(L.includes(a.char)?1:0)||a.name.localeCompare(b.name,'ko')).forEach(p=>g.list.push({pid:p.id,name:p.name,pick:1}))});
  /* 포장대 뒤 선반: 카테고리마다 서랍이 하나씩 고정된 자리에 있어요 */const order=(SM.drawerKinds?SM.drawerKinds():[]).slice();Object.keys(groups).sort().forEach(k=>{if(order.indexOf(k)<0)order.push(k)});
  return order.map(k=>{if(groups[k])return groups[k];const K=SIM.KINDS[k]||{},b=SM.bead(K.bead)||{color:'#ccc'},g={k,name:SM.kindName(k),color:b.color,list:[],left:0,decoy:1};SM.S.products.filter(p=>p.kind===k&&p.stock>0).sort((a,b)=>(ws[SM.workOf(b)]?1:0)-(ws[SM.workOf(a)]?1:0)).slice(0,2).forEach(p=>g.list.push({pid:p.id,n:2,decoy:1}));return g})}
/* 서랍에 보이는 개수: 고르는 상품은 재고가 있으면 하나씩 */
const cnt=(x,c)=>x.pick?((SM.prod(x.pid)||{}).stock>0?1:0):Math.max(0,x.n-(c[x.pid]||0));
function load(){O=cur();boxColor(O);itemsGrp.clear();trimTex();fillGrp.clear();fillGrp.visible=!(O&&O.packing&&O.packing.flaps>=4);/* 앞 상자를 닫을 때 숨긴 완충재를 다시 보이게 */units=[];label.visible=false;tape.visible=false;setSize(O?sizeOf(O):[3.6,2.66,1.25]);
  if(!O){buildCabinet([]);ui();need();return}
  const pk=P(O),gl=groupsNow();buildCabinet(gl);resize();
  gl.forEach((g,i)=>fillDrawer(i));
  pk.placed.forEach(u=>{const p=SM.prod(u.pid)||u;const m=makeItem(p);m.position.set(u.x,u.y,u.z);m.rotation.y=u.ry||0;m.scale.setScalar(u.s||1);m.userData.u=u;itemsGrp.add(m)});if(!pk.done&&pk.step<3)sink(true);
  for(let i=0;i<pk.fill*18;i++)addFill(true);
  flaps.forEach((f,i)=>{f.userData.v=i<(pk.flaps||0)?0:1;flapAngle(f)});
  if(pk.tape){tape.visible=true;tape.scale.x=B.w+.12;tape.position.set(0,B.h+.105,tapeZ())}
  killTex(label.material.map);label.material=labelMat(O);if(pk.label){label.visible=true;label.position.set(B.x+LX(),B.h+.12,B.z+LZ())}
  if(pk.tape&&!pk.label){label.visible=true;label.position.set(labelX(),.035,labelZ())}
  ui();need()}
function remaining(){const n=SM.packNeed(O),c={};P(O).placed.forEach(u=>{c[u.pid]=(c[u.pid]||0)+1});return {n,c}}
function fillDrawer(i){const d=drawers[i],grp=d.userData.items;grp.clear();if(!d.userData.v)return;/* 닫힌 서랍은 안 보이니 열 때 채움 */const {n,c}=remaining();const list=[];d.userData.g.list.forEach(x=>{const k=cnt(x,c);for(let j=0;j<Math.min(k,8);j++)list.push(x)});
  const w=d.userData.w,cols=Math.max(1,Math.min(list.length,Math.max(2,Math.floor(w/.55)))),rows=Math.ceil(list.length/cols);
  list.slice(0,cols*4).forEach((x,j)=>{const p=SM.prod(x.pid)||x,m=makeItem(p),D=m.userData.D,sc=Math.min(1,(w/cols-.06)/Math.max(D.w,D.d),(1.25/Math.max(1,Math.min(4,rows)))/Math.max(D.w,D.d),.5/D.h);
    m.scale.setScalar(sc);m.position.set(-w/2+(w/cols)*(j%cols+.5),.105,-.55+Math.floor(j/cols)*(1.25/Math.max(1,Math.min(4,rows)))+.15);m.userData.src={pid:x.pid,drawer:i,pick:x.pick};if(x.decoy)m.userData.decoy=1;grp.add(m)});need()}
function addFill(instant){const m=new THREE.Mesh(fillGeo,fillMats[Math.floor(SM.rnd()*fillMats.length)]);m.castShadow=true;const x=B.in.x0+.1+SM.rnd()*(B.in.x1-B.in.x0-.2)-B.x,z=B.in.z0+.1+SM.rnd()*(B.in.z1-B.in.z0-.2)-B.z;
  const top=restAt(x+B.x,z+B.z,{w:.15,d:.15},null)+.05;m.rotation.set(SM.rnd()*3,SM.rnd()*3,0);m.scale.setScalar(.7+SM.rnd()*.8);
  if(instant)m.position.set(x,top,z);else{m.position.set(x,B.h+1.2,z);tween(m.position,'y',top,380+SM.rnd()*300)}fillGrp.add(m)}

/* ---------- 상자 안 배치: 겹치지 않고 아래에 있는 것 위에 쌓임 ---------- */
function boxItems(except){return itemsGrp.children.filter(m=>m!==except&&m.userData.u&&m.userData.u.where==='box')}
function fp(m){const D=m.userData.D,s=m.scale.x,r=Math.abs(Math.sin(m.rotation.y))>.7;return {w:(r?D.d:D.w)*s,d:(r?D.w:D.d)*s,h:D.h*s}}
function restAt(x,z,f,except){let y=B.floor;boxItems(except).forEach(o=>{const g=fp(o);if(Math.abs(o.position.x-x)<(g.w+f.w)/2-.02&&Math.abs(o.position.z-z)<(g.d+f.d)/2-.02)y=Math.max(y,o.position.y+g.h)});return y}
function inBox(x,z){return x>B.in.x0&&x<B.in.x1&&z>B.in.z0&&z<B.in.z1}
/* 놓을 자리. auto면 바닥 빈 곳부터 구석에서 차곡차곡, 아니면 놓은 곳에서 가장 가까운 곳 */
function fitSpot(x,z,m,auto){const f=fp(m),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),I=B.in;if(f.w>I.x1-I.x0||f.d>I.z1-I.z0)return null;
  const tryAt=(xx,zz)=>{xx=cl(xx,I.x0+f.w/2,I.x1-f.w/2);zz=cl(zz,I.z0+f.d/2,I.z1-f.d/2);const y=restAt(xx,zz,f,m);return {x:xx,z:zz,y,ok:y+f.h<=B.h+.04}};
  if(auto){x=I.x0;z=I.z0}else{const s=tryAt(x,z);if(s.ok)return s}let best=null;const ky=auto?10:.4;
  for(let xx=I.x0+f.w/2;xx<=I.x1-f.w/2+.001;xx+=.12)for(let zz=I.z0+f.d/2;zz<=I.z1-f.d/2+.001;zz+=.12){const t=tryAt(xx,zz);if(t.ok){const dd=(t.y*ky)+Math.hypot(t.x-x,t.z-z);if(!best||dd<best.dd)best=Object.assign(t,{dd})}}return best}
/* 자리가 모자라면 상품을 조금씩 작게 해서라도 꼭 담음 */
function fitAlways(x,z,m,auto){let s=growFor(x,z,m,auto);const s0=m.scale.x;for(const k of [.85,.72,.6,.5,.4,.3]){if(s)break;m.scale.setScalar(s0*k);s=fitSpot(x,z,m,true)}
  if(!s){const f=fp(m);s={x:B.x,z:B.z,y:Math.max(B.floor,B.h-f.h)}}return s}

/* ---------- 조작: 집기·옮기기·카메라 ---------- */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2(),pts=new Map();let drag=null,tap=null,tapeDrag=null,boxDrag=null;
const cv=renderer.domElement;cv.style.touchAction='pan-y';/* 빈 곳을 밀면 페이지가 스크롤되고, 상품을 잡았을 때만 스크롤을 막음 */
const grabbing=()=>!!(drag||tapeDrag||boxDrag);['touchstart','touchmove'].forEach(t=>cv.addEventListener(t,e=>{if(grabbing()&&e.cancelable)e.preventDefault()},{passive:false}));
function setPtr(e){const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam)}
function hitPlane(y){const pl=new THREE.Plane(new THREE.Vector3(0,1,0),-y),v=new THREE.Vector3();return ray.ray.intersectPlane(pl,v)?v:null}
function pickables(){const a=[...itemsGrp.children];drawers.forEach(d=>{if(d.userData.v>.6)a.push(...d.userData.items.children)});return a}
/* 시점은 고정. 상품·테이프·라벨·상자는 바로 잡히고, 서랍·덮개·완충재는 톡 눌렀을 때만 움직임 */
cv.addEventListener('pointerdown',e=>{if(pts.size)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});tap=null;if(!O)return;setPtr(e);const pk=P(O);if(pk.done)return;
  const filling=pk.step===1&&all(),L=[...pickables(),...drawers.map(d=>d.children.find(c=>c.userData.k==='drawer')),...flaps.map(f=>f.children[0]),label,bfloor];if(filling||pk.step>=3)L.push(boxHit);
  const hit=ray.intersectObjects(L,true)[0];if(!hit)return;
  const o=hit.object,it=o.userData.item,top=o===boxHit||(o.userData.k==='flap'&&pk.step>=4)||(o===label&&pk.step>=6);
  const grab=()=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}};
  if(it&&!it.userData.decoy&&pk.step<3&&!filling){grab();return startItem(it,e)}
  if(o.userData.k==='label'&&pk.step===5&&!pk.label){grab();drag={label:true};return}
  if(top&&pk.step===4){grab();const v=hitPlane(B.h+.11);tapeDrag={x0:v.x};tape.visible=true;tape.position.set(v.x-B.x,B.h+.105,tapeZ());tape.scale.x=.01;return}
  if(top&&pk.step===6){grab();boxDrag={x0:hitPlane(B.h).x,bx:box.position.x};return}
  tap={o,it,x:e.clientX,y:e.clientY}});
function doTap({o,it}){const pk=P(O);
  if(it&&it.userData.decoy){SM.toast('이 주문에 들어가는 상품이 아니에요. 다른 서랍을 찾아보세요.');SM.sfx&&SM.sfx('pop');return}
  if(o.userData.k==='drawer'){toggleDrawer(o.userData.i);return}
  if(pk.step===3&&(o===boxHit||o.userData.k==='flap')){closeFlap();return}
  if(pk.step===1&&all()){pk.fill++;SM.sfx&&SM.sfx('paper');for(let i=0;i<18;i++)addFill(false);if(pk.fill>=3){pk.step=2}SM.save();ui()}}
function startItem(it,e){const src=it.userData.src,pk=P(O);let m=it;
  if(src){/* 서랍에서 꺼냄: 실제 크기로 새로 만들고 들어 올림 */const p=SM.prod(src.pid)||{id:src.pid};m=makeItem(p);const wp=new THREE.Vector3();it.getWorldPosition(wp);m.position.copy(wp);m.userData.from=src;itemsGrp.add(m);it.visible=false;m.userData.ghostOf=it}
  const D=fp(m);drag={m,lift:B.h+.5,off:0,sx:e.clientX,sy:e.clientY,moved:false};m.userData.prevY=m.position.y;tween(m.position,'y',B.h+.5,160);need()}
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)tap=null;
  setPtr(e);
  if(drag&&drag.m){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8)drag.moved=true;const v=hitPlane(drag.lift);if(v){drag.m.position.x=v.x;drag.m.position.z=v.z;const ib=inBox(v.x,v.z);shadowHint(ib?v:null,drag.m);need()}return}
  if(drag&&drag.label){const v=hitPlane(B.h+.3);if(v){label.position.set(v.x,B.h+.3,v.z);need()}return}
  if(tapeDrag){const v=hitPlane(B.h+.11);if(v){const x1=Math.max(tapeDrag.x0,Math.min(B.x+B.w/2+.05,v.x)),w=Math.max(.01,x1-tapeDrag.x0);tape.scale.x=w;tape.position.x=tapeDrag.x0-B.x+w/2;need()}return}
  if(boxDrag){const v=hitPlane(B.h);if(v){box.position.x=boxDrag.bx+Math.max(0,v.x-boxDrag.x0);label.position.x=box.position.x+LX();need()}return}});
function endPtr(e){if(!pts.delete(e.pointerId))return;const pk=O&&P(O);if(tap){const t=tap;tap=null;if(O&&e.type==='pointerup')doTap(t);return}
  if(drag&&drag.m){/* 톡 누르기만 하면 상자 안 빈자리에 바로 담김 (모바일) */const auto=!drag.moved&&!!drag.m.userData.from;if(auto){drag.m.position.x=B.x;drag.m.position.z=B.z}drop(drag.m,auto);drag=null;hint.visible=false}
  else if(drag&&drag.label){drag=null;const lx=label.position.x,lz=label.position.z;if(inBox(lx,lz)){pk.label=1;pk.step=6;SM.sfx&&SM.sfx('seal');tween(label.position,'y',B.h+.12,220);tween(label.position,'x',B.x+LX(),220);tween(label.position,'z',B.z+LZ(),220);SM.save();SM.toast('배송 라벨을 붙였어요. 상자를 오른쪽으로 끌어 보내세요.')}else{label.position.set(labelX(),.035,labelZ())}ui();need()}
  else if(tapeDrag){if(tape.scale.x>B.w*.75){tape.scale.x=B.w+.12;tape.position.x=0;pk.tape=1;pk.step=5;SM.sfx&&SM.sfx('tape');label.visible=true;label.position.set(labelX(),.035,labelZ());SM.save();SM.toast('테이프로 밀봉했어요.')}else tape.visible=false;tapeDrag=null;ui();need()}
  else if(boxDrag){if(box.position.x-boxDrag.bx>2.2){finish()}else{tween(box.position,'x',boxDrag.bx,250);label.position.x=boxDrag.bx+LX()}boxDrag=null}}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('contextmenu',e=>e.preventDefault());

/* 놓을 자리 미리보기 */
const hint=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#A8DCCB',transparent:true,opacity:.45,depthWrite:false}));hint.rotation.x=-Math.PI/2;hint.visible=false;scene.add(hint);
function shadowHint(v,m){if(!v){hint.visible=false;return}const s=fitSpot(v.x,v.z,m);if(!s){hint.visible=false;return}const f=fp(m);hint.visible=true;hint.scale.set(f.w,f.d,1);hint.position.set(s.x,s.y+.01,s.z);hint.material.color.set(s.ok?'#A8DCCB':'#E4A39D')}

/* 서랍에서 처음 꺼낸 상품: 고른 상품으로 기록하고 재고를 뺌 */
function newU(m){const src=m.userData.from,id=m.userData.p.id;if(src&&src.pick&&!SM.pickFor(O,id)){SM.toast('이 카테고리는 다 담았거나 재고가 없어요.');return null}
  const u={id:SM.uid(),pid:id,name:m.userData.p.name};P(O).placed.push(u);m.userData.u=u;return u}
/* 담은 상품을 다시 빼기 */
function takeOut(pid){const pk=P(O);if(pk.done||pk.step>=3)return;const m=itemsGrp.children.find(x=>x.userData.u&&String(x.userData.u.pid)===pid);if(!m)return;const u=m.userData.u;pk.placed.splice(pk.placed.indexOf(u),1);itemsGrp.remove(m);SM.unpick(O,u.pid);sink();pk.step=0;SM.sfx&&SM.sfx('pop');refreshDrawers();SM.save();ui()}
$('#packCheck').addEventListener('click',e=>{const b=e.target.closest('[data-out]');if(b&&O)takeOut(b.dataset.out)});
function drop(m,auto){const pk=P(O),x=m.position.x,z=m.position.z,src=m.userData.from;let u=m.userData.u;
  const onDrawer=drawers.findIndex(d=>{const p=new THREE.Vector3();d.getWorldPosition(p);return d.userData.v>.5&&Math.abs(x-p.x)<d.userData.w/2&&Math.abs(z-(p.z))<CAB.d/2});
  if(inBox(x,z)){const s=fitAlways(x,z,m,auto);
    if(!u&&!(u=newU(m))){back(m,src);return}m.position.x=s.x;m.position.z=s.z;settle(m,s.y);Object.assign(u,{where:'box',x:s.x,y:s.y,z:s.z,ry:m.rotation.y,s:m.scale.x});if(!auto)u.hand=1;SM.sfx&&SM.sfx('drop');
    if(m.userData.ghostOf){m.userData.ghostOf.parent&&m.userData.ghostOf.parent.remove(m.userData.ghostOf);m.userData.ghostOf=null;m.userData.from=null}}
  else if(onDrawer>-1||(src&&z<CAB.z+CAB.d/2+1.5)){/* 서랍으로 되돌림 */if(u){pk.placed.splice(pk.placed.indexOf(u),1);SM.unpick(O,u.pid)}itemsGrp.remove(m);if(pk.step>0&&pk.step<3)pk.step=0;refreshDrawers();SM.save();ui();return}
  else{/* 작업대 위에 내려놓음: 다시 집을 수 있음 */const y=0.02;if(!u&&!(u=newU(m))){back(m,src);return}settle(m,y);Object.assign(u,{where:'table',x,y,z,ry:m.rotation.y});
    if(m.userData.ghostOf){m.userData.ghostOf.parent&&m.userData.ghostOf.parent.remove(m.userData.ghostOf);m.userData.ghostOf=null;m.userData.from=null}}
  sink();if(pk.step>0&&!all())pk.step=0;if(all())tighten();SM.save();refreshDrawers();ui()}
function back(m,src){if(src){itemsGrp.remove(m);if(m.userData.ghostOf)m.userData.ghostOf.visible=true}else{const u=m.userData.u;tween(m.position,'x',u.x,200);tween(m.position,'z',u.z,200);settle(m,u.y)}need()}
/* 아래 상품이 빠지면 위에 있던 상품이 내려앉음 */
function sink(all){const L=boxItems().sort((a,b)=>a.userData.u.y-b.userData.u.y),done=[];L.forEach(o=>{const u=o.userData.u,f=fp(o);let y=B.floor;done.forEach(q=>{const g=fp(q),v=q.userData.u;if(Math.abs(v.x-u.x)<(g.w+f.w)/2-.02&&Math.abs(v.z-u.z)<(g.d+f.d)/2-.02)y=Math.max(y,v.y+g.h)});if(y<u.y-.005||(all&&Math.abs(y-u.y)>.005)){u.y=y;if(all)o.position.y=y;else settle(o,y)}done.push(o)})}
function settle(m,y){tween(m.position,'y',y,260,t=>1-Math.pow(1-t,3)+Math.sin(t*Math.PI)*.04)}
function refreshDrawers(){const v={},tk=drawers[trayI]&&drawers[trayI].userData.g.k;drawers.forEach(d=>{v[d.userData.g.k]=d.userData.v});buildCabinet(groupsNow());drawers.forEach((d,i)=>{const k=d.userData.g.k;d.userData.v=v[k]||0;d.position.z=CAB.z+d.userData.v*1.25;if(k===tk)trayI=i;fillDrawer(i)})}
function toggleDrawer(i){const d=drawers[i],to=d.userData.v>.5?0:1;if(to){trayI=i;if(!d.userData.items.children.length){d.userData.v=d.userData.v||.001;fillDrawer(i)}}if(to)drawers.forEach((o,j)=>{if(j!==i&&o.userData.col===d.userData.col&&o.userData.v>.5)toggleDrawer(j)});const st=d.userData.v,t0=performance.now();anims.push(t=>{const k=Math.min(1,(t-t0)/380),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;d.userData.v=st+(to-st)*e;if(k>=1)drawChips();d.position.z=CAB.z+d.userData.v*1.25;return k>=1})}
/* 상자를 누를 때마다 옆, 옆, 앞, 뚜껑 순서로 닫힘 */
function closeFlap(){if(!P(O).deco){SM.toast('덮개를 닫기 전에 포장 꾸미기를 골라 주세요.');return}const pk=P(O),i=Math.min(3,pk.flaps||0);SM.sfx&&SM.sfx('card');
  const f=flaps[i];if(f.userData.v===0)return;const t0=performance.now();anims.push(t=>{const k=Math.min(1,(t-t0)/520);f.userData.v=1-(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2);flapAngle(f);return k>=1});
  pk.flaps=(pk.flaps||0)+1;if(pk.flaps>=4){pk.step=4;itemsGrp.children.forEach(m=>{if(m.userData.u&&m.userData.u.where==='box')m.visible=false});fillGrp.visible=false;SM.sfx&&SM.sfx(P(O).deco.ribbon?'ribbon':'seal')}showDeco();SM.save();ui()}
function tween(obj,k,to,ms,ease){const from=obj[k],t0=performance.now();ease=ease||(t=>1-Math.pow(1-t,3));anims.push(t=>{const p=Math.min(1,(t-t0)/ms);obj[k]=from+(to-from)*ease(p);return p>=1})}
function all(){const u=SM.packUnits(O);return u.got>=u.need&&!P(O).placed.some(x=>x.where!=='box')}
function finish(){const pk=P(O),fee=O.lines.reduce((a,l)=>a+l.pack*l.count,0);SM.payNeg('pack',fee,O.customer+' 님 포장재',O.id);
  tween(box.position,'x',B.x+9,600);tween(label.position,'x',B.x+9+LX(),600);pk.done=true;pk.doneAt=Date.now();SM.sfx&&SM.sfx('done');SM.save();SM.shipOut(O);SM.toast(O.customer+' 님 상자를 보냈어요. 곧 도착해요.');setTimeout(()=>{SM.views.pack()},900);ui()}

/* ---------- 오른쪽 패널 ---------- */
const STEPS=['상자 안 확인','완충재 넣기','내부 정리','덮개 닫기','테이프 붙이기','배송 라벨 붙이기','상자 내보내기'];
const chips=document.createElement('div');chips.className='drw-chips';const dock=document.createElement('div');dock.className='drw-dock';dock.appendChild(chips);wrap.after(dock);chips.addEventListener('click',e=>{const t=e.target.closest('[data-drw]');if(t)toggleDrawer(+t.dataset.drw)});
/* 열린 서랍 속 상품을 큰 사진으로: 누르면 상자에 담김 */
const tray=document.createElement('div');tray.className='drw-tray';tray.hidden=true;dock.prepend(tray);let trayI=-1;
function drawTray(){const isOpen=d=>d&&d.userData.v>.5;if(!isOpen(drawers[trayI]))trayI=drawers.findIndex(isOpen);const d=drawers[trayI],pk=O&&P(O);if(!d||!pk||pk.done||pk.step>=3){tray.hidden=true;return}
  const {n,c}=remaining(),g=d.userData.g,L=g.list.map(x=>({x,k:cnt(x,c)})).filter(a=>a.k>0),PR=O.prefs||{},has=(l,q)=>(l||[]).includes(q.char);tray.hidden=false;
  tray.innerHTML='<div class="dt-h"><i style="background:'+g.color+'"></i><b>'+esc(g.name)+'</b><span>'+(g.decoy?'이 주문에 없는 서랍이에요':g.open?(L.length?'마음대로 골라요 · '+g.open.q+'개 남음':'넣을 재고가 없어요'):L.length?'누르면 상자에 담겨요':'다 담았어요')+'</span><button type="button" data-tclose aria-label="서랍 닫기">닫기</button></div>'+
    (L.length?'<div class="dt-l">'+L.map(({x,k})=>{const q=SM.prod(x.pid)||x;return '<button type="button" class="dt-i'+(x.decoy?' no':'')+'" data-tput="'+esc(x.pid)+'">'+SM.pic(q)+'<span>'+esc(q.name||'상품')+'</span>'+(x.pick?'<small>재고 '+q.stock+'개</small>'+(PR.must&&PR.must.char===q.char&&PR.must.kind===q.kind?'<em>꼭 넣기</em>':has(PR.likes,q)?'<em>좋아함</em>':has(PR.dislikes,q)?'<em class="no">빼 달라고 함</em>':''):x.decoy?'':'<em>'+k+'개</em>')+'</button>'}).join('')+'</div>':g.open?'<div class="dt-n"><p>발주·입고에서 재입고하면 담을 수 있어요.</p><button type="button" class="btn sub sm" data-tbuy>재입고하러 가기</button> <button type="button" class="btn ghost sm" data-tskip="'+esc(g.k)+'">빼고 포장</button></div>':'')}
tray.addEventListener('click',e=>{if(e.target.closest('[data-tclose]')){if(trayI>-1)toggleDrawer(trayI);tray.hidden=true;return}
  if(e.target.closest('[data-tbuy]')){SM.go('buy');return}
  const sk=e.target.closest('[data-tskip]');if(sk&&O){if(!confirm(SM.kindName(sk.dataset.tskip)+'을(를) 빼고 포장할까요? 손님이 받는 상품이 줄어요.'))return;SM.skipOpen(O,sk.dataset.tskip);if(trayI>-1&&drawers[trayI].userData.v>.5)toggleDrawer(trayI);refreshDrawers();SM.save();ui();return}
  const t=e.target.closest('[data-tput]'),d=drawers[trayI];if(!t||!d||!O||P(O).done||P(O).step>=3)return;const pid=t.dataset.tput,{c}=remaining(),x=d.userData.g.list.find(y=>String(y.pid)===pid&&cnt(y,c)>0);if(!x)return;
  if(x.decoy){SM.toast('이 주문에 들어가는 상품이 아니에요. 다른 서랍을 찾아보세요.');SM.sfx&&SM.sfx('pop');return}
  if(cnt(x,c)<1)return;const m=makeItem(SM.prod(x.pid)||x);m.userData.from={pid:x.pid,drawer:trayI,pick:x.pick};m.position.set(B.x,B.h+.8,B.z);itemsGrp.add(m);drop(m,true);const i=trayI;
  if(drawers[i]&&drawers[i].userData.g.left<1&&drawers[i].userData.v>.5)toggleDrawer(i)});
function drawChips(){drawTray();if(!O){chips.innerHTML='';return}chips.innerHTML='<span class="mut sm">담을 서랍</span>'+drawers.map((d,i)=>[d,i]).filter(([d])=>!d.userData.g.decoy&&d.userData.g.left>0).map(([d,i])=>'<button data-drw="'+i+'" class="'+(d.userData.v>.5?'on':'')+'"><i style="background:'+d.userData.g.color+'"></i>'+esc(d.userData.g.name)+' '+d.userData.g.left+'</button>').join('')}
/* 폰: 다 담으면 상자 쪽으로 다가감 */
function viewMode(){dock.hidden=!!(O&&all())}
/* 손님이 주문할 때 남긴 메모 */
function memo(){const m=$('#packMemo');if(!O||!(O.request||SM.tagsOf(O.prefs))){m.hidden=true;m.dataset.o='';return}m.hidden=false;if(m.dataset.o===O.id)return;m.dataset.o=O.id;m.innerHTML='<b>손님 메모</b>'+(O.request?'<p>'+esc(O.request)+'</p>':'')+SM.tagsOf(O.prefs)}
function ui(){drawChips();viewMode();if(!O)memo();if(!O){$('#packProg').innerHTML='';$('#packCheck').innerHTML='<p class="empty">스쿱 추첨을 마친 주문이 여기로 와요.</p>';$('#packSteps').innerHTML='';$('#boxHint').textContent='';return}
  const pk=P(O),n=SM.packNeed(O),c={},t={};pk.placed.forEach(u=>{if(u.where==='box')c[u.pid]=(c[u.pid]||0)+1;else t[u.pid]=(t[u.pid]||0)+1});const u=SM.packUnits(O),ok=all(),on=Object.values(SM.openNeed(O)),canOut=!pk.done&&pk.step<3;memo();
  $('#packProg').innerHTML='<span>'+esc(O.customer)+' 님</span><div class="bar"><i style="width:'+Math.round(u.got/(u.need||1)*100)+'%"></i></div><b>'+u.got+' / '+u.need+'개</b>';
  const miss=Object.values(n).filter(x=>(c[x.pid]||0)<x.n),extra=Object.keys(c).filter(k=>!n[k]||c[k]>n[k].n);
  $('#packCheck').innerHTML='<h3>주문 검수</h3><p class="mut sm">'+esc(SM.lineName(O))+'</p>'+(SM.favColor(O)?'<p class="mut sm">좋아하는 색: <b>'+SIM.COLN[SM.favColor(O)]+'</b> · 상자도 이 색이에요</p>':'')+'<ul class="chk-list">'+Object.values(n).map(x=>{const g=Math.min(x.n,c[x.pid]||0),b=SM.bead(x.bead)||{color:'#ccc'};return '<li class="'+(g>=x.n?'ok':'')+'"><i class="dot" style="background:'+b.color+'"></i><span>'+esc((SM.prod(x.pid)?SM.workOf(SM.prod(x.pid))+' ':'')+x.name)+' <small>×'+x.q+'</small>'+(t[x.pid]?' <small>(작업대 '+t[x.pid]+')</small>':'')+'</span>'+(canOut&&(c[x.pid]||t[x.pid])?'<button type="button" class="x" data-out="'+esc(x.pid)+'">빼기</button>':'')+'<b>'+g+'/'+x.n+'</b></li>'}).join('')+on.map(x=>'<li><i class="dot" style="background:'+(SM.bead('k_'+x.kind)||{color:'#ccc'}).color+'"></i><span>'+esc(SM.kindName(x.kind))+' <small>'+x.q+'개 · 상품을 골라 주세요</small></span><b>0/'+x.n+'</b></li>').join('')+'</ul>'+
    (miss.length||on.length?'<p class="miss"><b>더 담을 것</b>'+miss.map(x=>esc(x.name)+' '+(x.n-(c[x.pid]||0))+'개').concat(on.map(x=>esc(SM.kindName(x.kind))+' '+x.q+'개')).join(', ')+'</p>':'<p class="okmsg">주문 상품을 모두 담았어요.</p>')+(extra.length?'<p class="miss extra"><b>추가 상품</b>'+extra.map(k=>esc((SM.prod(k)||{}).name||'')).join(', ')+'</p>':'')+
    '<p class="hint">추첨에서 나온 카테고리 안에서 마음에 드는 상품을 골라 담아요. 담을 때 재고가 빠지고, 빼면 돌아와요. 고른 상품 재고가 모자라면 나머지는 다른 상품으로 채워요.</p>';
  const s=pk.done?7:pk.step;
  $('#packSteps').innerHTML='<div class="pk-act">'+(pk.done?'<p class="okmsg">포장 완료. 배송은 알아서 돼요.</p>':!ok?'<p class="hint">노란 서랍을 눌러 열고, 넣고 싶은 상품을 골라 모두 담으면 시작할 수 있어요.</p>':s===0?'<button class="btn primary" data-s="check">확인했어요</button>':s===2?'<button class="btn primary" data-s="tidy">내부 정리하기</button>':s===6?'<button class="btn sub" data-s="send">상자 옮기기</button>':s===3&&!pk.deco?decoHtml():'')+'</div>'+'<h3>포장 마무리</h3><ol class="steps">'+STEPS.map((x,i)=>'<li class="'+(!ok&&!pk.done?'':i<s?'done':i===s?'now':'')+'">'+x+'</li>').join('')+'</ol>';showDeco();
  $('#boxHint').textContent=pk.done?'포장이 끝났어요.':!ok?'서랍을 눌러 상품을 골라요. 상자 안 상품은 끌어서 옮길 수 있어요.':({0:'상자 안을 살펴보고 확인을 누르세요.',1:'상자 안을 눌러 완충재를 넣으세요 ('+pk.fill+'/3)',2:'내부 정리하기를 누르면 상품이 반듯하게 정돈돼요.',3:'상자를 톡톡 누르면 덮개가 차례로 닫혀요.',4:'상자 윗면을 왼쪽에서 오른쪽으로 끌어 테이프를 붙이세요.',5:'작업대에 놓인 배송 라벨을 집어 상자 위에 놓으세요.',6:'상자를 오른쪽으로 끌어 내보내세요.'})[s]||'';need()}
function decoHtml(){const dd=decoPick;return '<div class="deco"><b>포장 꾸미기</b><p class="mut sm">덮개를 닫기 전에 골라요. 정성껏 꾸미면 리뷰가 좋아져요.</p>'+
  '<div class="deco-row"><span>손편지</span>'+['없음',...CARDS].map((c,i)=>'<button data-dk="card" data-dv="'+(i-1)+'" class="'+(dd.card===i-1?'on':'')+'">'+c+'</button>').join('')+'</div>'+
  '<div class="deco-row"><span>씰 스티커</span><button data-dk="seal" data-dv="-1" class="'+(dd.seal===-1?'on':'')+'">없음</button>'+SEALS.map((c,i)=>'<button data-dk="seal" data-dv="'+i+'" class="sw '+(dd.seal===i?'on':'')+'" style="--c:'+c+'" aria-label="씰 '+(i+1)+'"></button>').join('')+'</div>'+
  '<div class="deco-row"><span>리본</span>'+RIBBONS.map((c,i)=>'<button data-dk="ribbon" data-dv="'+i+'" class="'+(c?'sw ':'')+(dd.ribbon===i?'on':'')+'"'+(c?' style="--c:'+c+'" aria-label="리본 '+i+'"':'')+'>'+(c?'':'없음')+'</button>').join('')+'</div>'+
  '<button class="btn primary" data-s="deco">이렇게 꾸미기</button></div>'}
let decoPick={card:0,seal:0,ribbon:1};
$('#packSteps').addEventListener('click',e=>{const b=e.target.closest('[data-dk]');if(!b)return;decoPick[b.dataset.dk]=+b.dataset.dv;SM.sfx&&SM.sfx(b.dataset.dk==='card'?'card':b.dataset.dk==='seal'?'seal':'ribbon');ui()});
$('#packSteps').addEventListener('click',e=>{const s=e.target.dataset.s;if(!s||!O)return;const pk=P(O);
  if(s==='deco'){pk.deco={card:decoPick.card<0?null:decoPick.card,seal:decoPick.seal<0?null:decoPick.seal,ribbon:decoPick.ribbon||0};SM.toast('예쁘게 꾸몄어요. 이제 덮개를 닫아 주세요.');decoPick={card:SM.rint(0,3),seal:SM.rint(0,4),ribbon:SM.rint(1,4)}}
  if(s==='check')pk.step=1;
  if(s==='tidy'){boxItems().forEach(m=>{tween(m.rotation,'y',Math.round(m.rotation.y/(Math.PI/2))*(Math.PI/2),300)});pk.step=3;pk.tidy=1}
  if(s==='send'){finish();return}
  SM.save();ui()});

/* ---------- 그리기: 바뀐 게 있을 때만 ---------- */
function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<600?50:38;cam.updateProjectionMatrix();const fit=14.5*Math.max(1,1.15/cam.aspect)*(w<600?.56:1);if(O&&drawers.length&&cabSmall!==isSmall())refreshDrawers();if(!orbit.user){if(cabSmall&&cabBox)fitSmall();else{orbit.r=Math.min(24,fit);orbit.ty=1.5;orbit.tx=0}}placeCam()}
new ResizeObserver(resize).observe(wrap);
/* 글꼴이 늦게 오면 이름표를 새 글꼴로 다시 */let fT=0;document.fonts&&document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>{clearTimeout(fT);fT=setTimeout(()=>{if(!O||SM.cur!=='pack')return clearFronts();cab.clear();clearFronts();refreshDrawers()},300)});
cv.addEventListener('webglcontextrestored',()=>{dirty=true});
function loop(t){requestAnimationFrame(loop);if(anims.length){anims=anims.filter(f=>!f(t));dirty=true}if(dirty&&wrap.offsetParent){renderer.render(scene,cam);dirty=false}}
placeCam();requestAnimationFrame(loop);
if(SM.cur==='pack')SM.views.pack();
/* 꾸민 만큼 리뷰가 좋아짐 */
{const _mr=SM.makeReview;SM.makeReview=function(o){const r=_mr.apply(this,arguments),v=o.review,d=o.packing&&o.packing.deco;if(v&&d&&!v.deco){v.deco=1;const n=(d.card!=null)+(d.seal!=null)+(d.ribbon?1:0);if(n>=2&&v.stars<5){v.stars++;v.text+=' '+(d.card!=null?'손편지까지 들어 있어서 감동이에요.':'리본이랑 스티커까지 너무 예뻐요.')}SM.save()}return r}}
SM.pk3={cam,THREE,drawers:()=>drawers,toggle:i=>toggleDrawer(i),items:()=>itemsGrp,flaps,label,box,B,canvas:cv,
  scr(o){const v=new THREE.Vector3();o.getWorldPosition(v);v.project(cam);const r=cv.getBoundingClientRect();return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}},
  at(x,y,z){const v=new THREE.Vector3(x,y,z).project(cam),r=cv.getBoundingClientRect();return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}}};
