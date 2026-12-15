/* Sphere engine: the film is the main screen, the world extends past it.
   A film page sets window.SPHERE = {video, poster, title, sub, back, base, cues, end, buzz, firefly} then loads this file.
   Film keys: ground ('hills' or 'desert').
   Effect keys: fire stars streak orb flood bloom dark spirit land melt snow dust fly moon sun dawn hush night wind sweep label.
   Cue values: number, or [from,to] ramped over the cue window, or [from,to,rampStart,rampEnd,curve] (curve: power or "s" for smooth). */
{
const C=window.SPHERE||{};
{const b=new URLSearchParams(location.search).get('back');if(b&&/^(\.\.\/)+[\w\/#-]*$/.test(b))C.back=b}
document.title=(C.title||'Film')+' · Sphere';
document.body.insertAdjacentHTML('afterbegin',`<canvas id="world"></canvas><canvas id="near"></canvas><canvas id="land"></canvas><canvas id="spill"></canvas><div id="flood"></div><canvas id="fx"></canvas>
<div class="screen" id="screen"><video id="v" playsinline preload="auto" src="${C.video}" poster="${C.poster||''}"></video></div>
<canvas id="over"></canvas><canvas id="fore"></canvas><div id="bloom"></div><div class="vig"></div><div id="dark"></div>
<div class="lights">House lights down</div>
<div class="ui"><div class="top"><a href="${C.back||'../../'}">← Wall</a><span class="who"><i></i><span id="count">14</span>&nbsp;watching</span><button id="sound">Sound on</button></div>
<div class="turn">Turn your phone sideways for the full Sphere</div><div class="cue" id="cue"></div>
<button class="go" id="go" aria-label="Play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg></button>
<div class="bar" id="bar"><i id="pg"></i></div><div class="title"><b>${C.title||''}</b><span>${C.sub||'Sphere'}</span></div></div>`);
const $=id=>document.getElementById(id),v=$('v'),SC=$('screen');
const cv={},cx={};['world','near','land','spill','fx','over','fore'].forEach(k=>{cv[k]=$(k);cx[k]=cv[k].getContext('2d')});
const probe=document.createElement('canvas');probe.width=32;probe.height=18;const px=probe.getContext('2d',{willReadFrequently:true});
const Q=new URLSearchParams(location.search);
let w=0,h=0,dpr=1,scr={x:0,y:0,w:0,h:0};
function size(){dpr=Math.min(2,devicePixelRatio||1);w=innerWidth;h=innerHeight;
 cv.world.width=Math.round(w/5);cv.world.height=Math.round(h/5);
 cv.near.width=Math.round(w/2.5);cv.near.height=Math.round(h/2.5);
 cv.spill.width=Math.round(w/4);cv.spill.height=Math.round(h/4);
 ['land','fx','over','fore'].forEach(k=>{cv[k].width=w*dpr;cv[k].height=h*dpr;cx[k].setTransform(dpr,0,0,dpr,0,0)});
 rect();makeLand()}
function rect(){const r=SC.getBoundingClientRect();scr={x:r.left,y:r.top,w:r.width,h:r.height}}
addEventListener('resize',size);

/* ---- seeded noise for the hills and grass ---- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let ridges=[],blades=[];
function makeLand(){seed=7;ridges=[0,1].map(i=>{const f=[];for(let k=0;k<5;k++)f.push({a:rnd()*(i?.05:.035),fr:(k+1)*(1.1+rnd()*1.4),ph:rnd()*6});return f});
 blades=[];const n=Math.round(w/5);for(let i=0;i<n;i++)blades.push({x:i/n*(w+80)-40+rnd()*4,hh:(8+rnd()*26)*Math.min(1.4,h/700),ph:rnd()*6,lean:(rnd()-.5)*6})}
function ridgeY(i,xn){let y=0;ridges[i].forEach(f=>y+=f.a*Math.sin(xn*f.fr*Math.PI+f.ph));
 if(C.ground==='desert'){const top=i?.035:.05;y=y>top?top+(y-top)*.08:y<-top*.6?-top*.6:y*1.15} // flat-topped mesas
 return y}

/* ---- the cue track (video seconds) ---- */
const between=(t,a,b)=>t>=a&&t<b, ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))), ease=x=>x*x*(3-2*x);
const BASE=Object.assign({fire:0,stars:.15,streak:0,flood:0,orb:0,bloom:0,dark:0,spirit:0,land:0,melt:0,snow:0,dust:0,fly:0,moon:0,sun:0,dawn:0,hush:0,night:0,wind:0,sweep:0,label:''},C.base||{});
function val(x,t,a,b){if(!Array.isArray(x))return x;const[v0,v1,ra=a,rb=b,k=1]=x;let p=ramp(t,ra,rb);p=k==='s'?ease(p):Math.pow(p,k);return v0+(v1-v0)*p}
function scene(t){const s=Object.assign({},BASE);
 for(const c of C.cues||[]){const[a,b]=c.at;if(between(t,a,b))for(const k in c.set)s[k]=val(c.set[k],t,a,b)}
 if(v.ended)Object.assign(s,C.end||{});
 return s}
const cur=scene(0);

/* ---- what the picture is doing ---- */
let lum=.5,col=[80,120,170],edge={t:[40,60,110],b:[30,30,40],l:[50,60,90],r:[50,60,90]},bright=[];
function avg(d,x0,y0,x1,y1){let r=0,g=0,b=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*32+x)*4;r+=d[i];g+=d[i+1];b+=d[i+2];n++}return[r/n,g/n,b/n]}
function sample(){if(v.readyState<2)return;try{px.drawImage(v,0,0,32,18);const d=px.getImageData(0,0,32,18).data;
 col=avg(d,0,0,32,18);lum=(.3*col[0]+.59*col[1]+.11*col[2])/255;
 edge={t:avg(d,0,0,32,4),b:avg(d,0,14,32,18),l:avg(d,0,0,5,18),r:avg(d,27,0,32,18)};
 // bright warm points: where fireflies can leave the shot from
 bright=[];for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],L=.3*r+.59*g+.11*b;if(L>lum*255*1.9&&L>95&&r>=b)bright.push({u:(i/4%32+.5)/32,v:(Math.floor(i/4/32)+.5)/18,L})}
 bright.sort((a,b)=>b.L-a.L);bright=bright.slice(0,8)}catch(e){}}
