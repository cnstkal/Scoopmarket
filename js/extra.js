/* 추가 운영 기능: 하루 마감, 평판, 클레임, 업적, 쿠폰, 결과 카드, 천장, 재주문, 매입처, 오래 머문 재고, 라벨 인쇄, 화면 설정, 효과음, 백업 알림 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,$$=SM.$$,esc=SM.esc,won=SM.won,S=function(){return SM.S},DAY=864e5;
var cfg=S().cfg;if(!cfg.started)cfg.started=(S().ledger[0]||{}).at||Date.now();
['claims','coupons','vendorInfo','ach'].forEach(function(k){if(!S()[k])S()[k]=k==='vendorInfo'||k==='ach'?{}:[]});
if(!S().coupons.length&&!cfg.couponSeeded){cfg.couponSeeded=1;S().coupons.push({id:SM.uid(),name:'첫 구매 10% 할인',type:'pct',val:10,target:'first',code:'',min:0,on:true},{id:SM.uid(),name:'단골 감사 2,000원',type:'won',val:2000,target:'regular',code:'',min:0,on:false})}

/* ---------- 화면 설정 · 효과음 ---------- */
var UK='scoopmarket-ui',UI=Object.assign({theme:'light',speed:'normal',sound:true,vol:.5,backup:3},JSON.parse(localStorage.getItem(UK)||'{}'));
function applyUI(){var dark=UI.theme==='dark'||(UI.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.speed=UI.speed;var f=$('#fast');if(f&&!f.dataset.touched)f.checked=UI.speed==='fast'}
function saveUI(){localStorage.setItem(UK,JSON.stringify(UI));applyUI()}
applyUI();if($('#fast'))$('#fast').addEventListener('change',function(){this.dataset.touched=1});
var AC=null;function ctx(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,d,type,v,f2){var a=ctx();if(!a)return;var o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,a.currentTime+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+t0+d);
  g.gain.setValueAtTime(0,a.currentTime+t0);g.gain.linearRampToValueAtTime((v||.3)*UI.vol,a.currentTime+t0+.01);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t0+d);o.connect(g).connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+d+.05)}
function noise(t0,d,v,lo,hi){var a=ctx();if(!a)return;var n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(var i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);
  var s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(lo,a.currentTime+t0);f.frequency.exponentialRampToValueAtTime(hi,a.currentTime+t0+d);g.gain.value=(v||.3)*UI.vol;s.connect(f).connect(g).connect(a.destination);s.start(a.currentTime+t0)}
SM.sfx=function(k){if(!UI.sound)return;try{
  if(k==='roll'){for(var i=0;i<6;i++)tone(900+Math.random()*700,i*.05,.05,'triangle',.12)}
  else if(k==='pop'){tone(520,0,.12,'sine',.3,980)}
  else if(k==='bonus'){[660,880,1100,1320].forEach(function(f,i){tone(f,i*.07,.18,'triangle',.22)})}
  else if(k==='tape'){noise(0,.45,.35,500,3200)}
  else if(k==='drop'){tone(180,0,.12,'sine',.35,90)}
  else if(k==='coin'){tone(1320,0,.08,'square',.12);tone(1760,.07,.18,'square',.12)}
  else if(k==='done'){[523,659,784].forEach(function(f,i){tone(f,i*.09,.3,'sine',.25)})}
  else if(k==='ach'){[784,988,1175,1568].forEach(function(f,i){tone(f,i*.08,.25,'triangle',.2)})}}catch(e){}};
$('#setBtn').onclick=function(){var p=$('#setPanel');p.hidden=!p.hidden;if(!p.hidden){var f=p.querySelector('form');f.theme.value=UI.theme;f.speed.value=UI.speed;f.sound.checked=UI.sound;f.vol.value=UI.vol;f.backup.value=UI.backup}};
$('#setPanel form').addEventListener('input',function(e){var f=e.currentTarget;UI.theme=f.theme.value;UI.speed=f.speed.value;UI.sound=f.sound.checked;UI.vol=+f.vol.value;UI.backup=Math.max(1,+f.backup.value||3);saveUI();if(e.target.name==='vol'||e.target.name==='sound')SM.sfx('pop')});
$('#setPanel form').onsubmit=function(e){e.preventDefault();$('#setPanel').hidden=true};
document.addEventListener('click',function(e){var p=$('#setPanel');if(!p.hidden&&!e.target.closest('#setPanel,#setBtn'))p.hidden=true});

/* ---------- 평판 ---------- */
SM.rep=function(){var t=Date.now(),rs=S().orders.filter(function(o){return o.review&&t-o.review.at<30*DAY}),sh=S().orders.filter(function(o){return o.ship&&t-o.ship.at<30*DAY});
  var avg=rs.length?rs.reduce(function(a,o){return a+o.review.stars},0)/rs.length:3.8,days=sh.length?sh.reduce(function(a,o){return a+(o.ship.at-o.created)/DAY},0)/sh.length:1.5;
  var open=S().claims.filter(function(c){return c.state==='open'}).length,done=S().claims.filter(function(c){return c.state==='done'&&t-c.at<30*DAY}).length;
  var v=Math.round(Math.max(5,Math.min(100,52+(avg-3.6)*20-Math.max(0,days-2)*6-open*3+done*2+Math.min(8,rs.length/3))));
  return {v:v,avg:avg,days:days,open:open,n:rs.length,tier:v>=78?'인기 가게':v>=58?'좋음':v>=35?'보통':'주의 필요'}};
