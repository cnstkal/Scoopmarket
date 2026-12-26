/* 스쿱 추첨: 주문한 스쿱을 한 번에 뽑아 통마다 담아 보여줌 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,busy=false,sel=null,running=null,hold=null,more=null;
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var drawable=function(o){return ['ready','drawing','done'].indexOf(o.status)>-1};
function cur(){return SM.order($('#drawOrder').value)}

/* 3D 컵에 넣을 구슬: 이 주문에서 나올 수 있는 구슬을 확률만큼 */
function fillCup(o){if(!SM.SC3)return;var m={};(o?o.lines:[]).forEach(function(l){SM.eligible(l).forEach(function(b){m[b.id]=(m[b.id]||0)+SM.cfgOf(l,b).prob})});
  SM.SC3.reset(o,Object.keys(m).map(function(k){return {b:SM.bead(k),w:m[k]}}).filter(function(x){return x.b}))}

SM.views.draw=function(){
  if(hold||more){hold=more=null;busy=false;running=null;$('#bonusPop').hidden=true}/* 푸다 말고 나갔다 오면 결과는 이미 저장돼 있음 */
  var s=$('#drawOrder'),os=SM.S.orders.filter(drawable).sort(function(a,b){return (SM.done(a)>=SM.total(a))-(SM.done(b)>=SM.total(b))||b.created-a.created}),want=running||SM.opt.id||s.value;
  s.innerHTML=os.length?os.map(function(o){return '<option value="'+o.id+'">'+esc(o.customer)+' · '+o.lines.map(function(l){return esc(l.name)+' '+l.count}).join(', ')+(SM.done(o)>=SM.total(o)?' (완료)':'')+'</option>'}).join(''):'<option value="">뽑을 주문이 없어요</option>';
  var p=os.filter(function(o){return o.id===want})[0]||os[0];if(p)s.value=p.id;sel=null;state();
};
$('#drawOrder').onchange=function(){sel=null;state()};
function setBusy(b){busy=b;$('#drawOrder').disabled=b}

function state(){
  var o=cur(),btn=$('#drawBtn');
  if(!o){$('#drawInfo').innerHTML='주문이 들어오면 여기서 바로 스쿱을 뽑을 수 있어요.';$('#drawReq').hidden=true;btn.disabled=true;btn.textContent='스쿱 푸기';$('#tray').innerHTML='';$('#trayHead').innerHTML='';$('#doneSum').hidden=true;if(!busy)fillCup(null);return}
  if(SM.done(o)<SM.total(o))SM.freshCand(o);
  var left=SM.total(o)-SM.done(o),c=SM.cust(o.custId);
  if(o.request){$('#drawReq').hidden=false;$('#drawReq').innerHTML='<q>'+esc(o.request)+'</q>'+(c?'<small class="by">'+esc(c.nick)+'</small>':'')}else $('#drawReq').hidden=true;
  $('#drawInfo').innerHTML='<table class="tbl lines"><thead><tr><th>스쿱</th><th class="n">개수</th><th class="n">구슬</th><th class="n">하나 더!</th><th>컵 안 구슬</th></tr></thead><tbody>'+o.lines.map(function(l){var el=SM.eligible(l);
    return '<tr><td><b>'+esc(l.name)+'</b></td><td class="n">'+l.res.filter(Boolean).length+'/'+l.count+'</td><td class="n">'+l.bMin+(l.bMax>l.bMin?'~'+l.bMax:'')+'개</td><td class="n">'+(l.bonus&&l.bonus.on?l.bonus.prob+'%':'끔')+'</td><td>'+(el.length?el.map(function(b){return '<i class="dot" style="background:'+b.color+'" title="'+esc(b.name)+' '+SM.cfgOf(l,b).prob+'"></i>'}).join(' '):'<span class="warn">재고 없음</span>')+'</td></tr>'}).join('')+'</tbody></table>';
  btn.disabled=busy;btn.textContent=busy?'스쿱 푸는 중':left<1?'포장하러 가기':(SM.done(o)?'남은 '+Math.min(left,7)+'개 한 번에 푸기':'스쿱 '+Math.min(left,7)+'개 한 번에 푸기');
  if(busy)return;fillCup(o);cups(o,false);
}

