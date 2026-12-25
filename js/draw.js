/* 스쿱 추첨 화면 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,busy=false;
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var drawable=function(o){return o.status!=='cancel'&&o.status!=='new'&&o.cand.length};
function cur(){return SM.order($('#drawOrder').value)}

function fillMachine(o){var el=o?SM.eligible(o):[];if(!el.length)el=SM.S.beads;SM.M.fill(el.map(function(b){return {c:b.color,w:+b.prob||1}}),SM.S.cfg.bonusOn?+SM.S.cfg.bonusProb:0)}

SM.views.draw=function(){
  var sel=$('#drawOrder'),os=SM.S.orders.filter(drawable).sort(function(a,b){return b.created-a.created}),want=SM.wantOrder||sel.value;SM.wantOrder=null;
  sel.innerHTML=os.length?os.map(function(o){var d=SM.money(o).done;return '<option value="'+o.id+'">'+esc(o.customer)+(o.char?' / '+esc(o.char):'')+' ('+d+'/'+o.scoops+'스쿱)'+(d>=o.scoops?' 완료':'')+'</option>'}).join(''):'<option value="">구성이 끝난 주문이 없어요</option>';
  var p=os.filter(function(o){return o.id===want})[0]||os.filter(function(o){return SM.money(o).done<o.scoops})[0]||os[0];
  if(p)sel.value=p.id;state();
};
$('#drawOrder').onchange=function(){state()};

function state(show){
  var o=cur(),btn=$('#drawBtn');
  if(!o){$('#drawInfo').innerHTML='주문 관리에서 주문을 열고 후보 상품을 골라 구성을 저장하면 여기서 추첨할 수 있어요.';$('#drawReq').hidden=true;btn.disabled=true;btn.textContent='추첨 시작';$('#tray').innerHTML='';$('#trayHead').innerHTML='';$('#doneSum').hidden=true;if(!busy)fillMachine(null);return}
  var m=SM.money(o),next=o.results.indexOf(null),el=SM.eligible(o);
  if(o.request){var c=SM.cust(o.custId);$('#drawReq').hidden=false;$('#drawReq').innerHTML='<q>'+esc(o.request)+'</q>'+(c?'<small class="by">'+esc(c.nick)+'</small>':'')}else $('#drawReq').hidden=true;
  $('#drawInfo').innerHTML='<div class="kv"><span>스쿱</span><b>'+m.done+' / '+o.scoops+'</b><span>기본 구슬</span><b>'+o.bMin+(o.bMax>o.bMin?'~'+o.bMax:'')+'개</b><span>판매가</span><b>'+won(o.price)+'</b></div>'+
    '<div class="in-machine">'+(el.length?el.map(function(b){return '<span><i class="dot" style="background:'+b.color+'"></i>'+esc(b.name)+'</span>'}).join('')+(SM.S.cfg.bonusOn?'<span><i class="dot pearl"></i>하나 더!</span>':''):'<span class="warn">나올 수 있는 상품이 없어요. 후보 상품의 재고를 확인하세요.</span>')+'</div>';
  btn.disabled=busy||next<0||!el.length;
  btn.textContent=next<0?'모든 스쿱을 열었어요':(m.done?(next+1)+'번째 스쿱 추첨':'추첨 시작');
  if(busy)return;
  fillMachine(o);
  var idx=show!=null?show:(function(){for(var i=o.results.length-1;i>=0;i--)if(o.results[i])return i;return -1})();
  if(idx>=0)showScoop(o,idx,false);else{$('#tray').innerHTML='';$('#trayHead').innerHTML='';$('#doneSum').hidden=true}
}

function card(x,anim){var p=SM.prod(x.pid)||{id:x.pid,name:x.name,bead:x.bead,kind:x.kind},b=SM.bead(x.bead)||{color:'#C9CDD4',name:'삭제된 구슬'};
  var li=document.createElement('li');li.className='item'+(x.bonus?' is-bonus':'');li.style.setProperty('--bc',b.color);if(!anim)li.style.animation='none';
  li.innerHTML=SM.pic(p)+'<div class="meta"><p class="nm">'+esc(x.name)+'</p><p class="sub"><i class="dot" style="background:'+b.color+'"></i>'+esc(b.name)+(x.bonus?' · 하나 더!':'')+'</p><p class="q"><b>'+x.qty+'개</b><span>'+won(x.cost*x.qty)+'</span></p></div>';return li}
function bonusChip(lost,anim){var li=document.createElement('li');li.className='item chip-bonus';if(!anim)li.style.animation='none';
  li.innerHTML='<span class="pearl-ball">+1</span><p><b>하나 더!</b>'+(lost?'추가 추첨 한도에 닿아 이번엔 넘어가요':'상품 구슬을 하나 더 뽑아요')+'</p>';return li}

function showScoop(o,idx,anim){var r=o.results[idx],t=$('#tray');$('#trayHead').innerHTML='<h3>'+(idx+1)+'번째 스쿱</h3><span>상품 구슬 '+r.items.length+'개'+(r.bonusBeads?' · 하나 더! '+r.bonusBeads+'개':'')+'</span>';
  t.innerHTML='';r.seq.forEach(function(e){t.appendChild(e.t==='bead'?card(r.items[e.i],anim):bonusChip(e.lost,anim))});summary(o,idx)}

function summary(o,idx){
  var r=o.results[idx],base={},extra=[],goods=SM.scoopCost(r),cost=goods+(r.pack||0),profit=r.price-cost;
  r.items.forEach(function(x){if(x.bonus)extra.push(x);else base[x.bead]=(base[x.bead]||0)+1});
  var dots=function(m){return Object.keys(m).map(function(k){var b=SM.bead(k)||{color:'#ccc',name:'삭제된'};return '<span><i class="dot" style="background:'+b.color+'"></i>'+esc(b.name)+' '+m[k]+'</span>'}).join('')};
  var ex={};extra.forEach(function(x){ex[x.bead]=(ex[x.bead]||0)+1});
  var h='<div class="sum-grid"><div><h4>기본 추첨 구슬</h4><div class="beads">'+dots(base)+'</div></div>'+
    '<div><h4>하나 더! 구슬</h4><p>'+r.bonusBeads+'개 등장 · 추가 추첨 '+r.bonusUsed+'회'+(r.bonusLost?' · 넘어간 보너스 '+r.bonusLost+'개':'')+'</p></div>'+
    '<div><h4>보너스 추가 결과</h4>'+(extra.length?'<div class="beads">'+dots(ex)+'</div>':'<p class="mut">없음</p>')+'</div></div>'+
    (r.soldOut?'<p class="warn">후보 상품 재고가 바닥나 계획한 구슬을 다 뽑지 못했어요.</p>':'')+
    '<table class="tbl"><thead><tr><th>상품</th><th class="n">수량</th><th class="n">개당 원가</th><th class="n">원가</th></tr></thead><tbody>'+
    r.items.map(function(x){return '<tr><td>'+esc(x.name)+(x.bonus?' <em class="pill lil">보너스</em>':'')+'</td><td class="n">'+x.qty+'</td><td class="n">'+won(x.cost)+'</td><td class="n">'+won(x.cost*x.qty)+'</td></tr>'}).join('')+'</tbody></table>'+
    '<dl class="money"><dt>상품 원가</dt><dd>'+won(goods)+'</dd><dt>포장비</dt><dd>'+won(r.pack)+'</dd><dt>스쿱 원가</dt><dd>'+won(cost)+'</dd><dt>판매가</dt><dd>'+won(r.price)+'</dd><dt class="em">수익</dt><dd class="em">'+won(profit)+' <small>원가 대비 '+SM.pct(profit,cost)+'</small></dd></dl>';
  var done=o.results.filter(Boolean).length;
  if(done>1)h+='<div class="seg sm">'+o.results.map(function(x,i){return x?'<button data-show="'+i+'"'+(i===idx?' class="on"':'')+'>'+(i+1)+'스쿱</button>':''}).join('')+'</div>';
  if(done>=o.scoops){var m=SM.money(o);h+='<p class="fin">주문 확정 · 총 원가 '+won(m.cost)+' · 매출 '+won(m.rev)+' · 수익 '+won(m.profit)+'</p>';if(o.review)h+=SM.reviewHtml(o)}
  $('#doneSum').hidden=false;$('#doneSum').innerHTML=h;
}
$('#doneSum').addEventListener('click',function(e){var i=e.target.getAttribute('data-show');if(i!=null)showScoop(cur(),+i,false)});

function turnKnob(){var k=$('#knob');k.classList.remove('turn');void k.getBoundingClientRect();k.classList.add('turn')}
function pop(color,bonus){var e=$('#outBead');e.hidden=false;e.className='out'+(bonus?' bonus':'');e.style.setProperty('--bc',color||'#fff');e.textContent=bonus?'+1':'';void e.offsetWidth;e.classList.add('roll')}

async function run(){
  var o=cur();if(!o||busy)return;var idx=o.results.indexOf(null);if(idx<0)return;
  var r=SM.drawScoop(o);if(!r){SM.toast('나올 수 있는 상품이 없어요. 후보 상품의 재고를 확인하세요.');return}
  o.results[idx]=r;o.status='drawing';
  if(o.results.indexOf(null)<0){o.status='done';o.doneAt=Date.now();SM.finish&&SM.finish(o)}
  SM.save();SM.badge();
  busy=true;state();
  var fast=$('#fast').checked,t=$('#tray');t.innerHTML='';$('#doneSum').hidden=true;
  $('#trayHead').innerHTML='<h3>'+(idx+1)+'번째 스쿱</h3><span>추첨 중</span>';
  turnKnob();SM.M.mix(fast?30:90);await wait(fast?500:1500);
  for(var s=0;s<r.seq.length;s++){var e=r.seq[s],x=e.t==='bead'?r.items[e.i]:null,b=x?SM.bead(x.bead):null;
    if(s){turnKnob();SM.M.mix(fast?10:34);await wait(fast?180:620)}
    await SM.M.out(b?b.color:null,!x);
    pop(b?b.color:'#fff',!x);
    if(!x){var bp=$('#bonusPop');bp.textContent=e.lost?'하나 더! (한도 도달)':'하나 더!';bp.hidden=false;bp.classList.remove('show');void bp.offsetWidth;bp.classList.add('show')}
    await wait(fast?260:820);
    t.appendChild(x?card(x,true):bonusChip(e.lost,true));
    await wait(fast?120:420);$('#outBead').hidden=true;
  }
  $('#bonusPop').hidden=true;busy=false;state(idx);SM.badge();
}
$('#drawBtn').onclick=run;
$('#gm').addEventListener('click',function(e){if(e.target.closest('#knob')&&!$('#drawBtn').disabled)run()});
})();
