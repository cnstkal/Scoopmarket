/* 장르(작품) 스쿱 열기 + 숙련도: 운영자가 등록된 작품 중에서 골라 스쿱을 열고, 숙련도가 오르면 열 수 있는 장르 수가 늘어요 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},cfg=S().cfg;
var inWork=function(w){return S().products.filter(function(p){return SM.workOf(p)===w})};
/* 담을 상품이 하나도 안 남은 장르 스쿱은 그 작품 상품 전체를 자동으로 담음 (예시 상품이 지워진 기본 스쿱) */
var plain=function(sc){return !sc.auto&&sc.genre&&sc.status!=='end'&&(sc.kind==='기본'||sc.kind==='캐릭터 집중')};
function adopt(){S().scoops.forEach(function(sc){if(plain(sc)&&!(sc.cand||[]).some(SM.prod)&&inWork(sc.genre).length)sc.auto=sc.genre})}
function syncAuto(){adopt();S().scoops.forEach(function(sc){if(sc.auto)sc.cand=inWork(sc.auto).map(function(p){return p.id})})}
var _save=SM.save;SM.save=function(){syncAuto();_save.apply(this,arguments);lvCheck()};

/* ---------- 숙련도 ---------- */
SM.xp=function(){var x=0,d={draw:0,pack:0,star:0,claim:0,day:0};S().orders.forEach(function(o){d.draw+=SM.done(o)*2;if(o.packing&&o.packing.done)d.pack+=5;if(o.review)d.star+=o.review.stars});
  d.claim=(S().claims||[]).filter(function(c){return c.state==='done'}).length*5;d.day=(cfg.days||0)*3;Object.keys(d).forEach(function(k){x+=d[k]});return {xp:x,d:d}};
var need=function(lv){return 25*lv*(lv-1)};/* Lv2 50, Lv3 150, Lv4 300, Lv5 500 … */
SM.level=function(){var x=SM.xp().xp,lv=1;while(x>=need(lv+1)&&lv<30)lv++;return {lv:lv,xp:x,cur:need(lv),next:need(lv+1),slots:4+2*(lv-1)}};
var isGenre=function(sc){return sc.status!=='end'&&(sc.kind==='기본'||sc.kind==='캐릭터 집중')};
SM.slotsUsed=function(){return S().scoops.filter(isGenre).length};
function lvCheck(){var L=SM.level();if(cfg.lvSeen==null)cfg.lvSeen=L.lv;if(L.lv>cfg.lvSeen){cfg.lvSeen=L.lv;localStorage.setItem(SM.KEY,JSON.stringify(S()));SM.sfx&&SM.sfx('ach');SM.toast('숙련도 Lv.'+L.lv+' 달성! 장르를 2개 더 열 수 있어요.')}}

/* 지난번에 자동으로 열린 작품 스쿱은 판매 기록이 없으면 닫아 둠 (운영자가 직접 고르도록) */
if(!cfg.genrePick){cfg.genrePick=1;S().scoops.forEach(function(sc){if(sc.auto&&/굿즈만 담아요/.test(sc.desc||'')&&!SM.sold(sc.id))sc.status='end'});_save()}
/* 예전 상품만 연결돼 품절로 막혀 있던 장르 스쿱도 한 번 연결 */
if(!cfg.adoptV){S().scoops.forEach(function(sc){if(plain(sc)&&SM.scState(sc).avail<2&&inWork(sc.genre).filter(function(p){return p.stock>0}).length>=2)sc.auto=sc.genre});cfg.adoptV=1;_save()}
syncAuto();

/* ---------- 장르 열기 패널 ---------- */
SM.workScoop=function(w){return S().scoops.filter(function(sc){return sc.status!=='end'&&(sc.auto===w||(sc.genre===w&&sc.kind==='기본'))})[0]};
function works(){var m={};SIM.WORKS.forEach(function(x){m[x.w]={w:x.w,n:0,st:0,chars:{}}});S().products.forEach(function(p){var w=SM.workOf(p),x=m[w]=m[w]||{w:w,n:0,st:0,chars:{}};x.n++;if(p.stock>0)x.st++;x.chars[p.char]=1});return Object.keys(m).map(function(k){return m[k]})}
SM.openGenre=function(w){var L=SM.level(),old=S().scoops.filter(function(sc){return sc.auto===w&&sc.status==='end'})[0];if(SM.workScoop(w)){SM.toast('이미 열려 있는 장르예요.');return}
  if(SM.slotsUsed()>=L.slots){SM.toast('열 수 있는 장르가 가득 찼어요. 숙련도 Lv.'+(L.lv+1)+'이 되면 2개 더 열 수 있어요.');return}
  if(old){old.status='on';old.start=SM.day();old.end=''}else{var ps=inWork(w),c={};ps.forEach(function(p){c[p.char]=(c[p.char]||0)+1});var top=Object.keys(c).sort(function(a,b){return c[b]-c[a]}).slice(0,4);
    S().scoops.push(SM.newScoop({name:w+' 스쿱',genre:w,kind:'기본',auto:w,desc:top.join(', ')+(Object.keys(c).length>4?' 등 ':' ')+w+' 굿즈만 담아요.',chars:top.join(', '),status:'on',start:SM.day()}))}
  SM.save();SM.sfx&&SM.sfx('coin');SM.toast(w+' 스쿱을 열었어요. 스토어에 바로 나와요.');SM.views.scoops()};
