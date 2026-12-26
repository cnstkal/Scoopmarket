/* 상품 3D 모형: 상품명에 맞는 디자인을 고르고(없으면 카테고리 디자인) 앞면에 상품 사진을 붙임.
   모형은 앞면이 +z를 보게 세워서 만들고, flat이면 상자 안에서는 앞면이 위로 오게 눕힘 */
import * as THREE from './vendor/three.module.min.js';
const SM=window.SM,PI=Math.PI;
const SIZE={s:1.08,m:1.5,l:1.85,xl:2.25};

/* ---------- 모양 도구 (같은 모양은 한 번만 만들어 함께 씀) ---------- */
const GC={},geo=(k,f)=>GC[k]||(GC[k]=f());
const MC={};
const mat=(c,o)=>{const k=c+JSON.stringify(o||{});return MC[k]||(MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.72,metalness:0},o||{})))};
const mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
function rrShape(w,h,r){r=Math.min(r,w/2-.001,h/2-.001);const n=r<.03?2:r<.08?5:10,P=[];[[1,-1,-PI/2],[1,1,0],[-1,1,PI/2],[-1,-1,PI]].forEach(([sx,sy,a0])=>{for(let i=0;i<=n;i++){const a=a0+PI/2*i/n,x=sx*(w/2-r)+Math.cos(a)*r,y=sy*(h/2-r)+Math.sin(a)*r,l=P[P.length-1];if(!l||Math.hypot(l.x-x,l.y-y)>.004)P.push(new THREE.Vector2(x,y))}});
  if(Math.hypot(P[0].x-P[P.length-1].x,P[0].y-P[P.length-1].y)<.004)P.pop();return new THREE.Shape(P)}
const extr=(key,shape,d,b)=>geo('e'+key+'|'+d+'|'+b,()=>{b=Math.min(b,d/2-.001);const g=new THREE.ExtrudeGeometry(shape(),{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:b>.04?6:2,curveSegments:14});g.translate(0,0,-(d-2*b)/2);return g});
function kit(g){const add=(ge,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=!m.transparent;o.receiveShadow=true;g.add(o);return o};
  const t={g,spots:[],add,
    slab:(w,h,d,r,m,x,y,z,b=.025)=>{b=Math.min(b,d/2-.001);/* 모서리를 둥글린 만큼 안쪽에서 시작해 겹치지 않게 */return add(geo('r'+[w,h,d,r,b],()=>{const g=new THREE.ExtrudeGeometry(rrShape(w-2*b,h-2*b,Math.max(r-b,.02)),{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:b>.04?7:2,curveSegments:14});g.translate(0,0,-(d-2*b)/2);return g}),m,x,y,z)},
    shape:(key,f,d,m,x,y,z,b=.025)=>add(extr(key,f,d,b),m,x,y,z),
    box:(w,h,d,m,...p)=>add(geo('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),m,...p),
    cyl:(a,b,h,m,...p)=>add(geo('c'+[a,b,h],()=>new THREE.CylinderGeometry(a,b,h,36)),m,...p),
    ball:(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(geo('s'+r,()=>new THREE.SphereGeometry(r,28,20)),m,x,y,z);o.scale.set(sx,sy,sz);return o},
    tor:(R,r,m,x,y,z,rx,ry,rz,arc=PI*2)=>add(geo('t'+[R,r,arc],()=>new THREE.TorusGeometry(R,r,12,44,arc)),m,x,y,z,rx,ry,rz),
    cap:(r,l,m,...p)=>add(geo('p'+[r,l],()=>new THREE.CapsuleGeometry(r,l,6,16)),m,...p),
    lathe:(key,pts,m,...p)=>add(geo('l'+key,()=>new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),44)),m,...p),
    tube:(key,pts,r,m,...p)=>add(geo('u'+key,()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),36,r,10,false)),m,...p),
    /* 사진 자리: 네모 · 동그라미 · 둥근 면 */
    pic:(w,h,x,y,z,o={})=>t.spots.push(Object.assign({w,h,x,y,z},o)),
    round:(r,x,y,z,o={})=>t.spots.push(Object.assign({c:r,x,y,z},o)),
    wrap:(rt,rb,h,y,o={})=>t.spots.push(Object.assign({rt,rb,h,y},o))};return t}

/* 사진 조각 만들기 (비율 유지) */
function patch(s,t){const a=t.userData.a||1;let g;
  if(s.c){g=s.dome?new THREE.RingGeometry(.0001,s.c,40,10):new THREE.CircleGeometry(s.c,40);if(s.dome){/* 볼록한 면에 맞춰 휨 */const p=g.attributes.position,[a1,b1,c1]=s.dome;for(let i=0;i<p.count;i++)p.setZ(i,c1*Math.sqrt(Math.max(0,1-(p.getX(i)/a1)**2-(p.getY(i)/b1)**2))+.005);g.computeVertexNormals()}const u=g.attributes.uv;for(let i=0;i<u.count;i++){const x=u.getX(i)-.5,y=u.getY(i)-.5;u.setXY(i,.5+(a>1?x/a:x),.5+(a<1?y*a:y))}}
  else if(s.rt){const R=(s.rt+s.rb)/2,max=s.th||2;let h=s.h,th=h*a/R;if(th>max){th=max;h=th*R/a}const k=h/s.h/2,mid=(s.rt+s.rb)/2,df=(s.rt-s.rb)*k;g=new THREE.CylinderGeometry(mid+df+.006,mid-df+.006,h,28,1,true,-th/2,th)}
  else{/* 자리를 꽉 채우되 사진은 많아야 18%만 잘림 */const C=1.22;let w=s.w,h=w/a;if(h>s.h){h=s.h;w=Math.min(s.w,h*a*C)}else h=Math.min(s.h,h*C);const cu=Math.min(1,w/h/a),cv=Math.min(1,a*h/w);g=new THREE.ShapeGeometry(rrShape(w,h,s.r==null?Math.min(w,h)*.07:s.r),6);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w*cu+.5,p.getY(i)/h*cv+.5)}
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.55,side:s.rt?THREE.DoubleSide:THREE.FrontSide}));m.position.set(s.x||0,s.y||0,s.z||0);m.rotation.set(s.rx||0,s.ry||0,0);m.receiveShadow=true;return m}

