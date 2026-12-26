/* 시작 */
(function(){
'use strict';
var SM=window.SM;
SM.$$('.tabs button').forEach(function(b){b.onclick=function(){SM.go(b.dataset.v)}});

SM.badge();SM.go('dash');
SM.loadPhotos().then(function(){SM.go(SM.cur||'dash',SM.opt)});
})();
