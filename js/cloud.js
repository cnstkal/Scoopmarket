/* 클라우드 연결: 데이터는 Firebase Firestore(REST), 사진은 Cloudinary. 설정의 '가게 코드'가 같으면 다른 기기와 같은 가게를 써요. */
(function(){
'use strict';
var SM=window.SM,$=SM.$,S=function(){return SM.S};
var FB={apiKey:'AIzaSyD0UMmiBwDjpw3lx-dNj-CO1iwMClyy4Qc',projectId:'scoop-de6d6'};
var CLOUDINARY_CLOUD='dbljkloal',CLOUDINARY_PRESET='Everything';
var BASE='https://firestore.googleapis.com/v1/projects/'+FB.projectId+'/databases/(default)/documents/',CK='scoopmarket-cloud',CHUNK=250000;
var C=Object.assign({on:false,shop:'',at:0,tok:null},JSON.parse(localStorage.getItem(CK)||'{}'));if(!C.shop)C.shop='shop-'+Math.random().toString(36).slice(2,8);
function keep(){localStorage.setItem(CK,JSON.stringify(C))}keep();
if(!S().photoUrls)S().photoUrls={};
function status(t,bad){var e=$('#cloudSt');if(e){e.textContent=t;e.classList.toggle('neg',!!bad)}}

/* 익명 로그인 (Firebase 콘솔에서 익명 로그인을 켜 두면 사용, 꺼져 있으면 로그인 없이 시도) */
function token(){var t=C.tok;if(t&&t.exp>Date.now()+6e4)return Promise.resolve(t.id);
  var req=t&&t.refresh?fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(t.refresh)}).then(function(r){return r.json()}).then(function(j){return j.id_token?{id:j.id_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1e3}:null})
    :fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'}).then(function(r){return r.json()}).then(function(j){return j.idToken?{id:j.idToken,refresh:j.refreshToken,exp:Date.now()+j.expiresIn*1e3}:null});
  return req.catch(function(){return null}).then(function(n){C.tok=n;keep();return n?n.id:null})}
function call(method,path,body){return token().then(function(id){var h={'Content-Type':'application/json'};if(id)h.Authorization='Bearer '+id;
  return fetch(BASE+path+(path.indexOf('?')>-1?'&':'?')+'key='+FB.apiKey,{method:method,headers:h,body:body?JSON.stringify(body):undefined})}).then(function(r){
  if(r.status===404)return null;return r.json().then(function(j){if(!r.ok)throw new Error(j.error&&j.error.message||('HTTP '+r.status));return j})})}
var shopPath=function(){return 'shops/'+encodeURIComponent(C.shop)};

/* 올리기: 큰 데이터는 조각내서 저장 (문서 하나 1MB 제한) */
var busy=false,again=false;
SM.cloudPush=function(){if(!C.on)return Promise.resolve();if(busy){again=true;return Promise.resolve()}busy=true;status('저장하는 중…');
  var s=JSON.stringify(S()),n=Math.ceil(s.length/CHUNK)||1,at=Date.now(),p=Promise.resolve();
  for(var i=0;i<n;i++)(function(i){p=p.then(function(){return call('PATCH',shopPath()+'/chunks/c'+i,{fields:{d:{stringValue:s.slice(i*CHUNK,(i+1)*CHUNK)},at:{integerValue:String(at)}}})})})(i);
  return p.then(function(){return call('PATCH',shopPath(),{fields:{n:{integerValue:String(n)},at:{integerValue:String(at)},size:{integerValue:String(s.length)}}})})
    .then(function(){C.at=at;keep();status('클라우드에 저장됨 · '+new Date(at).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}))})
    .catch(function(e){status('저장 실패: '+e.message,true)}).then(function(){busy=false;if(again){again=false;SM.cloudPush()}})};
