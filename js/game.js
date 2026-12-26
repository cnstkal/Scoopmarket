/* 게임 요소: 일일 미션 · 가게 등급 · 업그레이드 · 포장 제한 시간과 콤보 · VIP 손님 · 돌발 이벤트 · 영업 시간 · 주간 랭킹 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},cfg=S().cfg;
var G=cfg.g=Object.assign({up:{shelf:0,ad:0,table:0,skin:'basic'},skins:{basic:1},xp:0,combo:0,best:0,ms:{day:'',list:[]},ev:{day:'',t:''},vipFail:[],week:null},cfg.g||{});
var realNow=function(){return performance.timeOrigin+performance.now()};
var today=function(){return SM.day()},isToday=function(t){return t&&SM.day(t)===today()};
function bonus(amt,memo,xp){if(amt)SM.tx('bonus',amt,memo);if(xp)G.xp+=xp;SM.save()}

/* 숙련도 보너스 · 진열대 확장 · VIP 실패 평판 */
var _xp=SM.xp;SM.xp=function(){var r=_xp();r.xp+=G.xp;r.d.bonus=G.xp;return r};
var _lv=SM.level;SM.level=function(){var r=_lv();r.slots+=G.up.shelf;return r};
var _rep=SM.rep;SM.rep=function(){var r=_rep(),t=Date.now(),n=G.vipFail.filter(function(x){return t-x<7*864e5}).length;if(n){r.v=Math.max(5,r.v-8*n)}return r};

/* ---------- 가게 등급 ---------- */
var GR=[{n:'노점',lv:1,m:1},{n:'작은 가게',lv:3,m:1.3},{n:'인기 가게',lv:6,m:1.6},{n:'대형 매장',lv:10,m:2}];
SM.grade=function(){var L=SM.level().lv,i=0;GR.forEach(function(g,k){if(L>=g.lv)i=k});return Object.assign({i:i,next:GR[i+1]},GR[i])};
function applyLook(){var h=document.documentElement;h.dataset.grade=SM.grade().i;h.dataset.skin=G.up.skin}

/* ---------- 업그레이드 ---------- */
var UP={shelf:{n:'진열대 확장',d:'장르 자리 +1',c:[30000,70000,150000]},ad:{n:'광고판',d:'영업 중 손님 +25%',c:[20000,50000,100000]},table:{n:'포장 테이블',d:'포장 제한 시간 +20초',c:[15000,40000,80000]}};
var SKIN={basic:{n:'기본',c:0},pastel:{n:'파스텔',c:10000},neon:{n:'네온',c:20000},wood:{n:'원목',c:20000},night:{n:'밤하늘',c:30000}};
function buy(k){var u=UP[k],lv=G.up[k];if(lv>=u.c.length)return;if(!SM.pay('expense',u.c[lv],'업그레이드: '+u.n+' '+(lv+1)+'단계'))return;G.up[k]++;SM.save();SM.sfx&&SM.sfx('coin');SM.toast(u.n+' '+G.up[k]+'단계가 됐어요. '+u.d);render()}
function skin(k){if(!G.skins[k]){if(!SM.pay('expense',SKIN[k].c,'스쿱대 분위기: '+SKIN[k].n))return;G.skins[k]=1}G.up.skin=k;SM.save();applyLook();render()}
var packLimit=function(){return 180+20*G.up.table};

