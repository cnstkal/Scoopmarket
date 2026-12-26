/* 스쿱 추첨: 주문한 스쿱을 한 번에 뽑아 통마다 담아 보여줌 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,busy=false,sel=null;
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var drawable=function(o){return ['ready','drawing','done'].indexOf(o.status)>-1};
function cur(){return SM.order($('#drawOrder').value)}

function fillMachine(o){var m={};(o?o.lines:[]).forEach(function(l){SM.eligible(l).forEach(function(b){m[b.id]=(m[b.id]||0)+SM.cfgOf(l,b).prob})});
  var list=Object.keys(m).map(function(k){return {c:SM.bead(k).color,w:m[k]}});if(!list.length)list=SM.S.beads.map(function(b){return {c:b.color,w:+b.prob||1}});
  var bp=o&&o.lines.some(function(l){return l.bonus&&l.bonus.on})?Math.max.apply(null,o.lines.map(function(l){return l.bonus&&l.bonus.on?+l.bonus.prob:0})):0;SM.M.fill(list,bp)}

SM.views.draw=function(){
  var s=$('#drawOrder'),os=SM.S.orders.filter(drawable).sort(function(a,b){return (SM.done(a)>=SM.total(a))-(SM.done(b)>=SM.total(b))||b.created-a.created}),want=SM.opt.id||s.value;
  s.innerHTML=os.length?os.map(function(o){return '<option value="'+o.id+'">'+esc(o.customer)+' · '+o.lines.map(function(l){return esc(l.name)+' '+l.count}).join(', ')+(SM.done(o)>=SM.total(o)?' (완료)':'')+'</option>'}).join(''):'<option value="">구성이 끝난 주문이 없어요</option>';
  var p=os.filter(function(o){return o.id===want})[0]||os[0];if(p)s.value=p.id;sel=null;state();
};
$('#drawOrder').onchange=function(){sel=null;state()};

function state(){
  var o=cur(),btn=$('#drawBtn');
  if(!o){$('#drawInfo').innerHTML='주문 관리에서 주문의 스쿱 구성을 확인하면 여기서 추첨할 수 있어요.';$('#drawReq').hidden=true;btn.disabled=true;btn.textContent='추첨 시작';$('#tray').innerHTML='';$('#trayHead').innerHTML='';$('#doneSum').hidden=true;if(!busy)fillMachine(null);return}
  var left=SM.total(o)-SM.done(o),c=SM.cust(o.custId);
  if(o.request){$('#drawReq').hidden=false;$('#drawReq').innerHTML='<q>'+esc(o.request)+'</q>'+(c?'<small class="by">'+esc(c.nick)+'</small>':'')}else $('#drawReq').hidden=true;
  $('#drawInfo').innerHTML='<table class="tbl lines"><thead><tr><th>스쿱</th><th class="n">개수</th><th class="n">구슬</th><th class="n">하나 더!</th><th>기계 안 구슬</th></tr></thead><tbody>'+o.lines.map(function(l){var el=SM.eligible(l);
    return '<tr><td><b>'+esc(l.name)+'</b></td><td class="n">'+l.res.filter(Boolean).length+'/'+l.count+'</td><td class="n">'+l.bMin+(l.bMax>l.bMin?'~'+l.bMax:'')+'개</td><td class="n">'+(l.bonus&&l.bonus.on?l.bonus.prob+'%':'끔')+'</td><td>'+(el.length?el.map(function(b){return '<i class="dot" style="background:'+b.color+'" title="'+esc(b.name)+' '+SM.cfgOf(l,b).prob+'"></i>'}).join(' '):'<span class="warn">재고 없음</span>')+'</td></tr>'}).join('')+'</tbody></table>';
  btn.disabled=busy||left<1;btn.textContent=left<1?'모든 스쿱을 열었어요':(SM.done(o)?'남은 '+left+'개 한 번에 추첨':'스쿱 '+left+'개 한 번에 추첨');
  if(busy)return;fillMachine(o);cups(o,false);
}

/* 통(스쿱 하나) */
function cupEl(o,u,n){var el=document.createElement('div');el.className='cup'+(u.r?'':' empty')+(sel===n?' on':'');el.dataset.n=n;
  var r=u.r,cost=r?SM.scoopCost(r)+(r.pack||0):0;
  el.innerHTML='<div class="cup-h"><b>'+esc(u.l.name)+'</b><span>'+(u.l.count>1?(u.i+1)+'번째':'')+'</span></div><div class="tub"><div class="tub-beads"></div></div><ol class="cup-items"></ol>'+
    (r?'<div class="cup-f"><span>원가 '+won(cost)+'</span><b>수익 '+won(r.price-cost)+'</b></div>':'<div class="cup-f mut">추첨 전</div>');
  if(r)r.seq.forEach(function(e){addTo(el,r,e,false)});return el}