SM.backRate=function(){return .2+SM.rep().v/100*.35};

/* ---------- 클레임 ---------- */
var CL=['상품 하나가 살짝 찍혀서 왔어요. 확인 부탁드려요.','요청한 캐릭터가 거의 안 들어 있어서 아쉬워요.','배송이 생각보다 오래 걸렸어요.','포장이 헐거워서 안에서 굴러다녔어요.','같은 상품이 너무 많이 겹쳤어요. 교환 가능할까요?'];
var _mr=SM.makeReview;SM.makeReview=function(o){var r=_mr.apply(this,arguments);if(o.review&&o.review.stars<=2&&!S().claims.some(function(c){return c.oid===o.id})){
  var txt=o.review.pack<=2?CL[3]:o.review.ship<=2?CL[2]:o.review.comp<=2?CL[1]:SIM.pick(CL);S().claims.push({id:SM.uid(),oid:o.id,cust:o.customer,custId:o.custId,text:txt,at:Date.now(),state:'open'});SM.save()}return r};
function claimHtml(c){var o=SM.order(c.oid),amt=o?Math.round(SM.paidOf(o)*.3/100)*100:0;
  return '<div class="claim'+(c.state==='done'?' done':'')+'"><div class="cl-h"><b>'+esc(c.cust)+' 님 문의</b><small>'+SM.date(c.at)+(o&&o.review?' · ★'+o.review.stars:'')+'</small></div><p>'+esc(c.text)+'</p>'+
    (c.state==='done'?'<p class="okmsg">'+esc(c.how)+'(으)로 해결했어요.</p>':'<div class="cl-a" data-c="'+c.id+'"><button class="btn sub sm" data-how="coupon">사과 쿠폰 3,000원</button><button class="btn ghost sm" data-how="refund">부분 환불 '+won(amt)+'</button><button class="btn ghost sm" data-how="resend">추가 발송 ('+won(cfg.ship)+'+상품)</button></div>')+'</div>'}
SM.claimsHtml=function(all){var l=S().claims.filter(function(c){return all||c.state==='open'}).slice().reverse();return l.length?l.slice(0,all?40:4).map(claimHtml).join(''):'<p class="empty">처리할 문의가 없어요.</p>'};
document.addEventListener('click',function(e){var b=e.target.closest('[data-how]');if(!b)return;var c=S().claims.filter(function(x){return x.id===b.parentNode.dataset.c})[0];if(!c||c.state!=='open')return;var o=SM.order(c.oid),cu=SM.cust(c.custId),how=b.dataset.how;
  if(how==='coupon'){if(cu){cu.coupons=(cu.coupons||[]).concat([{name:'사과 쿠폰',type:'won',val:3000}])}c.how='사과 쿠폰'}
  if(how==='refund'){var amt=o?Math.round(SM.paidOf(o)*.3/100)*100:0;if(!SM.pay('refund',amt,c.cust+' 님 부분 환불',c.oid))return;c.how='부분 환불 '+won(amt)}
  if(how==='resend'){var ps=o?SM.items(o).map(function(x){return SM.prod(x.pid)}).filter(function(p){return p&&p.stock>0}):[];ps.sort(function(a,b){return a.cost-b.cost});var p=ps[0]||S().products.filter(function(p){return p.stock>0}).sort(function(a,b){return a.cost-b.cost})[0];
    if(!SM.payNeg('ship',cfg.ship,c.cust+' 님 추가 발송',c.oid))return;if(p){p.stock--;SM.tx('expense',0,c.cust+' 님 추가 발송 상품: '+p.name+' 1개 (원가 '+won(p.cost)+')',c.oid)}c.how='추가 발송'+(p?' ('+p.name+')':'')}
  c.state='done';c.doneAt=Date.now();if(o&&o.review){o.review.reply=o.review.reply||'불편을 드려 죄송해요. '+c.how+'(으)로 도와드렸어요. 다음 스쿱은 더 꼼꼼히 챙길게요.';if(SM.rnd()<.6)o.review.again=true}
  SM.save();SM.toast('문의를 해결했어요. 평판이 조금 회복돼요.');SM.go(SM.cur,SM.opt)});

/* ---------- 쿠폰 · 할인 ---------- */
SM.bestCoupon=function(d){var sub=d.lines.reduce(function(a,x){var sc=SM.scoop(x.sid);return a+(sc?sc.price*x.count:0)},0),cnt=d.lines.reduce(function(a,x){return a+x.count},0),cu=SM.cust(d.custId),
  prev=S().orders.filter(function(o){return cu?o.custId===cu.id:(o.customer===d.customer&&!o.custId)}).length,best=null;
  var amt=function(c){return Math.min(sub,c.type==='pct'?Math.round(sub*c.val/100/10)*10:c.val)};
  S().coupons.forEach(function(c){if(!c.on||cnt<(c.min||0))return;var ok=c.target==='all'||(c.target==='first'&&!prev)||(c.target==='regular'&&prev>=2)||(c.target==='code'&&d.code&&d.code.toUpperCase()===String(c.code).toUpperCase())||(c.target==='bundle'&&cnt>=(c.min||2));
    if(ok){var a=amt(c);if(!best||a>best.amt)best={c:c,amt:a}}});
  ((cu&&cu.coupons)||[]).forEach(function(c,i){var a=amt(c);if(!best||a>best.amt)best={c:c,amt:a,own:i}});return best};
