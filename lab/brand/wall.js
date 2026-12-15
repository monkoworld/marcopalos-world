/* THE MOVIE WALL engine, shared by Listen and Watch.
   Films stand in a wide arc on one floor line. Swipe to look around, tap a film to face it,
   tap the one in front to step inside (walk up until it fills the space between the title and the deck).
   MovieWall({void, items:[{a:width/height, html, cover}], start, onFace(i), onTap(i), onIn(i), onOut(i)}) */
(function(){
'use strict';
function MovieWall(o){
  var V=o.void,cam=V.querySelector('.cam'),rig=V.querySelector('.rig'),root=document.documentElement;
  var items=o.items,N=items.length,START=o.start||0;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  rig.innerHTML=items.map(function(it,i){return '<div class="film'+(it.cover?' cover':'')+'" data-s="'+i+'">'+it.html+'</div>'}).join('');
  var films=[].slice.call(rig.children);
  /* the ticks under the floor */
  var tk=document.createElement('div');tk.className='ticks';tk.setAttribute('aria-hidden','true');
  tk.innerHTML=items.map(function(){return '<i></i>'}).join('');V.appendChild(tk);var ticks=[].slice.call(tk.children);
  /* the name of the film in front, flat and always readable (captions inside the 3D arc get covered by neighbours' light) */
  var nowcap=document.createElement('div');nowcap.className='nowcap';nowcap.setAttribute('aria-live','polite');V.appendChild(nowcap);
  /* light drifting in the beam */
  var rnd=(function(s){return function(){return (s=s*16807%2147483647)/2147483647}})(7);
  var du=V.querySelector('.dust');if(du)du.innerHTML=Array.from({length:26},function(){return '<i class="du" style="--x:'+(50+(rnd()-.5)*rnd()*80)+'%;--y:'+(18+rnd()*55)+'%;--s:'+(2+rnd()*rnd()*6)+'px;--o:'+(.35+rnd()*.5)+';--d:'+(10+rnd()*14)+'s;--dl:'+(-rnd()*20)+'s;--dx:'+((rnd()-.5)*90)+'px;--dy:'+((rnd()-.3)*70)+'px"></i>'}).join('');
  films.forEach(function(el,i){setTimeout(function(){el.classList.add('lit')},calm?0:700+Math.abs(i-START)*160)});

  var ready=false,ang=[],dims=[],R=800,P=800,H=400,cy=300,yaw=0,ty=0,pitch=0,tp=0,dist=0,td=0,lift=0,tl=0,raf=0,cur=-1,inside=-1,touched=false;
  var prevB=V.querySelector('.edge.l'),nextB=V.querySelector('.edge.r');

  /* the deck in the shell sits over the bottom of the room: keep clear of it */
  function deckH(){try{if(parent!==window){var d=parent.document.getElementById('deck');if(d)return Math.max(0,parent.innerHeight-d.getBoundingClientRect().top)}}catch(e){}return 0}
  function topH(){var t=document.querySelector('.top');return t?t.getBoundingClientRect().bottom:0}
  function baseH(){var b=document.querySelector('.base');return b?innerHeight-b.getBoundingClientRect().top:0}

  function size(){
    var w=V.clientWidth,h=V.clientHeight,ph=w<700;
    root.style.setProperty('--deck',deckH()+'px');
    var top=topH(),base=baseH();
    H=Math.max(200,Math.min(h-top-base-(ph?110:122),ph?w*1.18:h*.6));
    cy=top+(ph?22:30)+H/2;
    root.style.setProperty('--cy',cy+'px');root.style.setProperty('--hy',(cy+H/2+(ph?60:68))+'px');
    /* every film keeps its own shape; on a phone the one in front leaves room for its neighbours to peek in */
    dims=items.map(function(it){var a=it.a||1,fw,fh;
      if(a>1.05){fw=Math.min(H*a,ph?w*.8:w*.44);fh=fw/a}
      else if(a<.95){fh=H;fw=H*a;if(ph&&fw>w*.66){fw=w*.66;fh=fw/a}}
      else{fw=Math.min(H*.84,ph?w*.68:H*.84);fh=fw}
      return [fw,fh]});
    /* the slot is only as tall as the tallest film, so a wall of wide films sits up in the light instead of low on the floor */
    var need=Math.max.apply(null,dims.map(function(d){return d[1]}));if(need<H-2){H=need;cy=top+(ph?22:30)+H/2;root.style.setProperty('--cy',cy+'px');root.style.setProperty('--hy',(cy+H/2+(ph?60:68))+'px')}
    var maxW=Math.max.apply(null,dims.map(function(d){return d[0]}));var gap=ph?w*.07:Math.max(H*.16,maxW*.12);R=ph?w*1.15:Math.max(w*.6,H*1.7,maxW*1.9);
    var x=0;ang=dims.map(function(d){var c=x+d[0]/2;x+=d[0]+gap;return c});
    var c0=ang[START];ang=ang.map(function(a){return -(a-c0)/R*180/Math.PI});
    P=ph?R*1.25:R*2.05;cam.style.perspective=P+'px';
    films.forEach(function(el,i){var fw=dims[i][0],fh=dims[i][1];el.style.width=fw+'px';el.style.height=fh+'px';el.style.marginLeft=(-fw/2)+'px';el.style.top=(cy-fh/2)+'px';el.style.transform='rotateY('+ang[i]+'deg) translateZ('+(-R)+'px)'});
    if(inside>=0)aim(inside);
    if(cur>=0)nowcap.style.top=(cy+dims[cur][1]/2+(ph?16:20))+'px';
    draw();
  }
  /* walk up to a film: as close as fits between the title and the deck, and lift it to the middle of that space */
  function aim(i){
    var w=V.clientWidth,h=V.clientHeight,ph=w<700,fw=dims[i][0],fh=dims[i][1];
    var tEl=o.aimTop?document.querySelector(o.aimTop):null,top=(tEl?tEl.getBoundingClientRect().bottom:topH())+(ph?10:16),bottom=h-baseH()-(ph?12:18);
    var s=Math.min((ph?.92:.7)*w/fw,(bottom-top)/fh,2.4);s=Math.max(1,s);
    td=P*(1-1/s);
    tl=(top+bottom)/2-cy; /* films hang centred on the camera line, so walking up keeps them centred */
  }
  function near(){var b=0;for(var i=1;i<N;i++)if(Math.abs(ang[i]+ty)<Math.abs(ang[b]+ty))b=i;return b}
  function draw(){
    rig.style.transform='translateZ('+(R+dist)+'px) rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
    cam.style.transform=lift?'translateY('+lift+'px)':'';
    var c=near(),lim=V.clientWidth<700?64:86;
    films.forEach(function(el,i){el.classList.toggle('face',i===c);el.style.visibility=Math.abs(ang[i]+yaw)>lim?'hidden':''});
    ticks.forEach(function(t,i){t.classList.toggle('on',i===c)});
    if(prevB)prevB.disabled=c<=0;if(nextB)nextB.disabled=c>=N-1;
    if(c!==cur){cur=c;var cp=films[c].querySelector('.cap');nowcap.innerHTML=cp?cp.innerHTML:'';nowcap.style.top=(cy+dims[c][1]/2+(V.clientWidth<700?16:20))+'px';if(ready&&o.onFace)o.onFace(c)}
  }
  function tick(){var k=.09;yaw+=(ty-yaw)*k;pitch+=(tp-pitch)*k;dist+=(td-dist)*k;lift+=(tl-lift)*k;draw();
    if(Math.abs(ty-yaw)+Math.abs(tp-pitch)+Math.abs(td-dist)/20+Math.abs(tl-lift)/20>.03)raf=requestAnimationFrame(tick);else{yaw=ty;pitch=tp;dist=td;lift=tl;draw();raf=0}}
  function go(){if(calm){yaw=ty;pitch=tp;dist=td;lift=tl;draw();return}if(!raf)raf=requestAnimationFrame(tick)}
  function to(i){i=Math.max(0,Math.min(N-1,i));touched=true;if(inside>=0&&i!==inside)out();
    /* a long jump (a reel) cuts like a splice instead of whipping past every film */
    if(Math.abs(i-near())>2&&!calm){rig.animate([{opacity:1},{opacity:0,filter:'brightness(1.5) sepia(.3)'}],{duration:160,fill:'forwards'}).onfinish=function(){ty=yaw=-ang[i];draw();rig.animate([{opacity:0,filter:'brightness(1.5) sepia(.3)'},{opacity:1,filter:'none'}],{duration:420,easing:'ease-out',fill:'forwards'}).onfinish=function(){rig.getAnimations().forEach(function(a){a.cancel()})}};return}
    ty=-ang[i];go()}
  function into(i){if(inside>=0&&inside!==i)out(true);inside=i;films[i].classList.add('on');V.classList.add('inside');ty=-ang[i];aim(i);go();o.onIn&&o.onIn(i)}
  function out(quiet){if(inside<0)return;var i=inside;films[i].classList.remove('on');inside=-1;V.classList.remove('inside');td=0;tl=0;go();if(!quiet&&o.onOut)o.onOut(i);else if(o.onOut)o.onOut(i,true)}

  if(prevB)prevB.onclick=function(e){e.stopPropagation();touched=true;to(near()-1)};
  if(nextB)nextB.onclick=function(e){e.stopPropagation();touched=true;to(near()+1)};
  var down=null,moved=0;
  V.style.touchAction='none';V.addEventListener('dragstart',function(e){e.preventDefault()});
  V.addEventListener('pointerdown',function(e){if(e.target.closest('.edge,button,a,iframe'))return;touched=true;down={x:e.clientX,y:e.clientY,y0:ty,t:performance.now(),f:near(),lx:e.clientX,lt:performance.now(),vx:0};moved=0;V.classList.add('drag')});
  addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-down.x,dy=e.clientY-down.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));var nt=performance.now();if(nt-down.lt>8){down.vx=(e.clientX-down.lx)/(nt-down.lt);down.lx=e.clientX;down.lt=nt}
    if(inside>=0&&moved>14)out();
    var e1=-ang[0],e2=-ang[N-1],lo=Math.min(e1,e2)-6,hi=Math.max(e1,e2)+6;ty=Math.max(lo,Math.min(hi,down.y0-dx*(V.clientWidth<700?.17:.09)));tp=Math.max(-5,Math.min(6,-dy*.025));go()});
  addEventListener('pointerup',function(e){if(!down)return;V.classList.remove('drag');var el=document.elementFromPoint(e.clientX,e.clientY)||e.target;var t=el.closest&&el.closest('.film');
    /* 3D tilt makes phones hit the rig instead of the film: find the film by where it sits on screen, front film first */
    if(!t){var fs=[].slice.call(V.querySelectorAll('.film')),nf=fs[near()];fs.sort(function(a,b){return a===nf?-1:b===nf?1:0});
      for(var q=0;q<fs.length;q++){var r=fs[q].getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){t=fs[q];break}}}var d=down;down=null;tp=0;
    var dx=e.clientX-d.x,fast=Math.abs(d.vx)>.35||(Math.abs(dx)>40&&performance.now()-d.t<350);
    if(moved>=14&&fast&&near()===d.f){to(d.f+(dx<0?1:-1));return}
    if(moved<14&&t){var i=+t.dataset.s;if(near()===i){o.onTap?o.onTap(i):(inside===i?out():into(i))}else to(i)}else to(near())});
  addEventListener('pointercancel',function(){if(down){down=null;V.classList.remove('drag');tp=0;to(near())}});
  /* trackpad and mouse wheel: one film per flick. momentum after a step is ignored, so a scroll never flings the wall to the end */
  var wAcc=0,wLock=0;
  V.addEventListener('wheel',function(e){e.preventDefault();touched=true;if(inside>=0)return;var now=performance.now();
    var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(now<wLock){wLock=now+140;return}
    wAcc+=d;if(Math.abs(wAcc)>40){var dir=wAcc>0?1:-1;wAcc=0;wLock=now+420;var i=Math.max(0,Math.min(N-1,near()+dir));ty=-ang[i];go()}
    clearTimeout(V._w);V._w=setTimeout(function(){wAcc=0},200)},{passive:false});
  addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){touched=true;to(near()-1)}if(e.key==='ArrowRight'){touched=true;to(near()+1)}if(e.key==='Escape')out()});
  new ResizeObserver(size).observe(V);addEventListener('resize',size);size();
  setTimeout(function(){ready=true;o.onFace&&o.onFace(cur)},0);
  /* first visit: the arc drifts a little to the right and back, so a phone shows there is more to see */
  if(!calm)setTimeout(function(){if(touched||inside>=0)return;var a=START<N-1?START+1:START-1;var g=(ang[a]-ang[START])*.32;ty=-ang[START]-g;go();setTimeout(function(){if(!touched&&inside<0){ty=-ang[START];go()}},900)},2600);
  return {to:to,into:into,out:out,cur:function(){return cur},inside:function(){return inside},film:function(i){return films[i]},films:films,size:size};
}
window.MovieWall=MovieWall;
})();
