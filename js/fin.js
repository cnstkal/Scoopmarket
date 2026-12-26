/* 재무: 현금 장부, 월간 결산(매입비와 판매 상품 원가 분리), 그래프, 스쿱·캐릭터·구슬별 실적 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},mon=null,lday='';
var mk=function(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
/* 월별 손익. 매출원가는 추첨된 상품 원가(현금 매입과 별도) */
SM.month=function(m){var R={sale:0,refund:0,purchase:0,pack:0,ship:0,etc:0,cogs:0,scoops:0};
  S().ledger.forEach(function(t){if(mk(t.at)!==m)return;if(t.type==='sale')R.sale+=t.amt;else if(t.type==='refund')R.refund-=t.amt;else if(t.type==='purchase')R.purchase-=t.amt;else if(t.type==='pack')R.pack-=t.amt;else if(t.type==='ship')R.ship-=t.amt;else if(t.type==='expense'||t.type==='ad')R.etc-=t.amt});
  S().orders.forEach(function(o){SM.units(o).forEach(function(u){if(u.r&&mk(u.r.at)===m){R.cogs+=SM.scoopCost(u.r);R.scoops++}})});
  R.rev=R.sale-R.refund;R.net=R.rev-R.cogs-R.pack-R.ship-R.etc;return R};
function months(){var s={};s[mk(Date.now())]=1;S().ledger.forEach(function(t){s[mk(t.at)]=1});return Object.keys(s).sort()}
function chart(ms){var data=ms.slice(-6).map(function(m){var r=SM.month(m);return [m,r.rev,r.net]}),mx=Math.max.apply(null,data.map(function(d){return Math.max(d[1],Math.abs(d[2]),1)})),W=560,H=200,bw=W/data.length;
  var y=function(v){return 160-v/mx*140};
  return '<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img" aria-label="월별 매출과 순이익"><line x1="0" x2="'+W+'" y1="160" y2="160" stroke="#E8EAEE"/>'+data.map(function(d,i){var x=i*bw+bw/2;
    return '<rect x="'+(x-22)+'" y="'+y(d[1])+'" width="20" height="'+(160-y(d[1]))+'" rx="3" fill="#A8DCCB"><title>매출 '+won(d[1])+'</title></rect>'+
      '<rect x="'+(x+2)+'" y="'+Math.min(160,y(d[2]))+'" width="20" height="'+Math.abs(160-y(d[2]))+'" rx="3" fill="'+(d[2]<0?'#E4A39D':'#B7A2D8')+'"><title>순이익 '+won(d[2])+'</title></rect>'+
      '<text x="'+x+'" y="182" text-anchor="middle" font-size="12" fill="#7A7F8A">'+(+d[0].slice(5))+'월</text>'}).join('')+'</svg><p class="legend"><span><i style="background:#A8DCCB"></i>매출</span><span><i style="background:#B7A2D8"></i>순이익</span></p>'}

