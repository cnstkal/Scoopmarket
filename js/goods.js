/* 장르별 상품: 상품은 '치이카와 · 미니 파우치'처럼 장르와 카테고리로만 나뉘고 캐릭터는 정하지 않아요.
   손님이 좋아하는 캐릭터(같은 장르에서 최대 3명)를 말하면 운영자가 그 캐릭터로 맞춰 담아요. 카테고리는 곧 포장 서랍이에요. */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},cfg=S().cfg,K=SIM.KINDS;

/* ---------- 카테고리 ---------- */
var REN={plush:'봉제인형',pouch:'파우치',key:'아크릴 키링',clip:'헤어핀',cup:'머그컵',plate:'식기',bracelet:'악세사리',mirror:'거울',lamp:'무드등'};
Object.keys(REN).forEach(function(k){if(K[k])K[k].n=REN[k]});
var NEW={plushkey:['봉제 키링인형','캐릭터 굿즈','blue','s',2500,7000,'plush','plush'],cushion:['쿠션','생활 잡화','purple','xl',7000,18000,'soft','plush'],backpack:['백팩','패션·수납 잡화','purple','xl',9000,24000,'bag','bag'],
  fileholder:['파일홀더','문구류','yellow','m',800,2500,'flat','sticker'],bracelet:['악세사리','패션·수납 잡화','blue','s',1200,4000,'small','key'],
  lunchbox:['도시락','생활 잡화','green','l',4000,11000,'box','cup'],mousepad:['마우스패드','문구류','yellow','m',2500,7000,'flat','sticker'],phonecase:['케이스','캐릭터 굿즈','blue','m',3500,10000,'stand','acryl'],
  randombox:['랜덤박스','캐릭터 굿즈','purple','m',3000,9000,'box','cup'],postcard:['엽서','문구류','pink','s',300,1200,'flat','sticker'],poster:['포스터','문구류','pink','m',800,3000,'flat','sticker']};
