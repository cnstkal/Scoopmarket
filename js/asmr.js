/* ASMR 효과음: 구슬·포장지·테이프 소리를 직접 합성해요.
   음악을 듣고 있어도 끊기지 않게 '앰비언트' 오디오로 재생하고(iOS Safari 16.4+), 쓰지 않을 때는 오디오를 바로 놓아줘요. */
(function(){
'use strict';
var SM=window.SM;
try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
var A=null,idle=0;
function ui(){try{return Object.assign({sound:true,vol:.5},JSON.parse(localStorage.getItem('scoopmarket-ui')||'{}'))}catch(e){return {sound:true,vol:.5}}}
function ctx(){if(!A){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C({latencyHint:'interactive'})}if(A.state==='suspended')A.resume();clearTimeout(idle);idle=setTimeout(function(){A&&A.state==='running'&&A.suspend()},2500);return A}
document.addEventListener('visibilitychange',function(){if(document.hidden&&A&&A.state==='running')A.suspend()});
var V=function(){var u=ui();return u.sound?(+u.vol||.5):0};
function out(a,v){var g=a.createGain();g.gain.value=v*V();g.connect(a.destination);return g}
function nbuf(a,d,shape){var n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(var i=0;i<n;i++)c[i]=(Math.random()*2-1)*(shape?shape(i/n):1);return b}
function noise(t,d,v,type,f,q,shape,f2){var a=ctx();if(!a)return;var s=a.createBufferSource(),fl=a.createBiquadFilter();s.buffer=nbuf(a,d,shape);fl.type=type;fl.frequency.setValueAtTime(f,a.currentTime+t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,a.currentTime+t+d);fl.Q.value=q||1;s.connect(fl).connect(out(a,v));s.start(a.currentTime+t)}
function ping(t,f,d,v,type){var a=ctx();if(!a)return;var o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;var T=a.currentTime+t;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(1,T+.004);g.gain.exponentialRampToValueAtTime(.0001,T+d);o.connect(g).connect(out(a,v));o.start(T);o.stop(T+d+.05)}
/* 구슬 하나가 '딸깍' 부딪히는 소리 */
function clink(t,v){var f=2400+Math.random()*2600;ping(t,f,.09,(v||.18),'sine');ping(t,f*1.51,.06,(v||.18)*.5,'sine');noise(t,.012,(v||.18)*.8,'highpass',3000,.7)}
var S={
 roll:function(){for(var i=0;i<22;i++)clink(i*.045+Math.random()*.03,.06+Math.random()*.08);noise(0,1,.05,'bandpass',1800,.6,function(x){return Math.sin(Math.PI*x)})},
 pour:function(n){n=n||6;for(var i=0;i<n*3;i++)clink(.05+i*.035+Math.random()*.04,.05+Math.random()*.12);for(var j=0;j<n;j++)ping(.25+j*.07+Math.random()*.05,320+Math.random()*120,.09,.08,'triangle')},
 bead:function(){clink(0,.22);clink(.06,.1)},
 pop:function(){noise(0,.06,.25,'bandpass',900,2,function(x){return 1-x});ping(.01,620,.14,.12,'sine')},
 bonus:function(){[0,.07,.14,.21].forEach(function(t,i){clink(t,.16+i*.02)});ping(.25,1760,.4,.06,'sine')},
 drop:function(){ping(0,140,.12,.25,'sine');noise(0,.18,.12,'lowpass',900,.7,function(x){return Math.pow(1-x,3)});noise(.03,.25,.06,'bandpass',2500,.8,function(x){return (1-x)*Math.random()})},
 paper:function(){for(var i=0;i<5;i++)noise(i*.06+Math.random()*.04,.09+Math.random()*.08,.09,'bandpass',2500+Math.random()*3500,.9,function(x){return Math.random()>.6?1-x:.2})},
 tape:function(){noise(0,.7,.22,'bandpass',600,1.2,function(x){return (.4+Math.random()*.6)*(x<.92?1:(1-x)*12)},4200);for(var i=0;i<14;i++)noise(i*.045,.01,.12,'highpass',4000,.8)},
 card:function(){noise(0,.16,.1,'highpass',3500,.6,function(x){return Math.sin(Math.PI*x)});ping(.12,1200,.08,.05)},
 seal:function(){noise(0,.05,.18,'bandpass',1400,1.5,function(x){return 1-x});ping(.02,280,.1,.1,'sine')},
 ribbon:function(){noise(0,.35,.08,'bandpass',4500,2,function(x){return Math.sin(Math.PI*x)},7000);noise(.3,.12,.06,'bandpass',3000,1.5)},
 coin:function(){ping(0,2093,.12,.1,'triangle');ping(.07,2637,.22,.1,'triangle')},
 done:function(){[0,.09,.18].forEach(function(t,i){ping(t,[1047,1319,1568][i],.35,.09,'sine')})},
 ach:function(){[0,.08,.16,.24].forEach(function(t,i){ping(t,[1568,1976,2349,3136][i],.3,.07,'triangle')})}
};
SM.sfx=function(k,a){if(!V())return;try{(S[k]||S.bead)(a)}catch(e){}};
})();
