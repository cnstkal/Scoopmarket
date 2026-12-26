/* 모바일: 아래쪽 탭 바 + 전체 메뉴 시트 */
(function(){
'use strict';
var SM=window.SM,$=SM.$;
var MAIN=[['dash','대시보드','M4 13h6V4H4zm0 7h6v-5H4zm10 0h6v-9h-6zm0-16v5h6V4z'],['orders','주문','M6 2h12l2 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm0 4h12M9 10h6M9 14h6'],['draw','추첨','M12 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 16v3m-4 0h8'],['pack','포장','M3 7l9-4 9 4v10l-9 4-9-4zm0 0l9 4 9-4M12 11v10']];
var bar=document.createElement('nav');bar.className='mbar';bar.setAttribute('aria-label','주요 메뉴');
bar.innerHTML=MAIN.map(function(m){return '<button data-mv="'+m[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+m[2]+'"/></svg><span>'+m[1]+'</span></button>'}).join('')+'<button data-mv="_menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>전체 메뉴</span></button>';
document.body.appendChild(bar);
var sh=document.createElement('div');sh.className='msheet';sh.hidden=true;sh.innerHTML='<div class="msheet-in" role="dialog" aria-label="전체 메뉴"><div class="msheet-h"><b>전체 메뉴</b><button class="x" data-mclose>닫기</button></div><div class="mgrid"></div></div>';document.body.appendChild(sh);
function fill(){sh.querySelector('.mgrid').innerHTML=SM.$$('.tabs button[data-v]').map(function(b){return '<button data-mv="'+b.dataset.v+'" class="'+(SM.cur===b.dataset.v?'on':'')+'">'+b.innerHTML+'</button>'}).join('')}
document.addEventListener('click',function(e){var t=e.target.closest('[data-mv]');if(t){var v=t.dataset.mv;if(v==='_menu'){fill();sh.hidden=false;return}sh.hidden=true;SM.go(v);return}if(e.target.closest('[data-mclose]')||e.target===sh)sh.hidden=true});
var _go=SM.go;SM.go=function(v){_go.apply(this,arguments);SM.$$('.mbar button').forEach(function(b){b.classList.toggle('on',b.dataset.mv===v||(b.dataset.mv==='_menu'&&!MAIN.some(function(m){return m[0]===v})))})};
/* 주문 배지 */
setInterval(function(){var n=SM.S.orders.filter(function(o){return o.status==='ready'}).length,b=bar.querySelector('[data-mv="orders"]'),c=b.querySelector('i');if(n){if(!c){c=document.createElement('i');b.appendChild(c)}c.textContent=n}else if(c)c.remove()},1500);
})();
