/* 주문 관리: 주문 생성(스토어·가상 고객), 환불, 배송. 주문이 들어오면 바로 스쿱을 뽑아요 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,$$=SM.$$,esc=SM.esc,won=SM.won,S=function(){return SM.S};
var STATUS={new:['스쿱 뽑기 대기','new'],ready:['스쿱 뽑기 대기','new'],drawing:['추첨 중','ready'],done:['추첨 완료','done'],cancel:['취소','cancel']};
var ordF='todo';

/* ---------- 주문 만들기 (결제 기록 포함) ---------- */
SM.createOrder=function(d){
  var lines=d.lines.map(function(x){var sc=SM.scoop(x.sid);return {sid:sc.id,name:sc.name,count:x.count,price:sc.price,pack:sc.pack,bMin:sc.bMin,bMax:sc.bMax,beads:JSON.parse(JSON.stringify(sc.beads)),bonus:Object.assign({},sc.bonus),cand:sc.cand.slice(),res:new Array(x.count).fill(null)}});
  var o={id:SM.uid(),created:Date.now(),custId:d.custId||null,customer:d.customer,request:d.request||'',prefs:d.prefs||null,source:d.source||'스토어',postId:d.postId||null,discount:d.discount||0,coupon:d.coupon||null,lines:lines,status:'ready',ship:null,packing:null};
  S().orders.push(o);SM.tx('sale',SM.paidOf(o),o.customer+' 님 '+lines.map(function(l){return l.name+' '+l.count+'개'}).join(', '),o.id);
  if(o.postId){var p=S().posts.filter(function(x){return x.id===o.postId})[0];if(p)p.orders.push(o.id)}
  SM.save();SM.snapTrend&&SM.snapTrend();return o};
SM.lineName=function(o){return o.lines.map(function(l){return l.name+' '+l.count+'개'}).join(' · ')};
function stage(o){if(o.status==='cancel')return ['취소','cancel'];if(o.status!=='done')return STATUS[o.status];var p=o.packing||{},s=o.ship||{};
  if(s.state==='delivered')return ['배송 완료','done'];if(s.state==='shipping')return ['배송 중','ready'];if(p.done)return ['배송 대기','new'];return ['포장 대기','new']}
SM.stage=stage;
SM.avatarOf=function(o){var c=SM.cust(o.custId);return c?SIM.avatar(c):'<span class="av ini">'+esc((o.customer||'?').slice(0,1))+'</span>'};

SM.tagsOf=function(P){if(!P)return '';var t=[];(P.likes||[]).forEach(function(x){t.push('<span class="tag">'+esc(x)+'</span>')});(P.kinds||[]).forEach(function(k){t.push('<span class="tag">'+SM.kindName(k)+'</span>')});(P.tags||[]).forEach(function(x){t.push('<span class="tag lil">'+esc(x)+'</span>')});
  if(P.color)t.push('<span class="tag">'+SIM.COLN[P.color]+'</span>');(P.dislikes||[]).forEach(function(x){t.push('<span class="tag no">'+esc(x)+' 제외</span>')});(P.avoid||[]).forEach(function(k){t.push('<span class="tag no">'+SM.kindName(k)+' 제외</span>')});
  if(P.f&&P.f.noDup)t.push('<span class="tag">중복 적게</span>');if(P.f&&P.f.smallMany)t.push('<span class="tag">작은 굿즈 여러 개</span>');return t.length?'<div class="tags">'+t.join('')+'</div>':''};

