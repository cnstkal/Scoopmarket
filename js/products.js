/* 상품 창고 · 구슬 설정 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},regBlob=null;
var opts=function(o,sel){return Object.keys(o).map(function(k){return '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+esc(o[k])+'</option>'}).join('')};
var kindMap=function(){var m={};Object.keys(SIM.KINDS).forEach(function(k){m[k]=SIM.KINDS[k].n});return m};
var kindList=function(sel){return SM.byName(Object.keys(SIM.KINDS).filter(function(k){return !SIM.KINDS[k].hidden||k===sel}))};
var kindOpts=function(sel){return kindList(sel).map(function(k){return '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+esc(SIM.KINDS[k].n)+'</option>'}).join('')};
var beadMap=function(){var m={};S().beads.forEach(function(b){m[b.id]=b.name});return m};
var sizeMap=function(){var m={};Object.keys(SM.SIZES).forEach(function(k){m[k]=SM.SIZES[k].n});return m};

/* 재고를 늘린 만큼 원가 × 개수를 매입비로 차감. 돈이 모자라면 false */
function charge(p,qty){var total=Math.round((+p.cost||0)*qty);return total<=0||SM.pay('purchase',total,p.name+' '+qty+'개 매입')}
/* 바로 재입고: 원가만큼 현금에서 빠지고 재고가 늘어남 */
SM.restock=function(id,qty,quiet){var p=SM.prod(id),q=Math.round(+qty||0);if(!p)return false;if(q<1){SM.toast('재입고할 개수를 1개 이상 적어 주세요.');return false}
  if(!charge(p,q))return false;p.stock=(+p.stock||0)+q;var t=Date.now();S().pos.push({id:SM.uid(),at:t,pid:p.id,name:p.name,vendor:'',link:'',qty:q,unit:+p.cost||0,total:Math.round((+p.cost||0)*q),eta:'',status:'done',doneAt:t});if(quiet)return true;SM.save();SM.toast(p.name+' '+q+'개를 재입고했어요.'+paidNote(p,q));return true};
/* 전체 재입고: 합계가 가진 돈보다 크면 하나도 사지 않음 */
SM.restockAll=function(L){L=L.map(function(x){return {p:SM.prod(x.id),q:Math.round(+x.q||0)}}).filter(function(x){return x.p&&x.q>0});var sum=L.reduce(function(a,x){return a+Math.round((+x.p.cost||0)*x.q)},0);
  if(!L.length){SM.toast('재입고할 개수를 1개 이상 적어 주세요.');return false}
  if(sum>SM.cash()){SM.toast('돈이 '+won(sum-SM.cash())+' 모자라요. 개수를 줄여 주세요.');return false}
  L.forEach(function(x){SM.restock(x.p.id,x.q,true)});SM.save();SM.toast(L.length+'종 '+L.reduce(function(a,x){return a+x.q},0)+'개를 재입고했어요. 매입비 '+won(sum)+'이 차감됐어요.');return true};
var paidNote=function(p,qty){var total=Math.round((+p.cost||0)*qty);return total>0?' 매입비 '+won(total)+'이 차감됐어요.':''};

/* ---------- 등록 폼 ---------- */
function regInit(){var f=$('#regForm');setTimeout(multi,0);if([].map.call(f.kind.options,function(o){return o.value}).join()!==kindList().join()){var was=f.kind.value||'pouch';f.kind.innerHTML=kindOpts(was)}f.bead.innerHTML=opts(beadMap(),'pink');f.size.innerHTML=opts(sizeMap(),'s');
  $('#charList').innerHTML=SM.chars().map(function(c){return '<option value="'+esc(c)+'">'}).join('')}
