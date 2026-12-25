/* 오늘의 트렌드: 실제 주문(취소 제외)에서 언급된 캐릭터·장르를 집계 */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,S=function(){return SM.S},period='today',MIN=3,DAY=864e5;
var COL={purple:'#A68BDB',blue:'#7DB6EE',pink:'#F4A3C0',yellow:'#F6D365',white:'#C9CDD4',brown:'#C49A74',red:'#EE8A80',green:'#86CFA0',orange:'#F5B37A',black:'#5A5E68'};
var NAMES=Object.keys(SIM.CH).filter(function(n){return n.length>=2}).sort(function(a,b){return b.length-a.length});
var WORKS=SIM.WORKS.map(function(w){return w.w}).filter(function(n){return n.length>=2});
var dkey=function(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
var d0=function(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};

/* 한 주문에서 언급된 캐릭터·장르 (같은 주문 안 중복은 한 번만) */
function mentions(o){var c={},w={},P=o.prefs,txt=o.request||'';
  if(P){(P.likes||[]).forEach(function(x){c[x]=1});if(P.must)c[P.must.char]=1}
  var cu=SM.cust(o.custId);if(cu&&cu.likesWork)w[cu.likesWork]=1;
  NAMES.forEach(function(n){if(txt.indexOf(n)>-1)c[n]=1});WORKS.forEach(function(n){if(txt.indexOf(n)>-1)w[n]=1});
  if(o.char&&SIM.CH[o.char])c[o.char]=1;
  Object.keys(c).forEach(function(x){if(SIM.CH[x])w[SIM.CH[x].work]=1});
  return {c:Object.keys(c),w:Object.keys(w)}}
function agg(from,to){var R={n:0,c:{},w:{},cc:{},wc:{}};
  S().orders.forEach(function(o){if(o.status==='cancel'||o.created<from||o.created>=to)return;R.n++;var m=mentions(o),who=o.custId||('n:'+o.customer);
    m.c.forEach(function(x){R.c[x]=(R.c[x]||0)+1;(R.cc[x]=R.cc[x]||{})[who]=1});m.w.forEach(function(x){R.w[x]=(R.w[x]||0)+1;(R.wc[x]=R.wc[x]||{})[who]=1})});return R}
function rank(m){return Object.keys(m).sort(function(a,b){return m[b]-m[a]||a.localeCompare(b,'ko')})}

/* 날마다 순위 기록을 따로 저장 (주문을 지워도 그날 기록은 남음) */
SM.snapTrend=function(){var t=S().trend=S().trend||{},now=Date.now(),R=agg(d0(now),d0(now)+DAY);t[dkey(now)]={n:R.n,c:R.c,w:R.w};SM.save()};
function dayData(t){var k=dkey(t),s=(S().trend||{})[k];var R=agg(d0(t),d0(t)+DAY);return R.n||!s?R:{n:s.n,c:s.c,w:s.w,cc:{},wc:{}}}

function range(p){var now=Date.now(),t=d0(now),d=new Date(t);
  if(p==='today')return {cur:dayData(now),prev:dayData(t-DAY),lab:'전일'};
  if(p==='7d')return {cur:agg(t-6*DAY,now+1),prev:agg(t-13*DAY,t-6*DAY),lab:'지난 7일'};
  if(p==='month'){var ms=new Date(d.getFullYear(),d.getMonth(),1).getTime(),pm=new Date(d.getFullYear(),d.getMonth()-1,1).getTime();return {cur:agg(ms,now+1),prev:agg(pm,ms),lab:'지난달'}}
  return {cur:agg(0,now+1),prev:null,lab:''}}
function delta(name,cur,prev){if(!prev||prev.n<1)return '<span class="d mut">-</span>';var pr=rank(prev).slice(0,10),i=pr.indexOf(name),now=rank(cur).indexOf(name);
  if(i<0)return '<span class="d new">NEW</span>';var dd=i-now;return dd>0?'<span class="d up">▲ '+dd+'</span>':dd<0?'<span class="d down">▼ '+(-dd)+'</span>':'<span class="d mut">−</span>'}
function face(n){var ps=S().products.filter(function(p){return p.char===n&&SM.PH[p.id]})[0],c=COL[(SIM.CH[n]||{}).color]||'#C9CDD4';
  return ps?'<img class="face" src="'+SM.PH[ps.id]+'" alt="">':'<span class="face" style="background:'+SM.tint(c,.28)+';color:'+c+'">'+esc(n.slice(0,1))+'</span>'}

SM.views.trend=function(){
  SM.snapTrend();var R=range(period),cur=R.cur,prev=R.prev&&R.prev.n?R.prev:null;
  var head='<p class="tr-meta">'+(period==='today'?new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})+' 기준 · ':'')+'주문 '+cur.n+'건 집계'+(prev?' · '+R.lab+' 주문 '+prev.n+'건과 비교':'')+'</p>';
  if(cur.n<MIN){$('#trendBody').innerHTML=head+'<div class="tr-empty"><b>데이터 부족</b><p>이 기간 주문이 '+cur.n+'건이라 순위를 매기지 않았어요. 주문이 '+MIN+'건 이상 쌓이면 집계해요.</p></div>'+hist();return}
  var rc=rank(cur.c).slice(0,10),rw=rank(cur.w).slice(0,10);
  var tc='<table class="tbl trend"><thead><tr><th class="n">순위</th><th>캐릭터</th><th class="n">요청 수</th><th class="n hide-s">선호 고객</th><th class="n hide-s">주문 비중</th><th class="n">'+(prev?R.lab+' 대비':'')+'</th></tr></thead><tbody>'+
    rc.map(function(n,i){return '<tr><td class="n rk">'+(i+1)+'</td><td><span class="who">'+face(n)+'<span><b>'+esc(n)+'</b><small>'+esc((SIM.CH[n]||{}).work||'')+'</small></span></span></td><td class="n">'+cur.c[n]+'건</td><td class="n hide-s">'+(cur.cc[n]?Object.keys(cur.cc[n]).length+'명':'-')+'</td><td class="n hide-s">'+SM.pct(cur.c[n],cur.n)+'</td><td class="n">'+(prev?delta(n,cur.c,prev.c):'')+'</td></tr>'}).join('')+'</tbody></table>';
  var tw='<table class="tbl trend"><thead><tr><th class="n">순위</th><th>장르</th><th class="n">요청 수</th><th class="n">비중</th><th class="n">'+(prev?'추세':'')+'</th></tr></thead><tbody>'+
    rw.map(function(n,i){return '<tr><td class="n rk">'+(i+1)+'</td><td><b>'+esc(n)+'</b></td><td class="n">'+cur.w[n]+'건</td><td class="n"><span class="share"><i style="width:'+Math.round(cur.w[n]/cur.n*100)+'%"></i></span>'+SM.pct(cur.w[n],cur.n)+'</td><td class="n">'+(prev?delta(n,cur.w,prev.w):'')+'</td></tr>'}).join('')+'</tbody></table>';
  $('#trendBody').innerHTML=head+'<div class="tr-grid"><div><h3>인기 캐릭터</h3>'+tc+'</div><div><h3>인기 장르</h3>'+tw+'</div></div>'+hist();
};
function hist(){var t=S().trend||{},ks=Object.keys(t).sort().reverse().slice(0,7).filter(function(k){return t[k].n>=MIN});if(!ks.length)return '';
  return '<div class="tr-hist"><h3>지난 순위 기록</h3><table class="tbl"><thead><tr><th>날짜</th><th class="n">주문</th><th>1위 캐릭터</th><th>1위 장르</th></tr></thead><tbody>'+ks.map(function(k){var d=t[k];return '<tr><td>'+k.slice(5).replace('-','.')+'</td><td class="n">'+d.n+'건</td><td>'+esc(rank(d.c)[0]||'-')+'</td><td>'+esc(rank(d.w)[0]||'-')+'</td></tr>'}).join('')+'</tbody></table></div>'}
$('#trendSeg').onclick=function(e){var p=e.target.dataset.p;if(!p)return;period=p;SM.$$('#trendSeg button').forEach(function(b){b.classList.toggle('on',b===e.target)});SM.views.trend()};
/* 날짜가 바뀌면 다시 집계 */
var day=dkey(Date.now());setInterval(function(){var k=dkey(Date.now());if(k!==day){day=k;if(SM.cur==='store')SM.views.trend()}},60000);
})();
