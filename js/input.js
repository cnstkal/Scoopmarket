/* 휴대폰 입력: 숫자 칸은 숫자 키패드만, 입력할 때 화면이 확대되지 않게 */
(function(){
'use strict';
function fix(root){(root.querySelectorAll?root:document).querySelectorAll('input[type=number]').forEach(function(i){
  if(i.dataset.kp)return;i.dataset.kp=1;var dec=/\./.test(i.getAttribute('step')||'');i.setAttribute('step','any');/* 500원·10원 단위 제한 때문에 '유효한 값' 오류가 나지 않게 */i.setAttribute('inputmode',dec?'decimal':'numeric');if(!dec)i.setAttribute('pattern','[0-9]*')})}
fix(document);
new MutationObserver(function(l){if(l.some(function(x){return x.addedNodes.length}))fix(document)}).observe(document.body,{childList:true,subtree:true});
/* 아이폰은 확대를 최대 1배로 두면 입력칸 자동 확대만 막히고 두 손가락 확대는 그대로 돼요.
   (안드로이드는 핀치 줌까지 막혀서 아이폰·아이패드에만 적용) */
var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios){var v=document.querySelector('meta[name=viewport]');v.content=v.content.replace(/,\s*maximum-scale=[^,]*/,'')+',maximum-scale=1'}
})();