$('#regForm').kind.onchange=function(){var K=SIM.KINDS[this.value],f=$('#regForm');if(!K)return;if(SM.bead(K.bead))f.bead.value=K.bead;f.size.value=K.size;f.size.onchange();f.cost.value=K.cost;f.price.value=K.price};
$('#regForm').size.onchange=function(){var q=SM.SIZES[this.value].q,f=$('#regForm');f.qMin.value=q[0];f.qMax.value=q[1]};
$('#regForm').photo.onchange=function(){var file=this.files[0],box=$('#regPhoto');if(!file)return;SM.shrink(file).then(function(b){regBlob=b;box.style.backgroundImage='url('+URL.createObjectURL(b)+')';box.classList.add('has')}).catch(function(){SM.toast('이 사진은 읽을 수 없어요. JPG나 PNG로 골라 주세요.')})};
/* 같은 사진으로 따로 등록: 사진 하나에 캐릭터가 여럿이면 줄마다 이름이 다른 별개 상품으로 등록.
   auto = 이름을 직접 고치지 않은 줄(위 상품명을 따라감), stock·cost가 null이면 위 칸의 값을 따라감 */
var rows=[],chipKey='';
var num=function(v){return Math.max(0,Math.round(+v||0))};
var rowStock=function(r){return r.stock==null?num($('#regForm').stock.value):r.stock},rowCost=function(r){return r.cost==null?num($('#regForm').cost.value):r.cost};
/* '치이카와 키링' + 하치와레 = '하치와레 키링' */
function nameFor(c){var f=$('#regForm'),b=f.name.value.trim(),was=b&&SM.charText?SM.charText(b):'';if(!b)b=(SIM.KINDS[f.kind.value]||{}).n||'';if(was&&b.indexOf(was)>-1)return b.replace(was,c);
  /* 작품 이름으로 시작하면 그 뒤에: '먼작귀 키링' + 하치와레 = '먼작귀 하치와레 키링' */
  var h=b.split(' ')[0];return b!==h&&SM.workIn&&SM.workIn(h)?h+' '+c+b.slice(h.length):c+' '+b}
function rowsHtml(){$('#multiRows').innerHTML=rows.map(function(r,i){return '<div class="mr"><input class="mr-n" data-mn="'+i+'" value="'+esc(r.n)+'" placeholder="상품명" aria-label="'+(i+1)+'번째 상품명"><button type="button" class="mr-x" data-mx="'+i+'" aria-label="빼기">×</button><label>재고<input type="number" min="0" inputmode="numeric" data-mq="'+i+'" value="'+rowStock(r)+'"></label><label>원가<input type="number" min="0" inputmode="numeric" data-mc="'+i+'" value="'+rowCost(r)+'"></label></div>'}).join('');chipKey='';multi()}
/* 위 칸이 바뀌면 따라가는 줄만 갱신 */
function multi(){var f=$('#regForm'),w=f.work.value.trim(),W=SIM.WORKS.filter(function(x){return x.w===w})[0];
  rows.forEach(function(r,i){if(r.auto){r.n=nameFor(r.c);$('[data-mn="'+i+'"]').value=r.n}if(r.stock==null)$('[data-mq="'+i+'"]').value=rowStock(r);if(r.cost==null)$('[data-mc="'+i+'"]').value=rowCost(r)});
  var key=w+'|'+rows.map(function(r){return r.c}).join();if(key!==chipKey){chipKey=key;$('#multiChips').innerHTML=(W?W.ch.concat((W.more||[]).map(function(n){return [n]})).map(function(x){var on=rows.some(function(r){return r.c===x[0]});return '<button type="button" data-mch="'+esc(x[0])+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+esc(x[0])+'</button>'}).join(''):'')+'<button type="button" data-madd>+ 직접 추가</button>'}
  $('#multiHint').textContent=W?'사진 속 캐릭터를 누르면 이름이 다른 상품으로 하나씩 등록돼요.':'상품명이나 작품 칸에 작품을 적으면 캐릭터가 나와요. 직접 추가해도 돼요.';
  $('#multiSum').textContent=rows.length?'아래 상품 '+rows.length+'종이 같은 사진으로 따로 등록돼요 · 매입비 '+won(SM.regTotal()):'';
  $('#regForm .reg-go button').textContent=rows.length?rows.length+'종 따로 등록':'창고에 등록'}
