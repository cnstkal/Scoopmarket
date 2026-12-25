/* 포장: 서랍에서 상품을 집어 택배 상자에 담는 작업대 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,$$=SM.$$,esc=SM.esc,S=function(){return SM.S};
var W={s:17,m:21,l:27,xl:33},STEPS=['상자 안 최종 확인','완충재 넣기','뚜껑 닫기','테이프로 밀봉','배송 라벨 붙이기','포장 완료'];
var openD={};
function cur(){return SM.order($('#packOrder').value)}
function P(o){return o.packing=o.packing||{placed:[],step:0,fill:0,flaps:0,tape:0,label:0,done:false}}
function need(o){var m={};o.results.forEach(function(r){r&&r.items.forEach(function(x){var k=x.pid;m[k]=m[k]||{pid:k,name:x.name,bead:x.bead,kind:x.kind,size:x.size,n:0};m[k].n+=x.qty})});return m}
function placedCount(o){var c={};P(o).placed.forEach(function(u){c[u.pid]=(c[u.pid]||0)+1});return c}
SM.packUnits=function(o){var n=need(o),t=0;Object.keys(n).forEach(function(k){t+=n[k].n});var pc=placedCount(o),g=0;Object.keys(n).forEach(function(k){g+=Math.min(n[k].n,pc[k]||0)});return {need:t,got:g}};
function info(u){return SM.prod(u.pid)||{id:u.pid,name:u.name,bead:u.bead,kind:u.kind,size:u.size}}
function pic(p){return SM.PH[p.id]?'<img src="'+SM.PH[p.id]+'" alt="" draggable="false">':'<span class="noimg" style="--tint:'+SM.tint((SM.bead(p.bead)||{}).color,.22)+'">'+SM.art(p)+'</span>'}

SM.views.pack=function(){
  var sel=$('#packOrder'),os=S().orders.filter(function(o){return o.status==='done'}).sort(function(a,b){return (a.packing&&a.packing.done?1:0)-(b.packing&&b.packing.done?1:0)||b.created-a.created}),want=SM.wantOrder||sel.value;SM.wantOrder=null;
  sel.innerHTML=os.length?os.map(function(o){var u=SM.packUnits(o);return '<option value="'+o.id+'">'+esc(o.customer)+' · '+o.scoops+'스쿱 · '+(o.packing&&o.packing.done?'포장 완료':u.got+'/'+u.need+'개 담음')+'</option>'}).join(''):'<option value="">추첨이 끝난 주문이 없어요</option>';
  var p=os.filter(function(o){return o.id===want})[0]||os[0];if(p)sel.value=p.id;draw();
};
$('#packOrder').onchange=function(){openD={};draw()};

function draw(){var o=cur();
  if(!o){$('#packProg').innerHTML='';$('#packCheck').innerHTML='<p class="empty">스쿱 추첨을 마친 주문이 여기로 와요.</p>';$('#cabinet').innerHTML='';$('#packSteps').innerHTML='';$$('#boxIn .unit').forEach(function(e){e.remove()});setBox(null);return}
  var pk=P(o),n=need(o),pc=placedCount(o),u=SM.packUnits(o),all=u.got>=u.need;
  $('#packProg').innerHTML='<span>'+esc(o.customer)+' 님 주문</span><div class="bar"><i style="width:'+Math.round(u.got/(u.need||1)*100)+'%"></i></div><b>'+u.got+' / '+u.need+'개</b>';
  /* 검수 */
  var miss=[],extra=[];Object.keys(n).forEach(function(k){var d=n[k].n-(pc[k]||0);if(d>0)miss.push([n[k],d])});Object.keys(pc).forEach(function(k){var d=pc[k]-(n[k]?n[k].n:0);if(d>0)extra.push([SM.prod(k)||{name:'알 수 없는 상품'},d])});
  $('#packCheck').innerHTML='<h3>주문 검수</h3><ul class="chk-list">'+Object.keys(n).map(function(k){var x=n[k],g=Math.min(x.n,pc[k]||0),b=SM.bead(x.bead)||{color:'#ccc'};return '<li class="'+(g>=x.n?'ok':'')+'"><i class="dot" style="background:'+b.color+'"></i><span>'+esc(x.name)+'</span><b>'+g+'/'+x.n+'</b></li>'}).join('')+'</ul>'+
    (miss.length?'<p class="miss"><b>빠진 상품</b>'+miss.map(function(m){return esc(m[0].name)+' '+m[1]+'개'}).join(', ')+'</p>':'<p class="okmsg">주문 상품을 모두 담았어요.</p>')+
    (extra.length?'<p class="miss extra"><b>추가 상품</b>'+extra.map(function(m){return esc(m[0].name)+' '+m[1]+'개'}).join(', ')+'</p>':'')+
    '<p class="hint">상자에 넣는 건 포장 기록이에요. 재고는 추첨할 때 이미 빠졌어요.</p>';
  /* 서랍: 구슬 색별 칸 */
  var groups={};Object.keys(n).forEach(function(k){var b=n[k].bead;(groups[b]=groups[b]||[]).push(n[k])});
  $('#cabinet').innerHTML=pk.done?'':Object.keys(groups).map(function(b){var bd=SM.bead(b)||{name:'기타',color:'#ccc'},items=groups[b],left=items.reduce(function(a,x){return a+Math.max(0,x.n-(pc[x.pid]||0))},0);
    return '<div class="drawer'+(openD[b]?' open':'')+'" data-b="'+b+'" style="--bc:'+bd.color+'"><button class="front" type="button" aria-expanded="'+!!openD[b]+'"><i class="dot"></i><span>'+esc(bd.name)+' 서랍</span><small>'+left+'개 남음</small><em class="handle"></em></button>'+
      '<div class="tray-in"><div class="tiles">'+items.map(function(x){var r=x.n-(pc[x.pid]||0),p=info(x);return '<div class="tile'+(r<1?' empty':'')+'" data-pid="'+x.pid+'">'+pic(p)+'<p>'+esc(x.name)+'</p><small>'+(r>0?r+'개 남음':'다 담음')+' · 창고 '+(SM.prod(x.pid)?SM.prod(x.pid).stock:0)+'</small></div>'}).join('')+'</div></div></div>'}).join('');
  /* 상자 속 상품 */
  var inEl=$('#boxIn');$$('.unit',inEl).forEach(function(e){if(!pk.placed.some(function(u){return u.id===e.dataset.id}))e.remove()});
  pk.placed.forEach(function(u,i){var e=inEl.querySelector('[data-id="'+u.id+'"]');if(!e){e=document.createElement('div');e.className='unit';e.dataset.id=u.id;e.innerHTML=pic(info(u));inEl.appendChild(e)}
    e.style.cssText='left:'+u.x+'%;top:'+u.y+'%;width:'+(W[info(u).size]||20)+'%;--r:'+u.r+'deg;z-index:'+(i+1)});
  setBox(o);steps(o,all);
}
function setBox(o){var pk=o&&P(o),b=$('#box');b.className='pbox'+(pk?(' fill'+pk.fill+' flaps'+pk.flaps+(pk.tape?' taped':'')+(pk.label?' labeled':'')+(pk.done?' done':'')):'');
  $('#boxFill').style.opacity=pk?Math.min(1,pk.fill/3):0;$('#tape i').style.width=pk&&pk.tape?'100%':'0';
  $('#slabel').innerHTML=o?'<b>'+esc(o.customer)+' 님</b><span>스쿱 '+o.scoops+'개 · scoop market</span>':'';
  $('#boxHint').textContent=!o?'':pk.done?'포장이 끝났어요.':pk.step===1&&SM.packUnits(o).got>=SM.packUnits(o).need?'상자를 눌러 완충재를 넣으세요 ('+pk.fill+'/3)':pk.step===2?'상자를 눌러 뚜껑을 닫으세요':pk.step===3?'상자 위를 왼쪽에서 오른쪽으로 끌어 테이프를 붙이세요':pk.step===4?'오른쪽 라벨을 상자 위로 끌어다 놓으세요':'서랍을 열고 상품을 끌어다 상자에 넣으세요. 상자 안 상품도 옮기거나 밖으로 꺼낼 수 있어요.'}
