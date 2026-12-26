/* 주문 관리: 주문 생성(스토어·가상 고객), 스쿱 구성 확인, 재고 안내, 환불, 배송 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,$$=SM.$$,esc=SM.esc,won=SM.won,S=function(){return SM.S};
var STATUS={new:['구성 확인 필요','new'],ready:['추첨 대기','ready'],drawing:['추첨 중','ready'],done:['추첨 완료','done'],cancel:['취소','cancel']};
var editing=null,li=0,picked={},filter={chip:null,stock:true},ordF='todo';

/* ---------- 주문 만들기 (결제 기록 포함) ---------- */
SM.createOrder=function(d){
  var lines=d.lines.map(function(x){var sc=SM.scoop(x.sid);return {sid:sc.id,name:sc.name,count:x.count,price:sc.price,pack:sc.pack,bMin:sc.bMin,bMax:sc.bMax,beads:JSON.parse(JSON.stringify(sc.beads)),bonus:Object.assign({},sc.bonus),cand:sc.cand.slice(),res:new Array(x.count).fill(null)}});
  var o={id:SM.uid(),created:Date.now(),custId:d.custId||null,customer:d.customer,request:d.request||'',prefs:d.prefs||null,source:d.source||'스토어',postId:d.postId||null,discount:d.discount||0,coupon:d.coupon||null,lines:lines,status:'new',ship:null,packing:null};
  S().orders.push(o);SM.tx('sale',SM.paidOf(o),o.customer+' 님 '+lines.map(function(l){return l.name+' '+l.count+'개'}).join(', '),o.id);
  if(o.postId){var p=S().posts.filter(function(x){return x.id===o.postId})[0];if(p)p.orders.push(o.id)}
  SM.save();SM.snapTrend&&SM.snapTrend();return o};
SM.lineName=function(o){return o.lines.map(function(l){return l.name+' '+l.count+'개'}).join(' · ')};
function stage(o){if(o.status==='cancel')return ['취소','cancel'];if(o.status!=='done')return STATUS[o.status];var p=o.packing||{},s=o.ship||{};
  if(s.state==='delivered')return ['배송 완료','done'];if(s.state==='shipping')return ['배송 중','ready'];if(p.done)return ['배송 대기','new'];return ['포장 대기','new']}
SM.stage=stage;
SM.avatarOf=function(o){var c=SM.cust(o.custId);return c?SIM.avatar(c):'<span class="av ini">'+esc((o.customer||'?').slice(0,1))+'</span>'};

/* 요청한 상품이 창고에 있는지 운영자에게 알려줌 (선택은 하지 않음) */
function stockIssues(o){var P=o.prefs;if(!P)return [];var out=[],ps=S().products;
  if(P.must){var m=SM.genericHave(P.must.char,P.must.kind)[0],nm=(SIM.CH[P.must.char]||{}).work+' '+SM.kindName(P.must.kind)+'('+P.must.char+')';
    if(!m)out.push(nm+'은(는) 창고에 없는 상품이에요.');else if(m.stock<1)out.push(nm+' 품절');else if(m.stock<3)out.push(nm+' 재고 '+m.stock+'개');
    else if(!o.lines.some(function(l){return l.cand.indexOf(m.id)>-1}))out.push(nm+'은(는) 주문한 스쿱 후보에 없어요.')}
  (P.likes||[]).slice(0,3).forEach(function(ch){var have=SM.genericHave(ch).filter(function(p){return p.stock>0});if(!have.length)out.push((SIM.CH[ch]||{}).work+' 상품('+ch+')이 모두 품절이거나 없어요.');
    else if(!o.lines.some(function(l){return l.cand.some(function(id){var p=SM.prod(id);return p&&p.char===ch&&p.stock>0})}))out.push(ch+' 상품이 주문한 스쿱 후보에 없어요.')});
  (P.kinds||[]).forEach(function(k){if(!ps.some(function(p){return p.kind===k&&p.stock>0&&(!P.likes.length||P.likes.indexOf(p.char)>-1)}))out.push('원하는 '+SM.kindName(k)+'이(가) 재고에 없어요.')});
  return out}