function addKind(k,a){K[k]={n:a[0],g:a[1],bead:a[2],size:a[3],cost:a[4],price:a[5],shape:a[6],art:a[7]}}
Object.keys(NEW).forEach(function(k){if(!K[k])addKind(k,NEW[k])});
S().kindsCustom=S().kindsCustom||[];S().kindsCustom.forEach(function(c){addKind(c.k,[c.n,c.g,c.bead,c.size,c.cost,c.price,c.shape,c.art])});
/* 화장품: 같은 이름의 카테고리를 직접 만들어 둔 경우에는 그걸 그대로 씀 */
var hasCos=S().kindsCustom.some(function(c){return c.n==='화장품'});
if(!hasCos)addKind('cosmetic',['화장품','생활 잡화','green','s',2000,6000,'box','cosmetic']);
var hasBlanket=S().kindsCustom.some(function(c){return c.n==='담요'});
if(!hasBlanket)addKind('blanket',['담요','생활 잡화','purple','l',4000,11000,'soft','blanket']);
var hasKeycap=S().kindsCustom.some(function(c){return c.n==='키캡'});
if(!hasKeycap)addKind('keycap',['키캡','캐릭터 굿즈','blue','s',1500,4500,'small','keycap']);
var hasClothes=S().kindsCustom.some(function(c){return c.n==='의류'});
if(!hasClothes)addKind('clothes',['의류','패션·수납 잡화','purple','l',5000,13000,'soft','clothes']);
var hasDigital=S().kindsCustom.some(function(c){return c.n==='전자기기'});
if(!hasDigital)addKind('digital',['전자기기','생활 잡화','blue','m',7000,18000,'box','digital']);
var hasMat=S().kindsCustom.some(function(c){return c.n==='발매트'});
if(!hasMat)addKind('mat',['발매트','생활 잡화','green','l',4000,11000,'flat','mat']);
var DEF=['plush','plushkey','pouch','cushion','pencilcase','bag','backpack','wallet','pen','note','memo','sticker','tape','fileholder','key','badge','clip','hairband','bracelet','cup','tumbler','plate','lunchbox','mirror','lamp','figure','acryl','mousepad','phonecase','pcard','randombox','postcard','poster','cosmetic','blanket','keycap','clothes','digital','mat'];
if(!cfg.drawers)cfg.drawers=DEF.slice();
/* 이미 쓰던 가게에도 화장품 서랍을 한 번만 추가 */
if(!cfg.cosmeticV&&K.cosmetic){if(cfg.drawers.indexOf('cosmetic')<0)cfg.drawers.push('cosmetic');cfg.cosmeticV=1;SM.save()}
if(!cfg.blanketV&&K.blanket){if(cfg.drawers.indexOf('blanket')<0)cfg.drawers.push('blanket');cfg.blanketV=1;SM.save()}
if(!cfg.keycapV&&K.keycap){if(cfg.drawers.indexOf('keycap')<0)cfg.drawers.push('keycap');cfg.keycapV=1;SM.save()}
if(!cfg.clothesV&&K.clothes){if(cfg.drawers.indexOf('clothes')<0)cfg.drawers.push('clothes');cfg.clothesV=1;SM.save()}
if(!cfg.digitalV&&K.digital){if(cfg.drawers.indexOf('digital')<0)cfg.drawers.push('digital');cfg.digitalV=1;SM.save()}
if(!cfg.matV&&K.mat){if(cfg.drawers.indexOf('mat')<0)cfg.drawers.push('mat');cfg.matV=1;SM.save()}
/* 카테고리 합치기: 목걸이·반지 → 악세사리(팔찌 자리), 수저 → 식기(그릇 자리) */
var MERGE={necklace:'bracelet',ring:'bracelet',spoon:'plate'};
if(!cfg.mergeV){
  var to=function(v){return typeof v!=='string'?v:MERGE[v]||(v.indexOf('k_')===0&&MERGE[v.slice(2)]?'k_'+MERGE[v.slice(2)]:v)};
  var uniq=function(a){return a.filter(function(x,i){return a.indexOf(x)===i})};
  (function walk(o){Object.keys(o).forEach(function(k){var v=o[k];
    if(k==='kind'||k==='bead')o[k]=to(v);
    else if((k==='kinds'||k==='avoid'||k==='drawers')&&Array.isArray(v))o[k]=uniq(v.map(to));
    else if(v&&typeof v==='object')walk(v)})})(S());
  var gone=Object.keys(MERGE).map(function(k){return 'k_'+k});
  S().beads=S().beads.filter(function(b){return gone.indexOf(b.id)<0});
  S().scoops.forEach(function(sc){gone.forEach(function(id){if(sc.beads)delete sc.beads[id]})});
  S().beads.forEach(function(b){if(b.id==='k_bracelet'){b.name=b.cat='악세사리'}if(b.id==='k_plate'){b.name=b.cat='식기'}});
  cfg.mergeV=1;SM.save()}
SM.drawerKinds=function(){return cfg.drawers.filter(function(k){return K[k]})};
var _art=SM.art;SM.art=function(p){var a=(K[p.kind]||{}).art;return _art(a&&a!==p.kind?Object.assign({},p,{kind:a}):p)};

/* ---------- 기존 상품을 장르 × 카테고리 상품으로 합치기 (한 번만) ---------- */
function migrate(){if(cfg.genericV)return;var map={},by={},keep=[];
  S().products.forEach(function(p){var w=SM.workOf(p),k=w+'|'+p.kind,f=by[k];
    if(!f){f=by[k]=p;p.work=w;p.name=SM.kindName(p.kind);p.char='';keep.push(p)}else{f.stock+=p.stock;map[p.id]=f.id}});
  S().products=keep;
  function walk(o){if(Array.isArray(o)){for(var i=0;i<o.length;i++){if(typeof o[i]==='string'&&map[o[i]])o[i]=map[o[i]];else if(o[i]&&typeof o[i]==='object')walk(o[i])}return}
    Object.keys(o).forEach(function(k){var v=o[k];if(k==='pid'&&map[v])o[k]=map[v];else if(v&&typeof v==='object')walk(v)})}
  walk(S().scoops);walk(S().orders);walk(S().pos||[]);S().scoops.forEach(function(sc){sc.cand=sc.cand.filter(function(x,i,a){return a.indexOf(x)===i})});
  cfg.genericV=1;SM.save()}
migrate();