var _co=SM.createOrder;SM.createOrder=function(d){if(d.discount==null){var b=SM.bestCoupon(d);if(b&&b.amt>0){d.discount=b.amt;d.coupon=b.c.name;if(b.own!=null){var cu=SM.cust(d.custId);cu.coupons.splice(b.own,1)}}}
  var o=_co.call(this,d);if(d.source==='스토어')SM.sfx('coin');return o};
function couponView(){var used={};S().orders.forEach(function(o){if(o.coupon){var u=used[o.coupon]=used[o.coupon]||{n:0,amt:0};u.n++;u.amt+=o.discount}});
  var T={all:'모든 주문',first:'첫 구매',regular:'단골 (3회째부터)',code:'코드 입력',bundle:'묶음 구매'};
  $('#cpList').innerHTML=S().coupons.length?'<table class="tbl"><thead><tr><th>쿠폰</th><th>대상</th><th class="n">할인</th><th class="n">사용</th><th class="n">할인액</th><th></th></tr></thead><tbody>'+S().coupons.map(function(c){var u=used[c.name]||{n:0,amt:0};
    return '<tr><td><b>'+esc(c.name)+'</b>'+(c.code?' <code>'+esc(c.code)+'</code>':'')+'</td><td>'+T[c.target]+(c.min?' · '+c.min+'개 이상':'')+'</td><td class="n">'+(c.type==='pct'?c.val+'%':won(c.val))+'</td><td class="n">'+u.n+'건</td><td class="n">'+won(u.amt)+'</td><td class="n"><label class="chk"><input type="checkbox" data-cp="'+c.id+'"'+(c.on?' checked':'')+'> 사용</label> <button class="x" data-cpdel="'+c.id+'">삭제</button></td></tr>'}).join('')+'</tbody></table>':'<p class="empty">쿠폰이 없어요.</p>'}
$('#cpForm').onsubmit=function(e){e.preventDefault();var f=e.target,v=Math.max(0,+f.val.value||0);if(!v)return;S().coupons.push({id:SM.uid(),name:f.name.value.trim()||'할인 쿠폰',type:f.type.value,val:f.type.value==='pct'?Math.min(90,v):v,target:f.target.value,code:f.code.value.trim().toUpperCase(),min:Math.max(0,+f.min.value||0),on:true});f.reset();SM.save();couponView();SM.toast('쿠폰을 만들었어요.')};
$('#cpList').addEventListener('change',function(e){var c=S().coupons.filter(function(x){return x.id===e.target.dataset.cp})[0];if(c){c.on=e.target.checked;SM.save()}});
$('#cpList').addEventListener('click',function(e){var id=e.target.dataset.cpdel;if(!id)return;S().coupons=S().coupons.filter(function(x){return x.id!==id});SM.save();couponView()});

/* ---------- 천장: 이 스쿱 N번 안에 지정 구슬 1번 보장 ---------- */
var _ds=SM.drawScoop;SM.drawScoop=function(l){var sc=SM.scoop(l.sid),P=(sc&&sc.pity)||l.pity;if(!sc||!P||!P.on||!P.bead||!SM.bead(P.bead))return _ds(l);
  var cnt=sc.pityCount||0,forced=cnt>=P.n-1,keep;l.beads=l.beads||{};
  if(forced){keep=l.beads[P.bead]?JSON.stringify(l.beads[P.bead]):null;var c=SM.cfgOf(l,SM.bead(P.bead));l.beads[P.bead]={prob:Math.max(5,c.prob),cMin:Math.max(1,c.cMin),cMax:Math.max(1,c.cMax)}}
  var r=_ds(l);if(forced){if(keep)l.beads[P.bead]=JSON.parse(keep);else delete l.beads[P.bead]}
  if(r){if(r.items.some(function(x){return x.bead===P.bead})){sc.pityCount=0;if(forced)r.pity=true}else sc.pityCount=cnt+1}return r};

