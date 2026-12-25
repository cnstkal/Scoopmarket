/* 주문 관리 · 고객 · 후기 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,$$=SM.$$,esc=SM.esc,won=SM.won,S=function(){return SM.S};
var STATUS={new:['요청 도착','new'],ready:['구성 완료','ready'],drawing:['추첨 중','ready'],done:['추첨 완료','done'],cancel:['취소','cancel']};
var editing=null,picked={},filter={chip:null,stock:true},ordF='todo';

function packState(o){if(o.status!=='done')return '';var u=SM.packUnits?SM.packUnits(o):{need:0,got:0};var p=o.packing||{};
  return p.done?'<em class="pill mint">포장 완료</em>':u.got?'<em class="pill lil">포장 중 '+u.got+'/'+u.need+'</em>':'<em class="pill">포장 대기</em>'}
SM.avatarOf=function(o){var c=SM.cust(o.custId);return c?SIM.avatar(c):'<span class="av ini">'+esc((o.customer||'?').slice(0,1))+'</span>'};

/* 요청한 상품이 창고에 있는지 운영자에게 알려줌 (선택은 하지 않음) */
function stockIssues(o){var P=o.prefs;if(!P)return [];var out=[],ps=S().products;
  if(P.must){var m=ps.filter(function(p){return p.char===P.must.char&&p.kind===P.must.kind})[0],nm=P.must.char+' '+SM.kindName(P.must.kind);
    if(!m)out.push(nm+'은(는) 창고에 없는 상품이에요.');else if(m.stock<1)out.push(nm+' 품절');else if(m.stock<3)out.push(nm+' 재고 '+m.stock+'개');}
  (P.likes||[]).slice(0,4).forEach(function(ch){var have=ps.filter(function(p){return p.char===ch&&p.stock>0});if(!have.length)out.push(ch+' 상품이 모두 품절이거나 없어요.');else if(have.length<2&&P.likes.length===1)out.push(ch+' 상품이 '+have.length+'종뿐이에요.')});
  (P.kinds||[]).forEach(function(k){if(!ps.some(function(p){return p.kind===k&&p.stock>0&&(!P.likes.length||P.likes.indexOf(p.char)>-1)}))out.push('원하는 '+SM.kindName(k)+'이(가) 재고에 없어요.')});
  return out}
function tags(P){if(!P)return '';var t=[];(P.likes||[]).forEach(function(x){t.push('<span class="tag">'+esc(x)+'</span>')});(P.kinds||[]).forEach(function(k){t.push('<span class="tag">'+SM.kindName(k)+'</span>')});
  if(P.color)t.push('<span class="tag">'+SIM.COLN[P.color]+'</span>');(P.dislikes||[]).forEach(function(x){t.push('<span class="tag no">'+esc(x)+' 제외</span>')});(P.avoid||[]).forEach(function(k){t.push('<span class="tag no">'+SM.kindName(k)+' 제외</span>')});
  if(P.f&&P.f.noDup)t.push('<span class="tag">중복 적게</span>');if(P.f&&P.f.smallMany)t.push('<span class="tag">작은 굿즈 여러 개</span>');return t.length?'<div class="tags">'+t.join('')+'</div>':''}

