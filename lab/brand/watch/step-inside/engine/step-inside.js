/* Step inside engine: the film is the main screen, the world extends past it.
   A film page sets window.SPHERE = {video, poster, title, sub, back, base, cues, end, buzz, firefly} then loads this file.
   Film keys: ground ('hills' or 'desert'); rooms {name:{effect values}}; shots [[startSeconds,'room'],...] so the world follows the edit cut by cut.
   Room keys: tint [r,g,b] + tintA, curtain shafts ember pendant monitor wave glint rings pulse.
   Effect keys: fire stars streak orb flood bloom dark spirit land melt snow dust fly moon sun dawn hush night wind sweep label.
   Cue values: number, or [from,to] ramped over the cue window, or [from,to,rampStart,rampEnd,curve] (curve: power or "s" for smooth). */
{
const C=window.SPHERE||{};
{const b=new URLSearchParams(location.search).get('back');if(b&&/^(\.\.\/)+[\w\/#-]*$/.test(b))C.back=b}
document.title=(C.title||'Film')+' · Step inside';
document.body.insertAdjacentHTML('afterbegin',`<canvas id="world"></canvas><canvas id="near"></canvas><canvas id="spill"></canvas><div id="tint"></div><canvas id="land"></canvas><div id="flood"></div><canvas id="fx"></canvas>
<div class="screen" id="screen"><video id="v" playsinline preload="auto" src="${C.video}" poster="${C.poster||''}"></video></div>
<canvas id="over"></canvas><canvas id="fore"></canvas><div id="bloom"></div><div class="vig"></div><div id="dark"></div>
<div class="lights">House lights down</div>
<div class="ui"><div class="top"><a href="${C.back||'../../'}">← Wall</a><span class="who"><i></i><span id="count">14</span>&nbsp;watching</span><button id="sound">Sound on</button></div>
<div class="turn">Turn your phone sideways to step all the way inside</div><div class="cue" id="cue"></div>
<button class="go" id="go" aria-label="Play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg></button>
<div class="bar" id="bar"><i id="pg"></i></div><div class="title"><b>${C.title||''}</b><span>${C.sub||'Step inside'}</span></div></div>`);
const $=id=>document.getElementById(id),v=$('v'),SC=$('screen');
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
 rect();makeLand()}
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
/* ---- the cue track (video seconds) ---- */
const between=(t,a,b)=>t>=a&&t<b, ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))), ease=x=>x*x*(3-2*x);
const BASE=Object.assign({fire:0,stars:.15,streak:0,flood:0,orb:0,bloom:0,dark:0,spirit:0,land:0,melt:0,snow:0,dust:0,fly:0,moon:0,sun:0,dawn:0,hush:0,night:0,wind:0,sweep:0,flash:0,bulbs:0,curtain:0,shafts:0,ember:0,pendant:0,monitor:0,wave:0,glint:0,rings:0,pulse:0,tintA:0,tint:[0,0,0],label:''},C.base||{});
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
  const hd=Math.atan2(y-cY,x-cX)+(R()-.5)*1.2;P.push({k:kind,x,y,hd,sp:.45+R()*.3,life:0,max:620+R()*380,r:6+R()*5,ph:R()*6,c,flap:1,mt:40+R()*40})}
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
setInterval(()=>{if(Q.get('crowd'))return;const n=crowdN+(R()<.5?-1:1);if(n>=8&&n<=22){crowdN=n;if(n-1>crowd.length){const c={ph:R()*6,sp:.15+R()*.25,glow:0};place(c);crowd.push(c)}else crowd.pop()}$('count').textContent=crowdN},9000);
$('count').textContent=crowdN;

let mx=0,my=0;addEventListener('pointermove',e=>{mx=(e.clientX/w-.5);my=(e.clientY/h-.5);me.tx=e.clientX;me.ty=e.clientY;lastPtr=performance.now()});
addEventListener('deviceorientation',e=>{if(e.gamma!=null){mx=Math.max(-.5,Math.min(.5,e.gamma/60));my=Math.max(-.5,Math.min(.5,(e.beta-45)/80))}});
// tap the world: your firefly flares and the ones near you answer
addEventListener('pointerdown',e=>{if(e.target.closest('button,a,.bar,video'))return;me.tx=e.clientX;me.ty=e.clientY;lastPtr=performance.now();me.glow=1;
 crowd.forEach(c=>{const d=Math.hypot(c.x-e.clientX,c.y-e.clientY);if(d<w*.35)setTimeout(()=>c.glow=1,d*2.2)})});

