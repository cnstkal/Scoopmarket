/* 주문 요청 다양화: 상황·테마·세부 요청·말투 조각을 섞어 겹치지 않는 요청을 만듦 */
(function(){
'use strict';
var SIM=window.SIM,base=SIM.makeOrder,RK='scoopmarket-rq';
var rnd=function(){var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296},ch=function(p){return rnd()<p},rint=function(a,b){return a+Math.floor(rnd()*(b-a+1))};
var mem=JSON.parse(localStorage.getItem(RK)||'{"t":[],"f":[]}');
/* 최근에 쓴 조각은 피해서 고름 */
function fresh(list){var c=list.filter(function(x){return mem.f.indexOf(x.t||x)<0});var x=(c.length?c:list)[Math.floor(rnd()*(c.length?c:list).length)];mem.f.push(x.t||x);if(mem.f.length>120)mem.f.shift();return x}
var who=['동생','언니','친구','조카','딸','아들','남자친구','여자친구','직장 동료','룸메이트','반 친구','후배','엄마','사촌 동생'];
var OCC=[{t:'{w} 생일 선물로 드릴 거예요.',g:1},{t:'{w}랑 나눠 가지려고 주문해요.',share:1},{t:'시험 끝난 기념으로 저한테 주는 선물이에요.'},{t:'월급날이라 기분 좀 냈어요.'},{t:'요즘 일이 너무 힘들어서 힐링용으로 사요.'},{t:'새 학기 준비물 겸 주문해요.',k:['pen','note','memo','pencilcase']},{t:'크리스마스 선물로 쓸 거예요.',g:1},{t:'{w} 졸업 선물이에요.',g:1},{t:'이사 기념으로 집 꾸미려고요.',k:['mirror','box','lamp','cup']},{t:'다이어트 성공 기념 보상이에요.'},{t:'오늘 기분이 꿀꿀해서 질렀어요.'},{t:'{w}가 아파서 기운 내라고 보내려고요.',g:1},{t:'처음 주문해 봐요. 설레요.'},{t:'인스타에서 보고 궁금해서 주문했어요.'},{t:'회사 책상 꾸미려고요.',k:['memo','tape','acryl','lamp','pen']},{t:'기숙사 들어가기 전에 챙기려고요.',small:1},{t:'{w} 입학 축하 선물이에요.',g:1},{t:'여행 가기 전에 가방에 달 걸 찾고 있어요.',k:['key','strap','badge']},{t:'굿즈 교환 모임에 들고 가려고요.',share:1},{t:'어버이날 선물로 실용적인 걸 찾고 있어요.',g:1,k:['cup','tumbler','pouch','plate']},{t:'퇴사 기념으로 저한테 상 주는 거예요.'},{t:'수능 끝난 {w}한테 보낼 거예요.',g:1},{t:'비 오는 날이라 우울해서 주문해요.'},{t:'첫 월급 받은 기념이에요.'},{t:'반려동물 사진 옆에 둘 소품이 필요해요.',k:['acryl','figure','lamp']}];
var THEME=[{t:'책상 꾸미기 좋은 걸로 부탁드려요.',tag:'책상 꾸미기',k:['memo','tape','acryl','lamp']},{t:'가방에 달 수 있는 게 많으면 좋겠어요.',tag:'가방 꾸미기',k:['key','strap','badge']},{t:'머리 꾸밀 수 있는 소품이 있으면 좋아요.',tag:'헤어 소품',k:['clip','scrunchie','hairband']},{t:'실제로 쓸 수 있는 실용템 위주로 주세요.',tag:'실용템',k:['pouch','pen','cup','tumbler','pencilcase']},{t:'다이어리 꾸미기용 문구가 필요해요.',tag:'다꾸',k:['sticker','tape','memo','note']},{t:'방에 둘 인테리어 소품이면 좋겠어요.',tag:'인테리어',k:['lamp','figure','acryl','box']},{t:'폰 꾸미기 아이템 위주로요.',tag:'폰 꾸미기',k:['grip','strap','sticker']},{t:'파스텔톤으로 맞춰 주시면 너무 좋을 것 같아요.',tag:'파스텔톤'},{t:'모노톤이나 차분한 색 위주로 부탁드려요.',tag:'차분한 색'},{t:'쨍한 색감이 좋아요.',tag:'비비드'},{t:'작고 귀여운 게 여러 개 오면 좋겠어요.',tag:'작은 것 여러 개',small:1},{t:'큰 거 하나 들어 있으면 기분 좋을 것 같아요.',tag:'큰 것 하나',k:['bigplush','bag','plush']},{t:'포토카드 모으는 중이라 들어가면 좋아요.',tag:'포카 수집',k:['pcard','pholder']},{t:'인형 좋아해요. 말랑한 거요.',tag:'인형',k:['plush','bigplush']},{t:'주방에서 쓸 수 있는 거면 좋겠어요.',tag:'주방',k:['cup','plate','tumbler']},{t:'출근할 때 들고 다닐 수 있는 걸로요.',tag:'출근템',k:['tumbler','pouch','tote','wallet']}];
var EXTRA=[{t:'포장 안에 "{m}"라고 쪽지 한 장 넣어 주실 수 있을까요?',msg:1},{t:'선물용이라 가격표는 빼 주세요.',g:1},{t:'같은 상품은 최대한 안 겹치게 부탁드려요.',f:'noDup'},{t:'둘이 나눌 거라 같은 거 두 개씩이면 더 좋아요.',share:1},{t:'기숙사가 좁아서 너무 큰 건 피해 주세요.',avoid:['bigplush','lamp','slipper']},{t:'스티커는 이미 너무 많아서 적게 넣어 주세요.',avoid:['sticker']},{t:'필기구는 집에 많아요.',avoid:['pen']},{t:'모르는 캐릭터 하나쯤 섞여도 재밌을 것 같아요.',f:'explore'},{t:'{d}까지 받을 수 있으면 좋겠어요.',date:1},{t:'완충재 넉넉히 넣어 주세요. 지난번 다른 데서 깨져서 왔어요.'},{t:'가성비 좋게 꽉꽉 채워 주시면 감사하죠.',f:'value'},{t:'구성은 사장님 센스 믿을게요.'},{t:'분홍색 계열이면 더 좋아요.',col:'pink'},{t:'하늘색 계열 좋아해요.',col:'blue'},{t:'노란색 굿즈 모으고 있어요.',col:'yellow'},{t:'보라색 들어가면 행복할 것 같아요.',col:'purple'},{t:'아이가 쓸 거라 날카로운 건 빼 주세요.',avoid:['figure','mirror']},{t:'유리나 깨지는 건 피해 주세요.',avoid:['cup','plate','mirror']}];
var OPEN=['안녕하세요!','사장님 안녕하세요.','처음 인사드려요.','안녕하세요, 또 왔어요.','늦은 시간에 죄송해요.','주문 넣어요!','안녕하세요 :)','저번에 너무 좋아서요.'];
var CLOSE=['잘 부탁드려요!','감사합니다.','기대하고 있을게요.','항상 감사해요.','설레는 마음으로 기다릴게요.','천천히 보내 주셔도 돼요.','좋은 하루 보내세요!','두근두근하네요.','예쁘게 부탁드려요.','감사합니다. 번창하세요!'];
var MSG=['생일 축하해','늘 고마워','힘내자','합격 축하해','우리 오래 보자','수고했어 오늘도','행복하자','사랑해'];
var EMO=['💕','✨','🥹','🙏','💜','🌷','🐰','🎀','🍀','😊'];
function voice(s,v){if(v==='terse')return s.replace(/부탁드려요|주시면 너무 좋을 것 같아요|주시면 감사하죠/g,'부탁').replace(/있을까요\?/g,'가능?').replace(/ 좋겠어요\./g,' 좋아요.');
  if(v==='bubbly')return s.replace(/요\.$/,ch(.5)?'요!!':'요 ㅎㅎ');if(v==='emoji')return s+(ch(.6)?' '+EMO[Math.floor(rnd()*EMO.length)]:'');
  if(v==='otaku')return (ch(.25)?'진짜 ':'')+s.replace(/요\.$/,ch(.5)?'요ㅠㅠ':'요..!');return s}
function norm(s){return s.replace(/[^가-힣a-z0-9]/gi,'')}
function sim(a,b){var A=a.split(/[.!?\n]+/).map(norm).filter(Boolean),B=b.split(/[.!?\n]+/).map(norm).filter(Boolean);if(!A.length||!B.length)return 0;var s=A.filter(function(x){return B.indexOf(x)>-1}).length;return s/Math.max(A.length,B.length)}
function add(arr,x){if(arr.indexOf(x)<0)arr.push(x)}
function enrich(r,c,opts){var P=r.prefs,v=c.voice,terse=v==='terse',head=[],mid=[],tail=[],d=new Date(Date.now()+rint(3,9)*864e5);P.tags=P.tags||[];
  var keep=r.request.split('\n').filter(Boolean);
  if(!terse&&ch(.45))head.push(fresh(OPEN));
  var w=who[Math.floor(rnd()*who.length)];
  if(ch(terse?.2:.45)){var o=fresh(OCC);mid.push(o.t.replace('{w}',w));if(o.g){P.gift=1;add(P.tags,'선물용')}if(o.share){P.f.share=1;add(P.tags,'나눔용')}if(o.small){P.f.smallMany=1;add(P.tags,'작은 것')}(o.k||[]).forEach(function(k){if(P.kinds.length<4)add(P.kinds,k)})}
  if(ch(terse?.2:.4)){var t=fresh(THEME);if(P.color&&/색/.test(t.tag))t=THEME[0];mid.push(t.t);add(P.tags,t.tag);if(t.small)P.f.smallMany=1;(t.k||[]).slice(0,3).forEach(function(k){if(P.kinds.length<4)add(P.kinds,k)})}
  var ne=terse?rint(0,1):rint(0,3);for(var i=0;i<ne;i++){var e=fresh(EXTRA);if((e.col&&P.color)||(e.f&&P.f[e.f])||(e.avoid&&e.avoid.some(function(k){return P.kinds.indexOf(k)>-1})))continue;var s=e.t.replace('{m}',MSG[Math.floor(rnd()*MSG.length)]).replace('{d}',(d.getMonth()+1)+'월 '+d.getDate()+'일');
    if(mid.indexOf(s)>-1)continue;mid.push(s);if(e.f)P.f[e.f]=1;if(e.col){P.color=e.col}(e.avoid||[]).forEach(function(k){add(P.avoid,k)});if(e.g){P.gift=1;add(P.tags,'선물용')}if(e.share){P.f.share=1;add(P.tags,'나눔용')}if(e.date){P.due=d.getTime();add(P.tags,'날짜 요청')}if(e.msg)add(P.tags,'쪽지 요청')}
  P.kinds=P.kinds.filter(function(k){return P.avoid.indexOf(k)<0});
  if(!terse&&ch(.5))tail.push(fresh(CLOSE));
  mid=mid.map(function(s){return voice(s,v)});
  /* 원래 요청 문장과 새 조각을 섞음 (인사는 앞, 마무리는 뒤) */
  var body=keep.concat(mid);for(var j=body.length-1;j>0;j--){if(ch(.35)){var q=Math.floor(rnd()*(j+1)),tmp=body[j];body[j]=body[q];body[q]=tmp}}
  r.request=head.concat(body,tail).join(terse?' ':'\n');return r}
SIM.makeOrder=function(c,products,opts){var best=null,bs=2;
  for(var k=0;k<6;k++){var r=enrich(base(c,products,opts),c,opts),m=0;mem.t.forEach(function(t){m=Math.max(m,sim(r.request,t))});if(m<bs){best=r;bs=m}if(m<.34)break}
  mem.t.push(best.request);if(mem.t.length>150)mem.t.shift();try{localStorage.setItem(RK,JSON.stringify(mem))}catch(e){}return best};
})();