SM.views.orders=function(){
  var os=S().orders.filter(function(o){return ordF==='all'||(ordF==='done'?(o.status==='done'||o.status==='cancel'):(o.status!=='done'&&o.status!=='cancel')||(o.status==='done'&&!(o.packing&&o.packing.done)))}).sort(function(a,b){return b.created-a.created});
  $('#orderList').innerHTML=os.length?os.map(function(o){var c=SM.cust(o.custId),st=STATUS[o.status]||STATUS.new,m=SM.money(o),iss=o.status==='new'||o.status==='ready'?stockIssues(o):[];
    return '<article class="ord" data-id="'+o.id+'"><header>'+SM.avatarOf(o)+'<div class="who"><b>'+esc(o.customer)+'</b><small>'+(c?esc(c.nick)+' · '+SIM.PERSONAS[c.persona]+(c.orders.length>1?' · '+c.orders.length+'번째 주문':''):'스토어 주문')+'</small></div><em class="pill '+st[1]+'">'+st[0]+'</em></header>'+
      (o.request?'<q class="rq">'+esc(o.request)+'</q>':'')+tags(o.prefs)+
      '<p class="facts">'+o.scoops+'스쿱 · '+won(o.price*o.scoops)+(o.cand.length?' · 후보 '+o.cand.length+'종':'')+(m.done?' · '+m.done+'스쿱 추첨, 수익 '+won(m.profit):'')+' '+packState(o)+'</p>'+
      (iss.length?'<p class="warn">'+iss.map(esc).join('<br>')+'</p>':'')+
      (o.notice?'<p class="note"><b>재고 안내</b> '+esc(o.notice.text)+(o.notice.reply?'<br><b>답장</b> '+esc(o.notice.reply):'')+'</p>':'')+
      (o.review?SM.reviewHtml(o):'')+
      '<div class="btns">'+(o.status==='new'||o.status==='ready'?'<button class="btn primary sm" data-a="edit">'+(o.status==='new'?'스쿱 구성하기':'구성 수정')+'</button>':'')+
      (o.status==='new'&&!o.notice&&o.custId?'<button class="btn sub sm" data-a="notice">재고 부족 안내</button>':'')+
      (o.status==='ready'||o.status==='drawing'?'<button class="btn primary sm" data-a="draw">추첨하러 가기</button>':'')+
      (o.status==='done'&&!(o.packing&&o.packing.done)?'<button class="btn primary sm" data-a="pack">포장하러 가기</button>':'')+
      '<button class="btn ghost sm" data-a="del">삭제</button></div></article>'}).join(''):'<p class="empty">'+(ordF==='todo'?'처리할 주문이 없어요. 가상 고객 받기를 눌러 손님을 불러 보세요.':'주문이 없어요.')+'</p>';
  $('#orderForm').hidden=!editing;if(editing)form();
  SM.badge();
};
$('#ordFilter').onclick=function(e){var f=e.target.dataset.f;if(!f)return;ordF=f;$$('#ordFilter button').forEach(function(b){b.classList.toggle('on',b===e.target)});SM.views.orders()};

/* ---------- 가상 고객 ---------- */
SM.visit=function(){var cs=S().customers,back=cs.filter(function(c){return c.orders.some(function(id){var o=SM.order(id);return o&&o.status==='done'})}),c,last=null;
  if(back.length&&SM.rnd()<.3){c=SIM.pick(back);last=c.orders.map(SM.order).filter(function(o){return o&&o.status==='done'}).pop()}
  else{c=SIM.makeCustomer();cs.push(c)}
  var r=SIM.makeOrder(c,S().products,{last:last}),cfg=S().cfg;
  var o={id:SM.uid(),created:Date.now(),custId:c.id,customer:c.name,char:c.likes[0]||'',request:r.request,prefs:r.prefs,scoops:r.scoops,price:cfg.price,bMin:4,bMax:5,pack:cfg.pack,etc:0,cand:[],results:new Array(r.scoops).fill(null),status:'new'};
  S().orders.push(o);c.orders.push(o.id);SM.save();return o};
$('#visitBtn').onclick=function(){var o=SM.visit();ordF='todo';$$('#ordFilter button').forEach(function(b){b.classList.toggle('on',b.dataset.f==='todo')});SM.views.orders();SM.toast(o.customer+' 님의 주문이 들어왔어요.')};

