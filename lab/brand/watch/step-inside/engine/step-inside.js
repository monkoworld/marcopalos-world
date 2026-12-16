/* Step inside engine: the film is the main screen, the world extends past it.
   A film page sets window.SPHERE = {video, poster, title, sub, back, base, cues, end, buzz, firefly} then loads this file.
   Film keys: ground ('hills' or 'desert'); city {base,lights,sky, u,at,y,zoom}: a real city photo on the walls (base = dark city, lights = its lights only, sky = alpha mask above the skyline); rooms {name:{effect values}}; shots [[startSeconds,'room'],...] so the world follows the edit cut by cut.
   Room keys: tint [r,g,b] + tintA, curtain shafts ember pendant monitor wave glint rings pulse.
   Effect keys: fire stars streak orb flood bloom dark spirit land melt snow dust fly moon sun dawn hush night wind sweep label.
   Plates: film key plates {name:{base,lights,sky,u,at,y,zoom}} for several real photos (seasons); room key plate:'name' crossfades the walls (film key xfade sets the crossfade in seconds, default 1.1). fog (banks drifting low on the walls), slow (floating things hang in the air, for slow-down moments).
   City keys (need film key city): city (how much of the wall is the city), dusk (sunset sky behind the towers), lit (how many of its lights are on). Also panes (window light thrown on the wall), bokeh (soft city lights drifting on the walls).
   Film key vertical:true for a 9:16 film. Film key words:'words.json' puts the lyrics on the walls word by word; room key type picks the lettering (sand mist wave wood neon stars warm). Words on/off button; ?words=0.
   Cue values: number, or [from,to] ramped over the cue window, or [from,to,rampStart,rampEnd,curve] (curve: power or "s" for smooth). */
{
const C=window.SPHERE||{};
{const b=new URLSearchParams(location.search).get('back');if(b&&/^(\.\.\/)+[\w\/#-]*$/.test(b))C.back=b}
const INSHELL=new URLSearchParams(location.search).get('shell')==='1'&&window.top!==window;
if(INSHELL)document.addEventListener('click',e=>{const a=e.target.closest('.top a');if(!a)return;e.preventDefault();try{window.top.__filmClose()}catch(_){}},true);
document.title=(C.title||'Film')+' · Step inside';
document.body.insertAdjacentHTML('afterbegin',`<canvas id="world"></canvas><canvas id="near"></canvas><canvas id="spill"></canvas><div id="tint"></div><canvas id="land"></canvas><canvas id="city"></canvas><div id="flood"></div><canvas id="fx"></canvas>
<div class="screen" id="screen"><video id="v" playsinline preload="auto" src="${C.video}" poster="${C.poster||''}"></video></div>
<canvas id="over"></canvas><canvas id="fore"></canvas><div id="bloom"></div><div class="vig"></div><div id="dark"></div>
<div class="lights">House lights down</div>
<div class="ui"><div class="top"><a class="kc sm bare glass" href="${C.back||'../../'}">← Wall</a><button id="sound" class="kc sm bare glass">Sound on</button></div>
<div class="turn">Turn your phone sideways to step all the way inside</div><div class="cue" id="cue"></div>
<button class="go kc glass" id="go" aria-label="Play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg><span>Play</span></button>
<div class="bar" id="bar"><i id="pg"></i></div><div class="title"><b>${C.title||''}</b><span>${C.sub||'Step inside'}</span></div></div>`);
const $=id=>document.getElementById(id),v=$('v'),SC=$('screen');
if(C.vertical)document.body.classList.add('vert'); // 9:16 film: tall screen, walls left/right when wide, above/below on an upright phone
const cv={},cx={};['world','near','land','spill','fx','over','fore'].forEach(k=>{cv[k]=$(k);cx[k]=cv[k].getContext('2d')});
const nprobe=document.createElement('canvas');nprobe.width=64;nprobe.height=36;const npx=nprobe.getContext('2d',{willReadFrequently:true});let neon=[];
const probe=document.createElement('canvas');probe.width=32;probe.height=18;const px=probe.getContext('2d',{willReadFrequently:true});
const Q=new URLSearchParams(location.search);
const tiny=document.createElement('canvas'),tx=tiny.getContext('2d'),tiny2=document.createElement('canvas'),tx2=tiny2.getContext('2d');
let w=0,h=0,dpr=1,scr={x:0,y:0,w:0,h:0};
function size(){dpr=1;w=innerWidth;h=innerHeight; // glows are soft by nature: full-res canvases are wasted work
 cv.world.width=Math.round(w/5);cv.world.height=Math.round(h/5);
 cv.near.width=Math.round(w/2.5);cv.near.height=Math.round(h/2.5);
 cv.spill.width=Math.round(w/4);cv.spill.height=Math.round(h/4);
 tiny.width=Math.max(8,Math.round(w/48));tiny.height=Math.max(6,Math.round(h/48));tiny2.width=Math.max(16,Math.round(w/30));tiny2.height=Math.max(10,Math.round(h/30));
 ['land','fx','over','fore'].forEach(k=>{cv[k].width=w*dpr;cv[k].height=h*dpr;cx[k].setTransform(dpr,0,0,dpr,0,0)});
 rect();makeLand();sizeCity()}
function rect(){const r=SC.getBoundingClientRect();scr={x:r.left,y:r.top,w:r.width,h:r.height}}
addEventListener('resize',size);

/* ---- seeded noise for the hills and grass ---- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let layers=[],layerKey='',layerT=0;
// Layered land, like cut paper: 5 layers from hazy far ridges to a dark near scrub line. Smooth curves, flat fills, a soft shadow between layers.
function makeLand(){seed=7;const desert=C.ground==='desert';layers=[];const W=Math.round(w*1.2);
 for(let i=0;i<5;i++){const n=desert?7+i*2:6+i*2,pts=[];const base=h*[.64,.70,.77,.85,.93][i],amp=h*[.13,.11,.09,.07,.05][i];
  for(let k=0;k<=n;k++){let y=rnd();if(desert&&i<3){y=y>.55?.9+rnd()*.1:y>.25?.45+rnd()*.1:.12} // mesas: a few flat levels
   pts.push([k/n*W,base-amp*y])}
  layers.push({pts,base,cv:document.createElement('canvas'),W})}}
function paintLand(){const sky=edge.t,low=edge.b,desert=C.ground==='desert',night=cur.night;
 const key=[...sky,...low].map(q=>Math.round(q/12)).join()+','+Math.round(night*10);if(key===layerKey)return;layerKey=key;
 const warm=desert?[150,88,52]:[40,60,52],haze=mix(sky,[255,255,255],.25);
 layers.forEach((L,i)=>{const c=L.cv;c.width=L.W;c.height=h;const k=c.getContext('2d'),d=i/4;
  let col=mix(mix(haze,warm,.25+d*.5),[10,8,14],d*.72);col=mix(col,[12,15,30],night*(.82+d*.15));const top=mix(col,[255,255,255],.12*(1-d)),bot=mix(col,[0,0,0],.25);
  k.clearRect(0,0,L.W,h);k.beginPath();k.moveTo(-20,h);const P=L.pts;k.lineTo(P[0][0]-20,P[0][1]);
  for(let j=0;j<P.length-1;j++){const mxp=(P[j][0]+P[j+1][0])/2,myp=(P[j][1]+P[j+1][1])/2;
   if(desert&&i<3){k.lineTo(P[j][0]+ (P[j+1][0]-P[j][0])*.2,P[j][1]);k.quadraticCurveTo(mxp,P[j][1],mxp,myp)} // flat top, rounded shoulder
   else k.quadraticCurveTo(P[j][0],P[j][1],mxp,myp)}
  k.lineTo(L.W+20,P[P.length-1][1]);k.lineTo(L.W+20,h);k.closePath();
  const g=k.createLinearGradient(0,L.base-h*.15,0,h);g.addColorStop(0,`rgb(${top})`);g.addColorStop(1,`rgb(${bot})`);
  k.shadowColor='rgba(0,0,0,.35)';k.shadowBlur=22;k.shadowOffsetY=-6;k.fillStyle=g;k.fill()})}
/* ---- the city / the place: real photos of the place on the walls ----
   Film key city {base,lights,sky,u,at,y,zoom} is one plate. Film key plates {name:{same keys}} holds several (seasons, times of day);
   room or cue key plate:'name' crossfades the walls to that plate. The first plate listed is where the film starts. */
const PLS=C.plates||(C.city?{_:C.city}:null),PL={};let cityKey='';
if(PLS)for(const n in PLS){const q=PLS[n],o={base:new Image(),lights:new Image(),sky:new Image(),u:q.u??.5,at:q.at??.5,y:q.y??.3,zoom:q.zoom||1.3};
 o.base.src=q.base;if(q.lights)o.lights.src=q.lights;if(q.sky)o.sky.src=q.sky;[o.base,o.lights,o.sky].forEach(im=>im.onload=()=>cityKey='');PL[n]=o}
const CY=PLS?1:null;let plNow=PLS?Object.keys(PL)[0]:null,plFrom=null,xf=1,xfT=0;
const cityCv=document.getElementById('city'),cityK=cityCv.getContext('2d'),skyTmp=document.createElement('canvas'),skyK=skyTmp.getContext('2d');
function sizeCity(){if(!CY)return;const q=w<900?Math.min(2,devicePixelRatio||1):.5; // phones: the walls fill most of the screen, so draw them sharp
 cityCv.width=skyTmp.width=Math.round(w*q);cityCv.height=skyTmp.height=Math.round(h*q);cityKey=''}
const ok=im=>im.complete&&im.naturalWidth;
function paintPlate(o,alpha){const W=cityCv.width,H=cityCv.height,iw=o.base.naturalWidth,ih=o.base.naturalHeight,sc=Math.max(W*o.zoom/iw,H*1.08/ih),pw=iw*sc,ph=ih*sc;
 const ox=Math.min(0,Math.max(W-pw,W*o.at-o.u*pw)),oy=Math.min(0,Math.max(H-ph,H*o.y-o.y*ph)),k=cityK;
 k.globalCompositeOperation='source-over';k.globalAlpha=alpha;k.drawImage(o.base,ox,oy,pw,ph);
 if(cur.dusk>.01&&ok(o.sky)){ // sunset behind the real skyline: only where the photo is sky
  skyK.globalCompositeOperation='source-over';skyK.clearRect(0,0,W,H);const g=skyK.createLinearGradient(0,oy,0,oy+ph*.34);
  g.addColorStop(0,'rgb(84,92,150)');g.addColorStop(.55,'rgb(205,128,124)');g.addColorStop(1,'rgb(248,170,112)');skyK.fillStyle=g;skyK.fillRect(0,0,W,H);
  skyK.globalCompositeOperation='destination-in';skyK.drawImage(o.sky,ox,oy,pw,ph);k.globalAlpha=cur.dusk*alpha;k.drawImage(skyTmp,0,0)}
 if(ok(o.lights)){k.globalCompositeOperation='lighter';k.globalAlpha=Math.min(1,cur.lit*1.15)*alpha;k.drawImage(o.lights,ox,oy,pw,ph)}
 k.globalCompositeOperation='source-over';k.globalAlpha=1}
function drawCity(){if(!CY){cityCv.style.opacity=0;return}
 const nowT=performance.now();
 if(cur.plate&&PL[cur.plate]&&cur.plate!==plNow){plFrom=xf<.5?plFrom:plNow;plNow=cur.plate;xf=0;xfT=nowT}
 if(xf<1)xf=Math.min(1,(nowT-xfT)/(C.xfade?C.xfade*1000:1100)); // about a second between seasons (film key xfade: seconds, for slower section changes), in real time even on a slow phone
 const A=PL[plNow];if(!ok(A.base)){cityCv.style.opacity=0;return}
 cityCv.style.opacity=(cur.city*(1-.45*cur.hush)).toFixed(3);
 cityCv.style.transform=`scale(1.06) translate(${(-mx*14).toFixed(1)}px,${(-my*10).toFixed(1)}px)`;
 if(cur.city<.01)return;
 const key=[Math.round(cur.dusk*40),Math.round(cur.lit*50),cityCv.width,cityCv.height,plNow,plFrom,Math.round(xf*40)].join();if(key===cityKey)return;cityKey=key;
 cityK.clearRect(0,0,cityCv.width,cityCv.height);
 const B=plFrom&&PL[plFrom];if(B&&xf<1&&ok(B.base)){paintPlate(B,1);paintPlate(A,ease(xf))}else paintPlate(A,1)}
// fog: soft banks drifting low across the walls (cheap: one small canvas scaled up, never over the picture's middle)
const fogCv=document.createElement('canvas');fogCv.width=256;fogCv.height=64;
{const k=fogCv.getContext('2d');let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<26;i++){const x=r()*256,y=20+r()*34,rx=24+r()*46,ry=8+r()*12;
  [x-256,x,x+256].forEach(xx=>{const g=k.createRadialGradient(xx,y,0,xx,y,rx);g.addColorStop(0,'rgba(238,242,246,.5)');g.addColorStop(1,'rgba(238,242,246,0)');k.save();k.translate(xx,y);k.scale(1,ry/rx);k.translate(-xx,-y);k.fillStyle=g;k.fillRect(xx-rx,y-rx,rx*2,rx*2);k.restore()})}}
function drawFog(fx,ts){if(cur.fog<.01)return;
 [[.42,.0000095,1.1,.75],[.6,.000016,1.5,1]].forEach(([y0,sp,sc,al])=>{const fw=w*sc,fh=h*.5*sc,off=((ts*sp*(1-.7*cur.slow))%1)*fw;
  fx.globalAlpha=cur.fog*al;for(let x=-off;x<w;x+=fw)fx.drawImage(fogCv,x,h*y0,fw+1,fh)});fx.globalAlpha=1}
// window light from tall factory windows, thrown across the wall
const paneCv=document.createElement('canvas');let paneW=0;
function paintPanes(){paneW=w;paneCv.width=w;paneCv.height=h;const k=paneCv.getContext('2d');k.translate(w*.02,h*.1);k.transform(1,.12,-.35,1,0,0);
 const pw=Math.max(w*.24,180),ph=h*.64,cols=4,rows=5;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=i*pw/cols,y=j*ph/rows,g=k.createLinearGradient(0,y,0,y+ph/rows);
  g.addColorStop(0,'rgba(255,196,120,.22)');g.addColorStop(1,'rgba(255,170,90,.08)');k.fillStyle=g;k.fillRect(x+3,y+3,pw/cols-6,ph/rows-6)}}
// bokeh: the out-of-focus city lights from the film, drifting on the walls (never over the picture)
const BOK=[[255,190,110],[255,120,90],[255,230,190],[255,160,80]].map(c=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const k=cv.getContext('2d'),g=k.createRadialGradient(64,64,38,64,64,64);
 g.addColorStop(0,`rgba(${c},.34)`);g.addColorStop(.85,`rgba(${c},.24)`);g.addColorStop(1,`rgba(${c},0)`);k.fillStyle=g;k.fillRect(0,0,128,128);return cv});
let orbs=[];
function drawBokeh(fx,ts){if(cur.bokeh<.01)return;
 if(!orbs.length)for(let i=0;i<9;i++)orbs.push({u:Math.random(),v:.08+Math.random()*.84,r:.035+Math.random()*.05,c:i%4,ph:Math.random()*6});
 orbs.forEach(o=>{const x=(o.u+Math.sin(ts/9000+o.ph)*.012)*w,y=(o.v+Math.cos(ts/11000+o.ph)*.01)*h,r=o.r*Math.min(w,h)*(1+lvl*.15);
  if(x+r*.4>scr.x&&x-r*.4<scr.x+scr.w&&y+r*.4>scr.y&&y-r*.4<scr.y+scr.h)return;
  fx.globalAlpha=cur.bokeh*(.75+.25*Math.sin(ts/1600+o.ph));fx.drawImage(BOK[o.c],x-r,y-r,r*2,r*2)});fx.globalAlpha=1}

/* ---- the cue track (video seconds) ---- */
const between=(t,a,b)=>t>=a&&t<b, ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))), ease=x=>x*x*(3-2*x);
const BASE=Object.assign({fire:0,stars:.15,streak:0,flood:0,orb:0,bloom:0,dark:0,spirit:0,land:0,melt:0,snow:0,dust:0,fly:0,moon:0,sun:0,dawn:0,hush:0,night:0,wind:0,sweep:0,city:0,dusk:0,lit:0,fog:0,slow:0,plate:'',panes:0,bokeh:0,flash:0,bulbs:0,curtain:0,shafts:0,ember:0,pendant:0,monitor:0,wave:0,glint:0,rings:0,pulse:0,tintA:0,tint:[0,0,0],label:'',type:''},C.base||{});
function val(x,t,a,b){if(!Array.isArray(x))return x;const[v0,v1,ra=a,rb=b,k=1]=x;let p=ramp(t,ra,rb);p=k==='s'?ease(p):Math.pow(p,k);return v0+(v1-v0)*p}
const SHOTS=(C.shots||[]).slice().sort((a,b)=>a[0]-b[0]);
function roomAt(t){let r=null;for(const sh of SHOTS){if(sh[0]<=t)r=sh[1];else break}return r}
function scene(t){const s=Object.assign({},BASE);const rm=roomAt(t);if(rm&&C.rooms&&C.rooms[rm])Object.assign(s,C.rooms[rm]);s.room=rm;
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
 bright.sort((a,b)=>b.L-a.L);bright=bright.slice(0,8);
 if(cur.fly>.05){npx.drawImage(v,0,0,64,36);const n=npx.getImageData(0,0,64,36).data;neon=[];
  for(let i=0;i<n.length;i+=4){const r=n[i],g=n[i+1],b=n[i+2],M=Math.max(r,g,b),m=Math.min(r,g,b);if(M<165||(M-m)/M<.5)continue;
   let hu=M===r?((g-b)/(M-m))*60:M===g?(2+(b-r)/(M-m))*60:(4+(r-g)/(M-m))*60;if(hu<0)hu+=360;if(hu>12&&hu<70)continue; // skip warm oranges: wood, skin, fire
   neon.push({u:(i/4%64+.5)/64,v:(Math.floor(i/4/64)+.5)/36,c:[r,g,b]})}
  if(neon.length>14){neon.sort(()=>R()-.5);neon=neon.slice(0,14)}}else neon=[]}catch(e){}}
