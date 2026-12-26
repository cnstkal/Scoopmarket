/* 공통: 상태 저장, 도구, 돈 장부, 사진, 탭 */
(function(){
'use strict';
var SM=window.SM={};
var $=SM.$=function(s,r){return (r||document).querySelector(s)};
SM.$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
SM.KEY='scoopmarket-v3';
SM.SIZES={s:{n:'소형',q:[3,5]},m:{n:'중형',q:[2,3]},l:{n:'대형',q:[1,2]},xl:{n:'특대형',q:[1,1]}};
SM.KINDS_SC=['기본','캐릭터 집중','시즌 이벤트','럭키박스','가격대 특별'];
SM.won=function(n){return (Math.round(n)||0).toLocaleString('ko-KR')+'원'};
SM.pct=function(a,b){return b?Math.round(a/b*100)+'%':'-'};
SM.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
SM.uid=function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)};
SM.rnd=function(){var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296};
SM.rint=function(a,b){a=Math.round(a);b=Math.round(b);if(b<a){var t=a;a=b;b=t}return a+Math.floor(SM.rnd()*(b-a+1))};
SM.day=function(t){var d=new Date(t==null?Date.now():t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
SM.date=function(t){return new Date(t).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})};

/* ---------- 데이터 ---------- */
function beadCfg(over){var m={};SM.S.beads.forEach(function(b){m[b.id]={prob:b.prob,cMin:b.cMin,cMax:b.cMax}});Object.keys(over||{}).forEach(function(k){Object.assign(m[k],over[k])});return m}
SM.beadCfg=beadCfg;
SM.newScoop=function(o){var c=SM.S.cfg;return Object.assign({id:SM.uid(),created:Date.now(),name:'새 스쿱',genre:'',kind:'기본',desc:'',price:c.price,size:'기본 (구슬 4~5개)',bMin:4,bMax:5,start:'',end:'',status:'on',limitDay:0,limitTotal:0,chars:'',cand:[],beads:beadCfg(),bonus:{on:c.bonusOn,prob:c.bonusProb,max:c.bonusMax},pack:c.pack},o||{})};
function seed(){
  SM.S={
    beads:[
      {id:'pink',name:'분홍',color:'#F4A3C0',cat:'스티커, 씰, 마스킹테이프 같은 작은 종이 굿즈',prob:38,cMin:1,cMax:0,min:3,max:5},
      {id:'yellow',name:'노랑',color:'#F6D365',cat:'볼펜, 연필, 샤프 같은 문구류',prob:20,cMin:0,cMax:3,min:1,max:2},
      {id:'blue',name:'파랑',color:'#7DB6EE',cat:'키링, 아크릴 굿즈, 작은 장식품',prob:20,cMin:0,cMax:3,min:1,max:2},
      {id:'green',name:'초록',color:'#86CFA0',cat:'생활잡화, 파우치, 소형 소품',prob:12,cMin:0,cMax:2,min:1,max:2},
      {id:'purple',name:'보라',color:'#A68BDB',cat:'인형, 가방처럼 부피가 큰 캐릭터 굿즈',prob:10,cMin:0,cMax:1,min:1,max:1}
    ],
    cfg:{bonusOn:true,bonusProb:10,bonusMax:3,pack:600,price:15000,ship:3000,capital:1000000},
    products:SIM.warehouse(SM.SIZES,SM.uid),scoops:[],customers:[],orders:[],ledger:[],pos:[],posts:[],events:[],priceLog:[],trend:{}
  };
  var P=SM.S.products,by=function(f){return P.filter(f).map(function(p){return p.id})},y=new Date().getFullYear();
  /* 예시 스쿱: 운영자가 언제든 후보를 바꿀 수 있는 시작용 구성 */
  SM.S.scoops=[
    SM.newScoop({name:'산리오 스쿱',genre:'산리오',kind:'기본',desc:'쿠로미, 시나모롤, 마이멜로디 등 산리오 친구들 굿즈를 구슬 색에 따라 담아요.',chars:'쿠로미, 시나모롤, 마이멜로디, 폼폼푸린',cand:by(function(p){return p.work==='산리오'})}),
    SM.newScoop({name:'치이카와 스쿱',genre:'치이카와',kind:'기본',desc:'치이카와, 하치와레, 우사기가 들어 있는 스쿱이에요.',price:17000,chars:'치이카와, 하치와레, 우사기',cand:by(function(p){return p.work==='치이카와'})}),
    SM.newScoop({name:'포켓몬 스쿱',genre:'포켓몬',kind:'기본',desc:'피카츄와 친구들 문구, 키링, 인형을 담아요.',chars:'피카츄, 이브이, 잠만보',cand:by(function(p){return p.work==='포켓몬'})}),
    SM.newScoop({name:'랜덤 캐릭터 스쿱',genre:'여러 작품',kind:'럭키박스',desc:'작품을 가리지 않고 섞어 담는 랜덤 스쿱이에요.',price:12000,size:'작게 (구슬 3~4개)',bMin:3,bMax:4,chars:'여러 캐릭터',cand:by(function(p){return ['짱구','리락쿠마','디즈니'].indexOf(p.work)>-1})}),
    SM.newScoop({name:'크리스마스 큰 스쿱',genre:'시즌 한정',kind:'시즌 이벤트',desc:'연말 한정. 인형과 키링이 잘 나오도록 보라·파랑 구슬 비율을 높였어요.',price:25000,size:'크게 (구슬 5~7개)',bMin:5,bMax:7,start:SM.day(),end:y+'-12-31',limitTotal:30,chars:'산리오, 치이카와',
      cand:by(function(p){return (p.work==='산리오'||p.work==='치이카와')&&['plush','key','acryl','pouch','sticker'].indexOf(p.kind)>-1}),beads:beadCfg({purple:{prob:22,cMax:2},blue:{prob:26}}),bonus:{on:true,prob:15,max:3},pack:1200})
  ];
  SM.S.ledger.push({id:SM.uid(),at:Date.now(),type:'capital',amt:SM.S.cfg.capital,memo:'초기 자본금'});
}
try{SM.S=JSON.parse(localStorage.getItem(SM.KEY)||'null')}catch(e){SM.S=null}
SM.fresh=!SM.S||!SM.S.scoops;
if(SM.fresh)seed();
SM.save=function(){try{localStorage.setItem(SM.KEY,JSON.stringify(SM.S))}catch(e){SM.toast('저장 공간이 가득 찼어요. 재무에서 데이터를 내보내 두세요.')}};
var find=function(k){return function(id){return SM.S[k].filter(function(x){return x.id===id})[0]}};
/* 재고 있는 상품이 연결된 구슬만 (상품이 없는 카테고리의 구슬은 안 나옴) */
SM.liveBeads=function(){var has={};SM.S.products.forEach(function(p){if(p.stock>0)has[p.bead]=1});return SM.S.beads.filter(function(b){return !b.legacy&&has[b.id]}).sort(function(a,b){return a.name.localeCompare(b.name,'ko')})};
SM.bead=find('beads');SM.prod=find('products');SM.cust=find('customers');SM.order=find('orders');SM.scoop=find('scoops');
SM.chars=function(){var m={};SM.S.products.forEach(function(p){if(p.char)m[p.char]=1});return Object.keys(m)};
SM.workOf=function(p){return p.work||(SIM.CH[p.char]||{}).work||'기타'};
/* 카테고리 키를 이름 가나다순으로 */
SM.byName=function(ks){return ks.slice().sort(function(a,b){return SM.kindName(a).localeCompare(SM.kindName(b),'ko')})};
SM.kindName=function(k){return (SIM.KINDS[k]||{}).n||'기타'};

