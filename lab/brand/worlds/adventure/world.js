/* Adventure of a Lifetime: the world behind the door.
   The film is Marco and Mary's dance at Zabriskie Point (Sept 2025), filmed to this very song, so it plays in sync with the record.
   It hangs on the white like the films on the home wall, its light spilling around it; the words arrive beside it on the beat.
   Lyrics by Marco Palos & Mary Carr. Music by Marco Palos. */
(function(){
var DIR=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
var css=`
.avw{position:absolute;inset:0;z-index:5;overflow:hidden;background:#f6f4ef;color:#1f2321;font-family:'Jost',system-ui,sans-serif;opacity:0;transition:opacity 1.4s ease;--gold:#c8891e;--deep:#0e3a4a}
.avw.on{opacity:1}
.avw .sun{position:absolute;inset:-20%;background:radial-gradient(40% 40% at 50% 42%,rgba(255,214,150,.55),rgba(255,214,150,0) 70%);pointer-events:none;transition:opacity 1.2s}
.avw video{position:absolute;pointer-events:none}
.avw .spill{left:var(--fx);top:var(--fy);width:calc(var(--fw)*1.9);height:calc(var(--fh)*1.35);transform:translate(-50%,-50%);object-fit:cover;filter:blur(48px) saturate(1.4);opacity:.55}
.avw .film{left:var(--fx);top:var(--fy);width:var(--fw);height:var(--fh);transform:translate(-50%,-50%);object-fit:cover;border-radius:8px;background:#e9e3d6;box-shadow:0 50px 90px -40px rgba(60,40,10,.45),0 0 0 1px rgba(0,0,0,.04);transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.avw.big .film{transform:translate(-50%,-50%) scale(1.04)}
/* the words */
.avw .ly{position:absolute;left:var(--lx);right:var(--lr);top:var(--ly);bottom:var(--lb);display:flex;flex-direction:column;justify-content:center;gap:.35em;pointer-events:none}
.avw .ln{font-weight:300;font-size:var(--fs);line-height:1.12;letter-spacing:.04em;opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform 1s cubic-bezier(.2,.7,.2,1),color .6s}
.avw .ln.in{opacity:1;transform:none}
.avw .ln.old{opacity:.28}
.avw .ln.gone{opacity:0;transform:translateY(-12px)}
.avw .ln .k{display:inline-block;opacity:0;transform:translateY(.3em);transition:opacity .5s ease,transform .7s cubic-bezier(.2,.7,.2,1)}
.avw .ln .k.s{opacity:1;transform:none}
.avw .ln.echo{font-style:italic;color:var(--gold);font-size:calc(var(--fs)*.78)}
.avw.ch .ln:not(.echo){font-weight:400;text-transform:uppercase;letter-spacing:.1em}
.avw .ln b{font-weight:500;color:var(--gold)}
/* 4 3 2 */
.avw .count{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;font-weight:200;font-size:min(46vw,46vh);color:#fff;text-shadow:0 0 60px rgba(200,137,30,.7);opacity:0}
.avw .count.go{animation:cnt .3s ease-out}
@keyframes cnt{0%{opacity:0;transform:scale(1.25)}25%{opacity:1}100%{opacity:0;transform:scale(.92)}}
/* the boarding pass at the start, the postcard at the end */
.avw .pass{position:absolute;left:var(--lx);right:var(--lr);top:var(--py,50%);transform:translateY(var(--pt,-50%));max-width:460px;padding:22px 24px;background:#fffdf8;border-radius:6px;box-shadow:0 20px 60px -20px rgba(60,40,10,.35);border-left:6px solid var(--gold);transition:opacity 1.2s ease,transform 1.2s ease}
.avw .pass.off{opacity:0;pointer-events:none}
.avw .pass small{display:block;font-size:10.5px;font-weight:500;letter-spacing:.26em;text-transform:uppercase;color:#7a7466}
.avw .pass h2{margin:6px 0 14px;font-weight:300;font-size:clamp(22px,2.6vw,32px);letter-spacing:.06em;line-height:1.1}
.avw .pass dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:0;font-size:13px}
.avw .pass dt{color:#7a7466;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;padding-top:2px}
.avw .pass dd{margin:0;font-weight:500}
.avw .pass .route{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;font-weight:500}
.avw .pass .route i{flex:1;height:1px;background:repeating-linear-gradient(90deg,#c8891e 0 6px,transparent 6px 11px)}
.avw .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:0 24px calc(140px + var(--dock,0px));text-align:center;background:rgba(246,244,239,.86);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity 2s ease}
.avw.done .end{opacity:1;pointer-events:auto}
.avw .end p{margin:0;max-width:30em;font-weight:300;font-size:clamp(17px,2vw,22px);line-height:1.5}
.avw .end .cr{font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#7a7466;line-height:2}
.avw .end .bt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.avw button{min-height:46px;padding:0 20px;border-radius:24px;font:500 12px 'Jost',sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;border:1px solid rgba(31,35,33,.28);background:rgba(255,255,255,.7);color:#1f2321}
.avw button.main{background:#1f2321;color:#fff;border-color:#1f2321}
.avw .hud{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:calc(16px + env(safe-area-inset-top,0px)) max(5vw,16px) 0;transition:opacity .8s;z-index:3}
.avw .hud.hide{opacity:0;pointer-events:none}
.avw.tall .ttl{font-size:10.5px;letter-spacing:.18em}.avw.tall .bk{min-height:40px;padding:0 14px;font-size:11px}
.avw .ttl{font-size:12px;font-weight:500;letter-spacing:.24em;text-transform:uppercase;line-height:1.7}
.avw .ttl span{display:block;font-weight:300;opacity:.75}
.avw .bar{position:absolute;left:max(5vw,16px);right:max(5vw,16px);bottom:calc(16px + var(--dock,0px) + env(safe-area-inset-bottom,0px));height:2px;background:rgba(31,35,33,.1);pointer-events:none}
.avw .bar i{display:block;height:100%;width:0;background:var(--gold)}
.avw .wait{position:absolute;left:var(--fx);top:var(--fy);transform:translate(-50%,-50%);font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:#7a7466}
.avw.tall .pass{padding:12px 16px}.avw.tall .pass h2{font-size:20px;margin:4px 0 8px}.avw.tall .pass .route{margin-bottom:8px}.avw.tall .pass dt:nth-of-type(n+3),.avw.tall .pass dd:nth-of-type(n+3){display:none}
@media(prefers-reduced-motion:reduce){.avw .ln,.avw .ln .k{transition:opacity .4s!important;transform:none!important}.avw .count.go{animation:none}}
`;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var W=null;
function layout(){if(!W)return;var r=W.root,w=r.clientWidth,h=r.clientHeight,dock=parseFloat(getComputedStyle(r).getPropertyValue('--dock'))||0,S=r.style;
 var top=(W.hud?W.hud.offsetHeight:60)+14,usableH=h-dock-top;
 r.classList.toggle('tall',!(w>h*1.05));
 if(w>h*1.05){ // wide: the film on the left third, the words to its right
  var fh=Math.min(usableH*.86,(w*.42)*16/9),fw=fh*9/16,fx=Math.max(fw/2+w*.06,w*.32);
  S.setProperty('--fw',fw+'px');S.setProperty('--fh',fh+'px');S.setProperty('--fx',fx+'px');S.setProperty('--fy',(top+usableH/2)+'px');
  S.setProperty('--lx',(fx+fw/2+w*.05)+'px');S.setProperty('--lr',(w*.06)+'px');S.setProperty('--ly','80px');S.setProperty('--lb',(dock+60)+'px');
  S.setProperty('--fs',Math.max(22,Math.min(46,w*.028))+'px');S.setProperty('--py','50%');S.setProperty('--pt','-50%')}
 else{ // tall: the film in the middle, the words in the white beneath it
  var fh2=Math.min(usableH*.58,(w*.62)*16/9),fw2=fh2*9/16,fy=top+fh2/2;
  S.setProperty('--fw',fw2+'px');S.setProperty('--fh',fh2+'px');S.setProperty('--fx',(w/2)+'px');S.setProperty('--fy',fy+'px');
  S.setProperty('--lx','22px');S.setProperty('--lr','22px');S.setProperty('--ly',(fy+fh2/2+10)+'px');S.setProperty('--lb',(dock+30)+'px');
  S.setProperty('--fs',Math.max(18,Math.min(28,w*.058))+'px');S.setProperty('--py',(fy+fh2/2+12)+'px');S.setProperty('--pt','0px')}}
function open(o){
 if(W)close(true);
 if(!document.getElementById('avw-css')){var st=el('style');st.id='avw-css';st.textContent=css;document.head.appendChild(st)}
 var root=el('div','avw');root.style.setProperty('--dock',(o.dock||0)+'px');
 function mkv(c,src){var x=el('video',c);x.muted=true;x.defaultMuted=true;x.setAttribute('muted','');x.setAttribute('playsinline','');x.playsInline=true;x.preload='auto';x.src=DIR+src;return x}
 root.appendChild(el('div','sun'));
 var g=mkv('spill','dance-g.mp4'),v=mkv('film','dance.mp4');v.poster=DIR+'poster.jpg';root.appendChild(g);root.appendChild(v);
 var ly=el('div','ly');root.appendChild(ly);
 var pass=el('div','pass','<small>Boarding pass · Marco Palos</small><h2>Adventure of a Lifetime</h2><div class="route">Here<i></i>Anywhere with you</div><dl><dt>Lyrics</dt><dd>Marco Palos &amp; Mary Carr</dd><dt>Music</dt><dd>Marco Palos</dd><dt>Written</dt><dd>08.31.25</dd><dt>Finished</dt><dd>09.02.25</dd><dt>Filmed</dt><dd>Zabriskie Point, 09.14.25</dd></dl>');root.appendChild(pass);
 var count=el('div','count');root.appendChild(count);
 var end=el('div','end','<p>Rocking chair with a front porch view.<br>I wanna grow old with you.</p><div class="cr">Lyrics by Marco Palos &amp; Mary Carr<br>Music by Marco Palos</div><div class="bt"><button class="main again">Dance it again</button><button class="back">Back to the room</button></div>');root.appendChild(end);
 var hud=el('div','hud','<div class="ttl">Adventure of a Lifetime<span>Marco Palos · The new chapter</span></div><button class="bk">Back to the room</button>');root.appendChild(hud);
 var bar=el('div','bar','<i></i>');root.appendChild(bar);
 var wait=el('div','wait','Here we go...');root.appendChild(wait);
 o.root.appendChild(root);
 W={root:root,v:v,g:g,ly:ly,o:o,pass:pass,count:count,bar:bar.firstChild,wait:wait,hud:hud,L:null,S:null,dur:186.68,li:-1,sec:'',raf:0,hudT:0,cnt:{},done:false};
 hud.querySelector('.bk').onclick=function(){o.onBack&&o.onBack()};end.querySelector('.back').onclick=function(){o.onBack&&o.onBack()};
 end.querySelector('.again').onclick=function(){restart()};
 function wake(){hud.classList.remove('hide');clearTimeout(W.hudT);W.hudT=setTimeout(function(){if(W&&!W.done)hud.classList.add('hide')},3200)}
 root.addEventListener('pointerdown',wake);root.addEventListener('pointermove',wake);wake();
 W.onR=function(){layout()};addEventListener('resize',W.onR);layout();layout();
 fetch(DIR+'lyrics.json').then(function(r){return r.json()}).then(function(d){if(!W)return;W.L=d.lines;W.S=d.sections;W.dur=d.dur;
  if(!o.playing())o.play();loop()});
 requestAnimationFrame(function(){root.classList.add('on')});
}
function secOf(t){var S=W.S;for(var k in S)if(t>=S[k][0]&&t<S[k][1])return k;return t<1?'intro':'end'}
function words(w){var html=esc(w).replace(/adventure of a lifetime/i,function(m){return '<b>'+m+'</b>'});
 // reveal letter by letter, keep words whole
 return html.split(/(<b>|<\/b>)/).map(function(p){if(p==='<b>'||p==='</b>')return p;return p.split(' ').map(function(x){return x?'<span style="white-space:nowrap">'+x.split('').map(function(c){return '<span class="k">'+c+'</span>'}).join('')+'</span>':''}).join(' ')}).join('')}
function say(i){var l=W.L[i];if(/^count/.test(l.s))return countdown(l.s);
 var kids=W.ly.querySelectorAll('.ln:not(.gone)');
 // a new verse line clears the stack; a chorus keeps two lines on screen
 var keep=/^ch/.test(l.s)?1:/^(v|pre)/.test(l.s)&&/^[a-z]/.test(l.w)?1:0;
 for(var k=0;k<kids.length;k++){var e=kids[k];if(k<kids.length-keep){e.classList.add('gone');(function(x){setTimeout(function(){x.remove()},1100)})(e)}else e.classList.add('old')}
 var ln=el('div','ln'+(/^\(/.test(l.w)?' echo':''),words(l.w.replace(/^\(|\)$/g,'')));W.ly.appendChild(ln);
 requestAnimationFrame(function(){ln.classList.add('in');var K=ln.querySelectorAll('.k'),step=/^ch/.test(l.s)?22:34;[].forEach.call(K,function(x,j){setTimeout(function(){x.classList.add('s')},j*step)})})}
function countdown(s){if(W.cnt[s])return;W.cnt[s]=1;var c=W.count,n=['4','3','2'],gap=s==='count1'?290:520;
 n.forEach(function(x,j){setTimeout(function(){if(!W)return;c.textContent=x;c.classList.remove('go');void c.offsetWidth;c.classList.add('go')},j*gap)})}
function loop(){if(!W)return;var o=W.o,t=o.time(),v=W.v,g=W.g;
 if(o.playing()){W.wait.style.display='none';
  if(v.readyState>1&&Math.abs(v.currentTime-t)>.3){try{v.currentTime=t}catch(e){}}if(v.paused)v.play().catch(function(){});
  if(g.readyState>1&&Math.abs(g.currentTime-t)>.6){try{g.currentTime=t}catch(e){}}if(g.paused)g.play().catch(function(){})}
 else{if(!v.paused)v.pause();if(!g.paused)g.pause()}
 var s=secOf(t);if(s!==W.sec){W.sec=s;W.root.classList.toggle('ch',/^ch/.test(s));W.root.classList.toggle('big',/^ch|br/.test(s));W.pass.classList.toggle('off',s!=='intro')}
 // a jump back in time: clear the words and pick up from the line before
 if(W.li>=0&&t<W.L[W.li].t-1){W.ly.innerHTML='';W.cnt={};W.li=-1;while(W.li+1<W.L.length&&W.L[W.li+1].t<=t-3)W.li++}
 // a jump forward: skip ahead without replaying every line
 if(W.li+3<W.L.length&&W.L[W.li+3].t<=t){while(W.li+2<W.L.length&&W.L[W.li+2].t<=t)W.li++}
 while(W.li+1<W.L.length&&W.L[W.li+1].t<=t+.04){W.li++;say(W.li)}
 W.bar.style.width=(Math.min(1,t/W.dur)*100)+'%';
 W.raf=requestAnimationFrame(loop)}
function restart(){if(!W)return;W.done=false;W.root.classList.remove('done');W.ly.innerHTML='';W.li=-1;W.cnt={};W.sec='';try{W.v.currentTime=0;W.g.currentTime=0}catch(e){}W.o.play()}
function ended(){if(!W)return;W.done=true;W.root.classList.add('done');W.hud.classList.remove('hide');try{W.v.pause();W.g.pause()}catch(e){}}
function close(now){if(!W)return;var w=W;W=null;cancelAnimationFrame(w.raf);clearTimeout(w.hudT);removeEventListener('resize',w.onR);
 try{w.v.pause();w.g.pause()}catch(e){}w.root.classList.remove('on');setTimeout(function(){w.root.remove()},now?0:900)}
window.AVW={open:open,close:close,ended:ended};
})();
