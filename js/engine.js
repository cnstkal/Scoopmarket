/* 추첨 규칙: 주문 줄(스쿱 종류)마다 운영자가 고른 후보 안에서만, 재고 있는 것만, 그 스쿱의 확률로 */
(function(){
'use strict';
var SM=window.SM,rnd=SM.rnd,rint=SM.rint;
var cfgOf=function(l,b){var c=(l.beads||{})[b.id]||{};return {prob:c.prob!=null?+c.prob:+b.prob,cMin:c.cMin!=null?+c.cMin:+b.cMin||0,cMax:c.cMax!=null?+c.cMax:+b.cMax||0}};
SM.cfgOf=cfgOf;
SM.avail=function(l){var f=SM.freeKinds(l);return l.cand.map(SM.prod).filter(function(p){return p&&p.stock>0&&f[p.kind]>0&&SM.bead(p.bead)})};
SM.eligible=function(l){var ps=SM.avail(l);return SM.S.beads.filter(function(b){return cfgOf(l,b).prob>0&&ps.some(function(p){return p.bead===b.id})})};

/* 원가가 높은 상품(6,000원 이상)은 뜨는 횟수를 절반으로 */
SM.HIGH_COST=6000;SM.HIGH_RATE=.5;
var costW=function(p){return (+p.cost||0)>=SM.HIGH_COST?SM.HIGH_RATE:1},sumW=function(ps){return ps.reduce(function(a,p){return a+costW(p)},0)};
/* 구슬 확률: 설정값에 그 구슬에 담긴 상품들의 원가 가중치 평균을 곱함 */
function beadW(l,b,ps){var mine=ps.filter(function(p){return p.bead===b.id});return cfgOf(l,b).prob*(mine.length?sumW(mine)/mine.length:1)}
function pickW(list,w){var ws=list.map(w),r=rnd()*ws.reduce(function(a,x){return a+x},0);for(var i=0;i<list.length;i++){r-=ws[i];if(r<0)return list[i]}return list[list.length-1]}
function weighted(l,list){var ps=SM.avail(l);return pickW(list,function(b){return beadW(l,b,ps)})}
function pickBead(l,counts){var el=SM.eligible(l);if(!el.length)return null;var ok=el.filter(function(b){var m=cfgOf(l,b).cMax;return !m||(counts[b.id]||0)<m});return weighted(l,ok.length?ok:el)}
function take(l,b,bonus){var ps=SM.avail(l).filter(function(p){return p.bead===b.id});if(!ps.length)return null;
  var p=pickW(ps,costW),lo=+p.qMin||+b.min||1,hi=+p.qMax||+b.max||lo,same=ps.filter(function(y){return y.kind===p.kind}),q=Math.max(1,Math.min(p.stock,SM.freeKinds(l)[p.kind]||1,rint(lo,hi)));
  /* 상품은 아직 안 정함: 원가는 그 카테고리 평균으로 어림 */
  var x={bead:b.id,pid:null,name:SM.kindName(p.kind),char:'',work:'',kind:p.kind,size:p.size,qty:q,cost:Math.round(same.reduce(function(a,y){return a+(+y.cost||0)},0)/same.length),price:0,bonus:!!bonus,open:1};SM.pendOpen(x);return x}

/* 스쿱 하나 추첨. 카테고리와 개수만 정하고, 재고는 포장에서 상품을 고를 때 차감된다. */
SM.drawScoop=function(l){
  var B=l.bonus||{},n=Math.max(1,rint(l.bMin,l.bMax)),counts={},items=[],seq=[],queue=0,R={bonusBeads:0,bonusUsed:0,bonusLost:0,soldOut:false};
  var slots=new Array(n).fill(null),free=slots.map(function(_,i){return i});
  SM.eligible(l).forEach(function(b){for(var k=0;k<cfgOf(l,b).cMin&&free.length;k++){var j=Math.floor(rnd()*free.length);slots[free[j]]=b.id;free.splice(j,1)}});
  function one(b,bonus){var x=take(l,b,bonus);if(!x)return false;counts[b.id]=(counts[b.id]||0)+1;items.push(x);seq.push({t:'bead',i:items.length-1});
    if(B.on&&rnd()<(+B.prob||0)/100){R.bonusBeads++;var lim=(R.bonusUsed+queue)>=(+B.max||0);if(lim)R.bonusLost++;else queue++;seq.push({t:'bonus',lost:lim})}
    return true}
  for(var i=0;i<n;i++){var b=slots[i]&&SM.eligible(l).filter(function(x){return x.id===slots[i]})[0]||pickBead(l,counts);if(!b||!one(b,false)){R.soldOut=true;break}}
  while(queue>0){queue--;var bb=pickBead(l,counts);if(!bb||!one(bb,true)){R.soldOut=true;R.bonusLost+=queue+1;queue=0;break}R.bonusUsed++}
  R.base=items.filter(function(x){return !x.bonus}).length;R.items=items;R.seq=seq;R.at=Date.now();R.price=+l.price||0;R.pack=+l.pack||0;R.sid=l.sid;
  return items.length?R:null;
};

/* 판매 전 예상 원가 (설정값 cfg: cand, bMin, bMax, beads, bonus, price, pack) */
SM.estimate=function(c){
  var ps=c.cand.map(SM.prod).filter(function(p){return p&&p.stock>0&&SM.bead(p.bead)}),B=c.bonus||{};
  var beads=SM.S.beads.filter(function(b){return cfgOf(c,b).prob>0&&ps.some(function(p){return p.bead===b.id})}),tot=beads.reduce(function(a,b){return a+beadW(c,b,ps)},0);
  var nBase=((+c.bMin||1)+(+c.bMax||+c.bMin||1))/2,q=B.on?Math.min(.9,(+B.prob||0)/100):0,extra=q?Math.min(nBase*q/(1-q),+B.max||0):0,nAll=nBase+extra;
  var rows=[];beads.forEach(function(b){var mine=ps.filter(function(p){return p.bead===b.id}),P=beadW(c,b,ps)/tot,mw=sumW(mine);
    mine.forEach(function(p){var lo=+p.qMin||+b.min||1,hi=+p.qMax||+b.max||lo,aq=Math.min(p.stock,(lo+hi)/2),times=nAll*P*costW(p)/mw;rows.push({p:p,b:b,times:times,qty:times*aq,unit:+p.cost||0,line:times*aq*(+p.cost||0)})})});
  var goods=rows.reduce(function(a,r){return a+r.line},0),pack=+c.pack||0,price=+c.price||0,cost=goods+pack,profit=price-cost;
  return {rows:rows,nBase:nBase,extra:extra,goods:goods,pack:pack,cost:cost,price:price,profit:profit,margin:cost?profit/cost:0,beads:beads,tot:tot};
};
})();