/* ---------- 돈 장부: 기록만 추가, 지우지 않음 ---------- */
SM.TX={capital:'자본금',sale:'주문 결제',refund:'환불',purchase:'상품 매입',pack:'포장재',ship:'배송비',expense:'기타 지출',ad:'홍보비'};
SM.cash=function(){return SM.S.ledger.reduce(function(a,t){return a+t.amt},0)};
SM.tx=function(type,amt,memo,ref){var t={id:SM.uid(),at:Date.now(),type:type,amt:Math.round(amt),memo:memo||'',ref:ref||''};SM.S.ledger.push(t);return t};
/* 택배·포장은 돈이 없어도 진행하고 잔액이 마이너스가 됨 */
SM.payNeg=function(type,amt,memo,ref){SM.tx(type,-amt,memo,ref);return true};
/* 매입도 돈이 모자라면 잔액이 마이너스가 됨 */
SM.pay=function(type,amt,memo,ref){if(type!=='purchase'&&amt>SM.cash()){SM.toast('잔액이 부족해요. 지금 보유 현금 '+SM.won(SM.cash())+'.');return false}SM.tx(type,-amt,memo,ref);return true};

/* ---------- 주문 구조: 주문 안에 스쿱 종류별 줄(line) ---------- */
SM.units=function(o){var u=[];o.lines.forEach(function(l,li){l.res.forEach(function(r,i){u.push({l:l,li:li,i:i,r:r})})});return u};
SM.done=function(o){return SM.units(o).filter(function(u){return u.r}).length};
SM.total=function(o){return o.lines.reduce(function(a,l){return a+l.count},0)};
SM.items=function(o){var a=[];o.lines.forEach(function(l){l.res.forEach(function(r){r&&r.items.forEach(function(x){a.push(x)})})});return a};
SM.scoopCost=function(r){return r.items.reduce(function(a,x){return a+x.cost*x.qty},0)};
SM.paidOf=function(o){return Math.max(0,o.lines.reduce(function(a,l){return a+l.price*l.count},0)-(o.discount||0))};
/* 주문 손익: 매출은 결제액, 원가는 실제 추첨된 상품 원가 + 포장 + 배송 */
SM.money=function(o){var d=0,g=0,pk=0;o.lines.forEach(function(l){l.res.forEach(function(r){if(r){d++;g+=SM.scoopCost(r);pk+=l.pack||0}})});
  var rev=o.status==='cancel'||o.refunded?0:SM.paidOf(o),ship=o.ship&&o.ship.fee||0,cost=g+pk+ship;
  return {done:d,rev:rev,goods:g,pack:pk,ship:ship,cost:cost,profit:rev-cost}};