function steps(o,all){var pk=P(o);
  $('#packSteps').innerHTML='<h3>포장 마무리</h3><ol class="steps">'+STEPS.map(function(s,i){var st=!all?'':pk.done||i<pk.step?'done':i===pk.step?'now':'';return '<li class="'+st+'">'+s+'</li>'}).join('')+'</ol>'+
    (!all?'<p class="hint">주문 상품을 모두 담으면 시작할 수 있어요.</p>':pk.done?'<p class="okmsg">포장 완료. 주문 관리에도 반영됐어요.</p>':
     pk.step===0?'<button class="btn primary" data-s="check">상자 확인 완료</button>':
     pk.step===4?'<div class="label-card" id="labelCard"><b>'+esc(o.customer)+' 님</b><span>scoop market</span></div>':
     pk.step===5?'<button class="btn primary" data-s="finish">포장 완료</button>':'')}
$('#packSteps').addEventListener('click',function(e){var s=e.target.dataset.s,o=cur();if(!s||!o)return;var pk=P(o);if(s==='check')pk.step=1;if(s==='finish'){pk.done=true;pk.doneAt=Date.now();SM.toast(o.customer+' 님 주문 포장을 마쳤어요.')}SM.save();draw()});
$('#box').addEventListener('click',function(){var o=cur();if(!o||drag||Date.now()-dropT<300)return;var pk=P(o);if(SM.packUnits(o).got<SM.packUnits(o).need)return;
  if(pk.step===1){pk.fill++;if(pk.fill>=3)pk.step=2}else if(pk.step===2){pk.flaps++;if(pk.flaps>=2)pk.step=3}else return;SM.save();draw()});
