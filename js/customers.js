/* 고객 관리 · 등급 · 메모 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},open=null,gf='';
SM.custOrders=function(c){return c.orders.map(SM.order).filter(Boolean)};
SM.custStat=function(c){var os=SM.custOrders(c).filter(function(o){return o.status!=='cancel'&&!o.refunded});
  return {n:os.length,spend:os.reduce(function(a,o){return a+SM.paidOf(o)},0),first:os.length?os[0].created:null,last:os.length?os[os.length-1].created:null,os:os}};
/* 등급: 구매 횟수와 누적 금액으로 자동 */
SM.grade=function(c){var s=SM.custStat(c);if(s.n>=5||s.spend>=150000)return {k:3,n:'VIP'};if(s.n>=3||s.spend>=60000)return {k:2,n:'단골'};if(s.n>=2)return {k:1,n:'일반'};return {k:0,n:'신규'}};

SM.views.customers=function(){var q=$('#custSearch').value.trim().toLowerCase();
  var cs=S().customers.filter(function(c){return (!q||(c.name+' '+c.nick+' '+c.likes.join(' ')).toLowerCase().indexOf(q)>-1)&&(gf===''||SM.grade(c).k===+gf)}).sort(function(a,b){var x=SM.custStat(a),y=SM.custStat(b);return y.spend-x.spend||b.created-a.created});
  var cnt=[0,0,0,0];S().customers.forEach(function(c){cnt[SM.grade(c).k]++});
  $('#custGrades').innerHTML=['전체','신규','일반','단골','VIP'].map(function(n,i){var v=i?String(i-1):'';return '<button data-g="'+v+'"'+(gf===v?' class="on"':'')+'>'+n+(i?' '+cnt[i-1]:'')+'</button>'}).join('');
  $('#custList').innerHTML=cs.length?'<table class="tbl ctable"><thead><tr><th>고객</th><th>등급</th><th class="hide-s">유입</th><th class="hide-s">좋아하는 캐릭터</th><th class="n">구매</th><th class="n">누적 금액</th><th class="n hide-s">최근 구매</th></tr></thead><tbody>'+cs.map(function(c){var s=SM.custStat(c),g=SM.grade(c);
    return '<tr class="crow'+(open===c.id?' on':'')+'" data-id="'+c.id+'"><td><span class="who">'+SIM.avatar(c)+'<span><b>'+esc(c.nick)+'</b><small>'+esc(c.name)+'</small></span></span></td><td><span class="grade g'+g.k+'">'+g.n+'</span></td><td class="hide-s">'+esc(c.source||'-')+'</td><td class="hide-s">'+esc(c.likesWork?c.likesWork+' 전체':c.likes.slice(0,3).join(', ')||'-')+'</td><td class="n">'+s.n+'회</td><td class="n">'+won(s.spend)+'</td><td class="n hide-s">'+(s.last?SM.date(s.last):'-')+'</td></tr>'+
      (open===c.id?'<tr class="cdetail"><td colspan="7">'+detail(c,s)+'</td></tr>':'')}).join('')+'</tbody></table>':'<p class="empty">아직 고객이 없어요. 주문 관리에서 가상 고객 받기를 눌러 보세요.</p>'};
function detail(c,s){var got={};s.os.forEach(function(o){SM.items(o).forEach(function(x){if(x.open)return;got[x.name]=(got[x.name]||0)+x.qty})});var works={};c.likes.forEach(function(x){var w=(SIM.CH[x]||{}).work;if(w)works[w]=1});
  var last=s.os.filter(function(o){return o.request}).pop();
  return '<div class="cd"><div class="cd-l">'+SIM.avatar(c,'lg')+'<div><b>'+esc(c.nick)+'</b><small>'+esc(c.name)+' · '+SIM.PERSONAS[c.persona]+(c.styleName?' · '+c.styleName+' 말투':'')+'</small></div></div>'+
    '<dl class="cd-dl"><dt>첫 구매</dt><dd>'+(s.first?new Date(s.first).toLocaleDateString('ko-KR'):'-')+'</dd><dt>최근 구매</dt><dd>'+(s.last?new Date(s.last).toLocaleDateString('ko-KR'):'-')+'</dd><dt>누적</dt><dd>'+s.n+'회 · '+won(s.spend)+'</dd><dt>유입 경로</dt><dd>'+esc(c.source||'-')+'</dd>'+
    '<dt>선호 캐릭터</dt><dd>'+esc(c.likes.join(', ')||'없음')+'</dd><dt>선호 장르</dt><dd>'+esc(c.likesWork||Object.keys(works).join(', ')||'-')+'</dd>'+(c.kinds.length?'<dt>굿즈 취향</dt><dd>'+c.kinds.map(SM.kindName).join(', ')+'</dd>':'')+
    '<dt>싫어함</dt><dd>'+esc(c.dislikes.join(', ')||'없음')+(c.avoid.length?' · '+c.avoid.map(SM.kindName).join(', '):'')+'</dd>'+(last?'<dt>최근 요청</dt><dd>'+esc(last.request)+'</dd>':'')+'</dl>'+
    '<div class="cd-got"><h4>지금까지 받은 상품</h4>'+(Object.keys(got).length?'<p>'+Object.keys(got).map(function(k){return esc(k)+' '+got[k]}).join(', ')+'</p>':'<p class="mut">아직 없음</p>')+
    '<h4>주문 이력</h4><ul class="hist">'+s.os.slice().reverse().map(function(o){return '<li>'+SM.date(o.created)+' · '+esc(SM.lineName(o))+' · '+SM.stage(o)[0]+(o.review?' · <span class="stars">'+'★★★★★'.slice(0,o.review.stars)+'</span>':'')+'</li>'}).join('')+'</ul>'+
    '<label>메모<textarea rows="2" data-memo="'+c.id+'" placeholder="포장 취향, 연락 메모 등">'+esc(c.memo||'')+'</textarea></label></div></div>'}
$('#custList').addEventListener('click',function(e){var r=e.target.closest('.crow');if(!r)return;open=open===r.dataset.id?null:r.dataset.id;SM.views.customers()});
$('#custList').addEventListener('change',function(e){var id=e.target.dataset.memo;if(!id)return;SM.cust(id).memo=e.target.value;SM.save();SM.toast('메모를 저장했어요.')});
$('#custSearch').oninput=SM.views.customers;
$('#custGrades').onclick=function(e){var g=e.target.dataset.g;if(g==null)return;gf=g;SM.views.customers()};
})();