/* 지금 등록하면 드는 매입비 */
SM.regTotal=function(){var f=$('#regForm');return rows.length?rows.reduce(function(a,r){return a+rowStock(r)*rowCost(r)},0):num(f.cost.value)*num(f.stock.value)};
$('#regForm').addEventListener('input',function(e){var d=e.target.dataset;
  if(d.mn!=null){var r=rows[d.mn];r.n=e.target.value;r.auto=false}else if(d.mq!=null)rows[d.mq].stock=num(e.target.value);else if(d.mc!=null)rows[d.mc].cost=num(e.target.value);setTimeout(multi,0)});
$('#regForm').addEventListener('change',function(){setTimeout(multi,0)});
$('#multi').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.mx!=null)rows.splice(+d.mx,1);
  else if(d.mch!=null){var c=d.mch,at=rows.map(function(r){return r.c}).indexOf(c);if(at>-1)rows.splice(at,1);else rows.push({c:c,auto:true,n:nameFor(c),stock:null,cost:null})}
  else if(d.madd!=null)rows.push({c:'',auto:false,n:$('#regForm').name.value.trim(),stock:null,cost:null});else return;
  rowsHtml();if(d.madd!=null){var n=$('[data-mn="'+(rows.length-1)+'"]');n.focus();n.setSelectionRange(0,0)}});

/* 붙여넣기로 채우기: '이름: … 가격: … 카테고리: …' 글을 읽어 칸에 넣음 */
var PK={'캐릭터 이름':'','캐릭터명':'','캐릭터':'','상품명':'name','상품 이름':'name','제품명':'name','제품 이름':'name','이름':'name','매입 원가':'cost','매입가':'cost','원가':'cost','가격':'cost','카테고리':'kind','분류':'kind','종류':'kind','재고':'stock','수량':'stock','개수':'stock','작품':'work','장르':'work'};
function won2n(t){t=t.replace(/[,\s]/g,'');var m=t.match(/^\D*?(?:(\d+(?:\.\d+)?)만)?(?:(\d+(?:\.\d+)?)천)?(\d+)?/),v=m?(+m[1]||0)*1e4+(+m[2]||0)*1e3+(+m[3]||0):0;return m&&(m[1]||m[2]||m[3])?Math.round(v):null}
function pasteParse(t){var re=new RegExp('(^|[\\s\\-•*·,/\\[])('+Object.keys(PK).join('|')+')\\]?\\s*[:：]','g'),at=[],m,o={};t=String(t||'');
  while(m=re.exec(t))at.push({k:PK[m[2]],s:m.index,e:re.lastIndex});
  at.forEach(function(x,i){var v=t.slice(x.e,at[i+1]?at[i+1].s:t.length).trim().split(/\n/)[0].replace(/[\s,\/]+$/,'').trim();if(!x.k||!v)return;if(o[x.k]!=null){if(x.k==='name')o.more=1;return}if(!o.more)o[x.k]=v});return o}
function pasteFill(t){var f=$('#regForm'),o=pasteParse(t),done=[],fire=function(el){el.dispatchEvent(new Event('input',{bubbles:true}))};
  if(!['name','cost','kind','stock','work'].some(function(k){return o[k]})){SM.toast("복사한 글에서 '이름:', '가격:', '장르:'를 찾지 못했어요.");return false}
  /* 장르를 '카테고리:'로 적어도 알아들음: 아는 장르이거나, 아는 품목이 아니면 장르 */
  if(o.kind&&!o.work&&(SM.isWork(o.kind)||!SM.findKind(o.kind)&&!(SM.classify(o.kind,false)||{}).k)){o.work=o.kind;delete o.kind}
  /* 새 상품 글이면 앞 상품의 장르·카테고리 선택이 남지 않게 비우고 시작 */
  if(o.name){f.name.value='';f.work.value='';delete f.dataset.autoWork;fire(f.name)}
  if(o.work){f.work.value=SM.workName(o.work);delete f.dataset.autoWork;fire(f.work);done.push('장르')}
  if(o.name){f.name.value=o.name;fire(f.name);done.unshift('이름')}
  if(o.kind&&SM.setKindText(o.kind))done.push('카테고리');/* 카테고리를 고르면 원가가 기본값으로 바뀌므로 가격은 그다음 */
  var c=o.cost&&won2n(o.cost),q=o.stock&&won2n(o.stock);if(c!=null&&o.cost){f.cost.value=c;fire(f.cost);done.push('가격')}if(q!=null&&o.stock){f.stock.value=q;fire(f.stock);done.push('재고')}
  $('#pasteBox').hidden=true;$('#pasteBox').value='';SM.toast(done.join('·')+' 칸을 채웠어요.'+(o.more?' 상품이 여러 개라 첫 번째 것만 넣었어요.':''));return true}