/* ---- drawing the world ---- */
const nbuf=document.createElement('canvas'),nbx=nbuf.getContext('2d');
function drawStretch(k,c){ // the outer edge of the picture, stretched out to the walls: its real colors and lines, nobody repeated
 const iw=v.videoWidth,ih=v.videoHeight;if(!iw)return;const s=c.width/w,X=scr.x*s,Y=scr.y*s,W=scr.w*s,H=scr.h*s,Wc=c.width,Hc=c.height,e=.045,ox=-mx*c.width*.012,oy=-my*c.height*.012;
 const d=(a,b,cw,ch,x,y,ww,hh)=>{if(ww>0&&hh>0)k.drawImage(v,a,b,cw,ch,x+ox,y+oy,ww,hh)};
 d(0,0,iw*e,ih,-20,Y,X+20,H);d(iw*(1-e),0,iw*e,ih,X+W,Y,Wc-X-W+20,H);d(0,0,iw,ih*e,X,-20,W,Y+20);d(0,ih*(1-e),iw,ih*e,X,Y+H,W,Hc-Y-H+20);
 d(0,0,iw*e,ih*e,-20,-20,X+20,Y+20);d(iw*(1-e),0,iw*e,ih*e,X+W,-20,Wc-X-W+20,Y+20);d(0,ih*(1-e),iw*e,ih*e,-20,Y+H,X+20,Hc-Y-H+20);d(iw*(1-e),ih*(1-e),iw*e,ih*e,X+W,Y+H,Wc-X-W+20,Hc-Y-H+20);
 k.drawImage(v,X+ox,Y+oy,W,H)}
const STRETCH=C.walls==='stretch';if(STRETCH)document.body.classList.add('walls-stretch');
function drawMirror(k,c){if(STRETCH)return drawStretch(k,c); // the picture, plus mirrored copies on every side so it keeps going past the frame
 const s=c.width/w,X=scr.x*s,Y=scr.y*s,W=scr.w*s,H=scr.h*s,ox=-mx*c.width*.03,oy=-my*c.height*.03;
 k.save();k.translate(ox,oy);const ni=Math.ceil(X/W)+1,nj=Math.ceil(Y/H)+1;
 for(let i=-ni;i<=ni;i++)for(let j=-nj;j<=nj;j++){k.save();k.translate(X+i*W+W/2,Y+j*H+H/2);k.scale(i%2?-1:1,j%2?-1:1);k.drawImage(v,-W/2,-H/2,W,H);k.restore()}
 k.restore()}
function nearMask(k,c){const s=c.width/w,cX=(scr.x+scr.w/2)*s,cY=(scr.y+scr.h/2)*s,r=Math.max(scr.w,scr.h)*s*.95;
 k.save();k.globalCompositeOperation='destination-in';k.translate(cX,cY);k.scale(1,scr.h/scr.w*1.25);const g=k.createRadialGradient(0,0,r*.45,0,0,r);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(-r*2,-r*2,r*4,r*4);k.restore()}
