/* 배송이 도착하면 보는 손님 언박싱 반응 */
(function(){
'use strict';
var SM=window.SM,esc=SM.esc;

var m=document.createElement('div');m.className='ub-m';m.hidden=true;document.body.appendChild(m);
var queue=[];
function show(o){var v=o.review,P=o.prefs||{},pk=o.packing||{},d=pk.deco||{},items=SM.items(o),likes=P.likes||[];
  var fav=items.filter(function(x){return likes.indexOf(x.char)>-1}).length,fc=SM.favColor&&SM.favColor(o),say=[];
  say.push(fc?'꺄, 제가 좋아하는 '+SIM.COLN[fc]+' 상자예요!':'택배 왔다! 상자부터 예뻐요.');
  if(likes.length)say.push(fav>=3?'최애가 '+fav+'개나 나왔어요!! 소리 질렀어요.':fav?likes[0]+(fav>1?' 포함해서 최애 '+fav+'개 나왔어요.':' 하나 건졌어요. 귀여워…'):'최애는 안 나왔네요… 그래도 열어 보는 건 재밌었어요.');
  else say.push('뭐가 나올지 몰라서 더 두근거렸어요.');
  if(d.card!=null)say.push('손편지까지 있어요. 이건 안 버릴 거예요.');
  say.push(v.stars>=5?'다음에도 여기서 살래요. 최고!':v.stars>=4?'만족해요. 또 올게요.':v.stars>=3?'무난했어요.':'조금 아쉬웠어요.');
  var names={};items.forEach(function(x){var k=(x.char?x.char+' ':'')+SM.kindName(x.kind);names[k]=(names[k]||0)+x.qty});
  var col={pink:'#F7C6D9',blue:'#BFDDF8',yellow:'#F8E58C',purple:'#D5C3F4',green:'#BFEBD3',orange:'#F9CDA8',red:'#F2A7A7',white:'#F4F4F4',black:'#8E8F9A',brown:'#D9BFA8'}[fc]||'#F7C6D9';
  m.innerHTML='<div class="ub-in" role="dialog" aria-label="언박싱 반응" style="--box:'+col+'"><h3>'+esc(o.customer)+' 님의 언박싱</h3>'+
    '<div class="ub-box" aria-hidden="true"><i class="lid"></i><i class="base"></i></div>'+
    '<div class="ub-items">'+Object.keys(names).map(function(k,i){return '<span style="--d:'+(600+i*110)+'ms">'+esc(k)+' ×'+names[k]+'</span>'}).join('')+'</div>'+
    '<ul class="ub-say">'+say.map(function(s,i){return '<li style="--d:'+(900+i*650)+'ms">'+esc(s)+'</li>'}).join('')+'</ul>'+
    '<p class="ub-star" style="--d:'+(900+say.length*650)+'ms" aria-label="별점 '+v.stars+'점">'+'★'.repeat(v.stars)+'<em>'+'★'.repeat(5-v.stars)+'</em></p>'+
    '<button class="btn primary" type="button">'+(queue.length?'다음 손님 ('+queue.length+')':'닫기')+'</button></div>';
  m.hidden=false;SM.sfx&&SM.sfx('paper');setTimeout(function(){!m.hidden&&SM.sfx&&SM.sfx(v.stars>=4?'bonus':'pop')},700)}
function next(){var o=queue.shift();if(o)show(o);else m.hidden=true}
m.addEventListener('click',function(e){if(e.target===m){queue=[];m.hidden=true}else if(e.target.tagName==='BUTTON')next()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){queue=[];m.hidden=true}});
/* 뽑거나 포장하는 중에는 가리지 않고, 다른 화면으로 가면 보여 줌 */
setInterval(function(){if(queue.length&&m.hidden&&SM.cur!=='pack'&&SM.cur!=='draw')next()},500);
var _mr=SM.makeReview;SM.makeReview=function(o){var had=!!o.review,r=_mr.apply(this,arguments);if(!had&&o.review)queue.push(o);return r};
})();