/* 통(스쿱 하나) */
function cupEl(o,u,n){var el=document.createElement('div');el.className='cup'+(u.r?'':' empty')+(sel===n?' on':'');el.dataset.n=n;
  var r=u.r,cost=r?SM.scoopCost(r)+(r.pack||0):0;
  el.innerHTML='<div class="cup-h"><b>'+esc(u.l.name)+'</b><span>'+(u.l.count>1?(u.i+1)+'번째':'')+'</span></div><div class="tub"><div class="tub-beads"></div></div><ol class="cup-items"></ol>'+
    (r?'<div class="cup-f"><span>'+(r.items.some(function(x){return x.open})?'예상 ':'')+'원가 '+won(cost)+'</span><b>수익 '+won(r.price-cost)+'</b></div>':'<div class="cup-f mut">아직 안 펐어요</div>');
  if(r)r.seq.forEach(function(e){addTo(el,r,e,false)});return el}
function addTo(el,r,e,anim){var tb=el.querySelector('.tub-beads'),b=document.createElement('i');
  if(e.t==='bonus'){b.className='tb pearl';b.textContent='+1';b.title=e.lost?'하나 더! (한도 도달)':'하나 더!'}else{var x=r.items[e.i],bd=SM.bead(x.bead)||{color:'#ccc'};b.className='tb';b.style.setProperty('--bc',bd.color);
    var li=document.createElement('li');li.className='ci'+(x.bonus?' is-bonus':'')+(anim?' new':'');var p=SM.prod(x.pid)||{id:x.pid,bead:x.bead,kind:x.kind};
    li.innerHTML=SM.pic(p)+'<span><b>'+esc(x.name)+'</b><small>'+x.qty+'개'+(x.bonus?' · 하나 더!':'')+'</small></span>';el.querySelector('.cup-items').appendChild(li)}
  if(anim)b.classList.add('in');tb.appendChild(b)}
function cups(o,anim){var t=$('#tray');t.innerHTML='';var us=SM.units(o);
  $('#trayHead').innerHTML='<h3>스쿱 '+us.length+'개</h3><span>'+(SM.done(o)?'통을 누르면 구슬과 원가를 자세히 볼 수 있어요':'스쿱을 푸면 나온 카테고리가 여기에 적혀요')+'</span>';
  us.forEach(function(u,n){t.appendChild(cupEl(o,u,n))});
  if(sel==null&&SM.done(o))sel=us.map(function(u){return !!u.r}).lastIndexOf(true);
  if(sel!=null&&us[sel]&&us[sel].r){t.children[sel].classList.add('on');summary(o,us[sel])}else $('#doneSum').hidden=true}
$('#tray').addEventListener('click',function(e){var c=e.target.closest('.cup');if(!c||busy)return;var o=cur(),u=SM.units(o)[+c.dataset.n];if(!u.r)return;sel=+c.dataset.n;cups(o,false)});

