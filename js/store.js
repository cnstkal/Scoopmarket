/* 스토어 (손님 화면): 판매 중인 스쿱을 골라 담아 주문 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},cart={};

SM.views.store=function(){
  var gOf=function(sc){return sc.kind==='기본'||sc.kind==='캐릭터 집중'?(sc.genre||'기타'):sc.kind},all=S().scoops.filter(function(sc){return sc.status!=='end'||SM.sold(sc.id)}),gs=[];
  all.forEach(function(sc){var g=gOf(sc);if(gs.indexOf(g)<0)gs.push(g)});if(gs.indexOf(SM.shelfG)<0)SM.shelfG='';
  var list=all.filter(function(sc){return !SM.shelfG||gOf(sc)===SM.shelfG}).sort(function(a,b){return gs.indexOf(gOf(a))-gs.indexOf(gOf(b))}),groups={};
  list.forEach(function(sc){var k=SM.scState(sc).st==='on'?'지금 주문할 수 있어요':'품절 · 판매 예정 · 종료';(groups[k]=groups[k]||[]).push(sc)});
  $('#scoopShelf').innerHTML='<div class="seg shelf-g">'+['<button data-g=""'+(SM.shelfG?'':' class="on"')+'>전체</button>'].concat(gs.map(function(g){return '<button data-g="'+esc(g)+'"'+(SM.shelfG===g?' class="on"':'')+'>'+esc(g)+'</button>'})).join('')+'</div>'+Object.keys(groups).sort().map(function(g){return '<section class="shelf"><h3>'+esc(g)+'</h3><div class="scgrid">'+groups[g].map(function(sc){var st=SM.scState(sc),n=cart[sc.id]||0,can=st.st==='on';
    return '<article class="sccard'+(can?'':' off')+'" data-id="'+sc.id+'">'+SM.scPic(sc)+'<div class="scc-b"><p class="scc-k"><em class="pill st-'+st.st+'">'+st.label+'</em><span>'+esc(gOf(sc))+'</span>'+(st.left!=null&&can?'<span>남은 수량 '+st.left+'개</span>':'')+'</p>'+
      '<h4>'+esc(sc.name)+'</h4><p class="scc-d">'+esc(sc.desc)+'</p><p class="scc-s">'+esc(sc.size)+(sc.end?' · '+sc.end.slice(5).replace('-','/')+'까지':'')+'</p>'+
      '<div class="scc-f"><b>'+won(sc.price)+'</b>'+(can?'<div class="qty sm"><button type="button" data-q="-1" aria-label="빼기">−</button><span>'+n+'</span><button type="button" data-q="1" aria-label="더하기">+</button></div>':'')+'</div></div></article>'}).join('')+'</div></section>'}).join('')||'<p class="empty">'+esc(SM.noSaleWhy())+'</p>';
  cartView();
  var ws={};S().products.forEach(function(p){ws[SM.workOf(p)]=1});var sel=$('#storeWork'),w=sel.value;
  sel.innerHTML='<option value="">전체 작품</option>'+Object.keys(ws).sort().map(function(k){return '<option'+(k===w?' selected':'')+'>'+esc(k)+'</option>'}).join('');
  var ps=S().products.filter(function(p){return p.stock>0&&(!w||SM.workOf(p)===w)});
  $('#storeGrid').innerHTML=ps.length?ps.slice(0,24).map(function(p){var b=SM.bead(p.bead)||{color:'#ccc',name:''};return '<article class="pcard">'+SM.pic(p)+'<p class="cat"><i class="dot" style="background:'+b.color+'"></i>'+SM.kindName(p.kind)+'</p><h3>'+esc(p.name)+'</h3><p class="pp">정가 '+won(p.price)+'</p></article>'}).join(''):'<p class="empty">지금은 담길 수 있는 굿즈가 없어요.</p>';
};
function cartView(){var ids=Object.keys(cart).filter(function(id){return cart[id]>0&&SM.scoop(id)}),tot=0;
  $('#cartList').innerHTML=ids.length?ids.map(function(id){var sc=SM.scoop(id);tot+=sc.price*cart[id];return '<li><span>'+esc(sc.name)+' × '+cart[id]+'</span><b>'+won(sc.price*cart[id])+'</b></li>'}).join(''):'<li class="mut">스쿱을 골라 담아 주세요.</li>';
  $('#buyTotal').textContent=won(tot);$('#buyBtn').disabled=!ids.length}
window.SM.$('#scoopShelf').addEventListener('click',function(e){var d=e.target.dataset.q;if(!d)return;var id=e.target.closest('.sccard').dataset.id,st=SM.scState(SM.scoop(id));if(+d>0&&SM.scGenre){var g=SM.scGenre(SM.scoop(id)),other=Object.keys(cart).filter(function(k){return cart[k]>0&&k!==id}).map(function(k){return SM.scGenre(SM.scoop(k))}).filter(function(x){return x&&g&&x!==g})[0];if(other){SM.toast(other+' 스쿱과 '+g+' 스쿱은 장르가 달라 한 주문에 담을 수 없어요. 따로 주문해 주세요.');return}}var n=Math.max(0,(cart[id]||0)+(+d));if(st.left!=null)n=Math.min(n,st.left);cart[id]=Math.min(n,10);SM.views.store()});
$('#storeWork').onchange=SM.views.store;
$('#buyForm').onsubmit=function(e){e.preventDefault();if(SM.shopOpen&&!SM.shopOpen()){SM.toast('지금은 영업 전이에요. 영업 시작 후에 주문할 수 있어요.');return}var f=e.target,lines=Object.keys(cart).filter(function(id){return cart[id]>0}).map(function(id){return {sid:id,count:cart[id]}});if(!lines.length)return;
  var o=SM.createOrder({customer:f.name.value.trim(),request:f.req.value.trim(),source:'스토어',lines:lines,code:(f.code?f.code.value.trim():'')});if(f.color.value){o.color=f.color.value;SM.save();f.color.value=''}if(f.code)f.code.value='';cart={};f.req.value='';SM.badge();SM.views.store();
  var ok=$('#buyOk');ok.hidden=false;ok.textContent=won(SM.paidOf(o))+' 결제 완료'+(o.discount?' ('+o.coupon+' '+won(o.discount)+' 할인)':'')+'. 사장님이 요청사항을 보고 스쿱을 구성해요.'};
$('.logo').onclick=function(e){e.preventDefault();SM.go('dash')};
})();

window.SM.$('#scoopShelf').addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;window.SM.shelfG=b.dataset.g;window.SM.views.store()});