$('#orderList').addEventListener('click',function(e){var a=e.target.dataset.a;if(!a)return;var o=SM.order(e.target.closest('.ord').dataset.id);
  if(a==='edit'){editing=o;picked={};o.cand.forEach(function(id){picked[id]=1});filter={chip:null,stock:true};SM.views.orders();$('#orderForm').scrollIntoView({behavior:'smooth',block:'start'})}
  if(a==='notice'){var iss=stockIssues(o),txt=iss.length?iss.join(' ')+' 있는 상품으로 구성해도 될까요?':'요청하신 상품 재고가 넉넉하지 않아요. 비슷한 상품으로 구성해도 될까요?',r=SIM.noticeReply(SM.cust(o.custId));
    o.notice={text:txt,reply:r.text,ok:r.ok};if(!r.ok)o.status='cancel';SM.save();SM.views.orders();SM.toast(r.ok?'고객이 진행에 동의했어요.':'고객이 주문을 취소했어요.')}
  if(a==='draw'){SM.wantOrder=o.id;SM.go('draw')}
  if(a==='pack'){SM.wantOrder=o.id;SM.go('pack')}
  if(a==='del'){if(!confirm(o.customer+' 님 주문을 삭제할까요?'+(SM.money(o).done?' 추첨 기록과 정산에서도 빠지고, 차감된 재고는 돌아오지 않아요.':'')))return;S().orders=S().orders.filter(function(x){return x!==o});if(editing===o)editing=null;SM.save();SM.views.orders()}});

/* ---------- 스쿱 구성 폼 ---------- */
function form(){var o=editing,f=$('#orderForm');
  $('#ofTitle').textContent=o.customer+' 님 스쿱 구성';
  if(o.request){$('#reqBox').hidden=false;$('#reqBox').innerHTML='<div class="who">'+SM.avatarOf(o)+'<b>'+esc(o.customer)+'</b></div><q>'+esc(o.request)+'</q>'+tags(o.prefs)}else $('#reqBox').hidden=true;
  ['customer','char','scoops','price','bMin','bMax','pack','etc'].forEach(function(k){f[k].value=o[k]==null?'':o[k]});
  chips();cands();
}
function chips(){var P=editing.prefs||{},c=[];(P.likes||[]).forEach(function(x){c.push(['char',x,x])});
  if(P.likes&&P.likes[0]&&SIM.CH[P.likes[0]])c.push(['work',SIM.CH[P.likes[0]].work,SIM.CH[P.likes[0]].work+' 전체']);
  (P.kinds||[]).forEach(function(k){c.push(['kind',k,SM.kindName(k)])});if(P.color)c.push(['color',P.color,SIM.COLN[P.color]+' 캐릭터']);
  if(editing.char&&!(P.likes||[]).length)c.push(['char',editing.char,editing.char]);
  $('#chips').innerHTML='<button type="button" data-c=""'+(!filter.chip?' class="on"':'')+'>전체</button>'+c.map(function(x){var on=filter.chip&&filter.chip[0]===x[0]&&filter.chip[1]===x[1];return '<button type="button" data-c="'+x[0]+'|'+esc(x[1])+'"'+(on?' class="on"':'')+'>'+esc(x[2])+'</button>'}).join('')+
    '<button type="button" data-c="checked"'+(filter.chip==='checked'?' class="on"':'')+'>고른 상품</button><label class="chk"><input type="checkbox" id="onlyStock"'+(filter.stock?' checked':'')+'> 재고 있는 것만</label>'}
$('#chips').addEventListener('click',function(e){var c=e.target.dataset.c;if(c==null)return;filter.chip=c==='checked'?'checked':c?c.split('|'):null;chips();cands()});
$('#chips').addEventListener('change',function(e){if(e.target.id==='onlyStock'){filter.stock=e.target.checked;cands()}});
function cands(){var q=$('#candSearch').value.trim().toLowerCase(),ch=filter.chip;
  var list=S().products.filter(function(p){if(picked[p.id])return ch!=='checked'||true;if(ch==='checked')return false;if(filter.stock&&p.stock<1)return false;
    if(q&&(p.name+' '+p.char+' '+SM.workOf(p)).toLowerCase().indexOf(q)<0)return false;
    if(ch){if(ch[0]==='char'&&p.char!==ch[1])return false;if(ch[0]==='work'&&SM.workOf(p)!==ch[1])return false;if(ch[0]==='kind'&&p.kind!==ch[1])return false;if(ch[0]==='color'&&(SIM.CH[p.char]||{}).color!==ch[1])return false}
    return true}).sort(function(a,b){return (picked[b.id]?1:0)-(picked[a.id]?1:0)});
  $('#cands').innerHTML=list.length?list.slice(0,160).map(function(p){var b=SM.bead(p.bead);return '<label class="cand'+(p.stock<1?' out':'')+'"><input type="checkbox" value="'+p.id+'"'+(picked[p.id]?' checked':'')+'>'+SM.pic(p)+
    '<span class="t"><b>'+esc(p.name)+'</b><small><i class="dot" style="background:'+(b?b.color:'#ccc')+'"></i>'+(b?esc(b.name):'구슬 없음')+' · '+SM.SIZES[p.size].n+' '+(p.qMin===p.qMax?p.qMin:p.qMin+'~'+p.qMax)+'개</small><small>재고 '+p.stock+' · 원가 '+won(p.cost)+'</small></span></label>'}).join(''):'<p class="empty">조건에 맞는 상품이 없어요. 필터를 바꾸거나 상품 창고에 등록해 주세요.</p>';
  est()}
