/* 상품 3D 모형: 카테고리마다 한 가지 디자인을 함께 쓰고, 앞면에 상품 사진을 붙임.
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
  const t={spots:[],add,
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
  figure:{f(t,c){t.cyl(.46,.5,.34,c.C,0,.17,0);t.cyl(.47,.47,.03,c.D,0,.345,0);t.cyl(.15,.2,.24,c.L,0,.5,0);t.ball(.24,mat('#FBE6D6'),0,.8,.01,1.05,.95,.95);t.ball(.255,c.D,0,.85,-.04,1.05,.9,.95);[-1,1].forEach(s=>{t.ball(.09,c.D,s*.22,1,-.04);t.ball(.055,mat('#FBE6D6'),s*.2,.55,.04,.8,1.5,.8).rotation.z=s*.6;t.ball(.03,EYE,s*.09,.77,.222,1,1.4,.5);t.ball(.035,PINK,s*.14,.71,.2,1.2,.7,.4)});t.wrap(.46,.5,.32,.17,{th:1.9})}},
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
export function makeModel(p,o={}){const type=modelType(p.kind),T=M[type],b=SM.bead(p.bead)||{color:'#cccccc'},hex=mix(b.color,'#ffffff',.3);
  const c={hex,C:mat(hex),L:mat(mix(b.color,'#ffffff',.68)),D:mat(mix(mix(b.color,'#ffffff',.12),'#4A4654',.14))};
  const g=new THREE.Group(),pose=new THREE.Group(),raw=new THREE.Group(),t=kit(raw);g.add(pose);pose.add(raw);T.f(t,c);
  if(T.flat&&!o.up)raw.rotation.x=-PI/2;pose.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(pose),s=bb.getSize(new THREE.Vector3()),q=bb.getCenter(new THREE.Vector3());
  let k=(SIZE[p.size]||1.2)*(T.k||1)/Math.max(s.x,s.z,s.y);if(!o.up)k=Math.min(k,1.35/s.y);raw.position.set(-q.x,-bb.min.y,-q.z);pose.scale.setScalar(k);
  g.userData={p,type,D:{w:s.x*k,d:s.z*k,h:s.y*k}};
  if(o.bare)return g;const put=tx=>{t.spots.forEach(sp=>{const m=patch(sp,tx);m.userData.item=g;raw.add(m)});o.ready&&o.ready()};if(o.url)urlTex(o.url,put);else photoTex(p,put);
  g.traverse(x=>{x.userData.item=g});return g}
/* 상자에 놓였을 때의 가로·세로·높이 (상자 크기를 고를 때 씀) */
const DIM={};export function dimsOf(p){const k=modelType(p.kind)+'|'+(p.size||'');return DIM[k]||(DIM[k]=makeModel(p,{bare:1}).userData.D)}
export const MODELS=M;