/* ---------- 손님: 좋아하는 캐릭터는 한 장르 안에서 최대 3명 ---------- */
var chOf=function(w){var W=SIM.WORKS.filter(function(x){return x.w===w})[0];return W?W.ch.map(function(c){return c[0]}):[]};
var workOfCh=function(ch){return (SIM.CH[ch]||{}).work};
function limit(likes,w){var own=likes.filter(function(c){return workOfCh(c)===w});return own.slice(0,3)}
var _mc=SIM.makeCustomer;SIM.makeCustomer=function(){var c=_mc.apply(this,arguments),gs=SM.onSale().map(function(sc){return sc.auto||sc.genre}).filter(function(w){return chOf(w).length});
  var lw=workOfCh(c.likes[0]),w=gs.indexOf(lw)>-1&&SM.rnd()<.5?lw:gs.length?SIM.pick(gs):workOfCh(c.likes[0])||SIM.pick(gs.length?gs:['산리오']);var l=limit(c.likes,w);
  if(!l.length){var all=chOf(w).sort(function(){return SM.rnd()-.5});l=all.slice(0,SM.rint(1,Math.min(3,all.length)))}
  c.likes=l;c.work=w;c.dislikes=(c.dislikes||[]).filter(function(x){return workOfCh(x)===w&&l.indexOf(x)<0}).slice(0,2);return c};
var _mo=SIM.makeOrder;SIM.makeOrder=function(c){var r=_mo.apply(this,arguments),P=r.prefs;if(!P||!P.likes||!P.likes.length)return r;
  var w=c.work||workOfCh(P.likes[0]),keep=limit(P.likes,w),drop=P.likes.concat(P.dislikes||[]).filter(function(x){return keep.indexOf(x)<0&&!(workOfCh(x)===w&&(P.dislikes||[]).indexOf(x)>-1)});
  P.likes=keep;P.dislikes=(P.dislikes||[]).filter(function(x){return workOfCh(x)===w});P.work=w;if(P.must&&keep.indexOf(P.must.char)<0)delete P.must;
  var ow=SIM.WORKS.map(function(x){return x.w}).filter(function(x){return x!==w&&x.length>1});r.request=r.request.split('\n').filter(function(l){return !drop.some(function(d){return l.indexOf(d)>-1})&&!ow.some(function(x){return l.indexOf(x)>-1})}).join('\n');
  if(keep.length&&!keep.some(function(k){return r.request.indexOf(k)>-1}))r.request=keep.join(', ')+' 좋아해요.\n'+r.request;return r};

/* ---------- 추첨: 운영자가 손님 최애 캐릭터로 맞춰 담음 ---------- */
var _ds=SM.drawScoop;SM.drawScoop=function(l){var r=_ds.apply(this,arguments);if(!r||!r.items)return r;var o=S().orders.filter(function(x){return x.lines.indexOf(l)>-1})[0],P=(o&&o.prefs)||{},i=0;
  r.items.forEach(function(x){if(x.char)return;var p=SM.prod(x.pid)||{},w=SM.workOf(p),pool=(P.likes||[]).filter(function(c){return workOfCh(c)===w});
    if(P.must&&P.must.kind===p.kind&&workOfCh(P.must.char)===w)x.char=P.must.char;else x.char=pool.length?pool[i++%pool.length]:SIM.pick(chOf(w).length?chOf(w):['']);});return r};
SM.matchText=function(o){var P=o.prefs||{};return (P.likes||[]).length?P.likes.join(', '):'손님 지정 없음 · 사장님 마음대로'};

/* 요청 확인: 캐릭터가 아니라 '그 장르의 그 카테고리 상품'이 있는지 봄 */
SM.genericHave=function(ch,kind){var w=workOfCh(ch);return S().products.filter(function(p){return (p.char?p.char===ch:SM.workOf(p)===w)&&(!kind||p.kind===kind)})};

/* ---------- 상품 등록: 캐릭터 대신 장르 ---------- */
var f=$('#regForm');f.work.required=true;f.char.closest('label').hidden=true;f.char.value='';
f.addEventListener('submit',function(){f.char.value=''},true);
f.kind.addEventListener('change',function(){if(!f.name.value||f.dataset.auto===f.name.value){f.name.value=SM.kindName(f.kind.value);f.dataset.auto=f.name.value}});

