/* 장르별 상품: 상품은 '치이카와 · 미니 파우치'처럼 장르와 카테고리로만 나뉘고 캐릭터는 정하지 않아요.
   손님이 좋아하는 캐릭터(같은 장르에서 최대 3명)를 말하면 운영자가 그 캐릭터로 맞춰 담아요. 카테고리는 곧 포장 서랍이에요. */
(function(){
'use strict';
var SM=window.SM,$=SM.$,esc=SM.esc,won=SM.won,S=function(){return SM.S},cfg=S().cfg,K=SIM.KINDS;

/* ---------- 카테고리 ---------- */
var REN={plush:'봉제인형',pouch:'파우치',key:'아크릴 키링',clip:'헤어핀',cup:'컵',plate:'그릇',bracelet:'팔찌',mirror:'거울',lamp:'무드등'};
Object.keys(REN).forEach(function(k){if(K[k])K[k].n=REN[k]});
var NEW={plushkey:['봉제 키링인형','캐릭터 굿즈','blue','s',2500,7000,'plush','plush'],cushion:['쿠션','생활 잡화','purple','xl',7000,18000,'soft','plush'],backpack:['백팩','패션·수납 잡화','purple','xl',9000,24000,'bag','bag'],
  fileholder:['파일홀더','문구류','yellow','m',800,2500,'flat','sticker'],bracelet:['팔찌','패션·수납 잡화','blue','s',1200,4000,'small','key'],necklace:['목걸이','패션·수납 잡화','blue','s',1500,5000,'small','key'],ring:['반지','패션·수납 잡화','blue','s',800,3000,'small','badge'],
  spoon:['수저','생활 잡화','green','m',2000,6000,'pen','pen'],
  lunchbox:['도시락','생활 잡화','green','l',4000,11000,'box','cup'],mousepad:['마우스패드','문구류','yellow','m',2500,7000,'flat','sticker'],phonecase:['핸드폰 케이스','캐릭터 굿즈','blue','m',3500,10000,'stand','acryl'],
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
var DEF=['plush','plushkey','pouch','cushion','pencilcase','bag','backpack','wallet','pen','note','memo','sticker','tape','fileholder','key','badge','clip','hairband','bracelet','necklace','ring','cup','tumbler','plate','spoon','lunchbox','mirror','lamp','figure','acryl','mousepad','phonecase','pcard','randombox','postcard','poster','blanket','keycap','mat'];
if(!cfg.drawers)cfg.drawers=DEF.slice();
if(!cfg.blanketV&&K.blanket){if(cfg.drawers.indexOf('blanket')<0)cfg.drawers.push('blanket');cfg.blanketV=1;SM.save()}
if(!cfg.keycapV&&K.keycap){if(cfg.drawers.indexOf('keycap')<0)cfg.drawers.push('keycap');cfg.keycapV=1;SM.save()}
if(!cfg.matV&&K.mat){if(cfg.drawers.indexOf('mat')<0)cfg.drawers.push('mat');cfg.matV=1;SM.save()}
/* 새 카테고리 만들기: 같은 이름이 있으면 그걸 쓰고, 없으면 서랍과 구슬까지 생성 */
var bare=function(s){return String(s).replace(/[\s·]/g,'').toLowerCase()};
SM.findKind=function(n){var all=Object.keys(K).filter(function(k){return bare(K[k].n)===bare(n)});return all.filter(function(k){return !K[k].hidden})[0]||all[0]};
var PRESET={beauty:['s',2000,6000,'box','cosmetic'],wear:['l',5000,13000,'soft','clothes'],digital:['m',7000,18000,'box','digital'],phone:['m',3000,9000,'stand','acryl'],jewel:['s',1200,4000,'small','key'],table:['m',2000,6000,'pen','pen'],etc:['m',2000,6000,'box','pouch']};
SM.makeKind=function(n,type){var k=SM.findKind(n);
  if(!k){var p=PRESET[type]||PRESET.etc,c={k:'c_'+SM.uid(),n:n,g:'생활 잡화',bead:'',size:p[0],cost:p[1],price:p[2],shape:p[3],art:p[4]};k=c.k;S().kindsCustom.push(c);addKind(k,[c.n,c.g,c.bead,c.size,c.cost,c.price,c.shape,c.art])}
  delete K[k].hidden;if(cfg.drawers.indexOf(k)<0)cfg.drawers.push(k);if(SM.kindBead)SM.kindBead(k);SM.save();return k};
SM.drawerKinds=function(){return SM.byName(cfg.drawers.filter(function(k){return K[k]}))};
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
  r.items.forEach(function(x){if(x.char||x.open)return;var p=SM.prod(x.pid)||{},w=SM.workOf(p),pool=(P.likes||[]).filter(function(c){return workOfCh(c)===w});
    if(P.must&&P.must.kind===p.kind&&workOfCh(P.must.char)===w)x.char=P.must.char;else x.char=pool.length?pool[i++%pool.length]:SIM.pick(chOf(w).length?chOf(w):['']);});return r};
SM.matchText=function(o){var P=o.prefs||{};return (P.likes||[]).length?P.likes.join(', '):'손님 지정 없음 · 사장님 마음대로'};

/* 요청 확인: 캐릭터가 아니라 '그 장르의 그 카테고리 상품'이 있는지 봄 */
SM.genericHave=function(ch,kind){var w=workOfCh(ch);return S().products.filter(function(p){return (p.char?p.char===ch:SM.workOf(p)===w)&&(!kind||p.kind===kind)})};

/* ---------- 상품 등록: 캐릭터 대신 장르 ---------- */
var f=$('#regForm');f.work.required=true;f.char.closest('label').hidden=true;f.char.value='';
f.addEventListener('submit',function(){f.char.value=''},true);
f.kind.addEventListener('change',function(){var pre=f.dataset.keep||'';if(!f.name.value||f.name.value===pre||f.dataset.auto===f.name.value){f.name.value=pre+SM.kindName(f.kind.value);f.dataset.auto=f.name.value}});

/* ---------- 카테고리·서랍 관리 ---------- */
var box=document.createElement('section');box.className='box kinds-box';$('#regForm').after(box);
function kindsUI(){var on=SM.drawerKinds(),off=SM.byName(Object.keys(K).filter(function(k){return on.indexOf(k)<0&&!K[k].hidden}));
  box.innerHTML='<div class="sect-h"><h3>카테고리 · 포장 서랍</h3><span class="mut sm">'+on.length+'개 · 가나다순으로 포장대 뒤 선반에 놓여요</span></div>'+
  '<div class="kchips">'+on.map(function(k,i){return '<span class="kchip"><i class="dot" style="background:'+((SM.bead(K[k].bead)||{}).color||'#ccc')+'"></i>'+esc(K[k].n)+'<button data-koff="'+k+'" aria-label="'+esc(K[k].n)+' 서랍 빼기">×</button></span>'}).join('')+'</div>'+
  (off.length?'<p class="mut sm">서랍에 없는 카테고리: '+off.map(function(k){return '<button class="x" data-kon="'+k+'">+ '+esc(K[k].n)+'</button>'}).join(' ')+'</p>':'')+
  '<form class="kform" autocomplete="off"><input name="n" placeholder="새 카테고리 이름 (예: 키캡)" required><input type="hidden" name="g" value="생활 잡화"><input type="hidden" name="bead" value=""><select name="size">'+Object.keys(SM.SIZES).map(function(s){return '<option value="'+s+'">'+SM.SIZES[s].n+'</option>'}).join('')+'</select>'+
  '<input name="cost" type="number" min="0" step="100" placeholder="원가"><input name="price" type="number" min="0" step="100" placeholder="판매가"><button class="btn sub sm">카테고리 추가</button></form>'}
box.addEventListener('click',function(e){var t=e.target,d=cfg.drawers;if(t.dataset.koff){d.splice(d.indexOf(t.dataset.koff),1)}else if(t.dataset.kon){d.push(t.dataset.kon)}else return;SM.save();kindsUI()});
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
  var note=o?'<div class="note-card"><div class="nc-h"><span>#'+esc(String(o.id).slice(-5).toUpperCase())+'</span><span>'+esc(o.customer)+'</span></div><p class="nc-l">'+o.lines.map(function(l){return esc(l.name)+' '+l.count+'개'}).join(' + ')+'</p><p class="nc-f">♡ '+esc(SM.matchText(o))+'</p>'+(SM.favColor(o)?'<p class="nc-l">좋아하는 색: '+SIM.COLN[SM.favColor(o)]+'</p>':'')+'</div>':'';
  top.innerHTML=note+'<details class="bead-board"'+(matchMedia('(max-width:760px)').matches?'':' open')+'><summary>구슬 안내판 · 구슬 하나 = 카테고리 하나</summary><ul>'+SM.liveBeads().map(function(b,i){return '<li><i class="bb-b sh-'+(b.shape||SH[i%SH.length])+'" style="--c:'+b.color+'"></i><div><b>'+esc(b.name)+'</b><small>'+esc(b.kind?'':(by[b.id]||[]).join(' · '))+'</small></div></li>'}).join('')+'</ul></details>'}
var _d=SM.views.draw;SM.views.draw=function(){_d.apply(this,arguments);render()};
$('#drawOrder').addEventListener('change',render);
})();