/* ---------- 업적 ---------- */
var maxBonus=function(){var m=0;S().orders.forEach(function(o){SM.units(o).forEach(function(u){if(u.r)m=Math.max(m,u.r.bonusUsed)})});return m},sold=function(){return S().orders.reduce(function(a,o){return a+SM.done(o)},0)};
var ACH=[['first','첫 주문','첫 손님이 스쿱을 샀어요.',function(){return S().orders.length>0}],
 ['ship10','배송 10건','상자 10개를 보냈어요.',function(){return S().orders.filter(function(o){return o.ship}).length>=10}],
 ['scoop100','스쿱 100개','추첨한 스쿱이 100개를 넘었어요.',function(){return sold()>=100}],
 ['bonus3','하나 더! 3연속','한 스쿱에서 추가 추첨이 3번 나왔어요.',function(){return maxBonus()>=3}],
 ['vip','첫 VIP','VIP 손님이 생겼어요.',function(){return S().customers.some(function(c){return SM.grade(c).k===3})}],
 ['star5','별 다섯 개','처음으로 5점 리뷰를 받았어요.',function(){return S().orders.some(function(o){return o.review&&o.review.stars===5})}],
 ['avg45','평점 4.5','리뷰 10개 이상, 평균 4.5점 이상이에요.',function(){var r=SM.allReviews();return r.length>=10&&r.reduce(function(a,o){return a+o.review.stars},0)/r.length>=4.5}],
 ['claim','위기 대응','손님 문의를 해결했어요.',function(){return S().claims.some(function(c){return c.state==='done'})}],
 ['po','첫 입고','상품을 처음 재입고했어요.',function(){return S().pos.some(function(p){return p.status==='done'})}],
 ['net50','월 순이익 50만원','한 달 순이익이 50만원을 넘었어요.',function(){return SM.month&&SM.month(SM.day().slice(0,7)).net>=500000}],
 ['cash2m','자금 200만원','보유 현금이 200만원이 됐어요.',function(){return SM.cash()>=2000000}],
 ['rep80','인기 가게','평판이 80점을 넘었어요.',function(){return SM.rep().v>=80}],
 ['week','일주일 운영','하루 마감을 7번 했어요.',function(){return (cfg.days||0)>=7}],
 ['scoops5','스쿱 다섯 종','판매 중인 스쿱이 5종 이상이에요.',function(){return SM.onSale().length>=5}]];
var achT=null;function checkAch(){clearTimeout(achT);achT=setTimeout(function(){var got=[];ACH.forEach(function(a){if(!S().ach[a[0]]){try{if(a[3]()){S().ach[a[0]]=Date.now();got.push(a[1])}}catch(e){}}});if(got.length){localStorage.setItem(SM.KEY,JSON.stringify(S()));SM.sfx('ach');SM.toast('업적 달성: '+got.join(', '))}},400)}
var _save=SM.save;SM.save=function(){_save.apply(this,arguments);checkAch()};
function achHtml(){var n=ACH.filter(function(a){return S().ach[a[0]]}).length;return '<div class="sect-h"><h3>업적 <small>'+n+' / '+ACH.length+'</small></h3></div><div class="ach">'+ACH.map(function(a){var t=S().ach[a[0]];return '<div class="'+(t?'on':'')+'"><b>'+a[1]+'</b><small>'+(t?SM.date(t)+' 달성':a[2])+'</small></div>'}).join('')+'</div>'}

/* ---------- 재주문 알림 · 매입처 · 오래 머문 재고 (발주 화면) ---------- */
var minOf=function(p){return p.minStock==null?0:p.minStock};
function lastOut(){var m={};S().orders.forEach(function(o){SM.units(o).forEach(function(u){if(u.r)u.r.items.forEach(function(x){m[x.pid]=Math.max(m[x.pid]||0,u.r.at)})})});return m}
SM.staleList=function(){var t=Date.now(),lo=lastOut(),ended={},live={};S().scoops.forEach(function(sc){var st=SM.scState(sc).st;sc.cand.forEach(function(id){if(st==='end')ended[id]=1;else live[id]=1})});
  return S().products.filter(function(p){if(p.stock<4)return false;var season=ended[p.id]&&!live[p.id],idle=t-(lo[p.id]||p.created||cfg.started)>=21*DAY;p._why=season?'시즌 종료':idle?Math.floor((t-(lo[p.id]||p.created||cfg.started))/DAY)+'일째 안 나감':'';return season||idle}).sort(function(a,b){return b.stock*b.cost-a.stock*a.cost})};