/* ---------- 카테고리별 모형 ---------- */
const W=mat('#ffffff',{roughness:.6}),METAL=mat('#D9DCE3',{metalness:.15,roughness:.3}),GOLD=mat('#E9C98A',{metalness:.12,roughness:.35}),DARK=mat('#4A4654',{roughness:.5}),CLEAR=mat('#EAF4FB',{transparent:true,opacity:.42,roughness:.08}),EYE=mat('#3B3340',{roughness:.3}),PINK=mat('#F4A7B9');
const arc=(w,h,z=0,y=0)=>[[-w,y,z],[-w*.94,y+h*.62,z],[-w*.5,y+h*.97,z],[0,y+h,z],[w*.5,y+h*.97,z],[w*.94,y+h*.62,z],[w,y,z]];
function bear(t,c){const {C,L,D}=c;t.ball(.3,C,0,-.22,0,1,1.05,.8);t.ball(.34,C,0,.27,.02,1.08,.95,.88);[-1,1].forEach(s=>{t.ball(.125,C,s*.27,.52,0,1,1,.7);t.ball(.075,L,s*.27,.52,.055,1,1,.5);t.ball(.11,C,s*.31,-.12,.08,.85,1.5,.85).rotation.z=s*.55;t.ball(.135,C,s*.2,-.47,.1,1,.9,1.15);t.ball(.075,L,s*.2,-.47,.235,1,1,.3);});t.ball(.15,L,0,-.2,.13,1,1.1,.8);/* 얼굴에 사진 */t.round(.29,0,.27,.02,{dome:[.367,.323,.3]})}
const ringTop=(t,y)=>{t.tor(.05,.014,METAL,0,y+.03,0);t.tor(.045,.013,METAL,0,y+.11,0,0,PI/2);t.tor(.12,.018,METAL,0,y+.26,0)};
const shirt=()=>{const s=new THREE.Shape();s.moveTo(-.34,-.5);s.lineTo(.34,-.5);s.lineTo(.33,.1);s.lineTo(.5,-.02);s.lineTo(.64,.2);s.lineTo(.36,.45);s.lineTo(.17,.5);s.quadraticCurveTo(0,.33,-.17,.5);s.lineTo(-.36,.45);s.lineTo(-.64,.2);s.lineTo(-.5,-.02);s.lineTo(-.33,.1);s.closePath();return s};
const box3=(t,c,w,h,d)=>{t.slab(w,h,d,.05,c.C,0,0,0,.03);t.slab(w*1.05,h*.2,d*1.05,.04,c.D,0,h/2-.03,0,.02)};
const M={
  tote:{flat:1,f(t,c){t.shape('tote',()=>{const s=new THREE.Shape();s.moveTo(-.4,-.45);s.quadraticCurveTo(0,-.5,.4,-.45);s.lineTo(.46,.4);s.lineTo(-.46,.4);s.closePath();return s},.2,c.C,0,0,0,.05);t.box(.9,.05,.205,c.D,0,.375,0);[.085,-.085].forEach(z=>t.tube('toteh'+z,arc(.22,.42,z,.33),.028,c.D));t.pic(.8,.72,0,-.06,.102)}},
  backpack:{flat:1,f(t,c){t.slab(.82,1,.34,.3,c.C,0,0,0,.09);t.slab(.62,.32,.14,.09,c.L,0,-.28,.19,.04);t.box(.5,.022,.02,METAL,0,-.17,.262);t.tube('bpz',arc(.36,.42,.172,.02),.014,c.D);t.tube('bph',arc(.12,.13,0,.47),.03,c.D);[-1,1].forEach(s=>{t.tube('bps'+s,[[s*.22,.42,-.15],[s*.27,.15,-.3],[s*.28,-.2,-.28],[s*.32,-.42,-.14]],.04,c.D);t.slab(.09,.3,.2,.04,c.D,s*.42,-.24,0)});t.pic(.6,.5,0,.15,.174)}},
  pouch:{flat:1,f(t,c){t.slab(1,.7,.22,.14,c.C,0,0,0,.1);t.box(.9,.045,.06,c.D,0,.31,.03);t.box(.84,.016,.066,METAL,0,.31,.031);t.tor(.035,.012,METAL,.4,.27,.07);t.cap(.028,.1,GOLD,.4,.18,.09);t.pic(.82,.52,0,-.04,.113)}},
  pencil:{flat:1,f(t,c){t.slab(1.2,.44,.34,.18,c.C,0,0,0,.13);t.box(.98,.035,.05,c.D,0,.16,.12);t.box(.92,.014,.054,METAL,0,.16,.122);t.cap(.024,.09,GOLD,.5,.1,.17);[-1,1].forEach(s=>t.slab(.05,.3,.3,.06,c.D,s*.55,0,0));t.pic(1,.36,0,-.03,.173)}},
  wallet:{flat:1,f(t,c){t.slab(.92,.74,.06,.08,c.D,0,0,-.05);t.slab(.86,.66,.04,.05,W,.015,0,0);t.slab(.92,.74,.06,.08,c.C,0,0,.05);t.slab(.24,.2,.05,.09,c.D,.4,0,.08);t.cyl(.045,.045,.03,GOLD,.38,0,.115,PI/2);t.pic(.68,.66,-.1,0,.083)}},
  shirt:{flat:1,f(t,c){t.shape('shirt',shirt,.13,c.C,0,0,0,.05);t.tube('neck',[[-.17,.485,.05],[-.09,.41,.068],[0,.385,.07],[.09,.41,.068],[.17,.485,.05]],.022,c.D);t.box(.64,.03,.12,c.D,0,-.47,0);t.pic(.62,.64,0,-.12,.068)}},
  pajama:{flat:1,f(t,c){t.shape('shirt',shirt,.13,c.C,0,0,0,.05);[-1,1].forEach(s=>t.cap(.035,.2,c.L,s*.09,.37,.06,0,0,s*.75));[.24,.14].forEach(y=>t.ball(.022,W,0,y,.068,1,1,.5));t.slab(.72,.26,.1,.05,c.D,0,-.5,-.05,.04);t.pic(.6,.5,0,-.14,.068)}},
  slipper:{f(t,c){[-1,1].forEach(s=>{const x=s*.29,o=t.shape('sole',()=>rrShape(.46,1.04,.23),.12,c.D,x,.06,0,.03);o.rotation.x=-PI/2;const i=t.shape('sole2',()=>rrShape(.38,.94,.19),.05,W,x,.12,0,.015);i.rotation.x=-PI/2;t.ball(.27,c.C,x,.1,.2,.9,.78,1.12);t.round(.19,x,.315,.27,{rx:-1.22})})}},
  socks:{flat:1,f(t,c){const sh=()=>{const s=new THREE.Shape();s.moveTo(-.14,.5);s.lineTo(.14,.5);s.lineTo(.14,-.18);s.quadraticCurveTo(.16,-.28,.3,-.3);s.quadraticCurveTo(.44,-.34,.4,-.46);s.quadraticCurveTo(.36,-.52,.2,-.5);s.lineTo(-.02,-.48);s.quadraticCurveTo(-.16,-.44,-.15,-.25);s.closePath();return s};[[-.22,0],[.2,.02]].forEach(([x,z])=>{t.shape('sock',sh,.12,c.C,x,0,z,.05);t.slab(.3,.12,.14,.04,c.L,x,.45,z)});t.pic(.27,.48,-.22,.12,.062);t.pic(.27,.48,.2,.12,.084)}},
  hat:{f(t,c){t.add(geo('dome',()=>new THREE.SphereGeometry(.42,36,18,0,PI*2,0,PI/2)),c.C,0,0,0).scale.set(1,1.05,1);t.ball(.04,c.D,0,.44,0,1,.6,1);const b=t.shape('brim',()=>{const s=new THREE.Shape();s.moveTo(-.36,.05);s.quadraticCurveTo(-.4,-.38,0,-.42);s.quadraticCurveTo(.4,-.38,.36,.05);s.closePath();return s},.04,c.D,0,.02,.3,.015);b.rotation.x=-PI/2;t.pic(.46,.34,0,.2,.4,{rx:-.32})}},
  cushion:{flat:1,f(t,c){[0,PI].forEach(r=>t.add(geo('pillow',()=>{const g=new THREE.PlaneGeometry(1,1,28,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*2,y=p.getY(i)*2,h=Math.sqrt(Math.max(0,(1-x**4)*(1-y**4)));p.setXYZ(i,x/2*(1-.07*(1-y*y)),y/2*(1-.07*(1-x*x)),h*.23)}g.computeVertexNormals();return g}),c.C,0,0,0,0,r));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,y])=>t.ball(.045,c.D,x*.48,y*.48,0));t.pic(.74,.74,0,0,.234)}},
  neck:{flat:1,f(t,c){t.tor(.34,.19,c.C,0,.05,0,0,0,-PI*1.29,PI*1.58);[-1,1].forEach(s=>t.ball(.19,c.C,s*.21,.32,0));t.tube('neckc',[[-.12,.44,.08],[-.05,.52,.1],[.02,.42,.12]],.014,W);t.round(.18,0,-.29,.192);[-1,1].forEach(s=>t.round(.14,s*.34,.05,.192))}},
  plush:{flat:1,f(t,c){bear(t,c)}},
  plushkey:{flat:1,f(t,c){bear(t,c);ringTop(t,.6)}},
  key:{flat:1,f(t,c){t.slab(.78,.78,.05,.16,CLEAR,0,0,0,.012);t.slab(.7,.7,.054,.13,W,0,0,0,.01);t.cyl(.07,.07,.05,CLEAR,0,.42,0,PI/2);t.pic(.7,.7,0,0,.029,{r:.12});ringTop(t,.42);t.ball(.06,c.C,.13,.56,.02);t.ball(.045,c.D,-.12,.58,.02)}},
  strap:{flat:1,f(t,c){t.tube('strap',[[0,.02,0],[-.2,.3,0],[-.24,.62,0],[0,.84,0],[.24,.62,.03],[.2,.3,.03],[0,.02,.03]],.04,c.C);t.cyl(.07,.07,.12,METAL,0,.02,.01);[c.D,c.L,c.C].forEach((m,i)=>t.ball(.055,m,0,-.08-i*.09,.01));t.slab(.68,.68,.05,.34,W,0,-.64,.01,.012);t.round(.31,0,-.64,.037);t.tor(.05,.014,METAL,0,-.32,.01)}},
  stand:{f(t,c){t.shape('stb',()=>rrShape(.9,.46,.2),.06,c.L,0,.03,.04,.015).rotation.x=-PI/2;t.slab(.82,.98,.045,.14,CLEAR,0,.54,0,.01);t.slab(.78,.94,.05,.11,W,0,.54,0,.01);t.pic(.75,.91,0,.54,.027);[-1,1].forEach(s=>t.ball(.045,c.C,s*.3,.08,.16,1,.6,1))}},
  badge:{flat:1,f(t,c){t.cyl(.5,.47,.06,METAL,0,0,-.03,PI/2);t.ball(.5,c.C,0,0,-.01,1,1,.13);t.round(.47,0,0,.056)}},
  grip:{flat:1,f(t,c){t.cyl(.36,.36,.05,W,0,0,-.22,PI/2);[.3,.24,.3,.24].forEach((r,i)=>t.cyl(r,i%2?.3:.24,.05,c.L,0,0,-.17+i*.05,PI/2));t.cyl(.5,.5,.06,c.C,0,0,.05,PI/2);t.round(.475,0,0,.082)}},
  mirror:{flat:1,f(t,c){t.cyl(.44,.44,.08,c.C,0,.16,0,PI/2);t.tor(.43,.035,c.D,0,.16,.02);t.cap(.07,.4,c.C,0,-.52,0);t.ball(.085,c.D,0,-.78,0);t.round(.405,0,.16,.043)}},
  camera:{flat:1,f(t,c){t.slab(1.05,.66,.3,.1,c.C,0,0,0,.04);t.box(1.055,.11,.302,c.D,0,.2,0);t.cyl(.24,.25,.1,DARK,.24,-.04,.19,PI/2);t.cyl(.2,.2,.08,METAL,.24,-.04,.26,PI/2);t.ball(.15,mat('#2E3440',{roughness:.1,metalness:.3}),.24,-.04,.28,1,1,.35);t.ball(.03,W,.19,.02,.33);t.slab(.2,.09,.04,.02,W,-.32,.2,.16);t.cyl(.07,.07,.06,PINK,-.34,.36,0);t.slab(.26,.1,.2,.03,c.D,.24,.35,0);t.pic(.5,.46,-.26,-.09,.153)}},
  digital:{flat:1,f(t,c){t.slab(.64,1.08,.12,.12,c.C,0,0,0,.035);t.slab(.54,.7,.02,.05,DARK,0,.13,.06,.006);t.pic(.52,.68,0,.13,.073,{r:.03});t.cyl(.12,.12,.02,W,0,-.37,.062,PI/2);t.cyl(.05,.05,.03,c.D,0,-.37,.064,PI/2);[.2,.05].forEach(y=>t.box(.02,.1,.05,c.D,.325,y,0))}},
  airpod:{flat:1,f(t,c){t.slab(.86,.78,.38,.3,c.C,0,0,0,.14);t.box(.865,.014,.385,c.D,0,.14,0);t.ball(.02,mat('#8FE3A8',{emissive:'#4FC777'}),0,.09,.19);t.box(.2,.09,.03,METAL,0,.14,-.19);t.tor(.07,.02,METAL,.47,.2,0,0,PI/2);t.pic(.66,.46,0,-.1,.193)}},
  phone:{flat:1,f(t,c){t.slab(.62,1.2,.09,.11,c.C,0,0,0,.03);t.slab(.26,.27,.05,.07,c.D,-.14,.42,.05,.015);[[-.2,.48],[-.2,.36],[-.08,.42]].forEach(([x,y])=>{t.cyl(.042,.042,.03,METAL,x,y,.08,PI/2);t.cyl(.03,.03,.032,EYE,x,y,.082,PI/2)});t.pic(.57,.84,0,-.14,.047)}},
  holder:{f(t,c){t.shape('hb',()=>rrShape(.74,.6,.12),.07,c.D,0,.035,0,.02).rotation.x=-PI/2;t.slab(.64,.86,.07,.12,c.C,0,.46,-.08).rotation.x=-.25;t.slab(.5,.12,.07,.04,c.C,0,.1,.24);t.box(.4,.05,.16,c.C,0,.09,.17);t.pic(.6,.74,0,.5,-.05,{rx:-.25})}},
  mug:{f(t,c){t.lathe('mug',[[0,0],[.36,0],[.4,.04],[.4,.78],[.385,.8],[.36,.78],[.36,.08],[0,.08]],mat(c.hex,{side:THREE.DoubleSide,roughness:.35}));t.cyl(.36,.36,.01,mat('#8A5A3C',{roughness:.25}),0,.68,0);t.tor(.2,.05,c.D,.42,.4,0,0,0,-PI/2,PI);t.wrap(.4,.4,.74,.41,{th:2.4})}},
  tumbler:{f(t,c){t.cyl(.29,.23,.86,c.C,0,.43,0);t.cyl(.3,.3,.09,c.D,0,.9,0);t.cyl(.25,.28,.05,W,0,.96,0);t.cap(.024,.42,c.L,.08,1.12,0,0,0,-.12);t.cyl(.235,.225,.04,c.D,0,.02,0);t.wrap(.284,.239,.78,.44,{th:3})}},
  plate:{flat:1,f(t,c){t.lathe('plate',[[0,0],[.3,0],[.36,.05],[.5,.1],[.5,.125],[.35,.085],[.29,.035],[0,.035]],mat(c.hex,{side:THREE.DoubleSide,roughness:.3}),0,0,0,PI/2);t.tor(.49,.014,c.D,0,0,.115);t.round(.37,0,0,.09)}},
  bowl:{f(t,c){t.cyl(.24,.27,.07,c.D,0,.035,0);t.lathe('bowl',[[0,.06],[.26,.06],[.4,.2],[.5,.52],[.475,.53],[.37,.24],[.24,.12],[0,.12]],mat(c.hex,{side:THREE.DoubleSide,roughness:.3}));t.tor(.488,.018,c.D,0,.525,0,PI/2);t.wrap(.485,.415,.28,.35,{th:1.8});t.round(.24,0,.127,0,{rx:-PI/2})}},
  spoon:{flat:1,f(t,c){t.slab(.42,1.16,.12,.12,c.C,-.28,0,0,.04);t.slab(.44,.1,.125,.04,c.D,-.28,.3,0);t.pic(.39,.7,-.28,-.12,.063);t.cap(.032,.68,METAL,.1,-.16,.02);t.ball(.13,METAL,.1,.38,.02,.85,1.25,.3);t.cap(.032,.68,METAL,.38,-.16,.02);t.slab(.2,.12,.045,.05,METAL,.38,.27,.02,.012);[-.075,0,.075].forEach(x=>t.cap(.018,.2,METAL,.38+x,.4,.02));[.1,.38].forEach(x=>t.cap(.045,.22,c.D,x,-.44,.02))}},
  lunch:{flat:1,f(t,c){t.slab(1.05,.76,.34,.16,c.L,0,0,-.08,.05);t.slab(1.09,.8,.14,.17,c.C,0,0,.15,.05);[-1,1].forEach(s=>t.slab(.07,.3,.2,.03,c.D,s*.55,0,.06));t.pic(.92,.68,0,0,.224)}},
  random:{f(t,c){t.slab(.86,.8,.82,.04,c.C,0,.4,0,.02);t.box(.9,.16,.86,c.D,0,.8,0);const q=mat('#ffffff',{map:qTex()});[-1,1].forEach(s=>t.add(geo('qp',()=>new THREE.PlaneGeometry(.5,.5)),q,s*.432,.4,0,0,s*PI/2));t.pic(.76,.64,0,.38,.412);t.pic(.86,.82,0,.883,0,{rx:-PI/2})}},
  chest:{f(t,c){t.slab(.96,.78,.66,.06,c.C,0,.41,0,.025);[.22,.58].forEach(y=>{t.slab(.84,.3,.05,.04,c.L,0,y,.33,.012);t.ball(.035,GOLD,0,y-.09,.37)});[-1,1].forEach(s=>t.ball(.05,c.D,s*.38,.02,.22));t.pic(.38,.25,-.2,.6,.358);t.pic(.9,.61,0,.803,0,{rx:-PI/2})}},
  scrunchie:{flat:1,f(t,c){t.tor(.34,.12,c.C,0,0,0);for(let i=0;i<14;i++){const a=i/14*PI*2;t.ball(.12,i%2?c.C:c.L,Math.cos(a)*.38,Math.sin(a)*.38,0,1,1,1.05)}t.cyl(.31,.31,.05,W,0,-.36,.13,PI/2);t.round(.29,0,-.36,.157)}},
  band:{flat:1,f(t,c){t.tor(.44,.075,c.C,0,-.05,0,0,0,-.5,PI+1);[-1,1].forEach(s=>t.ball(.17,c.D,s*.2,.42,.02,1.15,.8,.5));t.cyl(.29,.29,.06,W,0,.4,.1,PI/2);t.round(.27,0,.4,.132)}},
  clip:{flat:1,f(t,c){t.slab(1,.15,.06,.07,METAL,0,-.02,-.05,.015);t.slab(1.02,.24,.09,.11,c.C,0,0,.02,.035);[-1,1].forEach(s=>t.ball(.06,c.L,s*.4,0,.07,1,1,.6));t.cyl(.36,.36,.07,c.D,0,.02,.08,PI/2);t.round(.335,0,.02,.117)}},
  necklace:{flat:1,f(t,c){const o=t.tor(.42,.016,GOLD,0,.12,0);o.scale.y=1.1;for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.42;if(i!==3)t.ball(.035,i%2?c.C:c.D,Math.cos(a)*.42,.12+Math.sin(a)*.462,0)}t.cyl(.3,.3,.05,GOLD,0,-.52,0,PI/2);t.round(.28,0,-.52,.027);t.tor(.04,.012,GOLD,0,-.31,0)}},
  bracelet:{flat:1,f(t,c){for(let i=0;i<18;i++){const a=i/18*PI*2;t.ball(.082,[c.C,c.L,c.D][i%3],Math.cos(a)*.42,Math.sin(a)*.42,0)}t.cyl(.29,.29,.06,GOLD,0,-.42,.07,PI/2);t.round(.27,0,-.42,.102)}},
  ring:{flat:1,f(t,c){t.tor(.32,.05,GOLD,0,-.1,0);t.cyl(.33,.26,.12,GOLD,0,.28,.04,PI/2);t.cyl(.325,.325,.04,c.C,0,.28,.1,PI/2);t.round(.3,0,.28,.122)}},
  pen:{flat:1,k:1.1,f(t,c){t.cap(.06,.86,c.C,0,0,0,0,0,PI/2);t.cyl(.062,.062,.2,c.D,-.32,0,0,0,0,PI/2);t.cyl(.055,.012,.13,METAL,-.56,0,0,0,0,-PI/2);t.box(.3,.022,.03,METAL,.26,0,.075);t.cyl(.23,.23,.07,W,.6,0,0,PI/2);t.round(.215,.6,0,.037);t.pic(.4,.1,-.02,0,.062)}},
  note:{flat:1,f(t,c){t.slab(.78,1.04,.03,.04,c.D,0,0,-.06,.008);t.slab(.74,1,.09,.02,W,.01,0,0,.005);t.slab(.78,1.04,.03,.04,c.C,0,0,.06,.008);for(let i=0;i<9;i++)t.tor(.065,.012,METAL,-.38,-.42+i*.105,0,PI/2);t.pic(.66,.92,.05,0,.077)}},
  memo:{flat:1,f(t,c){t.slab(.88,.88,.03,.03,c.D,0,0,-.11,.008);t.slab(.84,.84,.18,.015,W,0,0,0,.004);t.slab(.84,.84,.012,.02,c.L,0,0,.097,.003);t.box(.84,.12,.014,c.C,0,.36,.099);t.pic(.8,.7,0,-.06,.106)}},
  sticker:{flat:1,f(t,c){t.slab(.84,1.06,.025,.05,W,0,0,0,.004);t.pic(.8,.66,0,.14,.014);[c.C,c.L,c.D,PINK].forEach((m,i)=>t.cyl(.075,.075,.012,m,-.27+i*.18,-.29,.016,PI/2));[c.D,PINK,c.C].forEach((m,i)=>t.slab(.18,.09,.012,.04,m,-.23+i*.23,-.43,.016,.002));t.slab(.84,.06,.028,.02,c.C,0,.5,.002,.004)}},
  tape:{f(t,c){t.lathe('tape',[[.27,0],[.46,0],[.46,.34],[.27,.34],[.27,0]],c.C);t.lathe('tapei',[[.24,.005],[.275,.005],[.275,.335],[.24,.335],[.24,.005]],mat('#E9DFCF',{side:THREE.DoubleSide}));t.wrap(.46,.46,.32,.17,{th:2.2});t.round(.23,0,.17,0,{rx:-PI/2});t.cyl(.2,.2,.16,c.L,0,.085,0)}},
  card:{flat:1,f(t,c){t.slab(.76,1.08,.035,.05,CLEAR,0,0,0,.006);t.slab(.69,1.01,.037,.04,W,0,0,0,.004);t.box(.76,.05,.045,c.C,0,.53,0);t.pic(.67,.99,0,0,.02)}},
  poster:{flat:1,f(t,c){t.slab(.86,1.1,.018,.01,W,0,0,0,.002);[-1,1].forEach(s=>{t.cyl(.055,.055,.88,W,0,s*.56,.04,0,0,PI/2);[-1,1].forEach(q=>t.cyl(.057,.057,.03,c.C,q*.44,s*.56,.04,0,0,PI/2))});t.pic(.8,.98,0,0,.011,{r:.005})}},
  file:{flat:1,f(t,c){t.slab(.86,1.1,.02,.04,c.D,0,0,-.025,.004);t.slab(.8,1.02,.03,.01,W,.01,.02,0,.004);t.slab(.86,1.1,.018,.04,c.C,0,-.02,.026,.004);t.slab(.24,.1,.02,.03,c.D,.26,.56,-.025,.004);t.pic(.79,1,0,-.02,.037)}},
  pad:{flat:1,f(t,c){t.slab(1.16,.92,.05,.1,c.D,0,0,-.012,.015);t.slab(1.12,.88,.05,.09,c.L,0,0,.004,.01);t.pic(1.08,.84,0,0,.031)}},
  mat:{flat:1,f(t,c){t.slab(1.2,.82,.09,.14,c.C,0,0,0,.035);t.slab(1.04,.66,.1,.1,c.L,0,0,.004,.02);for(let i=0;i<9;i++)[-1,1].forEach(s=>t.cap(.018,.07,W,s*.63,-.32+i*.08,0,0,0,PI/2));t.pic(1.02,.64,0,0,.056)}},
  blanket:{flat:1,f(t,c){[c.C,c.L,c.C].forEach((m,i)=>t.slab(1.08,.8,.15,.09,m,0,0,-.15+i*.13,.07));t.cap(.07,.62,c.L,-.5,0,-.02);t.box(.1,.82,.46,c.D,.36,0,-.01);t.pic(.8,.72,-.11,0,.188)}},
  keycap:{flat:1,f(t,c){t.add(geo('kc',()=>{const g=new THREE.CylinderGeometry(.5,.68,.5,4,1);g.rotateY(PI/4);g.rotateX(PI/2);return g}),mat(c.hex,{flatShading:true,roughness:.45}));t.slab(.72,.72,.05,.1,c.L,0,0,.25,.02);t.pic(.69,.69,0,0,.277,{r:.06})}},
  lamp:{f(t,c){t.cyl(.36,.42,.14,c.D,0,.07,0);t.cyl(.06,.06,.16,GOLD,0,.2,0);t.cyl(.3,.42,.66,mat('#FFF1CF',{emissive:'#FFD98A',emissiveIntensity:.55}),0,.58,0);t.tor(.42,.02,c.C,0,.26,0,PI/2);t.tor(.3,.02,c.C,0,.91,0,PI/2);t.wrap(.32,.4,.48,.58,{th:1.9})}},
  tint:{k:.95,f(t,c){t.cyl(.2,.2,.5,mat(c.hex,{roughness:.15,transparent:true,opacity:.9}),0,.25,0);t.cyl(.13,.13,.42,c.D,0,.25,0);t.cyl(.21,.21,.04,GOLD,0,.52,0);t.cyl(.19,.2,.44,W,0,.76,0);t.wrap(.2,.2,.42,.25,{th:2.6})}},
  cosmetic:{f(t,c){t.cyl(.32,.32,.56,c.C,0,.28,0);t.cyl(.3,.32,.05,c.L,0,.58,0);t.cyl(.1,.1,.1,GOLD,0,.65,0);t.cyl(.13,.13,.1,W,0,.74,0);t.cap(.04,.16,W,0,.78,.1,PI/2);t.wrap(.32,.32,.5,.28,{th:2.6})}},
  /* ---- 상품명으로 고르는 모형 (여러 상품이 돌려 씀) ---- */
  scissors:{flat:1,f(t,c){[-1,1].forEach(s=>{const b=t.shape('blade',()=>{const p=new THREE.Shape();p.moveTo(-.06,-.05);p.lineTo(.06,-.05);p.lineTo(.05,.5);p.quadraticCurveTo(.02,.66,-.05,.7);p.closePath();return p},.04,METAL,s*.03,.02,s*.022,.008);b.rotation.z=s*.17;b.scale.x=s;const h=t.tor(.17,.055,c.C,s*.21,-.42,s*.01);h.scale.y=1.25;t.cap(.055,.18,c.C,s*.08,-.13,s*.01,0,0,s*.38)});t.cyl(.04,.04,.12,c.D,0,0,0,PI/2);t.cyl(.24,.24,.05,W,0,-.12,.08,PI/2);t.round(.225,0,-.12,.107)}},
  ruler:{flat:1,f(t,c){t.slab(1.5,.4,.05,.07,c.C,0,0,0,.012);t.slab(1.46,.13,.054,.03,W,0,.12,0,.004);for(let i=0;i<21;i++)t.box(.01,i%5?.05:.09,.004,DARK,-.7+i*.07,.17-(i%5?0:.02),.029);t.cyl(.29,.29,.06,W,.62,0,.01,PI/2);t.round(.275,.62,0,.043)}},
  stick:{k:.8,f(t,c){t.cyl(.19,.19,.72,c.C,0,.36,0);t.cyl(.205,.205,.05,c.D,0,.74,0);t.cyl(.19,.19,.3,W,0,.9,0);t.cyl(.2,.2,.08,c.D,0,.04,0);t.wrap(.19,.19,.6,.4,{th:2.6})}},
  board:{flat:1,f(t,c){t.slab(.9,1.2,.04,.07,CLEAR,0,0,0,.01);t.slab(.8,1.02,.02,.03,W,0,-.05,.012,.004);t.slab(.4,.13,.07,.05,METAL,0,.54,.03,.02);t.pic(.76,.96,0,-.05,.024)}},
  rack:{f(t,c){[-.24,0,.24].forEach((z,i)=>t.slab(.95,.7+(2-i)*.13-.1,.05,.08,[c.D,c.L,c.C][i],0,.3+(2-i)*.065,z,.015));t.box(.95,.06,.58,c.D,0,.03,0);t.pic(.84,.46,0,.32,.268)}},
  pot:{f(t,c){t.lathe('pot',[[0,0],[.34,0],[.36,.03],[.36,.74],[.32,.74],[.32,.06],[0,.06]],mat(c.hex,{side:THREE.DoubleSide,roughness:.45}));[[-.12,.05,.1,PINK],[.1,-.06,-.12,c.D],[.03,.12,.04,GOLD]].forEach(([x,z,r,m])=>t.cap(.035,.75,m,x,.6,z,0,0,r));t.wrap(.36,.36,.66,.37,{th:2.6})}},
  case:{flat:1,f(t,c){t.slab(1.25,.55,.36,.25,c.C,0,0,0,.15);t.slab(1.27,.57,.03,.26,c.D,0,0,0,.008);t.slab(.16,.05,.05,.02,METAL,0,-.27,0,.01);t.pic(.95,.42,0,0,.184)}},
  lens:{flat:1,f(t,c){t.slab(1,.6,.1,.28,c.L,0,0,-.05,.03);[-1,1].forEach(s=>{t.cyl(.24,.24,.12,s<0?c.C:c.D,s*.24,0,.04,PI/2);t.round(.21,s*.24,0,.102)})}},
  bin:{f(t,c){t.cyl(.38,.3,.86,c.C,0,.47,0);t.cyl(.4,.4,.07,c.D,0,.93,0);t.ball(.38,c.L,0,.95,0,1,.38,1);t.box(.2,.04,.14,METAL,0,.06,.36);t.wrap(.374,.31,.62,.48,{th:2.4})}},
  apron:{flat:1,f(t,c){t.shape('apron',()=>{const s=new THREE.Shape();s.moveTo(-.48,-.6);s.lineTo(.48,-.6);s.lineTo(.48,.02);s.quadraticCurveTo(.28,.08,.25,.5);s.lineTo(-.25,.5);s.quadraticCurveTo(-.28,.08,-.48,.02);s.closePath();return s},.06,c.C,0,0,0,.02);t.tube('apn',arc(.22,.3,0,.46),.022,c.D);[-1,1].forEach(s=>t.tube('aps'+s,[[s*.46,0,0],[s*.62,-.06,0],[s*.6,-.3,.02]],.02,c.D));t.slab(.6,.26,.03,.05,c.L,0,-.36,.035,.01);t.pic(.42,.46,0,.14,.032)}},
  hoodie:{flat:1,f(t,c){t.shape('shirt',shirt,.16,c.C,0,0,0,.06);const h=t.tor(.17,.085,c.D,0,.47,.03);h.scale.y=.8;t.box(.022,.86,.02,METAL,0,-.06,.082);[-1,1].forEach(s=>{t.cap(.012,.2,W,s*.09,.27,.095);t.slab(.2,.18,.03,.04,c.L,s*.19,-.33,.08,.01)});t.pic(.5,.42,0,-.02,.094)}},
  pants:{flat:1,f(t,c){t.shape('pants',()=>{const s=new THREE.Shape();s.moveTo(-.34,.55);s.lineTo(.34,.55);s.lineTo(.42,-.55);s.lineTo(.08,-.55);s.lineTo(0,.1);s.lineTo(-.08,-.55);s.lineTo(-.42,-.55);s.closePath();return s},.12,c.C,0,0,0,.045);t.box(.7,.08,.14,c.D,0,.52,0);t.pic(.56,.34,0,.27,.064)}},
  glass:{f(t,c){t.lathe('glass',[[0,0],[.29,0],[.31,.03],[.36,.88],[.335,.88],[.285,.08],[0,.08]],mat('#DCEFFA',{transparent:true,opacity:.45,roughness:.06,side:THREE.DoubleSide}));t.cyl(.315,.285,.5,mat(c.hex,{transparent:true,opacity:.55,roughness:.2}),0,.34,0);t.tor(.348,.013,W,0,.88,0,PI/2);t.wrap(.352,.322,.62,.46,{th:2.2})}},
  rinse:{f(t,c){t.lathe('rinse',[[0,0],[.29,0],[.32,.04],[.37,.76],[.38,.79],[.35,.79],[.3,.07],[0,.07]],mat(c.hex,{side:THREE.DoubleSide,roughness:.4}));t.tor(.365,.02,c.D,0,.79,0,PI/2);t.tor(.303,.018,c.L,0,.06,0,PI/2);t.wrap(.365,.328,.62,.43,{th:2.4})}},
  strawcup:{f(t,c){t.cyl(.34,.25,.86,mat(c.hex,{transparent:true,opacity:.75,roughness:.12}),0,.43,0);t.cyl(.36,.36,.06,c.D,0,.88,0);t.add(geo('sdome',()=>new THREE.SphereGeometry(.33,32,14,0,PI*2,0,PI/2)),CLEAR,0,.9,0).scale.y=.7;t.cap(.03,.8,c.D,.05,1.06,0,0,0,-.1);t.wrap(.33,.26,.7,.44,{th:2.5})}},
  coaster:{flat:1,f(t,c){t.cyl(.54,.54,.07,c.L,0,0,0,PI/2);t.tor(.53,.022,c.D,0,0,.03);t.round(.5,0,0,.042)}},
  chopsticks:{flat:1,f(t,c){t.slab(.5,1.3,.05,.05,W,-.2,0,-.02,.01);t.pic(.44,1.1,-.2,0,.008);[.2,.34].forEach((x,i)=>{t.cyl(.034,.018,1.4,mat('#D9B48C'),x,0,0,0,0,i?.03:-.02);t.cyl(.037,.034,.34,i?c.C:c.D,x+(i?-.016:.01),.54,0,0,0,i?.03:-.02)})}},
  clipstar:{flat:1,f(t,c){const star=()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.3:.56;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return s};t.shape('star',star,.16,c.C,0,0,0,.06);t.slab(.5,.12,.08,.05,METAL,0,.02,-.14,.02);t.cyl(.27,.27,.04,W,0,0,.075,PI/2);t.round(.255,0,0,.097)}},
  clipbow:{flat:1,f(t,c){[-1,1].forEach(s=>{const w=t.ball(.27,c.C,s*.34,.05,0,1.15,.85,.38);w.rotation.z=s*.25;t.ball(.13,c.L,s*.4,.06,.07,1.2,.8,.4);const k=t.slab(.17,.42,.06,.05,c.D,s*.17,-.3,-.03,.02);k.rotation.z=s*.35});t.slab(.7,.09,.06,.04,METAL,0,.02,-.13,.02);t.cyl(.26,.26,.07,W,0,.02,.09,PI/2);t.round(.245,0,.02,.127)}},
  claw:{flat:1,f(t,c){t.slab(.95,.46,.16,.22,c.C,0,.12,.04,.07);for(let i=0;i<6;i++){const x=-.375+i*.15;t.cap(.042,.26,c.C,x,-.2,.02,.25);t.cap(.036,.22,c.D,x+.07,-.16,-.14,-.25)}t.slab(.8,.34,.1,.15,c.D,0,.12,-.14,.04);t.cyl(.05,.05,.7,METAL,0,.26,-.05,0,0,PI/2);t.pic(.7,.36,0,.12,.124)}},
  eyemask:{flat:1,f(t,c){t.shape('emask',()=>{const s=new THREE.Shape();s.moveTo(0,.24);s.bezierCurveTo(.4,.34,.66,.24,.64,0);s.bezierCurveTo(.62,-.32,.2,-.36,.1,-.14);s.quadraticCurveTo(0,-.04,-.1,-.14);s.bezierCurveTo(-.2,-.36,-.62,-.32,-.64,0);s.bezierCurveTo(-.66,.24,-.4,.34,0,.24);return s},.13,c.C,0,0,0,.055);t.tube('emb',[[-.62,.03,-.03],[-.5,.4,-.1],[0,.56,-.12],[.5,.4,-.1],[.62,.03,-.03]],.028,c.D);t.pic(.74,.32,0,.05,.068)}},
  shoulder:{flat:1,f(t,c){t.slab(.92,.66,.26,.2,c.C,0,-.15,0,.09);t.slab(.94,.36,.06,.16,c.D,0,.02,.12,.025);t.cyl(.04,.04,.03,GOLD,0,-.13,.16,PI/2);t.tube('shs',[[-.42,.05,0],[-.42,.42,0],[-.2,.68,0],[.2,.68,0],[.42,.42,0],[.42,.05,0]],.03,c.D);[-1,1].forEach(s=>t.tor(.05,.014,GOLD,s*.42,.12,0));t.pic(.68,.5,0,-.12,.156)}},
  umbrella:{flat:1,f(t,c){t.cyl(.17,.07,1,c.C,0,.05,0);t.cyl(.03,.03,.16,METAL,0,.62,0);t.cyl(.03,.03,.22,METAL,0,-.54,0);for(let i=0;i<6;i++){const a=i/6*PI*2;t.cap(.02,.86,c.D,Math.cos(a)*.115,.05,Math.sin(a)*.115,Math.sin(a)*-.05,0,Math.cos(a)*-.05)}t.tor(.14,.025,c.L,0,.08,0,PI/2);t.tube('umh',[[0,-.6,0],[0,-.82,0],[.09,-.95,0],[.2,-.86,0]],.045,c.D);t.slab(.62,.46,.03,.05,W,0,.12,.17,.006);t.pic(.58,.42,0,.12,.188)}},
  cube:{f(t,c){t.slab(.8,.8,.8,.06,DARK,0,.4,0,.03);[-1,0,1].forEach(i=>[-1,0,1].forEach(j=>{const m=[c.C,c.L,c.D][(i+j+4)%3];t.box(.23,.02,.23,m,i*.255,.805,j*.255);[-1,1].forEach(s=>t.box(.02,.23,.23,[c.L,c.C,PINK][(i+j+4)%3],s*.402,.4+i*.255,j*.255))}));t.pic(.74,.74,0,.4,.404)}},
  bookmark:{flat:1,f(t,c){t.slab(.42,1.2,.035,.05,c.C,0,-.08,0,.008);t.tor(.045,.014,GOLD,0,.5,.01);t.tube('bmt',[[0,.52,.01],[.05,.64,.01],[-.02,.74,.01]],.014,c.D);t.cap(.035,.12,c.D,-.03,.82,.01);t.pic(.37,1.02,0,-.12,.02)}},
  bottle:{f(t,c){t.cyl(.32,.32,.66,c.C,0,.33,0);t.lathe('bsh',[[.32,.66],[.29,.74],[.15,.79],[.13,.8]],c.C);t.cyl(.14,.14,.1,W,0,.84,0);t.cyl(.045,.045,.14,W,0,.94,0);t.slab(.2,.08,.18,.03,W,0,1.03,.02,.02);t.cap(.032,.18,W,0,1.03,.17,PI/2);t.wrap(.32,.32,.56,.34,{th:2.6})}},
  toothbrush:{flat:1,f(t,c){t.slab(.13,1.05,.07,.06,c.C,.3,-.12,0,.025);t.slab(.075,.3,.05,.03,c.D,.3,.48,0,.015);t.slab(.14,.34,.05,.06,c.C,.3,.7,0,.015);for(let i=0;i<5;i++)t.box(.11,.045,.1,i%2?W:c.L,.3,.59+i*.056,.07);t.slab(.56,1.36,.03,.05,W,-.1,.15,-.05,.006);t.pic(.4,1.1,-.14,.15,-.032)}},
  mist:{f(t,c){t.slab(.42,.74,.3,.15,c.C,0,.37,0,.08);t.slab(.38,.42,.27,.13,CLEAR,0,.94,0,.06);t.slab(.32,.3,.2,.08,c.L,0,.9,0,.05);t.cyl(.07,.07,.04,W,0,.6,.15,PI/2);t.cyl(.035,.035,.045,METAL,0,.6,.155,PI/2);t.pic(.35,.42,0,.29,.154)}},
  tube:{f(t,c){t.cyl(.17,.17,.16,W,0,.08,0);t.add(geo('tubeb',()=>{const g=new THREE.CylinderGeometry(1,1,.86,32,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(p.getY(i)+.43)/.86;p.setX(i,p.getX(i)*(.2+.1*k));p.setZ(i,p.getZ(i)*(.2*(1-k)+.02))}g.computeVertexNormals();return g}),c.C,0,.59,0);t.box(.62,.08,.05,c.D,0,1.03,0);t.pic(.36,.58,0,.6,.165,{rx:-.2})}},
  compact:{flat:1,f(t,c){t.cyl(.44,.44,.1,c.C,0,-.06,0,PI/2);t.cyl(.45,.45,.03,GOLD,0,-.06,0,PI/2);t.ball(.44,c.L,0,-.06,.04,1,1,.16);t.round(.4,0,-.06,.115);ringTop(t,.4)}},
  roller:{flat:1,f(t,c){t.cyl(.2,.2,.72,W,0,.36,0,0,0,PI/2);[-1,1].forEach(s=>t.cyl(.21,.21,.04,c.D,s*.38,.36,0,0,0,PI/2));t.tube('rlh',[[.42,.36,0],[.48,.2,0],[.3,.06,0],[0,.04,0]],.03,c.D);t.cap(.09,.46,c.C,0,-.28,0);t.slab(.62,.62,.05,.12,c.L,0,-.24,.1,.015);t.pic(.57,.57,0,-.24,.128)}},
  nailclip:{flat:1,f(t,c){t.slab(.34,1.1,.05,.1,METAL,0,0,-.06,.015);const u=t.slab(.34,1.05,.05,.1,METAL,0,.02,.03,.015);u.rotation.x=.05;t.cyl(.04,.04,.24,METAL,0,.38,.02,PI/2);t.slab(.38,.9,.06,.14,c.C,0,-.08,.13,.02);t.tor(.06,.014,METAL,0,-.6,-.04);t.pic(.34,.8,0,-.08,.163)}},
  sleeve:{flat:1,f(t,c){t.slab(.52,1.05,.32,.12,c.C,0,-.1,0,.1);t.cyl(.15,.15,.18,W,0,.5,0);t.tube('slv',[[-.24,.36,0],[-.24,.72,0],[0,.92,0],[.24,.72,0],[.24,.36,0]],.03,c.D);t.slab(.1,.14,.06,.02,DARK,.24,.62,0,.01);t.pic(.45,.86,0,-.12,.164)}},
  charger:{flat:1,f(t,c){t.slab(.66,.66,.3,.14,c.C,-.28,-.05,0,.07);[-.09,.09].forEach(x=>t.box(.045,.2,.02,METAL,-.28+x,-.46,0));[0,1,2].forEach(i=>t.tor(.24+i*.045,.022,i%2?W:c.L,.42,.05,-.04+i*.02));t.tube('chw',[[-.28,.28,0],[-.2,.46,0],[.1,.44,0],[.3,.34,0]],.022,W);t.slab(.1,.16,.07,.03,W,.42,-.38,.02,.012);t.box(.05,.08,.03,METAL,.42,-.5,.02);t.pic(.56,.56,-.28,-.05,.154)}},
  bandaid:{flat:1,f(t,c){[[-.16,.2,-.03],[.12,-.24,0]].forEach(([x,y,z],i)=>{const m=i?c.C:c.L;t.slab(1.1,.36,.04,.17,m,x,y,z,.012);t.slab(.36,.32,.05,.03,c.D,x,y,z,.01);[-.4,.4].forEach(q=>[-.06,.06].forEach(w=>t.cyl(.015,.015,.045,W,x+q,y+w,z,PI/2)));t.pic(.9,.3,x,y,z+.027)})}},
  wand:{flat:1,f(t,c){t.cap(.045,1.05,W,0,-.3,0);t.cap(.08,.5,c.C,0,-.02,0);t.ball(.13,c.C,0,.36,0);[-1,1].forEach(s=>{t.cap(.075,.2,c.C,s*.14,.48,0,0,0,-s*.8);t.cap(.07,.14,c.L,s*.24,.63,0,0,0,s*.2)});t.cyl(.25,.25,.05,W,0,.06,.1,PI/2);t.round(.235,0,.06,.127)}},
  tree:{f(t,c){t.cyl(.09,.09,.16,mat('#B58A64'),0,.08,0);const G=mat('#8CC9A0');[[.44,.42,.34],[.35,.38,.6],[.25,.36,.85]].forEach(([r,h,y])=>t.cyl(.03,r,h,G,0,y,0));t.ball(.07,GOLD,0,1.08,0);[[.3,.26,.2],[-.28,.3,.18],[.2,.54,.17],[-.2,.56,.15],[.1,.82,.11]].forEach(([x,y,z],i)=>t.ball(.045,[PINK,c.C,GOLD][i%3],x,y,z));t.cyl(.27,.27,.05,W,0,.42,.38,PI/2);t.round(.25,0,.42,.407)}},
  idcard:{flat:1,f(t,c){t.slab(.7,.98,.07,.1,c.C,0,-.12,0,.02);t.slab(.62,.8,.076,.06,W,0,-.16,0,.006);t.slab(.24,.07,.08,.03,c.D,0,.3,0,.01);t.pic(.58,.76,0,-.16,.04);t.tor(.05,.016,METAL,0,.42,0);t.tube('idr',[[0,.44,0],[-.13,.6,0],[-.1,.8,0],[.1,.8,0],[.13,.6,0],[0,.44,0]],.022,c.D)}},
  cardbear:{flat:1,f(t,c){t.slab(.74,.94,.14,.16,c.C,0,-.1,0,.05);[-1,1].forEach(s=>{t.ball(.12,c.C,s*.25,.4,0,1,1.1,.6);t.ball(.065,c.L,s*.25,.41,.05,1,1.1,.4)});t.slab(.6,.76,.03,.07,c.D,0,-.12,.065,.008);t.pic(.56,.72,0,-.12,.084);t.tor(.06,.016,METAL,.36,.34,0)}},
  pendant:{flat:1,f(t,c){t.cyl(.42,.42,.05,CLEAR,0,0,0,PI/2);t.cyl(.38,.38,.056,W,0,0,0,PI/2);t.round(.37,0,0,.031);t.cyl(.06,.06,.05,CLEAR,0,.44,0,PI/2);ringTop(t,.42);t.ball(.06,c.C,0,-.5,.01);t.cap(.03,.12,c.D,0,-.63,.01)}},
  thermos:{f(t,c){t.cyl(.25,.25,.84,c.C,0,.42,0);t.cyl(.255,.255,.04,METAL,0,.03,0);t.cyl(.255,.255,.03,METAL,0,.85,0);t.cyl(.22,.25,.22,c.D,0,.97,0);t.tor(.1,.022,c.D,0,1.09,0,0,0,0,PI);t.wrap(.25,.25,.7,.45,{th:3})}},
  watch:{flat:1,f(t,c){t.slab(.3,1.5,.07,.12,c.C,0,0,-.04,.03);[-.44,-.52,-.6].forEach(y=>t.cyl(.02,.02,.075,DARK,0,y,-.038,PI/2));t.slab(.34,.06,.12,.02,c.D,0,.52,-.04,.012);t.cyl(.33,.33,.12,c.D,0,0,.02,PI/2);t.cyl(.3,.3,.03,W,0,0,.075,PI/2);t.round(.285,0,0,.093);t.cyl(.035,.035,.06,METAL,.35,0,.02,0,0,PI/2)}},
  clock:{f(t,c){t.cyl(.45,.45,.24,c.C,0,.54,0,PI/2);t.tor(.43,.035,c.D,0,.54,.12);t.cyl(.4,.4,.02,W,0,.54,.12,PI/2);t.round(.385,0,.54,.133);[-1,1].forEach(s=>{t.ball(.14,c.D,s*.26,1,0,1,.75,1);t.cap(.045,.16,c.D,s*.27,.1,0,0,0,s*.4)});t.cap(.03,.12,METAL,0,1.05,0)}},
  desklamp:{f(t,c){t.cyl(.36,.4,.1,c.C,0,.05,0);t.cyl(.03,.03,.6,W,-.26,.38,-.08,0,0,.12);t.cyl(.03,.03,.46,W,-.16,.8,-.04,0,0,-.75);t.ball(.045,c.D,-.3,.67,-.08);const s=t.add(geo('dls',()=>new THREE.CylinderGeometry(.1,.27,.28,32,1,true)),mat(c.hex,{side:THREE.DoubleSide}),.12,.93,.04);s.rotation.z=.3;t.ball(.1,mat('#FFF1CF',{emissive:'#FFD98A',emissiveIntensity:.8}),.15,.84,.04);t.cyl(.2,.2,.05,W,.1,.3,.12,PI/2);t.round(.19,.1,.3,.147)}},
  sneaker:{f(t,c){[-1,1].forEach(s=>{const x=s*.26,a=t.shape('snk',()=>rrShape(.4,1.05,.19),.12,W,x,.06,0,.03);a.rotation.x=-PI/2;t.ball(.2,c.C,x,.14,.27,.93,.85,1.25);t.slab(.36,.34,.56,.12,c.C,x,.26,-.2,.08);t.ball(.13,DARK,x,.43,-.24,1,.25,1.5);[0,1,2].forEach(i=>t.cap(.016,.16,W,x,.34-i*.045,.09+i*.07,0,0,PI/2));t.pic(.3,.24,x,.27,.35,{rx:-.95})})}},
  clog:{f(t,c){[-1,1].forEach(s=>{const x=s*.29,a=t.shape('sole',()=>rrShape(.46,1.04,.23),.14,c.D,x,.07,0,.03);a.rotation.x=-PI/2;t.ball(.27,c.C,x,.12,.18,.9,.95,1.2);[[-.12,.1],[.12,.1],[0,.02]].forEach(([q,z])=>t.cyl(.022,.022,.02,DARK,x+q,.37-Math.abs(q)*.3,z+.02));const b=t.tor(.21,.035,c.L,x,.2,-.12,PI/2,0,0,PI);b.rotation.z=PI;t.round(.17,x,.33,.33,{rx:-1.05})})}},
  furslipper:{f(t,c){[-1,1].forEach(s=>{const x=s*.3,o=t.shape('sole',()=>rrShape(.46,1.04,.23),.12,c.D,x,.06,0,.03);o.rotation.x=-PI/2;t.ball(.27,c.C,x,.12,.2,.95,.85,1.12);for(let i=0;i<9;i++){const a=PI*i/8;t.ball(.085,c.L,x+Math.cos(a)*.21,.15+Math.sin(a)*.15,-.06)}[-1,1].forEach(e=>t.ball(.08,c.C,x+e*.14,.34,.16,1,1.1,.6));t.round(.19,x,.345,.27,{rx:-1.22})})}},
  tablet:{flat:1,f(t,c){t.slab(.96,1.24,.08,.1,c.C,0,0,0,.025);t.box(.05,1.22,.09,c.D,-.46,0,0);t.cyl(.04,.04,.03,DARK,.38,.52,.04,PI/2);t.pic(.82,1,.02,-.05,.042)}},
  speaker:{f(t,c){t.slab(.8,.86,.42,.16,c.C,0,.47,0,.08);t.cyl(.27,.27,.03,DARK,0,.36,.21,PI/2);t.tor(.28,.025,METAL,0,.36,.22);t.round(.255,0,.36,.228);[-.18,0,.18].forEach(x=>t.cyl(.045,.045,.04,c.L,x,.76,.21,PI/2));t.tube('sph',arc(.24,.2,0,.86),.03,c.D);t.cap(.05,.42,c.D,.54,.3,.05);t.ball(.095,METAL,.54,.6,.05)}},
  mouse:{f(t,c){t.ball(.4,c.C,0,.03,0,.82,.62,1.25);t.box(.012,.02,.42,c.D,0,.25,.23,.33);t.cap(.03,.07,DARK,0,.245,.26,PI/2+.33);const b=t.cyl(.34,.34,.05,c.D,0,.02,0);b.scale.set(1,1,1.42);t.round(.24,0,.285,-.1,{rx:-PI/2-.12})}},
  table:{f(t,c){t.slab(1.3,.07,.86,.03,c.C,0,.56,0,.02);t.box(1.32,.03,.88,c.D,0,.525,0);[-1,1].forEach(s=>{[-1,1].forEach(z=>t.cyl(.028,.028,.54,METAL,s*.5,.26,z*.32));t.cyl(.028,.028,.64,METAL,s*.5,.02,0,PI/2)});t.pic(1.2,.76,0,.6,0,{rx:-PI/2})}},
  beanie:{f(t,c){t.add(geo('dome',()=>new THREE.SphereGeometry(.42,36,18,0,PI*2,0,PI/2)),c.C,0,.16,0).scale.set(1,1.1,1);t.tor(.4,.1,c.L,0,.14,0,PI/2);t.ball(.14,c.L,0,.68,0);[-1,1].forEach(s=>{t.ball(.13,c.C,s*.4,.02,0,.5,1.1,1);t.ball(.075,c.L,s*.42,-.16,0)});t.pic(.44,.32,0,.38,.4,{rx:-.4})}},
  gift:{f(t,c){box3(t,c,.92,.66,.72);t.pic(.8,.44,0,-.1,.364);t.pic(.88,.68,0,.367,0,{rx:-PI/2});return -.33}}
};
let _q;function qTex(){if(_q)return _q;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#8E79B8';g.font='800 100px Pretendard,sans-serif';g.textAlign='center';g.fillText('?',64,100);_q=new THREE.CanvasTexture(c);_q.colorSpace=THREE.SRGBColorSpace;return _q}

/* 카테고리 이름으로 모형 고르기 (직접 만든 카테고리도) */
const BY=[[/키링\s*인형|인형\s*키링/,'plushkey'],[/목베개/,'neck'],[/쿠션|방석|베개/,'cushion'],[/인형|봉제/,'plush'],[/스트랩|끈고리/,'strap'],[/키링|열쇠/,'key'],[/백팩|배낭|책가방/,'backpack'],[/필통/,'pencil'],[/파우치/,'pouch'],[/지갑/,'wallet'],[/에어팟|이어폰|버즈/,'airpod'],[/에코백|토트|가방|쇼퍼/,'tote'],
  [/잠옷|파자마|수면/,'pajama'],[/양말/,'socks'],[/모자|캡모자|볼캡/,'hat'],[/의류|옷|티셔츠|후드|맨투맨|상의/,'shirt'],[/슬리퍼|실내화|신발|크록스/,'slipper'],[/파일/,'file'],[/거치대|홀더$/,'holder'],[/그립톡|스마트톡/,'grip'],[/폰\s*케이스|^케이스$|휴대폰/,'phone'],[/카메라/,'camera'],[/전자|디지털|스피커|충전/,'digital'],
  [/텀블러|보틀|물병/,'tumbler'],[/머그|컵/,'mug'],[/접시|플레이트/,'plate'],[/그릇|식기|볼$/,'bowl'],[/수저|젓가락|포크|숟가락/,'spoon'],[/도시락/,'lunch'],[/랜덤/,'random'],[/수납|보관|정리함|서랍/,'chest'],[/피규어/,'figure'],[/스탠드|등신대/,'stand'],[/뱃지|배지/,'badge'],[/거울/,'mirror'],
  [/머리끈|곱창|헤어끈/,'scrunchie'],[/헤어밴드|머리띠/,'band'],[/핀|집게/,'clip'],[/목걸이/,'necklace'],[/팔찌/,'bracelet'],[/반지/,'ring'],[/펜|연필|샤프/,'pen'],[/노트|다이어리|수첩|공책/,'note'],[/메모/,'memo'],[/스티커|씰/,'sticker'],[/테이프/,'tape'],[/포스터/,'poster'],[/엽서|카드/,'card'],[/마우스|장패드/,'pad'],[/매트|러그/,'mat'],[/담요|블랭킷|수건|타월|이불/,'blanket'],[/키캡/,'keycap'],[/무드등|조명|램프|스탠드등/,'lamp'],[/틴트|립|글로스/,'tint'],[/화장품|크림|향수|로션|네일/,'cosmetic']];
const BYKEY={pholder:'card',key:'key',figure:'figure',phonecase:'phone',etc:'gift'},BYART={plush:'plush',bag:'tote',cosmetic:'cosmetic',clothes:'shirt',digital:'digital',blanket:'blanket',mat:'mat',keycap:'keycap',cup:'mug',badge:'badge',sticker:'sticker'};
export function modelType(kind){const K=SIM.KINDS[kind]||{};if(BYKEY[kind])return BYKEY[kind];const n=K.n||'',hit=BY.find(b=>b[0].test(n));return hit?hit[1]:BYART[K.art]||'gift'}

/* 상품명으로 모형 고르기: 같은 카테고리라도 품목에 맞는 모양. 위에서부터 먼저 맞는 것, ''이면 카테고리 모형을 씀 */
const NAME=[[/신분증|사원증/,'idcard'],[/인형\s*카드/,'cardbear'],[/카드\s*(케이스|홀더)/,'idcard'],[/파운데이션|팩트/,'compact'],[/펜던트/,'pendant'],[/(잠옷|인형).*(키링|집게)/,'plushkey'],[/목베개/,'neck'],[/낚[시싯]대/,'wand'],[/트리/,'tree'],[/아이패드|태블릿/,'tablet'],
  [/키링|스트랩|뱃지|배지|스티커|포스터|엽서|파우치|인형|쿠션|패드|매트|담요|키캡|피규어|스탠드|랜덤/,''],
  [/가위/,'scissors'],[/(^|\s)자$|눈금자|키재기/,'ruler'],[/고체풀|딱풀|립밤/,'stick'],[/아크릴\s*보드|클립보드/,'board'],[/서류\s*꽂이|북엔드|책꽂이/,'rack'],[/(펜|연필)\s*꽂이/,'pot'],[/책갈피|북마크/,'bookmark'],[/포스트잇|점착/,'memo'],
  [/렌즈/,'lens'],[/안경/,'case'],[/쓰레기통|휴지통/,'bin'],[/앞치마/,'apron'],[/양말/,'socks'],[/후드|집업|맨투맨/,'hoodie'],[/바지|팬츠/,'pants'],[/티셔츠/,'shirt'],[/비니|털모자/,'beanie'],[/안대/,'eyemask'],
  [/빨대\s*컵/,'strawcup'],[/유리컵|맥주|소주|글라스|와인/,'glass'],[/양치|스테인리스\s*컵|스텐\s*컵/,'rinse'],[/머그/,'mug'],[/보온|물통/,'thermos'],[/코스터|컵받침/,'coaster'],[/접시/,'plate'],[/밥공기|그릇|대접/,'bowl'],[/수저|숟가락|포크/,'spoon'],[/젓가락/,'chopsticks'],
  [/별\s*(집게|핀)/,'clipstar'],[/리본.*(핀|집게)/,'clipbow'],[/집게핀|(사이드|오벌)\s*집게/,'claw'],[/숄더|크로스|메신저/,'shoulder'],[/우산|양산/,'umbrella'],[/큐브/,'cube'],
  [/펌프|디스펜서/,'bottle'],[/칫솔/,'toothbrush'],[/나노\s*미스트|분무|손\s*선풍기/,'mist'],[/핸드\s*크림|풋\s*크림|선크림|치약|폼클렌징/,'tube'],[/돌돌이/,'roller'],[/손톱깎이/,'nailclip'],[/물병\s*(홀더|가방)|보틀\s*백/,'sleeve'],[/충전기|케이블/,'charger'],[/방수\s*밴드|반창고|대일밴드/,'bandaid'],
  [/알람|탁상\s*시계|벽시계/,'clock'],[/시계|워치/,'watch'],[/책상등|책상\s*조명/,'desklamp'],[/운동화|스니커즈/,'sneaker'],[/클로그|크록스/,'clog'],[/털\s*슬리퍼|털\s*실내화/,'furslipper'],[/스피커|노래방/,'speaker'],[/(무선|블루투스|게이밍)\s*마우스/,'mouse'],[/테이블|탁자/,'table']];
/* 이름으로 못 고르는 새 카테고리의 기본 모형 */
const BYKIND={stationery:'pen',watch:'watch',umbrella:'umbrella',table:'table',toy:'cube',bath:'rinse',sleep:'eyemask',shoes:'sneaker',electronics:'speaker',dish:'bowl'};
const nameHit=n=>{const h=n&&NAME.find(b=>b[0].test(n));return h&&h[1]};
export function typeOf(p){const k=nameHit(p.name)||BYKIND[p.kind]||modelType(p.kind);return k==='figure'?figType(p):k}

/* ---------- 피규어: 캐릭터 생김새 × 자세를 짝지어 만듦 (종류 이름은 fig|캐릭터|자세) ---------- */
const sub=(t,x,y,z,s=1,rx=0,ry=0,rz=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(s);t.g.add(g);return kit(g)};
const bow=(t,m,x,y,z,s=1,rz=0)=>{const b=sub(t,x,y,z,s,0,0,rz);[-1,1].forEach(q=>b.ball(.085,m,q*.085,0,0,1.05,.85,.55));b.ball(.04,m,0,0,.03)};
const horn=(t,m,x,y,z,a,h,rz)=>t.cyl(.012,a,h,m,x,y,z,0,0,rz);
/* b: 몸 색, w: 옷 색, head: 머리(중심이 원점) */
const hood=(t,m)=>{t.ball(.3,m,0,.01,-.03,1.12,1,.98);t.ball(.27,W,0,-.06,.1,1.04,.74,.78)};
const FIG={
  kitty:{b:'#FFFFFF',w:'#F7A9C4',g:'#BFE3D2',f(t){t.ball(.3,W,0,0,0,1.2,.94,.95);[-1,1].forEach(s=>{horn(t,W,s*.22,.25,0,.11,.2,-s*.4);[-.03,.03].forEach(y=>t.box(.12,.01,.01,EYE,s*.33,-.04+y*1.3,.15,0,s*.6,s*y*4))});t.ball(.03,mat('#F6CF4F'),0,-.06,.285,1.3,.9,.5);bow(t,mat('#EF7FA2'),.21,.24,.1,1.1,-.35)},ez:.27,ey:0,ex:.17},
  kuromi:{b:'#FFFFFF',w:'#7B68B8',g:'#C3B4EA',f(t){const P=mat('#6A58A6');hood(t,P);[-1,1].forEach(s=>{horn(t,P,s*.27,.33,-.03,.13,.36,-s*.45);t.ball(.04,P,s*.35,.5,-.03);bow(t,mat('#F3A6C6'),s*.24,.23,.09,.5,-s*.45)});t.ball(.055,mat('#F3A6C6'),0,.185,.245,1.1,.9,.45);[-1,1].forEach(s=>t.ball(.012,EYE,s*.022,.185,.272))},ez:.3,ey:-.05,ex:.12},
  melody:{b:'#FFFFFF',w:'#F6A8BE',g:'#F9CBDD',f(t){const P=mat('#F39DB6');hood(t,P);t.cap(.085,.24,P,-.17,.38,-.03,0,0,.15);t.cap(.085,.14,P,.17,.33,-.03,0,0,-.2);t.cap(.08,.13,P,.29,.36,.02,0,0,.55);bow(t,mat('#FFF3C4'),-.2,.22,.14,.8,.35);t.ball(.022,mat('#F6CF4F'),0,-.09,.312,1.2,.9,.5)},ez:.3,ey:-.05,ex:.13},
  cinna:{b:'#FFFFFF',w:'#A9D3F2',g:'#BEE3F8',f(t){t.ball(.3,W,0,0,0,1.16,.9,.95);[-1,1].forEach(s=>t.cap(.095,.32,W,s*.48,.1,-.02,0,0,PI/2+s*.22))},ez:.27,ey:-.02,ex:.15,eye:'#5AA7DD',ck:1},
  purin:{b:'#FBE08A',w:'#F2B441',g:'#F6E6A8',f(t){const P=mat('#FBE08A'),B=mat('#8A5636');t.ball(.3,P,0,0,0,1.16,.95,.95);[-1,1].forEach(s=>t.cap(.08,.16,P,s*.36,-.02,0,0,0,s*.4));t.ball(.19,B,0,.26,-.01,1.1,.38,1.1);t.ball(.025,B,0,.345,-.01);t.ball(.03,B,0,-.07,.285,1.3,.85,.5)},ez:.27,ey:0,ex:.14},
  pocha:{b:'#FFFFFF',w:'#9CCBEF',g:'#BDEBD9',f(t){const K=mat('#3E4148');t.ball(.3,W,0,0,0,1.05,1.02,.95);t.cap(.075,.2,K,-.32,.13,0,0,0,-.75);t.cap(.075,.2,K,.33,.08,0,0,0,.45);t.ball(.04,K,0,-.05,.29,1.3,.9,.6)},ez:.275,ey:.03,ex:.12},
  chii:{b:'#FFFFFF',w:'#F7C6D4',g:'#FBDDE6',f(t){t.ball(.3,W,0,0,0,1.15,.95,.95);[-1,1].forEach(s=>t.ball(.08,W,s*.23,.25,0,1,1,.7))},ez:.27,ey:0,ex:.13,ck:1},
  hachi:{b:'#FFFFFF',w:'#A9C8EE',g:'#C9DDF6',f(t){const B=mat('#7FA6D9');t.ball(.3,W,0,-.01,.015,1.15,.95,.95);t.ball(.3,B,0,.035,-.035,1.16,.95,.93);[-1,1].forEach(s=>horn(t,B,s*.22,.27,-.03,.1,.2,-s*.35))},ez:.285,ey:-.01,ex:.13,ck:1},
  usagi:{b:'#FBE7A6',w:'#F6B7C4',g:'#FDF0C8',f(t){const Y=mat('#FBE7A6');t.ball(.3,Y,0,0,0,1.12,.95,.95);[-1,1].forEach(s=>{t.cap(.065,.28,Y,s*.13,.4,-.02,0,0,-s*.1);t.cap(.03,.2,PINK,s*.13,.4,.035,0,0,-s*.1)})},ez:.27,ey:0,ex:.13,ck:1},
  bear:{f(t,c){t.ball(.3,c.L,0,0,0,1.14,.95,.95);[-1,1].forEach(s=>{t.ball(.1,c.L,s*.25,.24,0,1,1,.7);t.ball(.06,c.C,s*.25,.24,.05,1,1,.5)});t.ball(.09,W,0,-.08,.24,1.2,.85,.6);t.ball(.028,EYE,0,-.05,.298)},ez:.27,ey:.02,ex:.13},
  bunny:{f(t,c){t.ball(.3,W,0,0,0,1.12,.95,.95);[-1,1].forEach(s=>{t.cap(.07,.24,W,s*.14,.38,-.02,0,0,-s*.12);t.cap(.032,.17,c.C,s*.14,.38,.04,0,0,-s*.12)});t.ball(.02,PINK,0,-.05,.285)},ez:.27,ey:0,ex:.13,ck:1},
  cat:{f(t,c){t.ball(.3,c.L,0,0,0,1.18,.92,.95);[-1,1].forEach(s=>horn(t,c.L,s*.22,.25,0,.11,.22,-s*.35));t.ball(.02,PINK,0,-.05,.285);bow(t,c.D,0,-.29,.17,.7)},ez:.27,ey:0,ex:.14}};
const FCH=[[/헬로\s*키티|키티/,'kitty'],[/쿠로미/,'kuromi'],[/마이\s*멜로디|멜로디|마멜/,'melody'],[/시나모롤|시나모/,'cinna'],[/폼폼푸린|푸린/,'purin'],[/포차코/,'pocha'],[/하치와레/,'hachi'],[/우사기/,'usagi'],[/치이카와/,'chii']];
/* 몸 하나: arm 팔 각도, sit 앉기, coat 우비 */
function toy(t,ch,c,o={}){const F=FIG[ch],B=F.b?mat(F.b):c.L,Q=F.w?mat(F.w):c.C,a=o.arm||[.6,.6];
  if(o.coat){t.cyl(.15,.27,.34,Q,0,.3,0);t.tor(.265,.016,W,0,.135,0,PI/2);[.36,.25].forEach((y,i)=>t.ball(.022,W,0,y,.19+i*.045));bow(t,W,0,.43,.17,.55)}else{t.ball(.2,B,0,.28,0,1,1.05,.9);t.ball(.205,Q,0,.33,0,1.02,.78,.94)}
  [-1,1].forEach((s,i)=>{const r=a[i],l=t.cap(.058,.13,o.coat?Q:B,s*(.2+Math.sin(r)*.07),.4-Math.cos(r)*.07,.04,0,0,s*r);if(o.coat)t.ball(.056,B,s*(.2+Math.sin(r)*.18),.4-Math.cos(r)*.18,.04);
    if(o.sit)t.cap(.075,.12,B,s*.13,.14,.2,PI/2-.15);else t.cap(.075,.05,B,s*.1,.1,.02)});
  const h=sub(t,0,.74,0,1.06,0,0,o.tilt||0);F.f(h,c);const E=F.eye?mat(F.eye,{roughness:.3}):EYE;
  [-1,1].forEach(s=>{h.ball(.034,E,s*F.ex,F.ey,F.ez,1,1.45,.5);h.ball(.011,W,s*F.ex+.01,F.ey+.02,F.ez+.017);if(F.ck||ch==='melody'||ch==='kitty')h.ball(.032,PINK,s*(F.ex+.08),F.ey-.075,F.ez-.03,1.25,.75,.5)})}
const glow=F=>mat(F.g||'#CFE8F6',{transparent:true,opacity:.6,roughness:.1,emissive:F.g||'#CFE8F6',emissiveIntensity:.25});
/* 받침 앞 작은 사진 표 */
const tag=(t,x,y,z,r=.13)=>{t.cyl(r+.02,r+.02,.03,W,x,y,z,PI/2);t.round(r,x,y,z+.018)};
const POSE={
  rain(t,c,ch){t.cyl(.5,.52,.07,mat('#C9D2DC'),0,.035,0);t.ball(.4,mat('#9CCDEB',{roughness:.08}),.03,.07,.06,1,.05,.85);
    if(ch==='kuromi'||ch==='pocha'){const m=mat(ch==='pocha'?'#F6D365':'#8E7CC8');toy(sub(t,-.06,.06,0),ch,c,{coat:1,arm:[.7,.5],tilt:.06});const u=sub(t,.37,.33,.1,1,0,0,.12);u.cyl(.075,.012,.34,m,0,0,0);u.cap(.014,.4,W,0,.1,0);u.tor(.04,.014,W,.04,.32,0,0,0,0,PI)}
    else{toy(sub(t,.02,.06,0),ch,c,{coat:1,arm:[2.3,.7],tilt:-.06});const u=sub(t,-.3,.72,.06,1,0,0,.1),m=ch==='melody'?W:c.C;u.cap(.016,.82,mat('#8CCB86'),0,.12,0);for(let i=0;i<8;i++){const a=i/8*PI*2;u.ball(.17,i%2?m:c.L,Math.cos(a)*.25,.6,Math.sin(a)*.25,1.1,.28,1.1)}u.ball(.16,ch==='melody'?mat('#F6CF4F'):m,0,.63,0,1,.45,1)}
    tag(t,.3,.15,.42,.12)},
  nature(t,c,ch){const G=glow(FIG[ch]);[[-.25,.1,0,.2],[.22,.1,.05,.21],[0,.13,-.12,.24],[-.02,.08,.2,.18]].forEach(a=>t.ball(a[3],W,a[0],a[1],a[2],1.1,.65,1));
    t.tube('fig-swirl',[[.12,.1,-.1],[.4,.32,-.2],[.2,.62,-.36],[-.3,.8,-.36],[-.55,1.15,-.25],[-.38,1.55,-.12],[-.05,1.6,0],[.02,1.46,.02]],.075,G);t.ball(.035,GOLD,.02,1.41,.02);
    toy(sub(t,0,.28,.06,.92,0,0,ch==='purin'?-.15:.06),ch,c,{sit:ch!=='pocha',arm:ch==='cinna'?[1.5,1.5]:[.35,.35]});
    if(ch==='kitty'||ch==='purin'){const m=mat(ch==='kitty'?'#E9695F':'#F0A63A');t.cyl(.11,.085,.17,m,0,.53,.3);t.tor(.1,.012,W,0,.62,.3)}
    else if(ch==='kuromi'){t.cap(.022,.7,mat('#A9764B'),0,.4,.1,0,0,PI/2-.12);t.ball(.11,mat('#F6D365'),.42,.36,.1,1.4,.9,.9)}
    else if(ch==='pocha')t.cyl(.3,.3,.045,mat('#F6E27A'),0,.3,.08);
    tag(t,-.02,.13,.36,.12)},
  surf(t,c,ch){const S=mat('#8FD0EC',{roughness:.15});t.cyl(.46,.5,.08,S,0,.04,0);[[-.3,.13,.05],[0,.17,-.05],[.27,.12,.02]].forEach(([x,y,z])=>t.ball(.17,S,x,y,z,1.1,.9,1));[-.36,-.1,.2].forEach((x,i)=>t.ball(.05,W,x,.27-i*.02,.12));
    const b=sub(t,0,.33,0,1,0,.25,.13);b.ball(.52,mat('#F9B9CB'),0,0,0,1.15,.07,.45);b.ball(.52,W,0,.012,0,.95,.062,.3);toy(sub(b,0,-.02,-.02),ch,c,{sit:1,arm:[.9,1.3]});tag(t,.02,.16,.42,.13)},
  stand(t,c,ch){t.cyl(.42,.45,.13,c.C,0,.065,0);t.cyl(.43,.43,.025,c.D,0,.135,0);toy(sub(t,0,.13,0),ch,c,{arm:[.5,2.5],tilt:.08});tag(t,0,.14,.43,.13)},
  sit(t,c,ch){t.ball(.42,c.C,0,.13,0,1.15,.34,1);t.tor(.46,.022,c.D,0,.13,0,PI/2);[-1,1].forEach(s=>t.ball(.045,GOLD,s*.49,.13,0));toy(sub(t,0,.17,0),ch,c,{sit:1,arm:[.4,.4],tilt:-.07});t.ball(.1,PINK,-.05,.47,.24,.8,.8,.5);t.ball(.1,PINK,.05,.47,.24,.8,.8,.5);tag(t,.32,.17,.38,.12)},
  cheer(t,c,ch){t.shape('fstar',()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.34:.58,a=i/10*PI*2-PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return s},.13,c.C,0,.065,0,.03).rotation.x=PI/2;toy(sub(t,0,.12,0),ch,c,{arm:[2.6,2.6]});tag(t,0,.17,.4,.13)},
  dome(t,c,ch){t.cyl(.5,.54,.14,c.D,0,.07,0);t.tor(.49,.025,GOLD,0,.14,0,PI/2);toy(sub(t,0,.14,0,/kuromi|melody|usagi|bunny/.test(ch)?.6:.7),ch,c,{arm:[.8,.8],tilt:.06});t.add(geo('fdome',()=>new THREE.SphereGeometry(.47,36,20,0,PI*2,0,PI/2)),mat('#EAF4FB',{transparent:true,opacity:.22,roughness:.05,depthWrite:false}),0,.52,0);t.add(geo('fdome2',()=>new THREE.CylinderGeometry(.47,.47,.38,36,1,true)),mat('#EAF4FB',{transparent:true,opacity:.22,roughness:.05,depthWrite:false}),0,.33,0);[[-.3,.15],[.3,.1],[-.2,-.25]].forEach(([x,z],i)=>t.ball(.05,i%2?PINK:W,x,.18,z));tag(t,0,.15,.53,.13)}};