/* ---------- 말투 더하기: 기본 말투(5가지) 위에 손님마다 개성 말투를 덧입힘 ---------- */
(function(){
'use strict';
var SIM=window.SIM,rnd=function(){var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296},ch=function(p){return rnd()<p},pk=function(a){return a[Math.floor(rnd()*a.length)]};
function map(s,pairs){pairs.forEach(function(p){s=s.replace(p[0],p[1])});return s}
var END=function(t){return [[/주세요/g,t.ju],[/주실 수 있을까요\?/g,t.ju2||t.ju],[/해요(?=[.!?~ ㅎㅠ]|$)/g,t.hae],[/좋아요/g,t.joa],[/있어요/g,t.it],[/없어요/g,t.eop],[/이에요/g,t.yi||t.ye],[/예요/g,t.ye],[/같아요/g,t.gat],[/싶어요/g,t.sip],[/돼요/g,t.dwe],[/할게요/g,t.hal],[/감사합니다|감사해요/g,t.gam],[/드려요/g,t.dr]]};
var ST={
 banmal:{n:'반말',f:function(s){return map(s,END({ju:'줘',ju2:'줄 수 있어?',hae:'해',joa:'좋아',it:'있어',eop:'없어',ye:'야',yi:'이야',gat:'같아',sip:'싶어',dwe:'돼',hal:'할게',gam:'고마워',dr:'해'})).replace(/게요/g,'게').replace(/네요/g,'네').replace(/죠/g,'지').replace(/어요/g,'어').replace(/아요/g,'아').replace(/세요/g,'셔')}},
 eumsum:{n:'음슴체',f:function(s){return map(s,END({ju:'주셈',hae:'함',joa:'좋음',it:'있음',eop:'없음',ye:'임',gat:'같음',sip:'싶음',dwe:'됨',hal:'하겠음',gam:'감사함',dr:'드림'}))}},
 army:{n:'다나까',f:function(s){return map(s,END({ju:'주십시오',ju2:'주실 수 있겠습니까?',hae:'합니다',joa:'좋습니다',it:'있습니다',eop:'없습니다',ye:'입니다',gat:'같습니다',sip:'싶습니다',dwe:'됩니다',hal:'하겠습니다',gam:'감사합니다!',dr:'드립니다'}))}},
 sageuk:{n:'사극체',f:function(s){return map(s,END({ju:'주시오',hae:'하오',joa:'좋소',it:'있소',eop:'없소',ye:'이오',gat:'같소',sip:'싶소',dwe:'되오',hal:'하리다',gam:'고맙소',dr:'드리오'}))}},
 gyeong:{n:'경상도',f:function(s){return map(s,END({ju:'주이소',hae:'해예',joa:'좋아예',it:'있어예',eop:'없어예',ye:'라예',gat:'같아예',sip:'싶어예',dwe:'돼예',hal:'할게예',gam:'고맙습니데이',dr:'드려예'})).replace(/진짜|정말/g,'억수로')}},
 jeolla:{n:'전라도',f:function(s){return map(s,END({ju:'주쇼잉',hae:'해부러요',joa:'좋당께요',it:'있당께요',eop:'없어라',ye:'여라',gat:'같어라',sip:'싶어라',dwe:'돼부러요',hal:'할랑께요',gam:'고마워라',dr:'드려라'})).replace(/진짜|정말|너무/g,'겁나')}},
 chung:{n:'충청도',f:function(s){return map(s,END({ju:'주세유',hae:'해유',joa:'좋아유',it:'있어유',eop:'없어유',ye:'여유',gat:'같아유',sip:'싶어유',dwe:'돼유',hal:'할게유',gam:'고마워유',dr:'드려유'}))}},
 cute:{n:'애교체',f:function(s){return s.replace(/요([.!?]|$)/g,'용$1').replace(/니다([.!?]|$)/g,'니당$1')+(ch(.4)?' >_<':'')}},
 nyang:{n:'냥체',f:function(s){return s.replace(/요([.!?]|$)/g,'요냥$1').replace(/다([.!?]|$)/g,'다냥$1')}},
 mz:{n:'줄임말',f:function(s){return s.replace(/진짜|정말/g,'찐').replace(/너무/g,'넘').replace(/감사합니다|감사해요/g,'ㄱㅅㄱㅅ').replace(/좋아요/g,'좋아용').replace(/최고/g,'킹왕짱')+(ch(.5)?' ㅋㅋ':'')}},
 chic:{n:'시크',f:function(s){return s.replace(/[!]+/g,'.').replace(/\s*(ㅎㅎ|ㅠㅠ|ㅋㅋ|[\u{1F300}-\u{1FAFF}\u2728\u2764])+/gu,'').replace(/\.\.+/g,'.')}},
 shy:{n:'수줍음',f:function(s,i){return (!i&&ch(.6)?pk(['저.. ','혹시.. ','그.. ']):'')+s.replace(/[.!]$/,'…')}},
 hurry:{n:'급함',f:function(s){return s.replace(/[.]$/,'!!').replace(/천천히 보내 주셔도 돼요[^\n]*/,'최대한 빨리요!!')}},
 eng:{n:'영어 섞기',f:function(s){return s.replace(/귀여운/g,'cute한').replace(/좋아요/g,'좋아요 so much').replace(/감사합니다|감사해요/g,'Thank you!').replace(/부탁드려요/g,'부탁드려요 please').replace(/최애/g,'my 최애')}},
 ajae:{n:'아재',f:function(s){return s.replace(/좋아요/g,'좋구먼요').replace(/요\.$/,'요 허허.')}},
 posi:{n:'긍정왕',f:function(s){return s+(ch(.35)?pk([' 최고예요!',' 벌써 행복해요!',' 완전 기대돼요!']):'')}},
 humble:{n:'공손 과다',f:function(s,i){return (!i&&ch(.6)?pk(['혹시 괜찮으시다면 ','정말 죄송하지만 ','번거로우시겠지만 ']):'')+s.replace(/감사합니다|감사해요/g,'정말 진심으로 감사드립니다 (_ _)')}},
 robot:{n:'로봇체',f:function(s){return map(s,END({ju:'주길 요망',hae:'함',joa:'선호함',it:'있음',eop:'없음',ye:'임',gat:'같음',sip:'희망함',dwe:'됨',hal:'예정',gam:'감사함',dr:'드림'})).replace(/[!]+/g,'.')}},
 mom:{n:'엄마 말투',f:function(s){return s.replace(/\.$/,'^^').replace(/저한테/g,'우리 애한테')}},
 kao:{n:'이모티콘 문자',f:function(s){return s+(ch(.45)?' '+pk(['(*´▽`*)','(๑•̀ㅂ•́)و✧','(っ´ω`)ﾉ','ʕ•ᴥ•ʔ','(ฅ´ω`ฅ)','(｡•̀ᴗ-)✧']):'')}},
 poet:{n:'감성',f:function(s,i){return (!i&&ch(.5)?pk(['오늘 같은 날엔, ','작은 행복을 기다리며, ']):'')+s.replace(/[!]+/g,'.')}}
};
var KEYS=Object.keys(ST);SIM.STYLES=ST;
function apply(text,c){var st=c&&ST[c.style];if(!st||!text)return text;return text.split('\n').map(function(l,i){return st.f(l,i)}).join('\n')}
var mc=SIM.makeCustomer;SIM.makeCustomer=function(){var c=mc.apply(this,arguments);if(ch(.6)){c.style=pk(KEYS);c.styleName=ST[c.style].n}return c};
var mo=SIM.makeOrder;SIM.makeOrder=function(c){var r=mo.apply(this,arguments);r.request=apply(r.request,c);return r};
var nr=SIM.noticeReply;SIM.noticeReply=function(c){var r=nr.apply(this,arguments);r.text=apply(r.text,c);return r};
var rv=SIM.review;SIM.review=function(o,c){var r=rv.apply(this,arguments);if(r&&r.text)r.text=apply(r.text,c);return r};
})();
