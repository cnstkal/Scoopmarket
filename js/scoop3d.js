/* 3D 스쿱: 컵에 담긴 구슬을 스푼으로 퍼서 리본 접시에 쏟음.
   무엇이 나올지는 engine이 정하고, 여기서는 그 결과(r.seq)를 그대로 보여주기만 함 */
import * as THREE from './vendor/three.module.min.js';
const SM=window.SM,wrap=SM.$('#sc3d'),esc=SM.esc;
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const cv=renderer.domElement;cv.id='globe';cv.setAttribute('aria-label','구슬이 담긴 컵과 접시');wrap.appendChild(cv);
const tag=document.createElement('div');tag.className='sc-tag';tag.hidden=true;wrap.appendChild(tag);
const scene=new THREE.Scene();scene.background=new THREE.Color('#EEF4F6');
const cam=new THREE.PerspectiveCamera(40,1,.1,60);cam.position.set(0,7.6,8.4);cam.lookAt(0,.75,-.55);cam.updateMatrixWorld();
scene.add(new THREE.HemisphereLight('#ffffff','#dcd3e2',1.7));
const sun=new THREE.DirectionalLight('#fff',1.8);sun.position.set(-3.5,8,4.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:20});sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;sun.shadow.radius=4;scene.add(sun);
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}));
const mesh=(g,m,cast=true,recv=true)=>{const x=new THREE.Mesh(g,m);x.castShadow=cast;x.receiveShadow=recv;return x};

/* 책상 */
const desk=mesh(new THREE.PlaneGeometry(30,16),M('#FBF9FC',{roughness:.9}),false,true);desk.rotation.x=-Math.PI/2;desk.position.z=4.6;scene.add(desk);

/* 구슬 모양 */
const R=.2;
function ext(shape,d){const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.04,bevelSegments:3,curveSegments:10});g.center();g.rotateX(-Math.PI/2);return g}
function star(){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?R*.56:R*1.08;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return ext(s,.1)}
function flower(){const s=new THREE.Shape();for(let i=0;i<=50;i++){const a=i/50*Math.PI*2,r=R*(.8+.2*Math.cos(a*5));s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return ext(s,.1)}
function heart(){const s=new THREE.Shape(),k=R*1.05;s.moveTo(0,-k);s.bezierCurveTo(-k*1.7,k*.1,-k*.8,k*1.3,0,k*.45);s.bezierCurveTo(k*.8,k*1.3,k*1.7,k*.1,0,-k);return ext(s,.1)}
const drop=()=>{const p=[];for(let i=0;i<=16;i++){const t=(16-i)/16*Math.PI;p.push(new THREE.Vector2(Math.max(0,R*.92*Math.sin(t)*Math.sin(t/2)),R*1.1*Math.cos(t)))}return new THREE.LatheGeometry(p,20)};
const GEO={round:new THREE.SphereGeometry(R,20,14),star:star(),flower:flower(),heart:heart(),drop:drop(),cube:new THREE.BoxGeometry(R*1.5,R*1.5,R*1.5)};
const mats={};const matOf=c=>mats[c]||(mats[c]=M(c,{roughness:.28}));
const pearl=M('#ffffff',{roughness:.12,metalness:.15,emissive:'#d9ccf0',emissiveIntensity:.25});
function beadMesh(b){const m=mesh(b?(GEO[b.shape]||GEO.round):GEO.round,b?matOf(b.color):pearl);m.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);if(!b)m.scale.setScalar(1.15);return m}

/* 컵: 라일락 머그 */
const MUG={x:-2.35,z:.35,r:1,h:1.7};
const mug=new THREE.Group();mug.position.set(MUG.x,0,MUG.z);scene.add(mug);
const mugM=M('#B7A2D8',{roughness:.3,side:THREE.DoubleSide});
mug.add(mesh(new THREE.LatheGeometry([[0,.02],[.72,.02],[.86,.12],[1,.6],[1.02,1.2],[.97,1.66],[.94,1.7],[.9,1.66],[.94,1.2],[.92,.6],[.78,.18],[0,.12]].map(p=>new THREE.Vector2(...p)),48),mugM));
const han=mesh(new THREE.TorusGeometry(.42,.11,12,28,Math.PI*1.15),mugM);han.position.set(-.95,.9,0);han.rotation.z=Math.PI*.42;mug.add(han);
const mugBeads=new THREE.Group();mug.add(mugBeads);

