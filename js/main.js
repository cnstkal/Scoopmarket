/* 시작 */
(function(){
'use strict';
var SM=window.SM;
SM.$$('.tabs button').forEach(function(b){b.onclick=function(){SM.go(b.dataset.v)}});
/* 주문이 생길 때마다 오늘 트렌드 기록 갱신 */
var visit=SM.visit;SM.visit=function(){var o=visit();SM.snapTrend();return o};
if(SM.fresh){for(var i=0;i<3;i++)SM.visit();SM.save()}
SM.badge();SM.go('store');
SM.loadPhotos().then(function(){SM.go(SM.cur||'store')});
})();