const mix=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t));
let paper=null,paperKey='';
// Cut-paper desert, like Marco's high desert: lavender peaks, striped mesas, dunes, Joshua trees, scrub and rocks. Painted once (day and night) and reused.
function makePaper(){const key=w+'x'+h;if(paperKey===key)return;paperKey=key;paper=[0,1].map(n=>{const c=document.createElement('canvas');c.width=Math.round(w*1.06);c.height=h;paintDesert(c.getContext('2d'),c.width,h,n);return c})}
function paintDesert(k,W,H,night){let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const base={far:[203,178,212],mesa:[214,120,86],band:[236,160,112],dune:[232,176,102],dune2:[214,150,82],scrub:[96,110,70],scrub2:[70,84,52],jt:[60,62,46],rock:[150,110,90]},P={};
 for(const q in base)P[q]=night?base[q].map((v,i)=>Math.round(v*.38+[20,24,60][i]*.62)):base[q];const rgb=a=>`rgb(${a})`;
 const sh=(fn,col)=>{k.save();k.shadowColor='rgba(40,20,10,.35)';k.shadowBlur=14;k.shadowOffsetY=-3;k.fillStyle=rgb(col);k.beginPath();fn();k.fill();k.restore()};
 sh(()=>{k.moveTo(0,H);let x=0;k.lineTo(0,H*.6);while(x<W){const ww=120+rn()*160,hh=H*(.07+rn()*.07);k.quadraticCurveTo(x+ww*.5,H*.6-hh,x+ww,H*.6);x+=ww}k.lineTo(W,H)},P.far);
 [[-.03,.66,.22,.12],[.18,.68,.15,.08],[.65,.665,.25,.13],[.875,.69,.18,.09]].forEach(([fx,b,fw,hh])=>{const x0=fx*W,ww=fw*W,y=H*b,top=y-H*hh,r=26;
  const path=()=>{k.moveTo(x0,H);k.lineTo(x0+20,top+r);k.quadraticCurveTo(x0+24,top,x0+24+r,top);k.lineTo(x0+ww-24-r,top);k.quadraticCurveTo(x0+ww-24,top,x0+ww-20,top+r);k.lineTo(x0+ww,H)};
  sh(path,P.mesa);k.save();k.beginPath();path();k.clip();k.fillStyle=rgb(P.band);k.globalAlpha=.55;
  for(let st=0;st<3;st++){const yy=top+(y-top)*(.22+st*.24);k.beginPath();k.moveTo(x0,yy);for(let xx=x0;xx<=x0+ww;xx+=20)k.lineTo(xx,yy+Math.sin(xx/37+st)*3);k.lineTo(x0+ww,yy+9);for(let xx=x0+ww;xx>=x0;xx-=20)k.lineTo(xx,yy+9+Math.sin(xx/29+st)*2);k.closePath();k.fill()}k.restore()});
 sh(()=>{k.moveTo(0,H);k.lineTo(0,H*.76);k.bezierCurveTo(W*.2,H*.70,W*.35,H*.80,W*.55,H*.75);k.bezierCurveTo(W*.75,H*.70,W*.9,H*.78,W,H*.74);k.lineTo(W,H)},P.dune);
 const jt=(x,y,s)=>{k.save();k.translate(x,y);k.scale(s,s);k.strokeStyle=rgb(P.jt);k.fillStyle=rgb(P.jt);k.lineCap='round';k.shadowColor='rgba(40,20,10,.3)';k.shadowBlur=8;
  const br=(x0,y0,a,len,d)=>{const x1=x0+Math.cos(a)*len,y1=y0+Math.sin(a)*len;k.beginPath();k.moveTo(x0,y0);k.quadraticCurveTo(x0+Math.cos(a+.3)*len*.5,y0+Math.sin(a+.3)*len*.5,x1,y1);k.lineWidth=9-d*2;k.stroke();
   if(d<2){br(x1,y1,a-.55,len*.7,d+1);br(x1,y1,a+.5,len*.65,d+1)}else for(let i=0;i<9;i++){const aa=-Math.PI/2+(i-4)*.32;k.beginPath();k.ellipse(x1+Math.cos(aa)*7,y1+Math.sin(aa)*7,2.4,8,aa+Math.PI/2,0,7);k.fill()}};
  br(0,0,-Math.PI/2,70,0);k.restore()};
 const sc=Math.min(1.2,H/860);[[.083,.775,1],[.285,.79,.8],[.757,.765,1.1],[.924,.78,.85]].forEach(([fx,b,s])=>jt(fx*W,H*b,s*sc));
 sh(()=>{k.moveTo(0,H);k.lineTo(0,H*.86);k.bezierCurveTo(W*.25,H*.82,W*.45,H*.9,W*.7,H*.85);k.bezierCurveTo(W*.85,H*.82,W*.95,H*.87,W,H*.86);k.lineTo(W,H)},P.dune2);
 for(let i=0;i<14;i++){const x=rn()*W,y=H*(.88+rn()*.1),r=(14+rn()*22)*sc;sh(()=>{k.arc(x,y,r,Math.PI,0);k.arc(x+r*.9,y,r*.7,Math.PI,0);k.arc(x-r*.8,y,r*.6,Math.PI,0)},i%2?P.scrub:P.scrub2)}
 for(let i=0;i<6;i++){const x=rn()*W,y=H*(.93+rn()*.05),r=(10+rn()*14)*sc;sh(()=>{k.ellipse(x,y,r*1.4,r,0,Math.PI,0)},P.rock)}}
