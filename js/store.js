/* 스토어 (손님 화면) */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S};

function pile(){var h='',cols=S().beads.map(function(b){return b.color}),n=0;
  for(var row=0;row<5;row++)for(var i=0;i<9-row;i++){var c=cols[(n++*7)%cols.length],x=6+i*11+row*5.5+(SM.rnd()-.5)*3,y=78-row*12+(SM.rnd()-.5)*3;
    h+='<i style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;--bc:'+c+'"></i>'}
  $('#pile').innerHTML=h+'<i class="pearl" style="left:46%;top:18%"></i>'}
function total(){var f=$('#buyForm'),n=Math.max(1,Math.min(10,+f.scoops.value||1));f.scoops.value=n;$('#buyTotal').textContent=won(n*S().cfg.price)}

SM.views.store=function(){
  if(!$('#pile').children.length)pile();
  $('#buyPrice').textContent=won(S().cfg.price)+' / 1스쿱';total();
  var ws={};S().products.forEach(function(p){ws[SM.workOf(p)]=1});var sel=$('#storeWork'),w=sel.value;
  sel.innerHTML='<option value="">전체 작품</option>'+Object.keys(ws).map(function(k){return '<option'+(k===w?' selected':'')+'>'+esc(k)+'</option>'}).join('');
  var ps=S().products.filter(function(p){return p.stock>0&&SM.bead(p.bead)&&(!w||SM.workOf(p)===w)});
  $('#storeGrid').innerHTML=ps.length?ps.slice(0,48).map(function(p){var b=SM.bead(p.bead);return '<article class="pcard">'+SM.pic(p)+
    '<p class="cat"><i class="dot" style="background:'+b.color+'"></i>'+esc(b.name)+' 구슬 · '+SM.kindName(p.kind)+'</p><h3>'+esc(p.name)+'</h3><p class="pp">정가 '+won(p.price)+'</p></article>'}).join(''):'<p class="empty">지금은 담길 수 있는 굿즈가 없어요.</p>';
};
$('#storeWork').onchange=SM.views.store;
$('#buyForm').addEventListener('click',function(e){var d=e.target.dataset.q;if(!d)return;var f=$('#buyForm');f.scoops.value=(+f.scoops.value||1)+(+d);total()});
$('#buyForm').scoops.oninput=total;
$('#buyForm').onsubmit=function(e){e.preventDefault();var f=e.target,n=+f.scoops.value||1,cfg=S().cfg,req=f.req.value.trim();
  var o={id:SM.uid(),created:Date.now(),custId:null,customer:f.name.value.trim(),char:'',request:req,prefs:null,scoops:n,price:cfg.price,bMin:4,bMax:5,pack:cfg.pack,etc:0,cand:[],results:new Array(n).fill(null),status:'new'};
  S().orders.push(o);SM.save();SM.badge();f.req.value='';var ok=$('#buyOk');ok.hidden=false;ok.textContent='주문이 접수됐어요. 사장님이 요청사항을 보고 스쿱을 구성해요. (주문 관리에서 확인)'};
$('.logo').onclick=function(e){e.preventDefault();SM.go('store')};
})();