function inFilter(o){var st=stage(o)[0];if(ordF==='all')return true;if(ordF==='ship')return st==='배송 대기'||st==='배송 중';if(ordF==='done')return st==='배송 완료'||st==='취소';return st!=='배송 완료'&&st!=='취소'&&st!=='배송 대기'&&st!=='배송 중'}
SM.views.orders=function(){
  if(SM.opt.f){ordF=SM.opt.f;SM.opt.f=null}
  $$('#ordFilter button').forEach(function(b){b.classList.toggle('on',b.dataset.f===ordF)});
  var os=S().orders.filter(inFilter).sort(function(a,b){return b.created-a.created});
  $('#orderList').innerHTML=os.length?os.map(function(o){var c=SM.cust(o.custId),st=stage(o),m=SM.money(o),pk=o.packing||{},sh=o.ship||{};
    var u=SM.packUnits?SM.packUnits(o):{got:0,need:0};
    return '<article class="ord" data-id="'+o.id+'"><header>'+SM.avatarOf(o)+'<div class="who"><b>'+esc(o.customer)+(c?' <span class="grade g'+SM.grade(c).k+'">'+SM.grade(c).n+'</span>':'')+'</b><small>'+(c?esc(c.nick)+' · '+SIM.PERSONAS[c.persona]+(c.styleName?' · '+c.styleName+' 말투':''):'스토어 주문')+' · '+esc(o.source)+' · '+SM.date(o.created)+'</small></div><em class="pill '+st[1]+'">'+st[0]+'</em></header>'+
      '<p class="olines">'+o.lines.map(function(l){return '<span>'+esc(l.name)+' <b>×'+l.count+'</b></span>'}).join('')+'<span class="mut">'+won(SM.paidOf(o))+(o.refunded?' 환불됨':'')+'</span></p>'+
      (o.request?'<q class="rq">'+esc(o.request)+'</q>':'')+SM.tagsOf(o.prefs)+
      (m.done?'<p class="facts">추첨 '+m.done+'/'+SM.total(o)+' · 상품 원가 '+won(m.goods)+' · 수익 '+won(m.profit)+(o.status==='done'&&!pk.done?' · 포장 '+u.got+'/'+u.need:'')+'</p>':'')+
      (o.review?SM.reviewHtml(o,true):'')+
      '<div class="btns">'+(o.status==='ready'||o.status==='drawing'?'<button class="btn primary sm" data-a="draw">스쿱 뽑기</button>':'')+
      (o.status==='done'&&!pk.done?'<button class="btn primary sm" data-a="pack">포장하러 가기</button>':'')+
      (pk.done&&!sh.state?'<button class="btn primary sm" data-a="ship">배송 시작 ('+won(S().cfg.ship)+')</button>':'')+(o.packing&&o.packing.done&&o.status!=='cancel'?'<button class="btn ghost sm" data-a="label">라벨 인쇄</button>':'')+
      (!o.refunded&&o.status!=='cancel'&&sh.state!=='delivered'?'<button class="btn ghost sm" data-a="refund">환불</button>':'')+
      (o.status==='cancel'&&!m.done?'<button class="btn ghost sm" data-a="del">목록에서 숨기기</button>':'')+'</div></article>'}).join(''):'<p class="empty">'+(ordF==='todo'?'처리할 주문이 없어요. 가상 고객 받기를 눌러 손님을 불러 보세요.':'해당하는 주문이 없어요.')+'</p>';
  SM.badge();
};
$('#ordFilter').onclick=function(e){var f=e.target.dataset.f;if(!f)return;ordF=f;SM.views.orders()};

/* ---------- 가상 고객 ---------- */
SM.onSale=function(){return S().scoops.filter(function(sc){return SM.scState(sc).st==='on'})};
SM.source=function(c,back){if(back)return {s:'재구매'};var recent=S().posts.filter(function(p){return Date.now()-p.at<3*864e5});
  var w=[['검색',2],['지인 추천',1.4],['인스타그램',1.2],['X',1]];recent.forEach(function(p){w.push(['post:'+p.id,p.type==='할인 이벤트'?2.5:1.8])});
  var t=w.reduce(function(a,x){return a+x[1]},0),r=SM.rnd()*t;for(var i=0;i<w.length;i++){r-=w[i][1];if(r<0)break}var k=w[Math.min(i,w.length-1)][0];
  if(k.indexOf('post:')===0){var p=SM.post(k.slice(5));return {s:p.channel,postId:p.id}}return {s:k}};