function addTo(el,r,e,anim){var tb=el.querySelector('.tub-beads'),b=document.createElement('i');
  if(e.t==='bonus'){b.className='tb pearl';b.textContent='+1';b.title=e.lost?'하나 더! (한도 도달)':'하나 더!'}else{var x=r.items[e.i],bd=SM.bead(x.bead)||{color:'#ccc'};b.className='tb';b.style.setProperty('--bc',bd.color);
    var li=document.createElement('li');li.className='ci'+(x.bonus?' is-bonus':'')+(anim?' new':'');var p=SM.prod(x.pid)||{id:x.pid,bead:x.bead,kind:x.kind};
    li.innerHTML=SM.pic(p)+'<span><b>'+esc(x.name)+'</b><small>'+x.qty+'개'+(x.bonus?' · 하나 더!':'')+'</small></span>';el.querySelector('.cup-items').appendChild(li)}
  if(anim)b.classList.add('in');tb.appendChild(b)}
function cups(o,anim){var t=$('#tray');t.innerHTML='';var us=SM.units(o);
  $('#trayHead').innerHTML='<h3>스쿱 '+us.length+'개</h3><span>'+(SM.done(o)?'통을 누르면 구슬과 원가를 자세히 볼 수 있어요':'추첨하면 스쿱마다 통에 담겨 나와요')+'</span>';
  us.forEach(function(u,n){t.appendChild(cupEl(o,u,n))});
  if(sel==null&&SM.done(o))sel=us.map(function(u){return !!u.r}).lastIndexOf(true);
  if(sel!=null&&us[sel]&&us[sel].r){t.children[sel].classList.add('on');summary(o,us[sel])}else $('#doneSum').hidden=true}
$('#tray').addEventListener('click',function(e){var c=e.target.closest('.cup');if(!c||busy)return;var o=cur(),u=SM.units(o)[+c.dataset.n];if(!u.r)return;sel=+c.dataset.n;cups(o,false)});

function summary(o,u){
  var r=u.r,base={},ex={},goods=SM.scoopCost(r),cost=goods+(r.pack||0),profit=r.price-cost;
  r.items.forEach(function(x){var m=x.bonus?ex:base;m[x.bead]=(m[x.bead]||0)+1});
  var dots=function(m){var k=Object.keys(m);return k.length?'<div class="beads">'+k.map(function(id){var b=SM.bead(id)||{color:'#ccc',name:'삭제된'};return '<span><i class="dot" style="background:'+b.color+'"></i>'+esc(b.name)+' '+m[id]+'</span>'}).join('')+'</div>':'<p class="mut">없음</p>'};
  var h='<h3>'+esc(u.l.name)+(u.l.count>1?' '+(u.i+1)+'번째':'')+' 통</h3><div class="sum-grid"><div><h4>기본 추첨 구슬</h4>'+dots(base)+'</div><div><h4>하나 더! 구슬</h4><p>'+r.bonusBeads+'개 등장 · 추가 추첨 '+r.bonusUsed+'회'+(r.bonusLost?' · 넘어간 보너스 '+r.bonusLost+'개':'')+'</p></div><div><h4>보너스 추가 결과</h4>'+dots(ex)+'</div></div>'+
    (r.soldOut?'<p class="warn">후보 상품 재고가 바닥나 계획한 구슬을 다 뽑지 못했어요.</p>':'')+
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>상품</th><th class="n">수량</th><th class="n">개당 원가</th><th class="n">원가</th></tr></thead><tbody>'+r.items.map(function(x){return '<tr><td>'+esc(x.name)+(x.bonus?' <em class="pill lil">보너스</em>':'')+'</td><td class="n">'+x.qty+'</td><td class="n">'+won(x.cost)+'</td><td class="n">'+won(x.cost*x.qty)+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<dl class="money"><dt>상품 원가</dt><dd>'+won(goods)+'</dd><dt>포장비</dt><dd>'+won(r.pack)+'</dd><dt>스쿱 원가</dt><dd>'+won(cost)+'</dd><dt>판매가</dt><dd>'+won(r.price)+'</dd><dt class="em">수익</dt><dd class="em">'+won(profit)+' <small>원가 대비 '+SM.pct(profit,cost)+'</small></dd></dl>';
  if(SM.done(o)>=SM.total(o)){var m=SM.money(o);h+='<p class="fin">주문 확정 · 상품 원가 '+won(m.goods)+' · 포장비 '+won(m.pack)+' · 매출 '+won(m.rev)+' · 예상 수익 '+won(m.rev-m.goods-m.pack)+'</p><div class="row-end"><button class="btn ghost" data-card="'+o.id+'|'+u.li+'|'+u.i+'">결과 카드 저장</button><button class="btn primary" data-go-pack>포장하러 가기</button></div>'}
  $('#doneSum').hidden=false;$('#doneSum').innerHTML=h}