function summary(o,u){
  var r=u.r,base={},ex={},goods=SM.scoopCost(r),cost=goods+(r.pack||0),profit=r.price-cost;
  r.items.forEach(function(x){var m=x.bonus?ex:base;m[x.bead]=(m[x.bead]||0)+1});
  var dots=function(m){var k=Object.keys(m);return k.length?'<div class="beads">'+k.map(function(id){var b=SM.bead(id)||{color:'#ccc',name:'삭제된'};return '<span><i class="dot" style="background:'+b.color+'"></i>'+esc(b.name)+' '+m[id]+'</span>'}).join('')+'</div>':'<p class="mut">없음</p>'};
  var us=SM.units(o),h=(us.length>1?'<div class="sum-tabs">'+us.map(function(x,n){return x.r?'<button type="button" data-sum="'+n+'" class="'+(n===sel?'on':'')+'">'+(n+1)+'번째 스쿱</button>':''}).join('')+'</div>':'')+'<h3>'+esc(u.l.name)+(u.l.count>1?' '+(u.i+1)+'번째':'')+' 통</h3><div class="sum-grid"><div><h4>기본 추첨 구슬</h4>'+dots(base)+'</div><div><h4>하나 더! 구슬</h4><p>'+r.bonusBeads+'개 등장 · 추가 추첨 '+r.bonusUsed+'회'+(r.bonusLost?' · 넘어간 보너스 '+r.bonusLost+'개':'')+'</p></div><div><h4>보너스 추가 결과</h4>'+dots(ex)+'</div></div>'+
    (r.soldOut?'<p class="warn">후보 상품 재고가 바닥나 계획한 구슬을 다 뽑지 못했어요.</p>':'')+
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>나온 것</th><th class="n">수량</th><th class="n">개당 원가</th><th class="n">원가</th></tr></thead><tbody>'+r.items.map(function(x){return '<tr><td>'+esc(x.name)+(x.bonus?' <em class="pill lil">보너스</em>':'')+'</td><td class="n">'+x.qty+'</td><td class="n">'+won(x.cost)+'</td><td class="n">'+won(x.cost*x.qty)+'</td></tr>'}).join('')+'</tbody></table></div>'+
    ''+(r.items.some(function(x){return x.open})?'<p class="hint">어떤 상품을 넣을지는 포장할 때 직접 골라요. 원가는 카테고리 평균으로 어림한 값이에요.</p>':'')+'<dl class="money"><dt>상품 원가</dt><dd>'+won(goods)+'</dd><dt>포장비</dt><dd>'+won(r.pack)+'</dd><dt>스쿱 원가</dt><dd>'+won(cost)+'</dd><dt>판매가</dt><dd>'+won(r.price)+'</dd><dt class="em">수익</dt><dd class="em">'+won(profit)+' <small>원가 대비 '+SM.pct(profit,cost)+'</small></dd></dl>';
  if(SM.done(o)>=SM.total(o)){var m=SM.money(o);h+='<p class="fin">주문 확정 · 상품 원가 '+won(m.goods)+' · 포장비 '+won(m.pack)+' · 매출 '+won(m.rev)+' · 예상 수익 '+won(m.rev-m.goods-m.pack)+'</p><div class="row-end"><button class="btn ghost" data-card="'+o.id+'|'+u.li+'|'+u.i+'">결과 카드 저장</button><button class="btn primary" data-go-pack>포장하러 가기</button></div>'}
  $('#doneSum').hidden=false;$('#doneSum').innerHTML=h}
$('#doneSum').addEventListener('click',function(e){var t=e.target.closest('[data-sum]');if(t&&!busy){sel=+t.dataset.sum;cups(cur(),false);return}if(e.target.hasAttribute('data-go-pack'))SM.go('pack',{id:cur().id})});

/* 한 스쿱 뽑고 바로 저장(재고 차감 확정) → 그다음 연출 */
/* 하나 더! 구슬은 실제로 더 풀 수 있는 만큼만 나오게 */
function trim(r){var n=r.items.filter(function(x){return x.bonus}).length,m=r.seq.filter(function(e){return e.t==='bonus'}).length;
  for(var i=r.seq.length-1;i>=0&&m>n;i--)if(r.seq[i].t==='bonus'){r.seq.splice(i,1);m--}
  r.seq.forEach(function(e){delete e.lost});r.bonusBeads=m;r.bonusUsed=n;r.bonusLost=0;return r}
/* 스푼에 담는 순서: 처음 한 스쿱, 그다음은 앞 스쿱에서 나온 하나 더! 개수만큼 한꺼번에 */
function parts(r){var a=[],q=[],seq=r.seq,i=0,isX=function(e){return e.t==='bead'&&r.items[e.i].bonus},mark=function(L){return L.filter(function(e){return e.t==='bonus'}).length};
  while(i<seq.length&&!isX(seq[i]))q.push(seq[i++]);if(q.length)a.push(q);
  while(i<seq.length){var need=mark(a[a.length-1]||[])||Infinity,n=0;q=[];while(i<seq.length&&!(isX(seq[i])&&n>=need)){if(isX(seq[i]))n++;q.push(seq[i++])}a.push(q)}
  return a.map(function(x){return {items:r.items,seq:x}})}
