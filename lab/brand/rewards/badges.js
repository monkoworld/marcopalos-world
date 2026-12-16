/* Badge art for the last-note mockup: drawn under human limits (two inks that miss, hand-wobbled lines, punched letters, wear with a cause). Seeded, so every visit shows the same "mistakes". */
(function(){
const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f=n=>n.toFixed(2);
function wc(cx,cy,r,seed,amp=.018,over=8){const q=R(seed),p1=q()*6,p2=q()*6,a0=q()*6,N=80,sweep=Math.PI*2+(q()-.4)*over*Math.PI/180;let d='';
 for(let k=0;k<=N;k++){const a=a0+sweep*k/N,rr=r*(1+amp*(Math.sin(a*2+p1)+.6*Math.sin(a*3+p2)));d+=(k?'L':'M')+f(cx+Math.cos(a)*rr)+' '+f(cy+Math.sin(a)*rr)}return d}
function wl(pts,seed,amp=.6){const q=R(seed);let d='M'+f(pts[0][0])+' '+f(pts[0][1]);for(let k=1;k<pts.length;k++){const [x0,y0]=pts[k-1],[x1,y1]=pts[k],mx=(x0+x1)/2+(q()-.5)*amp*2,my=(y0+y1)/2+(q()-.5)*amp*2;d+=`Q${f(mx)} ${f(my)} ${f(x1+(q()-.5)*amp*.6)} ${f(y1+(q()-.5)*amp*.6)}`}return d}
const pen=(d,c,w,seed)=>{const q=R(seed);return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w*.55)}" stroke-linecap="round" transform="translate(${f((q()-.5)*.7)} ${f((q()-.5)*.7)})" stroke-dasharray="${(6+q()*10|0)} ${(3+q()*6|0)}"/>`};
function hand(str,seed,rot=3,bob=.7,sp=.25){const q=R(seed);let prev=0;const r=[],dy=[],dx=[];
 for(const ch of str){const y=(q()-.5)*bob*2;r.push(f((q()-.5)*rot*2));dy.push(f(y-prev));prev=y;dx.push(f((q()-.5)*sp*2))}
 return `rotate="${r.join(' ')}" dy="${dy.join(' ')}" dx="${dx.join(' ')}"`}
const arc=(id,r,cx,cy,top)=>`<path id="${id}" d="M${cx-r} ${cy}A${r} ${r} 0 0 ${top?1:0} ${cx+r} ${cy}"/>`;
const AN=`font-family="'Archivo Narrow',sans-serif"`;
let u=0;

/* a 7-inch single: pressed by machine, label printed in two inks that missed, a message scratched in the run-out */
function rec(o){const i='r'+(u++),cx=100,cy=100,[lx,ly]=[cx+o.off[0],cy+o.off[1]];
 let gr='';for(let r=49;r<=93;r+=1.6)gr+=`<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="none" stroke="${(r*7|0)%3?'#181818':'#222'}" stroke-width=".7"/>`;
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
 <mask id="${i}m"><rect width="200" height="200" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="18.5" fill="#000"/></mask>
 <clipPath id="${i}lc"><circle cx="${lx}" cy="${ly}" r="42"/></clipPath>
 ${arc(i+'t',30.5,lx,ly,1)}${arc(i+'b',30,lx,ly,0)}${arc(i+'o',38.6,lx,ly,0)}${arc(i+'ro',45.6,cx,cy,1)}</defs>
 <g mask="url(#${i}m)" filter="url(#b-soft)">
  <circle cx="${cx}" cy="${cy}" r="95" fill="#0f0f0f"/>${gr}
  <path d="M30 64A80 80 0 0 1 92 21" stroke="#fff" stroke-opacity=".08" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M168 140A80 80 0 0 1 112 179" stroke="#fff" stroke-opacity=".05" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M60 140Q70 150 84 152" stroke="#fff" stroke-opacity=".12" stroke-width=".5" fill="none"/>
  <circle cx="${cx}" cy="${cy}" r="48.5" fill="#141414"/>
  <text font-family="Caveat,cursive" font-size="6.2" fill="#9a9a9a" opacity=".8"><textPath href="#${i}ro" startOffset="${o.roAt}" ${hand(o.runout,o.seed,5,.5,.2)}>${o.runout}</textPath></text>
  <text x="${cx}" y="${cy+46.4}" text-anchor="middle" font-family="Caveat,cursive" font-size="5" fill="#8a8a8a" opacity=".75" ${hand(o.mat,o.seed+1,4,.4,.2)}>${o.mat}</text>
  <g clip-path="url(#${i}lc)">
   <circle cx="${lx}" cy="${ly}" r="42" fill="${o.paper}"/><rect x="${lx-42}" y="${ly-42}" width="84" height="84" filter="url(#b-paper)" opacity=".4"/>
   <g style="mix-blend-mode:multiply" filter="url(#b-spread)"><path d="M${lx-42} ${ly+2}A42 42 0 0 1 ${lx+42} ${ly+2}Z" fill="${o.ink1}" filter="url(#b-skip2)"/></g>
   <g style="mix-blend-mode:multiply" transform="translate(${o.reg})" filter="url(#b-spread)">
    <text ${AN} font-weight="700" font-size="10" letter-spacing="1.2" fill="${o.ink2}"><textPath href="#${i}t" startOffset="50%" text-anchor="middle">${o.top}</textPath></text>
    <text ${AN} font-weight="700" font-size="9.4" letter-spacing=".6" fill="${o.ink2}"><textPath href="#${i}b" startOffset="50%" text-anchor="middle">${o.bottom}</textPath></text>
    <text ${AN} font-weight="500" font-size="4.3" letter-spacing="1" fill="${o.ink2}" opacity=".85"><textPath href="#${i}o" startOffset="50%" text-anchor="middle">${o.rim}</textPath></text>
    <text x="${lx-30}" y="${ly+9}" text-anchor="middle" ${AN} font-weight="700" font-size="4.6" fill="${o.ink2}">${o.side}</text>
    <text x="${lx+30}" y="${ly+9}" text-anchor="middle" ${AN} font-weight="700" font-size="4.6" fill="${o.ink2}">45</text>
   </g>
  </g>
 </g>
 <circle cx="${cx}" cy="${cy}" r="18.5" fill="none" stroke="rgba(0,0,0,.3)"/>
 <path d="M${cx-18} ${cy-6}A19 19 0 0 1 ${cx-6} ${cy-18}" stroke="#d8cbb4" stroke-width="1" fill="none" opacity=".7"/>
 </svg>`}

/* a coaster from the Back Porch bar: pulp board, two inks a hair off, hand-drawn picture, what the night left on it */
function coaster(o){const i='c'+(u++),q=R(o.seed),sh=`M${f(14+q())} 26Q${f(13+q())} ${f(13+q())} 28 13L172 ${f(12+q())}Q${f(187+q())} 13 ${f(187+q())} 28L${f(188+q())} 172Q187 187 172 ${f(187+q())}L28 ${f(188+q())}Q13 187 13 172Z`;
 const {ink1,ink2,board}=o;
 const art={
  moon:()=>pen(wc(106,72,15,31,.03,2),ink1,1.7,32)+`<path d="${wc(114,67,12.4,33,.03,2)}" fill="${board}"/>`+[[82,62],[128,60],[90,82]].map(([x,y],k)=>pen(wl([[x-2.2,y],[x+2.2,y]],90+k,.2),ink1,1,91+k)+pen(wl([[x,y-2.2],[x,y+2.2]],95+k,.2),ink1,1,96+k)).join(''),
  loop:()=>pen(wl([[88,80],[86,68],[96,60],[110,62],[116,72]],41,.4),ink1,1.7,42)+pen(wl([[116,72],[110,70],[117,75],[120,67]],43,.2),ink1,1.5,44)+pen(wl([[112,84],[114,94],[104,100],[90,98],[84,88]],45,.4),ink1,1.7,46)+pen(wl([[84,88],[90,90],[83,85],[80,93]],47,.2),ink1,1.5,48)
 }[o.art]();
 const marks=o.marks==='rings'?`<g opacity=".34" style="mix-blend-mode:multiply"><path d="${wc(140,140,29,51,.03,-30)}" fill="none" stroke="#5a4a2a" stroke-width="2.4" filter="url(#b-skip)"/><path d="${wc(58,150,27,53,.03,-60)}" fill="none" stroke="#5a4a2a" stroke-width="2" filter="url(#b-skip)"/><path d="${wc(118,160,28,55,.03,-100)}" fill="none" stroke="#5a4a2a" stroke-width="1.6" opacity=".7"/></g>`
  :`<text x="122" y="167" font-family="Caveat,cursive" font-size="15" fill="#2c4fa8" opacity=".85" transform="rotate(-9 122 167)" ${hand(o.note,23,4,.8,.3)}>${o.note}</text>`;
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="${i}k"><path d="${sh}"/></clipPath></defs>
 <path d="${sh}" fill="${board}" filter="url(#b-soft)"/>
 <g clip-path="url(#${i}k)"><rect width="200" height="200" filter="url(#b-paper)" opacity=".5"/>
  <g style="mix-blend-mode:multiply" filter="url(#b-spread)">
   <g filter="url(#b-skip)">${pen(wl([[24,24],[176,25],[176,176],[24,175],[24,24]],o.seed+11,.5),ink2,2.2,o.seed+12)}${pen(wl([[30,30],[170,31],[170,170],[30,169],[30,30]],o.seed+13,.4),ink2,.8,o.seed+14)}</g>
   <text x="100" y="47" text-anchor="middle" ${AN} font-weight="700" font-size="8.4" letter-spacing="2.6" fill="${ink2}" ${hand('THE BACK PORCH',15,1.4,.35,.15)}>THE BACK PORCH</text>
   ${art}
  </g>
  <g style="mix-blend-mode:multiply" filter="url(#b-spread)">
   <text x="100" y="118" text-anchor="middle" font-family="Yellowtail,cursive" font-size="${o.size}" fill="${ink1}" transform="translate(1.4 1.6)" ${hand(o.title,17,2.5,.8,.3)}>${o.title}</text>
   <text x="100" y="118" text-anchor="middle" font-family="Yellowtail,cursive" font-size="${o.size}" fill="${ink2}" ${hand(o.title,17,2.5,.8,.3)}>${o.title}</text>
   <text x="100" y="152" text-anchor="middle" ${AN} font-weight="700" font-size="8.4" letter-spacing="2.4" fill="${ink2}">${o.foot}</text>
  </g>
  ${marks}
  <path d="${sh}" fill="none" stroke="${board}" stroke-width="5" filter="url(#b-rub)"/>
 </g></svg>`}

/* a hotel key tag: hand-cut, letters punched one at a time, dark in the corners, bright where a thumb rubs */
function keytag(o){const i='k'+(u++),q=R(o.seed),br=o.brass;
 const tag=`M${f(66+q())} 40C66 ${f(29+q())} 77 26 88 ${f(26+q())}H${f(112+q())}C${f(124+q())} 26 134 ${f(30+q())} ${f(134+q())} 40L${f(140+q()*1.4)} 150C141 168 ${f(126+q())} 178 100 ${f(178+q())}C74 178 ${f(59+q())} 168 60 150Z`;
 const base=br?['#d9b15f','#a77c33','#6b4b1c']:['#2e3768','#1d2348','#0d1029'];
 const punch=(t,y,fs,ls,seed)=>{const qq=R(seed);let out='',cx=100-((t.length-1)*fs*.6*ls)/2;for(const ch of t){if(ch!==' '){const rr=(qq()-.5)*8,dy=(qq()-.5)*1.4,d=.6+qq()*.4;
   out+=br?`<text x="${f(cx)}" y="${f(y+dy+.7)}" text-anchor="middle" font-family="'Courier Prime',monospace" font-weight="700" font-size="${fs}" fill="#f6e4ad" opacity="${f(d*.7)}" transform="rotate(${f(rr)} ${f(cx)} ${f(y)})">${ch}</text><text x="${f(cx)}" y="${f(y+dy)}" text-anchor="middle" font-family="'Courier Prime',monospace" font-weight="700" font-size="${fs}" fill="#3a2608" opacity="${f(d)}" transform="rotate(${f(rr)} ${f(cx)} ${f(y)})">${ch}</text>`
     :`<text x="${f(cx)}" y="${f(y+dy)}" text-anchor="middle" font-family="'Courier Prime',monospace" font-weight="700" font-size="${fs}" fill="#e7c76d" transform="rotate(${f(rr*.5)} ${f(cx)} ${f(y)})" filter="url(#b-rub)">${ch}</text>`}cx+=fs*.6*ls}return out};
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
 <radialGradient id="${i}g" cx="48%" cy="58%" r="62%"><stop offset="0" stop-color="${base[0]}"/><stop offset=".65" stop-color="${base[1]}"/><stop offset="1" stop-color="${base[2]}"/></radialGradient>
 <linearGradient id="${i}k" gradientUnits="userSpaceOnUse" x1="94" y1="0" x2="112" y2="0"><stop offset="0" stop-color="#cfb072"/><stop offset=".5" stop-color="#9c7535"/><stop offset="1" stop-color="#6f5020"/></linearGradient>
 <clipPath id="${i}c"><path d="${tag}"/></clipPath></defs>
  <g filter="url(#b-soft)" transform="rotate(${o.swing} 100 18)">
   <path d="${wc(100,38,9,81,.06,0)}" fill="none" stroke="url(#${i}k)" stroke-width="4"/><path d="${wc(100,38,4.2,82,.06,0)}" fill="none" stroke="#6f5020" stroke-width=".8" opacity=".6"/>
   <path d="M100 47V104" stroke="url(#${i}k)" stroke-width="4" stroke-linecap="round"/><path d="M98 54h4M98 58h4" stroke="#6f5020" stroke-width=".9"/>
   <path d="M101 89h10v4h-3.5v3h3.5v5h-10z" fill="url(#${i}k)"/>
  </g>
  <path d="${wc(100,18,12,83,.025,4)}" fill="none" stroke="#8f9497" stroke-width="2.6"/><path d="M90 12A12 12 0 0 1 104 6.6" stroke="#eef0f1" stroke-width=".9" fill="none"/>
  <path d="${tag}" fill="url(#${i}g)" filter="url(#b-soft)"/>
  <g clip-path="url(#${i}c)">
   <rect width="200" height="200" filter="url(#b-paper)" opacity="${br?.55:.8}"/>
   <ellipse cx="96" cy="112" rx="26" ry="38" fill="#fff" opacity="${br?.12:.05}"/>
   ${br?[[72,120,95,98],[110,150,128,141],[80,62,86,55],[118,70,125,79],[90,160,93,170]].map(([a,b,c,d],k)=>`<path d="${wl([[a,b],[c,d]],120+k,.4)}" stroke="#fff3cf" stroke-width="${.3+k%2*.25}" opacity=".5" fill="none"/>`).join(''):'<path d="M78 130l10-14M112 152l9-5" stroke="#fff" stroke-width=".4" opacity=".25"/>'}
   <path d="${tag}" fill="none" stroke="${br?'#4a3110':'#05060f'}" stroke-width="3" opacity=".5"/>
  </g>
  <circle cx="100" cy="38" r="5.2" fill="rgba(0,0,0,.55)"/><path d="${wc(100,38,5.2,85,.04,0)}" fill="none" stroke="${br?'#3f2a0c':'#05060f'}" stroke-width="1.4"/>
  ${o.lines.map(([t,y,fs,ls],k)=>punch(t,y,fs,ls,o.seed*10+k)).join('')}
 </svg>`}

/* a postage stamp: engraved picture in one ink, frame and words in a second ink that landed a little off, torn perforations, a Hesperia postmark */
function stamp(o){const i='s'+(u++),q=R(o.seed),paper='#f7f0e0',{ink1,ink2}=o;
 let holes='';for(let x=36;x<=164;x+=8)holes+=`<circle cx="${f(x+(q()-.5)*.8)}" cy="${f(18+(q()-.5)*1.2)}" r="${f(2.7+q()*.8)}"/><circle cx="${f(x+(q()-.5)*.8)}" cy="${f(182+(q()-.5)*1.2)}" r="${f(2.7+q()*.8)}"/>`;
 for(let y=26;y<=174;y+=8)holes+=`<circle cx="${f(32+(q()-.5)*1.2)}" cy="${f(y+(q()-.5)*.8)}" r="${f(2.7+q()*.8)}"/><circle cx="${f(168+(q()-.5)*1.2)}" cy="${f(y+(q()-.5)*.8)}" r="${f(2.7+q()*.8)}"/>`;
 let hat='';for(let y=34;y<132;y+=2.6)hat+=`<path d="${wl([[44,y],[158,y+.4]],400+y*3|0,.25)}" stroke="${ink1}" stroke-width=".42" fill="none"/>`;
 /* a letter, hand-drawn: envelope, flap, a little heart seal */
 const art=`<path d="M60 70H142V124H60Z" fill="${paper}"/>`+pen(wl([[60,70],[142,71],[141,124],[61,123],[60,70]],501,.4),ink1,1.6,502)+pen(wl([[60,71],[101,100],[141,72]],503,.4),ink1,1.4,504)
  +pen(wl([[61,123],[90,96]],505,.3),ink1,.8,506)+pen(wl([[141,123],[112,96]],507,.3),ink1,.8,508)
  +`<path d="M101 96c-3-4-9-2-7 3l7 7 7-7c2-5-4-7-7-3z" fill="${ink1}"/>`
  +Array.from({length:7},(_,k)=>`<path d="${wl([[66+k*2,120],[80+k*2,108]],520+k,.3)}" stroke="${ink1}" stroke-width=".5" fill="none"/>`).join('');
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
 <mask id="${i}p"><rect width="200" height="200" fill="#fff"/><g fill="#000">${holes}</g></mask>
 <clipPath id="${i}a"><rect x="44" y="31" width="114" height="104"/></clipPath>
 <linearGradient id="${i}pm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d1b1a" stop-opacity=".9"/><stop offset="1" stop-color="#1d1b1a" stop-opacity=".35"/></linearGradient>
 ${arc(i+'pa',19,164,166,1)}${arc(i+'pb',19.4,164,166,0)}</defs>
  <g filter="url(#b-soft)"><rect x="32" y="18" width="136" height="164" fill="${paper}" mask="url(#${i}p)" filter="url(#b-fiber)"/></g>
  <rect x="34" y="20" width="132" height="160" filter="url(#b-paper)" opacity=".22" mask="url(#${i}p)"/>
  <g style="mix-blend-mode:multiply" filter="url(#b-spread)"><g clip-path="url(#${i}a)" filter="url(#b-skip)">${hat}${art}</g></g>
  <g style="mix-blend-mode:multiply" transform="translate(1.1 .7)" filter="url(#b-spread)">
   ${pen(wl([[43,30],[159,30.6],[158.6,154],[43.4,153.6],[43,30]],700,.2),ink2,1.1,701)}
   <rect x="43.6" y="135" width="115" height="19" fill="${ink2}" filter="url(#b-skip2)"/>
   <text x="101" y="148.5" text-anchor="middle" font-family="'Old Standard TT',serif" font-weight="700" font-size="9.2" letter-spacing="1.4" fill="${paper}">${o.title}</text>
   <text x="50" y="49" font-family="'Old Standard TT',serif" font-weight="700" font-size="14" fill="${ink2}">${o.value}</text>
   <text x="152" y="42" text-anchor="end" font-family="'Old Standard TT',serif" font-weight="700" font-size="5.4" letter-spacing="1.2" fill="${ink2}">MARCO PALOS</text>
  </g>
  <g transform="rotate(-12 164 166)" filter="url(#b-skip)">
   <path d="${wc(164,166,25,801,.02,-14)}" fill="none" stroke="url(#${i}pm)" stroke-width="1.6"/><path d="${wc(164,166,15.5,802,.02,-20)}" fill="none" stroke="url(#${i}pm)" stroke-width=".8"/>
   <text ${AN} font-weight="700" font-size="5.4" letter-spacing="1" fill="url(#${i}pm)"><textPath href="#${i}pa" startOffset="50%" text-anchor="middle">HESPERIA CA</textPath></text>
   <text x="164" y="164.6" text-anchor="middle" ${AN} font-weight="700" font-size="5.4" fill="url(#${i}pm)">${o.pm[0]}</text>
   <text x="164" y="171" text-anchor="middle" ${AN} font-weight="700" font-size="5.4" fill="url(#${i}pm)">${o.pm[1]}</text>
   ${[0,5,10,15].map(k=>`<path d="${wl([[188,155+k],[196,152+k],[204,155+k],[212,152+k],[220,155+k]],820+k,.5)}" fill="none" stroke="url(#${i}pm)" stroke-width="1.3"/>`).join('')}
  </g>
 </svg>`}


/* a guest-list ticket: two inks that missed, a hand-stamped name, a torn perforation */
function ticket(o){const i='t'+(u++),q=R(o.seed),{paper,ink1,ink2}=o;
 let perf='';for(let y=56;y<=146;y+=6)perf+=`<circle cx="70" cy="${y}" r="1.3"/>`;
 const stamp=(t,x,y,fs,seed)=>{const qq=R(seed);let out='',cx=x;for(const ch of t){const rr=(qq()-.5)*7,dy=(qq()-.5)*1.6;out+=`<text x="${f(cx)}" y="${f(y+dy)}" font-family="'Courier Prime',monospace" font-weight="700" font-size="${fs}" fill="${ink2}" opacity="${f(.75+qq()*.25)}" transform="rotate(${f(rr)} ${f(cx)} ${f(y)})">${ch}</text>`;cx+=fs*.62}return out};
 const sh=`M14 ${f(48+q())}H186V${f(66+q())}A8 8 0 0 0 186 82V${f(120+q())}A8 8 0 0 0 186 136V${f(154+q())}H14V136A8 8 0 0 0 14 120V82A8 8 0 0 0 14 66Z`;
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="${i}c"><path d="${sh}"/></clipPath><mask id="${i}m"><rect width="200" height="200" fill="#fff"/><g fill="#000">${perf}</g></mask></defs>
 <g mask="url(#${i}m)"><path d="${sh}" fill="${paper}" filter="url(#b-soft)"/></g>
 <g clip-path="url(#${i}c)"><rect width="200" height="200" filter="url(#b-paper)" opacity=".45"/>
  <g style="mix-blend-mode:multiply" filter="url(#b-spread)">
   <rect x="14" y="48" width="56" height="106" fill="${ink1}" filter="url(#b-skip2)"/>
   <text x="42" y="112" text-anchor="middle" font-family="'Old Standard TT',serif" font-weight="700" font-size="34" fill="${paper}">+1</text>
   <text x="42" y="134" text-anchor="middle" ${AN} font-weight="700" font-size="6" letter-spacing="1.6" fill="${paper}">ADMIT ONE</text>
  </g>
  <g style="mix-blend-mode:multiply" transform="translate(.9 -.6)" filter="url(#b-spread)">
   ${pen(wl([[78,56],[180,56.5],[180,146],[78,145.5],[78,56]],o.seed+3,.2),ink2,.9,o.seed+4)}
   <text x="129" y="72" text-anchor="middle" ${AN} font-weight="700" font-size="9" letter-spacing="2.6" fill="${ink2}">GUEST LIST</text>
   <text x="129" y="84" text-anchor="middle" ${AN} font-weight="500" font-size="5.4" letter-spacing="1.6" fill="${ink2}" opacity=".8">MARCO PALOS</text>
   <path d="M90 92H168" stroke="${ink2}" stroke-width=".6" opacity=".6"/>
   <text x="129" y="104" text-anchor="middle" ${AN} font-weight="500" font-size="5.6" letter-spacing="1.8" fill="${ink2}" opacity=".8">GUEST OF</text>
  </g>
  <g filter="url(#b-skip)">${stamp(o.name,129-(o.name.length-1)*o.fs*.31,126,o.fs,o.seed+9)}</g>
  <text x="129" y="140" text-anchor="middle" font-family="Caveat,cursive" font-size="9" fill="#2c4fa8" opacity=".8" transform="rotate(-4 129 140)">${o.note}</text>
 </g></svg>`}


/* where the collection lives: close-up "photos" of real surfaces, with room for the badge */
function homeArt(kind){const i='h'+(u++);
 const A={
 guitar:`<defs><radialGradient id="${i}g" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#4a3226"/><stop offset="1" stop-color="#1e140f"/></radialGradient></defs>
  <rect width="200" height="140" fill="url(#${i}g)"/><rect width="200" height="140" filter="url(#b-paper)" opacity=".9"/>
  <path d="M-10 128C40 112 70 120 110 104S180 70 214 74" fill="none" stroke="#120c09" stroke-width="16"/>
  <path d="M-10 120C40 104 70 112 110 96S180 62 214 66" fill="none" stroke="#c9a15a" stroke-width="1.4" stroke-dasharray="3 3" opacity=".7"/>
  <g transform="translate(150 24)"><rect width="34" height="20" rx="3" fill="#b9bdc0"/><rect x="2" y="2" width="30" height="7" rx="2" fill="#e9ecee"/><circle cx="17" cy="14" r="3" fill="#7d8285"/></g>
  <ellipse cx="60" cy="40" rx="60" ry="24" fill="#fff" opacity=".05"/>`,
 road:`<rect width="200" height="140" fill="#1b1b1d"/><rect width="200" height="140" filter="url(#b-paper)" opacity="1"/>
  <rect x="0" y="0" width="200" height="16" fill="#9fa4a8"/><rect x="0" y="3" width="200" height="3" fill="#e3e6e8" opacity=".8"/><rect x="0" y="12" width="200" height="4" fill="#6d7276"/>
  <rect x="0" y="0" width="16" height="140" fill="#9fa4a8"/><rect x="3" y="0" width="3" height="140" fill="#e3e6e8" opacity=".7"/><rect x="12" y="0" width="4" height="140" fill="#6d7276"/>
  <path d="M0 0H34A10 10 0 0 1 34 20Q20 20 20 34A10 10 0 0 1 0 34Z" fill="#c8ccce"/><circle cx="12" cy="12" r="7" fill="#e7e9ea"/><circle cx="10" cy="10" r="2.5" fill="#fff"/>
  ${[50,90,130,170].map(x=>`<circle cx="${x}" cy="8" r="1.8" fill="#4f5458"/>`).join('')}${[50,90,130].map(y=>`<circle cx="8" cy="${y}" r="1.8" fill="#4f5458"/>`).join('')}
  <rect x="140" y="108" width="40" height="18" rx="2" fill="#bfc3c6"/><rect x="146" y="113" width="28" height="8" rx="1" fill="#8c9195"/>`,
 sleeve:`<rect width="200" height="140" fill="#e9dcc2"/><rect width="200" height="140" filter="url(#b-paper)" opacity=".7"/>
  <path d="M120 -30A70 70 0 1 1 120 170A70 70 0 1 1 120 -30Z" fill="none" stroke="#b8a37c" stroke-width="10" opacity=".22"/>
  <rect x="0" y="0" width="200" height="10" fill="#141414"/><rect x="0" y="10" width="200" height="2" fill="#c7b38c"/>
  <path d="M14 116H96M14 124H70" stroke="#a48d66" stroke-width="1.4"/><text x="14" y="108" font-family="'Archivo Narrow',sans-serif" font-weight="700" font-size="7" letter-spacing="1.4" fill="#8a7450">LINER NOTES</text>`,
 jacket:`<defs><pattern id="${i}d" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="4" height="4" fill="#3f5f87"/><path d="M0 1H4" stroke="#55779f" stroke-width="1.2"/><path d="M0 3H4" stroke="#33506f" stroke-width=".8"/></pattern></defs>
  <rect width="200" height="140" fill="url(#${i}d)"/><rect width="200" height="140" filter="url(#b-paper)" opacity=".6"/>
  <path d="M150 -5V145" stroke="#2c4566" stroke-width="5"/><path d="M144 -5V145M156 -5V145" stroke="#d98a3a" stroke-width="1.1" stroke-dasharray="3 2.4"/>
  <circle cx="172" cy="40" r="7" fill="#b88a45"/><circle cx="172" cy="40" r="4" fill="#d9b06a"/><circle cx="172" cy="100" r="7" fill="#b88a45"/><circle cx="172" cy="100" r="4" fill="#d9b06a"/>
  <path d="M0 22H130" stroke="#d98a3a" stroke-width="1.1" stroke-dasharray="3 2.4" opacity=".8"/>`};
 return `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${A[kind]}</svg>`}
window.HOME={art:homeArt,at:{guitar:[22,18],road:[36,24],sleeve:[30,22],jacket:[16,28]}};

/* the six badges */
window.BADGE={
 ever:()=>rec({paper:'#efe2c8',ink1:'#b4532f',ink2:'#3b1b10',off:[1.4,-.9],reg:'.9 -.6',top:'FIRST LISTENER',bottom:'SLOW DOWN',rim:'MARCO PALOS · CHAPTER ONE · No. 1',side:'A',runout:'slow down... breathe it in',roAt:'30%',mat:'MP-001-A',seed:3}),
 today:()=>keytag({brass:true,seed:71,swing:58,lines:[['DEC',76,9,1.1],['16',112,32,1],['FIRST OF',138,8.4,1.05],['THE DAY',150,8.4,1.05],['EARLY CHECK-IN',163,5,1.05]]}),
 night:()=>coaster({board:'#ebe4d3',ink1:'#d3a13a',ink2:'#1c2346',art:'moon',title:'Night Owl',size:35,foot:'OPEN TILL 4 AM',marks:'note',note:'1:12 am',seed:6}),
 rep:()=>coaster({board:'#e9e3d2',ink1:'#c0603a',ink2:'#173f3a',art:'loop',title:'Another Round',size:28,foot:'ON REPEAT',marks:'rings',seed:8}),
 album:()=>rec({paper:'#ece4d2',ink1:'#5b3f78',ink2:'#21142e',off:[-1.1,1.2],reg:'-.7 .8',top:'FULL ALBUM',bottom:'CHAPTER ONE',rim:'MARCO PALOS · EVERY SONG · TO THE LAST NOTE',side:'A+B',runout:'all the way through',roAt:'31%',mat:'MP-003-A',seed:5}),
 guest:n=>ticket({paper:'#f3e9d6',ink1:'#2a9d9b',ink2:'#2a1d16',name:n.toUpperCase(),fs:13,note:'enjoy it',seed:41}),
 since:()=>stamp({ink1:'#a94c2c',ink2:'#2a140c',title:'SUPPORTER SINCE',value:'2013',pm:['JAN 23','2013'],seed:301})
};
})();