SM.closeGenre=function(id){var sc=SM.scoop(id);if(!sc)return;if(!confirm(sc.name+'의 판매를 끝낼까요? 장르 자리가 하나 비어요. 기록은 남고 나중에 다시 열 수 있어요.'))return;sc.status='end';SM.save();SM.views.scoops()};
var q='',box=document.createElement('section');box.className='box genre-box';$('#scList').before(box);
function panel(){var L=SM.level(),X=SM.xp(),used=SM.slotsUsed(),full=used>=L.slots,ws=works().filter(function(x){return !q||x.w.toLowerCase().indexOf(q)>-1});
  ws.sort(function(a,b){var oa=SM.workScoop(a.w)?0:1,ob=SM.workScoop(b.w)?0:1;return oa-ob||b.st-a.st});
  var pct=Math.round((L.xp-L.cur)/Math.max(1,L.next-L.cur)*100);
  box.innerHTML='<div class="gb-top"><div class="lv"><b>Lv.'+L.lv+'</b><div><span>숙련도 '+L.xp+' / '+L.next+'</span><div class="bar"><i style="width:'+pct+'%"></i></div><small>추첨 1스쿱 +2 · 포장 완료 +5 · 리뷰 별점만큼 · 문의 해결 +5 · 하루 마감 +3</small></div></div>'+
    '<div class="slots"><b>'+used+' / '+L.slots+'</b><span>열린 장르</span><small>Lv.'+(L.lv+1)+'에 '+(L.slots+2)+'자리</small></div></div>'+
    '<div class="sect-h"><h3>장르 고르기</h3><input type="search" id="gbQ" placeholder="작품 검색" value="'+esc(q)+'"></div><p class="hint">등록된 작품 '+works().length+'개 중에서 골라요. 장르를 열려면 그 작품 상품이 재고와 함께 3종 이상 있어야 해요. \'상품 등록\'으로 작품 안에 들어갈 굿즈를 등록하세요.</p>'+
    '<div class="gb-list">'+ws.slice(0,160).map(function(x){var sc=SM.workScoop(x.w),ok=x.st>=3;return '<div class="gw'+(sc?' on':'')+'"><div><b>'+esc(x.w)+'</b><small>상품 '+x.n+'종 · 재고 있는 '+x.st+'종 · 캐릭터 '+Object.keys(x.chars).length+(sc&&SM.saleWhy(sc)?'<br>'+esc(SM.saleWhy(sc)):'')+'</small></div>'+
      '<button class="x" data-greg="'+esc(x.w)+'" title="이 작품 상품 등록">상품 등록</button>'+(sc?'<span class="pill st-'+SM.scState(sc).st+'" title="'+esc(SM.saleWhy(sc))+'">'+SM.scState(sc).label+'</span><button class="x" data-gclose="'+sc.id+'">닫기</button>':!ok?'<span class="pill" title="재고 있는 상품이 3종 이상이어야 열 수 있어요">상품 '+x.st+'/3</span>':'<button class="btn '+(full?'ghost':'primary')+' sm" data-gopen="'+esc(x.w)+'"'+(full?' disabled title="자리가 가득 찼어요"':'')+'>'+(full?'잠김':'열기')+'</button>')+'</div>'}).join('')+'</div>'+(ws.length>160?'<p class="hint">검색으로 더 찾을 수 있어요.</p>':'')}
