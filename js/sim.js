/* 스쿱마켓 손님 시뮬레이션: 작품·캐릭터·굿즈 종류, 손님 생성, 요청서, 후기 */
(function(){
'use strict';
function rnd(){var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
var pick=function(a){return a[Math.floor(rnd()*a.length)]};
var chance=function(p){return rnd()<p};
var rint=function(a,b){return a+Math.floor(rnd()*(b-a+1))};
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function sample(a,n){return shuffle(a).slice(0,n)}

/* 작품과 캐릭터 (이름만 씀, 그림은 운영자가 올린 사진 또는 종류별 아이콘) */
var WORKS=[
  {w:'산리오',ch:[['쿠로미','purple'],['시나모롤','blue'],['마이멜로디','pink'],['폼폼푸린','yellow'],['헬로키티','pink'],['포차코','white'],['한교동','blue'],['리틀트윈스타','blue'],['배드바츠마루','black'],['케로케로케로피','green'],['우사하나','pink'],['터시몬','green'],['몽키치','brown'],['본본리본','pink'],['슈가바니즈','pink'],['미나노타보','yellow'],['치비마루','yellow']]},
  {w:'치이카와',ch:[['치이카와','white'],['하치와레','blue'],['우사기','yellow'],['모몽가','white'],['쿠리만쥬','brown'],['랏코','brown'],['시사','yellow'],['카니','pink'],['아노코','white'],['데카츠요','brown'],['갑옷씨','black'],['오데','purple'],['풍뎅이','brown'],['고블린','green']]},
  {w:'포켓몬',ch:[['피카츄','yellow'],['이브이','brown'],['잠만보','blue'],['푸린','pink'],['고라파덕','yellow'],['꼬부기','blue'],['파이리','orange'],['이상해씨','green'],['메타몽','purple'],['뮤','pink'],['팬텀','purple'],['냐옹','yellow'],['님피아','pink']]},
  {w:'디즈니',ch:[['미키 마우스','red'],['미니 마우스','red'],['스티치','blue'],['곰돌이 푸','yellow'],['마리','white'],['칩앤데일','brown'],['도널드 덕','blue'],['데이지 덕','purple'],['엔젤','pink'],['피글렛','pink']]},
  {w:'픽사',ch:[['우디','brown'],['버즈','green'],['랏소','pink'],['에일리언','green'],['마이크','green'],['설리','blue']]},
  {w:'짱구',ch:[['짱구','red'],['흰둥이','white'],['철수','blue'],['유리','pink'],['맹구','green'],['훈이','yellow'],['부리부리몬','white']]},
  {w:'리락쿠마',ch:[['리락쿠마','brown'],['코리락쿠마','white'],['키이로이토리','yellow'],['차이로이코구마','brown']]},
  {w:'스밋코구라시',ch:[['시로쿠마','white'],['펭귄','green'],['돈카츠','brown'],['네코','brown'],['토카게','blue'],['잣소','yellow']]},
  {w:'피너츠',ch:[['스누피','white'],['우드스탁','yellow'],['찰리 브라운','yellow'],['루시','blue']]},
  {w:'미피',ch:[['미피','white'],['멜라니','brown'],['보리스','brown'],['스너피','white']]},
  {w:'카카오프렌즈',ch:[['라이언','orange'],['춘식이','orange'],['어피치','pink'],['무지','yellow'],['콘','green'],['프로도','brown'],['네오','white'],['튜브','yellow'],['제이지','brown']]},
  {w:'라인프렌즈',ch:[['브라운','brown'],['코니','white'],['샐리','yellow'],['초코','brown']]},
  {w:'BT21',ch:[['쿠키','pink'],['망','white'],['치미','yellow'],['타타','red'],['코야','blue'],['알제이','white'],['슈키','pink']]},
  {w:'뽀로로',ch:[['뽀로로','blue'],['잔망루피','pink'],['크롱','green'],['에디','orange'],['포비','white'],['패티','purple']]},
  {w:'핑크퐁',ch:[['핑크퐁','pink'],['아기상어','yellow'],['호기','blue']]},
  {w:'도라에몽',ch:[['도라에몽','blue'],['도라미','yellow'],['진구','yellow']]},
  {w:'스튜디오 지브리',ch:[['토토로','white'],['가오나시','black'],['지지','black'],['캘시퍼','orange'],['키키','red']]},
  {w:'닌텐도',ch:[['커비','pink'],['마리오','red'],['요시','green'],['루이지','green'],['피치공주','pink'],['와들디','orange']]},
  {w:'몰랑',ch:[['몰랑','white'],['피우피우','yellow']]},
  {w:'망그러진 곰',ch:[['망그러진 곰','brown'],['햄터','yellow']]},
  {w:'농담곰',ch:[['농담곰','white'],['두더지','brown'],['고로케 너구리','brown']]},
  {w:'오버액션토끼',ch:[['오버액션토끼','white'],['오버액션고양이','white']]},
  {w:'빤쮸토끼',ch:[['빤쮸토끼','white']]},
  {w:'최고심',ch:[['최고심','white']]},
  {w:'가나디',ch:[['가나디','white']]},
  {w:'몬치치',ch:[['몬치치','brown']]},
  {w:'무민',ch:[['무민','white'],['미이','red'],['스너프킨','green'],['스노크메이든','yellow']]},
  {w:'패딩턴',ch:[['패딩턴','blue']]},
  {w:'톰과 제리',ch:[['톰','blue'],['제리','brown']]},
  {w:'세일러문',ch:[['세일러문','yellow'],['루나','black'],['아르테미스','white'],['치비우사','pink']]},
  {w:'카드캡터 체리',ch:[['체리','pink'],['케로','yellow'],['스피넬','black']]},
  {w:'하이큐',ch:[['히나타','orange'],['카게야마','blue'],['켄마','yellow']]},
  {w:'귀멸의 칼날',ch:[['탄지로','green'],['네즈코','pink'],['젠이츠','yellow'],['이노스케','blue']]},
  {w:'주술회전',ch:[['고죠','blue'],['이타도리','red'],['판다','white']]},
  {w:'스파이 패밀리',ch:[['아냐','pink'],['본드','white'],['요르','black']]},
  {w:'원피스',ch:[['루피','red'],['쵸파','pink'],['조로','green']]},
  {w:'미니언즈',ch:[['케빈','yellow'],['밥','yellow'],['스튜어트','yellow']]},
  {w:'쿠마몬',ch:[['쿠마몬','black']]},
  {w:'유미의 세포들',ch:[['출출이','yellow'],['응큼이','red']]},
  {w:'어몽어스',ch:[['크루원','red']]},
  {w:'리그 오브 레전드',ch:[['포로','white'],['티모','green']]},
  {w:'메이플스토리',ch:[['주황버섯','orange'],['슬라임','green'],['핑크빈','pink']]},
  {w:'쿠키런',ch:[['용감한 쿠키','orange'],['딸기맛 쿠키','pink'],['퓨어바닐라 쿠키','white']]},
  {w:'펭수',ch:[['펭수','black']]},
  {w:'러버덕',ch:[['러버덕','yellow']]},
  {w:'젤리캣',ch:[['버니','white'],['아보카도','green']]},
  {w:'마스코트',ch:[['수호랑','white'],['반다비','black'],['해치','yellow'],['꿈돌이','yellow']]},
  {w:'산리오 카페 한정',ch:[['시나모롤 카페','blue']]},
  {w:'동물의 숲',ch:[['여울','yellow'],['너굴','brown'],['쭈니','green']]},
  {w:'스타듀 밸리',ch:[['주니모','green']]},
  {w:'명탐정 코난',ch:[['코난','blue'],['괴도 키드','white']]},
  {w:'아이돌 응원봉 굿즈',ch:[['응원봉 곰','pink']]}
];
/* 추가 작품 (works.js) */
var EXW={};(function(){var C={p:'pink',b:'blue',y:'yellow',u:'purple',g:'green',o:'orange',k:'black',w:'white',n:'brown'},have={},seen={};WORKS.forEach(function(w){have[w.w]=1;w.ch.forEach(function(c){seen[c[0]]=1})});
  String(window.WORKS_EXTRA||'').split('\n').forEach(function(l){var x=l.split('|');if(x.length<2||have[x[0]])return;var ch=x[1].split(',').map(function(t){t=t.trim();var i=t.lastIndexOf(' ');return [t.slice(0,i),C[t.slice(i+1)]||'white']}).filter(function(c){if(!c[0]||seen[c[0]])return false;seen[c[0]]=1;return true});
    if(ch.length){WORKS.push({w:x[0],ch:ch});have[x[0]]=1;EXW[x[0]]=1}})})();
var CH={};WORKS.forEach(function(w){w.ch.forEach(function(c){CH[c[0]]={work:w.w,color:c[1]}})});
var ALLCH=Object.keys(CH);
/* 더 알아듣는 캐릭터: 등록할 때 인식하고 버튼으로만 보여 줌 (손님이 고르는 범위는 그대로) */
var MORE={"산리오":"구데타마,아그레츠코,바쿠,마이 스위트 피아노,쵸코캣,지미뎅,키리미짱,하나마루오바케,코기뮨,위시미멜,턱시도샘,아히루노펙클,쿠루루밍,키키,라라,디어 다니엘,미미,차미","짱구":"짱아,수지,원장선생님,채성아,나미리,신형만,봉미선,액션가면,부리부리대마왕","포켓몬":"리자몽,거북왕,이상해꽃,피츄,라이츄,토게피,토게키스,마자용,디그다,야돈,야도란,갸라도스,망나뇽,미뇽,신뇽,루카리오,리오르,개굴닌자,개구마르,모쿠나이퍼,나몰빼미,뜨아거,꾸왁스,나오하,파오리,뚜벅초,라프라스,뮤츠,따라큐,샤미드,쥬피썬더,부스터,에브이,블래키,리피아,글레이시아,치코리타,브케인,리아코,아차모,물짱이,나무지기,팽도리,불꽃숭이,모부기,수댕이,꼬링크,파치리스,이어롤,먹고자,해피너스,토게데마루,모르페코,피카추,치라미,플러시,마이농,엘풍,치릴리,고오스,고우스트,모래두지,식스테일,나인테일,가디,발챙이,슈륙챙이,강챙이,셀러,파르셀,야부엉,누오,우파,델빌,헬가,찌리리공,붐볼,질퍽이,또도가스,내루미,케이시,후딘,근육몬,괴력몬,꼬마돌,데구리,딱구리,포니타,날쌩마,쥬쥬,쥬레곤,킹크랩,별가사리,아쿠스타,시드라,콘치,왕콘치,루주라,에레브,켄타로스,잉어킹,전룡,보송송,메리프,솔록,루나톤,가디안,랄토스,킬리아,레쿠쟈,그란돈,가이오가,루기아,칠색조,프리져,아르세우스,지라치,세레비,마나피,다크라이,제라오라,자시안,자마젠타,코라이돈,미라이돈","디즈니":"구피,플루토,팅커벨,피노키오,덤보,밤비,올라프,엘사,안나,라푼젤,아리엘,벨,신데렐라,백설공주,오로라,자스민,뮬란,모아나,지니,심바,티몬,품바,주디,닉,베이맥스,그루,엔젤,릴로,마리,듀이,루이,휴이","피너츠":"샐리 브라운,라이너스,슈로더,프랭클린,마시,페퍼민트 패티,픽펜","미피":"바바라,그런티","카카오프렌즈":"죠르디,앙몬드,팬다주니어,스카피","라인프렌즈":"레너드,에드워드,팬지,제시카","BT21":"","뽀로로":"루피,해리,통통이,로디,뚜뚜","도라에몽":"노진구,신이슬,만퉁퉁,왕비실","스튜디오 지브리":"치로,포뇨,마쿠로쿠로스케,아시타카,소스케,하울,소피","닌텐도":"로젤리나,키노피오,쿠파,동키콩,와리오,와루이지,메타나이트,디디디,링크,젤다,너굴","동물의 숲":"여욱,부엉,콩돌,밤돌,패트릭,고순이,파니엘,쭈니,아이다,멜리사,릴리안,타샤,미첼,비안카","귀멸의 칼날":"기유,시노부,렌고쿠,우즈이,칸로지,이구로,사네미,교메이,무이치로,카나오,겐야,무잔,아카자","주술회전":"후시구로,노바라,스쿠나,게토,나나미,토우지,마키,이누마키,메이메이,유타","스파이 패밀리":"로이드,유리 브라이어,다미안,베키,프랭키","원피스":"나미,우솝,상디,로빈,프랑키,브룩,징베,에이스,샹크스,사보,핸콕,트라팔가 로","하이큐":"츠키시마,야마구치,스가와라,다이치,아사히,니시노야,타나카,오이카와,이와이즈미,쿠로오,보쿠토,아카아시,아츠무,오사무,우시지마","명탐정 코난":"남도일,유미란,모리 코고로,하이바라,아무로,아카이,핫토리","세일러문":"머큐리,마스,주피터,비너스,턱시도 가면","카드캡터 체리":"지수,샤오랑","쿠키런":"마들렌 쿠키,에스프레소 쿠키,감초맛 쿠키,우유맛 쿠키,바람궁수 쿠키,세인트릴리 쿠키,다크카카오 쿠키,홀리베리 쿠키,골드치즈 쿠키,용과 드래곤 쿠키,눈설탕맛 쿠키","메이플스토리":"돌의정령,예티,페페,발록,리본돼지,파란버섯","유미의 세포들":"이성 세포,감성 세포,사랑 세포,불안 세포","몰랑":"몰랑이","무민":"무민마마,무민파파,스니프","톰과 제리":"터피"};
WORKS.forEach(function(w){w.more=String(MORE[w.w]||'').split(',').filter(function(n){if(!n||CH[n])return false;CH[n]={work:w.w,color:(w.ch[0]||[])[1]||'white'};return true})});
/* 손님이 고르는 캐릭터: 큰 작품일수록 자주, 그리고 날마다 몇몇 캐릭터가 화제가 됨 */
var MAINW={'산리오':5,'치이카와':5,'포켓몬':4,'디즈니':3,'짱구':3,'리락쿠마':2.5,'카카오프렌즈':2.5,'스밋코구라시':2,'피너츠':2,'미피':2,'BT21':2,'닌텐도':2,'망그러진 곰':2,'농담곰':2};
function buzz(){var d=new Date(),k=d.getFullYear()*400+d.getMonth()*31+d.getDate(),out={};for(var i=0;i<6;i++){k=(k*9301+49297)%233280;out[ALLCH[k%ALLCH.length]]=3.5}return out}
/* 제품이 적은 캐릭터는 좋아하는 사람도 적게 */
var RARE={"고블린":.3,"오데":.3,"풍뎅이":.3,"아노코":.3,"갑옷씨":.3};
function pickCh(not){var b=buzz(),tot=0,ws=ALLCH.map(function(c){var w=(not&&not.indexOf(c)>-1)?0:(MAINW[CH[c].work]||(EXW[CH[c].work]?.15:1))*(b[c]||1)*(RARE[c]||1);tot+=w;return w}),r=rnd()*tot;for(var i=0;i<ws.length;i++){r-=ws[i];if(r<0)return ALLCH[i]}return ALLCH[0]}
function pickChs(n){var o=[];while(o.length<n)o.push(pickCh(o));return o}

/* 굿즈 종류 → 구슬·크기·가격 */
var KINDS={
  pouch:{n:'파우치',g:'패션·수납 잡화',bead:'green',size:'m',cost:2200,price:6000,shape:'soft'},
  wallet:{n:'지갑',g:'패션·수납 잡화',bead:'green',size:'m',cost:3500,price:9000,shape:'soft'},
  pencilcase:{n:'필통',g:'패션·수납 잡화',bead:'yellow',size:'m',cost:2800,price:7500,shape:'soft'},
  bag:{n:'가방',g:'패션·수납 잡화',bead:'purple',size:'l',cost:4000,price:11000,shape:'bag'},
  tote:{n:'미니 토트백',g:'패션·수납 잡화',bead:'purple',size:'l',cost:4500,price:12000,shape:'bag'},
  key:{n:'키링',g:'패션·수납 잡화',bead:'blue',size:'s',cost:1800,price:5000,shape:'small'},
  strap:{n:'스트랩',g:'패션·수납 잡화',bead:'blue',size:'s',cost:1200,price:3500,shape:'small'},
  clip:{n:'집게핀',g:'헤어 액세서리',bead:'blue',size:'s',cost:900,price:3000,shape:'small'},
  scrunchie:{n:'머리끈',g:'헤어 액세서리',bead:'pink',size:'s',cost:600,price:2000,shape:'soft'},
  hairband:{n:'헤어밴드',g:'헤어 액세서리',bead:'green',size:'m',cost:1500,price:4500,shape:'soft'},
  pen:{n:'볼펜',g:'문구류',bead:'yellow',size:'s',cost:800,price:2500,shape:'pen'},
  note:{n:'노트',g:'문구류',bead:'yellow',size:'m',cost:1200,price:3500,shape:'flat'},
  memo:{n:'메모지',g:'문구류',bead:'pink',size:'s',cost:500,price:1500,shape:'flat'},
  tape:{n:'마스킹테이프',g:'문구류',bead:'pink',size:'s',cost:600,price:2000,shape:'cyl'},
  sticker:{n:'스티커',g:'문구류',bead:'pink',size:'s',cost:300,price:1000,shape:'flat'},
  stationery:{n:'필기구',g:'문구류',bead:'yellow',size:'s',cost:800,price:2500,shape:'flat'},
  apparel:{n:'의류',g:'패션·수납 잡화',bead:'pink',size:'l',cost:2500,price:9000,shape:'soft'},
  pajama:{n:'파자마',g:'패션·수납 잡화',bead:'pink',size:'l',cost:3000,price:10000,shape:'soft'},
  tee:{n:'티셔츠',g:'패션·수납 잡화',bead:'blue',size:'l',cost:3000,price:10000,shape:'soft'},
  shoes:{n:'신발',g:'패션·수납 잡화',bead:'purple',size:'l',cost:5000,price:14000,shape:'soft'},
  hat:{n:'모자',g:'패션·수납 잡화',bead:'blue',size:'m',cost:2500,price:8000,shape:'soft'},
  table:{n:'테이블',g:'생활 잡화',bead:'green',size:'xl',cost:8000,price:20000,shape:'box'},
  umbrella:{n:'우산',g:'생활 잡화',bead:'blue',size:'l',cost:3000,price:9000,shape:'cyl'},
  dish:{n:'식기',g:'생활 잡화',bead:'green',size:'m',cost:2000,price:6000,shape:'disc'},
  sleep:{n:'수면용품',g:'생활 잡화',bead:'purple',size:'s',cost:1200,price:4000,shape:'soft'},
  bath:{n:'욕실용품',g:'생활 잡화',bead:'blue',size:'m',cost:1500,price:4500,shape:'cyl'},
  daily:{n:'생활용품',g:'생활 잡화',bead:'green',size:'s',cost:800,price:2500,shape:'small'},
  toy:{n:'장난감',g:'캐릭터 굿즈',bead:'purple',size:'m',cost:3000,price:9000,shape:'box'},
  bracelet:{n:'팔찌',g:'패션·수납 잡화',bead:'pink',size:'s',cost:900,price:3000,shape:'small'},
  watch:{n:'시계',g:'패션·수납 잡화',bead:'blue',size:'s',cost:2500,price:7500,shape:'small'},
  phonestand:{n:'핸드폰 거치대',g:'패션·수납 잡화',bead:'blue',size:'s',cost:800,price:2500,shape:'small'},
  phonecase:{n:'핸드폰 케이스',g:'패션·수납 잡화',bead:'pink',size:'s',cost:1500,price:5000,shape:'soft'},
  cosmetic:{n:'화장품',g:'생활 잡화',bead:'pink',size:'s',cost:1200,price:4000,shape:'small'},
  ring:{n:'반지',g:'패션·수납 잡화',bead:'pink',size:'s',cost:900,price:3500,shape:'small'},
  electronics:{n:'전자기기',g:'생활 잡화',bead:'blue',size:'m',cost:6000,price:16000,shape:'box'},
  acryl:{n:'아크릴 스탠드',g:'캐릭터 굿즈',bead:'blue',size:'m',cost:2500,price:7000,shape:'stand'},
  badge:{n:'캔뱃지',g:'캐릭터 굿즈',bead:'blue',size:'s',cost:700,price:2000,shape:'disc'},
  pcard:{n:'포토카드',g:'캐릭터 굿즈',bead:'pink',size:'s',cost:300,price:1500,shape:'flat'},
  plush:{n:'인형',g:'캐릭터 굿즈',bead:'purple',size:'l',cost:5500,price:14000,shape:'plush'},
  bigplush:{n:'대형 인형',g:'캐릭터 굿즈',bead:'purple',size:'xl',cost:12000,price:29000,shape:'plush'},
  grip:{n:'그립톡',g:'캐릭터 굿즈',bead:'blue',size:'s',cost:1500,price:5000,shape:'disc'},
  figure:{n:'피규어',g:'캐릭터 굿즈',bead:'blue',size:'m',cost:4000,price:12000,shape:'box'},
  pholder:{n:'포카홀더',g:'캐릭터 굿즈',bead:'green',size:'s',cost:1000,price:3500,shape:'flat'},
  mirror:{n:'손거울',g:'생활 잡화',bead:'green',size:'s',cost:1500,price:4500,shape:'disc'},
  box:{n:'수납함',g:'생활 잡화',bead:'green',size:'m',cost:2500,price:7000,shape:'box'},
  cup:{n:'컵',g:'생활 잡화',bead:'green',size:'l',cost:3500,price:9000,shape:'cyl'},
  tumbler:{n:'텀블러',g:'생활 잡화',bead:'green',size:'l',cost:5000,price:14000,shape:'cyl'},
  plate:{n:'접시',g:'생활 잡화',bead:'green',size:'m',cost:3000,price:8000,shape:'disc'},
  slipper:{n:'실내화·슬리퍼',g:'생활 잡화',bead:'purple',size:'l',cost:5000,price:13000,shape:'soft'},
  lamp:{n:'무드등',g:'생활 잡화',bead:'purple',size:'l',cost:6000,price:16000,shape:'cyl'},
  etc:{n:'기타 캐릭터 소품',g:'생활 잡화',bead:'green',size:'m',cost:1500,price:4500,shape:'box'}
};
var KK=Object.keys(KINDS);
var COLN={pink:'분홍색',blue:'하늘색',yellow:'노란색',purple:'보라색',green:'민트색',orange:'주황색',red:'빨간색',white:'흰색',black:'검정색',brown:'갈색'};

/* 창고 기본 상품: 캐릭터마다 3~5종, 재고는 들쭉날쭉(품절·소량 포함) */
function warehouse(sizes,uid){
  var out=[];
  var MAIN=['산리오','치이카와','포켓몬','디즈니','짱구','리락쿠마'];
  ALLCH.forEach(function(c){
    var main=MAIN.indexOf(CH[c].work)>-1;if(!main&&!chance(EXW[CH[c].work]?.2:.3))return;
    var n=main?rint(3,5):rint(2,3),ks=sample(KK,n);
    if(chance(.6)&&ks.indexOf('plush')<0)ks[0]='plush';
    ks.forEach(function(k){var K=KINDS[k],q=sizes[K.size].q,r=rnd(),stock=r<.1?0:r<.25?rint(1,3):rint(5,K.size==='s'?40:18);
      out.push({id:uid(),name:c+' '+K.n,char:c,work:CH[c].work,kind:k,bead:K.bead,size:K.size,qMin:q[0],qMax:q[1],stock:stock,cost:K.cost,price:K.price})});
  });
  /* 모든 카테고리에 상품이 최소 2개는 있도록 */
  KK.forEach(function(k){var have=out.filter(function(p){return p.kind===k}).length;for(var i=have;i<2;i++){var c=pick(ALLCH.filter(function(x){return MAIN.indexOf(CH[x].work)>-1})),K=KINDS[k],q=sizes[K.size].q;
    out.push({id:uid(),name:c+' '+K.n,char:c,work:CH[c].work,kind:k,bead:K.bead,size:K.size,qMin:q[0],qMax:q[1],stock:rint(4,15),cost:K.cost,price:K.price})}});
  return out;
}

/* ---------- 조사 ---------- */
function bat(w){w=String(w);var c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return /[013678lmnr]$/i.test(w);return (c-0xAC00)%28>0}
function jo(w,t){var b=bat(w);return w+({'이에요':b?'이에요':'예요','을':b?'을':'를','은':b?'은':'는','이':b?'이':'가','과':b?'과':'와','으로':b?'으로':'로','이랑':b?'이랑':'랑'})[t]}
function fill(s,v){return s.replace(/\{(\w+)\}\{(이에요|을|은|이|과|으로|이랑)\}/g,function(_,k,t){return jo(v[k],t)}).replace(/\{(\w+)\}/g,function(_,k){return v[k]})}
function list(a){if(a.length<2)return a[0]||'';return a.slice(0,-1).join(', ')+jo(a[a.length-1],'이랑').slice(0,0)+'·'+a[a.length-1]}
function andList(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+', '+a[a.length-1]}

/* ---------- 손님 ---------- */
var SUR='김이박최정강조윤장임한오서신권황안송류홍'.split('');
var GIV=['서연','하은','지우','민서','유나','예린','다인','수아','지민','채원','도윤','하린','은우','소율','태희','나연','시우','가을','보람','윤슬','다온','주원','세아','현서','라희','준서'];
var NICKW=['러버','집사','바라기','수집가','최고','덕','짱','사랑','모음집'];
var NICKG=['말랑콩떡','굿즈요정','스쿱중독','랜덤박스왕','오늘도지름','문구덕후','키링부자','핑크홀릭','소확행','택배기다림'];
var PERSONAS={
  detail:'꼼꼼하게 요청하는 손님',simple:'최애만 말하는 손님',trust:'사장님께 맡기는 손님',only:'한 캐릭터만 원하는 손님',
  variety:'여러 캐릭터를 좋아하는 손님',value:'가성비를 따지는 손님',explore:'새 굿즈 구경을 좋아하는 손님',bulk:'한꺼번에 많이 사는 손님',kind:'굿즈 종류를 더 따지는 손님'
};
var VOICE_FOR={detail:['polite','otaku','bubbly'],simple:['terse','bubbly','emoji'],trust:['polite','emoji','terse'],only:['otaku','emoji','polite'],variety:['bubbly','emoji','polite'],value:['terse','polite','bubbly'],explore:['bubbly','emoji','otaku'],bulk:['polite','otaku','terse'],kind:['polite','terse','emoji']};
var PALE={green:'#DDF1E4',orange:'#FBE3CF',black:'#E3E4E8',purple:'#E7DDF7',blue:'#DCEBFA',pink:'#FBE0EA',yellow:'#FBF0C9',white:'#EEF0F4',brown:'#EFE2D6',red:'#F9DEDA'};
var DEEP={green:'#4E9E6A',orange:'#E08A3C',black:'#3A3D45',purple:'#7A55C2',blue:'#3D86D6',pink:'#E2729D',yellow:'#D9A514',white:'#8A90A3',brown:'#9A6B45',red:'#D9473F'};

function makeCustomer(){
  var persona=pick(Object.keys(PERSONAS)),voice=pick(VOICE_FOR[persona]),c={id:Date.now().toString(36)+Math.floor(rnd()*1e6).toString(36),created:Date.now(),persona:persona,voice:voice,
    name:pick(SUR)+pick(GIV),likes:[],likesWork:'',dislikes:[],kinds:[],avoid:[],color:'',f:{},orders:[]};
  var ch0=pickCh(),work=WORKS.filter(function(w){return w.ch.some(function(x){return x[0]===ch0})})[0]||WORKS[0];
  switch(persona){
    case 'only':case 'simple':c.likes=[pickCh()];break;
    case 'trust':if(chance(.3))c.likes=[pickCh()];break;
    case 'variety':if(chance(.35)){c.likesWork=work.w;c.likes=work.ch.map(function(x){return x[0]})}else c.likes=pickChs(rint(3,4));c.f.variety=1;break;
    case 'kind':if(chance(.5))c.likes=[pickCh()];c.kinds=sample(KK.filter(function(k){return k!=='bigplush'&&k!=='etc'}),2);break;
    case 'value':c.likes=pickChs(rint(1,2));c.f.value=1;c.f.smallMany=chance(.6)?1:0;break;
    case 'explore':c.likes=pickChs(rint(0,2));c.f.explore=1;c.f.noDup=chance(.6)?1:0;break;
    case 'bulk':c.likes=pickChs(rint(1,2));c.f.bulk=1;break;
    case 'detail':var a=pickCh();c.likes=[a];if(chance(.6)){var mates=(WORKS.filter(function(w){return w.ch.some(function(x){return x[0]===a})})[0]||WORKS[0]).ch.map(function(x){return x[0]}).filter(function(x){return x!==a});c.likes.push(pick(mates));c.f.second=1}
      if(chance(.5))c.kinds=sample(KK,rint(1,2));c.f.noDup=chance(.4)?1:0;break;
  }
  var dl=persona==='detail'?.5:persona==='trust'?.15:.3;
  if(chance(dl)){c.dislikes=[pickCh(c.likes)]}
  if(chance(persona==='detail'?.5:.18)){var fc=c.likes[0]&&COLN[CH[c.likes[0]].color]?CH[c.likes[0]].color:pick(Object.keys(COLN));c.color=fc}
  if(chance(persona==='kind'||persona==='detail'?.35:.15))c.avoid=[pick(['sticker','memo','bigplush','cup','pcard','slipper'])].filter(function(k){return c.kinds.indexOf(k)<0});
  if(!c.f.smallMany&&chance(.12))c.f.smallMany=1;
  if(!c.f.noDup&&chance(.1))c.f.noDup=1;
  var base=c.likes[0]?c.likes[0]:'';
  c.nick=base&&chance(.6)?base.replace(/\s/g,'').slice(0,4)+pick(NICKW):pick(NICKG);
  var col=base?CH[base].color:pick(Object.keys(PALE));
  c.av={bg:PALE[col]||'#EEF0F4',fg:DEEP[col]||'#8A90A3',ear:pick(['round','cat','bunny','none']),seed:rint(0,3)};
  return c;
}
function avatar(c,cls){var a=c.av||{bg:'#eee',fg:'#999',ear:'round'},f=a.fg,ears={
  round:'<circle cx="17" cy="15" r="7" fill="'+f+'"/><circle cx="39" cy="15" r="7" fill="'+f+'"/>',
  cat:'<path d="M13 22 15 8 25 17z" fill="'+f+'"/><path d="M43 22 41 8 31 17z" fill="'+f+'"/>',
  bunny:'<rect x="17" y="3" width="7" height="18" rx="3.5" fill="'+f+'"/><rect x="32" y="3" width="7" height="18" rx="3.5" fill="'+f+'"/>',none:''}[a.ear];
  return '<svg class="av '+(cls||'')+'" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="'+a.bg+'"/>'+ears+'<circle cx="28" cy="32" r="15" fill="#fff"/><circle cx="23" cy="31" r="2" fill="#22203A"/><circle cx="33" cy="31" r="2" fill="#22203A"/><circle cx="20" cy="36" r="2.4" fill="'+f+'" opacity=".35"/><circle cx="36" cy="36" r="2.4" fill="'+f+'" opacity=".35"/><path d="M26 36q2 2 4 0" stroke="#22203A" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'}

/* ---------- 요청서 ---------- */
var RQ={
  fav:{polite:['최애 캐릭터는 {c}{이에요}. {c} 위주로 부탁드려요.','{c} 굿즈를 모으고 있어요. 가능하면 {c} 위주로 넣어주세요.'],
       bubbly:['{c} 너무 좋아해요!! {c} 위주로 부탁드려요!','{c} 최애예요ㅎㅎ 많이 넣어주시면 행복할 것 같아요!'],
       emoji:['{c} 최애예요 🥹💕 {c} 위주로 부탁드려요!!','{c} 많이많이 받고 싶어요 ✨🙏'],
       terse:['{c} 위주.','{c}{으로} 부탁해요.','최애 {c}.'],
       otaku:['{c} 없으면 못 사는 사람입니다… {c} 최대한 많이 부탁드려요','{c} 오래 모은 덕후예요. {c} 위주로 꼭 부탁드려요ㅠㅠ']},
  only:{polite:['{c} 굿즈만 받고 싶어요. 다른 캐릭터는 괜찮습니다.'],bubbly:['{c} 말고는 필요 없어요! {c}만 넣어주세요!'],emoji:['{c}만 모으는 중이에요 🙈 {c}만 부탁드려요'],terse:['{c}만.','{c} 외 다른 캐릭터는 빼주세요.'],otaku:['{c} 단일 수집 중입니다… {c}만 부탁드려요 제발']},
  second:{polite:['{a}{을} 제일 좋아하지만 {b}도 괜찮아요.'],bubbly:['{a} 최애인데 {b}도 좋아요!'],emoji:['{a} 최애 💙 {b}도 환영이에요'],terse:['{a} 우선, {b}도 OK.'],otaku:['{a}{이} 1순위고 {b}{이} 2순위입니다']},
  multi:{polite:['{c} 좋아해요. 골고루 섞어서 받고 싶어요.'],bubbly:['{c} 다 좋아해요! 골고루 섞어주세요!!'],emoji:['{c} 다 좋아해요 🐰🐶 골고루 부탁드려요'],terse:['{c} 골고루.'],otaku:['{c} 전부 사랑합니다… 골고루 부탁드려요']},
  work:{polite:['{w} 캐릭터면 다 좋아요. 여러 캐릭터로 섞어주세요.'],bubbly:['{w} 친구들이면 누구든 좋아요!'],emoji:['{w} 캐릭터 다 좋아요 🌈'],terse:['{w} 캐릭터 아무거나.'],otaku:['{w} 세계관 통째로 좋아합니다…']},
  kinds:{polite:['{k}{이} 있으면 좋겠어요.','굿즈 중에서는 {k}{을} 제일 좋아해요.'],bubbly:['{k} 들어 있으면 최고일 것 같아요!'],emoji:['{k} 있으면 좋겠어요 🥺'],terse:['{k} 선호.'],otaku:['{k} 모으는 중이라 들어가면 감사하겠습니다']},
  avoid:{polite:['{k}{은} 집에 많아서 빼주시면 좋겠어요.','{k}보다는 다른 굿즈가 좋아요.'],bubbly:['{k}{은} 이제 그만…! 다른 걸로 부탁해요!'],emoji:['{k}{은} 많아서요 😅 다른 걸로 부탁드려요'],terse:['{k} 제외.'],otaku:['{k}{은} 이미 너무 많아서… 다른 굿즈로 부탁드려요']},
  color:{polite:['{col} 계열의 귀여운 굿즈를 좋아해요.'],bubbly:['{col} 굿즈 완전 좋아해요!'],emoji:['{col} 좋아해요 🎀'],terse:['{col} 계열이면 좋음.'],otaku:['방이 온통 {col}이라… {col} 굿즈면 더 좋아요']},
  dislike:{polite:['{x}{은} 빼주세요.'],bubbly:['{x}{은} 안 넣어주세요ㅠ'],emoji:['{x}{은} 빼주세요 🙅'],terse:['{x} 빼주세요.'],otaku:['죄송하지만 {x}{은} 꼭 빼주세요…']},
  noDup:{polite:['중복 상품은 최대한 적었으면 좋겠어요.'],bubbly:['같은 거 겹치는 건 싫어요!'],emoji:['중복은 적게 부탁드려요 🙏'],terse:['중복 적게.'],otaku:['같은 상품 두 번 나오면 마음 아파요…']},
  smallMany:{polite:['큰 인형 하나보다는 작은 굿즈 여러 개가 좋아요.'],bubbly:['큰 거 하나보다 작은 거 여러 개가 좋아요!'],emoji:['작은 굿즈 여러 개가 좋아요 ✨'],terse:['작은 거 여러 개.'],otaku:['자잘한 굿즈 와르르가 취향입니다']},
  explore:{polite:['랜덤으로 다양한 상품을 받고 싶어요. 처음 보는 굿즈면 더 좋아요.'],bubbly:['뭐가 나올지 모르는 게 좋아요! 다양하게 부탁해요!'],emoji:['처음 보는 굿즈 좋아해요 👀✨'],terse:['다양하게.'],otaku:['안 가진 굿즈 발견하는 맛에 삽니다']},
  value:{polite:['가성비 좋게 많이 받고 싶어요.'],bubbly:['양 많으면 너무 좋아요!'],emoji:['많이 담기면 행복해요 🥰'],terse:['개수 많은 게 좋아요.'],otaku:['양이 곧 행복입니다']},
  trust:{polite:['특별히 원하는 건 없어요. 사장님 추천으로 부탁드려요.','사장님 센스 믿고 맡길게요.'],bubbly:['다 좋아요! 사장님 마음대로 해주세요!'],emoji:['사장님 추천으로 부탁드려요 🙏💕'],terse:['알아서 해주세요.','추천으로.'],otaku:['사장님 픽 궁금해서 맡깁니다']},
  must:{polite:['{p}{은} 꼭 하나 넣어주세요.'],bubbly:['{p} 꼭꼭 넣어주세요!!'],emoji:['{p} 꼭 받고 싶어요 🥺🙏'],terse:['{p} 필수.'],otaku:['{p} 이거 하나 보고 주문합니다…']},
  bulk:{polite:['{n}스쿱 한꺼번에 주문할게요.'],bubbly:['이번엔 {n}스쿱 크게 갑니다!'],emoji:['{n}스쿱 주문해요 🛒'],terse:['{n}스쿱.'],otaku:['참지 못하고 {n}스쿱 갑니다']},
  backGood:{polite:['지난번에 만족해서 또 왔어요.'],bubbly:['저번에 너무 좋아서 또 왔어요!'],emoji:['또 왔어요 🥰'],terse:['재주문.'],otaku:['지난번 스쿱 잊지 못해서 또 왔습니다']},
  backBad:{polite:['지난번엔 {c}{이} 좀 적었는데 이번엔 많이 부탁드려요.'],bubbly:['저번엔 {c}{이} 별로 없었어요ㅠ 이번엔 꼭!'],emoji:['지난번엔 {c} 적었어요 🥲 이번엔 부탁드려요'],terse:['지난번 {c} 적었음. 이번엔 많이.'],otaku:['지난번 {c} 부족해서 울었습니다… 이번엔 꼭']}
};
function say(key,voice,v){var t=RQ[key][voice]||RQ[key].polite;return fill(pick(t),v||{})}

/* products: 현재 창고. 가끔 품절/없는 상품을 콕 집어 요청(까다로운 주문) */
function makeOrder(c,products,opts){
  opts=opts||{};var v=c.voice,lines=[],prefs={likes:c.likes.slice(),dislikes:c.dislikes.slice(),kinds:c.kinds.slice(),avoid:c.avoid.slice(),color:c.color,f:Object.assign({},c.f),must:null};
  var scoops=c.f.bulk?rint(4,8):c.persona==='trust'?rint(1,2):rint(1,3);
  var last=opts.last;
  if(last){if(last.review&&last.review.stars>=4)lines.push(say('backGood',v));else if(last.review&&prefs.likes[0])lines.push(say('backBad',v,{c:prefs.likes[0]}));}
  if(c.persona==='trust'){lines.push(say('trust',v));if(prefs.likes[0]&&chance(.5))lines.push(say('fav',v,{c:prefs.likes[0]}))}
  else if(c.likesWork)lines.push(say('work',v,{w:c.likesWork}));
  else if(c.persona==='only')lines.push(say('only',v,{c:prefs.likes[0]}));
  else if(c.f.second)lines.push(say('second',v,{a:prefs.likes[0],b:prefs.likes[1]}));
  else if(prefs.likes.length>1)lines.push(say('multi',v,{c:andList(prefs.likes)}));
  else if(prefs.likes.length)lines.push(say('fav',v,{c:prefs.likes[0]}));
  var simple=c.persona==='simple';
  if(!simple){
    if(prefs.kinds.length)lines.push(say('kinds',v,{k:andList(prefs.kinds.map(function(k){return KINDS[k].n}))}));
    if(prefs.avoid.length)lines.push(say('avoid',v,{k:KINDS[prefs.avoid[0]].n}));
    if(prefs.color)lines.push(say('color',v,{col:COLN[prefs.color]}));
    if(prefs.f.smallMany)lines.push(say('smallMany',v));
    if(prefs.f.noDup)lines.push(say('noDup',v));
    if(prefs.f.explore)lines.push(say('explore',v));
    if(prefs.f.value)lines.push(say('value',v));
  }
  if(prefs.dislikes.length&&(!simple||chance(.4)))lines.push(say('dislike',v,{x:prefs.dislikes[0]}));
  /* 꼭 원하는 상품: 절반은 품절이거나 창고에 없는 조합 */
  if(prefs.likes[0]&&chance(c.persona==='detail'||c.persona==='only'?.45:.18)){
    var ch=prefs.likes[0],own=products.filter(function(p){return p.char===ch}),k;
    if(chance(.5)&&own.length){var pp=pick(own);k=pp.kind}else{var have=own.map(function(p){return p.kind}),miss=KK.filter(function(x){return have.indexOf(x)<0});k=pick(miss.length?miss:KK)}
    prefs.must={char:ch,kind:k};lines.push(say('must',v,{p:ch+' '+KINDS[k].n}));
  }
  if(c.f.bulk)lines.push(say('bulk',v,{n:scoops}));
  if(!lines.length)lines.push(say('trust',v));
  return {scoops:scoops,request:lines.join(c.voice==='terse'?' ':'\n'),prefs:prefs};
}

/* ---------- 재고 부족 안내에 대한 답 ---------- */
var NOTICE={ok:{polite:['안내 감사해요. 있는 상품으로 구성해 주셔도 괜찮아요.'],bubbly:['아쉽지만 괜찮아요! 있는 걸로 예쁘게 부탁해요!'],emoji:['괜찮아요 🙆 있는 걸로 부탁드려요'],terse:['괜찮아요. 진행해 주세요.'],otaku:['ㅠㅠ 아쉽지만… 사장님 믿고 진행할게요']},
            no:{polite:['그럼 이번엔 취소할게요. 입고되면 다시 올게요.'],bubbly:['앗 그럼 다음에 올게요! 입고되면 꼭 알려주세요!'],emoji:['그럼 다음에 올게요 🥲'],terse:['취소할게요.'],otaku:['그 굿즈 없으면 의미가 없어서… 다음에 오겠습니다']}};
function noticeReply(c){var ok=chance(c.persona==='only'?.35:.7);return {ok:ok,text:pick(NOTICE[ok?'ok':'no'][c.voice]||NOTICE[ok?'ok':'no'].polite)}}

/* ---------- 후기 ---------- */
var RV={
  o5:['완전 대만족이에요.','이번 스쿱 진짜 대박이었어요.','열자마자 소리 질렀어요.'],
  o4:['전체적으로 만족해요.','잘 받았어요.','기분 좋게 열어봤어요.'],
  o3:['그럭저럭 괜찮았어요.','좋은 것도 있고 아쉬운 것도 있었어요.','무난했어요.'],
  o2:['솔직히 조금 아쉬웠어요.','기대보다는 별로였어요.'],
  o1:['기대했던 거랑 많이 달랐어요.','이번 구성은 저랑 안 맞았어요.'],
  likedHigh:['{c}{이} 정말 많이 나와서 놀랐어요.','{c} 비율이 생각보다 훨씬 높았어요.','열자마자 {c}{이} 와르르 나왔어요.','요청한 {c} 위주로 꽉 채워주셨네요.'],
  likedLow:['{c}{이} 생각보다 적게 나와서 아쉬워요.','{c} 위주를 기대했는데 몇 개 없었어요.','다른 캐릭터가 더 많아서 {c} 찾기가 어려웠어요.'],
  disliked:['빼달라고 했던 {x}{이} 들어 있어서 속상했어요.','{x}{은} 빼주셨으면 했는데 섞여 있었어요.'],
  variety:['굿즈 종류가 다양해서 열어보는 재미가 있었어요.','{n}가지나 다른 굿즈가 나와서 구경하는 맛이 있었어요.','처음 보는 굿즈도 있어서 신기했어요.'],
  dupBad:['같은 상품이 여러 번 나와서 조금 겹쳤어요.','{p}{이} 계속 나와서 중복이 좀 많았어요.'],
  kindHit:['원하던 {k}{이} 들어 있어서 좋았어요.','{k} 받고 싶었는데 딱 들어 있었어요.'],
  kindMiss:['{k}{이} 하나도 없어서 그 부분은 아쉬워요.'],
  avoidHit:['{k}{은} 빼달라고 했는데 많이 들어 있었어요.'],
  mustOk:['꼭 넣어달라고 한 {p}까지 챙겨주셔서 감동이에요.','{p} 들어 있는 거 보고 진짜 기뻤어요.'],
  mustMiss:['부탁드린 {p}{이} 없어서 아쉬웠어요.'],
  bigBad:['작은 굿즈 여러 개를 원했는데 큰 게 섞여 있었어요.'],
  many:['작은 굿즈가 한가득이라 정리하는 재미가 있어요.','양이 많아서 가성비 최고예요.','{q}개나 받아서 뿌듯해요.'],
  color:['{col} 굿즈가 많아서 취향 저격이었어요.'],
  trust:['사장님 센스 믿고 맡겼는데 구성 좋네요.','아무것도 안 정했는데 알아서 예쁘게 골라주셨어요.'],
  hlKey:['{p}{은} 벌써 가방에 달았어요.','{p} 실물이 훨씬 예뻐요.'],
  hl:['특히 {p}{이} 너무 귀여워요.','{p}{은} 책상 위에 올려뒀어요.','{p} 실물이 생각보다 예뻐요.'],
  pack:['포장이 꼼꼼하고 예뻐서 선물 받는 기분이었어요.','구슬 색별로 나눠 담아주셔서 보기 좋았어요.','포장 스티커까지 귀여웠어요.'],
  again:['다음에 또 주문할게요.','벌써 다음 스쿱 고민 중이에요.','단골 될 것 같아요.','친구한테도 추천했어요.'],
  maybe:['다음엔 요청사항을 조금만 더 봐주시면 좋겠어요.','한 번 더 시켜볼까 고민 중이에요.'],
  never:['이번엔 아쉬워서 재주문은 고민해볼게요.','다음엔 다른 구성으로 받아보고 싶어요.']
};
function voiceIt(s,voice,mood){
  if(voice==='bubbly')return s.replace(/요\.$/,chance(.5)?'요!!':'요ㅎㅎ').replace(/\.$/,'!');
  if(voice==='emoji')return s+' '+(mood>0?pick(['💕','🥹','✨','🫶','🎀','💜']):mood<0?pick(['🥲','😢','💦']):pick(['🙂','📦']));
  if(voice==='otaku')return mood>0?s.replace(/\.$/,'')+'ㅠㅠ':mood<0?s.replace(/\.$/,'…'):s;
  if(voice==='terse')return s.replace(/(정말|진짜|너무|완전) /g,'');
  return s;
}
function review(o,c,products){
  var items=[];(o.results||[]).forEach(function(r){r&&r.forEach(function(x){items.push(x)})});
  var P=o.prefs||{likes:[],dislikes:[],kinds:[],avoid:[],f:{}},Q=0,liked=0,dis=0,kindQ=0,avoidQ=0,colQ=0,big=0,seen={},chars={},kinds={},dupName='',dupMax=0;
  var prodOf=function(id){return products.filter(function(p){return p.id===id})[0]};
  items.forEach(function(x){var p=prodOf(x.pid)||{},ch=x.char||p.char,k=x.kind||p.kind,sz=x.size||p.size;Q+=x.qty;
    if(P.likes.indexOf(ch)>-1)liked+=x.qty;if(P.dislikes.indexOf(ch)>-1)dis+=x.qty;if(P.kinds.indexOf(k)>-1)kindQ+=x.qty;if(P.avoid.indexOf(k)>-1)avoidQ+=x.qty;
    if(P.color&&CH[ch]&&CH[ch].color===P.color)colQ+=x.qty;if(sz==='l'||sz==='xl')big++;
    seen[x.pid]=(seen[x.pid]||0)+1;if(seen[x.pid]>dupMax){dupMax=seen[x.pid];dupName=x.name}chars[ch]=1;kinds[k]=1});
  var nDraw=items.length||1,distinct=Object.keys(seen).length,nChar=Object.keys(chars).length,nKind=Object.keys(kinds).length;
  var L=P.likes.length?liked/(Q||1):null,score=3.4,pts=[];
  var cname=P.likes.length>2?(c.likesWork||P.likes[0])+' 친구들':P.likes[0];
  if(L!=null){if(L>=.6){score+=1.2;pts.push([2,'likedHigh',1])}else if(L>=.35){score+=.4}else if(L<.2){score-=1.3;pts.push([3,'likedLow',-1])}}
  if(dis){score-=1.2;pts.push([4,'disliked',-1])}
  if(P.kinds.length){if(kindQ){score+=.5;pts.push([1,'kindHit',1])}else{score-=.5;pts.push([1.5,'kindMiss',-1])}}
  if(avoidQ/(Q||1)>.35){score-=.6;pts.push([1.6,'avoidHit',-1])}
  if(P.f.noDup){if(distinct/nDraw>=.8)score+=.4;else if(distinct/nDraw<.5){score-=.6;pts.push([1.8,'dupBad',-1])}}
  else if(dupMax>=4&&chance(.5))pts.push([.8,'dupBad',-1]);
  if(P.f.smallMany){if(big){score-=.4;pts.push([1.2,'bigBad',-1])}else if(Q>=12){score+=.4;pts.push([1,'many',1])}}
  if((P.f.explore||P.f.variety)&&(nChar>=3||nKind>=4)){score+=.6;pts.push([1.4,'variety',1])}
  if(P.f.value&&Q>=14){score+=.5;pts.push([1.3,'many',1])}
  if(P.color&&colQ/(Q||1)>.4){score+=.4;pts.push([.9,'color',1])}
  if(P.must){var got=items.some(function(x){var p=prodOf(x.pid)||{};return (x.char||p.char)===P.must.char&&(x.kind||p.kind)===P.must.kind});if(got){score+=.7;pts.push([3.5,'mustOk',1])}else{score-=.8;pts.push([3.2,'mustMiss',-1])}}
  if(!P.likes.length&&!P.kinds.length){score+=.3;pts.push([1,'trust',1])}
  if(!pts.length&&nKind>=3)pts.push([.5,'variety',1]);
  score+=(rnd()-.5)*.8;var stars=Math.max(1,Math.min(5,Math.round(score)));
  pts.sort(function(a,b){return b[0]-a[0]});
  var vars={c:cname||'',x:P.dislikes[0]||'',n:nKind,p:dupName,k:P.kinds[0]?KINDS[P.kinds[0]].n:(P.avoid[0]?KINDS[P.avoid[0]].n:''),q:Q,col:COLN[P.color]||''};
  var out=[],v=c.voice,maxPts=c.persona==='detail'?3:v==='terse'?1:2;
  var op=pick(RV['o'+stars]);out.push(voiceIt(op,v,stars-3));
  pts.slice(0,maxPts).forEach(function(t){var vv=Object.assign({},vars);if(t[1]==='mustOk'||t[1]==='mustMiss')vv.p=P.must.char+' '+KINDS[P.must.kind].n;if(t[1]==='avoidHit')vv.k=KINDS[P.avoid[0]].n;out.push(voiceIt(fill(pick(RV[t[1]]),vv),v,t[2]))});
  /* 마음에 든 상품 하나 */
  var fav=items.filter(function(x){var p=prodOf(x.pid)||{};return P.likes.indexOf(x.char||p.char)>-1})[0]||(stars>=3?pick(items):null);
  if(fav&&v!=='terse'&&chance(.75)){var fk=fav.kind||(prodOf(fav.pid)||{}).kind;out.push(voiceIt(fill(pick(fk==='key'?RV.hlKey:RV.hl),{p:fav.name}),v,1))}
  if(stars>=3&&chance(.35))out.push(voiceIt(pick(RV.pack),v,1));
  var again=stars>=4?chance(.85):stars===3?chance(.35):false;
  out.push(voiceIt(pick(again?RV.again:stars===3?RV.maybe:RV.never),v,again?1:stars<3?-1:0));
  return {stars:stars,text:out.join(' '),again:again,at:Date.now()};
}

window.SIM={GROUPS:["패션·수납 잡화", "헤어 액세서리", "문구류", "캐릭터 굿즈", "생활 잡화"],WORKS:WORKS,CH:CH,KINDS:KINDS,PERSONAS:PERSONAS,COLN:COLN,warehouse:warehouse,makeCustomer:makeCustomer,makeOrder:makeOrder,noticeReply:noticeReply,review:review,avatar:avatar,pick:pick,chance:chance};
})();
