/* 시작 */
(function(){
'use strict';
var SM=window.SM,PAGE='scoopmarket:page';
SM.$$('.tabs button').forEach(function(b){b.onclick=function(){SM.go(b.dataset.v)}});

/* 새로고침해도 보던 페이지 그대로 */
var last='';try{last=sessionStorage.getItem(PAGE)||''}catch(e){}
var _go=SM.go;SM.go=function(v){try{sessionStorage.setItem(PAGE,v)}catch(e){}return _go.apply(this,arguments)};
if(!SM.$$('.tabs button').some(function(b){return b.dataset.v===last}))last='dash';

SM.badge();SM.go(last);
SM.loadPhotos().then(function(){SM.go(SM.cur||'dash',SM.opt)});
/* 3D 화면(추첨·포장)은 늦게 불러와지므로 다 불러온 뒤 한 번 더 그림 */
window.addEventListener('load',function(){if(SM.cur==='draw'||SM.cur==='pack')SM.go(SM.cur,SM.opt)});
})();
