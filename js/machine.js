/* 가챠 기계: 유리 구 안의 구슬 물리와 배출 연출 */
(function(){
'use strict';
var SM=window.SM,rnd=SM.rnd,cv=SM.$('#globe'),cx=cv.getContext('2d'),W=560,C={x:280,y:290},R=258,balls=[],mix=0,jet=0;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function shade(h,p){var n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255].map(function(v){return Math.max(0,Math.min(255,Math.round(v+(p<0?v:255-v)*p)))});return 'rgb('+c+')'}
function add(col,bonus){var r=bonus?22:23+rnd()*3,a=rnd()*Math.PI*2,d=rnd()*(R-80);balls.push({x:C.x+Math.cos(a)*d*.7,y:C.y+70+Math.abs(Math.sin(a))*d*.5,vx:(rnd()-.5)*2,vy:0,r:r,c:col,bonus:!!bonus,rot:rnd()*6})}
SM.M={
  fill:function(list,bonusProb){balls=[];var tot=list.reduce(function(a,b){return a+b.w},0)||1,N=58;
    list.forEach(function(x){var n=Math.max(1,Math.round(x.w/tot*N));for(var i=0;i<n;i++)add(x.c)});
    if(bonusProb>0){for(var j=0;j<Math.max(2,Math.round(bonusProb/100*N));j++)add('#ffffff',true)}
    for(var k=0;k<120;k++)step()},
  mix:function(frames){mix=reduce?0:frames;jet=frames},
  out:function(color,bonus){/* 해당 구슬을 바닥 배출구로 끌어내린 뒤 빼냄 */
    return new Promise(function(res){var b=null;for(var i=0;i<balls.length;i++){var z=balls[i];if(!z.leave&&z.bonus===!!bonus&&(bonus||z.c===color)){if(!b||z.y>b.y)b=z}}
      if(!b){b={x:C.x,y:C.y,r:23,c:color,bonus:!!bonus,vx:0,vy:0,rot:0};balls.push(b)}
      if(reduce){balls.splice(balls.indexOf(b),1);return res()}
      b.leave=0;b.sx=b.x;b.sy=b.y;b.done=res})}
};

function step(){
  var g=.36;
  balls.forEach(function(b){
    if(b.leave!=null){b.leave+=1/26;var t=Math.min(1,b.leave),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;b.x=b.sx+(C.x-b.sx)*e;b.y=b.sy+(C.y+R-b.r-6-b.sy)*e;if(t>=1){b.gone=1;b.done&&b.done()}return}
    if(mix>0){var dx=b.x-C.x;if(b.y>C.y+R*.35&&Math.abs(dx)<R*.6)b.vy-=1.1+rnd()*1.4;b.vx+=(rnd()-.5)*1.6+(b.y<C.y?-dx:dx)*.0009*(b.y>C.y?-1:1)*6;b.vy+=(rnd()-.5)*.8}
    b.vy+=g;b.vx*=.993;b.vy*=.993;b.x+=b.vx;b.y+=b.vy;b.rot+=b.vx*.02;
    var dx2=b.x-C.x,dy=b.y-C.y,d=Math.sqrt(dx2*dx2+dy*dy),lim=R-14-b.r;
    if(d>lim){var nx=dx2/d,ny=dy/d;b.x=C.x+nx*lim;b.y=C.y+ny*lim;var vn=b.vx*nx+b.vy*ny;if(vn>0){b.vx-=1.55*vn*nx;b.vy-=1.55*vn*ny}}
  });
  balls=balls.filter(function(b){return !b.gone});
  for(var i=0;i<balls.length;i++)for(var j=i+1;j<balls.length;j++){var a=balls[i],b=balls[j];if(a.leave!=null||b.leave!=null)continue;var dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r,d2=dx*dx+dy*dy;
    if(d2<m*m&&d2>0){var d=Math.sqrt(d2),nx=dx/d,ny=dy/d,o=(m-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;var rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){var k=-.88*rv*.5;a.vx-=k*nx;a.vy-=k*ny;b.vx+=k*nx;b.vy+=k*ny}}}
  if(mix>0)mix--;
}

function ball(b){
  var x=b.x,y=b.y,r=b.r;
  cx.save();cx.beginPath();cx.ellipse(x+2,y+r*.9,r*.8,r*.22,0,0,7);cx.fillStyle='rgba(40,50,60,.10)';cx.fill();cx.restore();
  var g=cx.createRadialGradient(x-r*.38,y-r*.42,r*.08,x,y,r*1.05);
  if(b.bonus){g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#F3F7FB');g.addColorStop(.7,'#DCD2EF');g.addColorStop(1,'#A8C9C0')}
  else{g.addColorStop(0,'#fff');g.addColorStop(.22,shade(b.c,.18));g.addColorStop(.75,b.c);g.addColorStop(1,shade(b.c,-.32))}
  cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=g;cx.fill();
  /* 캡슐 이음매 */
  cx.save();cx.beginPath();cx.arc(x,y,r,0,7);cx.clip();cx.translate(x,y);cx.rotate(b.rot);
  cx.strokeStyle=b.bonus?'rgba(150,130,190,.45)':'rgba(255,255,255,.38)';cx.lineWidth=1.4;cx.beginPath();cx.ellipse(0,0,r,r*.32,0,0,Math.PI);cx.stroke();
  if(b.bonus){cx.rotate(-b.rot);cx.fillStyle='#8E78B8';cx.font='700 13px Pretendard, sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('+1',0,1)}
  cx.restore();
  cx.beginPath();cx.ellipse(x-r*.36,y-r*.46,r*.32,r*.18,-.6,0,7);cx.fillStyle='rgba(255,255,255,.75)';cx.fill();
}

function draw(){
  cx.clearRect(0,0,W,W);
  /* 유리 뒷면 */
  var g=cx.createRadialGradient(C.x-70,C.y-90,30,C.x,C.y,R);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.75,'rgba(232,242,240,.32)');g.addColorStop(1,'rgba(190,214,210,.5)');
  cx.beginPath();cx.arc(C.x,C.y,R,0,7);cx.fillStyle=g;cx.fill();
  /* 바닥 그림자 */
  var sh=cx.createRadialGradient(C.x,C.y+R-20,10,C.x,C.y+R-20,R*.8);sh.addColorStop(0,'rgba(60,80,90,.16)');sh.addColorStop(1,'rgba(60,80,90,0)');
  cx.save();cx.beginPath();cx.arc(C.x,C.y,R-4,0,7);cx.clip();cx.fillStyle=sh;cx.fillRect(0,0,W,W);
  balls.slice().sort(function(a,b){return a.y-b.y}).forEach(ball);
  /* 가장자리 굴절 */
  var f=cx.createRadialGradient(C.x,C.y,R*.72,C.x,C.y,R);f.addColorStop(0,'rgba(255,255,255,0)');f.addColorStop(.85,'rgba(255,255,255,.18)');f.addColorStop(1,'rgba(255,255,255,.5)');
  cx.fillStyle=f;cx.fillRect(0,0,W,W);
  /* 아래쪽 민트 반사 */
  cx.beginPath();cx.arc(C.x,C.y,R-10,Math.PI*.2,Math.PI*.8);cx.strokeStyle='rgba(168,220,203,.55)';cx.lineWidth=10;cx.stroke();
  cx.restore();
  /* 테두리와 반사광 */
  cx.beginPath();cx.arc(C.x,C.y,R,0,7);cx.strokeStyle='rgba(150,170,175,.55)';cx.lineWidth=2.5;cx.stroke();
  cx.lineCap='round';
  cx.beginPath();cx.arc(C.x,C.y,R-24,Math.PI*1.06,Math.PI*1.4);cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=16;cx.stroke();
  cx.beginPath();cx.arc(C.x,C.y,R-24,Math.PI*1.46,Math.PI*1.53);cx.lineWidth=9;cx.stroke();
  cx.beginPath();cx.arc(C.x,C.y,R-18,Math.PI*.05,Math.PI*.2);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=6;cx.stroke();
  /* 꼭대기 라일락 뚜껑 */
  var lg=cx.createLinearGradient(C.x-64,0,C.x+64,0);lg.addColorStop(0,'#9580BD');lg.addColorStop(.35,'#CDBDE8');lg.addColorStop(.6,'#B7A2D8');lg.addColorStop(1,'#8E78B8');
  cx.beginPath();cx.moveTo(C.x-62,C.y-R+12);cx.quadraticCurveTo(C.x-60,C.y-R-20,C.x,C.y-R-22);cx.quadraticCurveTo(C.x+60,C.y-R-20,C.x+62,C.y-R+12);cx.closePath();cx.fillStyle=lg;cx.fill();
  cx.beginPath();cx.ellipse(C.x,C.y-R+12,62,7,0,0,7);cx.fillStyle='#8571AE';cx.fill();
  cx.beginPath();cx.ellipse(C.x-18,C.y-R-10,22,4,0,0,7);cx.fillStyle='rgba(255,255,255,.45)';cx.fill();
}
var last=0;function loop(t){if(t-last>15){step();draw();last=t}requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();