box.addEventListener('click',function(e){var t=e.target;if(t.dataset.gopen)SM.openGenre(t.dataset.gopen);if(t.dataset.gclose)SM.closeGenre(t.dataset.gclose);if(t.dataset.greg)SM.regFor(t.dataset.greg)});
SM.regFor=function(w){SM.go('products');var f=$('#regForm'),W=SIM.WORKS.filter(function(x){return x.w===w})[0];f.work.value=w;f.char.value=W?W.ch[0][0]:'';charList();f.scrollIntoView({block:'start'});f.name.focus();SM.toast(w+' 상품을 등록해요. 캐릭터·카테고리·원가·재고를 채워 주세요.')};
var wl=document.createElement('datalist');wl.id='workList';document.body.appendChild(wl);$('#regForm').work.setAttribute('list','workList');
function charList(){var f=$('#regForm'),W=SIM.WORKS.filter(function(x){return x.w===f.work.value.trim()})[0],have={};S().products.forEach(function(p){if(SM.workOf(p)===f.work.value.trim())have[p.char]=1});
  var cs=(W?W.ch.concat((W.more||[]).map(function(n){return [n]})).map(function(c){return c[0]}):[]).concat(Object.keys(have));$('#charList').innerHTML=cs.filter(function(c,i){return cs.indexOf(c)===i}).map(function(c){return '<option value="'+esc(c)+'">'}).join('')}
$('#regForm').work.addEventListener('input',charList);$('#regForm').work.addEventListener('focus',function(){var ws={};SIM.WORKS.forEach(function(x){ws[x.w]=1});S().products.forEach(function(p){ws[SM.workOf(p)]=1});wl.innerHTML=Object.keys(ws).map(function(w){return '<option value="'+esc(w)+'">'}).join('')});
box.addEventListener('input',function(e){if(e.target.id!=='gbQ')return;q=e.target.value.trim().toLowerCase();var pos=e.target.selectionStart;panel();var n=$('#gbQ');n.focus();n.setSelectionRange(pos,pos)});
/* 새 스쿱 직접 개설도 자리 제한 적용 (시즌·럭키박스·가격대 특별은 제외) */
$('#scNew').addEventListener('click',function(e){var L=SM.level();if(SM.slotsUsed()>=L.slots){e.stopImmediatePropagation();SM.toast('장르 자리가 가득 찼어요. 기존 스쿱을 닫거나 숙련도를 올려 주세요. 시즌·럭키박스 스쿱은 스쿱 수정에서 종류를 바꾸면 자리를 차지하지 않아요.')}},true);

/* 스쿱 수정: 작품 상품 전체 포함 */
var form=$('#scForm'),row=document.createElement('div');row.className='auto-row';row.innerHTML='<label class="chk"><input type="checkbox" name="autoOn"> 이 작품 상품 전체를 후보로 (새 상품도 자동 포함)</label><select name="autoW"></select>';
form.querySelector('.cand-h').before(row);
var _vs=SM.views.scoops;SM.views.scoops=function(){_vs.apply(this,arguments);panel();var cur=form.dataset.auto||'',ws={};S().products.forEach(function(p){ws[SM.workOf(p)]=1});
  form.autoW.innerHTML=Object.keys(ws).sort(function(a,b){return a.localeCompare(b,'ko')}).map(function(w){return '<option'+(w===cur?' selected':'')+'>'+esc(w)+'</option>'}).join('')};
$('#scList').addEventListener('click',function(e){var r=e.target.closest('.sc-row');if(!r)return;var sc=SM.scoop(r.dataset.id);setTimeout(function(){fillAuto(sc)},0)});
$('#scNew').addEventListener('click',function(){setTimeout(function(){fillAuto(null)},0)});
function fillAuto(sc){form.dataset.auto=sc&&sc.auto||'';form.autoOn.checked=!!(sc&&sc.auto);if(sc&&(sc.auto||sc.genre))form.autoW.value=sc.auto||sc.genre;toggle()}
function toggle(){$('#scCands').classList.toggle('locked',form.autoOn.checked);form.autoW.disabled=!form.autoOn.checked}
form.autoOn.addEventListener('change',toggle);
form.addEventListener('submit',function(){var name=form.name.value.trim();setTimeout(function(){var sc=S().scoops.filter(function(x){return x.name===name}).pop();if(!sc)return;sc.auto=form.autoOn.checked?form.autoW.value:'';if(sc.auto&&!sc.genre)sc.genre=sc.auto;SM.save();SM.views.scoops()},0)},true);
/* 대시보드: 숙련도 카드 */
var _d=SM.views.dash;SM.views.dash=function(){_d.apply(this,arguments);var L=SM.level(),k=document.createElement('button');k.className='kpi lvk';k.dataset.go='scoops';k.innerHTML='<span>숙련도</span><b>Lv.'+L.lv+'</b><small>장르 '+SM.slotsUsed()+' / '+L.slots+' · 다음 레벨까지 '+(L.next-L.xp)+'</small>';$('#kpis').appendChild(k)};
})();