setInterval(sample,90);

/* ---- what the song is doing ---- */
let ac=null,an=null,fq=null,td=null,lvl=0,bass=0,bassAvg=.2,beat=0,lastBeat=0;
function hookAudio(){if(ac){ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)();const src=ac.createMediaElementSource(v);an=ac.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.6;src.connect(an);an.connect(ac.destination);fq=new Uint8Array(an.frequencyBinCount);td=new Uint8Array(an.fftSize)}catch(e){an=null}}
function listen(ts){if(!an){lvl+=((v.paused?0:lum*.6)-lvl)*.05;return}an.getByteFrequencyData(fq);let s=0,b=0;for(let i=2;i<120;i++)s+=fq[i];for(let i=1;i<7;i++)b+=fq[i];s=s/118/255;b=b/6/255;
 lvl+=(s-lvl)*.25;bass=b;bassAvg+=(b-bassAvg)*.02;
 if(b>bassAvg*1.22&&b>.45&&ts-lastBeat>280){beat=1;lastBeat=ts;
  if((cur.streak>.3||cur.fly>.5)&&navigator.vibrate)try{navigator.vibrate(18)}catch(e){}}
 beat*=.9}

/* ---- glow sprite ---- */
function sprite(r,g,b){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),gr=k.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,`rgba(255,255,255,1)`);gr.addColorStop(.12,`rgba(${r},${g},${b},.95)`);gr.addColorStop(.35,`rgba(${r},${g},${b},.35)`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);k.fillStyle=gr;k.fillRect(0,0,64,64);return c}
const SPR={fire:sprite(...(C.firefly||[255,214,100])),flake:sprite(235,245,255),mote:sprite(255,225,170),crowd:sprite(205,250,150),you:sprite(255,240,200),bulb:sprite(255,190,110),ember:sprite(255,140,50)};
// snow: a small soft flake with no hard white core
SPR.snow=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const k=c.getContext('2d'),g=k.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(245,250,255,.55)');g.addColorStop(1,'rgba(240,246,255,0)');k.fillStyle=g;k.fillRect(0,0,32,32);return c})();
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
 if(kind==='fly'){ // the video's own butterflies leave the shot, from where they are in the picture
  if(!neon.length)return;const b=neon[Math.floor(R()*neon.length)],x=scr.x+b.u*scr.w,y=scr.y+b.v*scr.h;const c=b.c.map(q=>Math.min(255,Math.round(q*1.15)));
  const dx=x-cX,dy=y-cY,d=Math.hypot(dx,dy)||1,sp=.35+R()*.5;P.push({k:kind,x,y,vx:dx/d*sp,vy:dy/d*sp-.15,life:0,max:520+R()*360,r:6+R()*5,ph:R()*6,c})}
 if(kind==='ember')P.push({k:kind,x:w*(.15+R()*.7),y:h+5,vx:(R()-.5)*.5,vy:-(.6+R()*1.2),life:0,max:260+R()*200,r:1+R()*1.6,ph:R()*6});
 if(kind==='ring')P.push({k:kind,life:0,max:110,r0:Math.hypot(scr.w,scr.h)*.5});
 if(kind==='spirit')P.push({k:kind,x:scr.x+scr.w*(.2+R()*.6),y:scr.y+scr.h,vy:-(1+R()*1.5),life:0,max:160,r:30+R()*40})}