SM.tagsOf=function(P){if(!P)return '';var t=[];(P.likes||[]).forEach(function(x){t.push('<span class="tag">'+esc(x)+'</span>')});(P.kinds||[]).forEach(function(k){t.push('<span class="tag">'+SM.kindName(k)+'</span>')});(P.tags||[]).forEach(function(x){t.push('<span class="tag lil">'+esc(x)+'</span>')});
  if(P.color)t.push('<span class="tag">'+SIM.COLN[P.color]+'</span>');(P.dislikes||[]).forEach(function(x){t.push('<span class="tag no">'+esc(x)+' 제외</span>')});(P.avoid||[]).forEach(function(k){t.push('<span class="tag no">'+SM.kindName(k)+' 제외</span>')});
  if(P.f&&P.f.noDup)t.push('<span class="tag">중복 적게</span>');if(P.f&&P.f.smallMany)t.push('<span class="tag">작은 굿즈 여러 개</span>');return t.length?'<div class="tags">'+t.join('')+'</div>':''};

function inFilter(o){var st=stage(o)[0];if(ordF==='all')return true;if(ordF==='ship')return st==='배송 대기'||st==='배송 중';if(ordF==='done')return st==='배송 완료'||st==='취소';return st!=='배송 완료'&&st!=='취소'&&st!=='배송 대기'&&st!=='배송 중'}
SM.views.orders=function(){
  if(SM.opt.f){ordF=SM.opt.f;SM.opt.f=null}
  $$('#ordFilter button').forEach(function(b){b.classList.toggle('on',b.dataset.f===ordF)});
  var os=S().orders.filter(inFilter).sort(function(a,b){return b.created-a.created});
  $('#orderList').innerHTML=os.length?os.map(function(o){var c=SM.cust(o.custId),st=stage(o),m=SM.money(o),iss=o.status==='new'||o.status==='ready'?stockIssues(o):[],pk=o.packing||{},sh=o.ship||{};
    var u=SM.packUnits?SM.packUnits(o):{got:0,need:0};
    return '<article class="ord" data-id="'+o.id+'"><header>'+SM.avatarOf(o)+'<div class="who"><b>'+esc(o.customer)+(c?' <span class="grade g'+SM.grade(c).k+'">'+SM.grade(c).n+'</span>':'')+'</b><small>'+(c?esc(c.nick)+' · '+SIM.PERSONAS[c.persona]+(c.styleName?' · '+c.styleName+' 말투':''):'스토어 주문')+' · '+esc(o.source)+' · '+SM.date(o.created)+'</small></div><em class="pill '+st[1]+'">'+st[0]+'</em></header>'+
      '<p class="olines">'+o.lines.map(function(l){return '<span>'+esc(l.name)+' <b>×'+l.count+'</b></span>'}).join('')+'<span class="mut">'+won(SM.paidOf(o))+(o.refunded?' 환불됨':'')+'</span></p>'+
      (o.request?'<q class="rq">'+esc(o.request)+'</q>':'')+SM.tagsOf(o.prefs)+
      (m.done?'<p class="facts">추첨 '+m.done+'/'+SM.total(o)+' · 상품 원가 '+won(m.goods)+' · 수익 '+won(m.profit)+(o.status==='done'&&!pk.done?' · 포장 '+u.got+'/'+u.need:'')+'</p>':'')+
      (iss.length?'<p class="warn">'+iss.map(esc).join('<br>')+'</p>':'')+
      (o.notice?'<p class="note"><b>재고 안내</b> '+esc(o.notice.text)+(o.notice.reply?'<br><b>답장</b> '+esc(o.notice.reply):'')+'</p>':'')+
      (o.review?SM.reviewHtml(o,true):'')+
      '<div class="btns">'+(o.status==='new'?'<button class="btn primary sm" data-a="edit">스쿱 구성 확인</button>':'')+
      (o.status==='ready'&&!m.done?'<button class="btn ghost sm" data-a="edit">후보 수정</button>':'')+
      (o.status==='new'&&!o.notice&&o.custId?'<button class="btn sub sm" data-a="notice">재고 부족 안내</button>':'')+
      (o.status==='ready'||o.status==='drawing'?'<button class="btn primary sm" data-a="draw">추첨하러 가기</button>':'')+
      (o.status==='done'&&!pk.done?'<button class="btn primary sm" data-a="pack">포장하러 가기</button>':'')+
      (pk.done&&!sh.state?'<button class="btn primary sm" data-a="ship">배송 시작 ('+won(S().cfg.ship)+')</button>':'')+(o.packing&&o.packing.done&&o.status!=='cancel'?'<button class="btn ghost sm" data-a="label">라벨 인쇄</button>':'')+
      (sh.state==='shipping'?'<button class="btn primary sm" data-a="deliv">배송 완료 처리</button>':'')+
      (!o.refunded&&o.status!=='cancel'&&sh.state!=='delivered'?'<button class="btn ghost sm" data-a="refund">환불</button>':'')+
      (o.status==='cancel'&&!m.done?'<button class="btn ghost sm" data-a="del">목록에서 숨기기</button>':'')+'</div></article>'}).join(''):'<p class="empty">'+(ordF==='todo'?'처리할 주문이 없어요. 가상 고객 받기를 눌러 손님을 불러 보세요.':'해당하는 주문이 없어요.')+'</p>';
  $('#orderForm').hidden=!editing;if(editing)form();SM.badge();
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
  var sale=SM.onSale();if(!sale.length){SM.toast('판매 중인 스쿱이 없어 손님이 그냥 돌아갔어요. 스쿱 관리에서 판매를 열어 주세요.');return null}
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
  if(a==='edit'){editing=o;li=0;loadPicked();filter={chip:null,stock:true};SM.views.orders();$('#orderForm').scrollIntoView({behavior:'smooth',block:'start'})}
  if(a==='notice'){var iss=stockIssues(o),txt=iss.length?iss.join(' ')+' 있는 상품으로 구성해도 될까요?':'요청하신 상품 재고가 넉넉하지 않아요. 비슷한 상품으로 구성해도 될까요?',r=SIM.noticeReply(SM.cust(o.custId));
    o.notice={text:txt,reply:r.text,ok:r.ok};if(!r.ok)refund(o,'재고 부족으로 취소');SM.save();SM.views.orders();SM.toast(r.ok?'고객이 진행에 동의했어요.':'고객이 주문을 취소해 환불했어요.')}
  if(a==='draw')SM.go('draw',{id:o.id});
  if(a==='pack')SM.go('pack',{id:o.id});
  if(a==='ship'){if(!SM.pay('ship',S().cfg.ship,o.customer+' 님 배송비',o.id))return;o.ship={state:'shipping',at:Date.now(),fee:S().cfg.ship};SM.save();SM.views.orders();SM.toast('송장을 붙이고 발송했어요.')}
  if(a==='deliv'){o.ship.state='delivered';o.ship.deliveredAt=Date.now();SM.makeReview(o);SM.save();SM.views.orders();SM.toast(o.customer+' 님이 상품을 받고 후기를 남겼어요.')}
  if(a==='refund'){if(!confirm(o.customer+' 님 주문 '+won(SM.paidOf(o))+'을 환불할까요?'+(SM.done(o)?' 이미 추첨한 상품의 재고는 돌아오지 않아요.':'')))return;if(refund(o,'운영자 환불'))SM.views.orders()}
  if(a==='del'){o.hidden=true;S().orders=S().orders.filter(function(x){return x!==o});S().archived=(S().archived||[]).concat([o]);SM.save();SM.views.orders()}});
