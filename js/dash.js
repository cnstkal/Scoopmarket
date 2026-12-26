/* 대시보드: 자금, 오늘 매출, 할 일, 재고, 입고, 트렌드, 리뷰, 일정 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S};
SM.views.dash=function(){var t=SM.day(),m=SM.dayMoney(t),os=S().orders;
  var cogs=0,pack=0,ship=0,etc=0;os.forEach(function(o){SM.units(o).forEach(function(u){if(u.r&&SM.day(u.r.at)===t)cogs+=SM.scoopCost(u.r)})});
  S().ledger.forEach(function(x){if(SM.day(x.at)!==t)return;if(x.type==='pack')pack-=x.amt;if(x.type==='ship')ship-=x.amt;if(x.type==='expense'||x.type==='ad')etc-=x.amt});
  var refund=S().ledger.filter(function(x){return x.type==='refund'&&SM.day(x.at)===t}).reduce(function(a,x){return a-x.amt},0),rev=m.sale-refund,net=rev-cogs-pack-ship-etc;
  var nNew=os.filter(function(o){return o.status==='new'}).length,nPack=os.filter(function(o){return o.status==='done'&&!(o.packing&&o.packing.done)}).length,nShip=os.filter(function(o){return o.packing&&o.packing.done&&!o.ship}).length;
  var low=S().products.filter(function(p){return p.stock<=(p.minStock==null?3:p.minStock)}),inc=S().pos.filter(function(p){return p.status!=='done'});
  var card=function(go,lab,val,sub,f){return '<button class="kpi" data-go="'+go+'"'+(f?' data-f="'+f+'"':'')+'><span>'+lab+'</span><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button>'};
  $('#kpis').innerHTML=card('fin','보유 자금',won(SM.cash()),'')+card('fin','오늘 매출',won(rev),'주문 '+m.n+'건')+card('fin','오늘 순이익',won(net),'상품 원가 '+won(cogs))+card('orders','신규 주문',nNew+'건','구성 확인 필요','todo')+
    card('pack','포장 대기',nPack+'건','')+card('orders','배송 대기',nShip+'건','','ship')+card('products','재고 부족',low.length+'종','3개 이하','low')+card('buy','입고 예정',inc.length+'건',inc.filter(function(p){return p.status==='shipping'}).length+'건 배송 중');
  /* 오늘 할 일 */
  var todo=[];if(nNew)todo.push(['orders','신규 주문 '+nNew+'건의 스쿱 구성을 확인하세요.','todo']);var nDraw=os.filter(function(o){return o.status==='ready'||o.status==='drawing'}).length;if(nDraw)todo.push(['draw','추첨 대기 주문 '+nDraw+'건']);
  if(nPack)todo.push(['pack','포장할 주문 '+nPack+'건']);if(nShip)todo.push(['orders','발송할 주문 '+nShip+'건','ship']);var nDel=os.filter(function(o){return o.ship&&o.ship.state==='shipping'}).length;if(nDel)todo.push(['orders','배송 중 '+nDel+'건 도착 확인','ship']);
  inc.filter(function(p){return p.eta&&p.eta<=t}).forEach(function(p){todo.push(['buy',p.name+' 입고 예정일이에요.'])});SM.eventsOn(t).forEach(function(e){todo.push(['cal',e.t+': '+e.title])});
  if(low.filter(function(p){return p.stock<1}).length)todo.push(['products','품절 상품 '+low.filter(function(p){return p.stock<1}).length+'종을 확인하세요.','low']);
  $('#todo').innerHTML=todo.length?todo.map(function(x){return '<li><button data-go="'+x[0]+'"'+(x[2]?' data-f="'+x[2]+'"':'')+'>'+esc(x[1])+'</button></li>'}).join(''):'<li class="mut">오늘 할 일을 모두 끝냈어요.</li>';
  /* 재고 부족 · 입고 예정 */
  $('#dLow').innerHTML=low.length?low.slice(0,8).map(function(p){return '<li><span>'+esc(p.name)+'</span><b class="'+(p.stock<1?'neg':'')+'">'+(p.stock<1?'품절':p.stock+'개')+'</b></li>'}).join(''):'<li class="mut">재고가 넉넉해요.</li>';
  $('#dInc').innerHTML=inc.length?inc.slice(0,6).map(function(p){return '<li><span>'+esc(p.name)+' '+p.qty+'개</span><b>'+(p.eta||'날짜 미정')+'</b></li>'}).join(''):'<li class="mut">입고 예정이 없어요.</li>';
  /* 일정 7일 */
  var up=[];for(var i=0;i<14;i++){var d=SM.day(Date.now()+i*864e5);SM.eventsOn(d).forEach(function(e){up.push([d,e])})}
  $('#dCal').innerHTML=up.length?up.slice(0,8).map(function(x){return '<li><span>'+esc(x[1].title)+'</span><b>'+x[0].slice(5).replace('-','/')+'</b></li>'}).join(''):'<li class="mut">2주 안에 일정이 없어요.</li>';
  var rs=SM.allReviews().slice(0,3);$('#dRev').innerHTML=rs.length?rs.map(function(o){return SM.reviewHtml(o,true)}).join(''):'<p class="empty">아직 리뷰가 없어요.</p>';
  SM.views.trend&&SM.views.trend()};
$('#v-dash').addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;var f=b.dataset.f;SM.go(b.dataset.go,f?(b.dataset.go==='products'?{stock:f}:{f:f}):{})});
})();
