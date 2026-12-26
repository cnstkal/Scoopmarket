/* 가게 시계: '하루 마감'으로 날짜를 넘길 수 있게 Date를 가게 시간으로 맞춤 */
(function(){
'use strict';
var K='scoopmarket-clock',RD=Date,shift=+(localStorage.getItem(K)||0)||0;
function SD(){var a=[].slice.call(arguments);if(!(this instanceof SD))return new RD(RD.now()+shift).toString();return a.length?new (Function.prototype.bind.apply(RD,[null].concat(a)))():new RD(RD.now()+shift)}
SD.prototype=RD.prototype;SD.now=function(){return RD.now()+shift};SD.parse=RD.parse;SD.UTC=RD.UTC;
window.Date=SD;
window.SHOPCLOCK={shift:function(){return shift},add:function(ms){shift+=ms;localStorage.setItem(K,String(shift))},reset:function(){shift=0;localStorage.removeItem(K)}};
})();