SM.views.fin=function(){var ms=months();if(!mon||ms.indexOf(mon)<0)mon=ms[ms.length-1];
  var cash=SM.cash(),cum=S().ledger.reduce(function(a,t){return a+(t.type==='sale'?t.amt:t.type==='refund'?t.amt:0)},0),cap=S().ledger.filter(function(t){return t.type==='capital'}).reduce(function(a,t){return a+t.amt},0),onlyCap=S().ledger.every(function(t){return t.type==='capital'});
  $('#finTop').innerHTML='<div><span>보유 현금</span><b>'+won(cash)+'</b></div><div><span>누적 매출 (환불 제외)</span><b>'+won(cum)+'</b></div><div><span>초기 자본금</span><b>'+won(cap)+'</b>'+(onlyCap?'<button class="x" id="capEdit">바꾸기</button>':'')+'</div><div><span>자본 대비</span><b>'+(cash-cap>=0?'+':'')+won(cash-cap)+'</b></div>';
  $('#finMon').innerHTML=ms.map(function(m){return '<option'+(m===mon?' selected':'')+'>'+m+'</option>'}).join('');
  var R=SM.month(mon);
  $('#finPL').innerHTML='<dl class="money pl"><dt>총매출 (결제 '+won(R.sale)+' − 환불 '+won(R.refund)+')</dt><dd>'+won(R.rev)+'</dd><dt>판매 상품 원가 ('+R.scoops+'스쿱 추첨분)</dt><dd>−'+won(R.cogs)+'</dd><dt>포장재 비용</dt><dd>−'+won(R.pack)+'</dd><dt>배송비</dt><dd>−'+won(R.ship)+'</dd><dt>기타 운영 지출·홍보비</dt><dd>−'+won(R.etc)+'</dd><dt class="em">순이익</dt><dd class="em">'+won(R.net)+' <small>순이익률 '+SM.pct(R.net,R.rev)+'</small></dd></dl>'+
    '<p class="hint">상품 매입 비용 '+won(R.purchase)+'은 현금에서 빠진 돈이고, 순이익에는 실제로 팔린 상품의 원가만 들어가요. 두 값을 겹쳐 빼지 않아요.</p>';
  $('#finChart').innerHTML=chart(ms);
  /* 스쿱 종류별 */
  var sc={};S().orders.forEach(function(o){var c=o.custId||o.customer;o.lines.forEach(function(l){var s=sc[l.sid]=sc[l.sid]||{n:0,rev:0,cogs:0,pack:0,cust:{},stars:[]};if(o.status==='cancel'||o.refunded)return;s.n+=l.count;s.rev+=l.price*l.count;s.cust[c]=(s.cust[c]||0)+1;
    l.res.forEach(function(r){if(r){s.cogs+=SM.scoopCost(r);s.pack+=l.pack}});if(o.review)s.stars.push(o.review.stars)})});
  var ids=Object.keys(sc).sort(function(a,b){return sc[b].rev-sc[a].rev});
  $('#finScoop').innerHTML=ids.length?'<table class="tbl"><thead><tr><th class="n">순위</th><th>스쿱</th><th class="n">판매</th><th class="n">매출</th><th class="n">상품 원가</th><th class="n">순이익</th><th class="n">재구매</th><th class="n">만족도</th></tr></thead><tbody>'+ids.map(function(id,i){var s=sc[id],x=SM.scoop(id)||{name:'삭제된 스쿱'},rep=Object.keys(s.cust).reduce(function(a,k){return a+Math.max(0,s.cust[k]-1)},0),pr=s.rev-s.cogs-s.pack;
    return '<tr><td class="n rk">'+(i+1)+'</td><td>'+esc(x.name)+'</td><td class="n">'+s.n+'개</td><td class="n">'+won(s.rev)+'</td><td class="n">'+won(s.cogs)+'</td><td class="n">'+won(pr)+'</td><td class="n">'+rep+'회</td><td class="n">'+(s.stars.length?(s.stars.reduce(function(a,b){return a+b},0)/s.stars.length).toFixed(1):'-')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">판매 기록이 없어요.</p>';
  /* 캐릭터별 매출: 스쿱 판매가를 들어간 상품 원가 비율로 나눔 */
  var ch={};S().orders.forEach(function(o){if(o.refunded)return;SM.units(o).forEach(function(u){if(!u.r)return;var c=SM.scoopCost(u.r)||1;u.r.items.forEach(function(x){if(x.open||x.skip)return;var k=x.char||'기타';ch[k]=ch[k]||{rev:0,q:0};ch[k].rev+=u.r.price*(x.cost*x.qty)/c;ch[k].q+=x.qty})})});
  var ck=Object.keys(ch).sort(function(a,b){return ch[b].rev-ch[a].rev}).slice(0,12),cm=ck.length?ch[ck[0]].rev:1;
  $('#finChar').innerHTML=ck.length?'<table class="tbl"><thead><tr><th>캐릭터</th><th>매출 (배분)</th><th class="n">나간 상품</th></tr></thead><tbody>'+ck.map(function(k){return '<tr><td>'+esc(k)+'</td><td><span class="bar" style="width:'+Math.round(ch[k].rev/cm*120)+'px;background:var(--mint)"></span>'+won(ch[k].rev)+'</td><td class="n">'+ch[k].q+'개</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">추첨 기록이 없어요.</p>';
  /* 구슬 색상별 */
  var bs={};S().orders.forEach(function(o){SM.units(o).forEach(function(u){if(!u.r)return;u.r.items.forEach(function(x){var s=bs[x.bead]=bs[x.bead]||{n:0,bn:0,q:0,cost:0};s.n++;if(x.bonus)s.bn++;s.q+=x.qty;s.cost+=x.cost*x.qty})})});
  var bk=Object.keys(bs);
  $('#finBead').innerHTML=bk.length?'<table class="tbl"><thead><tr><th>구슬</th><th class="n">나온 횟수</th><th class="n">하나 더!로 추가</th><th class="n">나간 상품</th><th class="n">원가</th></tr></thead><tbody>'+bk.map(function(k){var b=SM.bead(k)||{name:'삭제된 구슬',color:'#ccc'},s=bs[k];return '<tr><td><i class="dot" style="background:'+b.color+'"></i> '+esc(b.name)+'</td><td class="n">'+s.n+'회</td><td class="n">'+s.bn+'회</td><td class="n">'+s.q+'개</td><td class="n">'+won(s.cost)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">추첨 기록이 없어요.</p>';
  ledger()};
function ledger(){var bal=0,rows=S().ledger.map(function(t){bal+=t.amt;return [t,bal]}).filter(function(r){return !lday||SM.day(r[0].at)===lday}).reverse().slice(0,200);
  $('#ledger').innerHTML='<table class="tbl"><thead><tr><th>날짜</th><th>구분</th><th>내용</th><th class="n">금액</th><th class="n">잔액</th></tr></thead><tbody>'+rows.map(function(r){var t=r[0];return '<tr><td>'+new Date(t.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</td><td>'+SM.TX[t.type]+'</td><td>'+esc(t.memo)+'</td><td class="n '+(t.amt<0?'neg':'pos')+'">'+(t.amt>0?'+':'')+won(t.amt)+'</td><td class="n">'+won(r[1])+'</td></tr>'}).join('')+'</tbody></table>'}
$('#finMon').onchange=function(){mon=this.value;SM.views.fin()};
$('#ldDay').onchange=function(){lday=this.value;ledger()};
$('#finTop').addEventListener('click',function(e){if(e.target.id!=='capEdit')return;var v=prompt('초기 자본금 (원)',S().ledger[0].amt);if(v==null)return;v=Math.max(0,Math.round(+v||0));S().ledger=[{id:SM.uid(),at:Date.now(),type:'capital',amt:v,memo:'초기 자본금'}];S().cfg.capital=v;SM.save();SM.views.fin()});
$('#expForm').onsubmit=function(e){e.preventDefault();var f=e.target,a=Math.round(+f.amt.value||0);if(a<=0)return;if(!SM.pay(f.cat.value,a,f.memo.value.trim()||SM.TX[f.cat.value]))return;f.amt.value='';f.memo.value='';SM.save();SM.views.fin();SM.toast('지출을 기록했어요.')};
$('#exportBtn').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S(),null,1)],{type:'application/json'}));a.download='scoopmarket-'+SM.day()+'.json';a.click()};
$('#importFile').onchange=function(){var f=this.files[0];if(!f)return;f.text().then(function(t){var d=JSON.parse(t);if(!d.scoops||!d.ledger)throw 0;if(!confirm('지금 데이터를 가져온 파일로 바꿀까요?'))return;SM.S=d;SM.save();SM.views.fin()}).catch(function(){SM.toast('스쿱마켓에서 내보낸 파일이 아니에요.')});this.value=''};
})();
