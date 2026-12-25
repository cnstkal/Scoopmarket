/* 공통: 상태 저장, 도구, 사진, 탭 */
(function(){
'use strict';
var SM=window.SM={};
var $=SM.$=function(s,r){return (r||document).querySelector(s)};
SM.$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
SM.KEY='scoopmarket-v2';
SM.SIZES={s:{n:'작음',q:[3,5]},m:{n:'중간',q:[2,3]},l:{n:'큼',q:[1,2]},xl:{n:'아주 큼',q:[1,1]}};
SM.won=function(n){return (Math.round(n)||0).toLocaleString('ko-KR')+'원'};
SM.pct=function(a,b){return b?Math.round(a/b*100)+'%':'-'};
SM.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
SM.uid=function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)};
SM.rnd=function(){var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296};
SM.rint=function(a,b){a=Math.round(a);b=Math.round(b);if(b<a){var t=a;a=b;b=t}return a+Math.floor(SM.rnd()*(b-a+1))};

/* ---------- 데이터 ---------- */
function seed(){
  var S={
    beads:[
      {id:'pink',name:'분홍',color:'#F4A3C0',cat:'스티커, 씰, 마스킹테이프 같은 작은 종이 굿즈',prob:38,cMin:1,cMax:0,min:3,max:5},
      {id:'yellow',name:'노랑',color:'#F6D365',cat:'볼펜, 연필, 샤프 같은 문구류',prob:20,cMin:0,cMax:3,min:1,max:2},
      {id:'blue',name:'파랑',color:'#7DB6EE',cat:'키링, 아크릴 굿즈, 작은 장식품',prob:20,cMin:0,cMax:3,min:1,max:2},
      {id:'green',name:'초록',color:'#86CFA0',cat:'생활잡화, 파우치, 소형 소품',prob:12,cMin:0,cMax:2,min:1,max:2},
      {id:'purple',name:'보라',color:'#A68BDB',cat:'인형, 가방처럼 부피가 큰 캐릭터 굿즈',prob:10,cMin:0,cMax:1,min:1,max:1}
    ],
    cfg:{bonusOn:true,bonusProb:10,bonusMax:3,pack:600,price:15000},
    products:SIM.warehouse(SM.SIZES,SM.uid),customers:[],orders:[]
  };
  return S;
}
try{SM.S=JSON.parse(localStorage.getItem(SM.KEY)||'null')}catch(e){SM.S=null}
SM.fresh=!SM.S||!SM.S.beads;
if(SM.fresh)SM.S=seed();
SM.save=function(){try{localStorage.setItem(SM.KEY,JSON.stringify(SM.S))}catch(e){SM.toast('저장 공간이 가득 찼어요. 매출 분석에서 데이터를 내보내 두세요.')}};
var find=function(k){return function(id){return SM.S[k].filter(function(x){return x.id===id})[0]}};
SM.bead=find('beads');SM.prod=find('products');SM.cust=find('customers');SM.order=find('orders');
SM.chars=function(){var m={};SM.S.products.forEach(function(p){if(p.char)m[p.char]=1});return Object.keys(m)};
SM.workOf=function(p){return p.work||(SIM.CH[p.char]||{}).work||'기타'};
SM.kindName=function(k){return (SIM.KINDS[k]||{}).n||'기타'};

/* ---------- 돈 계산 ---------- */
SM.scoopCost=function(r){return r.items.reduce(function(a,x){return a+x.cost*x.qty},0)};
SM.money=function(o){var d=0,c=0;o.results.forEach(function(r){if(r){d++;c+=SM.scoopCost(r)}});
  var pack=d*(o.pack||0),etc=d?(o.etc||0):0,rev=d*(o.price||0),all=c+pack+etc;
  return {done:d,rev:rev,goods:c,pack:pack,etc:etc,cost:all,profit:rev-all}};

/* ---------- 상품 사진 (IndexedDB) ---------- */
var PH=SM.PH={},db=null;
function idb(){return new Promise(function(res){if(db)return res(db);if(!window.indexedDB)return res(null);var r=indexedDB.open('scoopmarket',1);r.onupgradeneeded=function(){r.result.createObjectStore('photos')};r.onsuccess=function(){db=r.result;res(db)};r.onerror=function(){res(null)}})}
SM.loadPhotos=function(){return idb().then(function(d){if(!d)return;return new Promise(function(res){var rq=d.transaction('photos').objectStore('photos').openCursor();rq.onsuccess=function(){var c=rq.result;if(c){PH[c.key]=URL.createObjectURL(c.value);c.continue()}else res()};rq.onerror=function(){res()}})})};
SM.putPhoto=function(id,blob){return idb().then(function(d){if(PH[id])URL.revokeObjectURL(PH[id]);if(blob)PH[id]=URL.createObjectURL(blob);else delete PH[id];if(!d)return;var st=d.transaction('photos','readwrite').objectStore('photos');if(blob)st.put(blob,id);else st.delete(id)})};
SM.shrink=function(file){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var s=Math.min(1,720/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej()},'image/jpeg',.88)};img.onerror=function(){URL.revokeObjectURL(u);rej()};img.src=u})};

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
  bag:'<path d="M18 30h44l-3 36H21z" fill="C" '+L+'/><path d="M30 30v-6a10 10 0 0 1 20 0v6" '+L+'/>'
};
var ALIAS={seal:'sticker',memo:'sticker',pencil:'pen',towel:'pouch',bigplush:'plush'};
var KB={pink:'sticker',yellow:'pen',blue:'key',green:'pouch',purple:'plush'};
SM.tint=function(h,a){var n=parseInt((h||'#cccccc').slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'};
SM.art=function(p){var b=SM.bead(p.bead)||{color:'#C9CDD4'},k=p.kind||KB[p.bead]||'sticker';k=ALIAS[k]||k;if(!ART[k])k='sticker';
  return '<svg viewBox="0 0 80 80" aria-hidden="true">'+ART[k].replace(/"C"/g,'"'+b.color+'"')+'</svg>'};
SM.pic=function(p){var b=SM.bead(p.bead)||{color:'#C9CDD4'};
  return '<span class="pic'+(PH[p.id]?' has':'')+'" style="--tint:'+SM.tint(b.color,.18)+'">'+(PH[p.id]?'<img src="'+PH[p.id]+'" alt="" loading="lazy">':SM.art(p))+'</span>'};

/* ---------- 알림 ---------- */
var tt;SM.toast=function(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},2600)};

/* ---------- 탭 ---------- */
SM.views={};
SM.go=function(v){SM.$$('.tabs button').forEach(function(x){x.classList.toggle('on',x.dataset.v===v)});SM.$$('.view').forEach(function(x){x.classList.toggle('on',x.id==='v-'+v)});SM.cur=v;if(SM.views[v])SM.views[v]();window.scrollTo(0,0)};
SM.badge=function(){var n=SM.S.orders.filter(function(o){return o.status==='new'}).length,e=$('#newCnt');e.hidden=!n;e.textContent=n};
})();