const FK=.62;/* 피규어는 다른 상품 옆에서 튀지 않게 작게 */
Object.keys(FIG).forEach(ch=>Object.keys(POSE).forEach(ps=>{M['fig|'+ch+'|'+ps]={k:FK,f(t,c){POSE[ps](t,c,ch)}}}));
const hash=s=>{let h=7;for(const x of String(s||''))h=(h*31+x.charCodeAt(0))>>>0;return h};
function figType(p){const n=(p.name||'')+' '+(p.char||''),h=hash(p.id||p.name),a=FCH.find(b=>b[0].test(p.name||''))||FCH.find(b=>b[0].test(p.char||'')),ch=a?a[1]:['bear','bunny','cat'][h%3];
  const ps=/비\s*오는|우비|우산|레인/.test(n)?'rain':/정령|발광|자연|요정/.test(n)?'nature':/휴일|서핑|바다|여름|해변/.test(n)?'surf':/스노우볼|돔|유리/.test(n)?'dome':['stand','sit','cheer','dome'][(h>>>3)%4];return 'fig|'+ch+'|'+ps}

/* ---------- 사진 ---------- */
const texCache={};
export function photoTex(p,cb){const key=p.id+'|'+(SM.PH[p.id]||'');if(texCache[key])return cb(texCache[key]);
  const done=img=>{const t=new THREE.Texture(img);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.anisotropy=4;t.userData={a:img.width/img.height};texCache[key]=t;cb(t)};
  if(SM.PH[p.id])return urlImg(SM.PH[p.id],done);
  const b=SM.bead(p.bead)||{color:'#ccc'},svg=(s=>/xmlns=/.test(s)?s:s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))(SM.art(p)).replace(/<svg([^>]*?)\swidth="[^"]*"/,'<svg$1').replace(/(<[^>]*? fill="[^"]*")([^>]*?) fill="[^"]*"/g,'$1$2')/* fill이 두 번 적힌 그림도 읽히게 */.replace('<svg ','<svg width="256" height="256" ');
  const base=()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle=SM.tint(b.color,.2);g.fillRect(0,0,256,256);return [cv,g]};
  const im=new Image();im.onload=()=>{const [cv,g]=base();g.drawImage(im,28,28,200,200);done(cv)};im.onerror=()=>done(base()[0]);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