/* 접시: 민트 물결 테두리 + 리본 */
const PL={x:.95,z:.75,r:1.62};
const plate=new THREE.Group();plate.position.set(PL.x,0,PL.z);scene.add(plate);
plate.add(mesh(new THREE.LatheGeometry([[0,0],[1.6,0],[1.9,.12],[2.12,.23],[2.1,.27],[1.86,.2],[1.6,.05],[0,.04]].map(p=>new THREE.Vector2(...p)),64),M('#ffffff',{roughness:.35}),false));
const rb=M('#A8DCCB',{roughness:.4}),rb2=M('#C6B5E3',{roughness:.4});
for(let i=0;i<32;i++){if(i%8===0)continue;const a=i/32*Math.PI*2,s=mesh(new THREE.CapsuleGeometry(.075,.16,4,10),rb);s.position.set(Math.cos(a)*2,.28,Math.sin(a)*2);s.rotation.set(Math.PI/2,0,-a+Math.PI/2,'YXZ');s.rotation.set(0,-a,Math.PI/2,'YXZ');plate.add(s)}
for(let i=0;i<4;i++){const a=i*Math.PI/2,g=new THREE.Group();[-1,1].forEach(s=>{const l=mesh(new THREE.SphereGeometry(.2,16,12),rb2);l.scale.set(1.25,.5,.85);l.position.x=s*.24;l.rotation.y=s*.35;g.add(l)});const k=mesh(new THREE.SphereGeometry(.1,14,10),rb2);k.position.y=.06;g.add(k);g.position.set(Math.cos(a)*2,.32,Math.sin(a)*2);g.rotation.y=-a+Math.PI/2;plate.add(g)}

/* 스푼 */
const spoon=new THREE.Group();scene.add(spoon);const roll=new THREE.Group();spoon.add(roll);
const spM=M('#FFFDFE',{roughness:.2,side:THREE.DoubleSide});
const bowl=mesh(new THREE.SphereGeometry(.5,32,14,0,Math.PI*2,Math.PI/2,Math.PI/2),spM);bowl.scale.y=.72;bowl.receiveShadow=false;roll.add(bowl);
const lip=mesh(new THREE.TorusGeometry(.5,.028,10,40),spM);lip.rotation.x=Math.PI/2;roll.add(lip);
const HD=new THREE.Vector3(1,.62,.5).normalize();
const hd=mesh(new THREE.CylinderGeometry(.05,.075,2.5,14),spM);hd.position.copy(HD).multiplyScalar(1.68);hd.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),HD);roll.add(hd);
const tip=mesh(new THREE.SphereGeometry(.13,16,12),M('#A8DCCB',{roughness:.3}));tip.position.copy(HD).multiplyScalar(2.95);roll.add(tip);
const load=new THREE.Group();roll.add(load);
const HOME=new THREE.Vector3(-.55,.62,2.95);spoon.position.copy(HOME);
function setRoll(a){roll.quaternion.setFromAxisAngle(HD,a)}

