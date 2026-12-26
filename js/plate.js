/* 구슬을 접시에 쏟기: 추첨한 통을 접시에 쏟고, 구슬을 하나씩 눌러 무엇이 나왔는지 확인해요 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc;
var SH=['star','round','flower','heart','drop','cube'];
var m=document.createElement('div');m.className='plate-m';m.hidden=true;document.body.appendChild(m);
function plateSvg(){var bows='',dots='';for(var i=0;i<4;i++){var a=i*Math.PI/2-Math.PI/2,x=150+Math.cos(a)*128,y=150+Math.sin(a)*128;bows+='<g transform="translate('+x+' '+y+') rotate('+(i*90)+')"><path d="M0 0 C-26 -20 -34 10 -6 6 Z M0 0 C26 -20 34 10 6 6 Z" fill="#9EC4EC" stroke="#fff" stroke-width="2"/><circle r="6" fill="#B9D6F3" stroke="#fff" stroke-width="2"/></g>'}
  for(var j=0;j<28;j++){var b=j/28*Math.PI*2;dots+='<rect x="-5" y="-9" width="10" height="18" rx="5" fill="'+(j%2?'#B9D6F3':'#fff')+'" transform="translate('+(150+Math.cos(b)*128)+' '+(150+Math.sin(b)*128)+') rotate('+(b*180/Math.PI)+')"/>'}
  return '<svg viewBox="0 0 300 300" class="pl-svg" aria-hidden="true"><circle cx="150" cy="150" r="140" fill="#E9F2FB"/><circle cx="150" cy="150" r="128" fill="none" stroke="#DCEAF7" stroke-width="22"/>'+dots+'<circle cx="150" cy="150" r="104" fill="#FBFDFF" stroke="#E3EDF7" stroke-width="2"/>'+bows+'</svg>'}
SM.pour=function(o,n){var u=SM.units(o)[n];if(!u||!u.r)return;var items=u.r.items,P=o.prefs||{},seen=0;
  m.innerHTML='<div class="pl-in" role="dialog" aria-label="구슬 접시"><div class="pl-h"><b>'+esc(u.l.name)+(u.l.count>1?' '+(u.i+1)+'번째':'')+'</b><span>'+esc(o.customer)+' · ♡ '+esc((P.likes||[]).join(', ')||'지정 없음')+'</span></div>'+
    '<div class="pl-stage"><div class="pl-cup" aria-hidden="true"></div>'+plateSvg()+'<div class="pl-beads"></div></div>'+
    '<p class="pl-hint">구슬을 하나씩 눌러 보세요</p><ol class="pl-list"></ol><div class="row-end"><button class="btn ghost" data-pl="all">모두 열기</button><button class="btn primary" data-pl="close">닫기</button></div></div>';
  m.hidden=false;var box=m.querySelector('.pl-beads'),list=m.querySelector('.pl-list');SM.sfx&&SM.sfx('pour',items.length);
  items.forEach(function(x,i){var b=SM.bead(x.bead)||{color:'#ddd'},ang=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*30,el=document.createElement('button');
    el.className='pl-bead sh-'+(x.bonus?'round':(b.shape||SH[i%SH.length]))+(x.bonus?' pearl':'');el.style.setProperty('--c',x.bonus?'#F4F1F8':b.color);el.style.setProperty('--x',(50+Math.cos(ang)*r)+'%');el.style.setProperty('--y',(50+Math.sin(ang)*r)+'%');el.style.setProperty('--d',(i*70+180)+'ms');el.style.setProperty('--r',(Math.random()*120-60)+'deg');
    el.setAttribute('aria-label',(i+1)+'번째 구슬');el.dataset.i=i;box.appendChild(el)});
  function open(el){if(el.classList.contains('open'))return;el.classList.add('open');var x=items[+el.dataset.i];SM.sfx&&SM.sfx(x.bonus?'bonus':'bead');seen++;
    var lab=document.createElement('span');lab.className='pl-tag';lab.textContent=x.qty+' '+SM.kindName(x.kind);lab.style.left=el.style.getPropertyValue('--x');lab.style.top=el.style.getPropertyValue('--y');box.appendChild(lab);
    var li=document.createElement('li');li.innerHTML='<i class="dot" style="background:'+((SM.bead(x.bead)||{}).color||'#ddd')+'"></i><b>'+x.qty+'개 '+esc(SM.kindName(x.kind))+'</b><span>'+esc(x.char||'')+(x.bonus?' · 하나 더!':'')+(x.redraw?' · 다시 뽑음':'')+'</span>';list.appendChild(li);
    if(seen>=items.length){m.querySelector('.pl-hint').textContent='다 열었어요! 서랍에서 꺼내 포장하면 돼요.';SM.sfx&&SM.sfx('done')}}
  box.onclick=function(e){var el=e.target.closest('.pl-bead');if(el)open(el)};
  m.querySelector('[data-pl=all]').onclick=function(){[].slice.call(box.children).forEach(function(el,i){setTimeout(function(){open(el)},i*110)})};
  m.querySelector('[data-pl=close]').onclick=function(){m.hidden=true}};
m.addEventListener('click',function(e){if(e.target===m)m.hidden=true});
document.addEventListener('keydown',function(e){if(e.key==='Escape')m.hidden=true});
/* 추첨이 끝난 통마다 '접시에 쏟기' 버튼 */
var tray=$('#tray');
new MutationObserver(function(){tray.querySelectorAll('.cup:not(.empty):not(.filling)').forEach(function(c){if(c.querySelector('.pour-b'))return;var b=document.createElement('button');b.className='pour-b';b.type='button';b.textContent='접시에 쏟기';c.querySelector('.cup-h').appendChild(b)})}).observe(tray,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
tray.addEventListener('click',function(e){var b=e.target.closest('.pour-b');if(!b)return;e.stopPropagation();SM.pour(SM.order($('#drawOrder').value),+b.closest('.cup').dataset.n)},true);
})();