/* ---------- 일일 미션 ---------- */
var sellOf=function(w){var n=0;S().orders.forEach(function(o){if(o.status==='cancel'||!isToday(o.created))return;o.lines.forEach(function(l){var sc=SM.scoop(l.sid);if(sc&&(sc.auto===w||sc.genre===w))n+=l.count})});return n};
var MT={
 sellG:{t:function(m){return m.w+' 스쿱 '+m.n+'개 팔기'},p:function(m){return sellOf(m.w)}},
 star5:{t:function(m){return '별 5점 리뷰 '+m.n+'개 받기'},p:function(){return S().orders.filter(function(o){return o.review&&o.review.stars===5&&isToday(o.review.at)}).length}},
 pack:{t:function(m){return '제한 시간 안에 포장 '+m.n+'건'},p:function(){return S().orders.filter(function(o){var k=o.packing;return k&&k.done&&!k.late&&isToday(k.doneAt)}).length}},
 ship:{t:function(m){return '송장 '+m.n+'건 보내기'},p:function(){return S().orders.filter(function(o){return o.ship&&isToday(o.ship.at)}).length}},
 sales:{t:function(m){return '오늘 매출 '+won(m.n)+' 달성'},p:function(){return S().ledger.filter(function(x){return x.type==='sale'&&isToday(x.at)}).reduce(function(a,x){return a+x.amt},0)}},
 combo:{t:function(m){return '포장 콤보 x'+m.n+' 만들기'},p:function(){return G.ms.combo||0}}
};
function missions(){if(G.ms.day===today())return G.ms.list;var gs=SM.onSale().map(function(sc){return sc.auto||sc.genre}).filter(Boolean),pool=['star5','pack','ship','sales','combo'],L=[];
  if(gs.length)L.push({t:'sellG',w:SIM.pick(gs),n:SM.rint(3,5)});SIM.shuffle?pool=SIM.shuffle(pool):pool.sort(function(){return SM.rnd()-.5});
  pool.slice(0,3-L.length).forEach(function(t){L.push({t:t,n:{star5:2,pack:3,ship:3,sales:SM.rint(5,10)*10000,combo:3}[t]})});
  L.forEach(function(m){m.cash=SM.rint(3,8)*1000;m.xp=SM.rint(15,30);m.got=false});G.ms={day:today(),list:L,combo:0};SM.save();return L}
var mDone=function(m){return MT[m.t].p(m)>=m.n};
function claim(i){var m=missions()[i];if(!m||m.got||!mDone(m))return;m.got=true;bonus(m.cash,'미션 보상: '+MT[m.t].t(m),m.xp);SM.sfx&&SM.sfx('ach');SM.toast('미션 완료! '+won(m.cash)+' · 숙련도 +'+m.xp);render()}

