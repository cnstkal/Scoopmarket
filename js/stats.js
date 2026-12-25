/* 매출 분석 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S};
SM.views.stats=function(){
  var bs={},T={rev:0,cost:0,scoops:0,bonus:0,orders:0};
  S().orders.forEach(function(o){var m=SM.money(o);if(!m.done)return;T.orders++;T.rev+=m.rev;T.cost+=m.cost;T.scoops+=m.done;
    o.results.forEach(function(r){if(!r)return;T.bonus+=r.bonusBeads;r.items.forEach(function(x){var s=bs[x.bead]=bs[x.bead]||{n:0,bn:0,q:0,cost:0,retail:0};s.n++;if(x.bonus)s.bn++;s.q+=x.qty;s.cost+=x.cost*x.qty;s.retail+=x.price*x.qty})})});
  var pr=T.rev-T.cost;
  $('#totals').innerHTML='<div><span>추첨한 스쿱</span><b>'+T.scoops+'개</b><small>'+T.orders+'건 주문</small></div><div><span>매출</span><b>'+won(T.rev)+'</b></div><div><span>총 원가</span><b>'+won(T.cost)+'</b><small>상품·포장·기타</small></div><div><span>순이익</span><b>'+won(pr)+'</b><small>원가 대비 '+SM.pct(pr,T.cost)+'</small></div>';
  var ks=Object.keys(bs),mx=ks.reduce(function(a,k){return Math.max(a,bs[k].n)},1);
  $('#beadStats').innerHTML=ks.length?'<table class="tbl"><thead><tr><th>구슬</th><th>나온 횟수</th><th class="n">하나 더!로 추가</th><th class="n">나간 상품</th><th class="n">원가</th><th class="n">정가 환산</th></tr></thead><tbody>'+ks.map(function(k){var b=SM.bead(k)||{name:'삭제된 구슬',color:'#ccc'},s=bs[k];
    return '<tr><td><i class="dot" style="background:'+b.color+'"></i> '+esc(b.name)+'</td><td><span class="bar" style="width:'+Math.round(s.n/mx*140)+'px;background:'+b.color+'"></span>'+s.n+'회</td><td class="n">'+s.bn+'회</td><td class="n">'+s.q+'개</td><td class="n">'+won(s.cost)+'</td><td class="n">'+won(s.retail)+'</td></tr>'}).join('')+
    '</tbody></table><p class="hint">하나 더! 구슬은 지금까지 '+T.bonus+'개 나왔어요.</p>':'<p class="empty">아직 추첨 기록이 없어요.</p>';
  var os=S().orders.filter(function(o){return SM.money(o).done}).sort(function(a,b){return b.created-a.created});
  $('#orderStats').innerHTML=os.length?'<table class="tbl"><thead><tr><th>주문</th><th class="n">스쿱</th><th class="n">매출</th><th class="n">상품 원가</th><th class="n">포장·기타</th><th class="n">순이익</th><th class="n">수익률</th><th>후기</th></tr></thead><tbody>'+os.map(function(o){var m=SM.money(o);
    return '<tr><td>'+esc(o.customer)+'</td><td class="n">'+m.done+'/'+o.scoops+'</td><td class="n">'+won(m.rev)+'</td><td class="n">'+won(m.goods)+'</td><td class="n">'+won(m.pack+m.etc)+'</td><td class="n">'+won(m.profit)+'</td><td class="n">'+SM.pct(m.profit,m.cost)+'</td><td>'+(o.review?'<span class="stars">'+'★★★★★'.slice(0,o.review.stars)+'</span>':'')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">추첨한 주문이 생기면 여기에 쌓여요.</p>';
};
$('#exportBtn').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S(),null,1)],{type:'application/json'}));a.download='scoopmarket-'+new Date().toISOString().slice(0,10)+'.json';a.click()};
$('#importFile').onchange=function(){var f=this.files[0];if(!f)return;f.text().then(function(t){var d=JSON.parse(t);if(!d.beads||!d.products||!d.orders)throw 0;if(!confirm('지금 데이터를 가져온 파일로 바꿀까요? 상품 사진은 그대로예요.'))return;SM.S=d;SM.save();SM.views.stats()}).catch(function(){SM.toast('스쿱마켓에서 내보낸 파일이 아니에요.')});this.value=''};
})();