/* ---------- 카테고리·서랍 관리 ---------- */
var box=document.createElement('section');box.className='box kinds-box';$('#regForm').after(box);
function kindsUI(){var on=SM.drawerKinds(),off=Object.keys(K).filter(function(k){return on.indexOf(k)<0});
  box.innerHTML='<div class="sect-h"><h3>카테고리 · 포장 서랍</h3><span class="mut sm">'+on.length+'개 · 서랍 순서대로 포장대 뒤 선반에 놓여요</span></div>'+
  '<div class="kchips">'+on.map(function(k,i){return '<span class="kchip"><i class="dot" style="background:'+((SM.bead(K[k].bead)||{}).color||'#ccc')+'"></i>'+esc(K[k].n)+'<button data-kup="'+i+'" aria-label="'+esc(K[k].n)+' 앞으로">‹</button><button data-koff="'+k+'" aria-label="'+esc(K[k].n)+' 서랍 빼기">×</button></span>'}).join('')+'</div>'+
  (off.length?'<p class="mut sm">서랍에 없는 카테고리: '+off.map(function(k){return '<button class="x" data-kon="'+k+'">+ '+esc(K[k].n)+'</button>'}).join(' ')+'</p>':'')+
  '<form class="kform" autocomplete="off"><input name="n" placeholder="새 카테고리 이름 (예: 키캡)" required><select name="g">'+SIM.GROUPS.map(function(g){return '<option>'+g+'</option>'}).join('')+'</select>'+
  '<select name="bead">'+S().beads.map(function(b){return '<option value="'+b.id+'">'+esc(b.name)+'</option>'}).join('')+'</select><select name="size">'+Object.keys(SM.SIZES).map(function(s){return '<option value="'+s+'">'+SM.SIZES[s].n+'</option>'}).join('')+'</select>'+
  '<input name="cost" type="number" min="0" step="100" placeholder="원가"><input name="price" type="number" min="0" step="100" placeholder="판매가"><button class="btn sub sm">카테고리 추가</button></form>'}
box.addEventListener('click',function(e){var t=e.target,d=cfg.drawers;if(t.dataset.koff){d.splice(d.indexOf(t.dataset.koff),1)}else if(t.dataset.kon){d.push(t.dataset.kon)}else if(t.dataset.kup){var i=+t.dataset.kup,on=SM.drawerKinds();if(i<1)return;var a=d.indexOf(on[i]),b=d.indexOf(on[i-1]);d[a]=on[i-1];d[b]=on[i]}else return;SM.save();kindsUI()});
box.addEventListener('submit',function(e){e.preventDefault();var x=e.target,n=x.n.value.trim();if(!n)return;if(Object.keys(K).some(function(k){return K[k].n===n})){SM.toast('이미 있는 카테고리예요.');return}
  var sz=x.size.value,c={k:'c_'+SM.uid(),n:n,g:x.g.value,bead:x.bead.value,size:sz,cost:+x.cost.value||0,price:+x.price.value||0,shape:{s:'small',m:'box',l:'bag',xl:'soft'}[sz],art:{s:'key',m:'pouch',l:'bag',xl:'plush'}[sz]};
  S().kindsCustom.push(c);addKind(c.k,[c.n,c.g,c.bead,c.size,c.cost,c.price,c.shape,c.art]);cfg.drawers.push(c.k);SM.save();SM.toast(n+' 카테고리와 서랍을 만들었어요.');kindsUI();SM.views.products()});
var _vp=SM.views.products;SM.views.products=function(){_vp.apply(this,arguments);kindsUI()};
})();

/* ---------- 추첨 화면: 주문 메모 카드 + 구슬 안내판 ---------- */
(function(){
var SM=window.SM,$=SM.$,esc=SM.esc,S=function(){return SM.S},K=SIM.KINDS;
var v=$('#v-draw'),top=document.createElement('div');top.className='draw-top';v.insertBefore(top,v.firstChild);
var SH=['star','round','flower','heart','drop'];
function render(){var o=SM.order($('#drawOrder').value),kinds=SM.drawerKinds();
  var by={};kinds.forEach(function(k){var b=K[k].bead;(by[b]=by[b]||[]).push(K[k].n)});
  var note=o?'<div class="note-card"><div class="nc-h"><span>#'+esc(String(o.id).slice(-5).toUpperCase())+'</span><span>'+esc(o.customer)+'</span></div><p class="nc-l">'+o.lines.map(function(l){return esc(l.name)+' '+l.count+'개'}).join(' + ')+'</p><p class="nc-l">+ 사은품 '+SM.total(o)+'개 + 가챠 1회</p><p class="nc-f">♡ '+esc(SM.matchText(o))+'</p>'+(SM.favColor(o)?'<p class="nc-l">좋아하는 색: '+SIM.COLN[SM.favColor(o)]+'</p>':'')+'</div>':'';
  top.innerHTML=note+'<details class="bead-board"'+(matchMedia('(max-width:760px)').matches?'':' open')+'><summary>구슬 안내판 · 구슬 하나 = 카테고리 하나</summary><ul>'+S().beads.filter(function(b){return !b.legacy}).map(function(b,i){return '<li><i class="bb-b sh-'+(b.shape||SH[i%SH.length])+'" style="--c:'+b.color+'"></i><div><b>'+esc(b.name)+'</b><small>'+esc(b.kind?SIM.KINDS[b.kind]&&SIM.KINDS[b.kind].g||'':(by[b.id]||[]).join(' · '))+'</small></div></li>'}).join('')+'</ul></details>'}
var _d=SM.views.draw;SM.views.draw=function(){_d.apply(this,arguments);render()};
$('#drawOrder').addEventListener('change',render);
})();

