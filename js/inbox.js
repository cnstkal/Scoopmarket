/* 받은 상품함: 캡처로 보내 준 상품을 앱이 열릴 때 창고에 한 번만 등록. 매입비(원가×재고)는 직접 등록할 때처럼 차감.
   판매가는 카테고리 기본값. 캐릭터는 사진으로 알아본 것 (여러 캐릭터가 나오면 이름 앞에 오는 캐릭터). */
(function(){
'use strict';
var SM=window.SM;
function it(id,name,kind,cost,char,img){return {id:id,name:name,char:char||'치이카와',work:'치이카와',kind:kind,cost:cost,stock:5,img:img||('img/new/'+id+'.jpg')}}
SM.INBOX=[
  it('in-kurimanju-shisa-mug','쿠리만쥬 시사 맥주잔','cup',2029,'쿠리만쥬'),
  it('in-wallet-chiikawa','치이카와 카드지갑','wallet',1470),
  it('in-keychain-chiikawa','치이카와 캐릭터 키링 (4종)','key',321),
  it('in-wristpad-chiikawa','치이카와 손목받침 마우스패드','mousepad',886),
  it('in-hairclip-chiikawa','치이카와 헤어핀','clip',285),
  it('in-idkey-chiikawa','치이카와 병원 신분증 키링 (8종)','key',254),
  it('in-notebook-chiikawa','치이카와 A5 활판 노트','note',655),
  it('in-rainplush-chiikawa','치이카와 여름 우의 인형','plush',3724),
  it('in-beeclip-chiikawa','치이카와 벌 인형 집게','clip',2953),
  it('in-slipper-chiikawa','치이카와 털 슬리퍼','slipper',10857)
];
SM.takeInbox=function(){var S=SM.S,seen=S.cfg.inbox=S.cfg.inbox||{},added=[],spent=0,short=0;
  SM.INBOX.forEach(function(x){
    var old=SM.prod(x.id);if(old&&!old.price&&SIM.KINDS[x.kind])old.price=SIM.KINDS[x.kind].price;/* 앞서 판매가 0으로 들어간 상품 바로잡기 */
    if(seen[x.id]||old){seen[x.id]=1;return}
    var K=SIM.KINDS[x.kind];if(!K)return;
    var total=x.cost*x.stock;
    if(total>SM.cash()){short++;return}
    var bead=SM.kindBead(x.kind).id;
    if(total>0)SM.pay('purchase',total,x.name+' '+x.stock+'개 매입');
    S.products.unshift({id:x.id,name:x.name,char:x.char,work:x.work,kind:x.kind,bead:bead,size:K.size,qMin:1,qMax:1,cost:x.cost,price:K.price,stock:x.stock});
    seen[x.id]=1;added.push(x);spent+=total});
  SM.save();
  if(short)SM.toast('돈이 모자라 새 상품 '+short+'개는 아직 못 들였어요. 돈이 생기면 다시 열 때 등록돼요.');
  if(!added.length)return Promise.resolve(0);
  SM.toast('새 상품 '+added.length+'개를 등록했어요. 매입비 '+SM.won(spent)+'이 차감됐어요.');
  return Promise.all(added.map(function(x){return fetch(x.img).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return SM.putPhoto(x.id,b)}).catch(function(){})})).then(function(){SM.go(SM.cur,SM.opt);return added.length})};
document.addEventListener('DOMContentLoaded',function(){SM.loadPhotos().then(SM.takeInbox)});
})();
