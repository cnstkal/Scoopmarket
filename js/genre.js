/* 작품별 스쿱: 손님은 '치이카와 스쿱', '진격의 거인 스쿱'처럼 작품을 골라 사고, 운영자는 그 작품 상품에서 퍼 담아요 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,S=function(){return SM.S},cfg=S().cfg;
var inWork=function(w){return S().products.filter(function(p){return SM.workOf(p)===w})};
/* '작품 상품 전체 포함' 스쿱은 저장할 때마다 그 작품의 상품 목록으로 후보를 맞춤 (새로 등록·입고한 상품도 들어감) */
function syncAuto(){S().scoops.forEach(function(sc){if(sc.auto)sc.cand=inWork(sc.auto).map(function(p){return p.id})})}
var _save=SM.save;SM.save=function(){syncAuto();_save.apply(this,arguments)};
SM.workScoop=function(w){return S().scoops.filter(function(sc){return sc.status!=='end'&&(sc.auto===w||(sc.genre===w&&sc.kind==='기본'))})[0]};
SM.worksNoScoop=function(min){var m={};S().products.forEach(function(p){if(p.stock>0){var w=SM.workOf(p);m[w]=(m[w]||0)+1}});return Object.keys(m).filter(function(w){return m[w]>=(min||4)&&!SM.workScoop(w)}).sort(function(a,b){return m[b]-m[a]}).map(function(w){return {w:w,n:m[w]}})};
SM.makeWorkScoops=function(list){var made=0;list.forEach(function(x){var ps=inWork(x.w),chars={};ps.forEach(function(p){chars[p.char]=(chars[p.char]||0)+1});
  var top=Object.keys(chars).sort(function(a,b){return chars[b]-chars[a]}).slice(0,4);
  S().scoops.push(SM.newScoop({name:x.w+' 스쿱',genre:x.w,kind:'기본',auto:x.w,desc:top.join(', ')+(Object.keys(chars).length>4?' 등 ':' ')+x.w+' 굿즈만 담아요. 어떤 굿즈가 나올지는 구슬 색이 정해요.',chars:top.join(', '),status:'on',start:SM.day()}));made++});
  SM.save();return made};
/* 처음 시작할 때는 상품이 충분한 작품마다 스쿱을 열어 둠 */
if(!cfg.workScoops){cfg.workScoops=1;SM.makeWorkScoops(SM.worksNoScoop(5));}else syncAuto();

/* 스쿱 관리: 버튼과 안내 */
var head=$('#scNew').parentNode,b=document.createElement('button');b.className='btn sub';b.id='scWorks';b.textContent='작품별 스쿱 만들기';head.insertBefore(b,$('#scNew'));
b.onclick=function(){var l=SM.worksNoScoop(3);if(!l.length){SM.toast('스쿱이 없는 작품이 없어요. (재고 있는 상품이 3종 이상인 작품 기준)');return}
  if(!confirm('스쿱이 없는 작품 '+l.length+'개에 스쿱을 열까요?\n'+l.slice(0,12).map(function(x){return x.w+' ('+x.n+'종)'}).join(', ')+(l.length>12?' 외':'')+'\n\n각 스쿱은 그 작품 상품만 후보로 써요. 판매가와 구슬 설정은 나중에 바꿀 수 있어요.'))return;
  SM.toast(SM.makeWorkScoops(l)+'개 작품 스쿱을 열었어요.');SM.views.scoops()};
/* 스쿱 수정 화면: 작품 상품 전체 포함 */
var form=$('#scForm'),row=document.createElement('div');row.className='auto-row';row.innerHTML='<label class="chk"><input type="checkbox" name="autoOn"> 이 작품 상품 전체를 후보로 (새 상품도 자동 포함)</label><select name="autoW"></select>';
form.querySelector('.cand-h').before(row);
var _vs=SM.views.scoops;SM.views.scoops=function(){_vs.apply(this,arguments);var e=form.querySelector('#scTitle').textContent,ed=null;
  var ws={};S().products.forEach(function(p){ws[SM.workOf(p)]=1});var cur=form.dataset.auto||'';
  form.autoW.innerHTML=Object.keys(ws).sort(function(a,b){return a.localeCompare(b,'ko')}).map(function(w){return '<option'+(w===cur?' selected':'')+'>'+esc(w)+'</option>'}).join('');
  var miss=SM.worksNoScoop(3).length;$('#scWorks').textContent=miss?'작품별 스쿱 만들기 ('+miss+')':'작품별 스쿱 만들기'};
/* 열 때 값 채우기 · 저장할 때 반영: scList 클릭과 저장 버튼을 가로채지 않고 폼 값으로만 처리 */
$('#scList').addEventListener('click',function(e){var r=e.target.closest('.sc-row');if(!r)return;var sc=SM.scoop(r.dataset.id);setTimeout(function(){fillAuto(sc)},0)});
$('#scNew').addEventListener('click',function(){setTimeout(function(){fillAuto(null)},0)});
function fillAuto(sc){form.dataset.auto=sc&&sc.auto||'';form.autoOn.checked=!!(sc&&sc.auto);SM.views.scoops&&0;var ws=form.autoW;if(sc&&sc.auto)ws.value=sc.auto;else if(sc&&sc.genre&&[].some.call(ws.options,function(o){return o.value===sc.genre}))ws.value=sc.genre;toggle()}
function toggle(){var on=form.autoOn.checked;$('#scCands').classList.toggle('locked',on);form.autoW.disabled=!on}
form.autoOn.addEventListener('change',toggle);
form.addEventListener('submit',function(){var name=form.name.value.trim();setTimeout(function(){var sc=S().scoops.filter(function(x){return x.name===name}).pop();if(!sc)return;sc.auto=form.autoOn.checked?form.autoW.value:'';if(sc.auto&&!sc.genre)sc.genre=sc.auto;SM.save();SM.views.scoops()},0)},true);
/* 대시보드 할 일 */
var _d=SM.views.dash;SM.views.dash=function(){_d.apply(this,arguments);var l=SM.worksNoScoop(3);if(l.length){var li=document.createElement('li');li.innerHTML='<button data-go="scoops">스쿱이 없는 작품 '+l.length+'개 ('+esc(l.slice(0,3).map(function(x){return x.w}).join(', '))+'…)에 스쿱을 열 수 있어요.</button>';var t=$('#todo');if(t.querySelector('.mut'))t.innerHTML='';t.appendChild(li)}};
})();