/* ---------- 영업 시간 (9시~21시, 1초 = 1분) ---------- */
/* 영업 중이면 새로고침해도 이어짐 (같은 가게 날짜, 밤 9시 전까지) */
var OK='scoopmarket-open',open=false;try{open=sessionStorage.getItem(OK)===SM.day()&&new Date().getHours()>=9&&new Date().getHours()<21}catch(e){}
function keepOpen(){try{if(open)sessionStorage.setItem(OK,SM.day());else sessionStorage.removeItem(OK)}catch(e){}}
var HW=function(h){return h>=12&&h<14?6:h>=18&&h<21?6:h>=9&&h<12?2:3};
var top=$('.top-r'),ob=document.createElement('button');ob.className='btn sub sm';ob.id='openBtn';top.insertBefore(ob,top.firstChild);
SM.shopOpen=function(){return open};
var _visit0=SM.visit;SM.visit=function(){if(!open)return null;return _visit0.apply(this,arguments)};
function obText(){keepOpen();var d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');ob.textContent=open?'영업 중 '+hm:'영업 시작';ob.classList.toggle('live',open);var b=$('#dayBtn');b.disabled=!!cfg.closed;b.textContent=cfg.closed?'마감 완료':'하루 마감';ob.classList.toggle('pulse',!!cfg.closed)}
ob.onclick=function(){if(cfg.closed){/* 마감한 뒤 첫 영업 시작: 이때 다음 날로 넘어감 */var ns=SM.nextDay(),e=rollEvent();if(e&&e.t)ns.push('오늘의 이벤트 · '+evText(e));open=true;SM.save();obText();var nd=new Date();SM.toast((nd.getMonth()+1)+'월 '+nd.getDate()+'일 영업을 시작해요.'+(ns.length?' '+ns.join(' · '):SM.onSale().length?'':' '+SM.noSaleWhy()));if(SM.cur!=='pack'&&SM.cur!=='draw'&&SM.views[SM.cur])SM.views[SM.cur]();return}
  if(!open&&new Date().getHours()>=21){SM.toast('오늘 영업은 끝났어요. 하루 마감을 눌러 정산해 주세요.');return}open=!open;if(open){var d=new Date();if(d.getHours()<9){d.setHours(9,0,0,0);window.SHOPCLOCK.add(d.getTime()-Date.now())}SM.toast(SM.onSale().length?'가게 문을 열었어요. 점심(12~14시)과 저녁(18~21시)에 손님이 몰려요.':SM.noSaleWhy())}obText()};
function speed(){try{var s=JSON.parse(localStorage.getItem('scoopmarket-ui')||'{}').speed;return s==='fast'?2:s==='slow'?.5:1}catch(e){return 1}}
function tick(){if(cfg.closed)SM.holdDay();if(!open)return;var sp=speed();window.SHOPCLOCK.add(60000*sp-1000);var h=new Date().getHours();
  if(h>=21){open=false;obText();SM.toast('밤 9시, 영업이 끝났어요. 하루 마감을 눌러 정산해 주세요.');$('#dayBtn').classList.add('pulse');return}
  if(!SM.onSale().length){obText();return}var ev=G.ev.day===today()?G.ev.t:'',m=SM.grade().m*(1+.25*G.up.ad)*(ev==='inf'?2:1)*(.6+SM.rep().v/100),p=HW(h)/60*m*sp*.5;
  if(SM.rnd()<p){SM.visit()}obText()}
if(cfg.closed){open=false;SM.holdDay()}setInterval(tick,1000);obText();

/* ---------- 포장 제한 시간 · 콤보 ---------- */
var hud=document.createElement('div');hud.className='pk-hud';hud.hidden=true;document.body.appendChild(hud);
function packWatch(){var cur=null;S().orders.forEach(function(o){var k=o.packing;if(!k)return;if(!k.t0r&&!k.done){k.t0r=realNow()}if(k.done&&!k.scored&&k.t0r){score(o)}if(!k.done&&k.t0r&&(!cur||k.t0r>cur.packing.t0r))cur=o});
  if(SM.cur==='pack'&&cur){var left=Math.ceil(packLimit()-(realNow()-cur.packing.t0r)/1000);hud.hidden=false;hud.classList.toggle('late',left<=0);hud.classList.toggle('warn',left>0&&left<=20);
    hud.innerHTML='<b>'+(left>0?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'시간 초과')+'</b><span>'+esc(cur.customer)+' 님 포장'+(G.combo?' · 콤보 x'+G.combo:'')+(cur.vip?' · VIP':'')+'</span>'}else hud.hidden=true}
function score(o){var k=o.packing,el=(realNow()-k.t0r)/1000;k.scored=true;
  if(el<=packLimit()){G.combo++;G.best=Math.max(G.best,G.combo);G.ms.combo=Math.max(G.ms.combo||0,G.combo);var tip=Math.min(G.combo,5)*500+(el<packLimit()/2?1000:0);bonus(tip,'포장 팁 (콤보 x'+G.combo+')',2);SM.toast('포장 '+Math.round(el)+'초! 콤보 x'+G.combo+' · 팁 '+won(tip))}
  else{k.late=true;G.combo=0;SM.save();SM.toast('제한 시간을 넘겼어요. 콤보가 끊기고 포장 점수가 깎여요.')}}
setInterval(packWatch,500);

/* ---------- VIP 손님 ---------- */
var VIPC=['같은 상품이 두 번 나오면 실망할 거예요.','최애 캐릭터 비중이 반 이상이어야 해요.','포장이 조금이라도 엉성하면 별점 깎습니다.','배송은 오늘 안에 출발해야 해요.','스티커·씰류는 넣지 말아 주세요.'];
var _visit=SM.visit;SM.visit=function(){var before=S().orders.length,r=_visit.apply(this,arguments);if(S().orders.length>before&&SM.rnd()<.08+SM.grade().i*.02){var o=S().orders.slice().sort(function(a,b){return b.created-a.created})[0];
  o.vip={cond:SIM.pick(VIPC),reward:SM.rint(15,30)*1000};if(/스티커/.test(o.vip.cond)&&o.prefs){o.prefs.avoid=(o.prefs.avoid||[]).concat(['sticker','tape','memo','postcard']).filter(function(x,i,a){return a.indexOf(x)===i})}o.request='[VIP] '+o.vip.cond+'\n'+(o.request||'');SM.save();SM.toast('VIP 손님 '+o.customer+' 님이 왔어요! 만족시키면 '+won(o.vip.reward)+' 보너스.')}return r};
var _mr=SM.makeReview;SM.makeReview=function(o){var r=_mr.apply(this,arguments),v=o.review;if(!v)return r;
  if(o.packing&&o.packing.late){v.stars=Math.max(1,v.stars-1);v.text+=' 포장이 좀 늦게 된 것 같아요.'}
  if(o.vip&&!o.vip.done){o.vip.done=1;var good=o.packing&&o.packing.done&&!o.packing.late&&(o.packing.fill||0)>=3;if(!good)v.stars=Math.max(1,v.stars-1);
    if(v.stars>=4){bonus(o.vip.reward,'VIP 만족 보너스: '+o.customer,40);SM.toast('VIP '+o.customer+' 님 만족! '+won(o.vip.reward)+' · 숙련도 +40')}else{G.vipFail.push(Date.now());SM.toast('VIP '+o.customer+' 님이 실망했어요. 평판이 크게 떨어졌어요.')}}
  SM.save();return r};
var _vo=SM.views.orders;SM.views.orders=function(){_vo.apply(this,arguments);SM.$$('.ord[data-id]').forEach(function(el){var o=S().orders.filter(function(x){return x.id===el.dataset.id})[0];if(o&&o.vip&&!el.querySelector('.vipb')){var b=document.createElement('span');b.className='vipb';b.textContent='VIP · 보너스 '+won(o.vip.reward);el.insertBefore(b,el.firstChild)}})};

/* ---------- 돌발 이벤트 ---------- */
var EV={inf:{n:'인플루언서 방문',d:'오늘 영업 중 손님이 2배로 와요.'},strike:{n:'택배 파업',d:'오늘 배송비가 2배예요.'},trend:{n:'장르 유행',d:''}};
function rollEvent(){if(G.ev.shipOld){cfg.ship=G.ev.shipOld;G.ev.shipOld=0}if(SM.rnd()>.4){G.ev={day:today(),t:''};return null}
  var t=SIM.pick(['inf','strike','trend']),e={day:today(),t:t};
  if(t==='strike'){e.shipOld=cfg.ship;cfg.ship=cfg.ship*2}
  if(t==='trend'){var ws={};S().products.forEach(function(p){if(p.stock>0)ws[SM.workOf(p)]=1});e.w=SIM.pick(Object.keys(ws).filter(function(w){return w!=='기타'}))||'산리오'}
  G.ev=e;return e}
var evText=function(e){return e&&e.t?(EV[e.t].n+': '+(e.t==='trend'?e.w+' 굿즈를 찾는 손님이 확 늘었어요. 그 장르 스쿱을 열어 두세요.':EV[e.t].d)):''};
var _mc=SIM.makeCustomer;SIM.makeCustomer=function(){var c=_mc.apply(this,arguments);if(G.ev.day===today()&&G.ev.t==='trend'&&SM.rnd()<.55){var w=SIM.WORKS.filter(function(x){return x.w===G.ev.w})[0];if(w){var ch=w.ch.map(function(x){return x[0]}).sort(function(){return SM.rnd()-.5}).slice(0,2);c.likes=ch}}return c};

/* ---------- 주간 랭킹 ---------- */
var RIV=[{n:'몽글 구슬상점',b:45000},{n:'캔디스쿱',b:70000},{n:'별빛가챠',b:100000}];
var wk=function(){return Math.floor((cfg.days||0)/7)};if(!G.week)G.week={n:wk(),start:Date.now()};
function seed(a){var x=Math.sin(a*9301+49297)*233280;return x-Math.floor(x)}
function ranking(){var dIn=(cfg.days||0)%7+(cfg.closed?0:1)*Math.min(1,Math.max(0,(new Date().getHours()-9)/12)),me=S().ledger.filter(function(x){return x.type==='sale'&&x.at>=G.week.start}).reduce(function(a,x){return a+x.amt},0);
  var L=RIV.map(function(r,i){return {n:r.n,v:Math.round(r.b*(1+G.week.n*.18)*dIn*(.8+seed(G.week.n*7+i)*.45)/100)*100}});L.push({n:cfg.shopName||'우리 가게',v:me,me:1});return L.sort(function(a,b){return b.v-a.v})}
function weekEnd(){if(wk()===G.week.n)return '';var L=ranking(),i=L.findIndex(function(x){return x.me}),rw=[30000,15000,5000,0][i],xp=[60,30,10,0][i];if(rw)bonus(rw,'주간 랭킹 '+(i+1)+'위 보상',xp);G.week={n:wk(),start:Date.now()};SM.save();
  return '이번 주 랭킹 '+(i+1)+'위로 마감했어요.'+(rw?' 보상 '+won(rw)+' · 숙련도 +'+xp:'')}

/* ---------- 하루 마감: 정산 등급 · 이벤트 ---------- */
var db=$('#dayBtn'),oc=db.onclick;db.onclick=function(){db.classList.remove('pulse');var d0=cfg.days,t0=today(),sale=MT.sales.p(),rv=S().orders.filter(function(o){return o.review&&isToday(o.review.at)}),avg=rv.length?rv.reduce(function(a,o){return a+o.review.stars},0)/rv.length:3,
    md=G.ms.day===t0?G.ms.list.filter(mDone).length:0,left=S().orders.filter(function(o){return o.status!=='cancel'&&!o.ship}).length;
  open=false;obText();oc.apply(this,arguments);if(cfg.days===d0)return;
  var sc=Math.min(sale/20000,5)+avg+md*1.5+Math.min(G.best,5)*.3-left*.4,gr=sc>=10?'S':sc>=7?'A':sc>=4?'B':'C',rw={S:10000,A:5000,B:0,C:0}[gr];if(rw)bonus(rw,'하루 정산 '+gr+' 등급 보상',gr==='S'?20:10);
  var we=weekEnd();SM.save();obText();
  var box=document.createElement('div');box.className='day-grade';box.innerHTML='<div class="gr g'+gr+'">'+gr+'</div><div><b>오늘의 정산 등급</b><small>매출 '+won(sale)+' · 리뷰 평균 '+avg.toFixed(1)+' · 미션 '+md+'/3 · 남은 주문 '+left+'</small>'+(rw?'<small>보상 '+won(rw)+'</small>':'')+'</div>';
  var bd=$('#dayBody');bd.prepend(box);var ex=[];if(we)ex.push(we);if(ex.length){var p=document.createElement('p');p.className='day-ev';p.innerHTML=ex.map(esc).join('<br>');bd.appendChild(p)}};

/* ---------- 게임 화면 ---------- */
var nav=$('.tabs'),tb=document.createElement('button');tb.dataset.v='game';tb.textContent='가게 성장';nav.insertBefore(tb,nav.querySelector('[data-v="orders"]'));
var sec=document.createElement('section');sec.className='view';sec.id='v-game';$('#v-dash').after(sec);
function render(){if(SM.cur!=='game')return;var g=SM.grade(),L=SM.level(),ms=missions(),e=G.ev.day===today()?G.ev:null,R=ranking();
  sec.innerHTML='<div class="head"><h1>가게 성장</h1><p class="hint">미션을 깨고 장비를 사서 가게를 키워요. 영업 시작을 누르면 시계가 흐르고 손님이 와요.</p></div>'+
  '<div class="g-top"><div class="box g-grade"><span class="hint">가게 등급</span><b>'+g.n+'</b><small>'+(g.next?'숙련도 Lv.'+g.next.lv+'이 되면 '+g.next.n+'(으)로 커져요':'최고 등급이에요')+' · 손님 x'+g.m+'</small></div>'+
  '<div class="box"><span class="hint">숙련도</span><b>Lv.'+L.lv+'</b><small>장르 자리 '+SM.slotsUsed()+' / '+L.slots+' · 다음 레벨까지 '+(L.next-L.xp)+'</small></div>'+
  '<div class="box"><span class="hint">포장 콤보</span><b>x'+G.combo+'</b><small>최고 x'+G.best+' · 제한 시간 '+Math.floor(packLimit()/60)+'분'+(packLimit()%60?' '+packLimit()%60+'초':'')+'</small></div>'+
  '<div class="box'+(e&&e.t?' ev-on':'')+'"><span class="hint">오늘의 이벤트</span><b>'+(e&&e.t?EV[e.t].n:'없음')+'</b><small>'+(e&&e.t?esc(evText(e).split(': ')[1]):'하루 마감 때마다 새 이벤트가 생길 수 있어요')+'</small></div></div>'+
  '<div class="g-grid"><section class="box"><h3>오늘의 미션</h3><ul class="ms">'+ms.map(function(m,i){var p=Math.min(MT[m.t].p(m),m.n),pct=Math.round(p/m.n*100);return '<li class="'+(m.got?'got':'')+'"><div><b>'+esc(MT[m.t].t(m))+'</b><div class="bar"><i style="width:'+pct+'%"></i></div><small>'+(m.t==='sales'?won(p)+' / '+won(m.n):p+' / '+m.n)+' · 보상 '+won(m.cash)+' · 숙련도 +'+m.xp+'</small></div>'+
    (m.got?'<span class="pill st-on">받음</span>':'<button class="btn '+(mDone(m)?'primary':'ghost')+' sm" data-claim="'+i+'"'+(mDone(m)?'':' disabled')+'>보상 받기</button>')+'</li>'}).join('')+'</ul></section>'+
  '<section class="box"><h3>주간 랭킹</h3><p class="hint">'+((cfg.days||0)%7+1)+'일째 · 7일마다 순위대로 보상 (1위 3만 원)</p><ol class="rk">'+R.map(function(r){return '<li class="'+(r.me?'me':'')+'"><span>'+esc(r.n)+'</span><b>'+won(r.v)+'</b></li>'}).join('')+'</ol></section></div>'+
  '<section class="box"><h3>업그레이드 상점</h3><p class="hint">보유 현금 '+won(SM.cash())+'</p><div class="ups">'+Object.keys(UP).map(function(k){var u=UP[k],lv=G.up[k],mx=lv>=u.c.length;return '<div class="up"><b>'+u.n+'</b><small>'+u.d+'</small><span class="lvd">'+'●'.repeat(lv)+'○'.repeat(u.c.length-lv)+'</span>'+(mx?'<span class="pill st-on">최대</span>':'<button class="btn sub sm" data-up="'+k+'">'+won(u.c[lv])+'</button>')+'</div>'}).join('')+
  '<div class="up"><b>스쿱대 분위기</b><small>스쿱 푸는 화면의 색감이 바뀌어요</small><div class="skins">'+Object.keys(SKIN).map(function(k){var s=SKIN[k];return '<button class="sk sk-'+k+(G.up.skin===k?' on':'')+'" data-skin="'+k+'">'+s.n+(G.skins[k]?'':' '+won(s.c))+'</button>'}).join('')+'</div></div></div></section>'}
SM.views.game=render;
sec.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;if(t.dataset.claim)claim(+t.dataset.claim);if(t.dataset.up)buy(t.dataset.up);if(t.dataset.skin)skin(t.dataset.skin)});
/* 대시보드 카드 · 탭 알림 */
var _d=SM.views.dash;SM.views.dash=function(){_d.apply(this,arguments);var ms=missions(),n=ms.filter(function(m){return !m.got&&mDone(m)}).length,k=document.createElement('button');k.className='kpi';k.dataset.go='game';
  k.innerHTML='<span>'+SM.grade().n+' · 오늘의 미션</span><b>'+ms.filter(function(m){return m.got}).length+' / '+ms.length+'</b><small>'+(n?'받을 보상 '+n+'개':'가게 성장에서 확인')+'</small>';$('#kpis').appendChild(k)};
