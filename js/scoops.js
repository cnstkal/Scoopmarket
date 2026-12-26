/* 스쿱 관리: 스쿱 종류를 직접 개설하고 후보·확률·가격을 따로 설정 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},ed=null,pk={},img=null,cf={w:'',k:'',q:'',only:false};

SM.views.scoops=function(){
  var list=S().scoops.slice().sort(function(a,b){return b.created-a.created});
  $('#scList').innerHTML=list.map(function(sc){var st=SM.scState(sc),sold=SM.sold(sc.id);
    return '<article class="sc-row'+(ed&&ed.id===sc.id?' on':'')+'" data-id="'+sc.id+'">'+SM.scPic(sc)+'<div class="sc-m"><p class="sc-k">'+esc(sc.kind)+' · '+esc(sc.genre||'장르 없음')+'</p><b>'+esc(sc.name)+'</b><label class="sc-price">스쿱 가격 <input type="number" min="0" step="500" inputmode="numeric" value="'+sc.price+'" data-sp="'+sc.id+'">원</label><small>후보 '+sc.cand.length+'종 · 판매 '+sold+'개'+(st.left!=null?' · 남은 '+st.left+'개':'')+'</small></div><em class="pill st-'+st.st+'">'+st.label+'</em></article>'}).join('');
  $('#scForm').hidden=!ed;if(ed)form();
};
$('#scList').addEventListener('change',function(e){var i=e.target.dataset.sp;if(!i)return;var sc=SM.scoop(i);sc.price=Math.max(0,Math.round(+e.target.value||0));SM.save();SM.toast(sc.name+' 가격을 '+won(sc.price)+'으로 정했어요.')});
$('#scList').addEventListener('click',function(e){if(e.target.closest('.sc-price'))return;var r=e.target.closest('.sc-row');if(!r)return;open(SM.scoop(r.dataset.id))});
$('#scNew').onclick=function(){open(null)};
function open(sc){ed=sc?JSON.parse(JSON.stringify(sc)):SM.newScoop();ed._new=!sc;pk={};ed.cand.forEach(function(id){pk[id]=1});img=null;cf={w:'',k:'',q:'',only:!!sc};SM.views.scoops();$('#scForm').scrollIntoView({behavior:'smooth',block:'start'})}

function form(){var f=$('#scForm');$('#scTitle').textContent=ed._new?'새 스쿱 개설':ed.name+' 수정';
  ['name','genre','desc','price','size','bMin','bMax','start','end','limitDay','limitTotal','chars','pack'].forEach(function(k){f[k].value=ed[k]==null?'':ed[k]});
  f.kind.innerHTML=SM.KINDS_SC.map(function(k){return '<option'+(k===ed.kind?' selected':'')+'>'+k+'</option>'}).join('');
  var P=ed.pity||{};f.pOn.checked=!!P.on;f.pN.value=P.n||10;f.pBead.innerHTML=S().beads.map(function(b){return '<option value="'+b.id+'"'+(b.id===P.bead?' selected':'')+'>'+SM.esc(b.name)+'</option>'}).join('');f.status.value=ed.status;f.bOn.checked=!!ed.bonus.on;f.bProb.value=ed.bonus.prob;f.bMax.value=ed.bonus.max;
  $('#scImg').innerHTML=img?'<span class="scpic has"><img src="'+URL.createObjectURL(img)+'" alt=""></span>':SM.scPic(ed);
  beads();filters();cands()}
function beads(){var tot=S().beads.reduce(function(a,b){return a+SM.cfgOf(ed,b).prob},0)||1;
  $('#scBeads').innerHTML='<thead><tr><th>구슬</th><th>나오는 종류</th><th class="n">비율</th><th class="n">확률</th><th class="n">스쿱당 최소</th><th class="n">최대</th></tr></thead><tbody>'+S().beads.map(function(b){var c=SM.cfgOf(ed,b);
    return '<tr data-b="'+b.id+'"><td><i class="dot" style="background:'+b.color+'"></i> '+esc(b.name)+'</td><td class="mut">'+esc(b.cat)+'</td><td class="n"><input type="number" min="0" data-k="prob" value="'+c.prob+'" class="w4"></td><td class="n"><b>'+Math.round(c.prob/tot*100)+'%</b></td><td class="n"><input type="number" min="0" data-k="cMin" value="'+c.cMin+'" class="w4"></td><td class="n"><input type="number" min="0" data-k="cMax" value="'+c.cMax+'" class="w4" title="0은 제한 없음"></td></tr>'}).join('')+'</tbody>'}
$('#scBeads').addEventListener('change',function(e){var r=e.target.closest('tr[data-b]');if(!r)return;ed.beads[r.dataset.b]=ed.beads[r.dataset.b]||{};ed.beads[r.dataset.b][e.target.dataset.k]=Math.max(0,+e.target.value||0);beads();est()});
function filters(){var ws={};S().products.forEach(function(p){ws[SM.workOf(p)]=1});
  $('#scWork').innerHTML='<option value="">전체 작품</option>'+Object.keys(ws).sort().map(function(w){return '<option'+(w===cf.w?' selected':'')+'>'+esc(w)+'</option>'}).join('');
  $('#scKind').innerHTML='<option value="">전체 카테고리</option>'+SIM.GROUPS.map(function(g){return '<optgroup label="'+g+'">'+Object.keys(SIM.KINDS).filter(function(k){return SIM.KINDS[k].g===g}).map(function(k){return '<option value="'+k+'"'+(k===cf.k?' selected':'')+'>'+SIM.KINDS[k].n+'</option>'}).join('')+'</optgroup>'}).join('');
  $('#scOnly').checked=cf.only}
function cands(){var list=S().products.filter(function(p){if(cf.only)return pk[p.id];if(cf.w&&SM.workOf(p)!==cf.w)return false;if(cf.k&&p.kind!==cf.k)return false;if(cf.q&&(p.name+' '+p.char).toLowerCase().indexOf(cf.q)<0)return false;return true}).sort(function(a,b){return (pk[b.id]?1:0)-(pk[a.id]?1:0)});
  $('#scCount').textContent='고른 상품 '+Object.keys(pk).length+'종';$('#scCands').innerHTML=SM.candTiles(list.slice(0,240),pk);est()}
function est(){var f=$('#scForm');sync(f);$('#scEst').innerHTML=SM.estHtml(SM.estimate(Object.assign({},ed,{cand:Object.keys(pk)})),1,0)||'<p class="hint">후보 상품을 고르면 예상 원가와 순이익이 나와요.</p>'}
function sync(f){var n=function(k){return Math.max(0,+f[k].value||0)};['name','genre','desc','size','start','end','chars','kind','status'].forEach(function(k){ed[k]=f[k].value.trim()});
  ed.price=n('price');ed.pack=n('pack');ed.bMin=Math.max(1,n('bMin'));ed.bMax=Math.max(ed.bMin,n('bMax'));ed.limitDay=n('limitDay');ed.limitTotal=n('limitTotal');ed.pity={on:f.pOn.checked,bead:f.pBead.value,n:Math.max(2,Math.round(+f.pN.value||10))};ed.bonus={on:f.bOn.checked,prob:Math.min(90,n('bProb')),max:Math.min(20,Math.round(n('bMax')))}}
$('#scForm').addEventListener('input',function(e){if(e.target.closest('#scCands,#scBeads,.sc-filter'))return;if(e.target.name)est()});
$('#scCands').addEventListener('change',function(e){if(e.target.checked)pk[e.target.value]=1;else delete pk[e.target.value];$('#scCount').textContent='고른 상품 '+Object.keys(pk).length+'종';est()});
$('#scWork').onchange=function(){cf.w=this.value;cf.only=false;filters();cands()};$('#scKind').onchange=function(){cf.k=this.value;cf.only=false;filters();cands()};
$('#scQ').oninput=function(){cf.q=this.value.trim().toLowerCase();cf.only=false;$('#scOnly').checked=false;cands()};$('#scOnly').onchange=function(){cf.only=this.checked;cands()};
$('#scAll').onclick=function(){$$('#scCands input').forEach(function(i){i.checked=true;pk[i.value]=1});cands()};
var $$=SM.$$;
$('#scForm').photo.onchange=function(){var fl=this.files[0];if(!fl)return;SM.shrink(fl).then(function(b){img=b;$('#scImg').innerHTML='<span class="scpic has"><img src="'+URL.createObjectURL(b)+'" alt=""></span>'})};
$('#scForm').onsubmit=function(e){e.preventDefault();sync(e.target);if(!ed.name){SM.toast('스쿱 이름을 적어 주세요.');return}
  ed.cand=Object.keys(pk).filter(SM.prod);var isNew=ed._new;delete ed._new;
  if(isNew)S().scoops.push(ed);else{var i=S().scoops.findIndex(function(x){return x.id===ed.id});S().scoops[i]=ed}
  (img?SM.putPhoto('sc:'+ed.id,img):Promise.resolve()).then(function(){SM.save();var n=ed.name;ed=null;SM.views.scoops();SM.toast(n+(isNew?' 스쿱을 개설했어요.':' 스쿱을 저장했어요.'))})};
$('#scCancel').onclick=function(){ed=null;SM.views.scoops()};
SM.scoopDraft=function(p){SM.go('scoops');open(null);Object.assign(ed,p);pk={};(p.cand||[]).forEach(function(id){pk[id]=1});cf.only=true;SM.views.scoops()};
})();