$('#candSearch').oninput=cands;
$('#cands').addEventListener('change',function(e){if(e.target.checked)picked[e.target.value]=1;else delete picked[e.target.value];est()});
$('#orderForm').addEventListener('input',function(e){if(e.target.name)est()});
function vals(){var f=$('#orderForm'),n=function(k,d){var v=+f[k].value;return isNaN(v)?d:v};var bMin=Math.max(1,n('bMin',1));
  return {customer:f.customer.value.trim()||'이름 없음',char:f.char.value.trim(),scoops:Math.max(1,Math.min(50,n('scoops',1))),price:Math.max(0,n('price',0)),bMin:bMin,bMax:Math.max(bMin,n('bMax',bMin)),pack:Math.max(0,n('pack',0)),etc:Math.max(0,n('etc',0))}}
function est(){var ids=Object.keys(picked),v=vals(),E=SM.estimate(ids,v),w=[];
  var ps=ids.map(SM.prod).filter(Boolean);if(!ps.length)w.push('추첨할 상품을 하나 이상 체크하세요.');
  var oos=ps.filter(function(p){return p.stock<1});if(oos.length)w.push(oos.map(function(p){return p.name}).join(', ')+'은(는) 재고가 없어 나오지 않아요.');
  var P=editing&&editing.prefs;if(P&&P.dislikes&&P.dislikes.length){var bad=ps.filter(function(p){return P.dislikes.indexOf(p.char)>-1});if(bad.length)w.push('고객이 빼 달라고 한 캐릭터가 들어 있어요: '+bad.map(function(p){return p.name}).join(', '))}
  $('#candWarn').innerHTML=w.map(esc).join('<br>');
  if(!E.rows.length){$('#est').innerHTML='';return}
  var tot=E.cost*v.scoops+v.etc,rev=v.price*v.scoops,pr=rev-tot;
  $('#est').innerHTML='<h3>예상 원가</h3><p class="hint">구슬 확률과 상품 수량으로 계산한 평균값이에요. 스쿱당 구슬 '+E.nBase.toFixed(1)+'개'+(E.extra?' + 하나 더! 평균 '+E.extra.toFixed(1)+'개':'')+'.</p>'+
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>상품</th><th class="n">예상 수량</th><th class="n">개당 원가</th><th class="n">예상 원가</th></tr></thead><tbody>'+E.rows.map(function(r){return '<tr><td><i class="dot" style="background:'+r.b.color+'"></i> '+esc(r.p.name)+'</td><td class="n">'+r.qty.toFixed(1)+'</td><td class="n">'+won(r.unit)+'</td><td class="n">'+won(r.line)+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="est-sum"><dl class="money"><dt>스쿱 1개 상품 원가</dt><dd>'+won(E.goods)+'</dd><dt>포장비</dt><dd>'+won(E.pack)+'</dd><dt>스쿱 1개 원가</dt><dd>'+won(E.cost)+'</dd><dt>판매가</dt><dd>'+won(E.price)+'</dd><dt class="em">스쿱 1개 수익</dt><dd class="em">'+won(E.profit)+' <small>'+SM.pct(E.profit,E.cost)+'</small></dd></dl>'+
    '<dl class="money"><dt>'+v.scoops+'스쿱 원가</dt><dd>'+won(E.cost*v.scoops)+'</dd><dt>기타 비용</dt><dd>'+won(v.etc)+'</dd><dt>예상 매출</dt><dd>'+won(rev)+'</dd><dt class="em">예상 순이익</dt><dd class="em">'+won(pr)+' <small>'+SM.pct(pr,tot)+'</small></dd></dl></div>'}