function refund(o,why){var amt=SM.paidOf(o);if(!SM.pay('refund',amt,o.customer+' 님 '+why,o.id))return false;o.refunded=true;if(!SM.done(o))o.status='cancel';if(editing===o)editing=null;SM.save();return true}

/* ---------- 스쿱 구성 확인 (줄마다 후보 상품) ---------- */
function loadPicked(){picked={};editing.lines.forEach(function(l,i){picked[i]={};l.cand.forEach(function(id){picked[i][id]=1})})}
function form(){var o=editing;$('#ofTitle').textContent=o.customer+' 님 스쿱 구성';
  if(o.request){$('#reqBox').hidden=false;$('#reqBox').innerHTML='<div class="who">'+SM.avatarOf(o)+'<b>'+esc(o.customer)+'</b></div><q>'+esc(o.request)+'</q>'+SM.tagsOf(o.prefs)}else $('#reqBox').hidden=true;
  $('#lineSeg').innerHTML=o.lines.map(function(l,i){return '<button type="button" data-l="'+i+'"'+(i===li?' class="on"':'')+'>'+esc(l.name)+' ×'+l.count+'</button>'}).join('');
  var l=o.lines[li];$('#lineInfo').innerHTML='스쿱 설정을 따라요: 판매가 '+won(l.price)+' · 구슬 '+l.bMin+'~'+l.bMax+'개 · 하나 더! '+(l.bonus.on?l.bonus.prob+'%':'끔')+' · 포장비 '+won(l.pack)+'. 처음 후보는 스쿱 관리에서 지정한 목록이에요.';
  chips();cands()}