/* 뒤쪽 안내판과 주문 쪽지 */
function canvasTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return {c,x:c.getContext('2d'),t}}
const bt=canvasTex(1400,1000),board=mesh(new THREE.BoxGeometry(6,4.3,.1),[M('#CDBDE8'),M('#CDBDE8'),M('#CDBDE8'),M('#CDBDE8'),new THREE.MeshBasicMaterial({map:bt.t}),M('#CDBDE8')],true,false);board.scale.setScalar(.86);board.position.set(.55,1.95,-2.9);board.rotation.x=-.24;scene.add(board);
const nt=canvasTex(640,400),note=mesh(new THREE.PlaneGeometry(1.7,1.06),M('#ffffff',{map:nt.t,roughness:.9}),false,true);note.rotation.set(-Math.PI/2,0,.14);note.position.set(-2.5,.02,2.55);note.visible=false;scene.add(note);
function path(x,s,cx,cy,r){x.beginPath();if(s==='star'){for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.5:r*1.15;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}}else if(s==='heart'){x.moveTo(cx,cy+r);x.bezierCurveTo(cx-r*1.8,cy-r*.2,cx-r*.8,cy-r*1.3,cx,cy-r*.45);x.bezierCurveTo(cx+r*.8,cy-r*1.3,cx+r*1.8,cy-r*.2,cx,cy+r)}else if(s==='cube')x.rect(cx-r*.85,cy-r*.85,r*1.7,r*1.7);else if(s==='flower'){for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,q=r*(.85+.2*Math.cos(a*5));x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}}else if(s==='drop'){x.moveTo(cx,cy-r*1.25);x.quadraticCurveTo(cx+r*1.5,cy+r*.6,cx,cy+r);x.quadraticCurveTo(cx-r*1.5,cy+r*.6,cx,cy-r*1.25)}else x.arc(cx,cy,r,0,7);x.closePath()}
function drawBoard(){const x=bt.x,bs=SM.liveBeads();x.fillStyle='#F3EDFA';x.fillRect(0,0,1400,1000);x.fillStyle='#7A64A3';x.font='800 60px Pretendard,sans-serif';x.textAlign='center';x.fillText('scoop market',700,84);x.textAlign='left';
  const cols=Math.max(4,Math.ceil(bs.length/12)),rows=Math.ceil(bs.length/cols),w=1330/cols,h=Math.min(90,870/rows);
  bs.forEach((b,i)=>{const cx=70+Math.floor(i/rows)*w,cy=160+(i%rows)*h;path(x,b.shape,cx,cy,20);x.fillStyle=b.color;x.fill();x.fillStyle='#3F3850';x.font='600 34px Pretendard,sans-serif';x.fillText(b.name,cx+38,cy+12,w-70)});bt.t.needsUpdate=true}
function drawNote(o){note.visible=!!o;if(!o)return;const x=nt.x;x.fillStyle='#F2CD7C';x.fillRect(0,0,640,400);x.fillStyle='#4A3A20';x.font='700 44px Pretendard,sans-serif';x.fillText('#'+String(o.id).slice(-5).toUpperCase(),36,74);x.textAlign='right';x.fillText(o.customer,604,74,260);x.textAlign='left';x.font='700 48px Pretendard,sans-serif';x.fillText('스쿱 '+SM.total(o)+'개',36,190,568);x.fillText('♡ '+(SM.matchText?SM.matchText(o):''),36,290,568);const fc=SM.favColor(o);if(fc)x.fillText('상자 '+SIM.COLN[fc],36,362,568);nt.t.needsUpdate=true}