$('#orderForm').onsubmit=function(e){e.preventDefault();var ids=Object.keys(picked).filter(SM.prod);if(!ids.length){est();return}
  var o=editing,v=vals();Object.keys(v).forEach(function(k){o[k]=v[k]});o.cand=ids;while(o.results.length<o.scoops)o.results.push(null);o.results.length=o.scoops;
  if(o.status==='new')o.status='ready';SM.save();editing=null;SM.views.orders();SM.toast('스쿱 구성을 저장했어요. 추첨하러 가기를 누르세요.')};
$('#ofCancel').onclick=function(){editing=null;SM.views.orders()};

/* ---------- 후기 ---------- */
SM.finish=function(o){var c=SM.cust(o.custId);if(!c)return;o.review=SIM.review({results:o.results.map(function(r){return r&&r.items}),prefs:o.prefs},c,S().products)};
SM.reviewHtml=function(o){var r=o.review,c=SM.cust(o.custId);return '<div class="review"><div class="rv-h"><span class="stars" aria-label="별 '+r.stars+'개">'+'★★★★★'.slice(0,r.stars)+'<i>'+'★★★★★'.slice(r.stars)+'</i></span>'+(c?'<small>'+esc(c.nick)+'</small>':'')+'</div><p>'+esc(r.text)+'</p></div>'};

/* ---------- 고객 ---------- */
SM.views.customers=function(){var q=$('#custSearch').value.trim().toLowerCase();
  var cs=S().customers.filter(function(c){return !q||(c.name+' '+c.nick+' '+c.likes.join(' ')).toLowerCase().indexOf(q)>-1}).sort(function(a,b){return b.orders.length-a.orders.length||b.created-a.created});
  $('#custList').innerHTML=cs.length?cs.map(function(c){var os=c.orders.map(SM.order).filter(Boolean),spent=os.reduce(function(a,o){return a+SM.money(o).rev},0);
    return '<article class="cust"><div class="hd">'+SIM.avatar(c,'lg')+'<div><b>'+esc(c.name)+(os.length>1?'<span class="badge">단골</span>':'')+'</b><small>'+esc(c.nick)+'</small><small>'+SIM.PERSONAS[c.persona]+'</small></div></div>'+
    '<dl><dt>좋아함</dt><dd>'+(c.likesWork?esc(c.likesWork)+' 캐릭터 전부':esc(c.likes.join(', '))||'정해 둔 캐릭터 없음')+'</dd>'+(c.dislikes.length?'<dt>싫어함</dt><dd>'+esc(c.dislikes.join(', '))+'</dd>':'')+
    (c.kinds.length?'<dt>굿즈 취향</dt><dd>'+c.kinds.map(SM.kindName).join(', ')+'</dd>':'')+'<dt>구매</dt><dd>'+os.length+'건 · '+won(spent)+'</dd></dl>'+
    '<ul class="hist">'+os.slice().reverse().map(function(o){return '<li>'+new Date(o.created).toLocaleDateString('ko-KR')+' · '+o.scoops+'스쿱 · '+(STATUS[o.status]||STATUS.new)[0]+(o.review?' · <span class="stars">'+'★★★★★'.slice(0,o.review.stars)+'</span>':'')+'</li>'}).join('')+'</ul></article>'}).join(''):'<p class="empty">아직 고객이 없어요. 주문 관리에서 가상 고객 받기를 눌러 보세요.</p>'};
$('#custSearch').oninput=SM.views.customers;
})();