/* ---------- 카테고리마다 구슬 하나: 구슬 = 서랍 = 카테고리 (안내판처럼) ---------- */
(function(){
var SM=window.SM,S=function(){return SM.S},cfg=S().cfg,K=SIM.KINDS;
var SHP=['star','round','flower','heart','drop','cube'],PR={s:10,m:6,l:3,xl:1.5},CM={s:0,m:0,l:2,xl:1};
function hsl(h,s,l){s/=100;l/=100;var k=function(n){return (n+h/30)%12},a=s*Math.min(l,1-l),f=function(n){return Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
var rgb=function(h){var n=parseInt(String(h).slice(1),16)||0;return [n>>16,n>>8&255,n&255]};
var far=function(a,b){var x=rgb(a),y=rgb(b);return Math.sqrt(2*Math.pow(x[0]-y[0],2)+4*Math.pow(x[1]-y[1],2)+3*Math.pow(x[2]-y[2],2))};
var nearest=function(c,used){return used.reduce(function(m,u){return Math.min(m,far(c,u))},1e9)};
function freshColor(used){var best='#f4a3c0',d=-1;[[70,72],[62,56],[80,84],[42,64]].forEach(function(t){for(var h=0;h<360;h+=5){var c=hsl(h,t[0],t[1]),x=nearest(c,used);if(x>d){d=x;best=c}}});return best}
var colorsOf=function(){return S().beads.filter(function(b){return !b.legacy}).map(function(b){return b.color})};
SM.kindBead=function(k,i){var id='k_'+k,b=SM.bead(id);if(b)return b;var Kk=K[k]||{n:k,size:'m'},n=S().beads.filter(function(x){return !x.legacy}).length,q=(SM.SIZES[Kk.size]||{q:[1,2]}).q;
  b={id:id,name:Kk.n,color:freshColor(colorsOf()),shape:SHP[n%SHP.length],cat:Kk.n,kind:k,prob:PR[Kk.size]||5,cMin:0,cMax:CM[Kk.size]||0,min:q[0],max:q[1]};S().beads.push(b);Kk.bead=id;return b};
if(!cfg.beadKind){
  S().beads.forEach(function(b){b.legacy=1;b.prob=0;if(!/예전/.test(b.name))b.name+=' (예전 구슬)'});
  var ks=SM.drawerKinds().slice();S().products.forEach(function(p){if(ks.indexOf(p.kind)<0)ks.push(p.kind)});
  ks.forEach(function(k){SM.kindBead(k)});S().products.forEach(function(p){p.bead='k_'+p.kind});
  var legacy=S().beads.filter(function(b){return b.legacy}),fresh=S().beads.filter(function(b){return !b.legacy});S().beads=fresh.concat(legacy);
  cfg.beadKind=1;SM.save()}
else S().beads.forEach(function(b){if(b.kind&&K[b.kind])K[b.kind].bead=b.id});
/* 카테고리 이름을 바꾸면 이미 만들어 둔 구슬 이름도 따라감 (직접 고친 이름은 그대로) */
S().beads.forEach(function(b){if(b.kind&&!b.legacy&&K[b.kind]&&b.name===b.cat&&b.name!==K[b.kind].n){b.name=b.cat=K[b.kind].n;SM.save()}});
['necklace','ring','bracelet','spoon','plate','blanket','keycap','mat'].forEach(function(k){if(K[k]&&!SM.bead('k_'+k)){SM.kindBead(k);SM.save()}});
/* 이미 겹치거나 너무 비슷한 구슬 색은 한 번 다시 칠함 */
if(!cfg.colorV){var used=[];S().beads.filter(function(b){return !b.legacy}).forEach(function(b){if(nearest(b.color,used)<40)b.color=freshColor(used);used.push(b.color)});cfg.colorV=1;SM.save()}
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


/* 상품 등록은 이름·작품·카테고리·원가·재고만: 나머지는 카테고리에서 자동 */
(function(){var SM=window.SM,f=SM.$('#regForm'),K=SIM.KINDS;
f.addEventListener('submit',function(){var k=K[f.kind.value]||{},q=(SM.SIZES[k.size]||{q:[1,2]}).q,b=SM.bead('k_'+f.kind.value);
  if(b)f.bead.value=b.id;if(k.size&&f.size.querySelector('option[value="'+k.size+'"]'))f.size.value=k.size;f.qMin.value=q[0];f.qMax.value=q[1];f.price.value=0},true);
f.stock.defaultValue=f.stock.value=5;/* 재고 기본 5개, 등록하고 나면 다시 5 */
/* 재고 칸을 누르면 비워서 바로 적게 하고, 안 적고 나가면 원래 값으로 */
f.addEventListener('focusin',function(e){var t=e.target;if(t.name!=='stock'&&t.dataset.mq==null)return;t.dataset.was=t.value;t.value='';delete t.dataset.typed});
f.addEventListener('input',function(e){if(e.target.dataset.was!=null)e.target.dataset.typed=1});
f.addEventListener('focusout',function(e){var t=e.target,was=t.dataset.was;if(was==null)return;delete t.dataset.was;if(t.value!=='')return;t.value=was;if(t.dataset.typed)t.dispatchEvent(new Event('input',{bubbles:true}))});
/* 처음 시작: 가진 돈 100만 원 (한 번만) */
var S=SM.S;if(!S.cfg.cash1m){S.cfg.capital=1000000;S.ledger=[{id:SM.uid(),at:Date.now(),type:'capital',amt:1000000,memo:'초기 자본금'}];S.cfg.cash1m=1;SM.save()}
})();

/* 상품명을 읽고 카테고리 자동 선택. 품목마다 카테고리 하나: 없는 품목이면 등록할 때 카테고리를 새로 만듦.
   뒤에 나오는 말, 같으면 긴 말이 우선 (예: '시사 미니 파우치' → 파우치) */
(function(){var SM=window.SM,f=SM.$('#regForm'),K=SIM.KINDS,norm=function(s){return String(s).replace(/[\s·]/g,'').toLowerCase()};
/* 낱말 → 이미 있는 카테고리 */
var ALIAS={키링:'key',봉제키링:'plushkey',인형키링:'plushkey',인형:'plush',머그:'cup',컵:'cup',볼펜:'pen',펜:'pen',떡메:'memo',메모:'memo',마테:'tape',씰:'sticker',스티커:'sticker',뱃지:'badge',배지:'badge',스탠드:'acryl',머리핀:'clip',집게핀:'clip',실핀:'clip',머리삔:'clip',머리핀:'clip',똑딱핀:'clip',헤어삔:'clip',머리띠:'hairband',토트:'tote',슬리퍼:'slipper',실내화:'slipper',수납함:'box',무드램프:'lamp',
  잠옷:'pajama',파자마:'pajama',목걸이:'necklace',반지:'ring',팔찌:'bracelet',수저:'spoon',그릇:'plate',담요:'blanket',블랭킷:'blanket',블랑켓:'blanket',키캡:'keycap',발매트:'mat',욕실매트:'mat',현관매트:'mat',규조토매트:'mat',
  핸드폰케이스:'phonecase',휴대폰케이스:'phonecase',스마트폰케이스:'phonecase',폰케이스:'phonecase',케이스:'phonecase'};
/* 낱말 → 품목 이름 (카테고리가 없으면 만듦). '낱말=이름'은 같은 품목의 다른 말 */
var SPEC={};
function spec(type,words){words.split(' ').forEach(function(w){var p=w.split('='),n=(p[1]||p[0]).replace(/_/g,' ');SPEC[p[0]]={n:n,type:type}})}
spec('beauty','립스틱 립틴트=틴트 틴트 립밤 립글로스 글로스=립글로스 립오일 립라이너 립펜슬=립라이너 립마스크 파운데이션 파데=파운데이션 쿠션팩트 에어쿠션=쿠션팩트 커버쿠션=쿠션팩트 파우더 컨실러 프라이머 선크림 선스틱 선쿠션 비비크림 톤업크림 블러셔 치크=블러셔 쉐딩 섀도우=아이섀도 섀도=아이섀도 쉐도우=아이섀도 아이라이너 펜라이너=아이라이너 아이펜슬=아이라이너 마스카라 아이브로우 아이브로우펜슬=아이브로우 눈썹펜슬=아이브로우 속눈썹 뷰러');
spec('beauty','스킨 토너 토너패드 로션 에센스 세럼 앰플 수분크림 영양크림 보습크림 재생크림 아이크림 핸드크림 풋크림 바디크림 바디로션 바디워시 바디미스트 미스트 마스크팩 수면팩 아이패치 클렌징 클렌저=클렌징 폼클렌징 리무버 화장솜 퍼프 메이크업브러시 메이크업브러쉬=메이크업브러시 매니큐어 네일팁 네일스티커 향수 퍼퓸=향수 샴푸 린스 트리트먼트 헤어오일 헤어에센스 헤어왁스 페이스오일');
spec('wear','티셔츠 반팔=티셔츠 긴팔=티셔츠 셔츠 블라우스 후드티 후드=후드티 후드집업 맨투맨 스웨트=맨투맨 니트 가디건 자켓 재킷=자켓 점퍼 패딩 조끼 롱코트=코트 바지 팬츠=바지 레깅스 치마 스커트=치마 드레스 미니원피스=원피스 잠옷 파자마=잠옷 수영복 속옷 양말');
spec('digital','디지털카메라=카메라 카메라 디카=카메라 이어폰 헤드폰 헤드셋=헤드폰 에어팟 스피커 충전기 보조배터리 케이블 선풍기 가습기 마우스 키보드 게임기 스마트워치 usb=USB');
spec('phone','에어팟케이스=에어팟_케이스 버즈케이스=버즈_케이스');
spec('table','숟가락 젓가락 포크 접시');
spec('jewel','귀걸이 귀찌 발찌 브로치');
/* 품목을 알 수 없는 큰 묶음 말: 다른 말이 하나도 없을 때만 */
var WIDE={화장품:'beauty',코스메틱:'beauty',의류:'wear',옷:'wear',전자기기:'digital',악세사리:'jewel',액세서리:'jewel',악세서리:'jewel',식기:'table'};
var WIDENAME={코스메틱:'화장품',옷:'의류',액세서리:'악세사리',악세서리:'악세사리'};
var STOP={세트:1,랜덤:1,한정:1,한정판:1,신상:1,정품:1,미니:1,대형:1,소형:1,중형:1,분홍:1,핑크:1,파랑:1,노랑:1,초록:1,보라:1,하양:1,화이트:1,블랙:1,검정:1,빨강:1,버전:1,시리즈:1,굿즈:1,상품:1,캐릭터:1,디자인:1,ver:1};
/* 이름에서 작품·캐릭터·괄호·수량을 뺀 낱말들 */
function words(name){var drop=Object.keys(SIM.CH).concat(SIM.WORKS.map(function(x){return x.w}).filter(function(w){return w!=='원피스'||f.work.value.trim()===w}),[f.work.value.trim()],Object.keys(WAL)).filter(function(x){return x.length>2}).sort(function(a,b){return b.length-a.length});
  var s=String(name).replace(/\([^)]*\)|\[[^\]]*\]/g,' ');s=s.split(/\s+/).filter(function(x){return !(x.length<3&&SIM.CH[x])}).join(' ');drop.forEach(function(d){s=s.split(d).join(' ')});
  return s.split(/[\s·,\/+&_-]+/).filter(function(w){return w&&!/^\d+[가-힣a-z]{0,2}$/i.test(w)})}
function classify(name,guess){var t=norm(name),best=null;
  if(t.indexOf('랜덤')>-1&&K.randombox)return {k:'randombox'};/* '랜덤 뱃지'처럼 랜덤이면 품목과 상관없이 랜덤박스 */
  function test(word,hit){var w=norm(word),i=t.lastIndexOf(w);if(!w||i<0)return;var end=i+w.length;if(!best||end>best.end||(end===best.end&&w.length>best.len))best={hit:hit,word:word,end:end,len:w.length}}
  Object.keys(ALIAS).forEach(function(a){if(K[ALIAS[a]])test(a,{k:ALIAS[a]})});
  Object.keys(SPEC).forEach(function(a){test(a,SPEC[a])});
  Object.keys(K).forEach(function(k){if(!K[k].hidden&&!WIDE[K[k].n])test(K[k].n,{k:k})});
  var ws=words(name);
  if(best&&best.word==='케이스'){var at=ws.length-1;while(at>=0&&ws[at].indexOf('케이스')<0)at--;var prev=at>=0&&ws[at]==='케이스'?ws[at-1]:'';
    if(prev&&!/폰$|^아이폰|^갤럭시|젤리|하드|투명|실리콘|^미니$/.test(prev))best={hit:{n:prev+' 케이스',type:'phone'}}}
  if(!best)Object.keys(WIDE).forEach(function(a){if(a==='옷'?ws.indexOf(a)>-1:true)test(a,{n:WIDENAME[a]||a,type:WIDE[a]})});
  if(best){var h=best.hit;if(h.k)return {k:h.k};var had=SM.findKind(h.n);return had&&!K[had].hidden?{k:had}:{n:h.n,type:h.type}}
  if(!guess)return null;
  /* 처음 보는 품목: 마지막 낱말이 품목 이름 */
  var last=ws[ws.length-1];if(last==='세트'&&ws.length>1)return {n:ws[ws.length-2]+' 세트',type:'etc'};
  while(ws.length&&STOP[ws[ws.length-1]])ws.pop();last=ws[ws.length-1];
  return last&&last.length>1&&/[가-힣a-z]/i.test(last)?{n:last,type:'etc'}:null}

/* 이름에 캐릭터가 있으면 그 캐릭터 상품으로 저장 (다른 캐릭터로 바뀌어 나오지 않게), 작품 칸이 비었으면 채움 */
/* 작품을 부르는 다른 이름 */
var WAL={'먼작귀':'치이카와','먼가작고귀여운녀석':'치이카와','먼가작고귀여운것':'치이카와','chiikawa':'치이카와','ちいかわ':'치이카와',"귀칼":"귀멸의 칼날","주술":"주술회전","스파패":"스파이 패밀리","포켓몬스터":"포켓몬","짱구는못말려":"짱구","크레용신짱":"짱구","지브리":"스튜디오 지브리","동숲":"동물의 숲","코난":"명탐정 코난"};
SM.workName=function(w){return WAL[norm(w)]||String(w).trim()};
/* 이름에 적힌 작품: 다른 이름은 붙여 써도, 작품 이름은 따로 떨어진 낱말일 때만 */
function workIn(name){var t=norm(name),a=Object.keys(WAL).filter(function(x){return t.indexOf(x)>-1})[0];if(a)return WAL[a];
  var s=' '+String(name).replace(/[()\[\],\/·]+/g,' ').replace(/\s+/g,' ')+' ';return SIM.WORKS.map(function(x){return x.w}).filter(function(w){return w!=='원피스'&&s.indexOf(' '+w+' ')>-1}).sort(function(a,b){return b.length-a.length})[0]||''}
/* 이름 속 캐릭터. 작품을 알면 그 작품에서만 찾고, 한 글자 이름(킹 등)은 따로 떨어진 낱말일 때만 */
/* 줄여 부르는 이름 → 원래 이름 */
var CAL={"키티":"헬로키티","멜로디":"마이멜로디","마멜":"마이멜로디","시나모":"시나모롤","폼폼":"폼폼푸린","푸린푸린":"폼폼푸린","한교":"한교동","배드바츠":"배드바츠마루","케로피":"케로케로케로피","트윈스타":"리틀트윈스타","하치":"하치와레","찌이카와":"치이카와","흰둥":"흰둥이","도널드":"도널드 덕","미키":"미키 마우스","미니마우스":"미니 마우스","미키마우스":"미키 마우스","푸우":"곰돌이 푸","춘식":"춘식이","코리락":"코리락쿠마","잔망 루피":"잔망루피","루피 잔망":"잔망루피","피카츄우":"피카츄","잠만":"잠만보","고라":"고라파덕"};
var real=function(c){return SIM.CH[c]?c:CAL[c]};
/* 두 글자 이하는 '유리컵', '무지개'처럼 다른 낱말에 섞이므로 따로 적었을 때만. 아래 이름들은 붙여 써도 알아봄 */
var GLUE={'짱구':1,'커비':1,'푸린':1,'키티':1,'하치':1,'뿌까':1};
/* 이름에 적힌 그대로의 캐릭터 글자 */
function charText(name,w){var t=norm(name),ws=String(name).split(/[\s()\[\],\/·]+/);return Object.keys(SIM.CH).concat(Object.keys(CAL)).filter(function(c){var r=real(c);if(!r||(w&&SIM.CH[r].work!==w))return false;return c.length<3&&!GLUE[c]?ws.indexOf(c)>-1||ws.indexOf(c+'의')>-1:t.indexOf(norm(c))>-1}).sort(function(a,b){return norm(b).length-norm(a).length})[0]||''}
function charOf(name,w){var c=charText(name,w);return c?real(c):''}
function charIn(name){var w=SM.workName(f.work.value);return charOf(name,w&&f.dataset.autoWork!==f.work.value.trim()?w:workIn(name))}
f.work.addEventListener('change',function(){f.work.value=SM.workName(f.work.value)});
/* 이름 맨 앞의 캐릭터 이름('모몽가 아크릴 키링' → '모몽가 '). '먼작귀 모몽가 …'처럼 작품 뒤에 와도 거기까지 */
SM.charText=function(name){var c=charIn(name);return c?charText(name,SIM.CH[c].work):''};
SM.headChar=function(name){name=String(name).trim();var x=charIn(name),c=x?SM.charText(name):'',i=c?name.indexOf(c):-1;return i===0||(i>0&&norm(SM.workName(name.slice(0,i)))===norm(SIM.CH[x].work))?name.slice(0,i+c.length)+' ':''};
/* 바로 직전에 등록한 캐릭터 이름을 상품명 앞에 미리 넣음 */
SM.keepChar=function(){var h=SM.S.cfg.lastHead;if(!h||f.name.value.trim())return;f.name.value=h;f.dataset.keep=h;f.name.dispatchEvent(new Event('input',{bubbles:true}))};
SM.charIn=charIn;SM.workIn=workIn;SM.classify=classify;
var note=document.createElement('p');note.className='mut sm new-kind';note.hidden=true;SM.$('#multi').before(note);note.style.gridColumn='1/-1';
var pending=null,manual=false;
function setPending(x){pending=x;note.hidden=!x;note.textContent=x?"등록하면 새 카테고리 '"+x.n+"'이(가) 만들어져요. 원하지 않으면 카테고리를 직접 골라 주세요.":''}
f.name.addEventListener('input',function(){if(!f.name.value.trim()){manual=false;setPending(null);delete f.dataset.keep;return}
  if(!f.work.value.trim()||f.dataset.autoWork===f.work.value.trim()){var c=charIn(f.name.value),w=workIn(f.name.value)||(c?SIM.CH[c].work:'');if(w||f.dataset.autoWork&&f.dataset.heldWork!==f.work.value.trim()){f.work.value=w;f.dataset.autoWork=w}}
  var r=classify(f.name.value,!manual);if(r&&r.k){f.kind.value=r.k;setPending(null)}else setPending(r&&r.n?r:null)});
f.kind.addEventListener('change',function(){manual=true;setPending(null)});
/* 품목 이름으로 적은 카테고리를 고름. 아는 품목이 아니면 '' (그때는 장르로 봄) */
SM.setKindText=function(t){t=String(t).trim();var k=SM.findKind(t),r=k&&!K[k].hidden?{k:k}:classify(t,false);if(!r||!r.k)return '';
  f.kind.value=r.k;f.kind.dispatchEvent(new Event('change',{bubbles:true}));manual=true;setPending(null);return K[r.k].n};
/* 이미 아는 장르 이름인지 */
SM.isWork=function(t){var w=norm(SM.workName(t));return SIM.WORKS.some(function(x){return norm(x.w)===w})||SM.S.products.some(function(p){return p.work&&norm(p.work)===w})};
function addOption(sel,v,text){if(!sel.querySelector('option[value="'+v+'"]')){var o=document.createElement('option');o.value=v;o.textContent=text;sel.appendChild(o)}}
/* 다른 등록 처리보다 먼저: 새 품목이면 카테고리를 만들고 고름 */
document.addEventListener('submit',function(e){if(e.target!==f)return;
  if(pending&&SM.regTotal()<=SM.cash()){var k=SM.makeKind(pending.n,pending.type),b=SM.bead('k_'+k);addOption(f.kind,k,K[k].n);if(b)addOption(f.bead,b.id,b.name);f.kind.value=k;SM.toast(K[k].n+' 카테고리를 새로 만들었어요.')}
  if(pending&&f.kind.value===SM.findKind(pending.n)){setPending(null)}manual=false},true);
f.addEventListener('submit',function(){f.work.value=SM.workName(f.work.value);f.char.value=charIn(f.name.value)},true);
/* 이미 등록한 상품 중 '먼작귀'나 한 글자 이름 때문에 다른 작품으로 잡힌 것을 바로잡음 (한 번만) */
(function(){var S=SM.S;if(S.cfg.workV)return;S.products.forEach(function(p){var w=workIn(p.name),al=Object.keys(WAL).some(function(a){return norm(p.name).indexOf(a)>-1});
    if(al||WAL[norm(p.work||'')]){p.work='치이카와';p.char=charOf(p.name,'치이카와')}
    else if(p.char&&p.char.length<2&&charOf(p.name,'')!==p.char){if(p.work===(SIM.CH[p.char]||{}).work)p.work=w;p.char=charOf(p.name,w);if(!p.work&&p.char)p.work=SIM.CH[p.char].work}});S.cfg.workV=1;SM.save()})();

/* 새로 추가한 캐릭터: 이미 등록한 상품도 이름에 있으면 채움 (한 번만) */
(function(){var S=SM.S,NEWCH=['카니','아노코','데카츠요','갑옷씨','오데','풍뎅이','고블린'];if(S.cfg.kaniV)return;S.products.forEach(function(p){if(!p.char&&String(p.name).split(/[\s()]+/).some(function(x){return NEWCH.indexOf(x)>-1})){p.char=String(p.name).split(/[\s()]+/).filter(function(x){return NEWCH.indexOf(x)>-1})[0];if(!p.work||p.work==='기타')p.work='치이카와'}});S.cfg.kaniV=1;SM.save()})();
/* 새로 알아듣게 된 캐릭터: 캐릭터가 비어 있는 상품을 채움 (한 번만) */
(function(){var S=SM.S;if(S.cfg.chV2)return;S.products.forEach(function(p){if(p.char)return;var own=p.work&&p.work!=='기타'?p.work:'',w=own||workIn(p.name),c=charOf(p.name,w);if(c){p.char=c;if(!own)p.work=SIM.CH[c].work}});S.cfg.chV2=1;SM.save()})();
SM.keepChar();
/* 묶음 카테고리를 품목별로 나눔 (한 번만): 이미 등록한 상품도 이름대로 옮김 */
(function(){var S=SM.S,cfg=S.cfg;if(cfg.splitV)return;
  ['necklace','ring','spoon'].forEach(function(k){if(cfg.drawers.indexOf(k)<0)cfg.drawers.push(k);SM.kindBead(k)});
  [['k_bracelet','팔찌'],['k_plate','그릇'],['k_phonecase','핸드폰 케이스']].forEach(function(x){var b=SM.bead(x[0]);if(b)b.name=b.cat=x[1]});
  S.products.forEach(function(p){if(p.name==='케이스'||p.name==='휴대폰 케이스')p.name='핸드폰 케이스';
    var r=classify(p.name,false);if(!r)return;var k=r.k||(r.n&&SM.makeKind(r.n,r.type));if(!k||k===p.kind)return;
    /* 묶여 있던 카테고리의 상품, 또는 따로 생긴 품목만 옮김 */
    if(['bracelet','plate','cosmetic','clothes','digital','phonecase'].indexOf(p.kind)<0&&!r.n)return;
    p.kind=k;p.bead='k_'+k;p.size=K[k].size;SM.kindBead(k)});
  cfg.splitV=1;SM.save()})();
/* '머리삔'을 못 알아보던 때 다른 카테고리로 등록된 상품은 한 번 옮김 */
(function(){var S=SM.S;if(S.cfg.pinV||!K.clip)return;S.products.forEach(function(p){var r=classify(p.name,false);if(r&&r.k==='clip'&&p.kind!=='clip'&&/삔/.test(p.name)){p.kind='clip';p.bead='k_clip';p.size=K.clip.size;SM.kindBead('clip')}});S.cfg.pinV=1;SM.save()})();
/* 이미 등록한 '랜덤 ○○' 상품은 한 번 랜덤박스로 옮김 */
(function(){var S=SM.S;if(S.cfg.randomV||!K.randombox)return;S.products.forEach(function(p){if(p.kind!=='randombox'&&norm(p.name).indexOf('랜덤')>-1){
  if(S.cfg.drawers.indexOf('randombox')<0)S.cfg.drawers.push('randombox');SM.kindBead('randombox');p.kind='randombox';p.bead='k_randombox';p.size=K.randombox.size}});S.cfg.randomV=1;SM.save()})();
/* 상품이 없는 큰 묶음 카테고리는 서랍과 목록에서 뺌 */
(function(){var S=SM.S;['cosmetic','clothes','digital'].forEach(function(k){if(!K[k]||S.products.some(function(p){return p.kind===k}))return;
  K[k].hidden=1;var i=S.cfg.drawers.indexOf(k);if(i>-1)S.cfg.drawers.splice(i,1);S.beads=S.beads.filter(function(b){return b.id!=='k_'+k});SM.save()})})();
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

/* ---------- 돈을 차감하기 전에 등록한 재고를 한 번만 정산 ---------- */
/* 기본 예시 상품이 모두 정리된 뒤(game.js 다음)에 돌아야 해요 */
document.addEventListener('DOMContentLoaded',function(){
var SM=window.SM,S=SM.S;if(S.cfg.backpayV)return;
/* 상품별로 이미 낸 매입비 ('이름 N개 매입' 기록) */
var paid={};S.ledger.forEach(function(t){var m=t.type==='purchase'&&/^(.*) \d+개 매입/.exec(t.memo);if(m)paid[m[1]]=(paid[m[1]]||0)-t.amt});
var due=0;S.products.forEach(function(p){var cost=Math.round((+p.cost||0)*(+p.stock||0)),had=Math.min(cost,paid[p.name]||0);if(had>0)paid[p.name]-=had;due+=cost-had});
if(due>0)SM.tx('purchase',-due,'기존 재고 매입비 정산');
S.cfg.backpayV=1;SM.save();
if(due>0)setTimeout(function(){SM.go(SM.cur,SM.opt);SM.toast('기존 재고 매입비 '+SM.won(due)+'을 차감했어요.')},1200);
});
