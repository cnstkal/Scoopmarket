/* 리뷰: 배송 완료 후 고객이 남김. 별점·세부 만족도·사진·운영자 답글 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,S=function(){return SM.S};
var SHIPL={5:['배송이 정말 빨랐어요.','주문하고 금방 받았어요.'],4:['배송도 무난했어요.'],3:['배송은 보통이었어요.'],2:['배송이 생각보다 오래 걸렸어요.','택배가 조금 늦게 왔어요.'],1:['배송이 너무 늦어서 아쉬웠어요.']};
var PACKL={5:['포장이 꼼꼼해서 하나도 안 상했어요.'],2:['상자 안에서 물건이 좀 흔들렸어요.'],1:['상자가 찌그러져서 왔어요.']};
var clamp=function(v){return Math.max(1,Math.min(5,Math.round(v)))};
SM.makeReview=function(o){var c=SM.cust(o.custId);if(!c||o.review)return;
  var base=SIM.review({results:SM.units(o).map(function(u){return u.r&&u.r.items.filter(function(x){return !x.skip})}),prefs:o.prefs},c,S().products);
  var pk=o.packing||{},packQ=clamp(3.6+(pk.fill>=3?.6:0)+(pk.label?.2:0)+(SM.rnd()-.5)*1.6),days=SM.rint(1,5),shipQ=clamp(5.4-days*.6+(SM.rnd()-.5));
  var txt=base.text;if(shipQ!==4&&SM.rnd()<.6)txt+=' '+SIM.pick(SHIPL[shipQ]);if(PACKL[packQ]&&SM.rnd()<.5)txt+=' '+SIM.pick(PACKL[packQ]);
  var stars=clamp(base.stars*.7+((packQ+shipQ)/2)*.3);
  var photos=SM.rnd()<(c.voice==='emoji'||c.voice==='bubbly'?.5:.25)?SM.items(o).slice(0,3).map(function(x){return x.pid}):[];
  o.review={stars:stars,comp:base.stars,pack:packQ,ship:shipQ,text:txt,again:base.again,photos:photos,at:Date.now(),reply:''}};
var star=function(n){return '★★★★★'.slice(0,n)+'<i>'+'★★★★★'.slice(n)+'</i>'};
SM.reviewHtml=function(o,compact){var r=o.review,c=SM.cust(o.custId);
  return '<div class="review"><div class="rv-h"><span class="stars" aria-label="별 '+r.stars+'개">'+star(r.stars)+'</span>'+(c?'<b>'+esc(c.nick)+'</b>':'')+'<small>'+new Date(r.at).toLocaleDateString('ko-KR')+'</small></div>'+
    (compact?'':'<p class="rv-sub">구성 '+r.comp+' · 포장 '+r.pack+' · 배송 '+r.ship+' · '+esc(SM.lineName(o))+'</p>')+'<p>'+esc(r.text)+'</p>'+
    (r.photos&&r.photos.length?'<div class="rv-ph">'+r.photos.map(function(id){var p=SM.prod(id);return p?SM.pic(p):''}).join('')+'</div>':'')+
    (r.reply?'<p class="reply"><b>사장님 답글</b> '+esc(r.reply)+'</p>':'')+'</div>'};
SM.allReviews=function(){return S().orders.filter(function(o){return o.review}).sort(function(a,b){return b.review.at-a.review.at})};
SM.views.reviews=function(){var rs=SM.allReviews(),n=rs.length,avg=function(k){return n?(rs.reduce(function(a,o){return a+o.review[k]},0)/n).toFixed(1):'-'};
  var dist=[5,4,3,2,1].map(function(s){return [s,rs.filter(function(o){return o.review.stars===s}).length]});
  $('#rvSum').innerHTML='<div class="rv-big"><b>'+avg('stars')+'</b><span class="stars">'+star(n?Math.round(avg('stars')):0)+'</span><small>리뷰 '+n+'개</small></div>'+
    '<div class="rv-dist">'+dist.map(function(d){return '<div><span>'+d[0]+'점</span><i><b style="width:'+(n?d[1]/n*100:0)+'%"></b></i><em>'+d[1]+'</em></div>'}).join('')+'</div>'+
    '<dl class="rv-avg"><dt>상품 구성</dt><dd>'+avg('comp')+'</dd><dt>포장</dt><dd>'+avg('pack')+'</dd><dt>배송</dt><dd>'+avg('ship')+'</dd></dl>';
  $('#rvList').innerHTML=n?rs.map(function(o){return '<article class="rv-item" data-id="'+o.id+'">'+SM.avatarOf(o)+'<div>'+SM.reviewHtml(o)+(o.review.reply?'':'<div class="rv-reply"><textarea rows="2" placeholder="답글을 남겨 주세요"></textarea><button class="btn sub sm" data-reply>답글 등록</button></div>')+'</div></article>'}).join(''):'<p class="empty">배송 완료된 주문이 생기면 고객 후기가 여기에 쌓여요.</p>'};
$('#rvList').addEventListener('click',function(e){if(!e.target.hasAttribute('data-reply'))return;var a=e.target.closest('.rv-item'),t=a.querySelector('textarea').value.trim();if(!t)return;SM.order(a.dataset.id).review.reply=t;SM.save();SM.views.reviews()});
})();