/* 이번에 퍼야 할 하나 더! 구슬 수 */
function extraN(p){return p.seq.filter(function(e){return e.t==='bead'}).length}
function drawUnit(o,u){var r=SM.drawScoop(u.l);if(!r)return false;trim(r);u.l.res[u.i]=r;u.r=r;o.status=SM.done(o)>=SM.total(o)?'done':'drawing';if(o.status==='done')o.drawnAt=Date.now();SM.save();SM.badge();return true}
function units(o){return SM.units(o).map(function(u,n){u.n=n;return u})}
function openTub(u){var el=$('#tray').children[u.n];el.classList.remove('empty');el.querySelector('.tub-beads').innerHTML='';el.querySelector('.cup-items').innerHTML='';el.querySelector('.cup-f').textContent='담는 중';el.classList.add('filling');return el}
/* 접시에 쏟아진 구슬을 하나씩 확인 */
async function reveal(u,p,bs,fast,first,last){var el=first?openTub(u):$('#tray').children[u.n];if(!el)return;
  for(var s=0;s<p.seq.length;s++){var e=p.seq[s],b=bs&&bs[s];if(b)SM.SC3.label(b,fast?300:450);SM.sfx&&SM.sfx(e.t==='bonus'?'bonus':'bead');
    if(e.t==='bonus')pop('하나 더!');
    addTo(el,u.r,e,true);await wait(fast?70:190)}
  if(last)el.classList.remove('filling')}
function pop(t){var bp=$('#bonusPop');bp.textContent=t;bp.hidden=false;bp.classList.remove('show');void bp.offsetWidth;bp.classList.add('show')}
/* 직접 풀 때: 하나 더!가 나오면 스푼으로 한 번 더 풀 때까지 기다림 */
function askMore(){more.on=false;var b=$('#drawBtn'),n=extraN(more.ps[more.k]);b.disabled=false;b.textContent=n>1?'하나 더 '+n+'개 한 번에 푸기':'하나 더 푸기';pop(n>1?'하나 더 '+n+'개! 한 번에 퍼 주세요':'하나 더! 한 번 더 퍼 주세요')}
async function moreDone(m,bs){await reveal(m.u,m.ps[m.k],bs,$('#fast').checked,!m.k,m.k===m.ps.length-1);if(more!==m)return;m.k++;if(m.k<m.ps.length)askMore();else{more=null;finish()}}
async function runMore(){var m=more;if(!m||m.on)return;m.on=true;$('#drawBtn').disabled=true;var bs=SM.SC3?await SM.SC3.scoop(m.ps[m.k],$('#fast').checked):null;if(more===m)await moreDone(m,bs)}
function finish(){$('#bonusPop').hidden=true;setBusy(false);running=null;var o=cur();sel=null;
  /* 접시 위 구슬은 그대로 두고 옆 정보만 갱신 */
  var f=fillCup;fillCup=function(){};try{state()}finally{fillCup=f}if(o&&SM.done(o)>=SM.total(o))SM.sfx&&SM.sfx('done');SM.badge()}

/* 버튼: 남은 스쿱을 알아서 차례로 */
async function run(){
  var o=cur();if(!o||busy)return;var made=units(o).filter(function(u){return !u.r}).slice(0,7).filter(function(u){return drawUnit(o,u)});
  if(!made.length){SM.toast(SM.noDraw(o));return}
  setBusy(true);running=o.id;sel=null;state();var fast=$('#fast').checked;$('#sc3d').scrollIntoView({block:'center',behavior:'smooth'});
  var PS=made.map(function(u){return parts(u.r)});
  /* 1단계: 모든 스쿱의 기본 구슬을 스푼 한 번에 쏟고, 통마다 나눠 보여줌 */
  var first=made.map(function(u,k){return {u:u,p:PS[k][0]}}),bs0=SM.SC3?await SM.SC3.scoop(poolPart(first.map(function(e){return {p:e.p}})),fast):null,off=0;
  for(var k=0;k<made.length;k++){var L=PS[k][0].seq.length,sl=bs0?bs0.slice(off,off+L):null;off+=L;await reveal(made[k],PS[k][0],sl,fast,true,PS[k].length===1)}
  /* 2단계: 하나 더! 구슬은 모든 스쿱이 끝난 뒤 한 번에 쏟고, 통마다 나눠 보여줌 */
  var extra=[];made.forEach(function(u,k){for(var j=1;j<PS[k].length;j++)extra.push({u:u,p:PS[k][j],last:j===PS[k].length-1})});
  if(extra.length){var bs2=SM.SC3?await SM.SC3.scoop(poolPart(extra.map(function(e){return {p:e.p}})),fast):null,o2=0;
    for(var i=0;i<extra.length;i++){var e=extra[i],L2=e.p.seq.length,sl2=bs2?bs2.slice(o2,o2+L2):null;o2+=L2;await reveal(e.u,e.p,sl2,fast,false,e.last)}}
  finish()}