function pasteBox(){var b=$('#pasteBox');b.hidden=false;b.focus();SM.toast('자동으로 읽지 못했어요. 아래 칸을 길게 눌러 붙여넣어 주세요.')}
$('#pasteBtn').onclick=function(){if(!navigator.clipboard||!navigator.clipboard.readText){pasteBox();return}navigator.clipboard.readText().then(function(t){if(t.trim())pasteFill(t);else SM.toast('복사한 글이 없어요. 상품 정보를 먼저 복사해 주세요.')},pasteBox)};
/* 칸에 직접 붙여넣어도 양식이면 나눠 넣음 */
$('#regForm').addEventListener('paste',function(e){var t=e.clipboardData&&e.clipboardData.getData('text')||'',o=pasteParse(t);if(e.target.id!=='pasteBox'&&Object.keys(o).length<2)return;e.preventDefault();pasteFill(t)});

$('#regForm').onsubmit=function(e){e.preventDefault();var f=e.target,n=function(k){return Math.max(0,Math.round(+f[k].value||0))},qMin=Math.max(1,n('qMin')),base=f.name.value.trim(),ch=f.char.value.trim();
  var make=function(o){var c=o?SM.charIn&&SM.charIn(o.n)||o.c:ch;return {id:SM.uid(),name:o?o.n.trim():base,char:c,work:f.work.value.trim()||(SIM.CH[c]||{}).work||'',kind:f.kind.value,bead:f.bead.value,size:f.size.value,qMin:qMin,qMax:Math.max(qMin,n('qMax')),cost:o?rowCost(o):n('cost'),price:n('price'),stock:o?rowStock(o):n('stock')}};
  if(f.dataset.keep&&base===f.dataset.keep.trim()&&!rows.length){SM.toast(base+' 뒤에 상품명을 이어서 적어 주세요.');f.name.focus();return}
  if(rows.some(function(r){return !r.n.trim()})){SM.toast('따로 등록할 상품명을 모두 적어 주세요.');return}
  if(rows.some(function(r,i){return rows.some(function(q,k){return k<i&&q.n.trim()===r.n.trim()})})){SM.toast('이름이 똑같은 상품이 있어요. 서로 다르게 적어 주세요.');return}
  var list=rows.length?rows.map(function(o){return {p:make(o),blob:regBlob}}):[{p:make(null),blob:regBlob}],total=SM.regTotal();
  /* 전부 살 돈이 있을 때만 등록 (일부만 등록되지 않게) */
  if(total>SM.cash()){SM.toast('잔액이 부족해요. 매입비 '+won(total)+', 보유 현금 '+won(SM.cash())+'.');return}
  list.forEach(function(x){charge(x.p,x.p.stock)});
  S().cfg.lastHead=SM.headChar?SM.headChar(base):'';
  S().products=list.map(function(x){return x.p}).concat(S().products);SM.save();
  Promise.all(list.map(function(x){return x.blob?SM.putPhoto(x.p.id,x.blob):null})).then(function(){regBlob=null;var box=$('#regPhoto');box.style.backgroundImage='';box.classList.remove('has');f.name.value='';delete f.dataset.keep;/* 장르는 남기되, 다음 이름에서 다른 장르가 보이면 바뀌게 */f.dataset.autoWork=f.dataset.heldWork=f.work.value.trim();f.photo.value='';if(SM.keepChar)SM.keepChar();f.stock.value=5;rows=[];rowsHtml();render();
    SM.toast((list.length>1?'상품 '+list.length+'종을 따로따로':list[0].p.name+' 상품을')+' 창고에 등록했어요.'+(total>0?' 매입비 '+won(total)+'이 차감됐어요.':''))})};