SM.post=function(id){return S().posts.filter(function(p){return p.id===id})[0]};
function scoreScoop(sc,P){var s=1,txt=(sc.name+' '+sc.genre+' '+sc.chars);(P.likes||[]).forEach(function(ch){if(txt.indexOf(ch)>-1)s+=4;var w=(SIM.CH[ch]||{}).work;if(w&&txt.indexOf(w)>-1)s+=3;if(w&&sc.auto===w)s+=8;if(sc.cand.some(function(id){var p=SM.prod(id);return p&&p.char===ch}))s+=2});return s}
SM.visit=function(forced){var cs=S().customers,back=cs.filter(function(c){return SM.custOrders(c).some(function(o){return o.ship&&o.ship.state==='delivered'&&o.review&&o.review.again})}),c,last=null;
  var sale=SM.onSale();if(!sale.length){SM.toast(SM.noSaleWhy());return null}
  var isBack=!forced&&back.length&&SM.rnd()<(SM.backRate?SM.backRate():.35);
  if(isBack){c=SIM.pick(back);last=SM.custOrders(c).filter(function(o){return o.review}).pop()}else{c=SIM.makeCustomer();}
  var r=SIM.makeOrder(c,S().products,{last:last}),src=forced||SM.source(c,isBack);
  /* 스쿱 고르기: 취향 점수 + 남은 수량 확인 */
  var want=r.scoops,lines=[],pool=sale.map(function(sc){return {sc:sc,w:scoreScoop(sc,r.prefs)}});
  var kinds=want>=3&&pool.length>=3&&SM.rnd()<((c.f.variety||c.f.bulk)?.45:.15)?3:want>1&&pool.length>1&&((c.f.variety||c.f.bulk)||SM.rnd()<.3)?2:1;
  for(var k=0;k<kinds&&pool.length;k++){var t=pool.reduce(function(a,x){return a+x.w*x.w},0),rr=SM.rnd()*t,i=0;for(;i<pool.length;i++){rr-=pool[i].w*pool[i].w;if(rr<0)break}var x=pool.splice(Math.min(i,pool.length-1),1)[0];
    var n=k===kinds-1?want-lines.reduce(function(a,l){return a+l.count},0):Math.max(1,Math.round(want/kinds)),left=SM.scState(x.sc).left;if(left!=null)n=Math.min(n,left);if(n>0)lines.push({sid:x.sc.id,count:n})}
  if(!lines.length)return null;
  if(!isBack)cs.push(c);c.source=c.source||src.s;
  var o=SM.createOrder({custId:c.id,customer:c.name,request:r.request,prefs:r.prefs,source:src.s,postId:src.postId,lines:lines});c.orders.push(o.id);SM.save();return o};
$('#visitBtn').onclick=function(){if(SM.shopOpen&&!SM.shopOpen()){SM.toast('영업 시작을 눌러야 손님이 와요.');return}var o=SM.visit();if(!o)return;ordF='todo';SM.views.orders();SM.toast(o.customer+' 님이 '+SM.lineName(o)+'을(를) 주문했어요. (+'+won(SM.paidOf(o))+')')};

$('#orderList').addEventListener('click',function(e){var a=e.target.dataset.a;if(!a)return;var o=SM.order(e.target.closest('.ord').dataset.id);
  if(a==='draw')SM.go('draw',{id:o.id});
  if(a==='pack')SM.go('pack',{id:o.id});
  if(a==='ship'){if(!SM.shipOut(o))return;SM.views.orders();SM.toast('송장을 붙이고 발송했어요. 곧 도착해요.')}
  if(a==='refund'){if(!confirm(o.customer+' 님 주문 '+won(SM.paidOf(o))+'을 환불할까요?'+(SM.done(o)?' 이미 상자에 담은 상품의 재고는 돌아오지 않아요.':'')))return;if(refund(o,'운영자 환불'))SM.views.orders()}
  if(a==='del'){o.hidden=true;S().orders=S().orders.filter(function(x){return x!==o});S().archived=(S().archived||[]).concat([o]);SM.save();SM.views.orders()}});
function refund(o,why){var amt=SM.paidOf(o);if(!SM.pay('refund',amt,o.customer+' 님 '+why,o.id))return false;o.refunded=true;if(!SM.done(o))o.status='cancel';SM.save();return true}