/* 내려받기 */
SM.cloudPull=function(force){status('불러오는 중…');return call('GET',shopPath()).then(function(m){if(!m||!m.fields){status('클라우드에 저장된 데이터가 없어요. 지금 저장을 눌러 올려 주세요.');return false}
    var n=+m.fields.n.integerValue,at=+m.fields.at.integerValue;if(!force&&at<=C.at){status('이미 최신 데이터예요.');return false}
    var ps=[];for(var i=0;i<n;i++)ps.push(call('GET',shopPath()+'/chunks/c'+i));
    return Promise.all(ps).then(function(cs){var s=cs.map(function(c){return c.fields.d.stringValue}).join(''),d=JSON.parse(s);if(!d.scoops)throw new Error('데이터 형식이 맞지 않아요');
      SM.S=d;if(!d.photoUrls)d.photoUrls={};localStorage.setItem(SM.KEY,s);C.at=at;keep();applyUrls();status('클라우드 데이터를 불러왔어요.');SM.badge();SM.go(SM.cur||'dash',SM.opt);return true})})
  .catch(function(e){status('불러오기 실패: '+e.message,true);return false})};

/* 사진: Cloudinary 업로드 → 주소를 데이터에 기록해 다른 기기에서도 보임 */
SM.cloudUpload=function(key,blob){var fd=new FormData();fd.append('file',blob);fd.append('upload_preset',CLOUDINARY_PRESET);fd.append('folder','scoopmarket/'+C.shop);fd.append('public_id',key.replace(/[^a-zA-Z0-9_-]/g,'_'));
  return fetch('https://api.cloudinary.com/v1_1/'+CLOUDINARY_CLOUD+'/image/upload',{method:'POST',body:fd}).then(function(r){return r.json()}).then(function(j){if(!j.secure_url)throw new Error(j.error&&j.error.message||'업로드 실패');S().photoUrls[key]=j.secure_url;SM.save();return j.secure_url})};
function applyUrls(){var u=S().photoUrls||{};Object.keys(u).forEach(function(k){if(!SM.PH[k])SM.PH[k]=u[k]})}
var _put=SM.putPhoto;SM.putPhoto=function(id,blob){var p=_put.apply(this,arguments);if(!blob){if(S().photoUrls[id]){delete S().photoUrls[id];SM.save()}}else if(C.on)SM.cloudUpload(id,blob).catch(function(e){SM.toast('사진을 클라우드에 올리지 못했어요: '+e.message)});return p};
var _lp=SM.loadPhotos;SM.loadPhotos=function(){return _lp.apply(this,arguments).then(function(){applyUrls()})};
function uploadMissing(){var ks=Object.keys(SM.BL).filter(function(k){return !S().photoUrls[k]});if(!ks.length)return Promise.resolve(0);status('사진 '+ks.length+'장 올리는 중…');
  return ks.reduce(function(p,k){return p.then(function(){return SM.cloudUpload(k,SM.BL[k]).catch(function(){})})},Promise.resolve()).then(function(){return ks.length})}

/* 저장할 때마다 몇 초 뒤 자동으로 올림 */
var t=null,_save=SM.save;SM.save=function(){_save.apply(this,arguments);if(C.on){clearTimeout(t);t=setTimeout(SM.cloudPush,4000)}};

/* 설정 화면 */
var f=$('#cloudForm');function fill(){f.shop.value=C.shop;f.on.checked=C.on;if(!C.on)status('꺼져 있어요. 켜면 이 기기 데이터가 클라우드와 이어져요.')}
fill();$('#setBtn').addEventListener('click',fill);
f.on.onchange=function(){C.on=f.on.checked;keep();if(C.on){SM.cloudPull().then(function(got){if(!got)SM.cloudPush()})}else status('꺼졌어요. 이 기기에만 저장돼요.')};
f.shop.onchange=function(){var v=f.shop.value.trim().replace(/[^a-zA-Z0-9_-]/g,'');if(!v){f.shop.value=C.shop;return}C.shop=v;C.at=0;keep();f.shop.value=v;if(C.on)SM.cloudPull(true)};
$('#cloudPush').onclick=function(){if(!C.on){f.on.checked=true;C.on=true;keep()}uploadMissing().then(SM.cloudPush)};
$('#cloudPull').onclick=function(){if(confirm('가게 코드 '+C.shop+'의 클라우드 데이터로 이 기기 데이터를 바꿀까요?'))SM.cloudPull(true)};
applyUrls();if(C.on)SM.cloudPull();
})();