$('#doneSum').addEventListener('click',function(e){if(e.target.hasAttribute('data-go-pack'))SM.go('pack',{id:cur().id})});

function turnKnob(){var k=$('#knob');k.classList.remove('turn');void k.getBoundingClientRect();k.classList.add('turn')}
function pop(color,bonus){var e=$('#outBead');e.hidden=false;e.className='out'+(bonus?' bonus':'');e.style.setProperty('--bc',color||'#fff');e.textContent=bonus?'+1':'';void e.offsetWidth;e.classList.add('roll')}

async function run(){
  var o=cur();if(!o||busy)return;var todo=SM.units(o).map(function(u,n){u.n=n;return u}).filter(function(u){return !u.r});if(!todo.length)return;
  /* 먼저 모두 추첨하고 저장(재고 차감 확정) → 그다음 연출 */
  var made=[];todo.forEach(function(u){var r=SM.drawScoop(u.l);if(r){u.l.res[u.i]=r;u.r=r;made.push(u)}});
  if(!made.length){SM.toast('나올 수 있는 상품이 없어요. 후보 상품의 재고를 확인하세요.');return}
  o.status=SM.done(o)>=SM.total(o)?'done':'drawing';if(o.status==='done')o.drawnAt=Date.now();SM.save();SM.badge();
  busy=true;sel=null;state();
  var t=$('#tray'),fast=$('#fast').checked;
  /* 빈 통을 먼저 늘어놓고, 통마다 구슬이 차례로 떨어짐 */
  made.forEach(function(u){var el=t.children[u.n];el.classList.remove('empty');el.querySelector('.tub-beads').innerHTML='';el.querySelector('.cup-items').innerHTML='';el.querySelector('.cup-f').textContent='담는 중';el.classList.add('filling')});
  turnKnob();SM.M.mix(fast?30:90);await wait(fast?500:1400);
  var maxLen=Math.max.apply(null,made.map(function(u){return u.r.seq.length}));
  for(var s=0;s<maxLen;s++){for(var k=0;k<made.length;k++){var u=made[k],e=u.r.seq[s];if(!e)continue;var x=e.t==='bead'?u.r.items[e.i]:null,b=x?SM.bead(x.bead):null;
      turnKnob();SM.M.mix(fast?8:24);await SM.M.out(b?b.color:null,!x);pop(b?b.color:'#fff',!x);
      if(!x){var bp=$('#bonusPop');bp.textContent=e.lost?'하나 더! (한도 도달)':'하나 더!';bp.hidden=false;SM.sfx&&SM.sfx('bonus');bp.classList.remove('show');void bp.offsetWidth;bp.classList.add('show')}
      await wait(fast?140:520);addTo(t.children[u.n],u.r,e,true);$('#outBead').hidden=true;await wait(fast?40:160)}}
  $('#bonusPop').hidden=true;busy=false;state();SM.badge();
}
$('#drawBtn').onclick=run;
$('#gm').addEventListener('click',function(e){if(e.target.closest('#knob')&&!$('#drawBtn').disabled)run()});
})();
