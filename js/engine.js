/* 추첨 규칙: 운영자가 고른 후보 상품 안에서만, 재고 있는 것만 */
(function(){
'use strict';
var SM=window.SM,rnd=SM.rnd,rint=SM.rint;

SM.avail=function(o){return o.cand.map(SM.prod).filter(function(p){return p&&p.stock>0&&SM.bead(p.bead)})};
SM.eligible=function(o){var ps=SM.avail(o);return SM.S.beads.filter(function(b){return (+b.prob||0)>0&&ps.some(function(p){return p.bead===b.id})})};

function weighted(list){var t=list.reduce(function(a,b){return a+(+b.prob)},0),r=rnd()*t;for(var i=0;i<list.length;i++){r-=+list[i].prob;if(r<0)return list[i]}return list[list.length-1]}
function pickBead(o,counts){var el=SM.eligible(o);if(!el.length)return null;
  var ok=el.filter(function(b){return !(+b.cMax)||(counts[b.id]||0)<+b.cMax});return weighted(ok.length?ok:el)}
function take(o,b,bonus){var ps=SM.avail(o).filter(function(p){return p.bead===b.id});if(!ps.length)return null;
  var p=ps[Math.floor(rnd()*ps.length)],lo=+p.qMin||+b.min||1,hi=+p.qMax||+b.max||lo,q=Math.max(1,Math.min(p.stock,rint(lo,hi)));
  p.stock-=q;
  return {bead:b.id,pid:p.id,name:p.name,char:p.char,kind:p.kind,size:p.size,qty:q,cost:+p.cost||0,price:+p.price||0,bonus:!!bonus}}

/* 한 스쿱 추첨. 재고는 여기서 바로 차감된다. */
SM.drawScoop=function(o){
  var cfg=SM.S.cfg,n=Math.max(1,rint(o.bMin,o.bMax)),counts={},items=[],seq=[],queue=0,R={bonusBeads:0,bonusUsed:0,bonusLost:0,soldOut:false};
  /* 색별 최소 등장 개수는 무작위 자리에 먼저 배치 */
  var slots=new Array(n).fill(null),free=slots.map(function(_,i){return i});
  SM.eligible(o).forEach(function(b){for(var k=0;k<(+b.cMin||0)&&free.length;k++){var j=Math.floor(rnd()*free.length);slots[free[j]]=b.id;free.splice(j,1)}});
  function one(b,bonus){var x=take(o,b,bonus);if(!x)return false;counts[b.id]=(counts[b.id]||0)+1;items.push(x);seq.push({t:'bead',i:items.length-1});
    if(cfg.bonusOn&&rnd()<(+cfg.bonusProb||0)/100){R.bonusBeads++;var lim=(R.bonusUsed+queue)>=(+cfg.bonusMax||0);if(lim)R.bonusLost++;else queue++;seq.push({t:'bonus',lost:lim})}
    return true}
  for(var i=0;i<n;i++){var b=slots[i]&&SM.eligible(o).filter(function(x){return x.id===slots[i]})[0]||pickBead(o,counts);
    if(!b||!one(b,false)){R.soldOut=true;break}}
  while(queue>0){queue--;var bb=pickBead(o,counts);if(!bb||!one(bb,true)){R.soldOut=true;R.bonusLost+=queue+1;queue=0;break}R.bonusUsed++}
  R.base=items.filter(function(x){return !x.bonus}).length;
  R.items=items;R.seq=seq;R.at=Date.now();R.price=+o.price||0;R.pack=+o.pack||0;
  return items.length?R:null;
};

/* 판매 전 예상: 후보·확률·수량·보너스 기대값으로 계산 */
SM.estimate=function(cand,o){
  var ps=cand.map(SM.prod).filter(function(p){return p&&p.stock>0&&SM.bead(p.bead)}),cfg=SM.S.cfg;
  var beads=SM.S.beads.filter(function(b){return (+b.prob||0)>0&&ps.some(function(p){return p.bead===b.id})}),tot=beads.reduce(function(a,b){return a+(+b.prob)},0);
  var nBase=((+o.bMin||1)+(+o.bMax||+o.bMin||1))/2,q=cfg.bonusOn?Math.min(.9,(+cfg.bonusProb||0)/100):0,extra=q?Math.min(nBase*q/(1-q),+cfg.bonusMax||0):0,nAll=nBase+extra;
  var rows=[];beads.forEach(function(b){var mine=ps.filter(function(p){return p.bead===b.id}),P=(+b.prob)/tot;
    mine.forEach(function(p){var lo=+p.qMin||+b.min||1,hi=+p.qMax||+b.max||lo,aq=Math.min(p.stock,(lo+hi)/2),times=nAll*P/mine.length;
      rows.push({p:p,b:b,times:times,qty:times*aq,unit:+p.cost||0,line:times*aq*(+p.cost||0)})})});
  var goods=rows.reduce(function(a,r){return a+r.line},0),pack=+o.pack||0,price=+o.price||0,cost=goods+pack,profit=price-cost;
  return {rows:rows,nBase:nBase,extra:extra,goods:goods,pack:pack,cost:cost,price:price,profit:profit,margin:cost?profit/cost:0,beads:beads,tot:tot};
};
})();