/* ---- the crowd: everyone watching right now is a firefly ---- */
let crowdN=Math.max(1,Math.min(400,+(Q.get('crowd')||14)));const crowd=[];
function place(c){c.x=R()*w;c.y=h*(.15+R()*.8);c.tx=c.x;c.ty=c.y}
for(let i=0;i<crowdN-1;i++){const c={ph:R()*6,sp:.15+R()*.25,glow:0};place(c);crowd.push(c)}
const me={x:0,y:0,tx:0,ty:0,glow:0,label:0,ph:0};let meInit=false,lastPtr=-1e9;
function outsideScreen(c,pad){if(c.x>scr.x-pad&&c.x<scr.x+scr.w+pad&&c.y>scr.y-pad&&c.y<scr.y+scr.h+pad){
 const dl=c.x-scr.x,dr=scr.x+scr.w-c.x,dt=c.y-scr.y,db=scr.y+scr.h-c.y,m=Math.min(dl,dr,dt,db);
 if(m===dl)c.tx=scr.x-pad-R()*60;else if(m===dr)c.tx=scr.x+scr.w+pad+R()*60;else if(m===dt)c.ty=scr.y-pad-R()*40;else c.ty=scr.y+scr.h+pad+R()*40}}
setInterval(()=>{if(Q.get('crowd'))return;const n=crowdN+(R()<.5?-1:1);if(n>=8&&n<=22){crowdN=n;if(n-1>crowd.length){const c={ph:R()*6,sp:.15+R()*.25,glow:0};place(c);crowd.push(c)}else crowd.pop()}const ce=$('count');if(ce)ce.textContent=crowdN},9000);
{const ce=$('count');if(ce)ce.textContent=crowdN}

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
function drawLand(t,ts){const k=cx.land;k.clearRect(0,0,w,h);if(cur.land<.01||!layers.length)return;
 if(ts-layerT>250){layerT=ts;paintLand()}k.globalAlpha=cur.land;
 layers.forEach((L,i)=>{const par=-mx*(8+i*16),sway=i===4?Math.sin(ts/1100)*cur.wind*.04:0;
  if(sway){k.save();k.transform(1,0,sway,1,-sway*h,0);k.drawImage(L.cv,-w*.1+par,0);k.restore()}else k.drawImage(L.cv,-w*.1+par,0)});
 k.globalAlpha=1}