setInterval(sample,120);

/* ---- what the song is doing ---- */
let ac=null,an=null,fq=null,lvl=0,bass=0,bassAvg=.2,beat=0,lastBeat=0;
function hookAudio(){if(ac){ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)();const src=ac.createMediaElementSource(v);an=ac.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.6;src.connect(an);an.connect(ac.destination);fq=new Uint8Array(an.frequencyBinCount)}catch(e){an=null}}
function listen(ts){if(!an){lvl+=((v.paused?0:lum*.6)-lvl)*.05;return}an.getByteFrequencyData(fq);let s=0,b=0;for(let i=2;i<120;i++)s+=fq[i];for(let i=1;i<7;i++)b+=fq[i];s=s/118/255;b=b/6/255;
 lvl+=(s-lvl)*.25;bass=b;bassAvg+=(b-bassAvg)*.02;
 if(b>bassAvg*1.22&&b>.45&&ts-lastBeat>280){beat=1;lastBeat=ts;
  if((cur.streak>.3||cur.fly>.5)&&navigator.vibrate)try{navigator.vibrate(18)}catch(e){}}
 beat*=.9}

/* ---- glow sprite ---- */
function sprite(r,g,b){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),gr=k.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,`rgba(255,255,255,1)`);gr.addColorStop(.12,`rgba(${r},${g},${b},.95)`);gr.addColorStop(.35,`rgba(${r},${g},${b},.35)`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);k.fillStyle=gr;k.fillRect(0,0,64,64);return c}
const SPR={fire:sprite(...(C.firefly||[255,214,100])),flake:sprite(235,245,255),mote:sprite(255,225,170),crowd:sprite(205,250,150),you:sprite(255,240,200)};
const FLY=[[255,80,220],[120,255,150],[255,205,90],[170,120,255],[90,220,255]];

