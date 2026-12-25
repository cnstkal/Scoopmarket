/* 운영 캘린더: 직접 넣은 일정 + 입고 예정·스쿱 판매 기간 자동 표시 + 날짜별 주문·매출·지출 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},ym=null,pick=null,edit=null;
var TYPES=['입고 예정','주문 마감','포장·배송','이벤트','신상품 출시','재고 조사','기타'];
/* 그날 일정 전부 */
SM.eventsOn=function(d){var out=[];S().events.forEach(function(e){if(e.date===d||(e.end&&e.date<=d&&d<=e.end))out.push({t:e.type,title:e.title,id:e.id})});
  S().pos.forEach(function(p){if(p.eta===d&&p.status!=='done')out.push({t:'입고 예정',title:p.name+' '+p.qty+'개',auto:1})});
  S().scoops.forEach(function(sc){if(sc.start===d)out.push({t:'이벤트',title:sc.name+' 판매 시작',auto:1});if(sc.end===d)out.push({t:'주문 마감',title:sc.name+' 판매 종료',auto:1})});return out};
SM.dayMoney=function(d){var o=S().orders.filter(function(x){return SM.day(x.created)===d}),sale=0,out=0;S().ledger.forEach(function(t){if(SM.day(t.at)!==d||t.type==='capital')return;if(t.type==='sale')sale+=t.amt;else out-=t.amt});return {n:o.length,sale:sale,out:out}};
SM.views.cal=function(){if(!ym){var n=new Date();ym=[n.getFullYear(),n.getMonth()]}if(!pick)pick=SM.day();
  var f=$('#evForm');if(!f.type.options.length)f.type.innerHTML=TYPES.map(function(t){return '<option>'+t+'</option>'}).join('');
  var first=new Date(ym[0],ym[1],1),start=first.getDay(),days=new Date(ym[0],ym[1]+1,0).getDate(),today=SM.day(),h='';
  $('#calTitle').textContent=ym[0]+'년 '+(ym[1]+1)+'월';
  for(var i=0;i<start;i++)h+='<div class="cd0"></div>';
  for(var d=1;d<=days;d++){var k=ym[0]+'-'+String(ym[1]+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),ev=SM.eventsOn(k),m=SM.dayMoney(k);
    h+='<button class="cday'+(k===today?' today':'')+(k===pick?' on':'')+'" data-d="'+k+'"><span class="dn">'+d+'</span>'+ev.slice(0,3).map(function(e){return '<i class="ev t'+TYPES.indexOf(e.t)+'">'+esc(e.title)+'</i>'}).join('')+(ev.length>3?'<i class="more">+'+(ev.length-3)+'</i>':'')+(m.n?'<small>주문 '+m.n+'</small>':'')+'</button>'}
  $('#calGrid').innerHTML=h;day()};
function day(){var m=SM.dayMoney(pick),ev=SM.eventsOn(pick);
  $('#calDay').innerHTML='<h3>'+new Date(pick).toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})+'</h3><dl class="money"><dt>주문</dt><dd>'+m.n+'건</dd><dt>결제 매출</dt><dd>'+won(m.sale)+'</dd><dt>지출</dt><dd>'+won(m.out)+'</dd></dl>'+
    '<ul class="evlist">'+(ev.length?ev.map(function(e){return '<li><i class="ev t'+TYPES.indexOf(e.t)+'"></i><span><b>'+esc(e.title)+'</b><small>'+e.t+(e.auto?' · 자동':'')+'</small></span>'+(e.id?'<button class="x" data-e="'+e.id+'">수정</button>':'')+'</li>'}).join(''):'<li class="mut">일정이 없어요.</li>')+'</ul>';
  var f=$('#evForm');if(!edit){f.date.value=pick;f.end.value=''}}
$('#calGrid').onclick=function(e){var b=e.target.closest('.cday');if(!b)return;pick=b.dataset.d;edit=null;$('#evSave').textContent='일정 추가';$('#evDel').hidden=true;SM.views.cal()};
$('#calPrev').onclick=function(){ym=[ym[1]?ym[0]:ym[0]-1,(ym[1]+11)%12];SM.views.cal()};$('#calNext').onclick=function(){ym=[ym[1]===11?ym[0]+1:ym[0],(ym[1]+1)%12];SM.views.cal()};
$('#calDay').onclick=function(e){var id=e.target.dataset.e;if(!id)return;edit=S().events.filter(function(x){return x.id===id})[0];var f=$('#evForm');f.title.value=edit.title;f.type.value=edit.type;f.date.value=edit.date;f.end.value=edit.end||'';$('#evSave').textContent='수정 저장';$('#evDel').hidden=false};
$('#evForm').onsubmit=function(e){e.preventDefault();var f=e.target;if(!f.title.value.trim()||!f.date.value)return;var v={title:f.title.value.trim(),type:f.type.value,date:f.date.value,end:f.end.value>f.date.value?f.end.value:''};
  if(edit)Object.assign(edit,v);else S().events.push(Object.assign({id:SM.uid()},v));edit=null;f.title.value='';$('#evSave').textContent='일정 추가';$('#evDel').hidden=true;SM.save();SM.views.cal()};
$('#evDel').onclick=function(){if(!edit)return;S().events=S().events.filter(function(x){return x!==edit});edit=null;$('#evDel').hidden=true;$('#evSave').textContent='일정 추가';$('#evForm').title.value='';SM.save();SM.views.cal()};
})();
