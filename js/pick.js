/* 추첨은 카테고리만 정하고, 어떤 상품을 넣을지는 포장할 때 사장님이 고름.
   추첨 결과(item)에 open이 있으면 아직 안 고른 자리. 고르는 순간 재고가 빠지고, 다시 빼면 재고가 돌아와요. */
(function(){
'use strict';
var SM=window.SM,S=function(){return SM.S};
var uniq=function(a){return a.filter(function(x,i){return a.indexOf(x)===i})};
SM.items=function(o){var a=[];o.lines.forEach(function(l){l.res.forEach(function(r){r&&r.items.forEach(function(x){if(!x.skip)a.push(x)})})});return a};

/* 이 스쿱 줄에 넣을 수 있는 상품 (지금 스쿱 후보 + 주문 때 후보, 주문 장르 안에서) */
SM.lineProds=function(l,o){var sc=SM.scoop(l.sid),g=o&&o.genre;return uniq((sc&&sc.cand||[]).concat(l.cand||[])).map(SM.prod).filter(function(p){return p&&(!g||SM.workOf(p)===g)})};
function slots(o,k){var a=[];o.lines.forEach(function(l){l.res.forEach(function(r){r&&r.items.forEach(function(x){if(x.open&&(!k||x.kind===k))a.push({l:l,r:r,x:x})})})});return a}
SM.openNeed=function(o){var m={};slots(o).forEach(function(s){var k=s.x.kind;m[k]=m[k]||{kind:k,n:0,q:0};m[k].n++;m[k].q+=s.x.qty});return m};
/* 손님이 빼 달라고 한 카테고리·캐릭터 */
SM.unwanted=function(o,p){var P=o&&o.prefs||{},c=p.char||p.name||'';return (P.avoid||[]).indexOf(p.kind)>-1||(P.dislikes||[]).some(function(d){return c.indexOf(d)>-1})};
SM.openProds=function(o,k){var L=uniq([].concat.apply([],slots(o,k).map(function(s){return SM.lineProds(s.l,o)}))).filter(function(p){return p.kind===k}),ok=L.filter(function(p){return !SM.unwanted(o,p)});return ok.some(function(p){return p.stock>0})?ok:L};

/* 추첨할 때 카테고리마다 남은 재고: 다른 주문이 아직 안 고른 자리만큼은 빼 둠 */
var pend=[];SM.pendOpen=function(x){if(!pend.length)Promise.resolve().then(function(){pend=[]});pend.push(x)};
SM.freeKinds=function(l){var ids={},f={};l.cand.forEach(function(id){var p=SM.prod(id);if(p&&p.stock>0){ids[p.id]=1;f[p.kind]=(f[p.kind]||0)+p.stock}});
  var seen=[];S().orders.forEach(function(o){if(o.status==='cancel'||o.refunded)return;slots(o).forEach(function(s){seen.push(s.x);if(f[s.x.kind]&&SM.lineProds(s.l,o).some(function(p){return ids[p.id]&&p.kind===s.x.kind}))f[s.x.kind]-=s.x.qty})});
  pend.forEach(function(x){if(x.open&&seen.indexOf(x)<0&&f[x.kind])f[x.kind]-=x.qty});return f};

/* 추첨 후보: 주문 뒤에 등록한 상품도 넣고, 손님이 빼 달라고 한 상품은 뺌 (그것밖에 등록돼 있지 않을 때만 그대로 둠) */
SM.freshCand=function(o){o.lines.forEach(function(l){var L=SM.lineProds(l,o),ok=L.filter(function(p){return !SM.unwanted(o,p)});l.cand=(ok.length?ok:L).map(function(p){return p.id})})};
SM.noDraw=function(o){return o.lines.some(function(l){return SM.lineProds(l,o).some(function(p){return p.stock>0&&SM.unwanted(o,p)})})?'손님이 빼 달라고 한 상품만 남았어요. 다른 상품을 재입고해 주세요.':'나올 수 있는 상품이 없어요. 후보 상품의 재고를 확인하세요.'};

/* 고르기 · 되돌리기 · 빼고 포장 */
SM.charFor=function(o,p){if(p.char)return p.char;var P=o.prefs||{},w=SM.workOf(p),of=function(c){return (SIM.CH[c]||{}).work===w};if(P.must&&P.must.kind===p.kind&&of(P.must.char))return P.must.char;return (P.likes||[]).filter(of)[0]||''};
SM.pickFor=function(o,pid){var p=SM.prod(pid);if(!p||p.stock<1)return null;var s=slots(o,p.kind).filter(function(s){return SM.lineProds(s.l,o).indexOf(p)>-1})[0];if(!s)return null;
  var x=s.x,q=Math.min(p.stock,x.qty);x.est=x.est||{cost:x.cost,name:x.name};
  if(q<x.qty){/* 재고가 모자라면 나머지는 다른 상품으로 */x.gid=x.gid||SM.uid();s.r.items.push({bead:x.bead,pid:null,name:x.est.name,char:'',work:'',kind:x.kind,size:x.size,qty:x.qty-q,cost:x.est.cost,price:0,bonus:x.bonus,open:1,part:1,gid:x.gid,est:x.est})}
  delete x.open;Object.assign(x,{picked:1,pid:p.id,name:p.name,char:SM.charFor(o,p),work:SM.workOf(p),size:p.size,qty:q,cost:+p.cost||0,price:+p.price||0});p.stock-=q;return x};
SM.unpick=function(o,pid){var f=null;o.lines.forEach(function(l){l.res.forEach(function(r){r&&r.items.forEach(function(x){if(x.picked&&x.pid===pid)f={r:r,x:x}})})});if(!f)return false;
  var x=f.x,p=SM.prod(pid),e=x.est||{};if(p)p.stock+=x.qty;delete x.picked;Object.assign(x,{open:1,pid:null,name:e.name||SM.kindName(x.kind),char:'',work:'',cost:e.cost!=null?e.cost:x.cost,price:0});
  var sib=x.gid&&f.r.items.filter(function(y){return y!==x&&y.gid===x.gid&&y.open})[0];
  if(sib){var gone=sib.part?sib:x,keep=gone===sib?x:sib;keep.qty+=gone.qty;f.r.items.splice(f.r.items.indexOf(gone),1)}return true};
SM.skipOpen=function(o,k){slots(o,k).forEach(function(s){delete s.x.open;Object.assign(s.x,{skip:1,qty:0,cost:0,name:SM.kindName(k)+' (빼고 포장)'})})};

/* 포장 수량: 고른 상품은 상품별로, 안 고른 자리는 카테고리별로 */
SM.packNeed=function(o){var m={};SM.items(o).forEach(function(x){if(x.open)return;var k=x.pid;m[k]=m[k]||{pid:k,name:x.name,bead:x.bead,kind:x.kind,size:x.size,n:0,q:0,picked:0};m[k].n++;m[k].q+=x.qty;if(x.picked)m[k].picked++});return m};
SM.packUnits=function(o){var n=SM.packNeed(o),t=slots(o).length,g=0,c={};((o.packing||{}).placed||[]).forEach(function(u){if(u.where==='box')c[u.pid]=(c[u.pid]||0)+1});Object.keys(n).forEach(function(k){t+=n[k].n;g+=Math.min(n[k].n,c[k]||0)});return {need:t,got:g}};

/* 이미 추첨했지만 아직 안 담은 주문도 새 방식으로 한 번 바꿈: 빠졌던 재고를 돌려놓고 카테고리 자리로 */
document.addEventListener('DOMContentLoaded',function(){var c=S().cfg,nw=S().orders.filter(function(o){return o.status==='new'});if(nw.length){nw.forEach(function(o){o.status='ready'});SM.save();SM.badge()}if(c.openV)return;
  S().orders.forEach(function(o){if(o.status==='cancel'||o.refunded||o.ship||(o.packing&&o.packing.done))return;var put={};((o.packing||{}).placed||[]).forEach(function(u){put[u.pid]=(put[u.pid]||0)+1});
    SM.items(o).forEach(function(x){var p=x.pid&&SM.prod(x.pid);if(!p||x.open||x.picked)return;x.est={cost:x.cost,name:SM.kindName(x.kind)};if(put[x.pid]>0){put[x.pid]--;x.picked=1;return}
      p.stock+=x.qty;Object.assign(x,{open:1,pid:null,name:x.est.name,char:'',work:'',price:0})})});
  c.openV=1;SM.save();if(SM.cur==='pack'||SM.cur==='orders')setTimeout(function(){SM.go(SM.cur,SM.opt)},0)});

/* 구슬 하나 = 상품 하나: 여러 개짜리로 뽑혀 있던 진행 중 주문도 한 번만 하나씩으로 정리하고 남는 재고는 돌려놓음 */
document.addEventListener('DOMContentLoaded',function(){var c=S().cfg;if(c.oneV)return;var n=0;
  S().orders.forEach(function(o){if(o.status==='cancel'||o.refunded||o.ship||(o.packing&&o.packing.done))return;o.lines.forEach(function(l){l.res.forEach(function(r){if(!r)return;
    r.items=r.items.filter(function(x){return !(x.open&&x.part&&r.items.some(function(y){return y!==x&&y.gid===x.gid&&!y.part}))});
    r.items.forEach(function(x){if(x.skip||!(x.qty>1))return;if(x.picked){var p=SM.prod(x.pid);if(p)p.stock+=x.qty-1}if(x.open||x.picked){x.qty=1;n++}})})})});
  c.oneV=1;SM.save();if(n&&(SM.cur==='pack'||SM.cur==='draw'||SM.cur==='orders'))setTimeout(function(){SM.go(SM.cur,SM.opt)},0)});
})();
