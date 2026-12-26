/* 발주·입고: 재입고 이력 (새 상품 등록은 상품 창고에서만). 예전에 만든 발주는 여기서 결제·입고 처리 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},ST={plan:['발주 예정','new'],shipping:['배송 중','ready'],done:['입고 완료','done']};
SM.views.buy=function(){
  var ps=S().pos.slice().sort(function(a,b){return b.at-a.at});
  $('#poList').innerHTML=ps.length?'<table class="tbl"><thead><tr><th>상품</th><th class="n">수량</th><th class="n">개당</th><th class="n">총액</th><th>상태</th><th></th></tr></thead><tbody>'+ps.map(function(p){var st=ST[p.status];
    return '<tr data-id="'+p.id+'"><td><span class="who">'+(SM.PH['po:'+p.id]?'<img class="face sq" src="'+SM.PH['po:'+p.id]+'" alt="">':'')+'<span><b>'+esc(p.name)+'</b><small>'+(p.vendor?esc(p.vendor):p.pid?'재입고':'신규 상품')+(p.link?' · <a href="'+esc(p.link)+'" target="_blank" rel="noopener">구매 링크</a>':'')+'</small></span></span></td><td class="n">'+p.qty+'</td><td class="n">'+won(p.unit)+'</td><td class="n">'+won(p.total)+'</td><td><em class="pill '+st[1]+'">'+st[0]+'</em></td><td class="n">'+
      (p.status==='plan'?'<button class="btn primary sm" data-a="pay">결제하고 발주</button> <button class="x" data-a="del">삭제</button>':p.status==='shipping'?'<button class="btn primary sm" data-a="in">입고 완료</button>':'<small class="mut">'+SM.date(p.doneAt)+' 입고</small>')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">아직 재입고한 상품이 없어요.</p>';
  var log=S().priceLog.slice().reverse().slice(0,30);
  $('#priceLog').innerHTML=log.length?'<table class="tbl"><thead><tr><th>날짜</th><th>상품</th><th class="n">이전 원가</th><th class="n">새 원가</th><th>사유</th></tr></thead><tbody>'+log.map(function(l){return '<tr><td>'+SM.date(l.at)+'</td><td>'+esc(l.name)+'</td><td class="n">'+won(l.old)+'</td><td class="n">'+won(l.new)+'</td><td>'+esc(l.why)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">원가가 바뀐 기록이 없어요.</p>';
  $('#poCash').textContent='보유 현금 '+won(SM.cash());
};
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