function buyExtra(){var low=S().products.filter(function(p){return p.stock<=minOf(p)}).sort(function(a,b){return a.stock-b.stock});
  $('#reorder').innerHTML=low.length?'<div class="re-all"><label>모두 <input type="number" min="0" inputmode="numeric" value="1" id="reAllQ" aria-label="모든 상품의 재입고 개수">개씩</label><span id="reSum"></span><button type="button" class="btn primary sm" id="reAll">전체 재입고</button></div><ul class="re-l">'+low.map(function(p){return '<li><div class="re-m"><b>'+esc(p.name)+'</b><small><span class="'+(p.stock<1?'neg':'')+'">'+(p.stock<1?'품절':'재고 '+p.stock+'개')+'</span><span>원가 '+won(p.cost)+'</span><label>알림 기준 <input type="number" min="0" inputmode="numeric" data-min="'+p.id+'" value="'+minOf(p)+'"></label></small></div>'+
    '<div class="re-b"><input type="number" min="1" inputmode="numeric" value="1" data-req="'+p.id+'" aria-label="재입고 개수"><button type="button" class="btn sub sm" data-reo="'+p.id+'">재입고</button></div></li>'}).join('')+'</ul>':'<p class="empty">알림 기준 아래로 떨어진 상품이 없어요.</p>';reSum();
  var V={};S().pos.forEach(function(p){if(!p.vendor)return;var k=p.vendor,v=V[k]=V[k]||{n:0,qty:0,total:0,lead:[],last:0,items:{}};v.n++;v.qty+=p.qty;v.total+=p.total;v.last=Math.max(v.last,p.at);v.items[p.name]=1;if(p.status==='done'&&p.doneAt)v.lead.push((p.doneAt-p.at)/DAY)});
  var vk=Object.keys(V).sort(function(a,b){return V[b].total-V[a].total});
  $('#vendorSect').hidden=!vk.length;$('#vendors').innerHTML=vk.length?'<table class="tbl"><thead><tr><th>매입처</th><th class="n">발주</th><th class="n">평균 단가</th><th class="n">실제 배송 기간</th><th class="n">최소 주문 수량</th><th>메모</th></tr></thead><tbody>'+vk.map(function(k){var v=V[k],I=S().vendorInfo[k]||{};
    return '<tr><td><b>'+esc(k)+'</b><small class="mut"> · '+Object.keys(v.items).length+'종 · 최근 '+SM.date(v.last)+'</small></td><td class="n">'+v.n+'건</td><td class="n">'+won(v.total/Math.max(1,v.qty))+'</td><td class="n">'+(v.lead.length?(v.lead.reduce(function(a,b){return a+b},0)/v.lead.length).toFixed(1)+'일':'-')+'</td><td class="n"><input type="number" min="0" class="w5" data-vmin="'+esc(k)+'" value="'+(I.min||'')+'"></td><td><input data-vmemo="'+esc(k)+'" value="'+esc(I.memo||'')+'" placeholder="예: 3만원 이상 무료배송"></td></tr>'}).join('')+'</tbody></table>':'<p class="empty">발주 기록이 쌓이면 매입처별로 비교해 드려요.</p>';
  var st=SM.staleList();
  $('#stale').innerHTML=st.length?'<p class="hint">재고가 오래 머물거나 시즌이 끝난 상품이에요. 초안을 만들면 스쿱 관리에서 후보를 확인하고 직접 저장해요.</p><table class="tbl"><thead><tr><th>상품</th><th>이유</th><th class="n">재고</th><th class="n">묶인 원가</th></tr></thead><tbody>'+st.slice(0,20).map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p._why+'</td><td class="n">'+p.stock+'개</td><td class="n">'+won(p.stock*p.cost)+'</td></tr>'}).join('')+'</tbody></table><div class="row-end"><button class="btn sub" id="staleDraft">할인 스쿱 초안 만들기</button></div>':'<p class="empty">오래 머문 재고가 없어요.</p>'}
function reRows(){return [].map.call(document.querySelectorAll('#reorder [data-req]'),function(i){return {id:i.dataset.req,q:i.value}})}
function reSum(){var el=$('#reSum');if(!el)return;var n=0,sum=0;reRows().forEach(function(x){var p=SM.prod(x.id),q=Math.round(+x.q||0);if(p&&q>0){n++;sum+=Math.round((+p.cost||0)*q)}});el.textContent=n+'종 · '+won(sum);el.classList.toggle('neg',sum>SM.cash())}
$('#v-buy').addEventListener('input',function(e){var t=e.target;if(t.id==='reAllQ')document.querySelectorAll('#reorder [data-req]').forEach(function(i){i.value=t.value});if(t.id==='reAllQ'||t.dataset.req)reSum()});
$('#v-buy').addEventListener('change',function(e){var t=e.target;if(t.dataset.min){var p=SM.prod(t.dataset.min);p.minStock=Math.max(0,+t.value||0);SM.save()}
  if(t.dataset.vmin!=null||t.dataset.vmemo!=null){var k=t.dataset.vmin||t.dataset.vmemo,I=S().vendorInfo[k]=S().vendorInfo[k]||{};if(t.dataset.vmin!=null)I.min=+t.value||0;else I.memo=t.value;SM.save()}});
$('#v-buy').addEventListener('click',function(e){var t=e.target;if(t.id==='reAll'){if(SM.restockAll(reRows()))SM.views.buy();return}if(t.dataset.reo){var q=t.parentNode.querySelector('[data-req]').value;if(SM.restock(t.dataset.reo,q))SM.views.buy()}
  if(t.id==='staleDraft'){var st=SM.staleList().slice(0,30);SM.scoopDraft({name:'재고 정리 할인 스쿱',kind:'가격대 특별',genre:'할인',desc:'오래 머문 재고를 모은 할인 스쿱이에요.',price:Math.max(5000,Math.round(cfg.price*.7/1000)*1000),status:'pause',cand:st.map(function(p){return p.id})});SM.toast('초안을 열었어요. 후보를 확인하고 저장해야 판매돼요.')}});