$('#cabinet').addEventListener('click',function(e){var f=e.target.closest('.front');if(!f)return;var d=f.parentNode,b=d.dataset.b;openD[b]=!openD[b];d.classList.toggle('open',openD[b]);f.setAttribute('aria-expanded',openD[b])});

/* ---------- 끌어서 옮기기 (마우스: 바로, 터치: 길게 누르기) ---------- */
var drag=null,press=null,dropT=0;
function inBox(x,y){var r=$('#boxIn').getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom?r:null}
function begin(src,x,y){var o=cur();if(!o)return;var p=info(src.u||{pid:src.pid}),g=document.createElement('div');g.className='ghost';g.innerHTML=pic(p);
  var bw=$('#boxIn').getBoundingClientRect().width;g.style.width=Math.max(70,bw*(W[p.size]||20)/100)+'px';document.body.appendChild(g);
  drag={src:src,g:g,o:o};if(src.el)src.el.classList.add('lifting');move(x,y);document.body.classList.add('dragging')}
function move(x,y){if(!drag)return;drag.g.style.transform='translate('+(x-drag.g.offsetWidth/2)+'px,'+(y-drag.g.offsetHeight/2)+'px) rotate(-4deg)';$('#box').classList.toggle('hover',!!inBox(x,y))}
function end(x,y){if(!drag)return;var d=drag,o=d.o,pk=P(o),r=inBox(x,y),p=info(d.src.u||{pid:d.src.pid}),w=W[p.size]||20;drag=null;dropT=Date.now();
  document.body.classList.remove('dragging');$('#box').classList.remove('hover');if(d.src.el)d.src.el.classList.remove('lifting');
  var settle=function(id){var e=document.querySelector('#boxIn [data-id="'+id+'"]');if(e){e.classList.remove('drop');void e.offsetWidth;e.classList.add('drop')}};
  if(r&&!pk.done&&pk.step<2){var px=Math.max(w/2,Math.min(100-w/2,(x-r.left)/r.width*100)),py=Math.max(w/2,Math.min(100-w/2,(y-r.top)/r.height*100));
    if(d.src.u){var u=d.src.u;u.x=px;u.y=py;pk.placed.splice(pk.placed.indexOf(u),1);pk.placed.push(u)}
    else pk.placed.push({id:SM.uid(),pid:d.src.pid,name:p.name,bead:p.bead,kind:p.kind,size:p.size,x:px,y:py,r:Math.round((SM.rnd()-.5)*16)});
    d.g.remove();SM.save();draw();settle(d.src.u?d.src.u.id:pk.placed[pk.placed.length-1].id)}
  else if(d.src.u&&!r&&pk.step<2){pk.placed.splice(pk.placed.indexOf(d.src.u),1);pk.step=0;pk.fill=0;d.g.classList.add('back');setTimeout(function(){d.g.remove()},250);SM.save();draw()}
  else{d.g.classList.add('back');setTimeout(function(){d.g.remove()},250)}}