$('#drawBtn').onclick=function(){var o=cur();if(more)runMore();else if(o&&!busy&&SM.done(o)>=SM.total(o))SM.go('pack',{id:o.id});else run()};

/* 직접 푸기: 스푼이 컵에 들어가는 순간 한 스쿱이 정해지고, 접시에 쏟으면 확인 */
/* 모아 둔 하나 더! 구슬을 한 번에 풀어 보여줌 */
var pend=[];
async function flushBonus(fast,bs,list){if(!list||!list.length)return;
  var n=list.reduce(function(a,e){return a+extraN(e.p)},0);pop('하나 더! '+n+'개 한꺼번에!');var off=0;
  for(var i=0;i<list.length;i++){var L=list[i].p.seq.length,sl=bs?bs.slice(off,off+L):null;off+=L;await reveal(list[i].u,list[i].p,sl,fast,false,true)}}
/* 모인 하나 더! 구슬 전부를 한 번에 뜨는 스쿱용 파트 */
function poolPart(list){var items=[],seq=[];list.forEach(function(e){var off=items.length;items.push.apply(items,e.p.items);e.p.seq.forEach(function(x){seq.push(x.t==='bead'?{t:'bead',i:x.i+off}:x)})});return {items:items,seq:seq}}
SM.scoopHooks={take:function(){var o=cur();if(more){if(more.on)return null;more.on=true;$('#drawBtn').disabled=true;return more.ps[more.k]}
    if(!o||busy){if(!o)SM.toast('풀 주문이 없어요. 손님이 주문하면 바로 뽑을 수 있어요.');return null}
    var u=units(o).filter(function(x){return !x.r})[0];if(!u){var mine=pend.filter(function(e){return e.oid===o.id});if(!mine.length){SM.toast('이 주문은 스쿱을 다 펐어요.');return null}var pp=poolPart(mine);hold={pool:true,list:mine};pend=pend.filter(function(e){return e.oid!==o.id});setBusy(true);state();return pp}
    if(!drawUnit(o,u)){SM.toast(SM.noDraw(o));return null}
    setBusy(true);hold={u:u,ps:parts(u.r),oid:o.id};state();return hold.ps[0]},
  pour:async function(p,bs){if(more){var m=more;if(m.ps[m.k]===p)await moreDone(m,bs);return}
    var h=hold;if(!h)return;
    if(h.pool){hold=null;await flushBonus($('#fast').checked,bs,h.list);finish();return}
    if(h.ps[0]!==p)return;hold=null;running=cur().id;var fast=$('#fast').checked;
    await reveal(h.u,p,bs,fast,true,true);
    /* 하나 더! 구슬은 바로 띄우지 않고 모아 뒀다가, 이 주문의 스쿱을 전부 푼 뒤 한꺼번에 */
    for(var j=1;j<h.ps.length;j++)pend.push({u:h.u,p:h.ps[j],oid:h.oid});
    finish();var o=cur();if(o&&pend.some(function(e){return e.oid===o.id})&&!units(o).some(function(x){return !x.r}))pop('하나 더 구슬이 남았어요! 스쿱으로 한 번 더 퍼 주세요');
  }};
})();