SM.candTiles=function(list,pk){return list.length?list.map(function(p){var b=SM.bead(p.bead);return '<label class="cand'+(p.stock<1?' out':'')+'"><input type="checkbox" value="'+p.id+'"'+(pk[p.id]?' checked':'')+'>'+SM.pic(p)+
    '<span class="t"><b>'+esc(p.name)+'</b><small><i class="dot" style="background:'+(b?b.color:'#ccc')+'"></i>'+(b?esc(b.name):'구슬 없음')+' · '+SM.kindName(p.kind)+' · '+SM.SIZES[p.size].n+'</small><small>재고 '+p.stock+' · 원가 '+won(p.cost)+' · '+(p.qMin===p.qMax?p.qMin:p.qMin+'~'+p.qMax)+'개씩</small></span></label>'}).join(''):'<p class="empty">조건에 맞는 상품이 없어요.</p>'};
SM.estHtml=function(E,count,etc){if(!E.rows.length)return '';var tot=E.cost*count+(etc||0),rev=E.price*count,pr=rev-tot;
  return '<h3>예상 원가</h3><p class="hint">구슬 확률과 상품 수량으로 계산한 평균값이에요. 스쿱당 구슬 '+E.nBase.toFixed(1)+'개'+(E.extra?' + 하나 더! 평균 '+E.extra.toFixed(1)+'개':'')+'.</p>'+
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>상품</th><th class="n">예상 수량</th><th class="n">개당 원가</th><th class="n">예상 원가</th></tr></thead><tbody>'+E.rows.map(function(r){return '<tr><td><i class="dot" style="background:'+r.b.color+'"></i> '+esc(r.p.name)+'</td><td class="n">'+r.qty.toFixed(1)+'</td><td class="n">'+won(r.unit)+'</td><td class="n">'+won(r.line)+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="est-sum"><dl class="money"><dt>스쿱 1개 상품 원가</dt><dd>'+won(E.goods)+'</dd><dt>포장비</dt><dd>'+won(E.pack)+'</dd><dt>스쿱 1개 원가</dt><dd>'+won(E.cost)+'</dd><dt>판매가</dt><dd>'+won(E.price)+'</dd><dt class="em">스쿱 1개 수익</dt><dd class="em">'+won(E.profit)+' <small>'+SM.pct(E.profit,E.cost)+'</small></dd></dl>'+
    '<dl class="money"><dt>'+count+'개 원가</dt><dd>'+won(E.cost*count)+'</dd>'+(etc?'<dt>기타 비용</dt><dd>'+won(etc)+'</dd>':'')+'<dt>예상 매출</dt><dd>'+won(rev)+'</dd><dt class="em">예상 순이익</dt><dd class="em">'+won(pr)+' <small>'+SM.pct(pr,tot)+'</small></dd></dl></div>'};

/* ---------- 자동 배송: 포장이 끝나면 바로 발송하고, 잠시 뒤 도착해 후기가 달림 ---------- */
var ARRIVE=20000,realNow=function(){return performance.timeOrigin+performance.now()};
SM.shipOut=function(o){if(o.ship)return true;var fee=S().cfg.ship;if(!SM.pay('ship',fee,o.customer+' 님 배송비',o.id))return false;o.ship={state:'shipping',at:Date.now(),fee:fee,due:realNow()+ARRIVE};SM.save();return true};
setInterval(function(){var t=realNow(),ch=false;S().orders.forEach(function(o){if(o.status==='cancel')return;
    if(!o.ship&&!o.refunded&&o.packing&&o.packing.done&&SM.cash()>=S().cfg.ship&&SM.shipOut(o))ch=true;
    else if(o.ship&&o.ship.state==='shipping'&&!(o.ship.due>t)){o.ship.state='delivered';o.ship.deliveredAt=Date.now();SM.makeReview(o);SM.save();SM.toast(o.customer+' 님이 상품을 받고 후기를 남겼어요.');ch=true}});
  if(ch&&(SM.cur==='orders'||SM.cur==='dash'))SM.views[SM.cur]()},2000);
})();
