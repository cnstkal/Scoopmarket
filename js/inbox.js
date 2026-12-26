/* 받은 상품함: 캡처로 보내 준 상품을 앱이 열릴 때 창고에 한 번만 등록. 매입비(원가×재고)는 직접 등록할 때처럼 차감 */
(function(){
'use strict';
var SM=window.SM;
SM.INBOX=[
  {id:'in-kurimanju-shisa-mug',name:'쿠리만쥬 시사 맥주잔',char:'쿠리만쥬',work:'치이카와',kind:'cup',cost:2029,stock:5,img:'img/new/kurimanju-shisa-mug.jpg'}
];
SM.takeInbox=function(){var S=SM.S,seen=S.cfg.inbox=S.cfg.inbox||{},added=[],spent=0,short=0;
  SM.INBOX.forEach(function(x){
    if(seen[x.id]||SM.prod(x.id)){seen[x.id]=1;return}
    var K=SIM.KINDS[x.kind],total=x.cost*x.stock;if(!K)return;
    if(total>SM.cash()){short++;return}
    var bead=SM.kindBead(x.kind).id;
    if(total>0)SM.pay('purchase',total,x.name+' '+x.stock+'개 매입');
    S.products.unshift({id:x.id,name:x.name,char:x.char,work:x.work,kind:x.kind,bead:bead,size:K.size,qMin:1,qMax:1,cost:x.cost,price:0,stock:x.stock});
    seen[x.id]=1;added.push(x);spent+=total});
  SM.save();
  if(short)SM.toast('돈이 모자라 새 상품 '+short+'개는 아직 못 들였어요. 돈이 생기면 다시 열 때 등록돼요.');
  if(!added.length)return Promise.resolve(0);
  SM.toast('새 상품 '+added.length+'개를 등록했어요. 매입비 '+SM.won(spent)+'이 차감됐어요.');
  return Promise.all(added.map(function(x){return fetch(x.img).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return SM.putPhoto(x.id,b)}).catch(function(){})})).then(function(){SM.go(SM.cur,SM.opt);return added.length})};
document.addEventListener('DOMContentLoaded',function(){SM.loadPhotos().then(SM.takeInbox)});
})();