/* ---------- 창고 표 ---------- */
var picked={},shown=[];
function bulkUI(){var n=Object.keys(picked).length,all=shown.length&&shown.every(function(p){return picked[p.id]});$('#pickAll').checked=!!all;$('#pickDel').disabled=!n;$('#pickDel').textContent=n?'선택한 '+n+'개 삭제':'선택 삭제'}
function removeProducts(ids){var has={};ids.forEach(function(i){has[i]=1});var keep=function(a){return (a||[]).filter(function(i){return !has[i]})};
  S().products=S().products.filter(function(x){return !has[x.id]});S().scoops.forEach(function(sc){sc.cand=keep(sc.cand)});S().orders.forEach(function(o){if(o.status!=='done')o.lines.forEach(function(l){l.cand=keep(l.cand)})});
  ids.forEach(function(i){delete picked[i];if((S().photoUrls||{})[i])SM.putPhoto(i,null)});SM.save()}
$('#pickAll').onchange=function(){var on=this.checked;shown.forEach(function(p){if(on)picked[p.id]=1;else delete picked[p.id]});render()};
$('#pickDel').onclick=function(){var ids=Object.keys(picked);if(!ids.length||!confirm('선택한 상품 '+ids.length+'개를 창고에서 삭제할까요? 되돌릴 수 없어요.'))return;removeProducts(ids);render();SM.toast('상품 '+ids.length+'개를 삭제했어요.')};
function render(){regInit();if(SM.opt&&SM.opt.stock){$('#prodStock').value=SM.opt.stock;SM.opt.stock=null}var q=$('#prodSearch').value.trim().toLowerCase(),w=$('#prodWork').value,st=$('#prodStock').value,ps=S().products;
  var works={};ps.forEach(function(p){works[SM.workOf(p)]=1});var sel=$('#prodWork');sel.innerHTML='<option value="">전체 작품</option>'+Object.keys(works).map(function(k){return '<option'+(k===w?' selected':'')+'>'+esc(k)+'</option>'}).join('');
  var list=ps.filter(function(p){return (!q||(p.name+' '+p.char).toLowerCase().indexOf(q)>-1)&&(!w||SM.workOf(p)===w)&&(!$('#prodKind').value||p.kind===$('#prodKind').value)&&(!st||p.stock<1)});
  shown=list;var alive={};ps.forEach(function(p){alive[p.id]=1});Object.keys(picked).forEach(function(i){if(!alive[i])delete picked[i]});
  var val=ps.reduce(function(a,p){return a+p.stock*p.cost},0);
  $('#prodCount').textContent=list.length+'종 · 재고 원가 '+won(val);var kc={};ps.forEach(function(p){kc[p.kind]=(kc[p.kind]||0)+1});var kf=$('#prodKind').value;$('#prodKind').innerHTML='<option value="">전체 카테고리 ('+kindList().length+'종)</option>'+kindList().map(function(k){return '<option value="'+k+'"'+(k===kf?' selected':'')+'>'+esc(SIM.KINDS[k].n)+' '+(kc[k]||0)+'</option>'}).join('');
  var km=kindMap(),bm=beadMap(),sm=sizeMap();
  $('#prodTable').innerHTML='<thead><tr><th>사진</th><th>상품명</th><th>캐릭터</th><th>작품</th><th>카테고리</th><th>구슬</th><th>크기</th><th class="n">스쿱당 수량</th><th class="n">원가</th><th class="n">판매가</th><th class="n">재고</th><th></th></tr></thead><tbody>'+
    (list.length?list.slice(0,300).map(function(p){var b=SM.bead(p.bead);return '<tr data-id="'+p.id+'" class="'+(p.stock<1?'out':'')+'">'+
      '<td><span class="pickc"><input type="checkbox" data-pick aria-label="'+esc(p.name)+' 선택"'+(picked[p.id]?' checked':'')+'><label class="th" title="사진 바꾸기">'+SM.pic(p)+'<input type="file" accept="image/*" data-photo></label></span></td>'+
      '<td><input data-f="name" value="'+esc(p.name)+'"></td><td><input data-f="char" value="'+esc(p.char)+'" class="w8"></td><td><input data-f="work" value="'+esc(SM.workOf(p))+'" class="w8"></td>'+
      '<td><select data-f="kind">'+kindOpts(p.kind)+'</select></td>'+
      '<td><span class="bsel"><i class="dot" style="background:'+(b?b.color:'#ddd')+'"></i><select data-f="bead"><option value="">없음</option>'+opts(bm,p.bead)+'</select></span></td>'+
      '<td><select data-f="size">'+opts(sm,p.size)+'</select></td>'+
      '<td class="n"><input type="number" min="1" data-f="qMin" value="'+p.qMin+'" class="w4">~<input type="number" min="1" data-f="qMax" value="'+p.qMax+'" class="w4"></td>'+
      '<td class="n"><input type="number" min="0" step="10" data-f="cost" value="'+p.cost+'" class="w6"></td><td class="n"><input type="number" min="0" step="10" data-f="price" value="'+p.price+'" class="w6"></td>'+
      '<td class="n"><input type="number" min="0" data-f="stock" value="'+p.stock+'" class="w4 stk"></td>'+
      '<td><button class="x" data-del aria-label="'+esc(p.name)+' 삭제">삭제</button></td></tr>'}).join(''):'<tr><td colspan="12" class="empty">조건에 맞는 상품이 없어요.</td></tr>')+'</tbody>';bulkUI();
}
SM.views.products=render;
['prodSearch','prodWork','prodStock','prodKind'].forEach(function(id){$('#'+id).addEventListener(id==='prodSearch'?'input':'change',render)});
$('#prodTable').addEventListener('change',function(e){var tr=e.target.closest('tr[data-id]');if(!tr)return;var p=SM.prod(tr.dataset.id),t=e.target;
  if(t.hasAttribute('data-pick')){if(t.checked)picked[p.id]=1;else delete picked[p.id];bulkUI();return}
  if(t.hasAttribute('data-photo')){var file=t.files[0];if(!file)return;SM.shrink(file).then(function(b){return SM.putPhoto(p.id,b)}).then(render).catch(function(){SM.toast('이 사진은 읽을 수 없어요.')});return}
  var f=t.dataset.f;if(!f)return;
  if(f==='stock'){var added=Math.max(0,Math.round(+t.value||0))-p.stock;if(added>0){if(!charge(p,added)){t.value=p.stock;return}SM.toast(p.name+' 재고 '+added+'개 추가.'+paidNote(p,added))}}
 if(f==='cost'&&+t.value!==p.cost)S().priceLog.push({at:Date.now(),pid:p.id,name:p.name,old:p.cost,new:Math.max(0,Math.round(+t.value||0)),why:'직접 수정'});p[f]=t.type==='number'?Math.max(0,Math.round(+t.value||0)):t.value;
  if(f==='size'){p.qMin=SM.SIZES[p.size].q[0];p.qMax=SM.SIZES[p.size].q[1]}if(p.qMin<1)p.qMin=1;if(p.qMax<p.qMin)p.qMax=p.qMin;if(f==='char'&&!p.work)p.work=(SIM.CH[p.char]||{}).work||'';
  SM.save();if(['size','bead','qMin','qMax','stock'].indexOf(f)>-1)render()});