/* ---- particles ---- */
const R=Math.random,P=[];
function spawn(kind){const cX=scr.x+scr.w/2,cY=scr.y+scr.h/2;
 if(kind==='fire'){ // born on a bright spot inside the shot, then it leaves the frame
  let x,y;if(bright.length&&R()<.8){const b=bright[Math.floor(R()*bright.length)];x=scr.x+b.u*scr.w;y=scr.y+b.v*scr.h}else{x=scr.x+scr.w*(.1+R()*.8);y=scr.y+scr.h*(.5+R()*.45)}
  const dx=x-cX,dy=y-cY,d=Math.hypot(dx,dy)||1;P.push({k:kind,x,y,vx:dx/d*(.35+R()*.5),vy:dy/d*(.25+R()*.4)-.12,life:0,max:520+R()*480,r:1+R()*1.6,ph:R()*6})}
 if(kind==='star')P.push({k:kind,x:R()*w,y:R()*h*.8,life:0,max:200+R()*300,r:.5+R()*1.4,ph:R()*6});
 if(kind==='streak'){const a=R()*Math.PI*2,d=Math.min(scr.w,scr.h)*.3;P.push({k:kind,x:cX+Math.cos(a)*d,y:cY+Math.sin(a)*d,a,sp:6+R()*14,life:0,max:60+R()*40,len:20+R()*80})}
 if(kind==='spark'){const a=R()*Math.PI*2;P.push({k:kind,a,max:22+R()*18,life:0,seg:[],sp:.8+R()})}
 if(kind==='snow')P.push({k:kind,x:R()*(w+200)-100,y:-10,vy:.5+R()*1.1,vx:.2+R()*.4,life:0,max:1400,r:1.5+R()*3,ph:R()*6});
 if(kind==='dust')P.push({k:kind,x:-20,y:h*(.2+R()*.7),vx:1.5+R()*3,vy:(R()-.5)*.4,life:0,max:900,r:1+R()*2.2,ph:R()*6});
 if(kind==='fly'){ // glowing butterflies that leave the shot
  let x,y;if(bright.length&&R()<.6){const b=bright[Math.floor(R()*bright.length)];x=scr.x+b.u*scr.w;y=scr.y+b.v*scr.h}else{x=scr.x+scr.w*(.15+R()*.7);y=scr.y+scr.h*(.2+R()*.7)}
  const dx=x-cX,dy=y-cY,d=Math.hypot(dx,dy)||1,sp=.6+R()*1.1;P.push({k:kind,x,y,vx:dx/d*sp,vy:dy/d*sp-.3,life:0,max:380+R()*320,r:8+R()*9,ph:R()*6,c:FLY[Math.floor(R()*FLY.length)]})}
 if(kind==='spirit')P.push({k:kind,x:scr.x+scr.w*(.2+R()*.6),y:scr.y+scr.h,vy:-(1+R()*1.5),life:0,max:160,r:30+R()*40})}

/* ---- the crowd: everyone watching right now is a firefly ---- */
let crowdN=Math.max(1,Math.min(400,+(Q.get('crowd')||14)));const crowd=[];
function place(c){c.x=R()*w;c.y=h*(.15+R()*.8);c.tx=c.x;c.ty=c.y}
for(let i=0;i<crowdN-1;i++){const c={ph:R()*6,sp:.15+R()*.25,glow:0};place(c);crowd.push(c)}
const me={x:0,y:0,tx:0,ty:0,glow:0,label:0,ph:0};let meInit=false,lastPtr=-1e9;
function outsideScreen(c,pad){if(c.x>scr.x-pad&&c.x<scr.x+scr.w+pad&&c.y>scr.y-pad&&c.y<scr.y+scr.h+pad){
 const dl=c.x-scr.x,dr=scr.x+scr.w-c.x,dt=c.y-scr.y,db=scr.y+scr.h-c.y,m=Math.min(dl,dr,dt,db);
 if(m===dl)c.tx=scr.x-pad-R()*60;else if(m===dr)c.tx=scr.x+scr.w+pad+R()*60;else if(m===dt)c.ty=scr.y-pad-R()*40;else c.ty=scr.y+scr.h+pad+R()*40}}
setInterval(()=>{if(Q.get('crowd'))return;const n=crowdN+(R()<.5?-1:1);if(n>=8&&n<=22){crowdN=n;if(n-1>crowd.length){const c={ph:R()*6,sp:.15+R()*.25,glow:0};place(c);crowd.push(c)}else crowd.pop()}$('count').textContent=crowdN},9000);
$('count').textContent=crowdN;