/* 스쿱 판매 상태 */
SM.sold=function(sid,since){var n=0;SM.S.orders.forEach(function(o){if(o.status==='cancel'||(since&&o.created<since))return;o.lines.forEach(function(l){if(l.sid===sid)n+=l.count})});return n};
SM.scState=function(sc){var t=SM.day(),d0=new Date();d0.setHours(0,0,0,0);
  var avail=sc.cand.map(SM.prod).filter(function(p){return p&&p.stock>0&&SM.bead(p.bead)}).length;
  var leftT=sc.limitTotal?sc.limitTotal-SM.sold(sc.id):null,leftD=sc.limitDay?sc.limitDay-SM.sold(sc.id,d0.getTime()):null,left=leftT==null?leftD:leftD==null?leftT:Math.min(leftT,leftD);
  var st=sc.status;if(st==='on'){if(sc.start&&t<sc.start)st='before';else if(sc.end&&t>sc.end)st='end';else if((left!=null&&left<1)||avail<2)st='soldout'}
  return {st:st,label:{on:'판매 중',pause:'일시 중지',soldout:'품절',end:'판매 종료',before:'판매 예정'}[st],left:left,avail:avail}};

/* 판매 중이 아닌 까닭 */
SM.saleWhy=function(sc){var x=SM.scState(sc);if(x.st==='on')return '';if(x.st==='before')return sc.start+'부터 판매해요';if(x.st==='end')return '판매 기간이 끝났어요';if(x.st==='pause')return '일시 중지했어요';
  return x.left!=null&&x.left<1?'정해 둔 판매 수량을 다 팔았어요':'재고 있는 상품이 '+x.avail+'종뿐이에요 (2종 이상 필요)'};
SM.noSaleWhy=function(){var sc=SM.S.scoops.filter(function(s){return s.status==='on'}).sort(function(a,b){return SM.scState(b).avail-SM.scState(a).avail})[0];
  return sc?'지금 팔 수 있는 스쿱이 없어요. '+sc.name+': '+SM.saleWhy(sc)+'.':'판매 중인 스쿱이 없어요. 스쿱 관리에서 판매를 열어 주세요.'};

/* ---------- 상품 사진 (IndexedDB) ---------- */
var PH=SM.PH={},db=null;
function idb(){return new Promise(function(res){if(db)return res(db);if(!window.indexedDB)return res(null);var r=indexedDB.open('scoopmarket',1);r.onupgradeneeded=function(){r.result.createObjectStore('photos')};r.onsuccess=function(){db=r.result;res(db)};r.onerror=function(){res(null)}})}
SM.loadPhotos=function(){return idb().then(function(d){if(!d)return;return new Promise(function(res){var rq=d.transaction('photos').objectStore('photos').openCursor();rq.onsuccess=function(){var c=rq.result;if(c){PH[c.key]=URL.createObjectURL(c.value);SM.BL[c.key]=c.value;c.continue()}else res()};rq.onerror=function(){res()}})})};
SM.BL={};
SM.putPhoto=function(id,blob){return idb().then(function(d){if(PH[id])URL.revokeObjectURL(PH[id]);if(blob){PH[id]=URL.createObjectURL(blob);SM.BL[id]=blob}else{delete PH[id];delete SM.BL[id]}if(!d)return;var st=d.transaction('photos','readwrite').objectStore('photos');if(blob)st.put(blob,id);else st.delete(id)})};
SM.shrink=function(file){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var s=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej()},'image/jpeg',.88)};img.onerror=function(){URL.revokeObjectURL(u);rej()};img.src=u})};