$('#lineSeg').onclick=function(e){var i=e.target.dataset.l;if(i==null)return;li=+i;form()};
function chips(){var P=editing.prefs||{},c=[];(P.likes||[]).forEach(function(x){c.push(['char',x,x])});
  if(P.likes&&P.likes[0]&&SIM.CH[P.likes[0]])c.push(['work',SIM.CH[P.likes[0]].work,SIM.CH[P.likes[0]].work+' 전체']);
  (P.kinds||[]).forEach(function(k){c.push(['kind',k,SM.kindName(k)])});if(P.color)c.push(['color',P.color,SIM.COLN[P.color]+' 캐릭터']);
  $('#chips').innerHTML='<button type="button" data-c=""'+(!filter.chip?' class="on"':'')+'>전체</button>'+c.map(function(x){var on=filter.chip&&filter.chip[0]===x[0]&&filter.chip[1]===x[1];return '<button type="button" data-c="'+x[0]+'|'+esc(x[1])+'"'+(on?' class="on"':'')+'>'+esc(x[2])+'</button>'}).join('')+
    '<button type="button" data-c="checked"'+(filter.chip==='checked'?' class="on"':'')+'>고른 상품</button><label class="chk"><input type="checkbox" id="onlyStock"'+(filter.stock?' checked':'')+'> 재고 있는 것만</label>'}
$('#chips').addEventListener('click',function(e){var c=e.target.dataset.c;if(c==null)return;filter.chip=c==='checked'?'checked':c?c.split('|'):null;chips();cands()});
$('#chips').addEventListener('change',function(e){if(e.target.id==='onlyStock'){filter.stock=e.target.checked;cands()}});
function cands(){var q=$('#candSearch').value.trim().toLowerCase(),ch=filter.chip,pk=picked[li];
  var list=S().products.filter(function(p){if(pk[p.id])return true;if(ch==='checked')return false;if(filter.stock&&p.stock<1)return false;
    if(q&&(p.name+' '+p.char+' '+SM.workOf(p)).toLowerCase().indexOf(q)<0)return false;
    if(ch){if(ch[0]==='char'&&p.char!==ch[1])return false;if(ch[0]==='work'&&SM.workOf(p)!==ch[1])return false;if(ch[0]==='kind'&&p.kind!==ch[1])return false;if(ch[0]==='color'&&(SIM.CH[p.char]||{}).color!==ch[1])return false}
    return true}).sort(function(a,b){return (pk[b.id]?1:0)-(pk[a.id]?1:0)});
  $('#cands').innerHTML=SM.candTiles(list.slice(0,200),pk);est()}
SM.candTiles=function(list,pk){return list.length?list.map(function(p){var b=SM.bead(p.bead);return '<label class="cand'+(p.stock<1?' out':'')+'"><input type="checkbox" value="'+p.id+'"'+(pk[p.id]?' checked':'')+'>'+SM.pic(p)+
    '<span class="t"><b>'+esc(p.name)+'</b><small><i class="dot" style="background:'+(b?b.color:'#ccc')+'"></i>'+(b?esc(b.name):'구슬 없음')+' · '+SM.kindName(p.kind)+' · '+SM.SIZES[p.size].n+'</small><small>재고 '+p.stock+' · 원가 '+won(p.cost)+' · '+(p.qMin===p.qMax?p.qMin:p.qMin+'~'+p.qMax)+'개씩</small></span></label>'}).join(''):'<p class="empty">조건에 맞는 상품이 없어요.</p>'};