function drawLand(t,ts){const k=cx.land;k.clearRect(0,0,w,h);if(cur.land<.01)return;
 if(C.ground==='desert'){makePaper();const ox=-w*.03-mx*14;k.globalAlpha=cur.land*(1-cur.night);if(k.globalAlpha>.01)k.drawImage(paper[0],ox,0);k.globalAlpha=cur.land*cur.night;if(k.globalAlpha>.01)k.drawImage(paper[1],ox,0);k.globalAlpha=1;return}
 if(!layers.length)return;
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
 if(cur.melt>.001){if(!SC.classList.contains('melt'))baseW=scr.w;SC.classList.add('melt');const base=baseW,cov=Math.max(w,h*16/9)*1.04,ww=base+(cov-base)*Math.max(0,(cur.melt-.15)/.85);
  SC.style.width=ww+'px';SC.style.setProperty('--fe',(cur.melt*16).toFixed(2)+'%');SC.style.borderRadius='0';SC.style.boxShadow='none'}
 else if(SC.classList.contains('melt')){SC.classList.remove('melt');SC.style.width='';SC.style.removeProperty('--fe');SC.style.borderRadius='';SC.style.boxShadow=''}
 rect();
 if(!meInit&&w){me.x=me.tx=w*.18;me.y=me.ty=h*.82;meInit=true}
 // walls
 if(v.readyState>=2){
  const W0=cv.world,N=cv.near,S=cv.spill;
  fc++;if(!LOW||fc%2===0){cx.world.globalAlpha=STRETCH?.25:.5;drawMirror(cx.world,W0);cx.world.globalAlpha=1}
  if(!LOW||fc%2===1){if(STRETCH){if(nbuf.width!==N.width){nbuf.width=N.width;nbuf.height=N.height}nbx.globalAlpha=.35;drawMirror(nbx,nbuf);nbx.globalAlpha=1;cx.near.clearRect(0,0,N.width,N.height);cx.near.drawImage(nbuf,0,0);nearMask(cx.near,N)}else{cx.near.clearRect(0,0,N.width,N.height);drawMirror(cx.near,N);nearMask(cx.near,N)}}
  cx.spill.clearRect(0,0,S.width,S.height);const s=S.width/w,k2=1.6+lvl*.5,sw=scr.w*s*k2,sh=scr.h*s*k2;cx.spill.drawImage(v,(S.width-sw)/2,(S.height-sh)/2,sw,sh)}
 drawLand(t,ts);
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
  else if(p.k==='fly'){ // flutter in short bursts, then coast; drift in slow curves and rise a little with the air
   p.mt-=dt;if(p.mt<=0){p.flap=p.flap?0:1;p.mt=p.flap?35+R()*45:25+R()*40}
   p.hd+=Math.sin(p.life/70+p.ph)*.011*dt;p.hd+=(-Math.PI/2-p.hd)*.0015*dt;
   const spd=p.sp*(p.flap?1.15:.75);p.x+=Math.cos(p.hd)*spd*dt;p.y+=Math.sin(p.hd)*spd*dt+(p.flap?Math.sin(p.life/2.4)*.35:.05)*dt;
   const flap=p.flap?.2+.8*Math.abs(Math.sin(p.life/2.4+p.ph)):.85+.1*Math.sin(p.life/20),al=Math.min(1,a*(.8+beat*.4)),[r,g,b]=p.c;
   ov.save();ov.translate(p.x,p.y);ov.rotate(p.hd+Math.PI/2);ov.globalAlpha=al*.45;const gr=ov.createRadialGradient(0,0,0,0,0,p.r*2.2);gr.addColorStop(0,`rgba(${r},${g},${b},.8)`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);ov.fillStyle=gr;ov.fillRect(-p.r*2.2,-p.r*2.2,p.r*4.4,p.r*4.4);ov.globalAlpha=al;ov.fillStyle=`rgba(${r},${g},${b},.9)`;
   [-1,1].forEach(sd=>{ov.beginPath();ov.ellipse(sd*p.r*.55*flap,-p.r*.2,p.r*.6*flap,p.r*.75,sd*.5,0,7);ov.fill();ov.beginPath();ov.ellipse(sd*p.r*.4*flap,p.r*.45,p.r*.38*flap,p.r*.45,-sd*.4,0,7);ov.fill()});
   ov.fillStyle='rgba(255,255,255,.9)';ov.fillRect(-.8,-p.r*.6,1.6,p.r*1.2);ov.restore()}
  else if(p.k==='ember'){p.x+=(p.vx+Math.sin(p.life/20+p.ph)*.3)*dt;p.y+=p.vy*dt;const r=p.r*5;ov.globalAlpha=Math.min(1,a*.9);ov.drawImage(SPR.ember,p.x-r,p.y-r,r*2,r*2);ov.globalAlpha=1}
  else if(p.k==='ring'){const q=p.life/p.max,r=p.r0*(1+q*1.6);ov.strokeStyle=`rgba(255,220,140,${.5*(1-q)*cur.rings})`;ov.lineWidth=9*(1-q)+3;ov.globalAlpha=.3;ov.beginPath();ov.ellipse(cX,cY,r,r*.62,0,0,7);ov.stroke();ov.globalAlpha=1;ov.lineWidth=2*(1-q)+1;ov.stroke()}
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
 const dim2=(1-.6*cur.hush)*(1-.45*cur.night),pul=cur.pulse>.01?(1-.55*cur.pulse)+cur.pulse*(beat*.9+lvl*.5):1;
 $('tint').style.background=`rgb(${tintC.map(Math.round)})`;$('tint').style.opacity=cur.tintA.toFixed(3);
 cv.world.style.opacity=Math.min(1,(.42+lum*.42+lvl*.25)*dim2*1.1).toFixed(2); // tiny canvas scaled up is already soft: no live CSS blur (that was the lag)
 cv.spill.style.opacity=((.5+lum*.45+lvl*.35)*(1-.5*cur.hush)*pul).toFixed(2);
 cv.near.style.opacity=Math.min(1,(1-cur.melt)*(1-.5*cur.hush)*pul).toFixed(3);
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