/* 사진이 없을 때: 굿즈 종류별 선 그림 */
var L='fill="none" stroke="#3A3D45" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
var ART={
  sticker:'<rect x="18" y="14" width="44" height="52" rx="6" fill="#fff" '+L+'/><circle cx="32" cy="32" r="7" fill="C"/><circle cx="49" cy="46" r="6" fill="C" opacity=".6"/><path d="M48 24l5 8h-10z" fill="C"/><path d="M62 54L50 66" '+L+'/>',
  tape:'<circle cx="40" cy="40" r="22" fill="C"/><circle cx="40" cy="40" r="9" fill="#fff" '+L+'/><circle cx="40" cy="40" r="22" '+L+'/><path d="M58 52l12 10" '+L+'/>',
  pen:'<path d="M28 60L54 18l6 4-26 42-8 3z" fill="C" '+L+'/><path d="M50 24l6 4" '+L+'/>',
  key:'<circle cx="40" cy="16" r="7" '+L+'/><path d="M40 23v7" '+L+'/><rect x="24" y="30" width="32" height="34" rx="12" fill="C" '+L+'/><circle cx="35" cy="45" r="2" fill="#3A3D45"/><circle cx="45" cy="45" r="2" fill="#3A3D45"/>',
  acryl:'<path d="M28 14h24v38H28z" fill="C" opacity=".75" '+L+'/><path d="M20 58h40v8H20z" fill="#fff" '+L+'/>',
  badge:'<circle cx="40" cy="40" r="22" fill="C" '+L+'/><circle cx="40" cy="40" r="15" fill="#fff" opacity=".45"/>',
  pouch:'<path d="M16 30h48l-4 32a6 6 0 0 1-6 5H26a6 6 0 0 1-6-5z" fill="C" '+L+'/><path d="M16 30h48" '+L+'/><circle cx="56" cy="30" r="3" fill="#fff" '+L+'/>',
  cup:'<path d="M22 24h30v34a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6z" fill="C" '+L+'/><path d="M52 32h6a6 6 0 0 1 0 14h-6" '+L+'/>',
  plush:'<circle cx="26" cy="26" r="8" fill="C" '+L+'/><circle cx="54" cy="26" r="8" fill="C" '+L+'/><ellipse cx="40" cy="46" rx="22" ry="20" fill="C" '+L+'/><circle cx="33" cy="44" r="2.2" fill="#3A3D45"/><circle cx="47" cy="44" r="2.2" fill="#3A3D45"/><path d="M37 51q3 3 6 0" '+L+'/>',
  blanket:'<rect x="14" y="22" width="52" height="40" rx="6" fill="C" '+L+'/><path d="M14 36h52" '+L+'/><path d="M26 36v26M40 36v26M54 36v26" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M20 62v7M30 62v7M40 62v7M50 62v7M60 62v7" '+L+'/>',
  keycap:'<path d="M14 62l8-36a6 6 0 0 1 6-5h24a6 6 0 0 1 6 5l8 36a4 4 0 0 1-4 5H18a4 4 0 0 1-4-5z" fill="C" '+L+'/><rect x="26" y="26" width="28" height="28" rx="7" fill="#fff" opacity=".55" '+L+'/>',
  clothes:'<path d="M28 14l-16 10 7 13 7-4v33h28V33l7 4 7-13-16-10c-2 5-6 7-12 7s-10-2-12-7z" fill="C" '+L+'/>',
  digital:'<rect x="12" y="26" width="56" height="38" rx="7" fill="C" '+L+'/><path d="M26 26l4-8h16l4 8" '+L+'/><circle cx="40" cy="45" r="12" fill="#fff" '+L+'/><circle cx="40" cy="45" r="5" fill="C"/><circle cx="59" cy="34" r="2.5" fill="#3A3D45"/>',
  mat:'<rect x="14" y="24" width="52" height="32" rx="10" fill="C" '+L+'/><rect x="22" y="31" width="36" height="18" rx="5" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><path d="M14 32H8M14 40H8M14 48H8M66 32h6M66 40h6M66 48h6" '+L+'/>',
  cosmetic:'<path d="M20 36V22l14-10v24z" fill="C" '+L+'/><path d="M18 36h18v10H18z" fill="#fff" '+L+'/><path d="M16 46h22v22H16z" fill="C" '+L+'/><circle cx="56" cy="54" r="13" fill="C" '+L+'/><circle cx="56" cy="54" r="7" fill="#fff" opacity=".55"/>',
  bag:'<path d="M18 30h44l-3 36H21z" fill="C" '+L+'/><path d="M30 30v-6a10 10 0 0 1 20 0v6" '+L+'/>'
};
var ALIAS={memo:'sticker',note:'sticker',pcard:'acryl',pholder:'acryl',wallet:'pouch',pencilcase:'pouch',hairband:'pouch',scrunchie:'badge',slipper:'bag',tote:'bag',strap:'key',clip:'key',grip:'badge',mirror:'badge',plate:'badge',figure:'plush',bigplush:'plush',box:'cup',tumbler:'cup',lamp:'cup',etc:'key'};
var KB={pink:'sticker',yellow:'pen',blue:'key',green:'pouch',purple:'plush'};
SM.tint=function(h,a){var n=parseInt((h||'#cccccc').slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'};
SM.art=function(p){var b=SM.bead(p.bead)||{color:'#C9CDD4'},k=p.kind||KB[p.bead]||'sticker';k=ALIAS[k]||k;if(!ART[k])k='sticker';
  return '<svg viewBox="0 0 80 80" aria-hidden="true">'+ART[k].replace(/"C"/g,'"'+b.color+'"')+'</svg>'};
SM.pic=function(p){var b=SM.bead(p.bead)||{color:'#C9CDD4'};
  return '<span class="pic'+(PH[p.id]?' has':'')+'" style="--tint:'+SM.tint(b.color,.18)+'">'+(PH[p.id]?'<img src="'+PH[p.id]+'" alt="" loading="lazy">':SM.art(p))+'</span>'};
/* 스쿱 대표 이미지: 올린 사진, 없으면 구슬 더미 */
SM.scPic=function(sc){if(PH['sc:'+sc.id])return '<span class="scpic has"><img src="'+PH['sc:'+sc.id]+'" alt=""></span>';
  var bs=SM.liveBeads();if(!bs.length)bs=SM.S.beads;var cols=bs.map(function(b){return b.color}),h='',n=0,cfg=sc.beads||{};
  var w=cols.map(function(c,i){var b=bs[i];return Math.max(1,Math.round(((cfg[b.id]||{}).prob||b.prob)/8))}),pool=[];w.forEach(function(k,i){for(var j=0;j<k;j++)pool.push(cols[i])});
  var seed=0;for(var i=0;i<sc.id.length;i++)seed=(seed*31+sc.id.charCodeAt(i))%9973;
  for(var r=0;r<4;r++)for(var c=0;c<7-r;c++){seed=(seed*9301+49297)%233280;h+='<i style="left:'+(8+c*12.5+r*6.2)+'%;top:'+(70-r*14)+'%;--bc:'+pool[seed%pool.length]+'"></i>'}
  return '<span class="scpic" data-k="'+SM.esc(sc.kind)+'">'+h+'<b>'+SM.esc(sc.name)+'</b></span>'};

/* ---------- 알림 ---------- */
var tt;SM.toast=function(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},2800)};