$('#candSearch').oninput=cands;
$('#cands').addEventListener('change',function(e){if(e.target.checked)picked[li][e.target.value]=1;else delete picked[li][e.target.value];est()});
function est(){var l=editing.lines[li],ids=Object.keys(picked[li]),E=SM.estimate(Object.assign({},l,{cand:ids})),w=[];
  var ps=ids.map(SM.prod).filter(Boolean);if(!ps.length)w.push('추첨할 상품을 하나 이상 체크하세요.');
  var oos=ps.filter(function(p){return p.stock<1});if(oos.length)w.push(oos.map(function(p){return p.name}).join(', ')+'은(는) 재고가 없어 나오지 않아요.');
  var P=editing.prefs;if(P&&P.dislikes&&P.dislikes.length){var bad=ps.filter(function(p){return P.dislikes.indexOf(p.char)>-1});if(bad.length)w.push('고객이 빼 달라고 한 캐릭터가 들어 있어요: '+bad.map(function(p){return p.name}).join(', '))}
  $('#candWarn').innerHTML=w.map(esc).join('<br>');$('#est').innerHTML=SM.estHtml(E,l.count,0)}
SM.estHtml=function(E,count,etc){if(!E.rows.length)return '';var tot=E.cost*count+(etc||0),rev=E.price*count,pr=rev-tot;
  return '<h3>예상 원가</h3><p class="hint">구슬 확률과 상품 수량으로 계산한 평균값이에요. 스쿱당 구슬 '+E.nBase.toFixed(1)+'개'+(E.extra?' + 하나 더! 평균 '+E.extra.toFixed(1)+'개':'')+'.</p>'+
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>상품</th><th class="n">예상 수량</th><th class="n">개당 원가</th><th class="n">예상 원가</th></tr></thead><tbody>'+E.rows.map(function(r){return '<tr><td><i class="dot" style="background:'+r.b.color+'"></i> '+esc(r.p.name)+'</td><td class="n">'+r.qty.toFixed(1)+'</td><td class="n">'+won(r.unit)+'</td><td class="n">'+won(r.line)+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="est-sum"><dl class="money"><dt>스쿱 1개 상품 원가</dt><dd>'+won(E.goods)+'</dd><dt>포장비</dt><dd>'+won(E.pack)+'</dd><dt>스쿱 1개 원가</dt><dd>'+won(E.cost)+'</dd><dt>판매가</dt><dd>'+won(E.price)+'</dd><dt class="em">스쿱 1개 수익</dt><dd class="em">'+won(E.profit)+' <small>'+SM.pct(E.profit,E.cost)+'</small></dd></dl>'+
    '<dl class="money"><dt>'+count+'개 원가</dt><dd>'+won(E.cost*count)+'</dd>'+(etc?'<dt>기타 비용</dt><dd>'+won(etc)+'</dd>':'')+'<dt>예상 매출</dt><dd>'+won(rev)+'</dd><dt class="em">예상 순이익</dt><dd class="em">'+won(pr)+' <small>'+SM.pct(pr,tot)+'</small></dd></dl></div>'};
$('#orderForm').onsubmit=function(e){e.preventDefault();var o=editing,bad=o.lines.filter(function(l,i){return !Object.keys(picked[i]).filter(SM.prod).length});
  if(bad.length){SM.toast(bad.map(function(l){return l.name}).join(', ')+'에 후보 상품을 골라 주세요.');return}
  o.lines.forEach(function(l,i){l.cand=Object.keys(picked[i]).filter(SM.prod)});if(o.status==='new')o.status='ready';SM.save();editing=null;SM.views.orders();SM.toast('스쿱 구성을 확인했어요. 추첨하러 가기를 누르세요.')};
$('#ofCancel').onclick=function(){editing=null;SM.views.orders()};
})();