/* ---------- 결과 카드 ---------- */
function loadImg(src){return new Promise(function(r){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){r(i)};i.onerror=function(){r(null)};i.src=src})}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
async function card(o,li,i){var l=o.lines[li],r=l.res[i];if(!r)return;var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),F='Pretendard, "Apple SD Gothic Neo", sans-serif';
  var gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#E6F5EF');gr.addColorStop(1,'#F1ECF8');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='#2B2D33';g.font='800 40px '+F;g.fillText('scoop market',70,100);g.font='700 64px '+F;g.fillText(o.customer+' 님의 스쿱',70,210);g.fillStyle='#7A7F8A';g.font='34px '+F;g.fillText(l.name+(l.count>1?' · '+(i+1)+'번째':'')+' · '+SM.date(r.at),70,265);
  g.fillStyle='rgba(255,255,255,.85)';rr(g,70,310,W-140,260,40);g.fill();var beads=r.seq.length,bw=Math.min(78,(W-220)/Math.max(1,beads));
  r.seq.forEach(function(e,k){var x=110+k*bw+bw/2,y=440,c=e.t==='bonus'?'#B7A2D8':(SM.bead(r.items[e.i].bead)||{color:'#ccc'}).color,rg=g.createRadialGradient(x-bw*.15,y-bw*.15,2,x,y,bw*.45);rg.addColorStop(0,'#fff');rg.addColorStop(.35,c);rg.addColorStop(1,c);g.fillStyle=rg;g.beginPath();g.arc(x,y,bw*.42,0,7);g.fill();if(e.t==='bonus'){g.fillStyle='#fff';g.font='800 '+Math.round(bw*.32)+'px '+F;g.textAlign='center';g.fillText('+1',x,y+bw*.12);g.textAlign='left'}});
  g.fillStyle='#2B2D33';g.font='600 30px '+F;g.fillText('구슬 '+r.base+'개'+(r.bonusUsed?' + 하나 더! '+r.bonusUsed+'번':'')+(r.pity?' · 보장 구슬':''),110,535);
  var y0=620,rowH=Math.min(110,(H-y0-90)/Math.max(1,r.items.length));
  for(var k=0;k<r.items.length;k++){var x=r.items[k],y=y0+k*rowH,s=rowH-18,ph=SM.PH[x.pid];g.fillStyle='#fff';rr(g,70,y,W-140,rowH-10,24);g.fill();
    var im=ph?await loadImg(ph):null;g.fillStyle=SM.tint((SM.bead(x.bead)||{color:'#ccc'}).color,.3);rr(g,84,y+4,s,s,16);g.fill();if(im){var a=im.width/im.height,dw=a>1?s:s*a,dh=a>1?s/a:s;g.drawImage(im,84+(s-dw)/2,y+4+(s-dh)/2,dw,dh)}
    g.fillStyle='#2B2D33';g.font='700 '+Math.round(Math.min(36,rowH*.34))+'px '+F;g.fillText(x.name+(x.bonus?'  ✦':''),84+s+26,y+rowH*.48);g.fillStyle='#7A7F8A';g.font=Math.round(Math.min(28,rowH*.26))+'px '+F;g.fillText(x.qty+'개'+(x.bonus?' · 하나 더! 보너스':''),84+s+26,y+rowH*.8)}
  g.fillStyle='#7A7F8A';g.font='28px '+F;g.fillText('구슬 색이 굿즈 종류를 정하고, 사장님이 고른 상품 안에서만 나와요.',70,H-50);
  var a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='scoop-'+o.customer+'-'+(li+1)+'-'+(i+1)+'.png';document.body.appendChild(a);a.click();a.remove();SM.toast('결과 카드를 저장했어요.')}
$('#doneSum').addEventListener('click',function(e){var b=e.target.closest('[data-card]');if(!b)return;var p=b.dataset.card.split('|'),o=SM.order(p[0]);if(o)card(o,+p[1],+p[2])});

/* ---------- 라벨 · 송장 인쇄 ---------- */
function bars(id){var s='',x=0,h=0;for(var i=0;i<id.length*3;i++){h=(h*31+id.charCodeAt(i%id.length)+i)%97;var w=1+h%3;if(i%2===0)s+='<rect x="'+x+'" width="'+w+'" height="60"/>';x+=w+1}return '<svg viewBox="0 0 '+x+' 60" preserveAspectRatio="none" class="bc">'+s+'</svg>'}
function labelHtml(o){var it=SM.packNeed(o);return '<section class="lb"><header><b>scoop market</b><span>'+SM.date(o.packing&&o.packing.doneAt||Date.now())+' 포장</span></header><div class="to"><small>받는 분</small><strong>'+esc(o.customer)+' 님</strong></div>'+bars(o.id)+'<div class="no">'+o.id.toUpperCase()+'</div><table>'+Object.keys(it).map(function(k){return '<tr><td>'+esc(it[k].name)+'</td><td>'+it[k].q+'개</td></tr>'}).join('')+'</table><footer>'+esc(SM.lineName(o))+' · 결제 '+won(SM.paidOf(o))+'</footer></section>'}
function printLabels(os){if(!os.length){SM.toast('포장을 마친 주문이 없어요.');return}var w=window.open('','_blank');if(!w){SM.toast('팝업이 막혀 있어요. 팝업을 허용해 주세요.');return}
  w.document.write('<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><title>배송 라벨</title><style>body{font-family:Pretendard,sans-serif;letter-spacing:-.02em;margin:16px;display:flex;flex-wrap:wrap;gap:12px}.lb{width:90mm;border:1.5px solid #2B2D33;border-radius:8px;padding:12px;break-inside:avoid;font-size:12px}header{display:flex;justify-content:space-between;border-bottom:3px solid #A8DCCB;padding-bottom:6px}.to{margin:10px 0}.to small{display:block;color:#777}.to strong{font-size:22px}.bc{width:100%;height:44px;fill:#000}.no{text-align:center;font-weight:700;letter-spacing:.2em;margin:2px 0 8px}table{width:100%;border-collapse:collapse}td{border-top:1px solid #ddd;padding:3px 0}td+td{text-align:right}footer{margin-top:8px;color:#555}@media print{body{margin:0}}</style>'+os.map(labelHtml).join('')+'<script>onload=function(){print()}<\/script></html>');w.document.close()}