/* ---------- 탭 ---------- */
SM.views={};
SM.go=function(v,opt){SM.opt=opt||{};SM.$$('.tabs button').forEach(function(x){x.classList.toggle('on',x.dataset.v===v)});SM.$$('.view').forEach(function(x){x.classList.toggle('on',x.id==='v-'+v)});SM.cur=v;if(SM.views[v])SM.views[v]();window.scrollTo(0,0)};
SM.badge=function(){var n=SM.S.orders.filter(function(o){return o.status==='ready'}).length,e=$('#newCnt');e.hidden=!n;e.textContent=n};
})();
/* 포장 수량 (3D 포장 화면과 주문 관리가 함께 씀) */
(function(){var SM=window.SM;
SM.packNeed=function(o){var m={};SM.items(o).forEach(function(x){var k=x.pid;m[k]=m[k]||{pid:k,name:x.name,bead:x.bead,kind:x.kind,size:x.size,n:0,q:0};m[k].n++;m[k].q+=x.qty});return m};
SM.packUnits=function(o){var n=SM.packNeed(o),t=0,g=0,c={};((o.packing||{}).placed||[]).forEach(function(u){if(u.where==='box')c[u.pid]=(c[u.pid]||0)+1});Object.keys(n).forEach(function(k){t+=n[k].n;g+=Math.min(n[k].n,c[k]||0)});return {need:t,got:g}};
})();