/* ---------- 카테고리마다 구슬 하나: 구슬 = 서랍 = 카테고리 (안내판처럼) ---------- */
(function(){
var SM=window.SM,S=function(){return SM.S},cfg=S().cfg,K=SIM.KINDS;
var SHP=['star','round','flower','heart','drop','cube'],PR={s:10,m:6,l:3,xl:1.5},CM={s:0,m:0,l:2,xl:1};
function hsl(h,s,l){s/=100;l/=100;var k=function(n){return (n+h/30)%12},a=s*Math.min(l,1-l),f=function(n){return Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
SM.kindBead=function(k,i){var id='k_'+k,b=SM.bead(id);if(b)return b;var Kk=K[k]||{n:k,size:'m'},n=S().beads.filter(function(x){return !x.legacy}).length,q=(SM.SIZES[Kk.size]||{q:[1,2]}).q;
  b={id:id,name:Kk.n,color:hsl((n*137.5)%360,62,n%2?70:76),shape:SHP[n%SHP.length],cat:Kk.n,kind:k,prob:PR[Kk.size]||5,cMin:0,cMax:CM[Kk.size]||0,min:q[0],max:q[1]};S().beads.push(b);Kk.bead=id;return b};
if(!cfg.beadKind){
  S().beads.forEach(function(b){b.legacy=1;b.prob=0;if(!/예전/.test(b.name))b.name+=' (예전 구슬)'});
  var ks=SM.drawerKinds().slice();S().products.forEach(function(p){if(ks.indexOf(p.kind)<0)ks.push(p.kind)});
  ks.forEach(function(k){SM.kindBead(k)});S().products.forEach(function(p){p.bead='k_'+p.kind});
  var legacy=S().beads.filter(function(b){return b.legacy}),fresh=S().beads.filter(function(b){return !b.legacy});S().beads=fresh.concat(legacy);
  cfg.beadKind=1;SM.save()}
else S().beads.forEach(function(b){if(b.kind&&K[b.kind])K[b.kind].bead=b.id});
['cosmetic','blanket','keycap','clothes','digital','mat'].forEach(function(k){if(K[k]&&!SM.bead('k_'+k)){SM.kindBead(k);SM.save()}});
['bracelet','plate'].forEach(function(k){if(S().products.some(function(p){return p.kind===k})&&!SM.bead('k_'+k)){SM.kindBead(k);SM.save()}});
/* 새로 만든 카테고리에도 구슬이 생김 */
var _push=S().kindsCustom.push;
setInterval(function(){S().kindsCustom.forEach(function(c){if(!SM.bead('k_'+c.k)){SM.kindBead(c.k);SM.save()}})},2000);
/* 새 상품은 카테고리의 구슬을 따라감 */
var f=SM.$('#regForm');f.addEventListener('submit',function(){var b=SM.bead('k_'+f.kind.value);if(b)f.bead.value=b.id},true);
})();

/* ---------- 한 주문 = 한 장르: 장르가 다른 스쿱은 같이 살 수 없음 ---------- */
(function(){
var SM=window.SM,S=function(){return SM.S},isWork=function(w){return SIM.WORKS.some(function(x){return x.w===w})};
SM.scGenre=function(sc){if(!sc)return null;if(sc.auto)return sc.auto;return sc.genre&&isWork(sc.genre)?sc.genre:null};
var _co=SM.createOrder;SM.createOrder=function(d){var G=(d.prefs&&d.prefs.work)||null,gs=d.lines.map(function(x){return SM.scGenre(SM.scoop(x.sid))});
  if(!G||!gs.some(function(g){return g===G}))G=gs.filter(Boolean)[0]||G;
  var keep=d.lines.filter(function(x,i){if(gs[i]&&G&&gs[i]!==G)return false;var sc=SM.scoop(x.sid);return !G||sc.cand.some(function(id){var p=SM.prod(id);return p&&SM.workOf(p)===G})});
  if(!keep.length)keep=d.lines.slice(0,1);d.lines=keep;
  var o=_co.apply(this,arguments);if(o&&G){o.genre=G;o.lines.forEach(function(l){l.cand=l.cand.filter(function(id){var p=SM.prod(id);return p&&SM.workOf(p)===G})});if(o.prefs)o.prefs.work=G;SM.save()}return o};
/* 주문 목록·포장에 장르 표시 */
var _ln=SM.lineName;SM.lineName=function(o){var s=_ln.apply(this,arguments);return o.genre&&s.indexOf(o.genre)<0?'['+o.genre+'] '+s:s};
})();

/* ---------- 손님이 빼 달라고 한 카테고리가 나오면, 나온 만큼 다시 뽑음 ---------- */
(function(){
var SM=window.SM,S=function(){return SM.S};
var inner=SM.drawScoop;SM.drawScoop=function(l){var r=inner.apply(this,arguments);if(!r||!r.items)return r;
  var o=S().orders.filter(function(x){return x.lines.indexOf(l)>-1})[0],av=(o&&o.prefs&&o.prefs.avoid)||[];if(!av.length)return r;
  var bad=r.items.filter(function(x){return av.indexOf(x.kind)>-1});if(!bad.length)return r;
  bad.forEach(function(x){var p=SM.prod(x.pid);if(p)p.stock+=x.qty});
  var map={},keep=[];r.items.forEach(function(x,i){if(av.indexOf(x.kind)<0){map[i]=keep.length;keep.push(x)}});
  r.seq=r.seq.filter(function(e){return e.t!=='bead'||map[e.i]!=null}).map(function(e){return e.t==='bead'?{t:'bead',i:map[e.i]}:e});
  var tmp=Object.assign({},l,{bMin:bad.length,bMax:bad.length,bonus:{on:false},cand:l.cand.filter(function(id){var p=SM.prod(id);return p&&av.indexOf(p.kind)<0})}),r2=tmp.cand.length?inner(tmp):null;
  var likes=(o.prefs.likes||[]),j=0;
  (r2&&r2.items||[]).forEach(function(x){x.redraw=1;if(!(SM.prod(x.pid)||{}).char&&(!x.char||likes.indexOf(x.char)<0))x.char=likes.length?likes[j++%likes.length]:x.char;keep.push(x);r.seq.push({t:'bead',i:keep.length-1})});
  r.items=keep;r.redone=bad.map(function(x){return SM.kindName(x.kind)});r.base=keep.filter(function(x){return !x.bonus}).length;
  if((r2&&r2.items||[]).length<bad.length)r.soldOut=true;SM.toast(r.redone.filter(function(x,i,a){return a.indexOf(x)===i}).join(', ')+'은(는) 손님이 빼 달라고 해서 '+bad.length+'번 다시 뽑았어요.');return keep.length?r:null};
})();

/* 상품 등록은 이름·작품·카테고리·원가·재고만: 나머지는 카테고리에서 자동 */
(function(){var SM=window.SM,f=SM.$('#regForm'),K=SIM.KINDS;
f.addEventListener('submit',function(){var k=K[f.kind.value]||{},q=(SM.SIZES[k.size]||{q:[1,2]}).q,b=SM.bead('k_'+f.kind.value);
  if(b)f.bead.value=b.id;if(k.size&&f.size.querySelector('option[value="'+k.size+'"]'))f.size.value=k.size;f.qMin.value=q[0];f.qMax.value=q[1];f.price.value=0},true);
f.stock.defaultValue=f.stock.value=1;/* 재고 기본 1개, 등록하고 나면 다시 1 */
/* 처음 시작: 가진 돈 100만 원 (한 번만) */
var S=SM.S;if(!S.cfg.cash1m){S.cfg.capital=1000000;S.ledger=[{id:SM.uid(),at:Date.now(),type:'capital',amt:1000000,memo:'초기 자본금'}];S.cfg.cash1m=1;SM.save()}
})();

/* 상품명을 읽고 카테고리 자동 선택 (예: '시사 미니 파우치' → 파우치). 뒤에 나오는 말, 같으면 긴 말이 우선 */
(function(){var f=window.SM.$('#regForm'),K=SIM.KINDS,norm=function(s){return s.replace(/[\s·]/g,'')};
var ALIAS={키링:'key',봉제키링:'plushkey',인형키링:'plushkey',인형:'plush',머그:'cup',컵:'cup',볼펜:'pen',펜:'pen',떡메:'memo',메모:'memo',마테:'tape',씰:'sticker',스티커:'sticker',뱃지:'badge',배지:'badge',폰케이스:'phonecase',케이스:'phonecase',스탠드:'acryl',머리핀:'clip',집게핀:'clip',실핀:'clip',에어팟케이스:'phonecase',발매트:'발매트',욕실매트:'발매트',현관매트:'발매트',규조토매트:'발매트',버즈케이스:'phonecase',머리띠:'헤어밴드',토트:'미니 토트백',슬리퍼:'실내화·슬리퍼',실내화:'실내화·슬리퍼',수납함:'미니 수납함',숟가락:'plate',젓가락:'plate',접시:'plate',그릇:'plate',수저:'plate',포크:'plate',식기:'plate',목걸이:'bracelet',반지:'bracelet',팔찌:'bracelet',악세사리:'bracelet',액세서리:'bracelet',악세서리:'bracelet',무드램프:'lamp',담요:'담요',블랭킷:'담요',블랑켓:'담요',무릎담요:'담요',키캡:'키캡'};
'의류 옷 블라우스 드레스 수영복 속옷 티셔츠 셔츠 반팔 긴팔 후드 후드티 후드집업 맨투맨 스웨트 니트 가디건 자켓 재킷 점퍼 패딩 조끼 롱코트 바지 팬츠 레깅스 치마 스커트 미니원피스 잠옷 파자마 양말'.split(' ').forEach(function(w){ALIAS[w]='의류'});
'전자기기 디지털카메라 카메라 디카 이어폰 헤드폰 헤드셋 에어팟 스피커 블루투스 충전기 보조배터리 케이블 선풍기 가습기 마우스 키보드 게임기 스마트워치 USB usb'.split(' ').forEach(function(w){ALIAS[w]='전자기기'});
/* 화장품 낱말: 하나라도 이름에 들어가면 화장품 ('립 파우치'처럼 뒤에 다른 상품 말이 오면 그쪽이 우선) */
'화장품 코스메틱 뷰티템 립스틱 립틴트 틴트 립밤 립글로스 글로스 립오일 립라이너 립펜슬 립마스크 파운데이션 파데 쿠션팩트 에어쿠션 커버쿠션 파우더 파우더팩트 컨실러 프라이머 선크림 선스틱 선쿠션 비비크림 톤업크림 블러셔 치크 쉐딩 섀도우 섀도 쉐도우 아이라이너 펜라이너 아이펜슬 마스카라 아이브로우 아이브로우펜슬 눈썹펜슬 속눈썹 뷰러 스킨 토너 토너패드 로션 에센스 세럼 앰플 수분크림 영양크림 보습크림 재생크림 아이크림 핸드크림 풋크림 바디크림 바디로션 바디워시 바디미스트 미스트 마스크팩 수면팩 아이패치 클렌징 클렌저 폼클렌징 리무버 화장솜 퍼프 메이크업브러시 메이크업브러쉬 매니큐어 네일 네일팁 네일스티커 향수 퍼퓸 샴푸 린스 트리트먼트 헤어오일 헤어에센스 헤어왁스 페이스오일'.split(' ').forEach(function(w){ALIAS[w]='화장품'});
function find(name,all){var t=norm(name),best=null,keys=all||[].map.call(f.kind.options,function(o){return o.value});
  function byName(n){return keys.filter(function(k){return K[k]&&K[k].n===n})[0]}
  function test(word,k){if(!k||keys.indexOf(k)<0)return;var w=norm(word),i=t.lastIndexOf(w);if(!w||i<0)return;var end=i+w.length;if(!best||end>best.end||(end===best.end&&w.length>best.len))best={k:k,end:end,len:w.length}}
  Object.keys(ALIAS).forEach(function(a){var v=ALIAS[a];test(a,keys.indexOf(v)>-1?v:byName(v))});
  keys.forEach(function(k){if(K[k])test(K[k].n,k)});
  return best&&best.k}
/* '휴대폰 케이스'를 '케이스'로 바꿈: 이미 만든 구슬 이름과 기본 상품명도 */
(function(){var SM=window.SM,S=SM.S,b=SM.bead('k_phonecase');if(S.cfg.caseNameV)return;
  if(b)b.name=b.cat='케이스';S.products.forEach(function(p){if(p.name==='휴대폰 케이스')p.name='케이스'});S.cfg.caseNameV=1;SM.save()})();
/* 케이스·의류·전자기기: 카테고리가 생기거나 바뀌기 전에 등록한 상품은 한 번만 옮김 */
(function(){var SM=window.SM,S=SM.S;[['phonecase','caseMoveV'],['clothes','clothesMoveV'],['digital','digitalMoveV'],['mat','matMoveV']].forEach(function(m){var k=m[0];
  if(S.cfg[m[1]]||!K[k]||!SM.bead('k_'+k))return;
  S.products.forEach(function(p){if(p.kind!==k&&find(p.name,Object.keys(K))===k){p.kind=k;p.bead='k_'+k;p.size=K[k].size}});
  S.cfg[m[1]]=1;SM.save()})})();
/* 이름에 캐릭터가 있으면 그 캐릭터 상품으로 저장 (다른 캐릭터로 바뀌어 나오지 않게), 작품 칸이 비었으면 채움 */
function charIn(name){var t=norm(name),w=f.work.value.trim();return Object.keys(SIM.CH).filter(function(c){return t.indexOf(norm(c))>-1&&(!w||f.dataset.autoWork===w||SIM.CH[c].work===w)}).sort(function(a,b){return b.length-a.length})[0]||''}
f.name.addEventListener('input',function(){var k=find(f.name.value);if(k)f.kind.value=k;var c=charIn(f.name.value);if(c&&(!f.work.value.trim()||f.dataset.autoWork===f.work.value.trim())){f.work.value=SIM.CH[c].work;f.dataset.autoWork=f.work.value}});
f.addEventListener('submit',function(){f.char.value=charIn(f.name.value)},true);
})();

/* 손님이 좋아하는 색 (말 안 하면 없음) */
window.SM.favColor=function(o){return (o&&(o.color||(o.prefs&&o.prefs.color)))||''};

/* ---------- 상품이 하나도 없는 카테고리 알림 (상품 등록 칸) ---------- */
(function(){
var SM=window.SM,$=SM.$,esc=SM.esc,S=function(){return SM.S},K=SIM.KINDS;
function empty(){var have={};S().products.forEach(function(p){have[p.kind]=1});return SM.drawerKinds().filter(function(k){return !have[k]})}
var form=$('#regForm'),box=document.createElement('div');box.className='empty-kinds';box.style.marginBottom='16px';form.prepend(box);
function paint(){var list=empty(),html=list.length?'<div class="sect-h"><h3>아직 상품이 없는 카테고리 '+list.length+'개</h3><span class="mut sm">누르면 바로 등록할 수 있어요</span></div><div class="chips" style="display:flex;flex-wrap:wrap;gap:6px">'+
    list.map(function(k){return '<button type="button" data-empty="'+k+'">+ '+esc(K[k].n)+'</button>'}).join('')+'</div>':'';
  box.hidden=!list.length;box.innerHTML=html;
  /* 카테고리 고르는 목록에도 표시 */
  [].forEach.call(form.kind.options,function(o){if(K[o.value])o.textContent=K[o.value].n+(list.indexOf(o.value)>-1?' · 상품 없음':'')})}
function pick(e){var k=e.target.dataset.empty;if(!k)return;var f=form;f.kind.value=k;f.kind.dispatchEvent(new Event('change'));f.scrollIntoView({behavior:'smooth',block:'center'});f.work.focus({preventScroll:true})}
box.addEventListener('click',pick);
var _p=SM.views.products;SM.views.products=function(){_p.apply(this,arguments);paint()};
/* 상품 등록·삭제, 서랍 변경은 화면 안에서만 다시 그려지므로 따로 지켜봄 */
var mo=new MutationObserver(paint);[$('#prodTable'),$('.kinds-box')].forEach(function(el){if(el)mo.observe(el,{childList:true})});
})();