$('#orderList').addEventListener('click',function(e){if(e.target.dataset.a!=='label')return;printLabels([SM.order(e.target.closest('.ord').dataset.id)])});
$('#labelAll').onclick=function(){printLabels(S().orders.filter(function(o){return o.packing&&o.packing.done&&!o.ship&&o.status!=='cancel'}))};

/* ---------- 백업 알림 ---------- */
var bDays=function(){return Math.floor((Date.now()-(cfg.lastBackup||cfg.started))/DAY)};
$('#exportBtn').addEventListener('click',function(){cfg.lastBackup=Date.now();SM.save()});

/* ---------- 하루 마감 ---------- */
function dayClose(){var t0=SM.day(),led=S().ledger.filter(function(x){return SM.day(x.at)===t0}),sale=led.filter(function(x){return x.type==='sale'}).reduce(function(a,x){return a+x.amt},0),spend=led.filter(function(x){return x.amt<0}).reduce(function(a,x){return a-x.amt},0),
    n=S().orders.filter(function(o){return SM.day(o.created)===t0}).length,shipped=S().orders.filter(function(o){return o.ship&&SM.day(o.ship.at)===t0}).length,left=S().orders.filter(function(o){return o.status!=='cancel'&&!o.ship}).length;
  if(left>6&&!confirm('처리하지 않은 주문이 '+left+'건 있어요. 오래 두면 평판이 떨어져요. 그래도 하루를 마감할까요?'))return;
  /* 날짜는 여기서 넘기지 않음. 다음 '영업 시작'을 누를 때 SM.nextDay가 넘김 */
  cfg.days=(cfg.days||0)+1;cfg.closed=t0;var nx=new Date();nx.setDate(nx.getDate()+1);
  var ev=['영업 시작을 누르면 '+(nx.getMonth()+1)+'월 '+nx.getDate()+'일로 넘어가요. 그 전에는 남은 포장과 재입고를 천천히 해도 돼요. (평판 '+SM.rep().v+'점)'];
  var oc=S().claims.filter(function(c){return c.state==='open'}).length;if(oc)ev.push('답을 기다리는 손님 문의가 '+oc+'건 있어요.');
  if(bDays()>=UI.backup)ev.push('마지막 백업 후 '+bDays()+'일이 지났어요. 재무에서 데이터를 내보내 두세요.');
  SM.snapTrend&&SM.snapTrend();SM.save();SM.badge();SM.sfx('done');
  $('#dayBody').innerHTML='<p class="mut">'+t0+' 결산</p><dl class="money"><dt>새 주문</dt><dd>'+n+'건</dd><dt>결제 금액</dt><dd>'+won(sale)+'</dd><dt>나간 돈</dt><dd>−'+won(spend)+'</dd><dt>보낸 상자</dt><dd>'+shipped+'건</dd><dt class="em">보유 현금</dt><dd class="em">'+won(SM.cash())+'</dd></dl><h3 class="mt">다음 영업 전에</h3><ul class="todo">'+ev.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  $('#dayModal').hidden=false;clock()}
/* 마감한 뒤에는 영업 시작 전까지 그날에 머묾 (자정이 지나도 날짜가 넘어가지 않음) */
SM.holdDay=function(){if(!cfg.closed||SM.day()===cfg.closed)return;var p=cfg.closed.split('-'),t=new Date(+p[0],p[1]-1,+p[2],23,59,0);window.SHOPCLOCK.add(t.getTime()-Date.now())};
/* 마감한 다음 영업 시작: 다음 날 아침 9시로. 밤사이 일어난 일을 돌려줌 */
SM.nextDay=function(){SM.holdDay();var d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);window.SHOPCLOCK.add(d.getTime()-Date.now());delete cfg.closed;
  var ev=[],dl=0;S().orders.forEach(function(o){if(o.ship&&o.ship.state==='shipping'){o.ship.state='delivered';o.ship.deliveredAt=Date.now();SM.makeReview(o);dl++}});if(dl)ev.push('배송 '+dl+'건 도착');
  var arr=S().pos.filter(function(p){return p.status==='shipping'&&p.eta&&p.eta<=SM.day()});if(arr.length)ev.push('발주 '+arr.length+'건 도착 (발주·입고에서 입고 처리)');
  SM.save();SM.badge();clock();return ev};
$('#dayBtn').onclick=dayClose;$('#dayOk').onclick=function(){$('#dayModal').hidden=true;SM.go('dash')};
function clock(){var d=new Date();$('#shopDate').textContent=(d.getMonth()+1)+'월 '+d.getDate()+'일 '+'일월화수목금토'[d.getDay()]+'요일'}clock();setInterval(clock,6e4);