$('#prodTable').addEventListener('click',function(e){if(!e.target.hasAttribute('data-del'))return;var p=SM.prod(e.target.closest('tr').dataset.id);
  if(!confirm(p.name+' 상품을 창고에서 삭제할까요? 지난 추첨 기록의 이름과 원가는 남아요.'))return;removeProducts([p.id]);render()});

/* ---------- 구슬 ---------- */
function beads(){var tot=S().beads.reduce(function(a,b){return a+(+b.prob||0)},0)||1,cfg=S().cfg;
  $('#beadTable').innerHTML='<thead><tr><th>색</th><th>이름</th><th>나오는 상품 종류</th><th class="n">비율</th><th class="n">확률</th><th class="n">스쿱당 최소</th><th class="n">최대</th><th class="n">기본 수량</th><th class="n">연결 상품</th><th></th></tr></thead><tbody>'+
  S().beads.slice().sort(function(a,b){return (a.legacy?1:0)-(b.legacy?1:0)||a.name.localeCompare(b.name,'ko')}).map(function(b){var n=S().products.filter(function(p){return p.bead===b.id}).length;return '<tr data-id="'+b.id+'"><td><input type="color" data-f="color" value="'+esc(b.color)+'" aria-label="구슬 색"></td><td><input data-f="name" value="'+esc(b.name)+'" class="w6"></td><td><input data-f="cat" value="'+esc(b.cat)+'" class="wide"></td>'+
    '<td class="n"><input type="number" min="0" data-f="prob" value="'+b.prob+'" class="w4"></td><td class="n"><b>'+Math.round((+b.prob||0)/tot*100)+'%</b></td>'+
    '<td class="n"><input type="number" min="0" data-f="cMin" value="'+(b.cMin||0)+'" class="w4"></td><td class="n"><input type="number" min="0" data-f="cMax" value="'+(b.cMax||0)+'" class="w4" title="0은 제한 없음"></td>'+
    '<td class="n"><input type="number" min="1" data-f="min" value="'+b.min+'" class="w4">~<input type="number" min="1" data-f="max" value="'+b.max+'" class="w4"></td><td class="n">'+n+'종</td><td><button class="x" data-del>삭제</button></td></tr>'}).join('')+'</tbody>';
  $('#bOn').checked=!!cfg.bonusOn;$('#bProb').value=cfg.bonusProb;$('#bMax').value=cfg.bonusMax;$('#cPack').value=cfg.pack;$('#cPrice').value=cfg.price;$('#cShip').value=cfg.ship}