/* 접시 위 구슬: 가벼운 물리 */
let bodies=[];
function addBody(m,p,v,e){m.position.copy(p);scene.add(m);const b={m,p:m.position,v,w:new THREE.Vector3((Math.random()-.5)*9,(Math.random()-.5)*9,(Math.random()-.5)*9),e,q:0};bodies.push(b);return b}
const FL=.06+R*.9;
function physics(dt){let act=false;const n=3,h=dt/n;for(let s=0;s<n;s++){
  for(const b of bodies){if(b.q>40)continue;act=true;b.v.y-=15*h;b.p.addScaledVector(b.v,h);
    const dx=b.p.x-PL.x,dz=b.p.z-PL.z,d=Math.hypot(dx,dz);if(d>PL.r-R&&b.p.y<1.2){const k=(PL.r-R)/d,nx=dx/d,nz=dz/d;b.p.x=PL.x+dx*k;b.p.z=PL.z+dz*k;const vn=b.v.x*nx+b.v.z*nz;if(vn>0){b.v.x-=1.4*vn*nx;b.v.z-=1.4*vn*nz}}
    if(b.p.y<FL){b.p.y=FL;if(b.v.y<-1.2&&!b.hit){b.hit=1;SM.sfx&&clicks++<30&&SM.sfx('bead')}b.v.y*=-.35;const f=Math.max(0,1-7*h);b.v.x*=f;b.v.z*=f;b.w.multiplyScalar(f)}
    if(b.p.y<=FL+.01){/* 바닥에서는 납작하게 눕힘 */const f=Math.min(1,h*9),fl=a=>a+(Math.round(a/Math.PI)*Math.PI-a)*f;b.m.rotation.x=fl(b.m.rotation.x);b.m.rotation.z=fl(b.m.rotation.z)}b.m.rotation.x+=b.w.x*h;b.m.rotation.z+=b.w.z*h}
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){const a=bodies[i],c=bodies[j];if(a.q>40&&c.q>40)continue;const dx=c.p.x-a.p.x,dy=c.p.y-a.p.y,dz=c.p.z-a.p.z,m=R*1.95,d2=dx*dx+dy*dy+dz*dz;if(d2>=m*m||d2<1e-8)continue;
    const d=Math.sqrt(d2),o=(m-d)/2,nx=dx/d,ny=dy/d,nz=dz/d;a.p.x-=nx*o;a.p.y-=ny*o;a.p.z-=nz*o;c.p.x+=nx*o;c.p.y+=ny*o;c.p.z+=nz*o;
    const rv=(c.v.x-a.v.x)*nx+(c.v.y-a.v.y)*ny+(c.v.z-a.v.z)*nz;if(rv<0){const k=-rv*.6;a.v.x-=k*nx;a.v.y-=k*ny;a.v.z-=k*nz;c.v.x+=k*nx;c.v.y+=k*ny;c.v.z+=k*nz}if(o>.02){a.q=Math.min(a.q,20);c.q=Math.min(c.q,20)}}}
  for(const b of bodies){const dx=b.p.x-PL.x,dz=b.p.z-PL.z,d=Math.hypot(dx,dz),l=PL.r-R*.8;if(d>l&&b.p.y<1.2){b.p.x=PL.x+dx/d*l;b.p.z=PL.z+dz/d*l}if(b.p.y<FL)b.p.y=FL}
  for(const b of bodies){if(b.v.lengthSq()<.12&&b.p.y<1)b.q++;else if(b.q<=40)b.q=0}return act}
let clicks=0;

/* 애니메이션 */
let tweens=[],speed=1,dirty=true,jig=0;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const tw=(ms,f)=>new Promise(res=>tweens.push({t:0,ms:ms/speed,f,res}));
const move=(to,ms,r)=>{const a=spoon.position.clone(),b=to.clone(),r0=curRoll;return tw(ms,k=>{spoon.position.lerpVectors(a,b,k);if(r!=null){curRoll=r0+(r-r0)*k;setRoll(curRoll)}})};
let curRoll=0;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

function fillSpoon(r){load.clear();r.seq.forEach((e,i)=>{const b=e.t==='bead'?SM.bead(r.items[e.i].bead)||{color:'#ccc'}:null,m=beadMesh(b),ly=Math.floor(i/5),a=(i%5)/5*Math.PI*2+ly*.6,rr=ly?.15:.25;m.position.set(Math.cos(a)*rr,-.1+ly*.24,Math.sin(a)*rr);m.userData.e=e;load.add(m)});dirty=true}
async function dip(){SM.sfx&&SM.sfx('roll');jig=1;await move(V(MUG.x-.12,1.42,MUG.z),380,-.7);await move(V(MUG.x+.18,1.32,MUG.z+.1),300,0)}
async function pour(r){clicks=0;const ms=load.children.slice();const pts=[];
  await move(V(PL.x-.15,1.45,PL.z-.1),260);SM.sfx&&SM.sfx('pour',ms.length);const p=move(V(PL.x+.25,1.5,PL.z+.1),620,2.2);const bs=[];
  for(const m of ms){const w=m.getWorldPosition(new THREE.Vector3()),q=m.getWorldQuaternion(new THREE.Quaternion());load.remove(m);m.quaternion.copy(q);const a=Math.random()*6.28,b=addBody(m,w,V(Math.cos(a)*.9,-.2,Math.sin(a)*.9+.4),m.userData.e);b.r=r;bs.push(b);await tw(60,()=>{})}
  await p;await move(V(PL.x+.3,2.2,PL.z),200,0);move(HOME,520,0);
  for(let i=0;i<30&&bs.some(b=>b.q<4);i++)await tw(60,()=>{});return bs}