const FLASH=[[255,170,60],[255,80,150],[60,210,200],[160,100,255],[255,215,90]],flashes=[];let lastFlashBeat=0,flashTick=0;
function drawLights(ts,cX,cY){const fx=cx.fx;
 if(cur.flash>.01){const hit=(an&&lastBeat!==lastFlashBeat&&ts-lastBeat<60)||((!an||v.muted)&&ts-flashTick>480);
  if(hit){lastFlashBeat=lastBeat;flashTick=ts;const zones=[[scr.x*.5,cY],[scr.x+scr.w+(w-scr.x-scr.w)*.5,cY],[cX,scr.y*.4],[cX,h-(h-scr.y-scr.h)*.4],[w*.12,h*.15],[w*.88,h*.85]];
   const z=zones[Math.floor(R()*zones.length)];flashes.push({x:z[0],y:z[1],c:FLASH[Math.floor(R()*FLASH.length)],t:ts})}
  for(let i=flashes.length-1;i>=0;i--){const f=flashes[i],q=(ts-f.t)/320;if(q>1){flashes.splice(i,1);continue}
   const r=Math.max(w,h)*.55,g=fx.createRadialGradient(f.x,f.y,0,f.x,f.y,r);g.addColorStop(0,`rgba(${f.c},${.55*cur.flash*(1-q)})`);g.addColorStop(1,`rgba(${f.c},0)`);fx.fillStyle=g;fx.fillRect(0,0,w,h)}}
 if(cur.bulbs>.01){const k=cx.fore,y0=Math.max(16,scr.y*.42),sag=Math.min(70,scr.y*.4+24),n=Math.max(10,Math.round(w/64)),chase=(an&&!v.muted?Math.floor(lastBeat/100):Math.floor(ts/480))%2;
  const yAt=u=>y0+sag*4*u*(1-u)*.6+Math.sin(u*Math.PI*4)*sag*.12; // a string of party bulbs draped across the top of the room
  k.globalAlpha=cur.bulbs*.8;k.strokeStyle='rgba(20,14,10,.9)';k.lineWidth=1.5;k.beginPath();for(let i=0;i<=60;i++){const u=i/60;i?k.lineTo(u*w,yAt(u)):k.moveTo(0,yAt(0))}k.stroke();
  for(let i=0;i<n;i++){const u=(i+.5)/n,x=u*w,y=yAt(u)+6,on=(i%2===chase)?1:.3,r=8+on*7;
   k.globalAlpha=cur.bulbs*(.35+.65*on);k.drawImage(SPR.bulb,x-r*1.6,y-r*1.6,r*3.2,r*3.2);k.fillStyle=`rgba(255,${200+on*40},${150+on*70},${.6+.4*on})`;k.beginPath();k.arc(x,y,2.6+on*1.4,0,7);k.fill()}k.globalAlpha=1}
 if(cur.curtain>.01){[[0,scr.x],[scr.x+scr.w,w]].forEach(([a,b])=>{const ww=b-a;if(ww<20)return;for(let i=0;i<5;i++){const x=a+ww*(i+.5)/5+Math.sin(ts/2200+i*1.7)*ww*.06,bw=ww*.12;
  const g=fx.createLinearGradient(x-bw,0,x+bw,0);g.addColorStop(0,'rgba(255,248,235,0)');g.addColorStop(.5,`rgba(255,248,235,${.16*cur.curtain})`);g.addColorStop(1,'rgba(255,248,235,0)');fx.fillStyle=g;fx.fillRect(x-bw,0,bw*2,h)}})}
 if(cur.shafts>.01){for(let i=0;i<5;i++){const x0=((i/5+ts/90000)%1.2-.1)*w,bw=w*.05;fx.save();fx.translate(x0,-10);fx.transform(1,0,.55,1,0,0);
  const g=fx.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(255,214,140,${.2*cur.shafts})`);g.addColorStop(1,'rgba(255,214,140,0)');fx.fillStyle=g;fx.fillRect(0,0,bw,h+20);fx.restore()}}
 if(cur.ember>.01){const g=fx.createRadialGradient(cX,h+h*.1,0,cX,h+h*.1,Math.max(w,h)*.7);g.addColorStop(0,`rgba(255,120,40,${.38*cur.ember*(1+lvl*.8)})`);g.addColorStop(1,'rgba(255,90,20,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.pendant>.01){const py=Math.max(0,scr.y-30),g=fx.createRadialGradient(cX,py,0,cX,py,scr.w*.75);g.addColorStop(0,`rgba(255,214,150,${.5*cur.pendant})`);g.addColorStop(1,'rgba(255,190,110,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.monitor>.01){const g=fx.createRadialGradient(cX,cY,scr.w*.3,cX,cY,Math.max(w,h)*.8);g.addColorStop(0,`rgba(90,150,255,${.35*cur.monitor})`);g.addColorStop(1,'rgba(60,110,255,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.wave>.01){const ys=[scr.y*.5,scr.y+scr.h+(h-scr.y-scr.h)*.5].filter(y=>y>18&&y<h-10);if(an&&td)an.getByteTimeDomainData(td);
  fx.lineJoin='round';
  ys.forEach((y,k)=>{fx.beginPath();const N=160;for(let i=0;i<=N;i++){const x=i/N*w,d=td?(td[Math.floor(i/N*(td.length-1))]-128)/128:Math.sin(i/6+ts/200)*lvl;const yy=y+d*Math.min(60,(k?h-scr.y-scr.h:scr.y)*.4);i?fx.lineTo(x,yy):fx.moveTo(x,yy)}fx.strokeStyle=`rgba(110,180,255,${.22*cur.wave})`;fx.lineWidth=7;fx.stroke();fx.strokeStyle=`rgba(170,215,255,${.8*cur.wave})`;fx.lineWidth=1.6;fx.stroke()})}
 if(cur.glint>.01){const x0=((ts/2800)%1.6-.3)*w;fx.save();fx.translate(x0,0);fx.transform(1,0,-.4,1,0,0);const g=fx.createLinearGradient(-60,0,60,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,250,235,${.3*cur.glint})`);g.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=g;fx.fillRect(-60,0,120,h);fx.restore()}
 if(cur.dawn>.01){const g=fx.createLinearGradient(0,0,w*.7,0);g.addColorStop(0,`rgba(255,196,130,${.5*cur.dawn})`);g.addColorStop(1,'rgba(255,196,130,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.sun>.01){const sx=scr.x+scr.w*.62,sy=scr.y+scr.h*.42,r=Math.max(w,h)*(.55+.2*cur.sun);const g=fx.createRadialGradient(sx,sy,0,sx,sy,r);
  g.addColorStop(0,`rgba(255,236,170,${.75*cur.sun})`);g.addColorStop(.3,`rgba(255,190,80,${.4*cur.sun})`);g.addColorStop(1,'rgba(255,150,40,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h)}
 if(cur.moon>.01){const right=w-(scr.x+scr.w),mx0=right>90?scr.x+scr.w+right*.5:w*.86,my0=Math.max(46,scr.y*.5),R0=Math.min(w,h)*.045*(1+Math.max(0,cur.moon-1)*.6),al=Math.min(1,cur.moon);
  let g=fx.createRadialGradient(mx0,my0,R0*.8,mx0,my0,R0*(5+beat*1.5+Math.max(0,cur.moon-1)*6));g.addColorStop(0,`rgba(220,230,255,${.35*al})`);g.addColorStop(1,'rgba(220,230,255,0)');fx.fillStyle=g;fx.fillRect(0,0,w,h);
  g=fx.createRadialGradient(mx0-R0*.3,my0-R0*.3,R0*.1,mx0,my0,R0);g.addColorStop(0,`rgba(255,253,240,${.95*al})`);g.addColorStop(1,`rgba(215,220,235,${.85*al})`);fx.fillStyle=g;fx.beginPath();fx.arc(mx0,my0,R0,0,7);fx.fill()}
 if(cur.sweep>.01){const cols=[[255,70,210],[80,220,255],[255,200,80]];cols.forEach((c,i)=>{const a=Math.sin(ts/1400+i*2.1)*.9,ox=w*(.2+.3*i),len=h*1.4;
  fx.save();fx.translate(ox,-20);fx.rotate(a);const g=fx.createLinearGradient(0,0,0,len);g.addColorStop(0,`rgba(${c},${.32*cur.sweep*(1+beat)})`);g.addColorStop(1,`rgba(${c},0)`);fx.fillStyle=g;fx.beginPath();fx.moveTo(-8,0);fx.lineTo(8,0);fx.lineTo(len*.16,len);fx.lineTo(-len*.16,len);fx.closePath();fx.fill();fx.restore()})}}
function drawGrass(ts){}

let fc=0,LOW=false,slowT=0,tintC=[0,0,0],last=0,buzzed={},pre=0,baseW=0;
function frame(ts){const raw=ts-last;const dt=Math.min(50,raw||16)/16.7;last=ts;
 if(!v.paused&&raw>30){slowT+=raw}else slowT=Math.max(0,slowT-raw*.5);if(!LOW&&slowT>2500)LOW=true; // a slow device drops to a lighter mode on its own
 const t=v.currentTime;const tg=scene(t);
 for(const k in tg){if(typeof tg[k]==='number'&&k in cur){const sp=k==='melt'||k==='dark'||k==='bloom'?1:.3;cur[k]+=(tg[k]-cur[k])*sp}else if(k!=='tint')cur[k]=tg[k]}
 tintC=tintC.map((q,i)=>q+((tg.tint||[0,0,0])[i]-q)*.3);
 listen(ts);
 // the frame melts into the world at the peak of the nebula
 if(cur.melt>.001){if(!SC.classList.contains('melt'))baseW=C.vertical?scr.h:scr.w;SC.classList.add('melt');const base=baseW,cov=C.vertical?base*1.35:Math.max(w,h*16/9)*1.04,ww=base+(cov-base)*Math.max(0,(cur.melt-.15)/.85);
  if(C.vertical)SC.style.height=ww+'px';else SC.style.width=ww+'px';SC.style.setProperty('--fe',(cur.melt*16).toFixed(2)+'%');SC.style.borderRadius='0';SC.style.boxShadow='none'}
 else if(SC.classList.contains('melt')){SC.classList.remove('melt');SC.style.width='';SC.style.height='';SC.style.removeProperty('--fe');SC.style.borderRadius='';SC.style.boxShadow=''}
 rect();
 if(!meInit&&w){me.x=me.tx=w*.18;me.y=me.ty=h*.82;meInit=true}
 // walls
 if(v.readyState>=2){
  const W0=cv.world,N=cv.near,S=cv.spill;
  fc++;if(!LOW||fc%2===0){cx.world.globalAlpha=.5;drawMirror(cx.world,W0);cx.world.globalAlpha=1}
  if(!LOW||fc%2===1){cx.near.clearRect(0,0,N.width,N.height);drawMirror(cx.near,N);nearMask(cx.near,N)}
  cx.spill.clearRect(0,0,S.width,S.height);const s=S.width/w,k2=1.6+lvl*.5,sw=scr.w*s*k2,sh=scr.h*s*k2;cx.spill.drawImage(v,(S.width-sw)/2,(S.height-sh)/2,sw,sh)}
 drawLand(t,ts);drawCity();
 // particles
 const fx=cx.fx,ov=cx.over;fx.clearRect(0,0,w,h);ov.clearRect(0,0,w,h);cx.fore.clearRect(0,0,w,h);
 if(!v.paused||v.ended){
  if(R()<.14*cur.fire*dt)spawn('fire');
  if(R()<.5*cur.stars*dt*(LOW?.5:1))spawn('star');
  for(let i=0;i<Math.round(6*cur.streak*(1+beat)*dt);i++)spawn('streak');
  if(R()<.25*cur.orb*dt)spawn('spark');
  if(cur.spirit>.5&&R()<.04*dt)spawn('spirit');
  if(R()<.9*cur.snow*dt)spawn('snow');
  if(R()<(.4*cur.dust+.9*cur.wind)*dt)spawn('dust');
  if(cur.fly>.3&&neon.length&&P.filter(p=>p.k==='fly').length<9&&R()<Math.min(.2,.03*neon.length)*cur.fly*dt)spawn('fly');
  if(R()<.35*cur.ember*dt)spawn('ember');
  if(cur.rings>.3&&(beat>.95||R()<.012*dt))spawn('ring')}
 const cX=scr.x+scr.w/2,cY=scr.y+scr.h/2;
 drawLights(ts,cX,cY);
 if(cur.panes>.01){if(paneW!==w)paintPanes();fx.globalAlpha=cur.panes;fx.drawImage(paneCv,0,0);fx.globalAlpha=1}
 drawBokeh(fx,ts);drawFog(fx,ts);
 const dtS=dt*(1-.75*cur.slow);{const dt=dtS; // slow: everything floating in the room hangs in the air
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
  else if(p.k==='snow'||p.k==='dust'){const wind=1+lvl*2+cur.wind*2.5;p.x+=(p.vx*wind+Math.sin(p.life/50+p.ph)*.4)*dt;p.y+=(p.vy+Math.cos(p.life/70+p.ph)*.15)*dt;const r=p.r*(p.k==='snow'?1.5:4);let al=p.k==='snow'?.75:.5*a;
   if(p.k==='snow'){if(cur.snow<.05)p.fade=(p.fade??1)-.03*dt;al*=Math.max(0,p.fade??1);if(p.fade<=0)p.life=p.max+1; // the snow stops with the winter shots
    if(p.x>scr.x&&p.x<scr.x+scr.w&&p.y>scr.y&&p.y<scr.y+scr.h)al=0} // and falls behind the picture, never over it
   ov.globalAlpha=Math.min(1,al);ov.drawImage(p.k==='snow'?SPR.snow:SPR.mote,p.x-r,p.y-r,r*2,r*2);ov.globalAlpha=1;if(p.y>h+20)p.life=p.max+1}
  else if(p.k==='fly'){p.x+=(p.vx+Math.sin(p.life/22+p.ph)*.9)*dt;p.y+=(p.vy+Math.cos(p.life/17+p.ph)*.7)*dt;
   const flap=.25+.75*Math.abs(Math.sin(p.life/2.6+p.ph)),al=Math.min(1,a*(.75+beat*.5)),[r,g,b]=p.c,ang=Math.atan2(p.vy,p.vx)+Math.PI/2;
   ov.save();ov.translate(p.x,p.y);ov.rotate(ang*.3);ov.globalAlpha=al*.5;const gr=ov.createRadialGradient(0,0,0,0,0,p.r*2.2);gr.addColorStop(0,`rgba(${r},${g},${b},.8)`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);ov.fillStyle=gr;ov.fillRect(-p.r*2.2,-p.r*2.2,p.r*4.4,p.r*4.4);ov.globalAlpha=al;ov.fillStyle=`rgba(${r},${g},${b},.9)`;
   [-1,1].forEach(sd=>{ov.beginPath();ov.ellipse(sd*p.r*.55*flap,-p.r*.2,p.r*.6*flap,p.r*.75,sd*.5,0,7);ov.fill();ov.beginPath();ov.ellipse(sd*p.r*.4*flap,p.r*.45,p.r*.38*flap,p.r*.45,-sd*.4,0,7);ov.fill()});
   ov.fillStyle='rgba(255,255,255,.9)';ov.fillRect(-.8,-p.r*.6,1.6,p.r*1.2);ov.restore()}
  else if(p.k==='ember'){p.x+=(p.vx+Math.sin(p.life/20+p.ph)*.3)*dt;p.y+=p.vy*dt;const r=p.r*5;ov.globalAlpha=Math.min(1,a*.9);ov.drawImage(SPR.ember,p.x-r,p.y-r,r*2,r*2);ov.globalAlpha=1}
  else if(p.k==='ring'){const q=p.life/p.max,r=p.r0*(1+q*1.6);ov.strokeStyle=`rgba(255,220,140,${.5*(1-q)*cur.rings})`;ov.lineWidth=9*(1-q)+3;ov.globalAlpha=.3;ov.beginPath();ov.ellipse(cX,cY,r,r*.62,0,0,7);ov.stroke();ov.globalAlpha=1;ov.lineWidth=2*(1-q)+1;ov.stroke()}
  else if(p.k==='spirit'){p.y+=p.vy*dt;const g=ov.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(255,255,255,${.3*a})`);g.addColorStop(1,'rgba(255,255,255,0)');ov.fillStyle=g;ov.beginPath();ov.ellipse(p.x,p.y,p.r*.6,p.r,0,0,7);ov.fill()}
  if(p.life>p.max||p.x<-200||p.x>w+200||p.y<-200||p.y>h+200)P.splice(i,1)}}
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
 const dim2=(1-.6*cur.hush)*(1-.45*cur.night),pul=cur.pulse>.01?(1-.55*cur.pulse)+cur.pulse*(beat*.9+lvl*.5):1;
 $('tint').style.background=`rgb(${tintC.map(Math.round)})`;$('tint').style.opacity=cur.tintA.toFixed(3);
 cv.world.style.opacity=Math.min(1,(.42+lum*.42+lvl*.25)*dim2*1.1).toFixed(2); // tiny canvas scaled up is already soft: no live CSS blur (that was the lag)
 cv.spill.style.opacity=((.5+lum*.45+lvl*.35)*(1-.5*cur.hush)*pul).toFixed(2);
 cv.near.style.opacity=Math.min(1,(1-cur.melt)*(1-.5*cur.hush)*pul).toFixed(3);
 if(!SC.classList.contains('melt'))SC.style.transform=`translate(calc(-50% + ${mx*-10}px),calc(-50% + ${my*-8}px))`;else SC.style.transform='translate(-50%,-50%)';
 (C.buzz||[]).forEach(bt=>{if(t>bt&&t<bt+1&&!buzzed[bt]){buzzed[bt]=1;try{navigator.vibrate&&navigator.vibrate([60,40,120,40,200])}catch(e){}}if(t<bt-4)buzzed[bt]=0});
 if(C.words)words(t);
 $('pg').style.width=(v.duration?t/v.duration*100:0)+'%';
 requestAnimationFrame(frame)}

/* ---- controls ---- */
function start(){v.muted=false;hookAudio();v.play().then(()=>document.body.classList.add('playing')).catch(()=>{v.muted=true;v.play();document.body.classList.add('playing')});pokeIdle()}
function play(){if(v.currentTime<1&&!pre&&!Q.get('t')){ // house lights down, then the world fades in
  pre=performance.now();document.body.classList.add('pre');hookAudio();me.label=6;setTimeout(()=>{document.body.classList.remove('pre');start()},1500)}else start()}
$('go').onclick=play;
v.onclick=()=>v.paused?play():v.pause();
v.onpause=()=>document.body.classList.remove('playing');
v.onended=()=>{document.body.classList.remove('playing');if(INSHELL)setTimeout(()=>{try{if(v.ended)window.top.__filmClose()}catch(_){}},2500)};
$('sound').onclick=()=>{v.muted=!v.muted;if(!v.muted)hookAudio()};
v.onvolumechange=()=>$('sound').textContent=v.muted?'Sound on':'Sound off';
$('bar').onclick=e=>{const r=$('bar').getBoundingClientRect();if(v.duration)v.currentTime=(e.clientX-r.left)/r.width*v.duration};
let idleT;function pokeIdle(){document.body.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>document.body.classList.add('idle'),2600)}
['pointermove','pointerdown','keydown'].forEach(e=>addEventListener(e,pokeIdle));
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();v.paused?play():v.pause()}});
const T=+Q.get('t');if(T)v.addEventListener('loadedmetadata',()=>{v.currentTime=T},{once:true});
/* ---- words: the lyrics live on the walls, word by word, never on the picture ----
   Film key words:'words.json' = [{t,e,s,p,w:[[text,start,end],...]}] (p:1 = background line, gold italic).
   Wide windows: left and right walls. Upright phones: above and below the film. Room key type picks the lettering. */
const KT=document.createElement('div');KT.id='kt';SC.after(KT);
let WL=[],wOn=!!C.words,wIdx=-2,wLine=null,wKey='',wSide=0,wFrame=0;
try{if(localStorage.getItem('si-words')==='0')wOn=false}catch(e){}
if(Q.get('words')==='0')wOn=false;
if(C.words){fetch(C.words).then(r=>r.json()).then(j=>{WL=j}).catch(()=>{});
 const b=document.createElement('button');b.id='wordsBtn';b.className='kc sm bare glass';b.textContent=wOn?'Words off':'Words on';
 document.querySelector('.top').insertBefore(b,$('sound'));
 b.onclick=()=>{wOn=!wOn;b.textContent=wOn?'Words off':'Words on';try{localStorage.setItem('si-words',wOn?'1':'0')}catch(e){};clearLine(true);wIdx=-2}}
const WF={sand:1,mist:1,wave:1,wood:1,neon:1,stars:1,warm:1,paren:1}; // one typeface (Jost); each place shows in color and motion
const MZ=document.createElement('div');MZ.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';KT.appendChild(MZ);let WC={};
const letters=(word)=>[...word].map((c,ci)=>`<i style="--i:${ci};--r:${((ci*37)%11-5)}">${c===' '?'&nbsp;':c.replace(/[&<>]/g,'')}</i>`).join('');
function wWidth(word,sty,fs,extra){const k=sty+'|'+word;let u=WC[k]; // measured in the real lettering, so words never run into each other
 if(u==null){MZ.className='ln '+sty;MZ.innerHTML=`<span class="kw on" style="font-size:100px;position:static">${letters(word)}</span>`;u=WC[k]=MZ.firstChild.getBoundingClientRect().width/100}
 return u*fs+word.length*fs*(extra||0)}
try{document.fonts.addEventListener('loadingdone',()=>{WC={};wKey=''})}catch(e){}
function wZones(loud){const g=Math.max(12,Math.min(w,h)*.025); // words hug the film so the eye never travels far; only the hooks reach out
 if(w>h*1.05){const room=scr.x-2*g,bw=Math.min(room,loud?Math.max(scr.w*1.25,300):Math.max(scr.w*.85,220)),top=loud?scr.y+scr.h*.12:scr.y+scr.h*.26,hh=loud?scr.h*.76:scr.h*.48;
  return{wide:true,z:[{x:scr.x-g-bw,y:top,w:bw,h:hh,al:'r'},{x:scr.x+scr.w+g,y:top,w:bw,h:hh,al:'l'}]}}
 /* phone upright: keep the top words below the buttons and the bottom words above the title and progress bar */
 const t0=Math.max(g*2.2,58),b0=Math.max(g*2,130);
 return{wide:false,z:[{x:g,y:t0,w:w-2*g,h:Math.max(40,scr.y-g-t0)},{x:g,y:scr.y+scr.h+g,w:w-2*g,h:Math.max(40,h-(scr.y+scr.h)-g-b0)}]}}
function clearLine(now){if(!wLine)return;const el=wLine.el;wLine=null;if(now){el.remove();return}el.classList.add('out');setTimeout(()=>el.remove(),1300)}
function pack(words,zone,f,cap,extra,sty){ // biggest size where the words fit the zone in rows
 let fs=cap;for(let k=0;k<40;k++){const lh=fs*(f[2]?.98:1.1),rows=[];let row=[],rw=0;const gap=fs*.32;
  for(const wd of words){const ww=wWidth(wd.x,sty,fs,extra);if(row.length&&rw+gap+ww>zone.w){rows.push({it:row,w:rw});row=[];rw=0}row.push({wd,ww});rw+=(row.length>1?gap:0)+ww}
  if(row.length)rows.push({it:row,w:rw});
  const fitW=rows.every(r=>r.w<=zone.w+1);if((fitW&&rows.length*lh<=zone.h)||fs<15)return{fs,lh,rows,gap};fs*=.92}}
function buildLine(L,i){
 const sty=(L.p?'paren':(cur.type||'sand')),f=WF[sty]||WF.sand;
 const txt=L.w.map(x=>x[0]).join(' '),big=/adventure of a lifetime/i.test(txt),count=L.s&&L.s.startsWith('count'),whoa=/^woah/i.test(txt);
 const{wide}=wZones(big||count);let z=wZones(big||count).z;
 const el=document.createElement('div');el.className='ln '+sty+(big?' big':'')+(count?' count':'')+(whoa?' whoa':'');
 const items=L.w.map((x,k)=>({x:x[0],s:x[1],e:x[2],k}));
 // which wall: long lines split across both walls, short lines take one side (alternating)
 let groups;if(count){groups=items.map(x=>[x]);const[a,b]=z;z=wide?[{x:a.x,y:a.y,w:a.w,h:a.h/2},b,{x:a.x,y:a.y+a.h/2,w:a.w,h:a.h/2}]:[{x:a.x,y:a.y,w:a.w/2,h:a.h},{x:a.x+a.w/2,y:a.y,w:a.w/2,h:a.h},b]}else if(items.length<=2){wSide^=1;groups=wSide?[[],items]:[items,[]]}else{const hf=Math.ceil(items.length/2);groups=[items.slice(0,hf),items.slice(hf)]}
 const cap=wide?(count?Math.min(h*.2,190):big?Math.min(h*.12,120):Math.min(h*.075,70)*(L.p?.92:1)):(count?Math.min(h*.09,80):big?Math.min(h*.06,54):Math.min(h*.044,38)*(L.p?.92:1));
 const extra=whoa?.35:0,spans=[];
 groups.forEach((g,gi)=>{if(!g.length)return;const zone=z[gi];if(zone.w<40||zone.h<30)return;
  const P=pack(g,zone,f,cap,extra,sty);let y=zone.y+(zone.h-P.rows.length*P.lh)/2;
  P.rows.forEach(r=>{let x=zone.al==='r'?zone.x+zone.w-r.w:zone.al==='l'?zone.x:zone.x+(zone.w-r.w)/2;r.it.forEach(({wd,ww})=>{const s=document.createElement('span');s.className='kw';
    s.innerHTML=letters(wd.x);
    s.style.cssText=`left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;font-size:${P.fs.toFixed(1)}px;--d:${Math.max(.3,wd.e-wd.s).toFixed(2)}s`;
    s.onpointerdown=()=>{s.classList.add('burst');s.querySelectorAll('i').forEach(q=>{q.style.setProperty('--dx',((Math.random()-.5)*160).toFixed(0)+'px');q.style.setProperty('--dy',(-40-Math.random()*120).toFixed(0)+'px')})};
    el.appendChild(s);spans.push({s,wd});x+=ww+P.gap});y+=P.lh})});
 KT.appendChild(el);return{el,spans,i,sty}}
function words(t){
 KT.style.display=wOn?'':'none';if(!wOn||!WL.length)return;
 if(++wFrame%6===0)KT.style.setProperty('--c',`rgb(${col.map(q=>Math.round(q*.6+100)).join(',')})`);
 KT.style.setProperty('--b',beat.toFixed(2));
 // which line is up: from just before its first word until the next line (or a while after its last word)
 let i=-1;for(let k=0;k<WL.length;k++){const L=WL[k],last=L.w[L.w.length-1][2],nx=WL[k+1]?WL[k+1].t:1e9;if(t>=L.t-.35&&t<Math.min(nx-.05,last+.9)){i=k}}
 const sty=i>=0?(WL[i].p?'paren':(cur.type||'sand')):'';
 const key=[i,sty,Math.round(scr.x),Math.round(scr.y),Math.round(scr.w),Math.round(scr.h),w,h].join();
 if(key!==wKey){wKey=key;const keepAnim=wLine&&wLine.i===i;clearLine(keepAnim);if(i>=0){wLine=buildLine(WL[i],i);if(keepAnim)wLine.el.classList.add('now')}}
 if(wLine)wLine.spans.forEach(({s,wd})=>{const on=t>=wd.s-.04;if(on!==s.classList.contains('on'))s.classList.toggle('on',on);
   const hold=on&&wd.e-wd.s>.9&&t<wd.e+.2;if(hold!==s.classList.contains('hold'))s.classList.toggle('hold',hold)})}

size();requestAnimationFrame(frame);
}
