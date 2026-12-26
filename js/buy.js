/* 상품 발주 · 입고: 결제하면 잔액 차감, 입고 완료하면 창고 재고 증가 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},photo=null,ST={plan:['발주 예정','new'],shipping:['배송 중','ready'],done:['입고 완료','done']};
function fill(){var f=$('#poForm');f.pid.innerHTML='<option value="">새 상품으로 등록</option>'+S().products.slice().sort(function(a,b){return a.name.localeCompare(b.name,'ko')}).map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+' (재고 '+p.stock+', 원가 '+won(p.cost)+')</option>'}).join('');
  f.kind.innerHTML=SM.byName(Object.keys(SIM.KINDS).filter(function(k){return !SIM.KINDS[k].hidden})).map(function(k){return '<option value="'+k+'">'+SIM.KINDS[k].n+'</option>'}).join('');
  f.bead.innerHTML=S().beads.map(function(b){return '<option value="'+b.id+'">'+esc(b.name)+'</option>'}).join('');
  f.size.innerHTML=Object.keys(SM.SIZES).map(function(k){return '<option value="'+k+'">'+SM.SIZES[k].n+'</option>'}).join('');sw()}
function sw(){var f=$('#poForm'),isNew=!f.pid.value;$('#poNew').hidden=!isNew;if(!isNew){var p=SM.prod(f.pid.value);f.name.value=p.name;f.unit.value=p.cost}tot()}
function tot(){var f=$('#poForm');$('#poTotal').textContent=won((+f.qty.value||0)*(+f.unit.value||0))}
SM.views.buy=function(){if(!$('#poForm').pid.options.length||SM.cur==='buy')fill();
  var ps=S().pos.slice().sort(function(a,b){return b.at-a.at});
  $('#poList').innerHTML=ps.length?'<table class="tbl"><thead><tr><th>상품</th><th>매입처</th><th class="n">수량</th><th class="n">개당</th><th class="n">총액</th><th>입고 예정</th><th>상태</th><th></th></tr></thead><tbody>'+ps.map(function(p){var st=ST[p.status];
    return '<tr data-id="'+p.id+'"><td><span class="who">'+(SM.PH['po:'+p.id]?'<img class="face sq" src="'+SM.PH['po:'+p.id]+'" alt="">':'')+'<span><b>'+esc(p.name)+'</b><small>'+(p.pid?'기존 상품 추가 매입':'신규 상품')+(p.link?' · <a href="'+esc(p.link)+'" target="_blank" rel="noopener">구매 링크</a>':'')+'</small></span></span></td><td>'+esc(p.vendor||'-')+'</td><td class="n">'+p.qty+'</td><td class="n">'+won(p.unit)+'</td><td class="n">'+won(p.total)+'</td><td>'+(p.eta||'-')+'</td><td><em class="pill '+st[1]+'">'+st[0]+'</em></td><td class="n">'+
      (p.status==='plan'?'<button class="btn primary sm" data-a="pay">결제하고 발주</button> <button class="x" data-a="del">삭제</button>':p.status==='shipping'?'<button class="btn primary sm" data-a="in">입고 완료</button>':'<small class="mut">'+SM.date(p.doneAt)+' 입고</small>')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">아직 발주가 없어요.</p>';
  var log=S().priceLog.slice().reverse().slice(0,30);
  $('#priceLog').innerHTML=log.length?'<table class="tbl"><thead><tr><th>날짜</th><th>상품</th><th class="n">이전 원가</th><th class="n">새 원가</th><th>사유</th></tr></thead><tbody>'+log.map(function(l){return '<tr><td>'+SM.date(l.at)+'</td><td>'+esc(l.name)+'</td><td class="n">'+won(l.old)+'</td><td class="n">'+won(l.new)+'</td><td>'+esc(l.why)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">원가가 바뀐 기록이 없어요.</p>';
  $('#poCash').textContent='보유 현금 '+won(SM.cash());
};
$('#poForm').pid.onchange=sw;$('#poForm').qty.oninput=tot;$('#poForm').unit.oninput=tot;
$('#poForm').kind.onchange=function(){var K=SIM.KINDS[this.value],f=$('#poForm');f.bead.value=K.bead;f.size.value=K.size;f.price.value=K.price};
$('#poForm').photo.onchange=function(){var fl=this.files[0];if(fl)SM.shrink(fl).then(function(b){photo=b;$('#poPh').style.backgroundImage='url('+URL.createObjectURL(b)+')';$('#poPh').classList.add('has')})};
$('#poForm').onsubmit=function(e){e.preventDefault();var f=e.target,qty=Math.max(1,+f.qty.value||1),unit=Math.max(0,+f.unit.value||0);
  var po={id:SM.uid(),at:Date.now(),pid:f.pid.value||null,name:f.name.value.trim(),vendor:f.vendor.value.trim(),link:f.link.value.trim(),qty:qty,unit:unit,total:qty*unit,eta:f.eta.value,status:'plan',
    np:f.pid.value?null:{char:f.char.value.trim(),work:f.work.value.trim()||(SIM.CH[f.char.value.trim()]||{}).work||'',kind:f.kind.value,bead:f.bead.value,size:f.size.value,price:+f.price.value||0}};
  if(!po.name){SM.toast('상품명을 적어 주세요.');return}
  S().pos.push(po);(photo?SM.putPhoto('po:'+po.id,photo):Promise.resolve()).then(function(){photo=null;$('#poPh').style.backgroundImage='';$('#poPh').classList.remove('has');f.reset();SM.save();fill();SM.views.buy();SM.toast('발주 예정에 추가했어요. 결제하면 배송 중으로 바뀌어요.')})};
$('#poList').addEventListener('click',function(e){var a=e.target.dataset.a;if(!a)return;var po=S().pos.filter(function(x){return x.id===e.target.closest('tr').dataset.id})[0];
  if(a==='del'){S().pos=S().pos.filter(function(x){return x!==po})}
  if(a==='pay'){if(!SM.pay('purchase',po.total,po.name+' '+po.qty+'개 매입'+(po.vendor?' ('+po.vendor+')':''),po.id))return;po.status='shipping';po.paidAt=Date.now()}
  if(a==='in'){var p=po.pid&&SM.prod(po.pid);
    if(p){if(p.cost!==po.unit){S().priceLog.push({at:Date.now(),pid:p.id,name:p.name,old:p.cost,new:po.unit,why:'발주 입고'});p.cost=po.unit}p.stock+=po.qty}
    else{var K=SIM.KINDS[po.np.kind],q=SM.SIZES[po.np.size].q;p={id:SM.uid(),name:po.name,char:po.np.char,work:po.np.work,kind:po.np.kind,bead:po.np.bead,size:po.np.size,qMin:q[0],qMax:q[1],stock:po.qty,cost:po.unit,price:po.np.price||K.price};S().products.unshift(p);po.pid=p.id;
      if(SM.BL['po:'+po.id])SM.putPhoto(p.id,SM.BL['po:'+po.id]);S().priceLog.push({at:Date.now(),pid:p.id,name:p.name,old:0,new:po.unit,why:'신규 입고'})}
    po.status='done';po.doneAt=Date.now();SM.toast(po.name+' '+po.qty+'개가 창고에 들어왔어요.')}
  SM.save();SM.views.buy()});
})();