/* 이름표 */
let shown=null,tagEnd=0;
function label(b,hold){shown=b;tagEnd=performance.now()+(hold||2600);const e=b.e,x=e.t==='bead'?b.r.items[e.i]:null;tag.innerHTML=x?'<b>'+x.qty+' '+esc(SM.kindName(x.kind))+'</b>'+(x.char?'<span>'+esc(x.char)+'</span>':''):'<b>하나 더!</b>';tag.hidden=false;
  const y0=b.p.y;b.q=99;tw(260,k=>{b.m.scale.setScalar((x?1:1.15)*(1+.35*Math.sin(k*Math.PI)))});dirty=true}
function placeTag(){if(!shown)return;if(performance.now()>tagEnd){shown=null;tag.hidden=true;return}const p=shown.p.clone().project(cam),w=wrap.clientWidth,x=(p.x+1)/2*w,hw=tag.offsetWidth/2+4;tag.style.left=Math.max(hw,Math.min(w-hw,x))+'px';tag.style.top=(1-p.y)/2*wrap.clientHeight+'px'}

/* 직접 푸기: 끌어서 컵에 담갔다가 접시에서 놓기 · 컵을 톡 누르면 한 스쿱 자동 */
const ray=new THREE.Raycaster(),pl=new THREE.Plane(V(0,1,0),-1.9);let drag=null,held=null,working=false;
function at(e){const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)}
const overMug=p=>Math.hypot(p.x-MUG.x,p.z-MUG.z)<1.15,overPlate=p=>Math.hypot(p.x-PL.x,p.z-PL.z)<2;
function follow(e){at(e);const p=ray.ray.intersectPlane(pl,new THREE.Vector3());if(p){p.x=Math.max(-3.4,Math.min(3.2,p.x));p.z=Math.max(-2,Math.min(3.4,p.z))}return p}
cv.addEventListener('pointerdown',e=>{if(working||drag)return;cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,p:null}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true;if(drag.moved&&!working)drag.p=follow(e)});
async function take(){if(held||working)return;working=true;const r=API.onTake&&API.onTake();if(!r){working=false;if(drag)drag.p=null;move(HOME,400,0);return}
  await dip();fillSpoon(r);held=r;await move(V(MUG.x+.18,2.5,MUG.z+.1),300,0);working=false}
