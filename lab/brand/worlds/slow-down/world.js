/* Slow Down: the first full song world.
   Time obeys the song: verses drift in slow motion, the choruses rush, every "slow down" nearly stops.
   Lyrics are timed to the master from the lyric video (lyrics.json). Footage is the lyric video's drone work,
   only the frames with no words on them, retimed per section (sd-L.mp4 / sd-P.mp4).
   At the end the camera looks in a window and you're in the room where it was written. */
(function(){
var DIR=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
var css=`
.sdw{position:absolute;inset:0;z-index:5;overflow:hidden;background:#0d0f10;color:#fff;font-family:'Jost',system-ui,sans-serif;opacity:0;transition:opacity 1.4s ease}
.sdw.on{opacity:1}
.sdw video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 2s ease}
.sdw .tint{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 80% at 50% 40%,rgba(20,12,10,0) 40%,rgba(12,8,7,.55)),linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 60%,rgba(0,0,0,.45));transition:opacity 2s ease}
.sdw .warm{position:absolute;inset:0;pointer-events:none;background:#8a4b3d;mix-blend-mode:soft-light;opacity:.35;transition:opacity 2.5s ease}
.sdw .white{position:absolute;inset:0;pointer-events:none;background:#f7f8f8;opacity:0;transition:opacity 3s ease}
.sdw .ly{position:absolute;inset:0;pointer-events:none}
.sdw .sg{position:absolute;max-width:min(88vw,980px);display:flex;flex-direction:column;gap:.18em;opacity:1;transition:opacity .55s ease,transform 2.4s cubic-bezier(.2,.7,.2,1)}
.sdw .sg.out{opacity:0;transform:translateY(-18px)}
.sdw .sl{display:block;font-weight:300;text-transform:uppercase;line-height:1.08;letter-spacing:.1em;font-size:clamp(24px,4.6vw,58px);text-shadow:0 2px 24px rgba(0,0,0,.35);transition:letter-spacing 5s cubic-bezier(.2,.6,.2,1)}
.sdw .sl.wide{letter-spacing:.22em}
.sdw .sl .k{font-style:normal;display:inline-block;opacity:0;filter:blur(4px);transform:translateY(.25em);transition:opacity .9s ease,filter 1.2s ease,transform 1.2s cubic-bezier(.2,.7,.2,1)}
.sdw .sl .k.s{opacity:1;filter:none;transform:none}
.sdw .sl .a{font-weight:400;color:#f4b9a7}
/* the rush: lines hit fast and lean in */
.sdw.ch .sl{font-size:clamp(26px,5.4vw,70px);letter-spacing:.06em}
.sdw.ch .sl .k{filter:none;transform:translateX(.6em);transition:opacity .22s ease,transform .5s cubic-bezier(.1,.8,.2,1)}
.sdw.ch .sl .k.s{transform:none}
/* slow down: the words get huge and exhale */
.sdw .sg.sd{align-items:flex-start;gap:0}
.sdw .sg.sd .sl{font-weight:200;font-size:clamp(76px,19vw,230px);line-height:.92;letter-spacing:0;transition:letter-spacing 7s cubic-bezier(.15,.5,.25,1)}
.sdw .sg.sd .sl.wide{letter-spacing:.28em}
.sdw .sg.sd .sl.c{font-size:clamp(15px,2vw,22px);font-weight:400;letter-spacing:.34em;margin:0 0 .4em .3em;text-shadow:0 1px 10px rgba(0,0,0,.5)}
.sdw .sg.sd .sl.c.wide{letter-spacing:.34em}
.sdw .sg.sd .sl .k{transition:opacity 2.2s ease,filter 2.6s ease,transform 3s cubic-bezier(.2,.6,.2,1)}
/* the quiet verse: the white room bleeds in and the words turn to ink */
.sdw.v3 .sl{color:#1d2a2c;text-shadow:none}
.sdw.v3 .sl .a{color:#8a4b3d}
/* positions */
.sdw .p0{left:max(7vw,22px);bottom:calc(150px + env(safe-area-inset-bottom,0px))}
.sdw .p1{right:max(7vw,22px);top:18%;align-items:flex-end;text-align:right}
.sdw .p2{left:max(7vw,22px);top:20%}
.sdw .p3{left:50%;top:44%;transform:translate(-50%,-50%);align-items:center;text-align:center}
.sdw .p3.out{transform:translate(-50%,calc(-50% - 18px))}
.sdw .p4{right:max(7vw,22px);bottom:calc(160px + env(safe-area-inset-bottom,0px));align-items:flex-end;text-align:right}
/* the route: a thread of the turquoise line drawn as the song plays, a dot breathing at its head */
.sdw .route{position:absolute;left:max(7vw,22px);right:max(7vw,22px);bottom:calc(118px + env(safe-area-inset-bottom,0px));height:2px;pointer-events:none}
.sdw .route i{position:absolute;left:0;top:0;height:2px;width:0;background:#3ec9c9;box-shadow:0 0 12px rgba(62,201,201,.6)}
.sdw .route b{position:absolute;top:-4px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px rgba(62,201,201,.35),0 0 18px rgba(255,240,220,.8)}
.sdw.v3 .route b,.sdw.room .route b{background:#1d2a2c}
/* chrome */
.sdw .hud{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:calc(18px + env(safe-area-inset-top,0px)) max(6vw,18px) 0;transition:opacity .8s ease}
.sdw .hud.hide{opacity:0;pointer-events:none}
.sdw .ttl{font-size:12px;font-weight:500;letter-spacing:.24em;text-transform:uppercase;line-height:1.7;text-shadow:0 1px 8px rgba(0,0,0,.4)}
.sdw .ttl span{display:block;font-weight:300;opacity:.8}
.sdw .bk{min-height:44px;padding:0 18px;border-radius:4px;font:inherit;font-weight:500;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#fff;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.55);cursor:pointer}
.sdw.v3 .ttl,.sdw.room .ttl{color:#1d2a2c;text-shadow:none}
.sdw.v3 .bk,.sdw.room .bk{color:#1d2a2c;border-color:rgba(29,42,44,.35);background:rgba(255,255,255,.4)}
.sdw .wait{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:12px;letter-spacing:.3em;text-transform:uppercase;opacity:.7}
/* the writing room */
.sdw .room{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity 3.2s ease;color:#1d2a2c;background:#f7f8f8}
.sdw.room .room{opacity:1;pointer-events:auto}
.sdw .room .win{position:absolute;right:0;top:0;bottom:0;width:min(62vw,720px);background-size:cover;background-position:50% 40%;opacity:.95;-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%);mask-image:linear-gradient(90deg,transparent,#000 38%)}
.sdw .room .light{position:absolute;inset:0;background:radial-gradient(60% 70% at 78% 35%,rgba(255,250,240,.65),rgba(255,250,240,0) 70%),linear-gradient(180deg,rgba(247,248,248,0) 55%,#f7f8f8 80%);pointer-events:none}
.sdw .sheet{position:absolute;left:max(7vw,22px);top:calc(86px + env(safe-area-inset-top,0px));width:min(430px,78vw);padding:26px 26px 22px;background:#fffdf8;box-shadow:0 18px 50px rgba(40,30,20,.14),0 2px 6px rgba(40,30,20,.08);transform:rotate(-1.6deg);font-family:'Courier Prime','Courier New',monospace;font-size:clamp(12.5px,1.25vw,14.5px);line-height:1.55;max-height:calc(100% - 270px);overflow:auto;opacity:0;transform-origin:20% 0;transition:opacity 2.4s ease 1s,transform 3s cubic-bezier(.2,.7,.2,1) 1s}
.sdw.room .sheet{opacity:1;transform:rotate(-1.2deg) translateY(0)}
.sdw .sheet h3{margin:0 0 2px;font:700 15px/1.3 'Courier Prime','Courier New',monospace;letter-spacing:.04em}
.sdw .sheet .by{margin:0 0 14px;font-size:12px;opacity:.7}
.sdw .sheet p{margin:0}
.sdw .sheet .gap{height:.8em}
.sdw .sheet s{text-decoration:none;background:linear-gradient(transparent 52%,rgba(60,60,60,.7) 52%,rgba(60,60,60,.7) 60%,transparent 60%)}
.sdw .sheet em{font-family:'Jost',sans-serif;font-style:italic;font-weight:400;color:#8a4b3d;font-size:1.02em;margin-left:.3em}
.sdw .note{position:absolute;left:max(7vw,22px);right:max(7vw,22px);bottom:calc(140px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;opacity:0;transition:opacity 2s ease 2.2s}
.sdw.room .note{opacity:1}
.sdw .note p{margin:0;flex:1 1 260px;font-weight:300;font-size:clamp(15px,1.5vw,18px);line-height:1.5;max-width:34em}
.sdw .note button{min-height:44px;padding:0 18px;border-radius:4px;font:inherit;font-weight:500;font-size:12px;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;color:#1d2a2c;background:transparent;border:1px solid rgba(29,42,44,.4)}
.sdw .note button.main{background:#1d2a2c;color:#fff;border-color:#1d2a2c}
.sdw .note button[hidden]{display:none}
.sdw .lit{display:inline-flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
.sdw .lit:before{content:"";width:9px;height:9px;border-radius:50%;background:#3ec9c9;box-shadow:0 0 0 4px rgba(62,201,201,.2),0 0 16px rgba(62,201,201,.8)}
@media(max-width:700px){
 .sdw .room .win{width:100%;bottom:30%;opacity:.5;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}
 .sdw .sheet{top:calc(64px + env(safe-area-inset-top,0px));font-size:11.5px;padding:18px 18px 14px;max-height:calc(100% - 400px)}
 .sdw .note{bottom:calc(132px + env(safe-area-inset-bottom,0px))}
 .sdw .note p{font-size:14.5px}
}
/* Marco's original lyric video, played whole, framed like the films on the home wall */
.sdw.orig{background:#f6f7f6;color:#1d2a2c}
.sdw.orig .warm,.sdw.orig .tint,.sdw.orig .white,.sdw.orig .ly{display:none}
.sdw.orig video.main{inset:auto;left:50%;top:46%;width:min(94vw,calc(70vh*16/9));height:auto;aspect-ratio:16/9;transform:translate(-50%,-50%);object-fit:contain;border-radius:6px;box-shadow:0 40px 80px -40px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.04);background:#000}
.sdw.orig video.spill{inset:auto;left:50%;top:46%;width:min(130vw,calc(98vh*16/9));height:auto;aspect-ratio:16/9;transform:translate(-50%,-50%);object-fit:cover;filter:blur(46px) saturate(1.35);opacity:.6;pointer-events:none}
.sdw.orig .ttl{color:#1d2a2c;text-shadow:none}
.sdw.orig .bk{color:#1d2a2c;border-color:rgba(29,42,44,.35);background:rgba(255,255,255,.6)}
.sdw.orig .route b{background:#1d2a2c}
.sdw.orig .wait{color:#1d2a2c}
@media(prefers-reduced-motion:reduce){.sdw .sl,.sdw .sl .k,.sdw .sg{transition:opacity .6s ease!important;filter:none!important;transform:none!important}}
`;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
var ACC=/\b(racing|faster|soul|rushes|storm|passing|inside|ride|glow|breaking|breathe|seasons|life|mountain|conquering|stay|spinning|minute|second|day)\b/i;
var PACE={intro:4,v1:3.4,ch1:.9,sd1:8,v2:3.4,ch2:.85,sd2:8,br:4.5,v3:5.5,out:1.8,inst:1.3,tail:7};
var POS=[0,1,2,4,0,2,1,4];
// the 2020 draft, with the pencil marks the recording made
var DRAFT=[
 'Slow down, what\'s your hurry?','You\'ve been running for so long','<s>Take a second,</s> breathe it in <s>now</s>','Let it go...','You\'ve got more than you\'ve been seeing','Just slow down, look around you','The sun\'s breaking through','Feel its glow','',
 '<s>And</s> my heart <s>starts</s><em>’s been</em> racing','The world spins faster','I feel it deep in my soul','<s>It\'s</s> a river <s>rushing</s><em>rushes</em>','<s>It\'s pushing</s><em>It pushes</em> me','Further into the storm','Life keeps passing by','Every minute now','Where it\'s going, I don\'t know','<s>So</s> take a look inside','Take it for a ride','Or we <s>can just</s><em>just can</em> go and...','Slow down','',
 'Stand still, watch <em>all</em> the seasons','How they change before you','Take a minute','Breathe it in <s>now</s>','And you\'ll know','Once full of life, leaves fa-all','A circle of life that we all live','And time\'s pushing you...','We must go','',
 'There\'ll always be another mountain','Life\'s not always \'bout conquering','Every minute, every second, every day','Just plant your feet and sta-a-ay','<em>The world will find its way</em>','<em>to keep on spinning without you</em>','<em>So just breathe...</em>'];

var W=null;
function open(o){
 if(W)close(true);
 if(!document.getElementById('sdw-css')){var st=el('style');st.id='sdw-css';st.textContent=css;document.head.appendChild(st);
  var lk=el('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap';document.head.appendChild(lk)}
 var root=el('div','sdw orig');
 function mkv(c,src){var x=el('video',c);x.muted=true;x.defaultMuted=true;x.setAttribute('muted','');x.setAttribute('playsinline','');x.playsInline=true;x.preload='auto';x.src=DIR+src;return x}
 // the original lyric video, exactly as Marco made it, with its light spilling onto the white
 var g=mkv('spill','sd-orig-g.mp4'),v=mkv('main','sd-orig.mp4');
 root.appendChild(g);root.appendChild(v);root.appendChild(el('div','warm'));root.appendChild(el('div','tint'));root.appendChild(el('div','white'));
 var room=el('div','room');room.innerHTML='<div class="win" style="background-image:url(\''+DIR+'../../../../story/window.jpg\')"></div><div class="light"></div>';
 var sheet=el('div','sheet','<h3>Slow Down</h3><p class="by">Music &amp; Lyrics by Marco Palos · 2020</p>'+DRAFT.map(function(l){return l?'<p>'+l+'</p>':'<div class="gap"></div>'}).join(''));
 room.appendChild(sheet);
 var note=el('div','note','<p>The first draft, written in 2020 when the whole world was told to slow down. The pencil is what changed by the time it was recorded.</p><button class="memo" hidden>Hear how it started</button><button class="again">Play it again</button><button class="main lite">Leave a light</button>');
 room.appendChild(note);root.appendChild(room);
 var ly=el('div','ly');root.appendChild(ly);
 var route=el('div','route','<i></i><b></b>');root.appendChild(route);
 var hud=el('div','hud','<div class="ttl">Slow Down<span>Marco Palos · Chapter One</span></div><button class="bk">Back to the room</button>');root.appendChild(hud);
 var wait=el('div','wait','Breathe in...');root.appendChild(wait);
 o.root.appendChild(root);
 W={root:root,v:v,g:g,ly:ly,o:o,G:[],gi:-1,li:-1,sec:'',raf:0,hudT:0,done:false,lines:null,sections:null,memo:null};
 hud.querySelector('.bk').onclick=function(){o.onBack&&o.onBack()};
 note.querySelector('.again').onclick=function(){restart()};
 var lightBtn=note.querySelector('.lite');
 function litState(){var on=false;try{on=JSON.parse(localStorage.getItem('mp-lights')||'[]').indexOf('slow-down')>-1}catch(e){}
  if(on){lightBtn.outerHTML='<span class="lit">Your light is on this landmark</span>'}}
 lightBtn.onclick=function(){try{var a=JSON.parse(localStorage.getItem('mp-lights')||'[]');if(a.indexOf('slow-down')<0)a.push('slow-down');localStorage.setItem('mp-lights',JSON.stringify(a))}catch(e){}litState()};
 litState();
 // Marco's voice memo plays here once memo.m4a is in the folder
 var memoBtn=note.querySelector('.memo');
 W.memoBtn=memoBtn;
 // controls rest while the song plays; any touch brings them back
 function wake(){hud.classList.remove('hide');clearTimeout(W.hudT);W.hudT=setTimeout(function(){if(W&&!W.done)hud.classList.add('hide')},3200)}
 root.addEventListener('pointerdown',wake);root.addEventListener('pointermove',wake);wake();
 fetch(DIR+'lyrics.json').then(function(r){return r.json()}).then(function(d){if(!W)return;W.lines=d.lines;W.sections=d.sections;W.dur=d.dur;
  if(d.memo){var mb=W.memoBtn,mf=DIR+d.memo;mb.hidden=false;mb.onclick=function(){if(!W.memo)W.memo=new Audio(mf);if(W.memo.paused){W.memo.play().catch(function(){});mb.textContent='Pause'}else{W.memo.pause();mb.textContent='Hear how it started'}}}
  build();start()});
 requestAnimationFrame(function(){root.classList.add('on')});
}
function build(){ // group lines: a lowercase line continues the one before; in the slow-down parts a connector word starts a new stack
 var G=[],cur=null;
 W.lines.forEach(function(l,i){
  var sd=/^(sd|out)/.test(l.s),w=l.w,big=sd&&/^(slow|down|slow down)$/i.test(w.replace(/^and /i,''));
  var cont=sd?big&&cur&&cur.sd:/^[a-z]/.test(w)&&cur&&!cur.sd;
  if(sd&&/^and Slow$/.test(w)){cur={sd:true,t:l.t,s:l.s,L:[]};G.push(cur);cur.L.push({w:'and',t:l.t,c:1});cur.L.push({w:'Slow',t:l.t+.35});return}
  if(!cont){cur={sd:sd,t:l.t,s:l.s,L:[]};G.push(cur)}
  cur.L.push({w:w,t:l.t,c:sd&&!big});
 });
 G.forEach(function(g,i){var n=G[i+1],last=g.L[g.L.length-1].t,nx=n?n.t-.15:W.dur,secEnd=W.sections[g.s][1];
  g.end=g.sd?Math.min(nx,secEnd):Math.min(nx,last+4.6);
  g.pos=g.sd?[0,2,0,4,2,0][i%6]:(g.s==='br'||g.s==='v3'?(i%2?3:0):POS[i%POS.length])});
 W.G=G;
}
function T(){return W.o.time()}
function start(){loop()}
function restart(){if(!W)return;W.done=false;W.root.classList.remove('room');W.root.classList.add('orig');W.ly.innerHTML='';W.G.forEach(function(g){g.el=null});W.gi=-1;W.sec='';
 try{W.v.currentTime=0}catch(e){}W.v.style.opacity=1;W.o.play();start()}
function words(line,acc){ // split into letters for the reveal, keep words whole for wrapping
 return line.w.split(' ').map(function(w){var a=acc&&ACC.test(w);var s=w.split('').map(function(ch){return '<span class="k">'+ch.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>'}).join('');return '<span style="white-space:nowrap">'+(a?'<span class="a">'+s+'</span>':s)+'</span>'}).join(' ')}
function show(g,t){
 if(!g.el){g.el=el('div','sg p'+g.pos+(g.sd?' sd':''));W.ly.appendChild(g.el);g.shown=0}
 while(g.shown<g.L.length&&g.L[g.shown].t<=t+.05){
  var L=g.L[g.shown],ln=el('span','sl'+(L.c?' c':''),words(L,!g.sd));g.el.appendChild(ln);
  var b0=g.shown?40:260,I=ln.querySelectorAll('.k'),fast=/^ch/.test(g.s),step=g.sd?90:fast?28:42;
  [].forEach.call(I,function(x,k){setTimeout(function(){x.classList.add('s')},b0+k*step)});
  setTimeout(function(){ln.classList.add('wide')},80);
  g.shown++}
}
function hide(g){if(g.el&&!g.gone){g.gone=true;var e=g.el;e.classList.add('out');setTimeout(function(){e.remove()},1300)}}
function secOf(t){var S=W.sections;for(var k in S)if(t>=S[k][0]&&t<S[k][1])return k;return 'tail'}
function loop(){
 if(!W)return;var t=T(),v=W.v;
 if(W.o.playing()){W.root.querySelector('.wait').style.display='none';
  var vt=t+.019; // the lyric video runs 19 ms ahead of the master
  if(v.readyState>1&&Math.abs(v.currentTime-vt)>.3){try{v.currentTime=vt}catch(e){}}
  if(v.paused)v.play().catch(function(){});
  var g=W.g;if(g.readyState>1&&Math.abs(g.currentTime-vt)>.6){try{g.currentTime=vt}catch(e){}}if(g.paused)g.play().catch(function(){})}
 else{if(!v.paused)v.pause();if(!W.g.paused)W.g.pause()}
 if(W.root.classList.contains('orig')){var p0=Math.min(1,t/(W.dur||284.4)),rt0=W.root.querySelector('.route');rt0.firstChild.style.width=(p0*100)+'%';rt0.lastChild.style.left=(p0*100)+'%';W.raf=requestAnimationFrame(loop);return}
 var s=secOf(t);
 if(s!==W.sec){W.sec=s;var r=W.root;r.classList.toggle('ch',/^ch/.test(s));r.classList.toggle('v3',s==='v3');
  r.querySelector('.white').style.opacity=s==='v3'?.84:s==='tail'?1:0;
  r.querySelector('.warm').style.opacity=/^(sd|out)/.test(s)?.55:s==='v3'?0:.35;
  W.o.pace&&W.o.pace(PACE[s]||0)}
 // the window shot at 4:09 opens into the writing room
 if(t>=249.6&&!W.root.classList.contains('room')){W.root.classList.add('room');W.G.forEach(hide)}
 if(!W.root.classList.contains('room'))W.G.forEach(function(g){if(t>=g.t-.05&&t<g.end){show(g,t)}else if(t>=g.end)hide(g)});
 var p=Math.min(1,t/(W.dur||284.4));var rt=W.root.querySelector('.route');rt.firstChild.style.width=(p*100)+'%';rt.lastChild.style.left=(p*100)+'%';
 var lv=W.o.level?W.o.level():0;rt.lastChild.style.transform='scale('+(1+lv*1.4).toFixed(2)+')';
 W.raf=requestAnimationFrame(loop)}
function ended(){if(!W)return;W.done=true;W.root.classList.remove('orig');W.root.classList.add('room');try{W.g.pause()}catch(e){}W.G.forEach(hide);W.root.querySelector('.hud').classList.remove('hide');W.v.pause();W.o.pace&&W.o.pace(0);
 var rt=W.root.querySelector('.route');rt.firstChild.style.width='100%';rt.lastChild.style.left='100%'}
function close(now){if(!W)return;var w=W;W=null;cancelAnimationFrame(w.raf);clearTimeout(w.hudT);if(w.memo)w.memo.pause();w.o.pace&&w.o.pace(0);
 try{w.v.pause();w.g.pause()}catch(e){}w.root.classList.remove('on');setTimeout(function(){w.root.remove()},now?0:900)}
window.SDW={open:open,close:close,ended:ended};
})();