document.addEventListener('pointerdown',function(e){var t=e.target.closest('.tile:not(.empty)'),un=e.target.closest('#boxIn .unit'),lab=e.target.closest('#labelCard'),o=cur();
  if(o&&P(o).step===3&&e.target.closest('#box')){press={tape:true,x0:e.clientX};e.preventDefault();return}
  if(lab){press={label:true};e.preventDefault();var g=document.createElement('div');g.className='ghost label-ghost';g.innerHTML=lab.innerHTML;document.body.appendChild(g);press.g=g;mvLabel(e.clientX,e.clientY);return}
  if(!t&&!un)return;var o2=cur();if(un&&(P(o2).step>=2||P(o2).done))return;
  var src=un?{u:P(o2).placed.filter(function(u){return u.id===un.dataset.id})[0],el:un}:{pid:t.dataset.pid,el:t};
  press={src:src,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse'};
  if(press.touch)press.timer=setTimeout(function(){if(press&&press.src){begin(press.src,press.x,press.y);if(navigator.vibrate)navigator.vibrate(12)}},260);
  else e.preventDefault()});
function mvLabel(x,y){press.g.style.transform='translate('+(x-80)+'px,'+(y-30)+'px) rotate(3deg)';$('#box').classList.toggle('hover',!!inBox(x,y))}
document.addEventListener('pointermove',function(e){if(!press)return;var o=cur();
  if(press.tape){var r=$('#box').getBoundingClientRect(),w=Math.max(0,Math.min(1,(e.clientX-Math.max(r.left,press.x0))/r.width));$('#tape i').style.width=Math.round(w*100/.75>100?100:w*100/.75)+'%';press.w=w;return}
  if(press.label){mvLabel(e.clientX,e.clientY);return}
  if(drag){e.preventDefault();move(e.clientX,e.clientY);return}
  var dx=e.clientX-press.x,dy=e.clientY-press.y;press.x=e.clientX;press.y=e.clientY;press.mv=(press.mv||0)+Math.abs(dx)+Math.abs(dy);
  if(press.touch){if(press.mv>10){clearTimeout(press.timer);press=null}}else if(press.mv>4)begin(press.src,e.clientX,e.clientY)},{passive:false});
document.addEventListener('touchmove',function(e){if(drag||(press&&(press.tape||press.label)))e.preventDefault()},{passive:false});
function up(e){if(!press&&!drag)return;var o=cur(),pk=o&&P(o);
  if(press&&press.tape){if(press.w>.7){pk.tape=1;pk.step=4;SM.save();SM.toast('테이프로 밀봉했어요.')}press=null;draw();return}
  if(press&&press.label){var hit=inBox(e.clientX,e.clientY);press.g.remove();$('#box').classList.remove('hover');press=null;if(hit){pk.label=1;pk.step=5;SM.save()}draw();return}
  if(press&&press.timer)clearTimeout(press.timer);press=null;if(drag)end(e.clientX,e.clientY)}
document.addEventListener('pointerup',up);document.addEventListener('pointercancel',function(e){if(press&&press.g)press.g.remove();press=null;if(drag)end(-1,-1)});
document.addEventListener('contextmenu',function(e){if(e.target.closest('.tile,.unit'))e.preventDefault()});
})();