let mx=0,my=0;addEventListener('pointermove',e=>{mx=(e.clientX/w-.5);my=(e.clientY/h-.5);me.tx=e.clientX;me.ty=e.clientY;lastPtr=performance.now()});
addEventListener('deviceorientation',e=>{if(e.gamma!=null){mx=Math.max(-.5,Math.min(.5,e.gamma/60));my=Math.max(-.5,Math.min(.5,(e.beta-45)/80))}});
// tap the world: your firefly flares and the ones near you answer
addEventListener('pointerdown',e=>{if(e.target.closest('button,a,.bar,video'))return;me.tx=e.clientX;me.ty=e.clientY;lastPtr=performance.now();me.glow=1;
 crowd.forEach(c=>{const d=Math.hypot(c.x-e.clientX,c.y-e.clientY);if(d<w*.35)setTimeout(()=>c.glow=1,d*2.2)})});

/* ---- drawing the world ---- */
function drawMirror(k,c){ // the picture, plus mirrored copies on every side so it keeps going past the frame
 const s=c.width/w,X=scr.x*s,Y=scr.y*s,W=scr.w*s,H=scr.h*s,ox=-mx*c.width*.03,oy=-my*c.height*.03;
 k.save();k.translate(ox,oy);const ni=Math.ceil(X/W)+1,nj=Math.ceil(Y/H)+1;
 for(let i=-ni;i<=ni;i++)for(let j=-nj;j<=nj;j++){k.save();k.translate(X+i*W+W/2,Y+j*H+H/2);k.scale(i%2?-1:1,j%2?-1:1);k.drawImage(v,-W/2,-H/2,W,H);k.restore()}
 k.restore()}
function nearMask(k,c){const s=c.width/w,cX=(scr.x+scr.w/2)*s,cY=(scr.y+scr.h/2)*s,r=Math.max(scr.w,scr.h)*s*.95;
 k.save();k.globalCompositeOperation='destination-in';k.translate(cX,cY);k.scale(1,scr.h/scr.w*1.25);const g=k.createRadialGradient(0,0,r*.45,0,0,r);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(-r*2,-r*2,r*4,r*4);k.restore()}
const mix=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t));
function drawLand(t,ts){const k=cx.land;k.clearRect(0,0,w,h);if(cur.land<.01)return;k.globalAlpha=cur.land;
 const sky=edge.t,low=edge.b;
 [0,1].forEach(i=>{const base=h*(i?.86:.74),amp=Math.min(h,w*.7)*(i?.9:1.2),par=mx*(i?-60:-24),c=mix(mix(mix(low,sky,.35),C.ground==='desert'?[70,38,20]:[4,6,12],C.ground==='desert'?.45:0),[4,6,12],(i?.9:.72)+(1-(i?.9:.72))*cur.night*.8);
  k.beginPath();k.moveTo(-10,h);for(let x=-10;x<=w+10;x+=8)k.lineTo(x,base-amp*(.06+ridgeY(i,(x-par)/w)));k.lineTo(w+10,h);k.closePath();k.fillStyle=`rgb(${c})`;k.fill();
  // rim light from the sky along the ridge
  k.strokeStyle=`rgba(${mix(sky,[255,255,255],.25)},${i?.18:.28})`;k.lineWidth=1.2;k.beginPath();for(let x=-10;x<=w+10;x+=8){const y=base-amp*(.06+ridgeY(i,(x-par)/w));x<0?k.moveTo(x,y):k.lineTo(x,y)}k.stroke()});
 k.globalAlpha=1}