async function pourHeld(){if(!held||working)return;working=true;const r=held;held=null;const bs=await pour(r);working=false;API.onPour&&API.onPour(r,bs)}
async function up(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
  if(d.moved){if(held&&!working&&overPlate(spoon.position))pourHeld();else if(!held&&!working)move(HOME,400,0);return}
  if(e.type==='pointercancel')return;at(e);
  const hit=ray.intersectObjects(bodies.map(b=>b.m))[0];if(hit){label(bodies.find(b=>b.m===hit.object));SM.sfx&&SM.sfx('bead');return}
  if(held){pourHeld();return}
  if(ray.intersectObject(mug,true)[0]||ray.intersectObject(spoon,true)[0]){await take();if(held)pourHeld()}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

/* draw.js가 쓰는 창구 */
const API=SM.SC3={onTake:()=>SM.scoopHooks.take(),onPour:(r,bs)=>SM.scoopHooks.pour(r,bs),
  reset(o,pal){if(working)return;held=null;load.clear();bodies.forEach(b=>scene.remove(b.m));bodies=[];shown=null;tag.hidden=true;drag=null;spoon.position.copy(HOME);curRoll=0;setRoll(0);
    drawBoard();drawNote(o);mugBeads.clear();const list=pal.length?pal:SM.liveBeads().map(b=>({b,w:1})),tot=list.reduce((a,x)=>a+x.w,0)||1;
    for(let i=0;i<(list.length?78:0);i++){let t=Math.random()*tot,k=0;while(k<list.length-1&&(t-=list[k].w)>0)k++;const m=beadMesh(list[k].b),n=i%39,a=n*2.39996,rr=Math.sqrt((n+.4)/39)*.76;m.position.set(Math.cos(a)*rr,1.28+(i>38?.17:0)+Math.random()*.09-rr*.05,Math.sin(a)*rr);m.userData.y=m.position.y;mugBeads.add(m)}
    /* 이미 푼 스쿱은 접시에 놓아 둠 */
    if(o)SM.units(o).forEach(u=>{if(u.r)u.r.seq.forEach(e=>{const b=e.t==='bead'?SM.bead(u.r.items[e.i].bead)||{color:'#ccc'}:null,a=Math.random()*6.28,q=Math.sqrt(Math.random())*1.2;addBody(beadMesh(b),V(PL.x+Math.cos(a)*q,.3+bodies.length*.012,PL.z+Math.sin(a)*q),V(0,0,0),e).r=u.r})});
    bodies.forEach(b=>b.hit=1);for(let i=0;i<90;i++)physics(1/60);dirty=true},
  async scoop(r,fast){speed=fast?3.2:1.7;working=true;if(held){load.clear();held=null}
    await move(V(MUG.x,2.6,MUG.z),420,0);await dip();fillSpoon(r);await move(V(MUG.x+.18,2.6,MUG.z+.1),300,0);await move(V(PL.x-.15,2.1,PL.z-.1),480,0);const bs=await pour(r);working=false;speed=1;return bs},
  label,test:{cam,bodies:()=>bodies,spoon,held:()=>held,working:()=>working,scr(x,y,z){const p=V(x,y,z).project(cam),r=cv.getBoundingClientRect();return {x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height}},MUG,PL}};

function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=2*Math.atan(Math.tan(20.5*Math.PI/180)/Math.min(cam.aspect,1.12))*180/Math.PI;cam.updateProjectionMatrix();dirty=true}
new ResizeObserver(resize).observe(wrap);resize();
cv.addEventListener('webglcontextrestored',()=>{dirty=true});
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const ms=now-last;last=now;const dt=Math.min(.033,ms/1000);
  if(drag&&drag.p&&!working){const p=drag.p,om=!held&&overMug(p);spoon.position.lerp(V(p.x,om?1.75:held?2.1:1.9,p.z),Math.min(1,dt*14));dirty=true;if(om&&Math.hypot(spoon.position.x-MUG.x,spoon.position.z-MUG.z)<.8)take()}
  if(tweens.length){dirty=true;const l=tweens;tweens=[];l.forEach(t=>{t.t+=Math.min(ms,60);const k=Math.min(1,t.t/t.ms);t.f(ease(k));if(k<1)tweens.push(t);else t.res()})}
  if(jig>0){jig=Math.max(0,jig-dt*1.3);mugBeads.children.forEach((m,i)=>{m.position.y=m.userData.y+Math.abs(Math.sin(now*.02+i*1.7))*.1*jig});dirty=true}
  if(physics(dt))dirty=true;if(shown){placeTag();dirty=true}
  if(dirty&&wrap.clientWidth){renderer.render(scene,cam);dirty=false}}
requestAnimationFrame(frame);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawBoard();dirty=true});
if(SM.cur==='draw')SM.views.draw();