SM.views.beads=beads;
$('#beadTable').addEventListener('change',function(e){var tr=e.target.closest('tr[data-id]'),f=e.target.dataset.f;if(!tr||!f)return;var b=SM.bead(tr.dataset.id);b[f]=e.target.type==='number'?Math.max(0,+e.target.value||0):e.target.value;if(b.max<b.min)b.max=b.min;SM.save();beads()});
$('#beadTable').addEventListener('click',function(e){if(!e.target.hasAttribute('data-del'))return;var b=SM.bead(e.target.closest('tr').dataset.id),n=S().products.filter(function(p){return p.bead===b.id}).length;
  if(!confirm(b.name+' 구슬을 삭제할까요?'+(n?' 연결된 상품 '+n+'종은 구슬이 없어져 추첨에서 빠져요.':'')))return;S().beads=S().beads.filter(function(x){return x!==b});S().products.forEach(function(p){if(p.bead===b.id)p.bead=''});SM.save();beads()});
$('#addBead').onclick=function(){S().beads.push({id:SM.uid(),name:'새 구슬',color:'#F7B48A',cat:'',prob:10,cMin:0,cMax:0,min:1,max:2});SM.save();beads()};
$('.bonus-box').addEventListener('change',function(e){var c=S().cfg,t=e.target,v=Math.max(0,+t.value||0);
  if(t.id==='bOn')c.bonusOn=t.checked;if(t.id==='bProb')c.bonusProb=Math.min(90,v);if(t.id==='bMax')c.bonusMax=Math.min(20,Math.round(v));if(t.id==='cPack')c.pack=v;if(t.id==='cPrice')c.price=v;if(t.id==='cShip')c.ship=v;SM.save();beads()});
})();