function urlImg(u,done){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>done(im);im.src=u}
export function urlTex(u,cb){if(texCache[u])return cb(texCache[u]);urlImg(u,img=>{const t=new THREE.Texture(img);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.anisotropy=4;t.userData={a:img.width/img.height};texCache[u]=t;cb(t)})}

/* ---------- 상품 하나 만들기 ----------
   up:true면 세운 채로(미리보기), 아니면 상자에 담을 자세. userData.D = 실제 가로·세로·높이 */
export function makeModel(p,o={}){const type=typeOf(p),T=M[type],b=SM.bead(p.bead)||{color:'#cccccc'},hex=mix(b.color,'#ffffff',.3);
  const c={hex,C:mat(hex),L:mat(mix(b.color,'#ffffff',.68)),D:mat(mix(mix(b.color,'#ffffff',.12),'#4A4654',.14))};
  const g=new THREE.Group(),pose=new THREE.Group(),raw=new THREE.Group(),t=kit(raw);g.add(pose);pose.add(raw);T.f(t,c);
  if(T.flat&&!o.up)raw.rotation.x=-PI/2;pose.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(pose),s=bb.getSize(new THREE.Vector3()),q=bb.getCenter(new THREE.Vector3());
  let k=(SIZE[p.size]||1.2)*(T.k||1)/Math.max(s.x,s.z,s.y);if(!o.up)k=Math.min(k,1.35/s.y);raw.position.set(-q.x,-bb.min.y,-q.z);pose.scale.setScalar(k);
  g.userData={p,type,D:{w:s.x*k,d:s.z*k,h:s.y*k}};
  if(o.bare)return g;const put=tx=>{t.spots.forEach(sp=>{const m=patch(sp,tx);m.userData.item=g;raw.add(m)});o.ready&&o.ready()};if(o.url)urlTex(o.url,put);else photoTex(p,put);
  g.traverse(x=>{x.userData.item=g});return g}
/* 상자에 놓였을 때의 가로·세로·높이 (상자 크기를 고를 때 씀) */
const DIM={};export function dimsOf(p){const k=typeOf(p)+'|'+(p.size||'');return DIM[k]||(DIM[k]=makeModel(p,{bare:1}).userData.D)}
export const MODELS=M;
