/* 홍보: 게시물을 올리면 반응이 쌓이고, 게시물을 보고 온 손님은 주문에 연결 기록 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S};
var TYPES={'신상품 입고':1.1,'할인 이벤트':1.5,'시즌 한정 스쿱':1.3,'개봉 후기 공유':1,'가게 소식':.7};
function grow(p){var age=(Date.now()-p.at)/36e5;return Math.min(1,.3+age/24)}
function metrics(p){var g=grow(p);return {v:Math.round(p.reach*g),l:Math.round(p.reach*p.lr*g),c:Math.round(p.reach*p.cr*g)}}
SM.views.promo=function(){var f=$('#postForm');if(!f.type.options.length){f.type.innerHTML=Object.keys(TYPES).map(function(t){return '<option>'+t+'</option>'}).join('')}
  f.sid.innerHTML='<option value="">연결할 스쿱 없음</option>'+S().scoops.map(function(sc){return '<option value="'+sc.id+'">'+esc(sc.name)+'</option>'}).join('');
  var ps=S().posts.slice().sort(function(a,b){return b.at-a.at});
  $('#postList').innerHTML=ps.length?ps.map(function(p){var m=metrics(p),sc=SM.scoop(p.sid),rev=p.orders.map(SM.order).filter(Boolean).reduce(function(a,o){return a+SM.money(o).rev},0);
    return '<article class="post"><header><em class="pill lil">'+esc(p.channel)+'</em><em class="pill">'+esc(p.type)+'</em><small>'+new Date(p.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</small></header><h4>'+esc(p.title)+'</h4><p>'+esc(p.body)+'</p>'+(sc?'<p class="mut">연결 스쿱: '+esc(sc.name)+'</p>':'')+
      '<dl class="pm"><div><dt>조회</dt><dd>'+m.v.toLocaleString()+'</dd></div><div><dt>좋아요</dt><dd>'+m.l.toLocaleString()+'</dd></div><div><dt>댓글</dt><dd>'+m.c+'</dd></div><div><dt>유입 주문</dt><dd>'+p.orders.length+'건</dd></div><div><dt>유입 매출</dt><dd>'+won(rev)+'</dd></div>'+(p.ad?'<div><dt>홍보비</dt><dd>'+won(p.ad)+'</dd></div>':'')+'</dl></article>'}).join(''):'<p class="empty">게시물을 올리면 조회수와 유입 주문이 여기에 쌓여요.</p>';
  var src={};S().customers.forEach(function(c){var k=c.source||'기타';src[k]=(src[k]||0)+1});S().orders.forEach(function(o){if(!o.custId&&o.source)src[o.source]=(src[o.source]||0)+1});
  var tot=Object.keys(src).reduce(function(a,k){return a+src[k]},0)||1;
  $('#srcList').innerHTML=Object.keys(src).sort(function(a,b){return src[b]-src[a]}).map(function(k){return '<div class="src"><span>'+esc(k)+'</span><i><b style="width:'+Math.round(src[k]/tot*100)+'%"></b></i><em>'+src[k]+'명</em></div>'}).join('')||'<p class="empty">아직 고객이 없어요.</p>';
};
$('#postForm').onsubmit=function(e){e.preventDefault();var f=e.target,ad=Math.max(0,+f.ad.value||0);if(!f.title.value.trim()){SM.toast('제목을 적어 주세요.');return}
  if(ad&&!SM.pay('ad',ad,'홍보 게시물: '+f.title.value.trim()))return;
  var w=TYPES[f.type.value]||1,ch=f.channel.value,base=(ch==='인스타그램'?900:600)*w*(1+Math.min(3,ad/20000))*(0.6+SM.rnd()*.8);
  var p={id:SM.uid(),at:Date.now(),type:f.type.value,channel:ch,title:f.title.value.trim(),body:f.body.value.trim(),sid:f.sid.value||null,ad:ad,reach:Math.round(base),lr:.04+SM.rnd()*.06,cr:.004+SM.rnd()*.01,orders:[]};
  S().posts.push(p);SM.save();if(SM.shopOpen&&!SM.shopOpen()){f.title.value='';f.body.value='';f.ad.value=0;SM.views.promo();SM.toast('게시물을 올렸어요. 영업을 시작하면 보고 온 손님이 들어와요.');return}
  /* 게시물을 보고 바로 들어온 손님 */
  var n=SM.rint(0,2)+(ad?1:0)+(w>1.2?1:0),got=0;for(var i=0;i<n;i++){if(SM.visit({s:ch,postId:p.id}))got++}
  f.title.value='';f.body.value='';f.ad.value=0;SM.views.promo();SM.toast('게시물을 올렸어요.'+(got?' 벌써 손님 '+got+'명이 보고 주문했어요.':''))};
})();