function drawLights(ts,cX,cY){const fx=cx.fx;
 if(cur.dawn>.01){const g=fx.createLinearGradient(0,0,w*.7,0);g.addColorStop(0,`rgba(255,196,130,${.5*cur.dawn})`);g.addColorStop(1,'rgba(255,196,130,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.sun>.01){const sx=scr.x+scr.w*.62,sy=scr.y+scr.h*.42,r=Math.max(w,h)*(.55+.2*cur.sun);const g=fx.createRadialGradient(sx,sy,0,sx,sy,r);
  g.addColorStop(0,`rgba(255,236,170,${.75*cur.sun})`);g.addColorStop(.3,`rgba(255,190,80,${.4*cur.sun})`);g.addColorStop(1,'rgba(255,150,40,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.moon>.01){const right=w-(scr.x+scr.w),mx0=right>90?scr.x+scr.w+right*.5:w*.86,my0=Math.max(46,scr.y*.5),R0=Math.min(w,h)*.045*(1+Math.max(0,cur.moon-1)*.6),al=Math.min(1,cur.moon);
  let g=fx.createRadialGradient(mx0,my0,R0*.8,mx0,my0,R0*(5+beat*1.5+Math.max(0,cur.moon-1)*6));g.addColorStop(0,`rgba(220,230,255,${.35*al})`);g.addColorStop(1,'rgba(220,230,255,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h);
  g=fx.createRadialGradient(mx0-R0*.3,my0-R0*.3,R0*.1,mx0,my0,R0);g.addColorStop(0,`rgba(255,253,240,${.95*al})`);g.addColorStop(1,`rgba(215,220,235,${.85*al})`);fx.fillStyle=g;fx.beginPath();fx.arc(mx0,my0,R0,0,7);fx.fill()}
 if(cur.sweep>.01){const cols=[[255,70,210],[80,220,255],[255,200,80]];cols.forEach((c,i)=>{const a=Math.sin(ts/1400+i*2.1)*.9,ox=w*(.2+.3*i),len=h*1.4;
  fx.save();fx.translate(ox,-20);fx.rotate(a);const g=fx.createLinearGradient(0,0,0,len);g.addColorStop(0,`rgba(${c},${.32*cur.sweep*(1+beat)})`);g.addColorStop(1,`rgba(${c},0)`);fx.fillStyle=g;fx.beginPath();fx.moveTo(-8,0);fx.lineTo(8,0);fx.lineTo(len*.16,len);fx.lineTo(-len*.16,len);fx.closePath();fx.fill();fx.restore()})}}
function drawGrass(ts){const k=cx.fore;if(cur.land<.01)return;const room=Math.max(0,h-(scr.y+scr.h)),cap=room+14;
 k.save();k.globalAlpha=cur.land;k.strokeStyle='rgb(5,6,10)';k.lineCap='round';
 const wind=.6+lvl*3.2+cur.wind*2.6,par=-mx*90;
 blades.forEach(b=>{const hh=Math.min(b.hh*(1+lvl*.4),cap),sw=Math.sin(ts/900+b.ph)*hh*.25*wind+b.lean,x=b.x+par;k.lineWidth=1.6;k.beginPath();k.moveTo(x,h+2);k.quadraticCurveTo(x+sw*.3,h-hh*.5,x+sw,h-hh);k.stroke()});
 k.restore()}

let last=0,buzzed={},pre=0,baseW=0;
function frame(ts){const dt=Math.min(50,ts-last||16)/16.7;last=ts;const t=v.currentTime;const tg=scene(t);
 for(const k in tg){if(typeof tg[k]==='number'&&k in cur){const sp=k==='melt'||k==='dark'||k==='bloom'?1:k==='land'?.03:.08;cur[k]+=(tg[k]-cur[k])*sp}else cur[k]=tg[k]}
 listen(ts);
 // the frame melts into the world at the peak of the nebula
 if(cur.melt>.001){if(!SC.classList.contains('melt'))baseW=scr.w;SC.classList.add('melt');const base=baseW,cov=Math.max(w,h*16/9)*1.04,ww=base+(cov-base)*Math.max(0,(cur.melt-.15)/.85);
  SC.style.width=ww+'px';SC.style.setProperty('--fe',(cur.melt*16).toFixed(2)+'%');SC.style.borderRadius='0';SC.style.boxShadow='none'}
 else if(SC.classList.contains('melt')){SC.classList.remove('melt');SC.style.width='';SC.style.removeProperty('--fe');SC.style.borderRadius='';SC.style.boxShadow=''}
 rect();
 if(!meInit&&w){me.x=me.tx=w*.18;me.y=me.ty=h*.82;meInit=true}
 // walls
 if(v.readyState>=2){
  const W0=cv.world,N=cv.near,S=cv.spill;
  cx.world.globalAlpha=.35;drawMirror(cx.world,W0);cx.world.globalAlpha=1; // trails a little: the room changes slower than the cut
  cx.near.clearRect(0,0,N.width,N.height);drawMirror(cx.near,N);nearMask(cx.near,N);
  cx.spill.clearRect(0,0,S.width,S.height);const s=S.width/w,k2=1.6+lvl*.5,sw=scr.w*s*k2,sh=scr.h*s*k2;cx.spill.drawImage(v,(S.width-sw)/2,(S.height-sh)/2,sw,sh)}
 cv.near.style.opacity=((1-cur.melt)*(1-.5*cur.hush)).toFixed(3);
 drawLand(t,ts);
 // particles
 const fx=cx.fx,ov=cx.over;fx.clearRect(0,0,w,h);ov.clearRect(0,0,w,h);cx.fore.clearRect(0,0,w,h);
 if(!v.paused||v.ended){
  if(R()<.14*cur.fire*dt)spawn('fire');
  if(R()<.5*cur.stars*dt)spawn('star');
  for(let i=0;i<Math.round(6*cur.streak*(1+beat)*dt);i++)spawn('streak');
  if(R()<.25*cur.orb*dt)spawn('spark');
  if(cur.spirit>.5&&R()<.04*dt)spawn('spirit');
  if(R()<.9*cur.snow*dt)spawn('snow');
  if(R()<(.4*cur.dust+.9*cur.wind)*dt)spawn('dust');
  if(R()<.45*cur.fly*(1+beat*2)*dt)spawn('fly')}
 const cX=scr.x+scr.w/2,cY=scr.y+scr.h/2;
 drawLights(ts,cX,cY);
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt;const a=Math.sin(Math.PI*Math.min(1,p.life/p.max));
  if(p.k==='fire'){p.x+=p.vx*dt+Math.sin((p.life+p.ph*60)/40)*.3;p.y+=p.vy*dt+Math.cos((p.life+p.ph*50)/55)*.2;const tw=(.55+.45*Math.sin(p.life/9+p.ph))*a,r=p.r*9;
   ov.globalAlpha=Math.min(1,tw);ov.drawImage(SPR.fire,p.x-r,p.y-r,r*2,r*2);ov.globalAlpha=1}
  else if(p.k==='star'){const tw=.5+.5*Math.sin(p.life/6+p.ph);fx.fillStyle=`rgba(230,245,255,${a*tw*(.7+lvl*.6)})`;fx.beginPath();fx.arc(p.x,p.y,p.r,0,7);fx.fill()}
  else if(p.k==='streak'){const sp=p.sp*(1+p.life/20);p.x+=Math.cos(p.a)*sp*dt;p.y+=Math.sin(p.a)*sp*dt;const tx=p.x-Math.cos(p.a)*p.len,ty=p.y-Math.sin(p.a)*p.len;
   const g=ov.createLinearGradient(tx,ty,p.x,p.y);g.addColorStop(0,'rgba(180,230,255,0)');g.addColorStop(1,`rgba(235,250,255,${.9*a})`);ov.strokeStyle=g;ov.lineWidth=1.6;ov.beginPath();ov.moveTo(tx,ty);ov.lineTo(p.x,p.y);ov.stroke()}
  else if(p.k==='spark'){const R0=Math.min(scr.w,scr.h)*.42*(1-cur.melt*.5);if(p.seg.length<p.max){const prev=p.seg.length?p.seg[p.seg.length-1]:{x:cX+Math.cos(p.a)*R0,y:cY+Math.sin(p.a)*R0};
    const ang=p.a+(R()-.5)*1.1;p.seg.push({x:prev.x+Math.cos(ang)*14*p.sp,y:prev.y+Math.sin(ang)*14*p.sp})}
   ov.strokeStyle=`rgba(170,225,255,${.8*a})`;ov.lineWidth=1.3;ov.shadowColor='rgba(120,200,255,.9)';ov.shadowBlur=12;ov.beginPath();
   ov.moveTo(cX+Math.cos(p.a)*R0,cY+Math.sin(p.a)*R0);p.seg.forEach(s=>ov.lineTo(s.x,s.y));ov.stroke();ov.shadowBlur=0}
  else if(p.k==='snow'||p.k==='dust'){const wind=1+lvl*2+cur.wind*2.5;p.x+=(p.vx*wind+Math.sin(p.life/50+p.ph)*.4)*dt;p.y+=(p.vy+Math.cos(p.life/70+p.ph)*.15)*dt;const r=p.r*(p.k==='snow'?3:4),al=p.k==='snow'?.85:.5*a;
   ov.globalAlpha=Math.min(1,al);ov.drawImage(p.k==='snow'?SPR.flake:SPR.mote,p.x-r,p.y-r,r*2,r*2);ov.globalAlpha=1;if(p.y>h+20)p.life=p.max+1}
  else if(p.k==='fly'){p.x+=(p.vx+Math.sin(p.life/22+p.ph)*.9)*dt;p.y+=(p.vy+Math.cos(p.life/17+p.ph)*.7)*dt;
   const flap=.25+.75*Math.abs(Math.sin(p.life/2.6+p.ph)),al=Math.min(1,a*(.75+beat*.5)),[r,g,b]=p.c,ang=Math.atan2(p.vy,p.vx)+Math.PI/2;
   ov.save();ov.translate(p.x,p.y);ov.rotate(ang*.3);ov.globalAlpha=al;ov.shadowColor=`rgb(${r},${g},${b})`;ov.shadowBlur=14;ov.fillStyle=`rgba(${r},${g},${b},.9)`;
   [-1,1].forEach(sd=>{ov.beginPath();ov.ellipse(sd*p.r*.55*flap,-p.r*.2,p.r*.6*flap,p.r*.75,sd*.5,0,7);ov.fill();ov.beginPath();ov.ellipse(sd*p.r*.4*flap,p.r*.45,p.r*.38*flap,p.r*.45,-sd*.4,0,7);ov.fill()});
   ov.fillStyle='rgba(255,255,255,.9)';ov.fillRect(-.8,-p.r*.6,1.6,p.r*1.2);ov.restore()}
  else if(p.k==='spirit'){p.y+=p.vy*dt;const g=ov.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(255,255,255,${.3*a})`);g.addColorStop(1,'rgba(255,255,255,0)');ov.fillStyle=g;ov.beginPath();ov.ellipse(p.x,p.y,p.r*.6,p.r,0,0,7);ov.fill()}
  if(p.life>p.max||p.x<-200||p.x>w+200||p.y<-200||p.y>h+200)P.splice(i,1)}
 // the orb: behind the screen, and a halo that crosses the frame edge
 if(cur.orb>.01){const pulse=1+.05*Math.sin(ts/180)+.08*beat,r=Math.max(scr.w,scr.h)*(.45+.25*cur.orb)*pulse;
  let g=fx.createRadialGradient(cX,cY,r*.2,cX,cY,r);g.addColorStop(0,`rgba(200,240,255,${.55*cur.orb})`);g.addColorStop(.5,`rgba(90,160,255,${.25*cur.orb})`);g.addColorStop(1,'rgba(60,80,200,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h);
  const hr=Math.hypot(scr.w,scr.h)*.5*(.85+.35*cur.orb)*pulse;g=ov.createRadialGradient(cX,cY,hr*.78,cX,cY,hr*1.15);g.addColorStop(0,'rgba(140,210,255,0)');g.addColorStop(.5,`rgba(170,230,255,${.22*cur.orb*(1+lvl)})`);g.addColorStop(1,'rgba(140,210,255,0)');ov.fillStyle=g;ov.fillRect(0,0,w,h)}
 // the crowd
 const now=performance.now(),dim=1-cur.bloom*.7;
 crowd.forEach((c,i)=>{if(R()<.004*dt){c.tx=c.x+(R()-.5)*w*.3;c.ty=Math.max(h*.1,Math.min(h*.95,c.y+(R()-.5)*h*.25))}
  outsideScreen(c,24);c.x+=(c.tx-c.x)*.004*dt+Math.sin(now/1300+c.ph)*.25;c.y+=(c.ty-c.y)*.004*dt+Math.cos(now/1700+c.ph)*.2;c.glow*=.97;
  const tw=(.45+.35*Math.sin(now/700+c.ph*3)+c.glow*.8)*dim,r=7+c.glow*8;ov.globalAlpha=Math.min(1,tw);ov.drawImage(SPR.crowd,c.x-r,c.y-r,r*2,r*2)});
 // you
 if(now-lastPtr>4000){if(R()<.006*dt){me.tx=Math.max(20,Math.min(w-20,me.x+(R()-.5)*160));me.ty=Math.max(h*.5,Math.min(h-30,me.y+(R()-.5)*100))}}
 me.x+=(me.tx-me.x)*.05*dt;me.y+=(me.ty-me.y)*.05*dt;me.glow*=.96;
 {const r=10+me.glow*14+beat*3;ov.globalAlpha=(.85+.15*Math.sin(now/500))*dim;ov.drawImage(SPR.you,me.x-r,me.y-r,r*2,r*2);ov.globalAlpha=1;
  if(me.glow>.05){ov.strokeStyle=`rgba(255,240,200,${me.glow*.6})`;ov.lineWidth=1.2;ov.beginPath();ov.arc(me.x,me.y,(1-me.glow)*120+10,0,7);ov.stroke()}
  if(me.label>0){me.label-=dt/60;ov.fillStyle=`rgba(243,239,232,${Math.min(1,me.label)*.8})`;ov.font='500 10px Jost';ov.textAlign='center';ov.fillText('YOU',me.x,me.y-18)}}
 drawGrass(ts);
 $('flood').style.opacity=cur.flood>.5?.85:0;
 $('bloom').style.opacity=cur.bloom.toFixed(3);
 // house lights
 let dark=cur.dark;if(pre){const k=(now-pre)/1000;dark=Math.max(dark,k<1.4?k/1.4*.94:Math.max(0,.94-(k-1.4)/2.6*.94));if(k>4)pre=0}
 $('dark').style.opacity=dark.toFixed(3);
 if(cur.label)$('cue').textContent=cur.label;$('cue').classList.toggle('on',!!cur.label);
 const dim2=(1-.6*cur.hush)*(1-.45*cur.night);
 cv.world.style.filter=`blur(42px) saturate(1.3) brightness(${((.42+lum*.42+lvl*.25)*dim2).toFixed(2)})`;
 cv.spill.style.opacity=((.5+lum*.45+lvl*.35)*(1-.5*cur.hush)).toFixed(2);
 if(!SC.classList.contains('melt'))SC.style.transform=`translate(calc(-50% + ${mx*-10}px),calc(-50% + ${my*-8}px))`;else SC.style.transform='translate(-50%,-50%)';
 (C.buzz||[]).forEach(bt=>{if(t>bt&&t<bt+1&&!buzzed[bt]){buzzed[bt]=1;try{navigator.vibrate&&navigator.vibrate([60,40,120,40,200])}catch(e){}}if(t<bt-4)buzzed[bt]=0});
 $('pg').style.width=(v.duration?t/v.duration*100:0)+'%';
 requestAnimationFrame(frame)}

/* ---- controls ---- */
function start(){v.muted=false;hookAudio();v.play().then(()=>document.body.classList.add('playing')).catch(()=>{v.muted=true;v.play();document.body.classList.add('playing')});pokeIdle()}
function play(){if(v.currentTime<1&&!pre&&!Q.get('t')){ // house lights down, then the world fades in
  pre=performance.now();document.body.classList.add('pre');hookAudio();me.label=6;setTimeout(()=>{document.body.classList.remove('pre');start()},1500)}else start()}
$('go').onclick=play;
v.onclick=()=>v.paused?play():v.pause();
v.onpause=()=>document.body.classList.remove('playing');
v.onended=()=>document.body.classList.remove('playing');
$('sound').onclick=()=>{v.muted=!v.muted;if(!v.muted)hookAudio()};
v.onvolumechange=()=>$('sound').textContent=v.muted?'Sound on':'Sound off';
$('bar').onclick=e=>{const r=$('bar').getBoundingClientRect();if(v.duration)v.currentTime=(e.clientX-r.left)/r.width*v.duration};
let idleT;function pokeIdle(){document.body.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>document.body.classList.add('idle'),2600)}
['pointermove','pointerdown','keydown'].forEach(e=>addEventListener(e,pokeIdle));
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();v.paused?play():v.pause()}});
const T=+Q.get('t');if(T)v.addEventListener('loadedmetadata',()=>{v.currentTime=T},{once:true});
size();requestAnimationFrame(frame);
}