/* ---------- 대시보드·리뷰·발주·홍보에 붙이기 ---------- */
var _dash=SM.views.dash;SM.views.dash=function(){_dash.apply(this,arguments);var r=SM.rep(),todo=$('#todo'),add=function(go,t){var li=document.createElement('li');li.innerHTML='<button data-go="'+go+'">'+esc(t)+'</button>';if(todo.querySelector('.mut'))todo.innerHTML='';todo.appendChild(li)};
  var oc=S().claims.filter(function(c){return c.state==='open'}).length;if(oc)add('reviews','손님 문의 '+oc+'건에 답해 주세요.');
  var rl=S().products.filter(function(p){return p.stock<=minOf(p)}).length;if(rl)add('buy','재주문 알림 '+rl+'종을 확인하세요.');
  if(bDays()>=UI.backup)add('fin','마지막 백업 후 '+bDays()+'일이 지났어요. 데이터를 내보내 두세요.');
  $('#dExtra').innerHTML='<div class="dgrid two"><div class="dcard rep"><h3>가게 평판</h3><div class="rep-v"><b>'+r.v+'</b><span>'+r.tier+'</span></div><div class="bar"><i style="width:'+r.v+'%"></i></div><dl class="cd-dl"><dt>최근 평점</dt><dd>'+(r.n?r.avg.toFixed(1)+'점 ('+r.n+'건)':'리뷰 없음')+'</dd><dt>발송까지</dt><dd>평균 '+r.days.toFixed(1)+'일</dd><dt>열린 문의</dt><dd>'+r.open+'건</dd></dl><p class="hint">평판이 높을수록 하루에 오는 손님과 다시 찾는 손님이 늘어요.</p></div><div class="dcard">'+achHtml()+'</div></div>'+(oc?'<div class="dcard mt"><h3>손님 문의</h3>'+SM.claimsHtml()+'</div>':'')};
var _rv=SM.views.reviews;SM.views.reviews=function(){_rv.apply(this,arguments);$('#claims').innerHTML='<h3>손님 문의</h3>'+SM.claimsHtml(true)};
var _buy=SM.views.buy;SM.views.buy=function(){_buy.apply(this,arguments);buyExtra()};
var _pr=SM.views.promo;SM.views.promo=function(){_pr.apply(this,arguments);couponView()};
SM.save();

/* ---------- 가게 리셋: 상품·재고·스쿱은 두고 0일차로 ---------- */
var UNDO='scoopmarket-before-reset',START=1000000;
function restart(){var w=SM.cloudPush?Promise.race([SM.cloudPush(),new Promise(function(r){setTimeout(r,6000)})]):Promise.resolve();w.then(function(){location.reload()},function(){location.reload()})}
SM.resetShop=function(){var s=S(),shift=window.SHOPCLOCK.shift(),stockCost=s.products.reduce(function(a,p){return a+Math.round((+p.cost||0)*(+p.stock||0))},0);
  if(!confirm('가게를 0일차로 되돌릴까요?\n\n그대로: 상품, 사진, 재고, 카테고리, 스쿱, 쿠폰\n지워짐: 주문, 고객, 후기, 문의, 발주, 홍보, 돈 기록, 숙련도, 업적, 장비\n\n시작 돈: '+won(START)+' - 재고 '+won(stockCost)+' = '+won(START-stockCost)))return false;
  try{localStorage.removeItem(UNDO);localStorage.setItem(UNDO,JSON.stringify({shift:shift,data:s}))}catch(e){if(!confirm('저장 공간이 부족해서 리셋하면 되돌릴 수 없어요. 그래도 할까요?'))return false}
  window.SHOPCLOCK.reset();try{sessionStorage.removeItem('scoopmarket-open')}catch(e){}
  var now=Date.now(),d=SM.day(),c=s.cfg;
  ['customers','orders','pos','posts','claims','archived'].forEach(function(k){s[k]=[]});s.trend={};s.ach={};
  if(c.g&&c.g.ev&&c.g.ev.shipOld)c.ship=c.g.ev.shipOld;delete c.g;delete c.lvSeen;delete c.closed;c.days=0;c.started=now;c.lastBackup=now;c.capital=START;c.backpayV=1;
  s.products.forEach(function(p){if(p.created>now)p.created=now});
  s.scoops.forEach(function(sc){delete sc.pityCount;if(sc.created>now)sc.created=now;if(sc.status==='on'&&sc.start&&sc.start>d)sc.start=d});
  s.ledger=[];SM.tx('capital',START,'초기 자본금');if(stockCost>0)SM.tx('purchase',-stockCost,'시작 재고 매입비');
  localStorage.setItem(SM.KEY,JSON.stringify(s));try{sessionStorage.setItem('scoopmarket-msg','0일차로 다시 시작해요. 보유 현금 '+won(SM.cash())+'.');sessionStorage.setItem('scoopmarket:page','dash')}catch(e){}
  restart();return true};
$('#resetBtn').onclick=SM.resetShop;
var ub=$('#undoReset');ub.hidden=!localStorage.getItem(UNDO);
ub.onclick=function(){var u=JSON.parse(localStorage.getItem(UNDO)||'null');if(!u)return;if(!confirm('리셋하기 전 상태로 되돌릴까요? 리셋한 뒤에 한 일은 사라져요.'))return;
  window.SHOPCLOCK.reset();window.SHOPCLOCK.add(u.shift);SM.S=u.data;localStorage.setItem(SM.KEY,JSON.stringify(u.data));localStorage.removeItem(UNDO);try{sessionStorage.removeItem('scoopmarket-open');sessionStorage.setItem('scoopmarket-msg','리셋 전으로 되돌렸어요.')}catch(e){}restart()};
try{var rm=sessionStorage.getItem('scoopmarket-msg');if(rm){sessionStorage.removeItem('scoopmarket-msg');setTimeout(function(){SM.toast(rm)},900)}}catch(e){}
})();