setInterval(function(){var ms=missions(),n=ms.filter(function(m){return !m.got&&mDone(m)}).length;tb.classList.toggle('has-dot',n>0);applyLook()},3000);
missions();applyLook();
})();

/* 재고는 0에서 시작 + 영업 전에 들어온 주문 정리 (한 번만) */
(function(){var SM=window.SM,S=SM.S,cfg=S.cfg;if(cfg.stock0)return;
  S.products.forEach(function(p){p.stock=0});
  var gone=S.orders.filter(function(o){return o.status==='new'}).map(function(o){return o.id});
  S.orders=S.orders.filter(function(o){return gone.indexOf(o.id)<0});S.ledger=S.ledger.filter(function(t){return !(t.type==='sale'&&gone.indexOf(t.ref)>-1)});
  S.customers.forEach(function(c){c.orders=(c.orders||[]).filter(function(id){return gone.indexOf(id)<0})});
  cfg.stock0=1;SM.save();setTimeout(function(){SM.badge&&SM.badge();SM.views[SM.cur]&&SM.views[SM.cur]()},0)})();

/* 기본으로 들어 있던 상품 지우기 (한 번만): 직접 등록했거나 재고를 채운 상품만 남김 */
(function(){var SM=window.SM,S=SM.S,cfg=S.cfg;if(cfg.onlyMine)return;
  S.products=S.products.filter(function(p){return p.stock>0||p.name!==SM.kindName(p.kind)});
  var has={};S.products.forEach(function(p){has[p.id]=1});
  S.scoops.forEach(function(sc){sc.cand=(sc.cand||[]).filter(function(id){return has[id]})});
  S.orders.forEach(function(o){if(o.status!=='done')o.lines.forEach(function(l){l.cand=(l.cand||[]).filter(function(id){return has[id]})})});
  cfg.onlyMine=1;SM.save();setTimeout(function(){SM.views[SM.cur]&&SM.views[SM.cur]()},0)})();
